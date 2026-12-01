# Project Design Memo: Developer Intelligence & Client Quotation Architecture

**Date:** 2026-11-27  
**Author:** Antigravity & Nick  
**Scope:** `@Nick_REAKH_Bot` (Staging Bot), `project-advisor-engine.cjs`, `nickcambodia/public/assets/projects/`

---

## 1. Why We Designed It This Way (Design Decisions)

### A. Quotation Presentation vs. Due Diligence Walls
- **Original Approach:** Early pilot cards bundled all developer due diligence, title risk profiles, exit liquidity scores, and courier instructions into a single 80-line message.
- **Client Reality & User Feedback:** Clients on mobile find dense text blocks overwhelming. What converts an interested investor is clarity:
  1. The unit layout plan (visual evidence).
  2. Concise specifications (Floor, Orientation, Gross vs. Net sqm).
  3. Clean 3-box pricing (List Price, Promotional Savings, Final Net Price with \$/sqm).
  4. Numbered payment stages (① Booking, ② SPA Down Payment, ③ Monthly Installment breakdown, ④ Handover Balance).
  5. One-click link to the interactive VIP-Desk.
- **Settled Style:** Bold title, single-line `▫️` bullet rows, numbered `①②③④` payment stages, and zero unverified filler text.

### B. Slash (`/`) and Hash (`#`) Input Normalization
- **The Problem:** In Telegram, typing `/17S1` is natural because Telegram prompts commands with a `/`. Previously, any command without an exact handler fell back to the "New Client Inquiry" lead alert, frustrating users trying to look up units.
- **The Solution:** Strip leading `/` and `#` in `findUnit` before querying unit databases. `17S1`, `/17S1`, `#17S1`, `707`, `/707`, `#707` all resolve instantly to the exact unit.

### C. VIP-Desk Hosting on `nickcambodia.com`
- **Domain Context:** Nick's public personal brand is anchored at `https://www.nickcambodia.com`.
- **Architecture:** The VIP-Desk is hosted at `https://www.nickcambodia.com/vip-desk/?project=[code]&unit=[code]`.
- **Parameter Mapping:** Project identifiers in URLs use short codes (`ts7`, `ts8`, `ts9`, `ts10`, `ts11`, `mvt2`, `mvt6`) for clean, shareable URLs.

### D. Canonical Asset Hierarchy in `nickcambodia`
- **Why in `nickcambodia/public/assets/projects/`:**
  - Putting assets in the website's public folder makes them immediately web-accessible via CDN/Vercel without requiring extra hosting infrastructure.
  - The VIP-Desk web application and the Telegram Bot both reference the same canonical assets.
  - Future videos and showroom walkthroughs dropped into `videos/` can be served directly to both web visitors and bot users.

### E. Mekong View Towers Payment Strategy (Option 1 vs Option 2)
- **Why 1% / Month as Default:** MVT has flexible developer terms, but quoting irregular amounts (e.g. \$562.74/mo) creates friction. Standardizing on **10% Down Payment + 24 months @ 1%/mo + 66% on Handover** provides a clean, predictable headline structure.
- **Building Fees Transparency:** Operating costs (Management Fee \$0.70/sqm, Electricity \$0.25/kWh, Water \$0.30/m³, Parking \$25/mo, Free Motor, Free Decor) are included directly in MVT proposals so buyers know their total carrying costs upfront.

---

## 2. Optimization Roadmap (Ideas for Future Enhancement)

### 1. Telegram Media Group (Album / Video Carousel)
- **Current State:** Bot attaches a single high-resolution unit layout photo.
- **Future Optimization:** When extra media exists in `facilities/` or `videos/`, send a 3-item media group:
  1. Unit layout plan.
  2. Building exterior 3D hero render.
  3. 10–15 second showroom / sky pool walkthrough video (`.mp4`).
  Followed by the inline button navigation strip.

### 2. Multi-Language Quotation Generation (EN / JA Toggle)
- **Current State:** Proposals default to English luxury format.
- **Future Optimization:** Detect user language (`userLanguages[chatId] === 'JP'`) and automatically render the quotation in Japanese:
  - `お見積書 (Buyer Quotation)`
  - `専有面積 (Net Area)` / `総面積 (Gross Area)`
  - `お支払いスケジュール (Payment Schedule)`
  - Disclaimer: `※利回り・価格は参考値であり、将来の収益を保証するものではありません。`

