---
id: FRONTEND-UI-STRUCTURE
title: Frontend UI structure
audience: [developer]
sources:
  - ui/src/App.tsx
  - ui/src/api/threatSentinelApi.js
  - ui/src/api/routeCatalog.js
  - ui/src/components/UiPrimitives.tsx
endpoints: []
screens: []
verified_at_commit: ce362e5
---

# Frontend UI structure

## Shell

Single-page React + Vite app (no URL router). UI routes are view keys in `App.tsx` (`NAV_GROUPS`): 17 views in 4 nav groups (Investigation, Intelligence, Policy & response, Administration). `App.tsx` holds view→component mapping, demo/live mode, session check, and logout flow.

## Nav groups

| Group | Views |
|-------|-------|
| Investigation | Overview, Events, Clients, Alerts, Incidents |
| Intelligence | Domains, Threat intel, Managed lists, Dynamic lists |
| Policy & response | Rules, Scoring, Actions, Whitelist |
| Administration | Settings, Users, API Explorer, Auth |

## API client

`ui/src/api/threatSentinelApi.js` — API client with demo transport (`ui/data/demoAdapter.js` deterministic sandbox transport) and error parsing. Each endpoint method maps to a `routeCatalog.js` entry.

## Route catalog

`ui/src/api/routeCatalog.js` — 55-route catalog with auth + CSRF annotations. Authoritative for frontend auth/CSRF requirements; `main.py` sets router prefixes inside each router module.

## Shared primitives

`ui/src/components/UiPrimitives.tsx`: EmptyState, ErrorBanner, LoadingRows, Modal, ScoreBar, StateText, ToastStack.

## Auth state

Session cookie `ts_session` (HttpOnly); CSRF via `ts_login_csrf` cookie / `X-Login-CSRF` (login) and `X-CSRF-Token` (mutations). Role check `userRole === 'admin'` gates mutation controls in components.

Source: ui/src/App.tsx, ui/src/api/threatSentinelApi.js, ui/src/api/routeCatalog.js, ui/src/components/UiPrimitives.tsx
