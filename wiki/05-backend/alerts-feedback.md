---
id: ENDPOINT-ALERTS-FEEDBACK
title: POST /api/v1/alerts/{alert_id}/feedback
audience: [developer]
sources:
  - app/api/alerts.py
endpoints: ["POST /api/v1/alerts/{alert_id}/feedback"]
screens: [/alerts]
verified_at_commit: ce362e5
---

# POST /api/v1/alerts/{alert_id}/feedback

Submit analyst feedback for an alert. Available to both `admin` and `operator` roles.

## Auth / role

Any authenticated principal (session cookie `ts_session`) plus a valid CSRF token via the `X-CSRF-Token` header.

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| alert_id | UUID | Target alert |

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| label | "true_positive" \| "false_positive" \| "benign" \| "needs_investigation" | yes | Classification label (pattern `^(true_positive\|false_positive\|benign\|needs_investigation)$`) |
| reason | string | yes | Analyst rationale, 1–10000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440003",
  "alert_id": "550e8400-e29b-41d4-a716-446655440000",
  "label": "true_positive"
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | alert_not_found | Alert was not found |
| 422 | validation_failed | Label or reason invalid |

## Side effects

- Inserts a row into `feedback` (id, alert_id, user_id, label, reason, created_at).
- Audit log entry written via `write_audit` with operation `alert.feedback`, target `alert/{id}`, details `{label}`.

## Callers

- Screen: Alerts (`/alerts`) "Feedback" row action via `api.alerts.feedback`.

Source: app/api/alerts.py
