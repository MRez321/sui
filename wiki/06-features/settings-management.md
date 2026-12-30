---
id: FEAT-SETTINGS-MANAGEMENT
title: Settings management
audience: [user, developer]
sources:
  - ui/src/components/AdminSettingsView.tsx (SettingsView)
  - app/api/settings.py
endpoints: ["GET /api/v1/settings", "PATCH /api/v1/settings"]
screens: [/settings]
verified_at_commit: ce362e5
---

# Settings management

What it is: proposing revisions to editable baseline parameters (baseline.days, baseline.minimum_complete_days, baseline.minimum_events) with optimistic revision locking. Secrets, source, auth, and response controls are excluded by policy.

## User journey

1. Open Administration → Baseline settings. The screen loads settings via `GET /api/v1/settings` and shows the editable baseline parameters form pre-filled from `res.settings` (defaults 7 / 3 / 100 when absent).
2. Modify one or more values (number inputs with client bounds 1–90 for days, 1–90 for complete days, ≥1 for events; server enforces (1,30)/(1,30)/(1,None)).
3. Enter a change reason (required) and save (admin only). `PATCH /api/v1/settings` validates non-empty changes, known keys, int values within bounds, and matching revision; on success returns `{revision, status: "pending", activated: False}` and notifies "Settings saved".

## Data flow

```mermaid
sequenceDiagram
    participant U as Admin (UI)
    participant S as SettingsView
    participant API as FastAPI /api/v1/settings
    participant DB as PostgreSQL (config_revisions)

    U->>S: Open settings page
    S->>API: GET /api/v1/settings
    API->>DB: SELECT config_revisions WHERE kind='settings' ORDER BY version DESC LIMIT 1
    DB-->>API: row or none
    API-->>S: {settings, revision, active}
    S-->>U: form rendered

    U->>S: Edit values + reason; Save settings
    S->>API: PATCH /api/v1/settings {revision, changes, reason}
    API->>DB: SELECT current settings revision; check body.revision == current
    alt mismatch
        API-->>S: 409 revision_conflict
        S-->>U: error banner
    else match
        API->>DB: INSERT config_revisions (kind=settings, version+1, content_hash, payload, activated_at NULL); write_audit settings.propose
        DB-->>API: ok
        API-->>S: {revision, status: pending, activated: False} (202)
        S-->>U: notify "Settings saved"; reload form
    end
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /settings |
| Endpoints | GET /api/v1/settings, PATCH /api/v1/settings |
| Models | ConfigRevision |

## Permissions

- Read settings: any authenticated principal.
- Propose settings: admin only (CSRF required).

## Limits & edge cases

- Editable keys bounded: baseline.days (1–30), baseline.minimum_complete_days (1–30), baseline.minimum_events (≥1).
- Unknown key → 422; non-int/out-of-bounds → 422; empty changes → 422; stale revision → 409.
- Settings are proposed with `activated: False`; activation path is separate from this screen.

Source: ui/src/components/AdminSettingsView.tsx, app/api/settings.py
