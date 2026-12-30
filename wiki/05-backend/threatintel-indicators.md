---
id: ENDPOINT-THREATINTEL-INDICATORS
title: GET /api/v1/threat-intel
audience: [developer]
sources:
  - app/api/threat_intel.py
endpoints: ["GET /api/v1/threat-intel"]
screens: [/threat-intel]
verified_at_commit: ce362e5
---

# GET /api/v1/threat-intel

List threat intelligence indicators with optional filters and cursor pagination.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| feed_id | UUID | query | Filter by feed id |
| kind | str | query | Filter by indicator kind |
| value | str | query | Filter by indicator value |
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | 1–200 (default 50) |

## Response

Success:

```json
{
  "items": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "feed_id": "...",
      "kind": "domain",
      "value": "malicious.example.com",
      "canonical": "malicious.example.com",
      "scope": "exact",
      "confidence": 85,
      "severity": "high",
      "first_seen": "2026-12-01T00:00:00Z",
      "last_seen": "2026-12-28T09:00:00Z",
      "expires_at": "2027-01-15T00:00:00Z",
      "revoked": false,
      "provenance": "feed.example.com"
    }
  ],
  "next_cursor": null
}
```

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Threat intel (`/threat-intel`) indicators table via `api.threatIntel.listIndicators`.

Source: app/api/threat_intel.py
