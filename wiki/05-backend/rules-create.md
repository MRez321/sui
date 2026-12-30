---
id: ENDPOINT-RULES-CREATE
title: POST /api/v1/rules
audience: [developer]
sources:
  - app/api/rules.py
endpoints: ["POST /api/v1/rules"]
screens: [/rules]
verified_at_commit: ce362e5
---

# POST /api/v1/rules

Create a draft rule version. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| rule_id | string | yes | Rule id, 1–128 characters |
| detector_kind | string | yes | 1–64 characters |
| family | string | yes | 1–64 characters |
| window_size | string | yes | 1–16 characters (e.g. `5m`) |
| cooldown_seconds | int | yes | Cooldown in seconds |
| severity | string | yes | 1–16 characters |
| conditions | object | yes | Rule conditions (schema-dependent) |
| reason | string | yes | 3–1000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201): the created `RuleVersionRecord` view (see `_view` in `app/api/rules.py`):

```json
{
  "rule_id": "rule-dns-spike",
  "version": 1,
  "detector_kind": "burst",
  "family": "volume",
  "definition": {...},
  "content_hash": "...",
  "lifecycle_state": "draft",
  "created_by": "...",
  "created_at": "2026-12-28T09:00:00Z",
  "updated_at": "2026-12-28T09:00:00Z",
  "activated_at": null,
  "retired_at": null,
  "archived_at": null,
  "lifecycle_reason": null,
  "edit_revision": 1
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | permission_denied | Principal is not admin |
| 409 | revision_conflict | Catalog conflict (e.g. rule id already has a draft) |
| 404 | not_found | Catalog lookup failed |
| 409 | invalid_lifecycle_state | Transition not allowed in current state |
| 422 | validation_failed | Invalid rule definition or reason |

## Side effects

- Creates a `RuleVersion` row in `draft` state with `edit_revision 1`.
- Audit log entry written via `write_audit` with operation `rule.create_draft`, target `rule_version/{rule_id}:{version}`, details `{reason, prior_version, next_hash, lifecycle_state}`.
- Denied mutations are audited with outcome `denied` before raising.

## Callers

- Screen: Detection rules (`/rules`) create draft modal via `api.rules.create`.

Source: app/api/rules.py
