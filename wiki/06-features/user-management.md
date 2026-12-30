---
id: FEAT-USER-MANAGEMENT
title: User management
audience: [user, developer]
sources:
  - ui/src/components/AdminSettingsView.tsx (UsersView)
  - app/api/users.py
endpoints: ["GET /api/v1/users", "POST /api/v1/users", "PATCH /api/v1/users/{user_id}"]
screens: [/users]
verified_at_commit: ce362e5
---

# User management

What it is: administrator-only creation and mutation of local user accounts (username, password ≥ 12 chars, role admin/operator, active status), with last-active-admin protection and session revocation on credential change.

## User journey

1. Open Administration → Users. Operators see an "Admin access required" empty state; admins see the user table (username, role, status, last login, created, action).
2. Create a user (admin only): open the **Create user** modal, enter username (3–64), password (≥ 12), choose role (operator/admin). `POST /api/v1/users` creates the account active with revision 1; duplicate username → 409 `username_conflict`.
3. Toggle active (admin only): click **Deactivate**/**Activate** on a row → `PATCH /api/v1/users/{id}` flipping `active`; notifies and reloads.
4. Changing role/active/password revokes all of that user's current sessions.

## Data flow

```mermaid
sequenceDiagram
    participant A as Admin (UI)
    participant U as UsersView
    participant API as FastAPI /api/v1/users
    participant DB as PostgreSQL (users, sessions)

    A->>U: Open users page
    U->>API: GET /api/v1/users {limit: 100}
    API->>DB: SELECT users ORDER BY username, id
    DB-->>API: rows
    API-->>U: {items, next_cursor}
    U-->>A: user table

    A->>U: Create user → username, password, role
    U->>API: POST /api/v1/users {username, password, role}
    API->>DB: normalize username; hash password (argon2id); INSERT users (active, rev 1); write_audit user.create
    alt duplicate
        API-->>U: 409 username_conflict
    else ok
        DB-->>API: ok
        API-->>U: {id, username, role, active, revision} (201)
        U-->>A: notify "User created"; reload; select new user
    end

    A->>U: Toggle active on user row
    U->>API: PATCH /api/v1/users/{id} {active, reason}
    API->>DB: SELECT ... FOR UPDATE; last-active-admin check; UPDATE role/active/password; revoke sessions; write_audit user.update
    alt last admin
        API-->>U: 409 last_admin_protected
    else ok
        API-->>U: updated public user
        U-->>A: notify "User updated"; reload
    end
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /users |
| Endpoints | GET /api/v1/users, POST /api/v1/users, PATCH /api/v1/users/{user_id} |
| Models | User, Session |

## Permissions

- All user endpoints: admin only (CSRF required). Operators see empty state.

## Limits & edge cases

- Username 3–64 chars; password 12–1024 chars (argon2id hash); role admin/operator.
- At least one of role/active/password must change on PATCH → 422 otherwise.
- Last active admin cannot be deactivated or demoted → 409 `last_admin_protected`.
- Any role/active/password change revokes the user's sessions.
- Duplicate username → 409 `username_conflict`.
- Missing user → 404 `user_not_found`.

Source: ui/src/components/AdminSettingsView.tsx, app/api/users.py
