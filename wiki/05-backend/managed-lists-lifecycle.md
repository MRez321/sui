---
id: ENDPOINT-MANAGED-LISTS-LIFECYCLE
title: Managed lists stage/activate/retire/entries/matches/revisions/propose-actions
audience: [developer]
sources:
  - app/api/lists.py (managed lists section)
  - app/api/managed_list_actions.py
endpoints: ["POST /api/v1/lists/{list_id}/stage", "POST /api/v1/lists/{list_id}/activate", "POST /api/v1/lists/{list_id}/retire", "GET /api/v1/lists/{list_id}/entries", "GET /api/v1/lists/{list_id}/matches", "GET /api/v1/lists/{list_id}/revisions", "POST /api/v1/managed-lists/{list_revision_id}/propose-actions"]
screens: [/managed-lists]
verified_at_commit: ce362e5
---

# Managed lists sub-resource endpoints

Stage entries, activate/retire revisions, read entries/matches/revisions, and propose response actions from an active revision.

## Auth / role

Read (entries/matches/revisions): any authenticated principal (no CSRF). Mutations (stage/activate/retire/propose-actions): admin + CSRF.

## Request

Stage entries:

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| list_id | UUID | path | Managed list id |

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| content | string | yes | Staged list content (TXT/CSV) |
| format_hint | string | yes | `txt` or `csv` |
| reason | string | yes | 3–1000 characters |

Activate/Retire:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| expected_hash | string | yes | 64 hex chars |
| reason | string | yes | 3–1000 characters |

Propose actions:

| Path parameter | Type | Description |
|----------------|------|-------------|
| list_revision_id | UUID | Active managed-list revision id |

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| list_revision_id | UUID | yes | Active managed-list revision id |
| reason | string | yes | 3–1000 characters |
| ttl_seconds | int | no | 60–86400 (default 3600) |

Read endpoints take `limit` query param.

## Response

Stage: `{ valid_count, version }`. Activate/Retire: updated revision view. Entries/matches/revisions: `{ items: [...], next_cursor }`. Propose actions: `{ proposed_count, refusals: [...], eligible_count, refused_count, deferred_count }`.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | not_found | List or revision not found |
| 409 | revision_conflict | Stale `expected_hash` |
| 409 | invalid_lifecycle_state | Only active revisions can supply proposals |
| 422 | validation_failed | Invalid content/format/params/reason |

## Side effects

- Stage: inserts staged entries as a new list revision; increments version.
- Activate/Retire: transitions lifecycle state; records activated_at/retired_at.
- Propose actions: for each domain entry in the active revision, evaluate whitelist protection and scoring; propose response actions (max_actions_per_hour=10, max_active_actions=100); record refusals/deferrals; creates response actions via the actions flow.
- Audit log entry written via `write_audit` for mutations.

## Callers

- Screen: Managed intelligence lists (`/managed-lists`) via `api.lists.stage|activate|retire|entries|matches|revisions` and `api.lists.proposeActions`.

Source: app/api/lists.py, app/api/managed_list_actions.py
