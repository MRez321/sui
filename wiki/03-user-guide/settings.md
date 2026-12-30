---
id: SCREEN-SETTINGS
title: Baseline settings
audience: [user]
sources:
  - ui/src/components/AdminSettingsView.tsx (SettingsView)
  - app/api/settings.py
endpoints: ["GET /api/v1/settings", "PATCH /api/v1/settings"]
screens: [/settings]
verified_at_commit: ce362e5
---

# Baseline settings

Redacted runtime settings. Secrets, source, auth, and response controls are excluded by policy.

## How to get there

Navigate from Administration → Baseline settings in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

- **Page header**: "Baseline settings" title with subtitle "Redacted runtime settings. Secrets, source, auth, and response controls are excluded by policy." A Refresh button reloads (disabled while loading).
- **Editable baseline parameters form**: revision + updated timestamp header; three editable fields:
  - `baseline.days` (rolling window length for client baselines), number 1–90
  - `baseline.minimum_complete_days` (required full collection days before baseline ready), number 1–90
  - `baseline.minimum_events` (minimum observed queries before deviation scoring activates), number ≥ 1
  - All inputs disabled for non-admin (`userRole !== 'admin'`).
  - Change reason input (required, min 1 char), admin only.
- **Save settings** button (admin only): `PATCH /api/v1/settings`; notifies "Settings saved" with new revision on success.
- **Connection configuration panel**: Client mode (`api.getMode()`) and API base URL (`api.getBaseUrl()` or same-origin). InfoBanner notes all API calls flow through `src/api/threatSentinelApi.js` with automatic `X-CSRF-Token` injection.

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads via GET /api/v1/settings |
| baseline.days input | number | min 1, max 90 (client); server bounds (1, 30) | Sets proposed value |
| baseline.minimum_complete_days input | number | min 1, max 90 (client); server bounds (1, 30) | Sets proposed value |
| baseline.minimum_events input | number | min 1 (client); server bounds (1, None) | Sets proposed value |
| Change reason input | input | required, min 1 char | Sets patch reason |
| Save settings | form submit | admin only, reason required | PATCH settings with current revision; notify "Settings saved"; reload data |

## States

- Loading: `LoadingRows` with 3 placeholder rows.
- Error: `ErrorBanner` with `onRetry={load}` above the form.
- No permission: inputs disabled and Save button omitted for operators.

## Under the hood

- GET: `api.settings.get()` → `GET /api/v1/settings`; returns redacted `settings` (only `EDITABLE_SETTINGS` keys present in payload), `revision`, `active`.
- PATCH: `api.settings.patch({ revision, changes, reason })` → `PATCH /api/v1/settings`; admin + CSRF; revision must match current (409 `revision_conflict` otherwise); changes must be non-empty; each key must be in `EDITABLE_SETTINGS` with int value within bounds; inserts a new `config_revisions` row (kind `settings`) with content_hash; returns `{revision, status: "pending", activated: False}`.
- Audit: `settings.propose` with details `{reason, keys}`.

## Edge cases

- Empty changes → 422 `validation_failed` ("At least one setting is required").
- Unknown key → 422 `validation_failed` ("Setting is not editable").
- Non-int or out-of-bounds value → 422 `validation_failed` ("Setting value is invalid").
- Stale revision → 409 `revision_conflict` ("Stale settings revision").
- Settings are proposed (status `pending`, `activated: False`); activation is separate from this UI.

## Related

- Feature: [settings management](../06-features/settings-management.md)
- API endpoints: [GET /api/v1/settings](../05-backend/settings-get.md), [PATCH /api/v1/settings](../05-backend/settings-patch.md)

Source: ui/src/components/AdminSettingsView.tsx, app/api/settings.py
