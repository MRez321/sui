---
id: OPERATIONS-CONFIG
title: Configuration and environment reference
audience: [operator, developer]
sources:
  - app/config.py
  - config/settings.yaml
  - .env.example
endpoints: []
screens: []
verified_at_commit: 9c5faa4
---

# Configuration and environment reference

## Settings source

`config/settings.yaml` is the base settings YAML. Overrides via `TS_CONFIG__<SECTION>__<KEY>` env vars (lowercase, `__` → `.`); unknown keys rejected.

## Secrets

| Secret | Purpose |
|--------|---------|
| `TS_ENGINE_DATABASE_URL` | Engine database connection |
| `TS_API_DATABASE_URL` | API database connection (enables `create_runtime_app`) |
| `TS_MIGRATION_DATABASE_URL` | Migration database connection |
| `TS_THREATDNS_APP_PASSWORD` | ThreatDNS app password |

Blank in `.env.example`.

## Response write settings (lab-gated, dev only)

| Env var | Default | Purpose |
|---------|---------|---------|
| `TS_CONFIG__RESPONSE__MODE` | — | `live` enables response worker execution; anything else keeps writes `NOT_ENABLED` |
| `TS_CONFIG__RESPONSE__THREATDNS_WRITE_BASE_URL` | — | Internal ThreatDNS API base URL (e.g. `http://threatdns/api`) |
| `TS_CONFIG__RESPONSE__THREATDNS_WRITE_TIMEOUT_SECONDS` | `10` | Write/readback request timeout |
| `TS_CONFIG__RESPONSE__THREATDNS_WRITE_RESOLVER_HOST` | `threatdns` | DNS resolver host for verify readback |
| `TS_CONFIG__RESPONSE__THREATDNS_WRITE_RESOLVER_PORT` | `53` | DNS resolver port |
| `TS_THREATDNS_WRITE_APP_PASSWORD` | — | App password for ThreatDNS write API auth |

Production writes remain `NOT_ENABLED` until Q-005/Q-006/Q-014/Q-015 resolved and an operator opts in.

## Runtime app selection

`app = create_runtime_app() if TS_API_DATABASE_URL else create_app()` — without `TS_API_DATABASE_URL` the app runs in test/dev mode: no engine, no static serving.

## Auth settings

- Session cookie `ts_session` (HttpOnly).
- CSRF cookie `ts_login_csrf` (not HttpOnly, SameSite=lax); `X-Login-CSRF` header on login, `X-CSRF-Token` on mutations.
- Password: 12–1024 chars, Argon2id.
- Rate limiters: process-local sliding windows (login, user actions) — single API worker.

Source: app/config.py, config/settings.yaml, .env.example
