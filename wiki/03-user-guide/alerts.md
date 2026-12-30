---
id: SCREEN-ALERTS
title: Alerts
audience: [user]
sources:
  - ui/src/components/AlertsView.tsx
  - app/api/alerts.py
endpoints: ["GET /api/v1/alerts", "PATCH /api/v1/alerts/{alert_id}", "POST /api/v1/alerts/{alert_id}/feedback"]
screens: [/alerts]
verified_at_commit: ce362e5
---

# Alerts

Review detector alerts, submit analyst feedback, and manage triage state with optimistic revisions.

## How to get there

Navigate from Investigation → Alerts in the shell (`NAV_GROUPS` Investigation group). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

- **Page header**: "Alerts" title with the subtitle "Review detector alerts, submit analyst feedback, and manage triage state with optimistic revisions." A Refresh button reloads the list (disabled while loading).
- **Filter bar**: a segmented Status filter (All / Open / Closed) and a Severity select (All severities / Critical / High / Medium / Low).
- **Results table**: columns Rule & summary, Client, Severity, Status, Feedback, Created, Score, Actions.
- **Modals**: "Update alert status" modal (admin only) and "Submit analyst feedback" modal (all roles).

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads alerts via GET /api/v1/alerts |
| Status segmented filter | segmented control | none (All/Open/Closed) | Re-runs list with status query param |
| Severity select | select | none | Re-runs list with severity query param |
| Client link in row | link button | none | Calls `onSelectClient(client_id)` — navigates to client detail |
| Status cell | StateText + revision label | none | Shows status + `rev {revision}` |
| Feedback cell | StateText or "None" | none | Shows most recent feedback label |
| Score cell | ScoreBar | none | Renders alert score visually |
| Feedback button (row action) | button | none | Opens "Submit analyst feedback" modal with `true_positive` pre-selected |
| Update button (row action, admin only) | button | `userRole === 'admin'` | Opens "Update alert status" modal pre-filled with toggle status |
| Feedback label select | select | one of true_positive/false_positive/benign/needs_investigation | Sets modal label |
| Feedback reason textarea | textarea | required, min 1 char (`validateReason(…, 1)`) | Sets modal reason |
| Submit feedback | form submit | reason must pass validation | POST feedback, onNotify("ok", "Feedback recorded"), reloads list |
| Patch status select | select | open/closed | Sets desired status |
| Patch reason textarea | textarea | required, min 3 chars (`validateReason(…, 3)`) | Sets patch reason |
| Save update | form submit | reason passes validation | PATCH alert with current revision, onNotify("ok", "Alert updated"), reloads list |

## States

- Empty: `EmptyState` with title "No alerts found" and description "No detector alerts match the selected status and severity."
- Loading: `LoadingRows` with 6 placeholder rows while `loading` is true.
- Error: `ErrorBanner` with an `onRetry={loadAlerts}` callback above the table.
- No permission: admin-only Update button omitted for operators; Feedback available to both roles.

## Under the hood

- List: `api.alerts.list({ status, severity, limit: 100 })` → `GET /api/v1/alerts`; cursor-based pagination supported by the endpoint (UI uses limit 100 without a cursor).
- Patch: `api.alerts.patch(id, { revision, status, reason })` → `PATCH /api/v1/alerts/{id}`; requires CSRF token and admin role; optimistic revision guard (409 on stale revision).
- Feedback: `api.alerts.feedback(id, { label, reason })` → `POST /api/v1/alerts/{id}/feedback`; requires CSRF token; available to both roles.
- Reopen validation: reopening a closed alert requires a non-empty reason.

## Edge cases

- Stale revision on PATCH returns `409 revision_conflict` ("Stale alert revision"); the UI surfaces the error in the modal `patchError`.
- Reopening a closed alert without a reason returns `422 validation_failed` ("Reason is required to reopen alert").
- Invalid status value on PATCH returns `422 validation_failed` ("Invalid alert status").
- Missing alert returns `404 alert_not_found` for both patch and feedback.
- Feedback label must match `^(true_positive|false_positive|benign|needs_investigation)$`; reason 1–10000 chars.

## Related

- Feature: [alert triage](../06-features/alert-triage.md)
- API endpoints: ["GET /api/v1/alerts"](../05-backend/alerts-get.md), [PATCH /api/v1/alerts/{alert_id}](../05-backend/alerts-patch.md), [POST /api/v1/alerts/{alert_id}/feedback](../05-backend/alerts-feedback.md)

Source: ui/src/components/AlertsView.tsx, app/api/alerts.py
