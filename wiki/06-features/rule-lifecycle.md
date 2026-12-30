---
id: FEAT-RULE-LIFECYCLE
title: Rule lifecycle & simulation
audience: [user, developer]
sources:
  - ui/src/components/RulesView.tsx
  - app/api/rules.py
endpoints: ["GET /api/v1/rule-schemas", "GET /api/v1/rules", "POST /api/v1/rules", "POST /api/v1/rules/simulate", "GET /api/v1/rules/{rule_id}/versions", "GET /api/v1/rules/{rule_id}/versions/{version}", "PATCH /api/v1/rules/{rule_id}/versions/{version}", "DELETE /api/v1/rules/{rule_id}/versions/{version}", "POST /api/v1/rules/{rule_id}/versions/{version}/activate", "POST /api/v1/rules/{rule_id}/versions/{version}/retire"]
screens: [/rules]
verified_at_commit: ce362e5
---

# Rule lifecycle & simulation

What it is: versioned safe detector rules with a draft → activate → active → retire → archive lifecycle, plus bounded read-only simulation against historical metric windows.

## User journey

1. Open Policy & response → Detection rules. The catalog tab loads rules via `GET /api/v1/rules` and renders them grouped by rule_id with active/draft/latest versions and lifecycle states. A State filter (All/Active/Draft/Retired) narrows results.
2. Browse supported detector schemas in the schemas tab via `GET /api/v1/rule-schemas`.
3. Create a draft rule (admin only): click **New rule**, fill rule_id, detector_kind, family, window_size, cooldown_seconds, severity, conditions JSON, and reason (min 3 chars). `POST /api/v1/rules` creates the draft at `edit_revision 1`.
4. Edit a draft (admin only): `PATCH /api/v1/rules/{rule_id}/versions/{version}` with `expected_revision` for optimistic locking.
5. Activate a draft (admin only): click **Activate** on a draft row → `POST .../activate`. One active version per rule is enforced.
6. Retire an active rule (admin only): click **Retire** on an active row → `POST .../retire`.
7. Archive a draft (admin only): `DELETE /api/v1/rules/{rule_id}/versions/{version}` → archive.
8. Simulate (admin only): in the simulator tab, pick a rule version, source ID, start/end (timezone-aware, ≤ 31 days apart), max windows (≤ 1000), and reason. `POST /api/v1/rules/simulate` runs a read-only projection over metric windows with a 5s statement timeout and returns matches + latency.

## Data flow

```mermaid
sequenceDiagram
    participant U as Analyst (UI)
    participant R as RulesView
    participant API as FastAPI /api/v1/rules
    participant C as RuleCatalog
    participant DB as PostgreSQL (rule_versions, metric_windows, config_revisions)

    U->>R: Open catalog; optional state filter
    R->>API: GET /api/v1/rules {state, limit}
    API->>DB: SELECT distinct rule_id; join latest versions; load active scoring revision
    DB-->>API: rule groups + scoring
    API-->>R: items + next_cursor
    R-->>U: catalog table

    U->>R: New rule (admin) → definition + reason
    R->>API: POST /api/v1/rules {rule_id, ..., reason}
    API->>C: create_draft(payload, actor, reason, now)
    C->>DB: INSERT rule_versions (draft, edit_revision 1); write_audit rule.create_draft
    DB-->>C: record
    API-->>R: RuleVersionRecord view (201)
    R-->>U: notify "Draft rule created"; reload catalog

    U->>R: Activate (admin) on draft row
    R->>API: POST .../activate {expected_revision, reason}
    API->>C: activate(rule_id, version, expected_revision, actor, reason, now)
    C->>DB: UPDATE lifecycle_state=active, activated_at=now; write_audit rule.activate
    DB-->>C: record
    API-->>R: updated RuleVersionRecord
    R-->>U: notify "Rule activated"; reload

    U->>R: Simulate (admin) → rule version, source, window, reason
    R->>API: POST /api/v1/rules/simulate {...}
    API->>DB: SET LOCAL statement_timeout='5s'; SELECT metric_windows in range
    API->>API: simulate_rule_window per window (read-only projection)
    DB-->>API: rows
    API-->>R: {estimate, read_only, dataset, catalog, scoring_revision, matches, match_count, latency_ms}
    R-->>U: simulation output panel
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /rules |
| Endpoints | GET /api/v1/rule-schemas, GET/POST /api/v1/rules, POST /api/v1/rules/simulate, GET versions, PATCH/DELETE/POST activate/retire |
| Models | RuleVersion, ConfigRevision (scoring), MetricWindow |
| Jobs | analysis (produces metric windows rules simulate over) |

## Permissions

- Read catalog/schemas/versions: any authenticated principal.
- Create/update/activate/retire/archive/simulate: admin only (CSRF token required).
- Denied mutations audited with outcome `denied`.

## Limits & edge cases

- Pagination: cursor-based on `rule_id` (list) or `version` (versions), default limit 50, max 200.
- Simulation: timezone-aware start/end; `end <= start` or range > 31 days → 422; matched windows > max_windows → 422; `expected_content_hash` mismatch → 409 `revision_conflict`; 5s statement timeout.
- One active + one draft per rule enforced by partial unique indexes.
- Error envelope: `{"error": {"code", "message", "request_id", "fields?"}}`; validation failures use `code: "validation_failed"`; permission denied uses `code: "permission_denied"`.

Source: ui/src/components/RulesView.tsx, app/api/rules.py
