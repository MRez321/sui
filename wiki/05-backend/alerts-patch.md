---
id: ENDPOINT-ALERTS-PATCH
title: PATCH /api/v1/alerts/{alert_id}
audience: [developer]
sources:
  - app/api/alerts.py
endpoints: ["PATCH /api/v1/alerts/{alert_id}"]
screens: [/alerts]
verified_at_commit: ce362e5
---

# PATCH /api/v1/alerts/{alert_id}

Update an alert's triage status with optimistic revision locking. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| alert_id | UUID | Target alert |

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| status | "open" \| "closed" \| "acknowledged" | optional | New status; omitted keeps current |
| reason | string | optional (required to reopen) | Triage reason |
| revision | int | required | Expected current revision for optimistic locking |

Body rejects extra fields (`extra="forbid"`).

## Response

Success:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "closed",
  "revision": 3
}
```

`revision` is incremented by 1 on every successful update. `closed_at` is set when status becomes `closed` and preserved otherwise.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | alert_not_found | Alert was not found |
| 409 | revision_conflict | Stale alert revision (body.revision != current revision) |
| 422 | validation_failed | Invalid status, missing reason to reopen, or missing revision |

## Side effects

- `alerts.status` and `alerts.revision` updated; `closed_at` managed by the CASE expression.
- Audit log entry written via `write_audit` with operation `alert.update`, target `alert/{id}`, details `{status, reason}`.

## Callers

- Screen: Alerts (`/alerts`) admin "Update" row action via `api.alerts.patch`.

Source: app/api/alerts.py
