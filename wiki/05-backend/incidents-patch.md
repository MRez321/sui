---
id: ENDPOINT-INCIDENTS-PATCH
title: PATCH /api/v1/incidents/{incident_id}
audience: [developer]
sources:
  - app/api/incidents.py
endpoints: ["PATCH /api/v1/incidents/{incident_id}"]
screens: [/incidents]
verified_at_commit: ce362e5
---

# PATCH /api/v1/incidents/{incident_id}

Update incident status and/or assignee with optimistic revision locking. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| incident_id | UUID | Target incident |

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| status | "open" \| "investigating" \| "closed" | optional | New status; omitted keeps current |
| assigned_to | UUID | optional | New assignee; omitted keeps current |
| revision | int | yes | Expected current revision for optimistic locking |
| reason | string | yes | Reason for change, 1–1000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Success:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "status": "investigating",
  "revision": 4,
  "assigned_to": "550e8400-...-0001"
}
```

`revision` incremented by 1 on every successful update; `updated_at` refreshed.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | incident_not_found | Incident was not found |
| 409 | revision_conflict | Stale incident revision |
| 422 | validation_failed | Invalid status, inactive assignee, missing reason |

## Side effects

- `incidents.status`, `incidents.assigned_to`, `incidents.updated_at`, `incidents.revision` updated.
- Audit log entry written via `write_audit` with operation `incident.update`, target `incident/{id}`, details `{status, reason}`.

## Callers

- Screen: Incidents (`/incidents`) "Update incident state" form via `api.incidents.patch`.

Source: app/api/incidents.py
