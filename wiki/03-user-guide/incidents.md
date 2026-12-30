---
id: SCREEN-INCIDENTS
title: Incidents
audience: [user]
sources:
  - ui/src/components/IncidentsView.tsx
  - app/api/incidents.py
endpoints: ["GET /api/v1/incidents", "POST /api/v1/incidents", "GET /api/v1/incidents/{incident_id}", "PATCH /api/v1/incidents/{incident_id}", "POST /api/v1/incidents/{incident_id}/notes"]
screens: [/incidents]
verified_at_commit: ce362e5
---

# Incidents

Correlated case records combining observed alerts, inferred correlations, and analyst notes.

## How to get there

Navigate from Investigation → Incidents in the shell (`NAV_GROUPS` Investigation group). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

- **Page header**: "Incidents" title with subtitle "Correlated case records combining observed alerts, inferred correlations, and analyst notes." A Refresh button reloads the list (disabled while loading); a **New incident** button (admin only) opens the create modal.
- **Filter bar**: segmented Status filter (All / Open / Investigating / Closed).
- **Results table**: columns Title, Severity, Status, Assignee, Alerts, Rev, Updated. Rows are clickable to open the detail drawer.
- **Detail drawer** (opens on row click): Severity, Status, Assignee, Updated kv-grid; **Update incident state** form (admin only) with status select (open/investigating/closed) + reason input; **Observed alerts**, **Inferred correlations**, **Analyst notes** sections; note append form (admin only).
- **Create incident modal**: Title input (required, max 200), Severity select (critical/high/medium/low), Link alerts checkbox list (optional, preloaded from alerts list).

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads incidents via GET /api/v1/incidents |
| New incident button | button | `userRole === 'admin'` | Opens create incident modal |
| Status segmented filter | segmented control | none (All/Open/Investigating/Closed) | Re-runs list with status query param |
| Table row | clickable row | none | Opens detail drawer for that incident |
| Title input | input | required, max 200 chars | Sets create title |
| Severity select | select | critical/high/medium/low | Sets create severity |
| Link alerts checkboxes | checkbox group | none | Toggles alert_ids to link on create |
| Create incident | form submit | title required | POST /api/v1/incidents; on success notifies, reloads list, selects new incident |
| Status select (update) | select | open/investigating/closed | Sets desired incident status |
| Reason input (update) | input | required | Sets patch reason |
| Update status | form submit | reason passes validation | PATCH incident with current revision; reloads detail + list |
| Note textarea | textarea | required | Sets note body |
| Add note | form submit | body required | POST /api/v1/incidents/{id}/notes; reloads detail |
| Alerts / correlations / notes lists | read-only sections | none | Render linked items from detail drawer |

## States

- Empty: `EmptyState` with title "No incidents", description "Create an incident to group related alerts and record analyst findings.", and a **Create incident** action button (admin only).
- Loading: `LoadingRows` with 5 placeholder rows.
- Error: `ErrorBanner` with `onRetry={loadList}` above the table.
- No permission: New incident button, Update incident state form, and Add note form omitted for operators; the list and detail drawer are read-only for operators.

## Under the hood

- List: `api.incidents.list({ status, limit: 100 })` → `GET /api/v1/incidents`; cursor-based pagination supported (UI uses limit 100 without cursor).
- Create: `api.incidents.create({ title, severity, alert_ids })` → `POST /api/v1/incidents`; admin + CSRF; inserts incident (status open, revision 1) + `incident_alerts` links; audit `incident.create`.
- Detail: `api.incidents.get(id)` → `GET /api/v1/incidents/{id}`; returns incident + alerts + correlations + feedback + notes as a merged timeline (sorted by created_at).
- Patch: `api.incidents.patch(id, { revision, status, reason })` → `PATCH /api/v1/incidents/{id}`; admin + CSRF; optimistic revision lock (409 on stale); assigned_to must reference an active user.
- Note: `api.incidents.addNote(id, body)` → `POST /api/v1/incidents/{id}/notes`; admin + CSRF; inserts `incident_notes` row; audit `incident.note`.
- The list also loads `api.alerts.list({ limit: 50 })` to populate the create modal's link-alerts checklist.

## Edge cases

- Invalid status on PATCH returns `422 validation_failed` ("Invalid incident status").
- Stale revision on PATCH returns `409 revision_conflict` ("Stale incident revision").
- Inactive assignee returns `422 validation_failed` ("Assigned user must be active").
- Missing incident returns `404 incident_not_found` for get/patch/notes.
- Invalid cursor returns `400 invalid_cursor`.
- Title empty on create returns form error "Incident title is required." (client-side).
- Reason min 1 char required on patch (server `IncidentPatch.reason`).
- Alert links use `ON CONFLICT DO NOTHING` — re-linking an already-linked alert is a no-op.

## Related

- Feature: [incident case management](../06-features/incident-management.md)
- API endpoints: [GET /api/v1/incidents](../05-backend/incidents-list.md), [POST /api/v1/incidents](../05-backend/incidents-create.md), [GET /api/v1/incidents/{incident_id}](../05-backend/incidents-get.md), [PATCH /api/v1/incidents/{incident_id}](../05-backend/incidents-patch.md), [POST /api/v1/incidents/{incident_id}/notes](../05-backend/incidents-notes.md)

Source: ui/src/components/IncidentsView.tsx, app/api/incidents.py
