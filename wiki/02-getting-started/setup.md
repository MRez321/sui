---
id: GETTING-STARTED-SETUP
title: Setup and deployment
audience: [developer]
sources:
  - compose.yml
  - compose.override.yml
  - config/settings.yaml
  - .env.example
endpoints: []
screens: []
verified_at_commit: 9c5faa4
---

# Setup and deployment

## Compose services

| Service | Role |
|---------|------|
| threatdns | Pi-hole v6 DNS (ThreatDNS upstream) |
| ip-sentinel | IP-Sentinel client |
| postgres | PostgreSQL 18 |
| dev-init | DB bootstrap (roles, migrations seed) |
| engine | Collection engine (`python -m app.engine`) |
| api | FastAPI API (`python -m app`) |
| vite | Vite dev server on port 15173 |

Dev: `docker compose -f compose.yml -f compose.override.yml up -d`

## Environment

Settings source: `config/settings.yaml` with `TS_CONFIG__<SECTION>__<KEY>` env overrides (lowercase, `__` → `.`; unknown keys rejected).

Secrets (blank in `.env.example`):

| Secret | Purpose |
|--------|---------|
| `TS_ENGINE_DATABASE_URL` | Engine DB connection |
| `TS_API_DATABASE_URL` | API DB connection (enables runtime app) |
| `TS_MIGRATION_DATABASE_URL` | Migration DB connection |
| `TS_THREATDNS_APP_PASSWORD` | ThreatDNS app password |

Lab-gated ThreatDNS write env (dev override in `compose.override.yml`; blank in `.env.example`):

| Env var | Purpose |
|---------|---------|
| `TS_CONFIG__RESPONSE__MODE` | `live` enables response worker writes |
| `TS_CONFIG__RESPONSE__THREATDNS_WRITE_BASE_URL` | Internal ThreatDNS API base URL |
| `TS_CONFIG__RESPONSE__THREATDNS_WRITE_TIMEOUT_SECONDS` | Write/readback timeout |
| `TS_CONFIG__RESPONSE__THREATDNS_WRITE_RESOLVER_HOST` | DNS resolver host for verify readback (`threatdns` in dev) |
| `TS_CONFIG__RESPONSE__THREATDNS_WRITE_RESOLVER_PORT` | DNS resolver port |
| `TS_THREATDNS_WRITE_APP_PASSWORD` | App password for ThreatDNS write API auth |

## Runtime app selection

`app = create_runtime_app() if TS_API_DATABASE_URL else create_app()` — no `TS_API_DATABASE_URL` means test/dev mode: no engine, no static serving.

## UI

Vite dev server on port 15173; API proxied to backend:8000. The SPA is a single-page shell: UI routes are view keys in `App.tsx` (`NAV_GROUPS`), not URL routes.

Source: compose.yml, compose.override.yml, config/settings.yaml, .env.example
