# Changelog — Dec 2, 2026 Upgrades Ported to `@Nick_Cambodia_Bot`

> **For Claude Code & Nick:** Performed under Nick's explicit Dec 2, 2026 approval (`GEMINI.md` updated accordingly). All Japanese Studio UX screens (`config/flow.json`), Official LINE closing desk (`https://line.me/ti/p/@615ueovq`), `sqm`-only copy, `/estimate`, `compare.js`, `jpline.js`, `agents.js`, and zero `PHC`/`REAKH` client-facing branding remain completely intact.

---

## Summary of Changes

1. **New Engine: [`engines/nick-hub.js`](engines/nick-hub.js)**
   - Optional client linking `@Nick_Cambodia_Bot` (Mac Node.js runner) to `@Nick_REAKH_Bot`'s Google Apps Script Web App (`NICK_HUB_URL` + `NICK_HUB_KEY`) and read-only Master Inventory feed (`NICK_INVENTORY_URL` -> `?action=inventory`).
   - Degrades cleanly to no-op/offline fallback when env vars are unset so offline tests and zero-config setups work identically.
   - `applyInventoryStatus()` removes/filters units marked `Sold` or `Reserved` in **`NICK Cambodia — Master Inventory & Leads`** (`ts7..mvt6`).

2. **Bot Core & Runner: [`bot.js`](bot.js) & [`index.js`](index.js)**
   - Tracks `u.appLang` (`from.language_code`), `u.int.source` (`/start <source>` payload), `u.firstSeen`, `u.lastActive`, and `u.taps`, and forwards non-blocking `visitor` events into the shared **`Visitors`** tab when `NICK_HUB_URL` is configured.
   - Added Nick-only admin **`/stats`** command (`isNick(from.id)` guard — strangers still hit `refused`), showing unique visitors (`JP/EN/KH`), Telegram App languages, `?start=` sources, 7-day active events, and live **`NICK Cambodia — Master Inventory & Leads`** counts.
   - Wired live Google Calendar checks into `/tour`:
     - On `tourtime`: filters out busy calendar windows (`getTourAvailability`) and shows a live availability note in `JP`/`EN`/`KH`.
     - On `tourok`: calls `bookTourHold()` to create a **`[Tour - Pending]`** 1-hour Calendar event + `Leads` row; if already booked, blocks double-booking and replies with open alternative slots + Official LINE (`https://line.me/ti/p/@615ueovq`) / EN Telegram (`https://t.me/Nick_REAKH`).
   - Wired `hub.filterListings` into `loadListings(viewerId)`.
   - Cleaned legacy `| PHC` / `| Property Hub Cambodia` suffixes from custom `/guide` PDF titles (`bot.js` + `NickBot_Backup.gs`), updated `/guide` captions (`MSG.guideCap` + `MSG.guideAsk`) to the structured 4-bullet `▫️` + `<blockquote>` format, and added the **`Common questions`** (`g:more:0`) button directly on `/guide`.
   - Upgraded **all 15 FAQ PNG cards (`JP`, `EN`, `KH`)** in `assets/faq/`, rebuilt `config/flow.json` fingerprints (`?v=<sha1>`) and `</blockquote>\n\n` blockquote spacing across `build-flow.cjs` and `kh-review.cjs`, and updated `index.js` `api()` to upload local `assets/` files directly via `FormData`+`Blob` so new images serve immediately without waiting on GitHub CDN cache.
   - Added **`/projects`** (and `Developer projects` button inside `More` when Hub is active) showing all 7 verified developments (`TS7..MVT6`) with live Sheet **Price Range**, **Developer Campaign / Discount & Cash Rebate**, live unit counts, **`🏠 Available Units & Quotations`** (`pj:units:<slug>`) interactive unit picker (lowest net-priced available units), and `📋 Open Price List (VIP Desk) ↗` links.
   - Added **`/list`** 3-step owner intake wizard (`List Your Property` button in `More` when Hub is active) collecting goal, project/area, and bedroom layout, routing JP to Official LINE and logging to Leads + Nick alerts.
   - Added **`/explore`** (`Your Objective` Step 1 of 3 -> Developer Projects / Buy / Rent / List) and bumped `MENU_V = 3` so `@Nick_Cambodia_Bot`'s Telegram `☰` command menu automatically updates to show `/projects`, `/explore`, `/list`, etc.
   - Added **1-tap `💰 Generate Quotation`** (`qt:<slug>:<unit>`) directly on Sheet unit cards, generating a verified payment schedule in chat (Booking deposit, SPA 10% balance, monthly construction installments, handover balance) alongside the `nickcambodia.com/vip-desk/` quotation/print link.
   - Added direct unit code lookup (`5X1`, `38C1`, `/5X1`, `#5X1`) and Nick-only 1-tap Sheet controls (`Available` / `Reserved` / `Sold` + `/sold`, `/reserve`, `/available`, `/sheetstatus`, `/sheetsync`).

