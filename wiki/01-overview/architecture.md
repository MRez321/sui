---
id: OVERVIEW-ARCHITECTURE
title: System architecture
audience: [developer]
sources:
  - app/api/main.py
  - app/api/auth.py
  - app/engine.py
  - app/scheduler/scheduler.py
  - app/database/models.py
endpoints: []
screens: []
verified_at_commit: 9c5faa4
---

# System architecture

Threat-Sentinel is a DNS-based threat detection service running alongside ThreatDNS (Pi-hole v6) and IP-Sentinel. It ingests DNS events, scores and correlates them into alerts, and exposes an API plus a React SPA for investigation and response.

## Component boundaries

| Component | Responsibility | Entry point |
|-----------|---------------|-------------|
| API | FastAPI HTTP service; auth, routers, error envelope, health, SPA fallback | `app/api/main.py:create_app` / `create_runtime_app` |
| Auth | Argon2id login, server-side sessions, CSRF, rate limiting, Principal | `app/api/auth.py` |
| Engine | Collection loop over ThreatDNS/IP-Sentinel clients; one instance | `app/engine.py` |
| Scheduler | APScheduler: collection, analysis, partition maintenance, dynamic list membership | `app/scheduler/scheduler.py:CollectionScheduler` |
| Collector | ThreatDNS/IP-Sentinel client, checkpoint, ingest, capabilities | `app/collector/client.py` |
| Detection | Alerts, behavioral rules, detection signals | `app/detection/alerts.py` |
| Response | Worker, state, targets, client policy, auto policy, simulator; `run_response_once()` enters `ThreatDnsExactDomainWriter`/`ThreatDnsClientPolicySource` context managers for lab-gated ThreatDNS writes | `app/response/worker.py` |
| Scoring | Calculator, persistence, analysis, config | `app/scoring/calculator.py` |
| Rules | Pattern engine, catalog, schemas | `app/rules/pattern_engine.py` |
| Threat intel | Feed refresh, adapters, matching | `app/threat_intel/refresh.py` |
| Analytics | Metrics, baselines | `app/analytics/metrics.py` |
| Managed intelligence | Catalog, matching, normalization, staging | `app/managed_intelligence/catalog.py` |
| Correlation | Correlation engine | `app/correlation/__init__.py` |
| Normalization | Observation, domains, identity, timestamps | `app/normalization/observation.py` |
| Scheduler jobs | Collection scheduler with leases and heartbeats | `app/operations/heartbeat.py` |

## Data flow

```mermaid
sequenceDiagram
    participant C as ThreatDNS / IP-Sentinel client
    participant E as Engine (collection loop)
    participant D as PostgreSQL (dns_events, partitioned)
    participant S as Scheduler (APS)
    participant A as API (FastAPI)
    participant U as React SPA

    C->>E: DNS queries observed
    E->>D: ingest normalized observations (range-partitioned by query_time)
    S->>E: collection job (per-source lease via heartbeat)
    S->>D: analysis job; partition maintenance roll-forward (today + 7 days)
    U->>A: GET /api/v1/... (session cookie + CSRF)
    A->>D: read clients, events, alerts, lists, scoring, whitelist
    U->>A: POST/PATCH/DELETE (admin, CSRF, Idempotency-Key)
    A->>D: write actions, whitelist, lists, rules, scoring revisions
    A-->>U: error envelope {"error": {code, message, request_id, fields?}}
```

## Runtime modes

- `app = create_runtime_app()` when `TS_API_DATABASE_URL` is set — full engine/static serving.
- `app = create_app()` otherwise — test/dev mode, no engine or static serving.

Source: app/api/main.py, app/engine.py, app/scheduler/scheduler.py
