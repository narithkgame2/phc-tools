# 🕵️ @Nick_REAKH_Bot Staging & Cloud — Claude Audit Handoff Brief

> **For Claude Code (Dec 2, 2026):** This document records everything upgraded on `@Nick_REAKH_Bot` (`phc-tools/telegram-bot-staging/`) from Nov 30 to Dec 2, 2026, how it connects to `NICK Cambodia — Master Inventory & Leads` and `nickcambodia.com/vip-desk/`, and the specific areas flagged for your audit and optimization.

---

## 1. Complete Upgrade Log (`@Nick_REAKH_Bot`, Nov 30 – Dec 2, 2026)

### A. 24/7 Google Apps Script Cloud Architecture (`deploy/cloud/`)
- **`build-cloud-script.cjs` -> `NickReakhBot_Cloud.gs`:** Replaced reliance on an always-on MacBook with a 24/7 Google Apps Script webhook (`doPost` + `CacheService` `seen_up_<update_id>` deduplication).
- **Online (Cloud) vs Offline (Local Mac) Mode Watchdog (`/botmode`):**
  - Added `cloudModeWatchdog()` + `installCloudWatchdog()` inside `NickReakhBot_Cloud.gs` running at a clear **15-minute interval**, requiring **2 consecutive checks** (15–30 minutes sustained state) before sending an automatic switchover alert, capped at **1 alert per 60 minutes** and silenced during **22:00 to 07:00 ICT**.
  - Added admin `/botmode` command and `?action=mode` HTTP endpoint for instant on-demand status checks.
  - Guarded local `index.js` startup (`ensureSafeLocalTakeover()`): refuses to poll when a Cloud webhook is active unless started explicitly with `ALLOW_LOCAL_TAKEOVER=1` or `--takeover`.
  - Updated `deploy/cloud/set-webhook.cjs` to send **one** clean handover notification when intentionally switching between Cloud and Local Mac.

### B. Google Sheets Two-Way Live Inventory & Visitor CRM (`build-project-sheet-setup.cjs`)
- **Brand Cleanup (NICK Cambodia vs PHC):** Separated NICK Cambodia assets from PHC (`GEMINI.md` + `DESIGN_MEMO_DEVELOPER_INTELLIGENCE.md` + `build-project-sheet-setup.cjs`). Sheet header banner reads `NICK CAMBODIA · LIVE INVENTORY & LEADS SUMMARY`; Sheet name is **`NICK Cambodia — Master Inventory & Leads`** (ID `1ixyRWcaY9Xn6e1UZ1GiF0uPXJLQ-UwAPQA3DayGrjCo`). Zero `PHC` wording in `NickReakhBot_Cloud.gs`.
- **878 Verified Units Across 7 Project Tabs:** `Overview`, `Leads` (11 columns including `Telegram Link`, `Stage`, `Assigned Agent`, `Notes`), `Visitors` (10 columns), plus `TS7`, `TS8`, `TS9`, `TS10`, `TS11`, `MVT2`, `MVT6`.
- **Two-Way Sync & Admin Controls:** `/sold`, `/reserve`, `/available`, `/sheetstatus`, `/sheetsync`, direct unit code lookup (e.g. `5X1`, `38C1` picker), and 1-tap admin status buttons with `answerCallbackQuery` toast confirmation.
- **Public Read-Only Website Feed (`?action=inventory`):** Powers `https://www.nickcambodia.com/vip-desk/` (`Nick_Cambodia_Sales_Desk.html` updated to 15s cold-start fetch timeout + `localStorage` cache).

