# Changelog — Dec 2, 2026 Upgrades Ported to `@Nick_Cambodia_Bot`

> **For Claude Code & Nick:** Performed under Nick's explicit Dec 2, 2026 approval (`GEMINI.md` updated accordingly). All Japanese Studio UX screens (`config/flow.json`), Official LINE closing desk (`https://line.me/ti/p/@615ueovq`), `sqm`-only copy, `/estimate`, `compare.js`, `jpline.js`, `agents.js`, and zero `PHC`/`REAKH` client-facing branding remain completely intact.

---

## Summary of Changes

1. **New Engines: [`engines/nick-hub.js`](engines/nick-hub.js) & [`engines/projects.js`](engines/projects.js)**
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
   - Added **`/projects`** (and `Developer projects` button inside `More` & `/explore`) showing all 7 verified developments (`TS7..MVT6`) with unwatermarked **Project Hero Photos** (`assets/projects/`, zero IPS/REAKH competitor watermarks), live Sheet **Price Range**, **Developer Campaign / Discount & Cash Rebate**, live unit counts, **3 Anchored Picks** (`Entry`, `Best Value`, `Spacious`), **`View Price Sheets`**, **`All Units`** (`pj:units:<slug>`), and `VIP Desk ↗` links.
   - Added **Unit Floorplan Layout photos** (`engines/projects.js` matching column/floor across TS7..MVT6, including `2026-10-21_TS7_1Bed_Duplex_Layout.jpg`), **`Unit Overview:`** + **`Official Quotation File:`** card/caption formatting and clean emoji-free 4-button client layout (`Get VIP PDF Quotation`, `Message Nick ↗`, `Book Private Tour`, `« Back to <PROJ>`) matching `@Nick_REAKH_Bot`, generating exact VIP Desk (`Nick_Cambodia_Sales_Desk.html`) bilingual JP/EN `VIP_Quotation_<PROJ>_<UNIT>.pdf` files via `templates/buyer-quotation.js` and headless Chrome without non-ROI yield disclaimers.
   - Added **`/explore`** matching Studio Main Menu wording (`Find a property to buy`, `Find a place to rent`, `List your property`, `Developer projects`) plus **`🎯 Match Available Units by Budget`** (`ex:match` -> `ex:bg:` -> `ex:bd:`) filtering across the verified `data/projects/*.json` inventory, and trimmed the **`☰` command menu (`MENU_V = 4`)** to 6 clean items (`/start`, `/projects`, `/explore`, `/tour`, `/guide`, `/faq`) while keeping `/nick`, `/buy`, `/rent`, `/list`, and `/stop` fully active when typed or clicked in chat.
   - Added direct unit code lookup (`5X1`, `38C1`, `/5X1`, `#5X1`) and Nick-only 1-tap Sheet controls (`Available` / `Reserved` / `Sold` + `/sold`, `/reserve`, `/available`, `/sheetstatus`, `/sheetsync`).

3. **Backup Alert Anti-Spam: [`deploy/backup/NickBot_Backup.gs`](deploy/backup/NickBot_Backup.gs) & [`engines/backup.js`](engines/backup.js)**
   - Added **`NOTIFY_COOLDOWN_MS = 60 * 60 * 1000`** (60-minute cooldown per alert direction: `lastSilentAlertAt` and `lastBackAlertAt`) so repeated Mac/Backup handover alerts stop firing during short wakes or flaky Wi-Fi.
   - Added **`22:00 to 07:00 ICT` quiet hours** (`isQuietICT_`, enabled in production via `cfg.quietHours = true` from `index.js` -> `engines/backup.js`) so overnight failover runs silently without waking Nick.
   - Kept `STALE_MS = 3 * 60 * 1000` unchanged so client failover stays under 4 minutes.

