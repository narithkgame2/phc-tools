// ═══════════════════════════════════════════════════════════════
// Helper: Link or Unlink Telegram Webhook for @Nick_REAKH_Bot
// Usage:
//   node set-webhook.cjs <WEB_APP_URL>   (Links Telegram to Cloud)
//   node set-webhook.cjs delete           (Reverts to local MacBook)
//   node set-webhook.cjs status           (Checks current webhook status)
// ═══════════════════════════════════════════════════════════════

const dns = require('dns');
if (typeof dns.setDefaultResultOrder === 'function') {
  dns.setDefaultResultOrder('ipv4first');
}

require('../../load-secrets.js');
const token = process.env.TELEGRAM_BOT_TOKEN;

if (!token) {
  console.error('❌ Error: TELEGRAM_BOT_TOKEN not found in ~/.phc-secrets/nick-reakh-bot.env');
  process.exit(1);
}

const arg = process.argv[2];

async function main() {
  if (!arg || arg === 'status') {
    const res = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
    const data = await res.json();
    console.log('\n📡 Current Telegram Webhook Status:');
    console.log(JSON.stringify(data.result, null, 2));
    return;
  }

  if (arg === 'delete' || arg === 'remove') {
    const res = await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`);
    const data = await res.json();
    console.log('\n🔄 Webhook Deleted! Bot will now receive updates via local polling:');
    console.log(data);
    return;
  }

  if (arg.startsWith('https://script.google.com/')) {
    const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook?url=${encodeURIComponent(arg)}&drop_pending_updates=true`);
    const data = await res.json();
    console.log('\n🚀 Webhook Successfully Set to Google Apps Script!');
    console.log(data);
    console.log('\nYour bot now runs 24/7 on Google Cloud with sub-300ms response time.');
    return;
  }

  console.log('Usage:');
  console.log('  node set-webhook.cjs https://script.google.com/macros/s/.../exec');
  console.log('  node set-webhook.cjs delete');
  console.log('  node set-webhook.cjs status');
}

main().catch(err => console.error('Error:', err.message));
