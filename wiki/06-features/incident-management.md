---
id: FEAT-INCIDENT-MANAGEMENT
title: Incident case management
audience: [user, developer]
sources:
  - ui/src/components/IncidentsView.tsx
  - app/api/incidents.py
endpoints: ["GET /api/v1/incidents", "POST /api/v1/incidents", "GET /api/v1/incidents/{incident_id}", "PATCH /api/v1/incidents/{incident_id}", "POST /api/v1/incidents/{incident_id}/notes"]
screens: [/incidents]
verified_at_commit: ce362e5
---

# Incident case management

What it is: the workflow by which analysts create tracked case records, link alerts, record correlations and notes, and move incidents through open → investigating → closed with optimistic revision locking.

## User journey

1. Open Investigation → Incidents. The screen loads incidents via `GET /api/v1/incidents` and renders them in a table with a Status filter (All/Open/Investigating/Closed).
2. Click a row to open the detail drawer: severity/status/assignee/updated kv-grid, observed alerts, inferred correlations, analyst notes merged into a single timeline sorted by created_at.
3. Create a new incident (admin only): click **New incident**, enter a title (required, max 200), pick a severity, optionally link alerts from the preloaded checklist, and submit. `POST /api/v1/incidents` creates the incident at status `open`, revision 1, and links alerts via `incident_alerts`.
4. Update state (admin only): in the drawer, pick a status (open/investigating/closed) and write a reason, then submit. `PATCH /api/v1/incidents/{id}` applies the change with an optimistic revision lock; a stale revision returns `409 revision_conflict`. Reassigning to an inactive user returns `422 validation_failed`.
5. Add a note (admin only): in the Analyst notes section, enter text and submit. `POST /api/v1/incidents/{id}/notes` appends the note; it appears in the detail drawer timeline.

## Data flow

```mermaid
sequenceDiagram
    participant U as Analyst (UI)
    participant I as IncidentsView
    participant API as FastAPI /api/v1/incidents
    participant DB as PostgreSQL (incidents, incident_alerts, alert_correlations, feedback, incident_notes)

    U->>I: Filter status; click Refresh / click row
    I->>API: GET /api/v1/incidents (+ GET /api/v1/alerts for create checklist)
    API->>DB: SELECT incidents + SELECT alerts
    DB-->>API: rows
    API-->>I: items (+ alerts)
    I-->>U: table rendered

    U->>I: click row → open drawer
    I->>API: GET /api/v1/incidents/{id}
    API->>DB: SELECT incident; alerts/correlations/feedback/notes joined; timeline merged + sorted
    DB-->>API: incident + timeline
    API-->>I: detail
    I-->>U: drawer rendered

    U->>I: New incident (admin) → title + severity + alert_ids
    I->>API: POST /api/v1/incidents {title, severity, alert_ids}
    API->>DB: INSERT incidents (open, rev 1); INSERT incident_alerts ON CONFLICT DO NOTHING; write_audit incident.create
    DB-->>API: ok
    API-->>I: {id, title, status, revision} (201)
    I-->>U: notify "Incident created"; reload list; select new incident

    U->>I: Update state (admin) → status + reason
    I->>API: PATCH /api/v1/incidents/{id} {revision, status, reason}
    API->>DB: SELECT ... FOR UPDATE; check revision match
    alt revision mismatch
        API-->>I: 409 revision_conflict
        I-->>U: notify "Update failed"
    else matches
        API->>DB: UPDATE incidents status/assigned_to/revision; write_audit incident.update
        DB-->>API: ok
        API-->>I: {id, status, revision}
        I-->>U: notify "Incident updated"; reload detail + list
    end

    U->>I: Add note (admin) → body
    I->>API: POST /api/v1/incidents/{id}/notes {body}
    API->>DB: INSERT incident_notes; write_audit incident.note
    DB-->>API: ok
    API-->>I: {id, incident_id} (201)
    I-->>U: notify "Note added"; reload detail
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /incidents |
| Endpoints | GET /api/v1/incidents, POST /api/v1/incidents, GET /api/v1/incidents/{incident_id}, PATCH /api/v1/incidents/{incident_id}, POST /api/v1/incidents/{incident_id}/notes |
| Models | Incident, IncidentAlert, IncidentNote |
| Related models | Alert, AlertCorrelation, Feedback |

## Permissions

- Read incidents list/detail: any authenticated principal.
- Create incident / update state / add note: admin only (CSRF token required).
- Assigned user must reference an active user row.

## Limits & edge cases

- Pagination: cursor-based on (`created_at`, `id`), default limit 50, max 200; UI requests limit 100.
- Revision conflict (409): the PATCH body's `revision` must equal the current stored revision.
- Invalid status (422): only `open`, `investigating`, `closed` accepted.
- Inactive assignee (422): must reference an active user.
- Missing incident (404): get/patch/notes.
- Invalid cursor (400).
- Alert links use `ON CONFLICT DO NOTHING` — re-linking an already-linked alert is a no-op.
- Error envelope: `{"error": {"code", "message", "request_id", "fields?"}}`; validation failures use `code: "validation_failed"`.

Source: ui/src/components/IncidentsView.tsx, app/api/incidents.py
