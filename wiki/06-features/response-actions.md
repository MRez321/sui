---
id: FEAT-RESPONSE-ACTIONS
title: Response actions
audience: [user, developer]
sources:
  - ui/src/components/WhitelistActionsView.tsx (ActionsView)
  - app/api/actions.py
  - app/api/response_workflows.py
endpoints: ["GET /api/v1/actions", "POST /api/v1/actions", "POST /api/v1/actions/{action_id}/approve", "POST /api/v1/actions/{action_id}/reject", "POST /api/v1/actions/{action_id}/rollback"]
screens: [/actions]
verified_at_commit: 9c5faa4
---

# Response actions

What it is: administrator-proposed DNS response actions (block exact domain / restrict client DNS), queued for asynchronous engine execution under separate authorization.

## User journey

1. Open Response → Actions. The table loads proposals via `GET /api/v1/actions` (cursor pagination, optional state filter) and renders Target domain, State, TTL, Rev, Reason, Updated.
2. Propose an action (admin only): open **Propose action**, enter target domain, source ID, TTL seconds (60–86400), evidence refs (≥ 1), reason (≥ 3 chars). `POST /api/v1/actions` with `Idempotency-Key` header queues a proposal; same key + same payload returns the existing action (200); different payload → 409 `idempotency_conflict`.
3. Decide on a proposal (admin only): Approve/Reject a queued action, or Rollback an applied/verified/uncertain action. Requires matching revision. Approve additionally requires mode `live`, matching policy revision, and live gate satisfied.

## Data flow

```mermaid
sequenceDiagram
    participant A as Admin (UI)
    participant V as ActionsView
    participant API as FastAPI /api/v1/actions
    participant DB as PostgreSQL (response_actions)
    participant E as Engine (async execution)

    A->>V: Open actions page
    V->>API: GET /api/v1/actions {state, limit}
    API->>DB: SELECT response_actions ORDER BY proposed_at DESC, id DESC
    DB-->>API: rows
    API-->>V: {items, next_cursor, response_policy}
    V-->>A: action table

    A->>V: Propose action → source_id, kind, target, evidence_refs, ttl, reason + Idempotency-Key
    V->>API: POST /api/v1/actions {...}
    API->>DB: check idempotency key; canonical target; check whitelist protection; INSERT response_actions (proposed, rev 1); write_audit action.propose
    DB-->>API: row
    API-->>V: action view (201/200)
    V-->>A: notify "Action proposed"; reload

    A->>V: Approve action → revision, reason
    V->>API: POST .../approve {revision, reason}
    API->>DB: SELECT ... FOR UPDATE; check state=proposed, mode=live, policy revision, live gate; UPDATE state=approved; write_audit action.approve
    DB-->>API: updated row
    API-->>V: action view
    V-->>A: notify "Action approved"; reload

    note over E: Execution occurs asynchronously inside the engine; API never writes to ThreatDNS directly
    E->>E: run_response_once() enters ThreatDnsExactDomainWriter context, attests capability, claims approved action, dispatches apply_exact() to ThreatDNS exact-deny list, then verify_effective() readback via threatdns DNS resolver
    state applied -> verified when resolver readback confirms the block
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /actions |
| Endpoints | GET /api/v1/actions, POST /api/v1/actions, POST /approve|/reject|/rollback |
| Models | ResponseAction |

## Permissions

- Read: any authenticated principal.
- Propose/decide: admin only (CSRF + Idempotency-Key for propose).

## Limits & edge cases

- Idempotency-Key required, 1–200 chars; reused key + different payload → 409 `idempotency_conflict`; same payload → returns existing action.
- Response proposals disabled → 409 `response_disabled`.
- Source missing → 422; restrict_client source needs client-policy identity → 409 `source_capability_required`.
- Target protected by response_protection whitelist → 409 `protected_target`.
- Active action occupying source+target → 409 `scope_conflict`.
- Stale revision → 409 `revision_conflict`; wrong state → 409 `state_conflict`; dry-run/superseded → 409 `mode_conflict`; live gate not satisfied → 409 `live_gate_required`.

Source: ui/src/components/WhitelistActionsView.tsx, app/api/actions.py, app/api/response_workflows.py
