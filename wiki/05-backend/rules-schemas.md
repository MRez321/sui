---
id: ENDPOINT-RULES-SCHEMAS
title: GET /api/v1/rule-schemas
audience: [developer]
sources:
  - app/api/rules.py
endpoints: ["GET /api/v1/rule-schemas"]
screens: [/rules]
verified_at_commit: ce362e5
---

# GET /api/v1/rule-schemas

List supported detector rule schemas.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

No parameters.

## Response

Success:

```json
{
  "schemas": [
    {
      "detector_kind": "burst",
      "family": "volume",
      "required_conditions": ["threshold_count", "window_seconds"],
      "description": "Triggers when event count exceeds a threshold within a window."
    }
  ]
}
```

Shape is whatever `get_rule_schemas()` returns from `app/rules/catalog.py`.

## Error cases

None specific beyond standard auth errors.

## Callers

- Screen: Detection rules (`/rules`) schemas tab via `api.rules.schemas`.

Source: app/api/rules.py
