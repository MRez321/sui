---
id: FEAT-ALERT-TRIAGE
title: Alert triage
audience: [user, developer]
sources:
  - ui/src/components/AlertsView.tsx
  - app/api/alerts.py
endpoints: ["GET /api/v1/alerts", "PATCH /api/v1/alerts/{alert_id}", "POST /api/v1/alerts/{alert_id}/feedback"]
screens: [/alerts]
verified_at_commit: ce362e5
---

# Alert triage

What it is: the workflow by which analysts review detector alerts, classify them with feedback, and move them from open to closed (or back) using optimistic revision locking.

## User journey

1. Open Investigation → Alerts. The screen loads alerts via `GET /api/v1/alerts` and renders them in a table with filters for Status (All/Open/Closed) and Severity.
2. Optionally change the Status filter to focus on open alerts, or Severity to focus on critical/high.
3. For an alert needing classification: click **Feedback** in the Actions column, choose a label (`true_positive`, `false_positive`, `benign`, `needs_investigation`), write a rationale, and submit. `POST /api/v1/alerts/{id}/feedback` records it; both `operator` and `admin` may submit.
4. For an alert needing a triage state change (admin only): click **Update**, choose open/closed, write a reason (required when reopening a closed alert), and save. `PATCH /api/v1/alerts/{id}` updates status and bumps `revision`; a stale revision returns `409 revision_conflict`.
5. Refresh reloads the list with updated statuses, revisions, and feedback labels.

## Data flow

```mermaid
sequenceDiagram
    participant U as Analyst (UI)
    participant A as AlertsView
    participant API as FastAPI /api/v1/alerts
    participant DB as PostgreSQL (alerts, feedback)

    U->>A: Filter status/severity; click Refresh
    A->>API: GET /api/v1/alerts
    API->>DB: SELECT ... ORDER BY last_seen DESC, id DESC
    DB-->>API: rows + cursor metadata
    API-->>A: items, next_cursor
    A-->>U: table rendered

    U->>A: click Feedback on alert
    A-->>U: open feedback modal (label=true_positive)
    U->>A: choose label + reason; submit
    A->>API: POST /api/v1/alerts/{id}/feedback {label, reason}
    API->>DB: INSERT feedback; write_audit alert.feedback
    DB-->>API: ok
    API-->>A: {id, alert_id, label} (201)
    A-->>U: notify "Feedback recorded"; reload list

    U->>A: click Update (admin only)
    A-->>U: open status modal (toggle status)
    U->>A: choose status + reason; save
    A->>API: PATCH /api/v1/alerts/{id} {revision, status, reason}
    API->>DB: SELECT ... FOR UPDATE; check revision match
    alt revision mismatch
        API-->>A: 409 revision_conflict
        A-->>U: show patchError; reload
    else revision matches
        API->>DB: UPDATE alerts status/revision; write_audit alert.update
        DB-->>API: ok
        API-->>A: {id, status, revision}
        A-->>U: notify "Alert updated"; reload list
    end
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /alerts |
| Endpoints | GET /api/v1/alerts, PATCH /api/v1/alerts/{alert_id}, POST /api/v1/alerts/{alert_id}/feedback |
| Models | Alert, Feedback |
| Jobs | analysis (raises alerts) |

## Permissions

- Read alerts list: any authenticated principal.
- Submit feedback: any authenticated principal (operator or admin).
- Update alert status: admin only (CSRF token required).

## Limits & edge cases

- Pagination: cursor-based on (`last_seen`, `id`), default limit 50, max 200; UI requests limit 100.
- Revision conflict (409): the PATCH body's `revision` must equal the current stored revision; otherwise `409 revision_conflict` ("Stale alert revision").
- Reopen guard (422): moving a closed alert back to open requires a non-empty reason.
- Invalid status (422): only `open`, `closed`, `acknowledged` accepted.
- Feedback label constrained to four values; reason 1–10000 chars.
- Error envelope shape: `{"error": {"code", "message", "request_id", "fields?"}}`; validation failures use `code: "validation_failed"`.

Source: ui/src/components/AlertsView.tsx, app/api/alerts.py
