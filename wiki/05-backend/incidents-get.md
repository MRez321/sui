---
id: ENDPOINT-INCIDENTS-GET
title: GET /api/v1/incidents/{incident_id}
audience: [developer]
sources:
  - app/api/incidents.py
endpoints: ["GET /api/v1/incidents/{incident_id}"]
screens: [/incidents]
verified_at_commit: ce362e5
---

# GET /api/v1/incidents/{incident_id}

Get a single incident with its linked alerts, correlations, feedback, and notes merged into a timeline.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| incident_id | UUID | Target incident |

## Response

Success:

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Suspicious DGA wave on host",
  "status": "open",
  "severity": "high",
  "assigned_to": "550e8400-...-0001",
  "created_at": "2026-12-28T09:00:00Z",
  "updated_at": "2026-12-28T10:15:00Z",
  "revision": 3,
  "alerts": ["550e8400-...-0010", "550e8400-...-0011"],
  "timeline": [
    {
      "id": "alert:550e8400-...-0010",
      "type": "alert",
      "event_type": "behavioral",
      "provenance": "observed",
      "alert_id": "...",
      "rule_id": "rule-dns-spike",
      "rule_version": 3,
      "severity": "high",
      "confidence": 0.92,
      "evidence": {...},
      "link_reason": {},
      "created_at": "2026-12-28T09:00:00Z",
      "last_seen": "2026-12-28T10:15:00Z"
    },
    {
      "id": "correlation:...",
      "type": "correlation",
      "event_type": "alert_correlation",
      "provenance": "inferred",
      "left_alert_id": "...",
      "right_alert_id": "...",
      "reason_codes": [...],
      "correlation_rule_version": 2,
      "created_at": "2026-12-28T09:30:00Z"
    },
    {
      "id": "feedback:...",
      "type": "feedback",
      "event_type": "analyst_feedback",
      "provenance": "analyst",
      "actor_id": "...",
      "alert_id": "...",
      "label": "true_positive",
      "created_at": "2026-12-28T09:45:00Z"
    },
    {
      "id": "note:...",
      "type": "note",
      "event_type": "analyst_note",
      "provenance": "analyst",
      "actor_id": "...",
      "body": "Containment in progress",
      "created_at": "2026-12-28T10:00:00Z"
    }
  ]
}
```

Timeline entries sorted by `(created_at, id)`. Types: `alert` (observed), `correlation` (inferred), `feedback` (analyst), `note` (analyst).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 404 | incident_not_found | Incident was not found |

## Callers

- Screen: Incidents (`/incidents`) detail drawer via `api.incidents.get`.

Source: app/api/incidents.py
