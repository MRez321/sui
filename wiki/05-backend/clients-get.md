---
id: ENDPOINT-CLIENTS-GET
title: GET /api/v1/clients/{client_id}
audience: [developer]
sources:
  - app/api/clients.py
endpoints: ["GET /api/v1/clients/{client_id}"]
screens: [/clients]
verified_at_commit: ce362e5
---

# GET /api/v1/clients/{client_id}

Get a single client detail.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

Path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| client_id | UUID | Client id |

## Response

Success: a single `_client_item` object (same shape as list items, no wrapper).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 404 | not_found | Client not found |

## Callers

- Screen: Clients (`/clients`) detail panel via `api.clients.get`.

Source: app/api/clients.py
