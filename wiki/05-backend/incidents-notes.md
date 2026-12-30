---
id: ENDPOINT-INCIDENTS-NOTES
title: POST /api/v1/incidents/{incident_id}/notes
audience: [developer]
sources:
  - app/api/incidents.py
endpoints: ["POST /api/v1/incidents/{incident_id}/notes"]
screens: [/incidents]
verified_at_commit: ce362e5
---

# POST /api/v1/incidents/{incident_id}/notes

Add an analyst note to an incident. Admin-only mutation.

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
| body | string | yes | Note text, 1–10000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440005",
  "incident_id": "550e8400-e29b-41d4-a716-446655440000"
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | incident_not_found | Incident was not found |
| 422 | validation_failed | Body empty or over 10000 chars |

## Side effects

- Inserts `incident_notes` row (id, incident_id, author_id, body, created_at).
- Audit log entry written via `write_audit` with operation `incident.note`, target `incident/{id}`.

## Callers

- Screen: Incidents (`/incidents`) "Append note" form via `api.incidents.addNote`.

Source: app/api/incidents.py
