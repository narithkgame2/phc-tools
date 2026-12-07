// Caches the unit layout photos, project pictures, price sheets and the Christmas promo as Telegram file_ids for the
// @Nick_REAKH_Bot cloud script. File_ids belong to one bot, so this uses the REAKH token.
// Each photo is sent silently to Nick's chat, its file_id is kept, and the message is deleted at once.
// Run: node upload-layout-photos.cjs          (only photos not cached yet)
//      node upload-layout-photos.cjs --force  (all photos again)
// Then: node build-cloud-script.cjs
// The token is read by load-secrets.js and is never printed.

require('../../load-secrets.js');
const fs = require('fs');
const path = require('path');
const map = require('./cloud-layout-map.cjs');

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const NICK_CHAT_ID = '353195979';
const ASSETS = path.join(__dirname, '..', '..', '..', 'assets', 'projects');
const OUT = path.join(__dirname, 'layout-file-ids.json');
const force = process.argv.includes('--force');

async function tg(method, form) {
  const res = await fetch('https://api.telegram.org/bot' + TOKEN + '/' + method, { method: 'POST', body: form });
  const json = await res.json();
  if (!json.ok) throw new Error(method + ' failed: ' + (json.description || res.status));
  return json.result;
}

(async () => {
  if (!TOKEN) { console.error('Bot token not found (load-secrets.js). Nothing sent.'); process.exit(1); }
  const ids = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
  // Every picture the cloud script may send: unit layouts plus the project pictures and price sheets of the
  // shared project screens (telegram-bot-public/engines/project-core.js), so REAKH shows what the public bot shows
  const core = require('../../../telegram-bot-public/engines/project-core.js');
  const coreSrc = fs.readFileSync(path.join(__dirname, '..', '..', '..', 'telegram-bot-public', 'engines', 'project-core.js'), 'utf8');
  const coreRels = (coreSrc.match(/existingAsset\('[^']+'\)/g) || []).map((m) => m.slice(15, -2));
  const flat = (o) => Object.keys(o).reduce((a, k) => a.concat(o[k]), []);
  const wanted = map.cloudAllLayoutAssets().concat(flat(core.HERO_FILES), flat(core.PRICE_LIST_FILES), coreRels)
    .filter((x, i, a) => a.indexOf(x) === i);
  let sent = 0;
  for (const rel of wanted) {
    if (ids[rel] && !force) continue;
    const full = path.join(ASSETS, rel);
    if (!fs.existsSync(full)) { console.log('  skip (not on disk): ' + rel); continue; }
    const form = new FormData();
    form.append('chat_id', NICK_CHAT_ID);
    form.append('disable_notification', 'true');
    form.append('photo', new Blob([fs.readFileSync(full)]), path.basename(full));
    const msg = await tg('sendPhoto', form);
    const sizes = msg.photo || [];
    ids[rel] = sizes[sizes.length - 1].file_id;
    const del = new FormData();
    del.append('chat_id', NICK_CHAT_ID);
    del.append('message_id', String(msg.message_id));
    try { await tg('deleteMessage', del); } catch (e) { console.log('  could not delete the upload message for ' + rel); }
    sent++;
    console.log('  cached: ' + rel);
  }
  Object.keys(ids).forEach((k) => { if (!wanted.includes(k)) delete ids[k]; });
  fs.writeFileSync(OUT, JSON.stringify(ids, null, 2) + '\n');
  console.log('Done: ' + sent + ' uploaded, ' + Object.keys(ids).length + ' cached in layout-file-ids.json');
})().catch((e) => { console.error(String(e.message || e).replace(TOKEN || '\u0000', '***')); process.exit(1); });
