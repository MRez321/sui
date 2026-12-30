---
id: ENDPOINT-RULES-LIST
title: GET /api/v1/rules
audience: [developer]
sources:
  - app/api/rules.py
endpoints: ["GET /api/v1/rules"]
screens: [/rules]
verified_at_commit: ce362e5
---

# GET /api/v1/rules

List rules grouped by rule_id with their latest version and lifecycle states.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| family | str | query | Filter by family |
| detector_kind | str | query | Filter by detector kind |
| state | str | query | Filter by lifecycle state |
| cursor | str | query | Cursor from a previous page (`next_cursor`) |
| limit | int | query | Page size, 1–200 (default 50) |

## Response

Success:

```json
{
  "items": [
    {
      "rule_id": "rule-dns-spike",
      "detector_kind": "burst",
      "family": "volume",
      "family_maximum_weight": 10,
      "active_version": 2,
      "draft_version": 3,
      "latest_version": 3,
      "states": ["active", "draft"]
    }
  ],
  "next_cursor": null
}
```

- Groups versions by `rule_id`; shows the newest version's `detector_kind`/`family`/`severity`.
- `active_version`/`draft_version` are version numbers by `lifecycle_state`; `latest_version` is the highest version overall.
- Cursor encodes scope `rules`, active filters, position key `("rule_id",)`; ordering `rule_id` ASC.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid |

## Callers

- Screen: Detection rules (`/rules`) catalog tab via `api.rules.list` with `limit: 100`.

Source: app/api/rules.py
