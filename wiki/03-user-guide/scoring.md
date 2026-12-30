---
id: SCREEN-SCORING
title: Scoring revisions
audience: [user]
sources:
  - ui/src/components/ScoringView.tsx
  - app/api/scoring.py
endpoints: ["GET /api/v1/scoring/revisions", "POST /api/v1/scoring/revisions", "PATCH /api/v1/scoring/revisions/{revision_id}", "DELETE /api/v1/scoring/revisions/{revision_id}", "POST /api/v1/scoring/revisions/{revision_id}/activate"]
screens: [/scoring]
verified_at_commit: ce362e5
---

# Scoring revisions

Manage versioned scoring-revision payloads (threat family weights and score thresholds) through a draft → activate → archive lifecycle.

## How to get there

Navigate from Policy & response → Scoring in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles; mutation controls shown only for admin.

## Layout walkthrough

- **Page header**: "Scoring revisions" with Refresh button and **Create revision** button (admin only).
- **Revisions table**: columns Version, State, Hash, Created by, Created at, Actions. Each revision row has **Activate** (draft rows, admin) and **Archive** (draft rows, admin) buttons.
- **Create revision modal**: scoring weights editor (threat_intelligence, dns_tunneling, dga, beaconing, behavioral, dns_response, domain_reputation), half-life input, score thresholds (alert, high_priority, review, urgent_review, minimum_independent_families_for_high_confidence), reason input (min 3 chars). `POST /api/v1/scoring/revisions` creates a draft.

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads via GET /api/v1/scoring/revisions |
| Create revision | button | admin only | Opens create revision modal |
| Weights editor | inputs | validated via validateScoringWeights | Sets scoring payload weights |
| Half-life input | number | positive | Sets half-life in payload |
| Score threshold inputs | number | validated | Sets scoring thresholds in payload |
| Reason input | input | required, min 3 chars | Sets create reason |
| Create revision | form submit | admin only, weights valid | POST scoring revisions; creates draft; notify; reload |
| Activate row button | button | admin only, draft state | POST activate with expected_hash; notify; reload |
| Archive row button | button | admin only, draft state | DELETE revision with expected_hash; notify; reload |

## States

- Empty: `EmptyState` "No scoring revisions".
- Loading: `LoadingRows` with placeholder rows.
- Error: `ErrorBanner` with `onRetry={load}` above the table.

## Under the hood

- List: `api.scoring.listRevisions({ state, limit: 100 })` → `GET /api/v1/scoring/revisions`; any authenticated principal; cursor pagination on `version`, descending; state filter optional.
- Create: `api.scoring.createRevision({ payload, reason })` → `POST /api/v1/scoring/revisions`; admin + CSRF; `ScoringCatalog.create_draft` inserts `config_revisions` (kind `scoring`); audit `scoring.create_draft`.
- Update: `api.scoring.updateRevision({ revision_id, payload, expected_hash })` → `PATCH /api/v1/scoring/revisions/{revision_id}`; admin + CSRF; `expected_hash` guard; audit `scoring.update_draft`.
- Activate: `api.scoring.activateRevision({ revision_id, expected_hash })` → `POST .../activate`; admin + CSRF; audit `scoring.activate`.
- Archive: `api.scoring.archiveRevision({ revision_id, expected_hash })` → `DELETE ...`; admin + CSRF; audit `scoring.archive`.

## Edge cases

- Stale `expected_hash` → 409 `revision_conflict`.
- Missing revision → 404 `not_found`.
- Invalid lifecycle transition → 409 `invalid_lifecycle_state`.
- Invalid weights/payload → 422 `validation_failed`.
- Non-admin mutation → 403 `permission_denied` (audited as denied).

## Related

- Feature: [scoring revision management](../06-features/scoring-management.md)
- API endpoints: [GET /api/v1/scoring/revisions](../05-backend/scoring-list.md), [POST /api/v1/scoring/revisions](../05-backend/scoring-create.md), [PATCH/DELETE/POST activate](../05-backend/scoring-lifecycle.md)

Source: ui/src/components/ScoringView.tsx, app/api/scoring.py
