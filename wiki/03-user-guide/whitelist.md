---
id: SCREEN-WHITELIST
title: Response whitelist
audience: [user]
sources:
  - ui/src/components/WhitelistActionsView.tsx (WhitelistView)
  - app/api/whitelist.py
endpoints: ["GET /api/v1/whitelist", "POST /api/v1/whitelist", "DELETE /api/v1/whitelist/{entry_id}"]
screens: [/whitelist]
verified_at_commit: ce362e5
---

# Response whitelist

Protect known-benign domains and assets from automated response proposals.

## How to get there

Navigate from Response → Whitelist in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

- **Page header**: "Response whitelist" title with subtitle "Protect known-benign domains and assets from automated response proposals." Refresh button (disabled while loading) and **Add entry** button (admin only).
- **Results table**: columns Value, Kind / scope, Purpose, Status, Expires, Reason, Action (admin only). Each row with non-revoked status has a **Revoke** button opening a revoke reason prompt.
- **Add entry modal**: Kind select (domain/ip), Scope select, Value input, Purpose input, Reason input (min 3 chars), optional expires_at datetime.

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads via GET /api/v1/whitelist |
| Add entry button | button | admin only | Opens add entry modal |
| Kind select | select | domain/ip | Sets entry kind |
| Scope input | input | free text | Sets entry scope |
| Value input | input | min 1, max 253 | Sets whitelist value |
| Purpose input | input | response_protection / detection_suppression | Sets entry purpose |
| Reason input | input | required, min 3 chars | Sets entry reason |
| Expires input | datetime-local | must be timezone-aware, future | Sets expiry |
| Add entry | form submit | admin only, reason required | POST /api/v1/whitelist; notify; reload |
| Revoke button | button | admin only, not already revoked | Opens revoke reason prompt |
| Revoke | form submit | revision required, reason min 3 | DELETE /api/v1/whitelist/{id}; notify; reload |

## States

- Empty: `EmptyState` "Whitelist is empty".
- Loading: `LoadingRows` with 4 placeholder rows.
- Error: `ErrorBanner` with `onRetry={load}` above the table.

## Under the hood

- List: `api.whitelist.list({ limit: 100 })` → `GET /api/v1/whitelist`; any authenticated principal; cursor pagination on (`created_at`, `id`), descending.
- Create: `api.whitelist.create({ kind, scope, value, purpose, reason, expires_at })` → `POST /api/v1/whitelist`; admin + CSRF; purpose must be `response_protection` or `detection_suppression`; value canonicalized via `canonical_whitelist_value` (exact domain → `canonical_exact_domain`; client exact → IP; client cidr → IP network); expiry must be timezone-aware and in the future; source_id must exist if given; audit `whitelist.create`. Duplicate active scope → 409 `scope_conflict`.
- Revoke: `api.whitelist.revoke(id, { revision, reason })` → `DELETE /api/v1/whitelist/{id}`; admin + CSRF; entry must exist and not already revoked; revision must match (409 `revision_conflict`); sets `revoked_at`, `revoked_by`, `revoke_reason`, increments revision; audit `whitelist.revoke`. Entry not found → 404 `whitelist_not_found`.

## Edge cases

- Purpose outside allowed set → 422 `validation_failed` ("Whitelist purpose is invalid").
- Invalid kind/scope/value combination → 422 `validation_failed` ("Whitelist value or scope is invalid").
- Expiry missing timezone → 422 `validation_failed` ("Expiry must include a timezone").
- Expiry not in future → 422 `validation_failed` ("Expiry must be in the future").
- Revoke with stale revision → 409 `revision_conflict` ("Stale whitelist revision").
- Revoke already-revoked entry → 409 `state_conflict` ("Whitelist entry is already revoked").

## Related

- Feature: [response whitelist](../06-features/response-whitelist.md)
- API endpoints: [GET /api/v1/whitelist](../05-backend/whitelist-list.md), [POST /api/v1/whitelist](../05-backend/whitelist-create.md), [DELETE /api/v1/whitelist/{entry_id}](../05-backend/whitelist-revoke.md)

Source: ui/src/components/WhitelistActionsView.tsx, app/api/whitelist.py