4. **Test Fixes & Regression Coverage: [`tests/listings.test.js`](tests/listings.test.js), [`tests/hub.test.js`](tests/hub.test.js), [`package.json`](package.json)**
   - Fixed pre-existing clock drift bug in `tests/listings.test.js` (`now: () => NOW` passed to `createBot` so `A1 Alpha Tower` is evaluated against test fixture date `2026-10-25` rather than wall-clock date).
   - Added **Christmas Special Promotion** across `TS7..TS11` (`data/projects/time-square-7..11.json`, `engines/projects.js`, `bot.js`, `NickReakhBot_Cloud.gs`, `Nick_Cambodia_Sales_Desk.html` VIP Desk, and `assets/projects/time-square-christmas-promo.jpg`): Buy 3 Units (+3% extra), Buy 5 Units (+5% extra, excluding TS11 Type S & TS9 Type X 20F+), and TS9 Type X (20F+) extra `$1,000` off (`$4,000` total rebate).
   - Added **Time Square 8 Final Special Unit Offers** (`data/projects/time-square-8.json`, `assets/projects/time-square-8/price-lists/2026-12-03_TS8_Special_Unit_Offer.jpg`, `engines/projects.js`, `bot.js`, `NickReakhBot_Cloud.gs`, and `Nick_Cambodia_Sales_Desk.html` VIP Desk): `37D` (`$84,000`, 60 sqm), `37Q` (`$100,000`, 73 sqm), `46M` (`$103,000` net vs `$129,476` list / `$26,476` or `20.45%` off), and `43G` (`$130,000` net vs `$162,981` list / `$32,981` or `20.24%` off).
   - Updated **Time Square 9 Gatsby Floors 5–39F** (`data/projects/time-square-9.json`, `assets/projects/time-square-9/price-lists/2026-12-03_TS9_Gatsby_5F_24F_PriceList.jpg`, `2026-12-03_TS9_Gatsby_25F_39F_PriceList.jpg`, `engines/projects.js`, `Nick_Cambodia_Sales_Desk.html`): synced the exact 24 available Gatsby units (`H,I,J` 75 sqm, `R,S,T` 60 sqm, `A` 130 sqm, `C` 190 sqm at 10% standard discount), marked discontinued/red Gatsby units as `sold`, and kept Special Layout (`M1/M2` & `X1..X5`) sheets and discounts separate.
   - Updated **Time Square 11 Last Units (Type B, C & S)** (`data/projects/time-square-11.json`, `assets/projects/time-square-11/price-lists/2026-12-03_TS11_Last_Units_Type_BC.jpg`, `2026-12-03_TS11_Last_Units_Type_S.jpg`, `engines/projects.js`, `bot.js`, `NickReakhBot_Cloud.gs`, `Nick_Cambodia_Sales_Desk.html`): set `10%` discount cleanly in VIP Desk, synced `32B2` (`$74,808 -> $67,327`), `34B2` (`$76,320 -> $68,688`), `37C5` (`$71,940 -> $64,746`), `29S3` (`$48,666 -> $43,799`), `24S1` (`$45,980 -> $41,382`), and `13S3` (`$43,294 -> $38,965`), and marked remaining B/C/S rows `sold`.
   - Added campaign captions in both EN & JP on `pj:sheets:` promo flyers via `getSheetCaption()` (`engines/projects.js` + `bot.js`) for **TS7 1BR Duplex Special Offer** (`40C2` `$78,500`, `41B1`/`41E1` `$79,500`), **TS8 Final Special Offer** & Duplex Super Discount, **TS9 Type M / Type X**, **Christmas Special Promotion**, and **TS11 Last Units (Type B, C & S)**, plus updated `time-square-7.json`, VIP Desk `SPECIAL_UNIT_OFFERS.ts7`, and `NickReakhBot_Cloud.gs` (`From $78,500 Net`).
   - Added `tests/hub.test.js` (`10` tests) covering `Sold`/`Reserved` Sheet status sync, `appLang`/`source`/`/stats` (with admin guard), `/tour` Calendar slot filtering + conflict prevention + `[Tour - Pending]`, `NickBot_Backup.gs` 60-min cooldown + quiet hours, `/guide` `| PHC` cleanup + `Common questions` button, `/list`, `/explore` + `MENU_V=4`, Project **Campaign** + **Price Range** + Hero/Layout/Price-Sheet media, and VIP PDF quotation (`qtpdf:`).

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
