---
id: SCREEN-THREAT-INTEL
title: Threat intelligence
audience: [user]
sources:
  - ui/src/components/DomainsThreatIntelView.tsx (threat-intel tab)
  - app/api/threat_intel.py
endpoints: ["GET /api/v1/feeds", "GET /api/v1/threat-intel"]
screens: [/threat-intel]
verified_at_commit: ce362e5
---

# Threat intelligence

Feed status listing and indicator listing (kind, value, canonical, scope, confidence, severity, first/last seen, expiry, revocation, provenance).

## How to get there

Navigate from Intelligence → Threat intel in the shell (`NAV_GROUPS`). Accessible to both `operator` and `admin` roles.

## Layout walkthrough

- **Page header**: "Threat intelligence" title plus Refresh button.
- **Feeds table**: id, name, kind, refresh/timeout/max_records, tls_verify, capabilities, verified_at, created_at, last status, last finished, last record count, last error code.
- **Indicators table**: id, feed_id, kind, value, canonical, scope, confidence, severity, first_seen, last_seen, expires_at, revoked, provenance.
- Filters: feed_id, kind, value. Cursor pagination on `(last_refreshed_at, id)` descending.

## Interactive elements

| Element | Type | Validation | What happens on click/change |
|---------|------|------------|------------------------------|
| Refresh button | button | disabled while loading | Reloads feeds/indicators |
| Feed filter | select | feed id | Filters indicators by feed |
| Kind filter | select | indicator kind | Filters indicators by kind |
| Value filter | text | max 253 | Filters indicators by value |
| Pagination | cursor | via next_cursor | Pages indicators |

## States

- Empty: no matching indicators/feeds table message.
- Loading: `LoadingRows` placeholder rows.
- Error: `ErrorBanner` with retry above the table.

## Under the hood

- Feeds: `GET /api/v1/feeds` — all feeds with LATERAL latest feed run (status, completed_at, record_count, error_code); no pagination, no filters.
- Indicators: `GET /api/v1/threat-intel` with optional feed_id/kind/value filters, cursor pagination on `(last_refreshed_at, id)` ordering descending; cursor invalid → 400 `invalid_cursor`.

## Edge cases

- Invalid cursor → 400 `invalid_cursor`.
- Filter value max lengths enforced by query params.

## Related

- Feature: [threat intelligence feeds and indicators](../06-features/threat-intel.md)
- API endpoints: [GET /api/v1/feeds](../05-backend/threatintel-feeds.md), [GET /api/v1/threat-intel](../05-backend/threatintel-indicators.md)

Source: ui/src/components/DomainsThreatIntelView.tsx, app/api/threat_intel.py
