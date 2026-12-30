# Threat-Sentinel wiki

Human-readable documentation of the Threat-Sentinel product **as it exists in the code right now**, plus a machine-facing map for maintainers.

## Product in 5 lines

Threat-Sentinel is DNS-based threat detection running alongside ThreatDNS (Pi-hole v6) and IP-Sentinel. It collects DNS events from an observation source, runs windowed analysis to raise detector alerts, scores client risk, and lets analysts triage alerts, build incidents, and propose response actions through a React UI backed by a FastAPI/PostgreSQL API.

- **Collection** → ThreatDNS/IP-Sentinel as observation sources; per-source leases, checkpoints, partitioned event storage.
- **Analysis** → windowed metrics, detection signals, alerts, risk scores, baselines.
- **Triage** → alerts list with status/severity filters, analyst feedback, optimistic revision patches.
- **Response** → proposed/approved/executed actions with whitelist protection and rollback.
- **Intelligence** → managed lists (draft/stage/activate/retire), dynamic lists (condition-based membership), detection rules with simulation.

## Reading paths

| If you are | Start here | Then |
|------------|------------|------|
| New user / operator | `01-overview/product-overview.md` | `02-getting-started/` → `03-user-guide/` (one file per screen) |
| New developer | `01-overview/architecture.md` | `04-frontend/` → `05-backend/` → `06-features/` |
| Operator running a flow | `03-user-guide/` (screen matching the UI label) | Related `06-features/` feature doc |
| On-call / incident | `07-operations/troubleshooting.md` | `07-operations/config-reference.md` |
| Coding agent changing code | `AGENT_MAP.md` (task routing table) | `wiki/_index/manifest.json` reverse index → affected docs |

## Wiki layout

| Directory | Contents |
|-----------|----------|
| `README.md` | Human navigation + reading paths (this file) |
| `AGENT_MAP.md` | Machine-facing map: topology, task routing, domain index, cross-cutting locations, conventions, doc maintenance contract |
| `_index/` | `inventory.json` (coverage contract), `manifest.json` (derived from frontmatter), `TEMPLATES.md` (mandatory doc templates), `PROGRESS.md` (session ledger — deleted when complete) |
| `01-overview/` | Product overview, capability map, architecture, glossary |
| `02-getting-started/` | Prerequisites, setup, env vars, run locally, first walkthrough |
| `03-user-guide/` | UI manual: one file per screen + shared concepts |
| `04-frontend/` | Frontend architecture, routing, state, components, API client, styling |
| `05-backend/` | Backend architecture, API reference by domain, models, auth & permissions, services, jobs, integrations |
| `06-features/` | End-to-end: UI ↔ API ↔ data ↔ jobs |
| `07-operations/` | Config reference, deployment, logging/monitoring, troubleshooting, FAQ |

## Source of truth

**Code is the only source of truth.** Existing repo docs may be stale; every wiki page is traced to repo-relative source paths in its frontmatter (`sources`), and `manifest.json` is regenerated from frontmatter, never hand-edited.

No history, roadmaps, changelogs, TODOs, or "coming soon" in product docs. Terminology matches actual UI labels exactly.

## Maintenance

See `AGENT_MAP.md` section 7 (doc maintenance contract) and `_index/TEMPLATES.md`. When code changes, match `git diff --name-only` against `manifest.json` reverse_index, update affected docs, bump `verified_at_commit`, regenerate `manifest.json`.