### C. Visitor Demography, Sources, Calendar `/tour`, FAQ & Guardrails
- **Visitor Analytics & `/stats`:** Logs unique visitors (`Menu Lang`, Telegram `from.language_code` as `App Lang`, `?start=<source>` attribution, `First Seen`, `Last Active`, `Total Taps`) and summarizes 7-day activity + sources via admin `/stats`.
- **Live Google Calendar `/tour`:** Checks `CalendarApp` busy slots before offering time buttons, suggests the next open day if today is full, prevents double-booking, and creates `[Tour - Pending]` 1-hour calendar holds (`CalendarApp` fallback when Calendar REST API is off).
- **Content & Compliance Fixes (from Claude's Oct 26 review):**
  - 15 FAQ infographic PNG cards (`EN`, `JP`, `KH`) cached via `faq-file-ids.json`.
  - Compact `/guide` caption + `Common questions` button; consistent `</blockquote>\n\n` spacing across `/faq`, `/tour`, `/list`, `/guide`.
  - Removed unsourced SLA statistics; updated rental tax wording (`14%` non-resident / `10%` resident), CGT (`20%` scheduled Jan 2027), and DHL hand-signed original contract rules; suppressed self-test escalations (`353195979`).

---

## 2. What Claude Should Audit & Optimize Next

1. **`NickReakhBot_Cloud.gs` Payload & Cold-Start Size (~169.8 KB):**
   - Embedding all 878 unit rows directly in `INVENTORY_DATA` keeps the script self-contained, but makes the Apps Script project fairly large (~169.8 KB). Audit whether static catalog metadata should be trimmed, gzipped/chunked, or read purely from Sheet tabs / Properties cache as unit count grows.
2. **Legacy `index.js` (348 KB) vs Cloud Script Divergence:**
   - `index.js` (local lab) and `build-cloud-script.cjs` (Cloud production webhook) have separate handlers. Decide whether `index.js` should be refactored into a thin wrapper around shared logic or scoped strictly to showcase/local testing (`SHOWCASE_BRIEF.md`).
3. **`Visitors` Sheet Lookup Scaling:**
   - `trackVisitorToSheet()` scans rows `2..lastRow` (`getValues()`) on incoming messages. Above ~2,000 rows, audit adding a `CacheService` / `PropertiesService` row-index map (`vis_row_<chatId>`) to avoid linear Sheet reads on every tap.
4. **`@Nick_Cambodia_Bot` (`telegram-bot-public/`) Backport & Alert Cooldown Optimization:**
   - **Screenshot Finding (Dec 1–2):** `deploy/backup/NickBot_Backup.gs` currently uses `STALE_MS = 3 min` with no alert cooldown or quiet hours, causing frequent Mac/Backup switch notifications (e.g. `8:31 AM`, `8:50 AM`, `8:54 AM`). Recommend adding a `10–15 min` confirm threshold, `60 min` cooldown, and `22:00–07:00 ICT` quiet hours matching `/botmode`.
   - **Feature Backport:** Port Cloud Calendar `/tour` holds, `Visitors` demography + `/stats`, and optional `?action=inventory` read-only status sync into `@Nick_Cambodia_Bot` while keeping its Studio UX, LINE closing desk (`https://line.me/ti/p/@615ueovq`), and `NickBot_Backup.gs` parity intact.
5. **Pre-Existing Legacy Test Debt:**
   - Check why `phc-tools/tests/offplan-engine.test.cjs` (`15/20`) and `phc-tools/tests/content-bot-harness.cjs` (archived `.gs` path) lag behind the active staging suites under `telegram-bot-staging/tests/`.

---

## 3. Verification Commands

```bash
# Compile & syntax-verify Cloud Apps Script and Sheet Setup
node phc-tools/telegram-bot-staging/deploy/cloud/build-cloud-script.cjs
node phc-tools/telegram-bot-staging/deploy/cloud/build-project-sheet-setup.cjs
node -e "const fs=require('fs'),vm=require('vm'); for(const f of ['phc-tools/telegram-bot-staging/deploy/cloud/NickReakhBot_Cloud.gs','phc-tools/data/exports/PHC_Project_Tabs_Setup.gs']) new vm.Script(fs.readFileSync(f,'utf8')); console.log('VM Syntax OK');"

# Run staging test suites
node phc-tools/telegram-bot-staging/tests/offplan-engine.test.js
node phc-tools/telegram-bot-staging/tests/search-concierge.test.js
node phc-tools/telegram-bot-staging/tests/reakh-fixes.test.js
node phc-tools/telegram-bot-staging/tests/role-gate.test.js
node phc-tools/telegram-bot-staging/tests/showcase.test.js
```

---

## 4. Historical Baseline Checks (Resolved Oct 26 Audit)
- ✅ Full-width button layout (zero multi-column truncation >14 chars)
- ✅ Verified TS7 65 sqm duplex + Q3 2028 handover + `$7,132 USD` balance wording
- ✅ Acoustic courtyard guidance + zero banned "capital growth" / synthetic yield claims
- ✅ Strictly `0` silent relaxation on 3-property comparative anchoring
- ✅ `<blockquote>` formatting + entity escaping + zero hardcoded tokens