3. **Backup Alert Anti-Spam: [`deploy/backup/NickBot_Backup.gs`](deploy/backup/NickBot_Backup.gs) & [`engines/backup.js`](engines/backup.js)**
   - Added **`NOTIFY_COOLDOWN_MS = 60 * 60 * 1000`** (60-minute cooldown per alert direction: `lastSilentAlertAt` and `lastBackAlertAt`) so repeated Mac/Backup handover alerts stop firing during short wakes or flaky Wi-Fi.
   - Added **`22:00 to 07:00 ICT` quiet hours** (`isQuietICT_`, enabled in production via `cfg.quietHours = true` from `index.js` -> `engines/backup.js`) so overnight failover runs silently without waking Nick.
   - Kept `STALE_MS = 3 * 60 * 1000` unchanged so client failover stays under 4 minutes.

4. **Test Fixes & Regression Coverage: [`tests/listings.test.js`](tests/listings.test.js), [`tests/hub.test.js`](tests/hub.test.js), [`package.json`](package.json)**
   - Fixed pre-existing clock drift bug in `tests/listings.test.js` (`now: () => NOW` passed to `createBot` so `A1 Alpha Tower` is evaluated against test fixture date `2026-10-25` rather than wall-clock date).
   - Added `tests/hub.test.js` (`10` tests) covering `Sold`/`Reserved` Sheet status sync, `appLang`/`source`/`/stats` (with admin guard), `/tour` Calendar slot filtering + conflict prevention + `[Tour - Pending]`, `NickBot_Backup.gs` 60-min cooldown + quiet hours, `/guide` `| PHC` cleanup + `Common questions` button, `/list`, `/explore` + `MENU_V=3`, Project **Campaign** + **Price Range** + `pj:units:` unit browser, and `qt:` 1-tap unit quotation schedule.

---

## Companion Apps Script Endpoint (Already Built in Staging Cloud)
- [`../telegram-bot-staging/deploy/cloud/build-cloud-script.cjs`](../telegram-bot-staging/deploy/cloud/build-cloud-script.cjs) (`NickReakhBot_Cloud.gs`) now handles keyed `hubAction` calls (`visitor`, `tour_slots`, `book_tour`, `stats`) authenticated by Script Property `HUB_API_KEY`.
- To connect the Mac bot `@Nick_Cambodia_Bot` to your Google Sheet & Calendar live:
  1. Deploy the latest `NickReakhBot_Cloud.gs` and add `HUB_API_KEY` (any strong random passphrase) to its Apps Script **Script Properties**.
  2. Add to `~/.phc-secrets/nick-cambodia-bot.env`:
     - `NICK_HUB_URL=<your @Nick_REAKH_Bot Web App /exec URL>`
     - `NICK_HUB_KEY=<same HUB_API_KEY>`
     - `NICK_INVENTORY_URL=<your @Nick_REAKH_Bot Web App /exec URL>?action=inventory`
  3. Update `@Nick_Cambodia_Bot`'s Apps Script backup project with [`deploy/backup/NickBot_Backup.gs`](deploy/backup/NickBot_Backup.gs) (Deploy > New version) and restart the Mac bot.
