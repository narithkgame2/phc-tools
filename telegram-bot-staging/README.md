# @Nick_REAKH_Bot Staging & Cloud Engine (NICK Cambodia)

> **Brand Boundary:** `@Nick_REAKH_Bot` belongs to **NICK Cambodia** (`nickcambodia.com` / `nickcambodia.com/vip-desk/`). Keep **PHC / Property Hub Cambodia** branding out of client-facing outputs, sheets, and bot cards.

---

## 📁 Directory Structure

```text
telegram-bot-staging/
│
├── deploy/cloud/
│   ├── build-cloud-script.cjs        # Generates NickReakhBot_Cloud.gs (primary 24/7 Cloud Webhook)
│   ├── NickReakhBot_Cloud.gs         # Compiled Google Apps Script webhook + Sheet/Calendar/Watchdog
│   ├── build-project-sheet-setup.cjs # Generates ../data/exports/PHC_Project_Tabs_Setup.gs (878 units)
│   ├── set-webhook.cjs               # Safely link/unlink Cloud webhook & notify Nick once on mode change
│   ├── faq-file-ids.json             # 15 cached Telegram photo file IDs (EN / JP / KH FAQ cards)
│   ├── inventory.json                # Verified 878-unit inventory snapshot embedded in Cloud build
│   └── README.md                     # Step-by-step Google Apps Script deploy guide
│
├── index.js                          # Local Mac lab poller (guarded: exits if Cloud webhook is active)
├── server.js                         # Local Studio & Cockpit Server (port 8888)
├── engines/                          # Local lab engines (search-concierge, project-advisor, role-gate, showcase)
├── config/                           # Step configs
├── data/                             # Local inventory JSONs & bot-state.json
├── studio/                           # Visual Canvas Step Studio & Mini App Catalog
└── tests/                            # Local staging tests (offplan, search-concierge, role-gate, showcase)
```

---

## 🚀 Operating Modes (Online Cloud vs Offline Local Mac)

Only one engine controls `@Nick_REAKH_Bot` at a time:

1. **Primary (24/7 Online Cloud — Default):** `deploy/cloud/NickReakhBot_Cloud.gs` deployed as a Google Apps Script Web App.
   - Connected to Google Sheet **`NICK Cambodia — Master Inventory & Leads`** (ID `1ixyRWcaY9Xn6e1UZ1GiF0uPXJLQ-UwAPQA3DayGrjCo`).
   - Serves live `?action=inventory` JSON for `nickcambodia.com/vip-desk/` and `?action=mode` for watchdog health.
2. **Offline / Lab Mode (`index.js`):** Local Mac polling for development/testing only.
   - Protected by a startup webhook guard: `node index.js` exits safely if Cloud is active unless started explicitly with `ALLOW_LOCAL_TAKEOVER=1` or `--takeover`.

### Mode Watchdog & Quiet Alert Rules
- **Admin command:** `/botmode` shows the active controller (`Cloud` vs `Local Mac`), webhook status, interval, cooldown, and trigger state anytime on demand.
- **Background watchdog:** Run `installCloudWatchdog()` once in Google Apps Script (`cloudModeWatchdog()` checks every **15 minutes**).
- **Anti-disturb guards:** Requires **2 consecutive checks** (15–30 minutes sustained change), enforces a **60-minute minimum cooldown** between alerts, and observes quiet hours (**22:00 to 07:00 ICT**).

---

## 🔧 Build & Test Commands

```bash
# Rebuild Cloud Apps Script after editing build-cloud-script.cjs
node telegram-bot-staging/deploy/cloud/build-cloud-script.cjs

# Rebuild Google Sheet workbook initializer (878 units across TS7..MVT6)
node telegram-bot-staging/deploy/cloud/build-project-sheet-setup.cjs

# Check / switch Telegram webhook
node telegram-bot-staging/deploy/cloud/set-webhook.cjs status
node telegram-bot-staging/deploy/cloud/set-webhook.cjs "YOUR_WEB_APP_URL"
node telegram-bot-staging/deploy/cloud/set-webhook.cjs delete

# Staging unit tests
node telegram-bot-staging/tests/offplan-engine.test.js
node telegram-bot-staging/tests/search-concierge.test.js
node telegram-bot-staging/tests/reakh-fixes.test.js
node telegram-bot-staging/tests/role-gate.test.js
node telegram-bot-staging/tests/showcase.test.js
```

---

## 🎨 Permanent UX & Compliance Rules
1. **Zero Button Truncation:** Keep multi-word buttons full-width (`1` per row).
2. **Quote Styling:** Wrap key callouts in Telegram `<blockquote>...</blockquote>` blocks with clean spacing (`</blockquote>\n\n`).
3. **Comparative Anchoring (Staging `@Nick_REAKH_Bot`):** `⭐️ TOP RECOMMENDATION` · `⚓ PREMIER BENCHMARK` · `💡 SMART VALUE` (do NOT apply anchoring layout to `@Nick_Cambodia_Bot`).
4. **Facts & Compliance:** No unsourced numbers, `sqm` only (`総面積` / `専有面積`), verified `14%` non-resident / `10%` resident rental tax, `20%` CGT scheduled Jan 2027, DHL hand-signed original contracts, and direct LINE (`https://line.me/ti/p/@615ueovq`) / EN Telegram (`https://t.me/Nick_REAKH`) routing per language.
