---
id: FEAT-CLIENT-INVESTIGATION
title: Client investigation
audience: [user, developer]
sources:
  - ui/src/components/ClientsView.tsx
  - app/api/clients.py
endpoints: ["GET /api/v1/clients", "GET /api/v1/clients/{client_id}", "GET /api/v1/clients/{client_id}/summary", "GET /api/v1/clients/{client_id}/events", "GET /api/v1/clients/{client_id}/risk", "GET /api/v1/clients/{client_id}/metrics", "GET /api/v1/clients/{client_id}/alerts", "GET /api/v1/clients/{client_id}/domains", "GET /api/v1/clients/{client_id}/timeline"]
screens: [/clients]
verified_at_commit: ce362e5
---

# Client investigation

What it is: bounded, read-only investigation of observed DNS clients across identity, risk, baseline readiness, collection health, events, domains, alerts, and timeline.

## User journey

1. Open Investigate → Clients. The inventory loads via `GET /api/v1/clients` with optional filters (hostname/IP, alert state, baseline readiness, collection health, min score). Rows show IP, hostname, state badges, confidence, gaps, last seen, and risk score bar.
2. Click a client row to open the detail panel (KPI strip + tabs).
3. Browse tabs: Risk & metrics (score history chart, windowed metrics), Timeline, Domains, Events, Alerts. Each tab fetches its own sub-resource endpoint with limit 50 (20 for metrics).

## Data flow

```mermaid
sequenceDiagram
    participant U as Analyst (UI)
    participant C as ClientsView
    participant API as FastAPI /api/v1/clients
    participant DB as PostgreSQL (clients, risk_scores, client_baselines, engine_heartbeats, dns_events, alerts)

    U->>C: Open clients page; apply filters
    C->>API: GET /api/v1/clients {hostname, alert_state, baseline_readiness, collection_health, score_min, limit}
    API->>DB: SELECT clients with LATERAL risk_scores, client_baselines, engine_heartbeats
    DB-->>API: client rows
    API-->>C: {items, next_cursor}
    C-->>U: inventory table

    U->>C: Click client row
    C->>API: GET /api/v1/clients/{id}; summary; risk; metrics; events; domains; alerts; timeline (parallel)
    API->>DB: multiple bounded queries (max 30-day windows, timezone-aware)
    DB-->>API: per-tab data
    API-->>C: sub-resource payloads
    C-->>U: detail panel with KPI strip + tabs
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /clients |
| Endpoints | GET /api/v1/clients{,/{id}/summary|events|risk|metrics|alerts|domains|timeline} |
| Models | Client, ClientBaseline, RiskScore, EngineHeartbeat, DnsEvent, Alert |

## Permissions

- All client endpoints: any authenticated principal (read-only).

## Limits & edge cases

- Time-window endpoints: timestamps must be timezone-aware; range must be positive and ≤ 30 days → 400 `invalid_time_range`.
- Filter enums: alert_state {open, closed, none}; baseline_readiness {ready, insufficient}; collection_health {healthy, stale, error, unknown}.
- Cursor pagination: default limit 50, max 200.
- IP/hostname treated as observed history, never permanent device identity.

Source: ui/src/components/ClientsView.tsx, app/api/clients.py
