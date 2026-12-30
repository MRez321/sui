---
id: OPERATIONS-HEALTH
title: Health checks and observability
audience: [operator, developer]
sources:
  - app/api/main.py
  - app/database/partitions.py
endpoints: ["GET /health/live", "GET /health/ready", "GET /health/partitions", "GET /api/v1/system/health"]
screens: []
verified_at_commit: ce362e5
---

# Health checks and observability

## Health endpoints

| Endpoint | Auth | Meaning |
|----------|------|---------|
| GET /health/live | none | Process liveness (`{"live": true}`) |
| GET /health/ready | none | DB connectivity (`SELECT 1`) → `{"ready": bool}` |
| GET /health/partitions | none | DNS event partition coverage for today + 7 days (`coverage_ok`, `missing_dates`) |
| GET /api/v1/system/health | any authenticated | Engine heartbeats + collector checkpoint freshness per source |

## Audit logging

`write_audit` seam writes `AuditLog` rows (operation, target, outcome `allowed`/`denied`, details). Denied mutations are audited before raising.

## Logging

Structured logging via `app/logging.py`; 401/403/429 denials logged with `code`, `request_id`, `path`.

## DNS event partitioning

`dns_events` is range-partitioned by `query_time`; partition maintenance roll-forwards today + 7 days. `app/database/partitions.py` manages partition dates.

Source: app/api/main.py, app/database/partitions.py, app/api/audit.py, app/logging.py
