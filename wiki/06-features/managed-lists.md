---
id: FEAT-MANAGED-LISTS
title: Managed intelligence lists
audience: [user, developer]
sources:
  - ui/src/components/ManagedListsView.tsx
  - app/api/lists.py (managed lists section)
  - app/api/managed_list_actions.py
endpoints: ["GET /api/v1/lists", "GET /api/v1/lists/{list_id}", "POST /api/v1/lists", "POST /api/v1/lists/{list_id}/stage", "POST /api/v1/lists/{list_id}/activate", "POST /api/v1/lists/{list_id}/retire", "GET /api/v1/lists/{list_id}/entries", "GET /api/v1/lists/{list_id}/matches", "GET /api/v1/lists/{list_id}/revisions", "POST /api/v1/managed-lists/{list_revision_id}/propose-actions"]
screens: [/managed-lists]
verified_at_commit: ce362e5
---

# Managed intelligence lists

What it is: versioned domain/IP intelligence lists (draft → staged → active → retired) with entry/match/revision views and response-action proposal from active revisions.

## User journey

1. Open Lists → Managed lists. The rail loads lists via `GET /api/v1/lists`; click a list to open its detail.
2. Create a draft list (admin only): name, source_provenance, optional source_url, reason ≥ 3 chars. `POST /api/v1/lists` creates a draft revision.
3. Stage entries (admin only): paste TXT/CSV content, choose format_hint, reason ≥ 3 chars. `POST .../stage` validates content, returns valid_count and version.
4. Activate a draft (admin only): `POST .../activate` with `expected_hash`; retire an active list with `POST .../retire`.
5. View tabs: Entries (kind/value/normalized), Matches (domain/clients/hits/last_seen), Revisions (version/state/hash/reason/created).
6. Propose actions from an active revision (admin only): `POST /api/v1/managed-lists/{list_revision_id}/propose-actions` with reason and optional ttl_seconds (default 3600). Only domain entries are considered; each is evaluated against whitelist protection and scoring, producing proposals/refusals/deferrals (max_actions_per_hour=10, max_active_actions=100).

## Data flow

```mermaid
sequenceDiagram
    participant A as Admin (UI)
    participant M as ManagedListsView
    participant API as FastAPI /api/v1/lists
    participant DB as PostgreSQL (list_revisions, list_entries)

    A->>M: Open managed lists page
    M->>API: GET /api/v1/lists {limit: 100}
    API->>DB: SELECT list_revisions WHERE kind='intelligence' ORDER BY created_at DESC
    DB-->>API: rows
    API-->>M: {items, next_cursor}
    M-->>A: list rail

    A->>M: Create draft → name, provenance, url, reason
    M->>API: POST /api/v1/lists {...}
    API->>DB: INSERT list_revisions (kind=intelligence, draft); write_audit
    DB-->>API: row
    API-->>M: list view (201)
    M-->>A: notify "Draft list created"; reload

    A->>M: Stage entries → content, format, reason
    M->>API: POST .../stage {...}
    API->>DB: validate content; INSERT list_entries; new revision version; write_audit
    DB-->>API: {valid_count, version}
    API-->>M: staged view
    M-->>A: notify "Entries staged"; reload detail

    A->>M: Activate draft → expected_hash, reason
    M->>API: POST .../activate {expected_hash, reason}
    API->>DB: UPDATE lifecycle_state=active; write_audit
    DB-->>API: updated revision
    API-->>M: updated revision view
    M-->>A: notify "List activated"; reload
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /managed-lists |
| Endpoints | GET/POST /api/v1/lists{,/{list_id}/stage,/activate,/retire,/entries,/matches,/revisions}; POST /api/v1/managed-lists/{list_revision_id}/propose-actions |
| Models | ListRevision, ListEntry |

## Permissions

- Read/list/entries/matches/revisions: any authenticated principal.
- Create/stage/activate/retire/propose-actions: admin only (CSRF).

## Limits & edge cases

- IP entries stored for reference; scoring evaluates exact-domain signals only within the 250 same-family cap.
- Stale expected_hash → 409 `revision_conflict`; non-active revision for propose-actions → 409 `invalid_lifecycle_state`.
- Reason required, min 3 chars; ttl_seconds 60–86400.

Source: ui/src/components/ManagedListsView.tsx, app/api/lists.py, app/api/managed_list_actions.py
