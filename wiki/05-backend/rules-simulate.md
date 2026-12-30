---
id: ENDPOINT-RULES-SIMULATE
title: POST /api/v1/rules/simulate
audience: [developer]
sources:
  - app/api/rules.py
endpoints: ["POST /api/v1/rules/simulate"]
screens: [/rules]
verified_at_commit: ce362e5
---

# POST /api/v1/rules/simulate

Run a bounded, read-only simulation of a rule version over metric windows. Admin-only mutation (audited).

## Auth / role

Requires `admin` principal (session cookie `ts_session`) and a valid CSRF token via the `X-CSRF-Token` header.

## Request

Body (`application/json`):

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| rule_id | string | yes | 1–128 characters |
| version | int | yes | >= 1 |
| expected_content_hash | string | yes | Exactly 64 characters (sha256 hex) |
| source_id | UUID | yes | Source to simulate over |
| client_id | UUID | no | Optional client filter |
| start | datetime | yes | Timezone-aware |
| end | datetime | yes | Timezone-aware |
| max_windows | int | no | 1–1000 (default 100) |
| reason | string | yes | 3–1000 characters |

## Response

Success:

```json
{
  "estimate": true,
  "read_only": true,
  "dataset": {
    "source_id": "...",
    "client_id": null,
    "start": "2026-12-10T00:00:00Z",
    "end": "2026-12-19T12:00:00Z",
    "window_count": 42
  },
  "catalog": {
    "rule_id": "rule-dns-spike",
    "version": 2,
    "content_hash": "..."
  },
  "scoring_revision": {
    "id": "...",
    "version": 1,
    "content_hash": "..."
  },
  "matches": [
    {
      "client_id": "...",
      "window_start": "2026-12-10T00:05:00Z",
      "window_end": "2026-12-10T00:10:00Z",
      "strength": 0.8,
      "confidence": 0.9,
      "evidence": {...},
      "family_maximum_weight": 10,
      "estimated_unrounded_contribution": 8.0
    }
  ],
  "match_count": 1,
  "latency_ms": 12.345
}
```

- Zero writes performed; read-only projection over `metric_windows`.
- A 5s statement timeout is set locally during the query.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|
| 401 | missing_csrf_token | CSRF token missing |
| 403 | permission_denied | Principal is not admin |
| 409 | revision_conflict | Stale `expected_content_hash` |
| 404 | not_found | Rule version not found |
| 409 | invalid_lifecycle_state | Version not in a simulatable state |
| 422 | validation_failed | Times not timezone-aware, range <= 0 or > 31 days, window count exceeds max_windows |

## Side effects

- None (read-only). Denied/failed simulations are audited via `write_audit` with operation `rule.simulate` and outcome `denied` where applicable.

## Callers

- Screen: Detection rules (`/rules`) simulator tab via `api.rules.simulate`.

Source: app/api/rules.py
