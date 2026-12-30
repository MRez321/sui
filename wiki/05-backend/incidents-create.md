---
id: ENDPOINT-INCIDENTS-CREATE
title: POST /api/v1/incidents
audience: [developer]
sources:
  - app/api/incidents.py
endpoints: ["POST /api/v1/incidents"]
screens: [/incidents]
verified_at_commit: ce362e5
---

# POST /api/v1/incidents

Create a new incident and optionally link existing alerts. Admin-only mutation.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| title | string | yes | Incident title, 1–200 characters |
| severity | string | yes | Severity (critical/high/medium/low) |
| alert_ids | list[UUID] | no | Alerts to link (default empty) |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201):

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Suspicious DGA wave on host",
  "status": "open",
  "severity": "high",
  "revision": 1
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 422 | validation_failed | Title empty/too long, severity empty/too long |

## Side effects

- Inserts `incidents` row with status `open`, `assigned_to NULL`, `revision 1`.
- Inserts `incident_alerts` rows for each `alert_id` (link_reason `"{}"`, `ON CONFLICT DO NOTHING`).
- Audit log entry written via `write_audit` with operation `incident.create`, target `incident/{id}`, details `{alert_count}`.

## Callers

- Screen: Incidents (`/incidents`) create modal via `api.incidents.create`.

Source: app/api/incidents.py
