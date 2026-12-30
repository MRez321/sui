---
id: SCREEN-DYNAMIC-LISTS
title: Dynamic client lists
audience: [user]
sources:
  - ui/src/components/DynamicListsView.tsx
  - app/api/lists.py (dynamic lists section)
endpoints: ["GET /api/v1/lists/dynamic", "GET /api/v1/lists/dynamic/{list_id}", "POST /api/v1/lists/dynamic", "POST /api/v1/lists/dynamic/{list_id}/conditions", "POST /api/v1/lists/dynamic/{list_id}/conditions/{version}/activate", "POST /api/v1/lists/dynamic/{list_id}/preview", "POST /api/v1/lists/dynamic/{list_id}/evaluate", "GET /api/v1/lists/dynamic/{list_id}/membership", "GET /api/v1/lists/dynamic/{list_id}/membership/history", "POST /api/v1/lists/dynamic/{list_id}/export"]
screens: [/dynamic-lists]
verified_at_commit: ce362e5
---

# Dynamic client lists

Define safe predicate-based client lists, run bounded previews/evaluations, and export membership as CSV/TXT.

## How to get there

Navigate from Lists → Dynamic lists in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles; create/stage/preview/evaluate controls shown only for admin.

## Layout walkthrough

- **Page header**: "Dynamic client lists" title with subtitle "Define safe predicate-based lists, run bounded previews, and export membership." Refresh button (disabled while loading) and **New dynamic list** button (admin only).
- **List rail**: each list as a selectable item showing name, state badge, schedule cron.
- **Detail panel**: name, state badge, schedule cron, current member count, plus export CSV/TXT buttons and (admin) Stage condition / Preview / Evaluate buttons.
- **Condition revisions**: each revision shows version, state, composition, predicates JSON; admin has Activate button for non-active revisions.
- **Preview/Evaluate banner**: summary showing inspected, eligible, matched clients in the selected window.
- **Current membership table**: Client IP, Hostname, Matched at, Score bar.

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads lists via GET /api/v1/lists/dynamic |
| New dynamic list button | button | admin only | Opens create dynamic list modal |
| List rail item | clickable | — | Selects a list, loads detail |
| CSV export button | button | — | POST .../export format=csv; file download |
| TXT export button | button | — | POST .../export format=txt; file download |
| Stage condition | button | admin only | Opens stage condition modal |
| Composition select | select | all/any | Sets predicate composition |
| Predicate kind select | select | registered kinds | Sets condition kind |
| Predicate params | inputs | per-kind validation | Sets condition parameters |
| Stage condition | form submit | reason ≥ 3 | POST .../conditions; notify; reload detail |
| Preview button | button | admin only | POST .../preview; banner summary |
| Evaluate button | button | admin only | POST .../evaluate; reload membership |
| Activate button | button | admin only | POST .../activate{version}; reload detail |

## States

- No lists: `EmptyState` "No dynamic lists".
- Loading: `LoadingRows` with 4 placeholder rows.
- Error: `ErrorBanner` with `onRetry={loadLists}` above the content.
- Membership empty: "No clients matched yet. Run Evaluate to compute membership."

## Under the hood

- List: `api.dynamicLists.list({ limit: 100 })` → `GET /api/v1/lists/dynamic`; any authenticated principal; cursor pagination.
- Get: `api.dynamicLists.get(list_id)` → `GET /api/v1/lists/dynamic/{list_id}`.
- Create: `api.dynamicLists.create({ name, kind, schedule_cron, reason })` → `POST /api/v1/lists/dynamic`; admin + CSRF; kind `client_list`; reason ≥ 3.
- Stage condition: `api.dynamicLists.stageConditions(list_id, { composition, predicates, reason })` → `POST /api/v1/lists/dynamic/{list_id}/conditions`; admin + CSRF; reason ≥ 3; params validated per-kind (min/max, numbers, checkboxes).
- Activate condition: `api.dynamicLists.activateCondition(list_id, version, { expected_hash, reason })` → `POST .../conditions/{version}/activate`.
- Preview/Evaluate: `api.dynamicLists.preview|evaluate(list_id, { condition_revision_id, window_minutes, reason })` → `POST .../preview|/evaluate`; condition must exist; window bounded.
- Membership: `api.dynamicLists.membership(list_id, { limit: 100 })` → `GET .../membership`; history: `api.dynamicLists.membershipHistory(list_id, { limit: 50 })` → `GET .../membership/history`.
- Export: `api.dynamicLists.export(list_id, { format })` → `POST .../export`; format csv/txt; triggers browser file download.

## Edge cases

- No active condition revision → "No conditions" error before preview/evaluate.
- Invalid predicate params → client-side validation error before API call.
- Stale `expected_hash` → 409 `revision_conflict` on activate.
- List not found → 404.
- Invalid kind/cron → 422 `validation_failed` on create.

## Related

- Feature: [dynamic client lists](../06-features/dynamic-lists.md)
- API endpoints: [GET/POST /api/v1/lists/dynamic](../05-backend/dynamic-lists-list.md), [conditions/activate/preview/evaluate/export](../05-backend/dynamic-lists-lifecycle.md)

Source: ui/src/components/DynamicListsView.tsx
