---
id: OVERVIEW-AUTH-MODEL
title: Authentication and authorization model
audience: [developer]
sources:
  - app/api/auth.py
  - app/api/permissions.py
  - app/api/main.py
endpoints: ["POST /api/v1/auth/login", "POST /api/v1/auth/logout", "GET /api/v1/auth/session"]
screens: [/auth]
verified_at_commit: ce362e5
---

# Authentication and authorization model

Session-based authentication with CSRF protection and two roles.

## Auth flow

1. `POST /api/v1/auth/login` with `X-Login-CSRF` header + `ts_login_csrf` cookie → validates credentials (Argon2id), creates server-side session, sets `ts_session` cookie (HttpOnly), rotates CSRF.
2. `GET /api/v1/auth/session` → resolves `ts_session` cookie to a `Principal` (user_id, username, role, csrf_hash).
3. `POST /api/v1/auth/logout` → invalidates the session.

## CSRF

- Login: `X-Login-CSRF` header matched against `ts_login_csrf` cookie.
- Mutations (POST/PATCH/DELETE on non-auth routes): `X-CSRF-Token` header matched against `principal.csrf_hash`; `require_same_origin` also enforced via `Origin` header.
- Every GET not carrying `ts_login_csrf` gets a fresh `ts_login_csrf` cookie (secure, httpOnly=false, SameSite=lax).
- `/api/v1/auth/*` responses carry `Cache-Control: no-store`.

## Roles

| Role | Permissions |
|------|-------------|
| `admin` | All mutations (rules, lists, scoring, settings, users, actions, whitelist, incidents create, alerts PATCH) |
| `operator` | Read all endpoints + submit alert feedback |

Deny-by-default: every mutating endpoint checks `require_admin`; GET endpoints allow any authenticated principal. Denied mutations are audited with outcome `denied` before raising.

## Rate limiting

- Login: sliding window limiter (`SlidingWindowLimiter`, process-local, single API worker).
- User actions: separate sliding window limiter.

## Password policy

- Username: `^[a-z0-9][a-z0-9._-]{2,63}$`, casefolded on lookup.
- Password: 12–1024 characters, Argon2id hash.

Source: app/api/auth.py, app/api/permissions.py, app/api/main.py
