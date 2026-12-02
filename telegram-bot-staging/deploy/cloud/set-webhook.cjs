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
const nickChatId = process.env.NICK_TELEGRAM_ID || '353195979';

if (!token) {
  console.error('❌ Error: TELEGRAM_BOT_TOKEN not found in ~/.phc-secrets/nick-reakh-bot.env');
  process.exit(1);
}

const arg = process.argv[2];
const forceNotify = process.argv.includes('--notify');

async function notifyNickModeChange(mode, extraNote) {
  const isCloud = mode === 'cloud';
  const title = isCloud
    ? '☁️ @Nick_REAKH_Bot · Cloud Online is now in charge'
    : '💻 @Nick_REAKH_Bot · Offline Local Mac is now in charge';
  const engineLine = isCloud
    ? '☁️ Cloud (Online 24/7 Apps Script)'
    : '💻 Local Mac (Offline / Lab Polling)';
  const quote = isCloud
    ? 'The 24/7 Google Cloud engine is answering clients with live Sheet and Calendar sync.'
    : 'Cloud webhook is paused while local Mac testing is running.';
  const text = [
    `<b>${title}</b>`,
    '',
    `▫️ <b>Active engine:</b> ${engineLine}`,
    '▫️ <b>Check interval:</b> Every 15 minutes (2 checks to confirm)',
    '▫️ <b>Notification limit:</b> Max 1 alert per 60 minutes (quiet 22:00 to 07:00 ICT)',
    extraNote ? `▫️ <b>Note:</b> ${extraNote}` : null,
    '',
    `<blockquote>${quote}</blockquote>\n`,
    'Send /botmode anytime for an instant check.'
  ].filter(Boolean).join('\n');

  await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: nickChatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true
    })
  });
}

async function main() {
  const infoRes = await fetch(`https://api.telegram.org/bot${token}/getWebhookInfo`);
  const infoData = await infoRes.json();
  const prevUrl = (infoData && infoData.result && infoData.result.url) || '';

  if (!arg || arg === 'status') {
    console.log('\n📡 Current Telegram Webhook Status:');
    console.log(JSON.stringify(infoData.result, null, 2));
    return;
  }

  if (arg === 'delete' || arg === 'remove') {
    const res = await fetch(`https://api.telegram.org/bot${token}/deleteWebhook`);
    const data = await res.json();
    console.log('\n🔄 Webhook Deleted! Bot will now receive updates via local polling:');
    console.log(data);
    if (data && data.ok && (prevUrl || forceNotify)) {
      await notifyNickModeChange('local', 'Switched via set-webhook.cjs delete');
    }
    return;
  }

  if (arg.startsWith('https://script.google.com/')) {
    const res = await fetch(`https://api.telegram.org/bot${token}/setWebhook?url=${encodeURIComponent(arg)}&drop_pending_updates=true`);
    const data = await res.json();
    console.log('\n🚀 Webhook Successfully Set to Google Apps Script!');
    console.log(data);
    console.log('\nYour bot now runs 24/7 on Google Cloud with sub-300ms response time.');
    if (data && data.ok && (prevUrl !== arg || forceNotify)) {
      await notifyNickModeChange('cloud', 'Switched via set-webhook.cjs');
    }
    return;
  }

  console.log('Usage:');
  console.log('  node set-webhook.cjs https://script.google.com/macros/s/.../exec');
  console.log('  node set-webhook.cjs delete');
  console.log('  node set-webhook.cjs status');
}

main().catch(err => console.error('Error:', err.message));
