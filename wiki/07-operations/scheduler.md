---
id: OPERATIONS-SCHEDULER
title: Background jobs and scheduler
audience: [developer]
sources:
  - app/scheduler/scheduler.py
  - app/operations/heartbeat.py
  - app/engine.py
endpoints: []
screens: []
verified_at_commit: 9c5faa4
---

# Background jobs and scheduler

## Scheduler

`CollectionScheduler` (APScheduler) with 3 single-worker executors: collection, analysis, list_membership. Job families:

| Job family | Purpose |
|------------|---------|
| collection | Ingest DNS events from ThreatDNS/IP-Sentinel sources |
| analysis | Detection rules, scoring, correlation |
| partition maintenance | DNS event partition roll-forward (today + 7 days) |
| list membership | Dynamic list membership reconciliation |
| response worker | Lab-gated ThreatDNS response worker cycle: proposes→approves→applies→verifies exact-domain blocks via `run_response_once()`; no-ops when `TS_CONFIG__RESPONSE__MODE` isn't `live` or write config is absent |

## Leases and heartbeats

One engine instance. Per-source DB lease (TTL 90s) is the hard mutex; `app/operations/heartbeat.py` manages per-source leases and heartbeats (`engine_heartbeats` table: source_id, job_name, seen_at, last_success_at, complete_through, status, error_code).

The engine entry point is `python -m app.engine` (`--once` for one collection window). Dev supervisor: `app/dev_engine.py`.

Source: app/scheduler/scheduler.py, app/operations/heartbeat.py, app/engine.py
