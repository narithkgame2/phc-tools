# @Nick_REAKH_Bot Cloud Setup (Google Apps Script)

This runs `@Nick_REAKH_Bot` 24/7 on Google's cloud infrastructure with sub-300ms instant tap response.
It requires **zero local MacBook uptime** (runs with lid closed, offline, or traveling).

---

## 3-Minute Setup Instructions for Nick

### Step 1: Open Google Apps Script
1. Go to [script.google.com](https://script.google.com/) and sign in with your Google account.
2. Click **+ New project** (top left).
3. Name the project: `@Nick_REAKH_Bot Cloud`.

### Step 2: Paste the Code
1. Delete the existing empty `function myFunction() {}` in `Code.gs`.
2. Open `phc-tools/telegram-bot-staging/deploy/cloud/NickReakhBot_Cloud.gs`.
3. Copy all contents and paste into the editor.
4. Click the **💾 Save** icon (or press `Cmd + S`).

### Step 3: Add Bot Token to Script Properties
1. In the left sidebar, click the **⚙️ Project Settings** (gear icon).
2. Scroll down to **Script Properties** and click **Add script property**.
3. Set Property: `TELEGRAM_BOT_TOKEN`
4. Set Value: Paste your `@Nick_REAKH_Bot` token (found in `~/.phc-secrets/nick-reakh-bot.env`).
5. Click **Save script properties**.

### Step 4: Deploy as Web App
1. Click the blue **Deploy** button (top right) > **New deployment**.
2. Click the gear icon next to "Select type" and select **Web app**.
3. Fill in:
   - **Description:** `@Nick_REAKH_Bot Cloud v1`
   - **Execute as:** `Me (your email)`
   - **Who has access:** `Anyone` *(Important: required for Telegram to deliver updates)*
4. Click **Deploy**.
5. Copy the generated **Web app URL** (looks like `https://script.google.com/macros/s/.../exec`).

### Step 5: Connect Telegram to Your Cloud App
Open Terminal and run this one-line command (replace with your copied URL):

```bash
node phc-tools/telegram-bot-staging/deploy/cloud/set-webhook.cjs "YOUR_COPIED_WEB_APP_URL"
```

Once linked, `@Nick_REAKH_Bot` answers all taps in under 300ms, completely independent of your MacBook!
