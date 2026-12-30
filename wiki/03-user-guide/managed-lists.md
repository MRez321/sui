---
id: SCREEN-MANAGED-LISTS
title: Managed intelligence lists
audience: [user]
sources:
  - ui/src/components/ManagedListsView.tsx
  - app/api/lists.py (managed lists section)
  - app/api/managed_list_actions.py
endpoints: ["GET /api/v1/lists", "GET /api/v1/lists/{list_id}", "POST /api/v1/lists", "POST /api/v1/lists/{list_id}/stage", "POST /api/v1/lists/{list_id}/activate", "POST /api/v1/lists/{list_id}/retire", "GET /api/v1/lists/{list_id}/entries", "GET /api/v1/lists/{list_id}/matches", "GET /api/v1/lists/{list_id}/revisions", "POST /api/v1/lists/{list_id}/propose-actions"]
screens: [/managed-lists]
verified_at_commit: ce362e5
---

# Managed intelligence lists

Upload, stage, validate, activate, and retire versioned domain/IP lists; propose response actions from active revisions.

## How to get there

Navigate from Lists → Managed lists in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles; create/stage/activate/retire/propose-actions controls shown only for admin.

## Layout walkthrough

- **Page header**: "Managed intelligence lists" title with subtitle "Upload, stage, validate, activate, and propose response actions from versioned domain/IP lists." Refresh button (disabled while loading) and **New list** button (admin only).
- **InfoBanner**: "IP entries are stored for reference; scoring currently evaluates exact-domain signals only within the 250 same-family cap."
- **List rail**: each list as a selectable item showing name, lifecycle state badge, version.
- **Detail panel**: name, lifecycle state badge, source_provenance, content hash; admin actions: Stage entries / Activate (non-active) / Propose actions + Retire (active).
- **Tabs**: Entries (kind, value, normalized), Matches (domain, clients, hits, last seen), Revisions (version, state, content hash, entries, reason, created).

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads lists via GET /api/v1/lists |
| New list button | button | admin only | Opens create managed list modal |
| List rail item | clickable | — | Selects a list, loads detail |
| List name input | text | required | Sets list name |
| Source provenance input | text | required | Sets source provenance |
| Source URL input | text | optional URL | Sets source URL |
| Reason input | text | required, min 3 chars | Sets create/reason |
| Create draft | form submit | admin only, reason ≥ 3 | POST /api/v1/lists; notify; reload |
| Stage entries | button | admin only | Opens stage entries modal |
| Stage content | textarea | — | Sets staged content |
| Stage format | select | txt/csv | Sets stage format |
| Stage | form submit | admin only | POST .../stage; notify; reload detail |
| Activate button | button | admin only, non-active | POST .../activate with expected_hash; notify; reload |
| Retire button | button | admin only, active | POST .../retire with expected_hash; notify; reload |
| Propose actions | button | admin only, active revision | POST .../propose-actions; notify |
| Revisions table | table | — | Lists revision versions/states/hashes |

## States

- No lists: `EmptyState` "No managed lists yet" with "Create first list" button (admin).
- Loading: `LoadingRows` with 5 placeholder rows.
- Error: `ErrorBanner` with `onRetry={loadLists}` above the content.
- Entries/matches/revisions empty: per-tab "no data" messages.

## Under the hood

- List: `api.lists.list({ limit: 100 })` → `GET /api/v1/lists`; any authenticated principal; cursor pagination.
- Get: `api.lists.get(list_id)` → `GET /api/v1/lists/{list_id}`.
- Create: `api.lists.create({ name, source_provenance, source_url, reason })` → `POST /api/v1/lists`; admin + CSRF; kind `intelligence`; reason ≥ 3.
- Stage: `api.lists.stage(list_id, { content, format_hint, reason })` → `POST /api/v1/lists/{list_id}/stage`; admin + CSRF; validates content, returns valid_count/version.
- Activate/Retire: `api.lists.activate|retire(list_id, { expected_hash, reason })` → `POST .../activate|/retire`; admin + CSRF; expected_hash guard; lifecycle transition.
- Entries: `api.lists.entries(list_id, { limit: 100 })` → `GET .../entries`.
- Matches: `api.lists.matches(list_id, { limit: 100 })` → `GET .../matches`.
- Revisions: `api.lists.revisions(list_id, { limit: 50 })` → `GET .../revisions`.
- Propose actions: `api.lists.proposeActions(list_revision_id, { list_revision_id, ttl_seconds, reason })` → `POST /api/v1/managed-lists/{list_revision_id}/propose-actions`; admin + CSRF; only active revisions; domain entries only; per-entry evaluate/refusal/proposal; max_actions_per_hour=10, max_active_actions=100; default ttl 3600.

## Edge cases

- Non-active revision for propose-actions → 409 `invalid_lifecycle_state`.
- Stale expected_hash → 409 `revision_conflict`.
- Missing revision → 404 `not_found`.
- Invalid content/format → 422 `validation_failed`.
- Reason required, min 3 chars.

## Related

- Feature: [managed intelligence lists](../06-features/managed-lists.md)
- API endpoints: [GET/POST /api/v1/lists](../05-backend/managed-lists-list.md), [stage/activate/retire/entries/matches/revisions/propose-actions](../05-backend/managed-lists-lifecycle.md)

Source: ui/src/components/ManagedListsView.tsx, app/api/lists.py, app/api/managed_list_actions.py
