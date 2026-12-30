---
id: ENDPOINT-DYNAMIC-LISTS-LIFECYCLE
title: Dynamic lists conditions, activate, preview, evaluate, export
audience: [developer]
sources:
  - app/api/lists.py (dynamic lists section)
endpoints: ["POST /api/v1/lists/dynamic/{list_id}/conditions", "POST /api/v1/lists/dynamic/{list_id}/conditions/{version}/activate", "POST /api/v1/lists/dynamic/{list_id}/preview", "POST /api/v1/lists/dynamic/{list_id}/evaluate", "POST /api/v1/lists/dynamic/{list_id}/export", "GET /api/v1/lists/dynamic/{list_id}/membership", "GET /api/v1/lists/dynamic/{list_id}/membership/history"]
screens: [/dynamic-lists]
verified_at_commit: ce362e5
---

# Dynamic lists sub-resource endpoints

Stage conditions, activate a condition revision, preview/evaluate membership, export, and read membership/history.

## Auth / role

Read (membership/history): any authenticated principal (no CSRF). Mutations (conditions/activate/preview/evaluate/export): admin + CSRF.

## Request

Stage conditions:

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| list_id | UUID | path | Dynamic list id |
| version | int | path | Condition revision version (activate only) |

Body (`application/json`) for stage conditions:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| composition | string | yes | `all` or `any` |
| predicates | array | yes | `[{ kind, parameters }]` |
| reason | string | yes | 3–1000 characters |

Body for activate:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| expected_hash | string | yes | 64 hex chars |
| reason | string | yes | 3–1000 characters |

Body for preview/evaluate:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| condition_revision_id | UUID | yes | Active condition revision id |
| window_minutes | int | yes | Evaluation window (1–10080) |
| reason | string | yes | 3–1000 characters |

Body for export:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| format | string | yes | `csv` or `txt` |

Query (membership/history):

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| limit | int | query | Page size |

## Response

Stage conditions: condition revision view. Activate: updated condition revision view. Preview/Evaluate: `{ inspected_clients, eligible_clients, matched_clients, window_minutes }`. Export: file content (csv/txt) triggering browser download. Membership: `{ items: [...], next_cursor }` with `{ client_id, ip, hostname, matched_at, score }`. History: `{ items: [...], next_cursor }`.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | not_found | List or condition not found |
| 409 | revision_conflict | Stale `expected_hash` |
| 422 | validation_failed | Invalid predicates/params/window/format |

## Side effects

- Stage: inserts condition revision row; increments dynamic list edit revision.
- Activate: sets condition lifecycle state `active`, records activated_at.
- Preview: bounded evaluation, no membership writes.
- Evaluate: computes and persists membership for the window.
- Export: streams csv/txt content; no DB write.
- Audit log entry written via `write_audit` for mutations.

## Callers

- Screen: Dynamic client lists (`/dynamic-lists`) via `api.dynamicLists.stageConditions|activateCondition|preview|evaluate|export|membership|membershipHistory`.

Source: app/api/lists.py
