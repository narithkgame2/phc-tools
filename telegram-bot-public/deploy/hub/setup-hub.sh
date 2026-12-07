#!/bin/bash
# Connects @Nick_Cambodia_Bot to the NICK Hub (the @Nick_REAKH_Bot cloud web app): Calendar tours, visitor tracking,
# Sheet admin buttons and the inventory sync.
#   bash deploy/hub/setup-hub.sh          set the Hub address (asks before changing anything), then check it
#   bash deploy/hub/setup-hub.sh check    only check (prints plain yes or no lines, never a secret)
# Found 7 Dec 2026: NICK_HUB_URL and NICK_INVENTORY_URL were still the placeholder YOUR_NICK_REAKH_BOT_WEB_APP_URL.
# The address below is the web app the VIP desk already reads (not a secret: it is in the public VIP desk page).
FILE="$HOME/.phc-secrets/nick-cambodia-bot.env"
HUB_URL="https://script.google.com/macros/s/AKfycbwgO7uw6eglEtEt8_EBfT_2krfwVd7fhyPtnE68ttZBzeU1SbhQKQTKYuxaGt72nibu/exec"

check() {
  cd "$(dirname "$0")/../.." || exit 1
  node -e '
    require("./load-secrets.js");
    const url = process.env.NICK_HUB_URL || "", key = process.env.NICK_HUB_KEY || "", inv = process.env.NICK_INVENTORY_URL || "";
    const yn = (b) => (b ? "yes" : "NO");
    console.log("Hub address filled in: " + yn(/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(url)));
    console.log("Inventory address filled in: " + yn(/^https:\/\//.test(inv)));
    console.log("Hub key saved on this Mac: " + yn(key));
    if (!/^https:/.test(url) || !key) process.exit(1);
    fetch(url, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ hubKey: key, hubAction: "projects_summary" }), redirect: "follow" })
      .then((r) => r.text()).then((t) => {
        let j = null; try { j = JSON.parse(t); } catch (e) {}
        if (!j) { console.log("Hub answered: NO (not a normal answer; check the web app is deployed with access Anyone)"); process.exit(1); }
        if (j.error === "unauthorized") { console.log("Hub accepts this Mac'"'"'s key: NO. In the @Nick_REAKH_Bot Apps Script, Script properties, HUB_API_KEY must match NICK_HUB_KEY. Tell Claude."); process.exit(1); }
        console.log("Hub accepts this Mac'"'"'s key: " + yn(j.ok));
        console.log(j.ok ? "All good. Restart the bot: bash deploy/mac/install-mac-service.sh" : "Something above says NO.");
        process.exit(j.ok ? 0 : 1);
      }).catch((e) => { console.log("Hub reachable: NO (" + e.message + ")"); process.exit(1); });
  ' 2>&1 | grep -v "dotenv"
}

if [ "$1" = "check" ]; then check; exit $?; fi

[ -f "$FILE" ] || { echo "The private settings file is missing: $FILE. Tell Claude."; exit 1; }
echo "This puts the NICK Hub address into the bot's private settings file (the address only; keys are not touched)."
read -r -p "Press Enter to continue, or Control+C to stop. " _
grep -vE '^(NICK_HUB_URL|NICK_INVENTORY_URL)=' "$FILE" > "$FILE.tmp" && mv "$FILE.tmp" "$FILE" && chmod 600 "$FILE"
printf 'NICK_HUB_URL=%s\nNICK_INVENTORY_URL=%s\n' "$HUB_URL" "$HUB_URL" >> "$FILE"
echo "Saved."
echo
check
