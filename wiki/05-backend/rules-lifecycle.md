---
id: ENDPOINT-RULES-LIFECYCLE
title: PATCH/DELETE/POST activate/retire /api/v1/rules/{rule_id}/versions/{version}
audience: [developer]
sources:
  - app/api/rules.py
endpoints: ["PATCH /api/v1/rules/{rule_id}/versions/{version}", "DELETE /api/v1/rules/{rule_id}/versions/{version}", "POST /api/v1/rules/{rule_id}/versions/{version}/activate", "POST /api/v1/rules/{rule_id}/versions/{version}/retire"]
screens: [/rules]
verified_at_commit: ce362e5
---

# Rule lifecycle transitions

Update, archive, activate, or retire a rule version. Admin-only mutations.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| rule_id | str | Rule id |
| version | int | Version number |

Body (`application/json`) for all four:

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| expected_revision | int | yes | >= 1; optimistic edit-revision lock |
| reason | string | yes | 3–1000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Success: the updated `RuleVersionRecord` view (same shape as create response), reflecting the new `lifecycle_state` and `edit_revision`.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | permission_denied | Principal is not admin |
| 404 | not_found | Rule version not found |
| 409 | revision_conflict | Stale `expected_revision` |
| 409 | invalid_lifecycle_state | Transition not allowed in current state |
| 422 | validation_failed | Invalid definition (patch only) or reason |

## Side effects

- `RuleVersion` row updated: `lifecycle_state`, `edit_revision` incremented, `activated_at`/`retired_at`/`archived_at` set as applicable.
- Audit log entry written via `write_audit` with operation `rule.{update_draft|archive|activate|retire}`, target `rule_version/{rule_id}:{version}`, details `{reason, prior_version, next_hash, lifecycle_state}`.
- Denied mutations audited with outcome `denied`.

## Lifecycle states

`draft → activate → active → retire → retired → archive → archived`.

- A rule can have one active and one draft version at a time (enforced by partial unique indexes).
- `PATCH` updates a draft definition (edit_revision lock).
- `DELETE` archives a draft.
- `POST .../activate` activates a draft.
- `POST .../retire` retires an active version.

## Callers

- Screen: Detection rules (`/rules`) row actions Activate / Retire, and the update flow via `api.rules.updateVersion`, `api.rules.activateVersion`, `api.rules.retireVersion`, `api.rules.archiveVersion`.

Source: app/api/rules.py
