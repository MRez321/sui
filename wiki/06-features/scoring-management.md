---
id: FEAT-SCORING-MANAGEMENT
title: Scoring revision management
audience: [user, developer]
sources:
  - ui/src/components/ScoringView.tsx
  - app/api/scoring.py
endpoints: ["GET /api/v1/scoring/revisions", "POST /api/v1/scoring/revisions", "PATCH /api/v1/scoring/revisions/{revision_id}", "DELETE /api/v1/scoring/revisions/{revision_id}", "POST /api/v1/scoring/revisions/{revision_id}/activate"]
screens: [/scoring]
verified_at_commit: ce362e5
---

# Scoring revision management

What it is: versioned scoring-revision payloads (threat family weights and score thresholds) through a draft → activate → archive lifecycle.

## User journey

1. Open Policy & response → Scoring. The table loads revisions via `GET /api/v1/scoring/revisions` and renders Version, State, Hash, Created by, Created at.
2. Create a draft revision (admin only): open **Create revision**, edit scoring weights (threat_intelligence, dns_tunneling, dga, beaconing, behavioral, dns_response, domain_reputation), half-life, and score thresholds (alert/high_priority/review/urgent_review/minimum_independent_families_for_high_confidence); enter reason (≥ 3 chars). `POST /api/v1/scoring/revisions` creates a draft.
3. Update a draft (admin only): `PATCH /api/v1/scoring/revisions/{id}` with `expected_hash` guard and new payload.
4. Activate a draft (admin only): `POST .../activate` with `expected_hash`.
5. Archive a draft (admin only): `DELETE /api/v1/scoring/revisions/{id}` with `expected_hash`.

## Data flow

```mermaid
sequenceDiagram
    participant A as Admin (UI)
    participant S as ScoringView
    participant API as FastAPI /api/v1/scoring/revisions
    participant C as ScoringCatalog
    participant DB as PostgreSQL (config_revisions)

    A->>S: Open scoring page
    S->>API: GET /api/v1/scoring/revisions {limit: 100}
    API->>DB: SELECT config_revisions WHERE kind='scoring' ORDER BY version DESC
    DB-->>API: rows
    API-->>S: {items, next_cursor}
    S-->>A: revisions table

    A->>S: Create revision → weights, thresholds, reason
    S->>API: POST /api/v1/scoring/revisions {payload, reason}
    API->>C: create_draft(payload, actor, reason, now)
    C->>DB: INSERT config_revisions (kind=scoring, draft, edit_revision 1); write_audit scoring.create_draft
    DB-->>C: record
    API-->>S: revision view (201)
    S-->>A: notify draft created; reload

    A->>S: Activate draft → expected_hash, reason
    S->>API: POST .../activate {expected_hash, reason}
    API->>C: activate(revision_id, expected_hash, actor, reason, now)
    C->>DB: UPDATE lifecycle_state=active, activated_at=now; write_audit scoring.activate
    DB-->>C: record
    API-->>S: updated revision view
    S-->>A: notify activated; reload
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /scoring |
| Endpoints | GET/POST/PATCH/DELETE/POST activate /api/v1/scoring/revisions{...} |
| Models | ConfigRevision (scoring kind) |

## Permissions

- Read: any authenticated principal.
- Create/update/activate/archive: admin only (CSRF required).

## Limits & edge cases

- `expected_hash` must be exactly 64 hex chars; stale → 409 `revision_conflict`.
- Missing revision → 404 `not_found`.
- Invalid transition → 409 `invalid_lifecycle_state`.
- Invalid payload → 422 `validation_failed`.

Source: ui/src/components/ScoringView.tsx, app/api/scoring.py
