---
id: FEAT-DYNAMIC-LISTS
title: Dynamic client lists
audience: [user, developer]
sources:
  - ui/src/components/DynamicListsView.tsx
  - app/api/lists.py (dynamic lists section)
endpoints: ["GET /api/v1/lists/dynamic", "GET /api/v1/lists/dynamic/{list_id}", "POST /api/v1/lists/dynamic", "POST /api/v1/lists/dynamic/{list_id}/conditions", "POST /api/v1/lists/dynamic/{list_id}/conditions/{version}/activate", "POST /api/v1/lists/dynamic/{list_id}/preview", "POST /api/v1/lists/dynamic/{list_id}/evaluate", "GET /api/v1/lists/dynamic/{list_id}/membership", "GET /api/v1/lists/dynamic/{list_id}/membership/history", "POST /api/v1/lists/dynamic/{list_id}/export"]
screens: [/dynamic-lists]
verified_at_commit: ce362e5
---

# Dynamic client lists

What it is: predicate-based dynamic client lists with versioned conditions, bounded preview/evaluation, and CSV/TXT membership export.

## User journey

1. Open Lists → Dynamic lists. The rail loads lists via `GET /api/v1/lists/dynamic`; click a list to open its detail.
2. Create a new list (admin only): name, kind `client_list`, schedule cron (`*/15 * * * *` default), reason ≥ 3 chars. `POST /api/v1/lists/dynamic` creates a draft.
3. Stage a condition (admin only): choose composition `all`/`any`, predicate kind (score_threshold/alert_state/list_match/pattern_signal/whitelist_presence/exact_domain/domain_subtree/domain_regex/query_type/query_status/rule_match), per-kind parameters, reason ≥ 3 chars. `POST .../conditions` adds a condition revision.
4. Preview/Evaluate (admin only): select active condition revision and window minutes (1–10080). `POST .../preview` returns summary without writing; `POST .../evaluate` computes and persists membership.
5. Export membership (any role): `POST .../export` format csv/txt triggers file download.
6. Activate a condition revision (admin only): `POST .../conditions/{version}/activate` with `expected_hash`.

## Predicate kinds

| Kind | Fields |
|------|--------|
| score_threshold | threshold (0–1000), operator (ge/gt/le/lt) |
| alert_state | states (open/closed multiselect), lookback_minutes (1–10080) |
| list_match | list_id, scope (exact/subtree) |
| pattern_signal | pattern, lookback_minutes |
| whitelist_presence | present (boolean) |
| exact_domain | domain |
| domain_subtree | domain |
| domain_regex | pattern, scope, case_sensitive, lookback_minutes |
| query_type | query_types (multiselect), lookback_minutes |
| query_status | query_statuses (multiselect), lookback_minutes |
| rule_match | rule_id, version (1–10000000), lookback_minutes |

## Data flow

```mermaid
sequenceDiagram
    participant A as Admin (UI)
    participant D as DynamicListsView
    participant API as FastAPI /api/v1/lists/dynamic
    participant DB as PostgreSQL (dynamic_lists, dynamic_list_conditions, dynamic_list_membership)

    A->>D: Open dynamic lists page
    D->>API: GET /api/v1/lists/dynamic {limit: 100}
    API->>DB: SELECT dynamic_lists ORDER BY created_at DESC
    DB-->>API: rows
    API-->>D: {items, next_cursor}
    D-->>A: list rail

    A->>D: Stage condition → composition, predicates, reason
    D->>API: POST .../conditions {...}
    API->>DB: INSERT condition revision; write_audit
    DB-->>API: revision
    API-->>D: condition revision view
    D-->>A: notify "Condition staged"; reload detail

    A->>D: Evaluate → condition_revision_id, window_minutes
    D->>API: POST .../evaluate {...}
    API->>DB: compute membership for window; INSERT membership rows
    DB-->>API: matched count
    API-->>D: {matched_clients, ...}
    D-->>A: notify "Membership updated"; reload membership table
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /dynamic-lists |
| Endpoints | GET/POST /api/v1/lists/dynamic{,/{list_id}/conditions...,/preview,/evaluate,/export} |
| Models | DynamicListDefinition, DynamicListConditionRevision, DynamicListMembership, DynamicListMembershipHistory |

## Permissions

- Read/list/membership/history: any authenticated principal.
- Create/stage/activate/preview/evaluate/export: admin only (CSRF).

## Limits & edge cases

- window_minutes: 1–10080.
- predicate params validated per-kind (min/max, numbers, booleans).
- No active condition → "No conditions" error before preview/evaluate.
- Stale expected_hash → 409 `revision_conflict` on activate.

Source: ui/src/components/DynamicListsView.tsx
