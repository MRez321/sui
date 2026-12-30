---
id: ENDPOINT-SCORING-LIFECYCLE
title: PATCH/DELETE/POST activate /api/v1/scoring/revisions/{revision_id}
audience: [developer]
sources:
  - app/api/scoring.py
endpoints: ["PATCH /api/v1/scoring/revisions/{revision_id}", "DELETE /api/v1/scoring/revisions/{revision_id}", "POST /api/v1/scoring/revisions/{revision_id}/activate"]
screens: [/scoring]
verified_at_commit: ce362e5
---

# Scoring revision lifecycle transitions

Update, archive, or activate a scoring revision. Admin-only mutations.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via `X-CSRF-Token`.

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| revision_id | UUID | Scoring revision id |

Body (`application/json`) for all three:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| expected_hash | string | yes | Exactly 64 chars (sha256 hex) |
| reason | string | yes | 3–1000 characters |
| payload | object | yes (PATCH only) | New scoring payload |

## Response

Success: scoring revision view reflecting the new lifecycle state / payload.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | not_found | Scoring revision not found |
| 409 | revision_conflict | Stale `expected_hash` |
| 409 | invalid_lifecycle_state | Transition not allowed in current state |
| 422 | validation_failed | Invalid payload or reason |

## Side effects

- `ScoringCatalog` mutates the `ConfigRevision` row (payload, content_hash, lifecycle_state, edit_revision, activated_at/archived_at as applicable).
- Audit log entry written via `write_audit` with operation `scoring.{update_draft|activate|archive}`, target `scoring_revision/{id}`, details `{reason, next_hash, version, lifecycle_state}`.
- Denied mutations audited with outcome `denied`.

## Callers

- Screen: Scoring revisions (`/scoring`) Activate/Archive row actions via `api.scoring.activateRevision`/`api.scoring.archiveRevision`; update via `api.scoring.updateRevision`.

Source: app/api/scoring.py
