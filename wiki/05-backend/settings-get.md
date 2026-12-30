---
id: ENDPOINT-SETTINGS-GET
title: GET /api/v1/settings
audience: [developer]
sources:
  - app/api/settings.py
endpoints: ["GET /api/v1/settings"]
screens: [/settings]
verified_at_commit: ce362e5
---

# GET /api/v1/settings

Get redacted runtime settings (baseline parameters only).

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

No parameters.

## Response

Success:

```json
{
  "settings": {
    "baseline.days": 7,
    "baseline.minimum_complete_days": 3,
    "baseline.minimum_events": 100
  },
  "revision": 2,
  "active": true
}
```

- Only keys in `EDITABLE_SETTINGS` (`baseline.days`, `baseline.minimum_complete_days`, `baseline.minimum_events`) that are present in the payload are returned.
- `revision` is the latest `config_revisions` version for kind `settings`.
- `active` is whether the latest revision has `activated_at` set.
- If no settings revision exists: `{"settings": {}, "revision": 0, "active": False}`.

## Error cases

None specific beyond standard auth errors.

## Callers

- Screen: Baseline settings (`/settings`) via `api.settings.get`.

Source: app/api/settings.py
