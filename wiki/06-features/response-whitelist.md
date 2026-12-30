---
id: FEAT-RESPONSE-WHITELIST
title: Response whitelist
audience: [user, developer]
sources:
  - ui/src/components/WhitelistActionsView.tsx (WhitelistView)
  - app/api/whitelist.py
endpoints: ["GET /api/v1/whitelist", "POST /api/v1/whitelist", "DELETE /api/v1/whitelist/{entry_id}"]
screens: [/whitelist]
verified_at_commit: ce362e5
---

# Response whitelist

What it is: a list of known-benign domains/IPs protected from automated response proposals, used for both `response_protection` (block actions) and `detection_suppression`.

## User journey

1. Open Response → Whitelist. The table loads entries via `GET /api/v1/whitelist` (cursor pagination, newest first) and renders Value, Kind/scope, Purpose, Status, Expires, Reason.
2. Add an entry (admin only): open the **Add entry** modal, choose kind (domain/ip), scope, value (1–253 chars), purpose (`response_protection` or `detection_suppression`), reason (≥ 3 chars), optional expiry. `POST /api/v1/whitelist` canonicalizes the value and inserts an active entry (revision 1).
3. Revoke an entry (admin only): click **Revoke** on a non-revoked row, enter a reason (≥ 3 chars) with matching revision. `DELETE /api/v1/whitelist/{id}` soft-deletes the entry (sets revoked_at/revoke_reason, increments revision).

## Data flow

```mermaid
sequenceDiagram
    participant U as Admin (UI)
    participant W as WhitelistView
    participant API as FastAPI /api/v1/whitelist
    participant DB as PostgreSQL (whitelist_entries)

    U->>W: Open whitelist page
    W->>API: GET /api/v1/whitelist {limit: 100}
    API->>DB: SELECT whitelist_entries ORDER BY created_at DESC, id DESC
    DB-->>API: rows
    API-->>W: {items, next_cursor}
    W-->>U: entry table

    U->>W: Add entry → kind, scope, value, purpose, reason, expires_at
    W->>API: POST /api/v1/whitelist {...}
    API->>DB: canonical_whitelist_value(kind, scope, value); INSERT whitelist_entries (rev 1); write_audit whitelist.create
    DB-->>API: row
    API-->>W: entry item (201)
    W-->>U: notify "Whitelist entry added"; reload

    U->>W: Revoke entry → reason, revision
    W->>API: DELETE /api/v1/whitelist/{id} {revision, reason}
    API->>DB: SELECT ... FOR UPDATE; check revision/state; UPDATE revoked_at, revoked_by, revoke_reason; write_audit whitelist.revoke
    DB-->>API: ok
    API-->>W: 204 No Content
    W-->>U: notify "Entry revoked"; reload
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /whitelist |
| Endpoints | GET /api/v1/whitelist, POST /api/v1/whitelist, DELETE /api/v1/whitelist/{entry_id} |
| Models | WhitelistEntry |

## Permissions

- Read: any authenticated principal.
- Create/revoke: admin only (CSRF required).

## Limits & edge cases

- Purpose must be `response_protection` or `detection_suppression`.
- Value/scope/kind must be compatible (canonical_whitelist_value); domain exact → canonical_exact_domain, client exact → IP, client cidr → IP network.
- Expiry must be timezone-aware and in the future.
- Duplicate active scope → 409 `scope_conflict`.
- Stale revision on revoke → 409 `revision_conflict`; already revoked → 409 `state_conflict`.

Source: ui/src/components/WhitelistActionsView.tsx, app/api/whitelist.py