### 3. Dynamic PDF Quotation Generation via Bot
- **Opportunity:** Since `phc-tools` already has `pdfkit` installed, the bot could have an inline button: `📄 Generate Official PDF Quotation`.
- **Outcome:** Generates a branded, downloadable A4 PDF quotation on the fly and delivers it directly into the Telegram chat.

### 4. Live Developer Inventory Sync Webhooks
- **Opportunity:** Connect unit status updates (`available` vs `sold`) directly to Google Sheets or developer spreadsheets so price or inventory changes update automatically without editing JSON files.

---

## 3. Storage & Single Source of Truth Architecture (Settled Dec 1, 2026)

1. **GitHub = Code & Websites Only**
   - `narithkgame2/phc-tools` (`phc-tools/`: Telegram bots, Sales Desk HTML, Apps Script repo copies)
   - `narithkgame2/phc-website` (`phc-website/`: `propertyhubcambodia.com`, auto-deploys via Vercel)
   - `narithkgame2/nickcambodia` (`~/Documents/GitHub/nickcambodia`: `nickcambodia.com` + `vip-desk/`, auto-deploys via Vercel)
   - **Rule:** Never rely on Google Drive sync as the primary home for code edits (`git` conflicts / duplicate files). Always commit and push code changes to GitHub.
2. **Google Sheets & Google Drive = Live Business Operations & Documents**
   - Master Google Sheet (`PHC_Project_Tabs_Setup.gs`): `Overview`, `Leads`, and 1 tab per project (`TS7..MVT6`, 878 units).
   - **Single Source of Truth Rule:** Only the Google Sheet (or Nick's admin-only bot commands `/sold`, `/reserve`, `/available`) writes status changes. Both `@Nick_REAKH_Bot` (`/projects`) and the VIP Sales Desk (`?action=inventory` read-only JSON feed) read live availability from Google Sheets rather than maintaining competing copies.
   - PDFs, developer price list flyers, contracts, and guides stay organized in Google Drive.
3. **Secrets & Bot Tokens = Never in GitHub or Google Drive**
   - Local bot credentials live strictly in `~/.phc-secrets/*`.
   - Cloud bot credentials (`TELEGRAM_BOT_TOKEN`, `SPREADSHEET_ID`) live strictly inside Google Apps Script **Project Settings > Script Properties**.

---

## 4. End-of-Day Progress & Parked Decisions (Dec 1, 2026)

- **Live End-to-End Stack Verified:**
  - `@Nick_REAKH_Bot` (`NickReakhBot_Cloud.gs`, Version 13) ↔ **`NICK Cambodia — Master Inventory & Leads`** Google Sheet (Spreadsheet ID `1ixyRWcaY9Xn6e1UZ1GiF0uPXJLQ-UwAPQA3DayGrjCo`; `Overview`, 11-column `Leads`, 10-column `Visitors`, and 7 project tabs `TS7..MVT6` holding 878 units; strictly NICK Cambodia branding — not PHC) ↔ **Google Calendar** (`[Tour - Pending]` live busy/free checks + recommendations) ↔ **`nickcambodia.com/vip-desk/`** (15s cold-start fetch timeout + `localStorage` cache + Vercel CSP/security headers).
  - Direct unit lookup (`5X1`) + 1-tap admin status updates (`Set Available`, `Set Reserved`, `Set Sold`) with Telegram toast feedback verified live.
  - Visitor demography (`Menu Lang`, Telegram `App Lang`) and traffic source attribution (`?start=youtube`, `?start=website`, etc.) verified live with `/stats` founder summary.
- **Explicitly Parked Decisions (Nick, Dec 1, 2026):**
  - **Video call Meet link automation:** Kept `CalendarApp` fallback (manual Meet/Zoom link takes ~1 minute when Nick confirms with the client).
  - **Gmail `hello@nickcambodia.com` Send-Mail-As (Resend SMTP):** Confirmed free ($0 within Resend 3,000/mo free tier) and safe (`Sending access` scoped to `nickcambodia.com`); parked until incoming email replies grow (steps saved in `NICK_Website/00_README_START_HERE.md`).
  - **Team Group alerts (`TEAM_GROUP_CHAT_ID`) & `/projects` 1-tap unit buttons:** Parked until current live lead flow builds steady volume.
