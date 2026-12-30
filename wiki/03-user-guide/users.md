---
id: SCREEN-USERS
title: Users
audience: [user]
sources:
  - ui/src/components/AdminSettingsView.tsx (UsersView)
  - app/api/users.py
endpoints: ["GET /api/v1/users", "POST /api/v1/users", "PATCH /api/v1/users/{user_id}"]
screens: [/users]
verified_at_commit: ce362e5
---

# Users

Manage admin and operator accounts with minimum 12-character password enforcement.

## How to get there

Navigate from Administration → Users in the shell (`NAV_GROUPS`). Restricted to `admin` principals; operators see an "Admin access required" empty state.

## Layout walkthrough

- **Page header**: "Users" title with subtitle "Manage admin and operator accounts with minimum 12-character password enforcement." Refresh button (disabled while loading) and **Create user** button.
- **Results table**: columns Username, Role, Status, Last login, Created, Action. Each row has a **Deactivate**/**Activate** button toggling `active`.
- **Create user modal**: Username input (min 3, max 64), Password input (min 12, type password), Role select (operator / admin).

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads via GET /api/v1/users |
| Create user button | button | none | Opens create user modal |
| Username input | input | min 3, max 64 | Sets create username |
| Password input | password | min 12 | Sets create password |
| Role select | select | operator/admin | Sets create role |
| Create user | form submit | password ≥ 12 | POST /api/v1/users; notify "User created"; reload; select new user |
| Deactivate/Activate button | button | disabled while busy | PATCH /api/v1/users/{id} toggling active; notify "User updated"; reload |

## States

- Admin access required: `EmptyState` "User inventory and account mutations (/api/v1/users) are restricted to admin principals." (operators only)
- Loading: `LoadingRows` with 4 placeholder rows.
- Error: `ErrorBanner` with `onRetry={load}` above the table.

## Under the hood

- List: `api.users.list({ limit: 100 })` → `GET /api/v1/users`; admin + CSRF (via `require_admin`); cursor pagination on (`username`, `id`); returns `{id, username, role, active, revision}`.
- Create: `api.users.create({ username, password, role })` → `POST /api/v1/users`; admin + CSRF; username normalized, password argon2id-hashed (min 12, max 1024); inserts `users` row active=true, revision 1; creates `sessions` handling; audit `user.create`. Duplicate username → 409 `username_conflict`.
- Update: `api.users.update(id, { active, reason })` → `PATCH /api/v1/users/{user_id}`; admin + CSRF; supports role/active/password changes; `UserPatch` requires at least one field to change; last active admin protected (409 `last_admin_protected`); on any change, revokes the user's existing sessions (`UPDATE sessions SET revoked_at`); audit `user.update`.
- User not found → 404 `user_not_found`.

## Edge cases

- Operator access: empty state, no list/create/mutation.
- Password below 12 chars → client `validatePassword` error before request; server also enforces min 12 / max 1024.
- Duplicate username → 409 `username_conflict` ("Username already exists").
- Last active admin cannot be deactivated or demoted → 409 `last_admin_protected`.
- PATCH requires at least one of role/active/password → 422 `validation_failed` ("at least one user field must change").
- Changing role/active/password revokes all the user's current sessions.

## Related

- Feature: [user management](../06-features/user-management.md)
- API endpoints: [GET /api/v1/users](../05-backend/users-list.md), [POST /api/v1/users](../05-backend/users-create.md), [PATCH /api/v1/users/{user_id}](../05-backend/users-patch.md)

Source: ui/src/components/AdminSettingsView.tsx, app/api/users.py
