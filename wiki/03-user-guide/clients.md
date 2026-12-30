---
id: SCREEN-CLIENTS
title: Clients
audience: [user]
sources:
  - ui/src/components/ClientsView.tsx
  - app/api/clients.py
endpoints: ["GET /api/v1/clients", "GET /api/v1/clients/{client_id}", "GET /api/v1/clients/{client_id}/summary", "GET /api/v1/clients/{client_id}/events", "GET /api/v1/clients/{client_id}/risk", "GET /api/v1/clients/{client_id}/metrics", "GET /api/v1/clients/{client_id}/alerts", "GET /api/v1/clients/{client_id}/domains", "GET /api/v1/clients/{client_id}/timeline"]
screens: [/clients]
verified_at_commit: ce362e5
---

# Clients

Investigate observed DNS clients with risk scores, confidence ratings, baseline readiness, collection health, and per-client event/domain/alert/timeline views.

## How to get there

Navigate from Investigate → Clients in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

The screen has two modes:

**Clients inventory** (no client selected): a filterable table with columns Client IP, Hostname, Alert state, Baseline, Collection, Confidence, Gaps, Last seen, Risk score. Filters: hostname/IP search, alert state (All/Open/Closed/None), baseline readiness (All/Ready/Insufficient), collection health (All/Healthy/Stale/Error), min score (0–1000). Each row is clickable to open the client detail panel.

**Client detail panel** (client selected): KPI strip (risk score, baseline readiness, collection health, client alerts) plus tabs:
- **Risk & metrics**: risk score history line chart, windowed metrics table (window, queries, domains, NXDOMAIN %, TXT queries).
- **Timeline**: unified observed & inferred timeline list (timestamp, title, provenance/detail).
- **Domains**: domain table (domain, type, queries, NXDOMAIN, max risk).
- **Events**: event table (query time, domain, type, status, reply, risk).
- **Alerts**: alert table (rule, summary, severity/status, created, score).

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Hostname/IP input | text | — | Filters client list by hostname/IP |
| Alert state select | select | All/Open/Closed/None | Filters by alert state |
| Baseline select | select | All/Ready/Insufficient | Filters by baseline readiness |
| Collection select | select | All/Healthy/Stale/Error | Filters by collection health |
| Min score input | number | 0–1000 | Filters by min risk score |
| Filter button | button | — | Runs GET /api/v1/clients with filters |
| Client row | clickable | — | Opens client detail panel |
| Back button | button | — | Returns to inventory |
| Refresh button | button | disabled while loading | Reloads current view |

## States

- Inventory empty: `EmptyState` "No clients match these filters".
- Detail tabs empty: per-tab `EmptyState` messages ("No timeline entries", "No domain activity recorded", "No alerts attributed to this client").
- Loading: `LoadingRows` with 6 placeholder rows (inventory) or per-panel rows.
- Error: `ErrorBanner` with `onRetry` above the table/panel.

## Under the hood

- List: `api.clients.list({ hostname, alert_state, baseline_readiness, collection_health, score_min, limit: 100 })` → `GET /api/v1/clients`; any authenticated principal; cursor pagination.
- Get: `api.clients.get(clientId)` → `GET /api/v1/clients/{client_id}`; returns `_client_item` (identity, baseline_readiness, latest_risk, collection_health).
- Summary: `api.clients.summary(clientId)` → `GET /api/v1/clients/{client_id}/summary`; KPI data.
- Events: `api.clients.events(clientId, { limit: 50 })` → `GET /api/v1/clients/{client_id}/events`.
- Risk: `api.clients.risk(clientId, { limit: 50 })` → `GET /api/v1/clients/{client_id}/risk`.
- Metrics: `api.clients.metrics(clientId, { limit: 20 })` → `GET /api/v1/clients/{client_id}/metrics`.
- Alerts: `api.clients.alerts(clientId, { limit: 50 })` → `GET /api/v1/clients/{client_id}/alerts`.
- Domains: `api.clients.domains(clientId, { limit: 50 })` → `GET /api/v1/clients/{client_id}/domains`.
- Timeline: `api.clients.timeline(clientId, { limit: 50 })` → `GET /api/v1/clients/{client_id}/timeline`.

All client endpoints enforce bounded time windows (max 30 days) and timezone-aware timestamps.

## Edge cases

- Invalid time range → 400 `invalid_time_range` ("Timestamps must include a timezone", "Time range must be positive and at most 30 days").
- Invalid alert state / baseline readiness / collection health → 400 `invalid_query`.
- Invalid cursor → 400 `invalid_cursor`.
- Client not found → 404.

## Related

- Feature: [client investigation](../06-features/client-investigation.md)
- API endpoints: [GET /api/v1/clients](../05-backend/clients-list.md), [GET /api/v1/clients/{client_id}](../05-backend/clients-get.md), [summary/events/risk/metrics/alerts/domains/timeline](../05-backend/clients-subresources.md)

Source: ui/src/components/ClientsView.tsx, app/api/clients.py
