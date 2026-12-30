---
id: ENDPOINT-ACTIONS-DECISION
title: POST /api/v1/actions/{action_id}/approve|reject|rollback
audience: [developer]
sources:
  - app/api/actions.py
endpoints: ["POST /api/v1/actions/{action_id}/approve", "POST /api/v1/actions/{action_id}/reject", "POST /api/v1/actions/{action_id}/rollback"]
screens: [/actions]
verified_at_commit: ce362e5
---

# Response action decisions

Approve, reject, or rollback a response action. Admin-only mutations.

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via `X-CSRF-Token`.

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| action_id | UUID | Response action id |

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| revision | int | yes | Expected current action revision (optimistic lock) |
| reason | string | yes | 3–1000 characters |

## Response

Success: the updated action view (`action_view`).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 404 | action_not_found | Response action was not found |
| 409 | revision_conflict | Stale action revision |
| 409 | state_conflict | Action not in expected state for operation |
| 409 | mode_conflict | Dry-run or superseded proposal cannot be promoted |
| 409 | live_gate_required | Live response gate is not satisfied |

## State transitions

| Operation | From state | To state | Additional requirements |
|-----------|-----------|---------|------------------------|
| approve | proposed | approved | mode `live`, policy revision matches, live gate satisfied |
| reject | proposed | rejected | — |
| rollback | applied / verified / uncertain | rollback_pending | — |

## Side effects

- Updates `response_actions` state, `decision_reason`, `revision` incremented; sets `approved_at`/`approved_by`/`approval_snapshot` for approve.
- Audit log entry written via `write_audit` with operation `action.{approve|reject|rollback}`, target `response_action/{id}`, details `{reason, state_before}`.

## Callers

- Screen: Response actions (`/actions`) Approve/Reject/Rollback row actions via `api.actions.approve|reject|rollback`.

Source: app/api/actions.py, app/api/response_workflows.py
