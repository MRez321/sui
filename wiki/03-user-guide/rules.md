---
id: SCREEN-RULES
title: Detection rules
audience: [user]
sources:
  - ui/src/components/RulesView.tsx
  - app/api/rules.py
endpoints: ["GET /api/v1/rule-schemas", "GET /api/v1/rules", "POST /api/v1/rules", "POST /api/v1/rules/simulate", "GET /api/v1/rules/{rule_id}/versions", "GET /api/v1/rules/{rule_id}/versions/{version}", "PATCH /api/v1/rules/{rule_id}/versions/{version}", "DELETE /api/v1/rules/{rule_id}/versions/{version}", "POST /api/v1/rules/{rule_id}/versions/{version}/activate", "POST /api/v1/rules/{rule_id}/versions/{version}/retire"]
screens: [/rules]
verified_at_commit: ce362e5
---

# Detection rules

Manage versioned safe detector rules, browse supported schemas, and run bounded read-only simulations.

## How to get there

Navigate from Policy & response → Detection rules in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

The screen has three tabs:

- **Rule catalog** (default): table of rules with columns Rule ID, Detector, Family, Severity, State, Window / cooldown, Actions. State segmented filter (All / Active / Draft / Retired). Each row has a **Simulate** button; admin-only **Activate** (draft rows) and **Retire** (active rows) buttons. Row shows `rev {revision}`.
- **Rule simulator**: bounded read-only simulation form (rule version, source ID, start/end UTC, max windows, reason) and output panel (windows evaluated, matches found, sample match table). Run simulation button disabled for non-admin (`Admin required`).
- **Detector schemas**: table of supported detector kinds with columns Detector kind, Family, Required conditions, Description.

A **New rule** button (admin only) opens the create draft modal: rule_id, detector_kind, family, window_size, cooldown_seconds, severity, conditions JSON (validated), reason (min 3 chars).

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads catalog + schemas |
| New rule button | button | `userRole === 'admin'` | Opens create draft modal |
| State filter | segmented | All/Active/Draft/Retired | Re-runs list with state query param |
| Simulate row button | button | none | Sets simulator rule key, switches tab |
| Activate row button | button | `userRole === 'admin'` && state draft | POST activate; notify "Rule activated"; reload |
| Retire row button | button | `userRole === 'admin'` && state active | POST retire; notify "Rule retired"; reload |
| Run simulation | form submit | disabled for non-admin | POST /api/v1/rules/simulate; read-only projection |
| Create rule | modal form submit | conditions JSON valid, reason min 3 | POST /api/v1/rules; creates draft; notify; reload |

## States

- Empty: `EmptyState` "No rules found" / "Ready to simulate".
- Loading: `LoadingRows` with 5 placeholder rows.
- Error: `ErrorBanner` with `onRetry={load}`.
- No permission: New rule, Activate, Retire omitted for operators; Run simulation shows `Admin required`.

## Under the hood

- Catalog list: `api.rules.list({ state, limit: 100 })` → `GET /api/v1/rules`; groups versions by rule_id, shows newest version's detector_kind/family/severity, active_version, draft_version, latest_version, states.
- Schemas: `api.rules.schemas()` → `GET /api/v1/rule-schemas`.
- Create: `api.rules.create({...})` → `POST /api/v1/rules`; admin + CSRF; creates a draft via `RuleCatalog.create_draft`.
- Update: `api.rules.updateVersion(...)` → `PATCH /api/v1/rules/{rule_id}/versions/{version}`; admin + CSRF; `expected_revision` for optimistic lock.
- Activate/retire/archive: `api.rules.activateVersion/retireVersion/archiveVersion(...)` → POST/DELETE lifecycle transitions; admin + CSRF; `expected_revision` required.
- Versions list: `api.rules.ruleVersions(...)` → `GET /api/v1/rules/{rule_id}/versions`.
- Version get: `api.rules.ruleVersion(...)` → `GET /api/v1/rules/{rule_id}/versions/{version}`.
- Simulate: `api.rules.simulate({...})` → `POST /api/v1/rules/simulate`; admin + CSRF; bounded read-only (max 31 days, max 1000 windows, 5s statement timeout).

## Edge cases

- Catalog conflict (409 `revision_conflict`): stale `expected_revision` or content hash.
- Catalog not found (404 `not_found`): rule/version missing.
- Invalid lifecycle state (409 `invalid_lifecycle_state`): transition not allowed in current state.
- Validation failed (422 `validation_failed`): invalid rule definition, simulation range, window count.
- Permission denied (403 `permission_denied`): non-admin mutation; audited with outcome `denied`.
- Simulation: timezone-aware start/end required; `end <= start` or range > 31 days → 422; window count > max_windows → 422; `expected_content_hash` mismatch → 409.
- Lifecycle states: draft, active, retired, archived. Draft → activate → active → retire → retired → archive → archived.

## Related

- Feature: [rule lifecycle & simulation](../06-features/rule-lifecycle.md)
- API endpoints: [GET /api/v1/rules](../05-backend/rules-list.md), [POST /api/v1/rules](../05-backend/rules-create.md), [GET /api/v1/rule-schemas](../05-backend/rules-schemas.md), [POST /api/v1/rules/simulate](../05-backend/rules-simulate.md), lifecycle transitions [PATCH/DELETE/POST activate/retire](../05-backend/rules-lifecycle.md), versions [GET versions / GET version](../05-backend/rules-versions.md)

Source: ui/src/components/RulesView.tsx, app/api/rules.py
