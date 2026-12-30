# Mandatory doc templates

Every product doc under `wiki/` must use exactly one of the three templates below,
verbatim, plus the mandatory frontmatter block. These are the contract every later
session must obey. Do not edit these templates except through a documented wiki
change.

────────────────────────────────────────────────────────────────────────────────

## Frontmatter (mandatory on every product doc)

```yaml
---
id: FEAT-ALERT-TRIAGE            # stable, never reuse, survives renames
title: Alert Triage
audience: [user, developer]
sources:                          # repo-relative paths/globs this doc is derived from
  - frontend/src/pages/alerts/**
  - backend/app/api/alerts.py
endpoints: [GET /api/alerts, PATCH /api/alerts/{id}]
screens: [/alerts, /alerts/:id]
verified_at_commit: <short sha>   # `git rev-parse --short HEAD`
---
```

Frontmatter is the SINGLE SOURCE OF TRUTH for doc↔code mapping.
`manifest.json` is a DERIVED cache — regenerate it, never hand-edit it.

────────────────────────────────────────────────────────────────────────────────

## SCREEN template (03-user-guide/)

Purpose in plain language · how to get there + required role · layout walkthrough ·
EVERY interactive element (inputs, validation, what happens on click) ·
empty/loading/error/no-permission states · under the hood (endpoints called,
refresh/polling) · edge cases · links to related feature doc + API reference.

Structure:

```markdown
---
id: SCREEN-<slug>
title: <exact UI label>
audience: [user]
sources:
  - ui/src/components/<View>.tsx
  - app/api/<domain>.py
endpoints: [GET /api/v1/..., PATCH /api/v1/...]
screens: [/<route>]
verified_at_commit: <short sha>
---

# <title>

One-line purpose.

## How to get there

Navigation path and required role.

## Layout walkthrough

Top-to-bottom description of the screen, matching UI labels exactly.

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|

## States

- Empty: ...
- Loading: ...
- Error: ...
- No permission: ...

## Under the hood

Endpoints called, refresh/polling behavior.

## Edge cases

## Related

- Feature: [06-features/...](relative.md)
- API reference: [05-backend/...](relative.md)

Source: ui/src/components/<View>.tsx, app/api/<domain>.py
```

────────────────────────────────────────────────────────────────────────────────

## ENDPOINT template (05-backend/)

Method + path · purpose · auth/role · request params/body with types · response
shape + realistic example · error cases · which screens call it · side effects.

Structure:

```markdown
---
id: ENDPOINT-<slug>
title: <method> <path>
audience: [developer]
sources:
  - app/api/<domain>.py
endpoints: [<method> /api/v1/...]
screens: [/<route>]
verified_at_commit: <short sha>
---

# <method> <path>

One-line purpose.

## Auth / role

Required role and auth mechanism (session cookie + CSRF where applicable).

## Request

Query parameters, path parameters, and body schema with types.

## Response

Success shape plus a realistic example.

## Error cases

| Status | Code | Meaning |
|--------|------|---------|

## Callers

Screens that call this endpoint.

## Side effects

Database rows written, jobs triggered, external calls.

Source: app/api/<domain>.py
```

────────────────────────────────────────────────────────────────────────────────

## FEATURE template (06-features/)

What & why · step-by-step user journey · data flow (mermaid sequence) · involved
screens/endpoints/models/jobs · permissions · limits & edge cases.

Structure:

```markdown
---
id: FEAT-<slug>
title: <Feature name>
audience: [user, developer]
sources:
  - ui/src/components/<View>.tsx
  - app/api/<domain>.py
  - app/database/models.py
endpoints: [<method> /api/v1/...]
screens: [/<route>]
verified_at_commit: <short sha>
---

# <Feature name>

What it is and why it exists.

## User journey

1. ...
2. ...

## Data flow

```mermaid
sequenceDiagram
```

## Involved

| Layer | Item |
|-------|------|
| Screens | /alerts |
| Endpoints | GET /api/v1/alerts, PATCH /api/v1/alerts/{id} |
| Models | Alert |
| Jobs | analysis |

## Permissions

## Limits & edge cases

Source: ...
```

────────────────────────────────────────────────────────────────────────────────

## Style rules (all product docs)

- Human-first, task-oriented: "To acknowledge an alert, ..."
- Present tense, plain English.
- Terminology must match actual UI labels exactly.
- Short paragraphs; tables for reference data; mermaid for architecture/flows.
- Realistic sample data.
- Every file: title + one-line purpose.
- Relative cross-links only.
- End major sections with a `Source:` line of repo-relative paths.
- Zero roadmap/status language in product docs. No history, changelogs, TODOs,
  "planned vs implemented", or "coming soon".
