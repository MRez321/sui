---
id: ENDPOINT-RULES-VERSIONS
title: GET /api/v1/rules/{rule_id}/versions + GET /api/v1/rules/{rule_id}/versions/{version}
audience: [developer]
sources:
  - app/api/rules.py
endpoints: ["GET /api/v1/rules/{rule_id}/versions", "GET /api/v1/rules/{rule_id}/versions/{version}"]
screens: [/rules]
verified_at_commit: ce362e5
---

# Rule version endpoints

List all versions of a rule, or get a single version.

## Auth / role

Any authenticated principal (session cookie `ts_session`). No CSRF required (read-only).

## Request

List — path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| rule_id | str | Rule id |

List — query parameters:

| Parameter | Type | Location | Description |
|-----------|------|----------|-------------|
| cursor | str | query | Cursor from a previous page |
| limit | int | query | Page size, 1–200 (default 50) |

Get — path parameters:

| Parameter | Type | Description |
|-----------|------|-------------|
| rule_id | str | Rule id |
| version | int | Version number |

## Response

List — success:

```json
{
  "items": [
    {
      "rule_id": "rule-dns-spike",
      "version": 3,
      "detector_kind": "burst",
      "family": "volume",
      "definition": {...},
      "content_hash": "...",
      "lifecycle_state": "draft",
      "created_by": "...",
      "created_at": "2026-12-28T09:00:00Z",
      "updated_at": "2026-12-28T09:00:00Z",
      "activated_at": null,
      "retired_at": null,
      "archived_at": null,
      "lifecycle_reason": null,
      "edit_revision": 3
    }
  ],
  "next_cursor": null
}
```

Get — success: a single `RuleVersionRecord` view object (same shape, no wrapper).

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 400 | invalid_cursor | Cursor is invalid (list only) |
| 404 | not_found | Rule or version not found |

## Callers

- Screen: Detection rules (`/rules`) catalog detail via `api.rules.ruleVersions` / `api.rules.ruleVersion`.

Source: app/api/rules.py
