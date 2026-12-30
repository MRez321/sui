---
id: OVERVIEW-DATA-MODEL
title: Data model overview
audience: [developer]
sources:
  - app/database/models.py
endpoints: []
screens: []
verified_at_commit: ce362e5
---

# Data model overview

36 SQLAlchemy models in `app/database/models.py`. Core tables:

| Model | Table | Holds |
|-------|-------|-------|
| Source | sources | ThreatDNS/IP-Sentinel sources |
| Client | clients | Observed DNS clients |
| ClientBaseline | client_baselines | Per-client baseline readiness |
| DnsEvent | dns_events | DNS events (range-partitioned by query_time) |
| CollectorCheckpoint | collector_checkpoints | Per-source ingestion checkpoints |
| CollectionGap | collection_gaps | Collection gaps per source |
| EngineHeartbeat | engine_heartbeats | Per-source job heartbeats |
| JobLease | job_leases | Per-source DB leases (TTL 90s) |
| AuditLog | audit_logs | Audit entries (operation, target, outcome) |
| Domain | domains | Observed DNS domains |
| Feed | feeds | Threat intel feed definitions |
| FeedRun | feed_runs | Feed refresh runs |
| Indicator | indicators | Threat intel indicators |
| ConfigRevision | config_revisions | Versioned config (scoring rules kind) |
| RuleVersion | rule_versions | Detection rule versions |
| Alert | alerts | Detection alerts |
| DetectionSignal | detection_signals | Detection signals |
| AlertCorrelation | alert_correlations | Alert correlations |
| WhitelistEntry | whitelist_entries | Response whitelist entries |
| ResponseAction | response_actions | Response action proposals |
| ResponseAttempt | response_attempts | Response action attempts |
| ListRevision | list_revisions | Managed list revisions |
| ListEntry | list_entries | Managed list entries |
| DynamicListDefinition | dynamic_list_definitions | Dynamic list definitions |
| DynamicListConditionRevision | dynamic_list_condition_revisions | Condition revisions |
| DynamicListMembership | dynamic_list_membership | Computed membership |
| DynamicListMembershipHistory | dynamic_list_membership_history | Membership history |
| DynamicListEvaluationCursor | dynamic_list_evaluation_cursors | Evaluation cursors |
| Session | sessions | Server-side sessions |
| User | users | Local users |

`dns_events` is range-partitioned by `query_time`; partition maintenance roll-forwards today + 7 days. Per-source DB lease (TTL 90s) is the hard mutex for the single engine instance.

Source: app/database/models.py
