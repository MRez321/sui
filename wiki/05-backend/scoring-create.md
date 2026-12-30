---
id: ENDPOINT-SCORING-CREATE
title: POST /api/v1/scoring/revisions
audience: [developer]
sources:
  - app/api/scoring.py
endpoints: ["POST /api/v1/scoring/revisions"]
screens: [/scoring]
verified_at_commit: ce362e5
---

# POST /api/v1/scoring/revisions

Create a draft scoring revision. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via `X-CSRF-Token`.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| payload | object | no | Scoring payload (weights + thresholds) |
| reason | string | yes | 3–1000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201): scoring revision view (see `_view` in `app/api/scoring.py`).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 422 | validation_failed | Invalid payload |
| 409 | revision_conflict | Catalog conflict |

## Side effects

- `ScoringCatalog.create_draft` inserts a `ConfigRevision` (kind `scoring`) row in draft state.
- Audit log entry written via `write_audit` with operation `scoring.create_draft`, target `scoring_revision/{id}`, details `{reason, next_hash, version, lifecycle_state}`.

## Callers

- Screen: Scoring revisions (`/scoring`) create revision via `api.scoring.createRevision`.

Source: app/api/scoring.py
