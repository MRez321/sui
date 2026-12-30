---
id: ENDPOINT-ACTIONS-CREATE
title: POST /api/v1/actions
audience: [developer]
sources:
  - app/api/actions.py
endpoints: ["POST /api/v1/actions"]
screens: [/actions]
verified_at_commit: ce362e5
---

# POST /api/v1/actions

Propose a response action (block exact domain or restrict client DNS). Admin-only mutation. Queues a proposal only; execution occurs asynchronously inside the engine.

## Auth / role

Requires `admin` principal (session cookie `ts_session`), a valid CSRF token via `X-CSRF-Token`, and an `Idempotency-Key` header (1–200 chars).

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| source_id | UUID | yes | Source to attribute the action to |
| kind | string | yes | `block_domain` or `restrict_client` |
| target | string | yes | 1–253 chars; exact domain or client IP |
| evidence_refs | array<string> | yes | 1–100 refs |
| ttl_seconds | int | yes | 60–86400 |
| reason | string | yes | 3–1000 characters |

Body rejects extra fields (`extra="forbid"`).

## Response

Created (201): the action view (`action_view`). If the idempotency key was already used with an identical payload, returns the existing action with 200 OK.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | admin_required | Principal is not admin |
| 422 | idempotency_key_required | Idempotency-Key missing/invalid |
| 409 | idempotency_conflict | Key reused with different payload |
| 409 | response_disabled | Response proposals are disabled |
| 422 | validation_failed | Source missing, invalid target kind, or invalid value |
| 409 | source_capability_required | restrict_client source has no client-policy identity |
| 409 | protected_target | Target is protected by response_protection whitelist |
| 409 | scope_conflict | Active action already occupies this source and target |

## Side effects

- Inserts `response_actions` row (state `proposed`, revision 1, mode from policy) with canonicalized target and evidence payload.
- Audit log entry written via `write_audit` with operation `action.propose`, target `response_action/{id}`, details `{target, mode, reason}`.
- On conflict with existing same-key/same-payload, returns existing row instead of inserting.

## Callers

- Screen: Response actions (`/actions`) Propose action via `api.actions.propose`.

Source: app/api/actions.py, app/api/response_workflows.py
