---
id: SCREEN-ACTIONS
title: Response actions
audience: [user]
sources:
  - ui/src/components/WhitelistActionsView.tsx (ActionsView)
  - app/api/actions.py
endpoints: ["GET /api/v1/actions", "POST /api/v1/actions", "POST /api/v1/actions/{action_id}/approve", "POST /api/v1/actions/{action_id}/reject", "POST /api/v1/actions/{action_id}/rollback"]
screens: [/actions]
verified_at_commit: 9c5faa4
---

# Response actions

Administrator response proposals and human decision workflow. The API queues proposals only; execution occurs asynchronously inside the engine.

## How to get there

Navigate from Response → Actions in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles; decision controls (Approve/Reject/Rollback) shown only for admin.

## Layout walkthrough

- **Page header**: "Response actions" title with subtitle "DNS-only exact-domain proposals queued for execution by the engine under separate authorization." InfoBanner warns proposals never write directly to ThreatDNS. Refresh button (disabled while loading) and **Propose action** button (admin only).
- **State filter**: segmented All / Queued / Approved / Rejected / Rollback pending.
- **Results table**: columns Target domain, State, TTL, Rev, Reason, Updated, Decision (admin only). Queued rows show Approve/Reject; Approved/Executed rows show Rollback.
- **Propose action modal**: Target domain input, Source ID (UUID), TTL seconds (60–86400), Evidence refs (comma-separated), Reason (min 3 chars). Idempotency-Key shown in modal subtitle, auto-regenerated after each proposal.
- **Decision modal**: Decision reason (min 3 chars), Confirm button.
- After approve, engine executes asynchronously via `run_response_once()`: enters `ThreatDnsExactDomainWriter` context, attests capability, claims the approved action, writes the domain to ThreatDNS exact-deny list (`apply_exact`), then verifies via resolver readback (`verify_effective`). State transitions `proposed` → `approved` → `applied` → `verified`; rollback transitions back through `rollback_pending` → `expired`.

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads via GET /api/v1/actions |
| State filter | segmented | All/Queued/Approved/Rejected/Rollback pending | Re-runs list with state filter |
| Propose action button | button | admin only | Opens propose modal |
| Propose action | form submit | TTL 60–86400, evidence required, reason ≥ 3 | POST /api/v1/actions with Idempotency-Key; notify; reload |
| Approve/Reject/Rollback | button | admin only on queued/approved | Opens decision modal |
| Decision | form submit | reason ≥ 3, revision required | POST approve/reject/rollback; notify; reload |

## States

- Empty: `EmptyState` "No response actions".
- Loading: `LoadingRows` with 5 placeholder rows.
- Error: `ErrorBanner` with `onRetry={load}` above the table.

## Under the hood

- List: `api.actions.list({ state, limit: 100 })` → `GET /api/v1/actions`; any authenticated principal; cursor pagination on (`proposed_at`, `id`), descending; includes `response_policy`.
- Propose: `api.actions.propose(payload, idempKey)` → `POST /api/v1/actions`; admin + CSRF; `Idempotency-Key` header required (1–200 chars); kind `block_domain` canonicalizes target via `canonical_exact_domain`; kind `restrict_client` validates target as an IP address; checks response policy mode not disabled, source exists and has client-policy identity for restrict_client, target not protected by an active response_protection whitelist entry; audit `action.propose`. Idempotency: reusing a key with a different payload → 409 `idempotency_conflict`; same payload → returns existing action with 200. Active action already occupying source+target → 409 `scope_conflict`.
- Approve/Reject/Rollback: `POST /api/v1/actions/{action_id}/approve|/reject|/rollback`; admin + CSRF; revision required (optimistic lock); approve requires state `proposed`, mode `live`, matching policy revision, and live gate satisfied; reject requires state `proposed`; rollback requires state `applied`/`verified`/`uncertain`. Audit `action.{approve|reject|rollback}`.

## Edge cases

- Missing/invalid Idempotency-Key → 422 `idempotency_key_required`.
- Idempotency key reused with different payload → 409 `idempotency_conflict`.
- Response proposals disabled → 409 `response_disabled`.
- Source missing → 422 `validation_failed` ("Source does not exist").
- Target protected by whitelist → 409 `protected_target`.
- Stale revision → 409 `revision_conflict`.
- Wrong state for operation → 409 `state_conflict`.
- Dry-run/superseded proposal cannot be promoted → 409 `mode_conflict` ("Dry-run or superseded proposals cannot be promoted").
- Live response gate not satisfied → 409 `live_gate_required`.

## Related

- Feature: [response actions](../06-features/response-actions.md)
- API endpoints: [GET /api/v1/actions](../05-backend/actions-list.md), [POST /api/v1/actions](../05-backend/actions-create.md), [POST /approve|/reject|/rollback](../05-backend/actions-decision.md)

Source: ui/src/components/WhitelistActionsView.tsx, app/api/actions.py
