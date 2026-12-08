// @Nick_REAKH_Bot must show exactly what @Nick_Cambodia_Bot shows (Nick, 7 Dec 2026).
// Runs the built Apps Script (deploy/cloud/NickReakhBot_Cloud.gs) in a Node sandbox with fake Google services, and the
// public bot (telegram-bot-public/bot.js) with its NICK Hub answered by that same Apps Script, both reading the same
// Sheet rows. Every project screen is tapped on both bots and compared: text, pictures, buttons, PDF file names, the
// PDF quotation itself, and the visitor log. Also: no emoji on any button, every button id fits Telegram's 64 bytes,
// older buttons still in chats open the same screens, a typed unit code, and Nick's status buttons.
// Dates: 7 Dec 2026 and 31 Dec 2026 23:59 (Christmas running) and 1 Jan 2027 00:00 (Christmas over), Phnom Penh time.
// Run: node tests/reakh-parity.test.js   (after node deploy/cloud/build-cloud-script.cjs)

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.join(__dirname, '..', '..');
const GS_PATH = path.join(__dirname, '..', 'deploy', 'cloud', 'NickReakhBot_Cloud.gs');
const GS = fs.readFileSync(GS_PATH, 'utf8');
const FILE_IDS = require('../deploy/cloud/layout-file-ids.json');
const ASSETS = path.join(ROOT, 'assets', 'projects');
const { createBot } = require(path.join(ROOT, 'telegram-bot-public', 'bot.js'));
const { createProjectEngine } = require(path.join(ROOT, 'telegram-bot-public', 'engines', 'projects.js'));
const flow = require(path.join(ROOT, 'telegram-bot-public', 'config', 'flow.json'));

const NICK = '353195979';
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
const ICT = (s) => Date.parse(s + '+07:00');

let passed = 0, total = 0;
function t(name, fn) {
  total++;
  try { fn(); passed++; console.log(`  ✅ Test ${total}: ${name}`); }
  catch (e) { console.log(`  ❌ Test ${total}: ${name}\n     ${String(e.message).split('\n').join('\n     ')}`); }
}

// ── The Sheet tabs, built the way build-project-sheet-setup.cjs builds them from the project files ──
const TABS = {
  ts7: ['TS7 - Time Square 7', 'time-square-7'], ts8: ['TS8 - Time Square 8', 'time-square-8'], ts9: ['TS9 - Time Square 9', 'time-square-9'],
  ts10: ['TS10 - Time Square 10', 'time-square-10'], ts11: ['TS11 - Time Square 11', 'time-square-11'],
  mvt2: ['MVT2 - Mekong View 2', 'mekong-view-2'], mvt6: ['MVT6 - Mekong View 6', 'mekong-view-6'],
};
function normalizeStatus(raw) {
  const s = String(raw || 'available').trim().toLowerCase();
  if (s.includes('sold')) return 'Sold';
  if (s.includes('reserv') || s.includes('hold')) return 'Reserved';
  return 'Available';
}
function sheetRows(slug) {
  const raw = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'projects', TABS[slug][1] + '.json'), 'utf8'));
  const rows = [];
  for (const ut of raw.unitTypes || []) {
    for (const u of ut.availableUnits || ut.units || []) {
      const discountPct = Number(u.discountPercent || 0);
      const gross = Number(u.grossAreaSqm || 0);
      const netPrice = Number(u.netPrice || 0);
      rows.push([
        String(u.unitCode || ''), String(u.floorLabel || (u.floor ? u.floor + 'F' : '')), u.bedrooms != null ? Number(u.bedrooms) : '',
        gross || '', Number(u.netAreaSqm || '') || '', Number(u.listPrice || 0), discountPct > 1 ? discountPct / 100 : discountPct,
        Number(u.cashRebateUsd || 0), netPrice, Number(u.pricePerSqmNet || (gross > 0 ? Math.round(netPrice / gross) : 0)),
        normalizeStatus(u.status), String(u.lastConfirmedWithDeveloper || ''), String(u.planNote || u.orientation || ''),
      ]);
    }
  }
  return rows;
}
const BASE_ROWS = {};
Object.keys(TABS).forEach((s) => { BASE_ROWS[s] = sheetRows(s); });

function fakeSpreadsheet() {
  const sheets = Object.keys(TABS).map((slug) => {
    const rows = BASE_ROWS[slug].map((r) => r.slice());
    return {
      getName: () => TABS[slug][0],
      getLastRow: () => rows.length + 1,
      getRange: (r, c, nr, nc) => ({
        getValues: () => rows.slice(r - 2, r - 2 + (nr || 1)).map((row) => row.slice(c - 1, c - 1 + (nc || 1))),
        setValue: (v) => { rows[r - 2][c - 1] = v; },
      }),
    };
  });
  return { getSheetByName: (n) => sheets.find((s) => s.getName() === n) || null, getSheets: () => sheets };
}

// ── The Apps Script in a sandbox ──
function loadGas(nowMs) {
  const out = [], logs = [], visits = [];
  const cacheMap = {};
  const props = { TELEGRAM_BOT_TOKEN: 'TEST_TOKEN', SPREADSHEET_ID: 'TEST_SHEET', HUB_API_KEY: 'TEST_HUB_KEY', PRINT_KEY: 'TEST_PRINT_KEY' };
  const prints = [];
  const ss = fakeSpreadsheet();
  const pad = (n) => String(n).padStart(2, '0');
  const sandbox = {
    console,
    Logger: { log: (m) => logs.push(String(m)) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = v; } }) },
    SpreadsheetApp: { openById: () => ss },
    CacheService: { getScriptCache: () => ({ get: (k) => (k in cacheMap ? cacheMap[k] : null), put: (k, v) => { cacheMap[k] = String(v); }, remove: (k) => { delete cacheMap[k]; } }) },
    UrlFetchApp: {
      fetch: (url, opts) => {
        // The print helper on nickcambodia.com: record what REAKH asked for and answer with a PDF
        if (String(url).indexOf('/api/print') !== -1) {
          const req = Object.assign({ key: opts.headers && opts.headers['x-print-key'] }, JSON.parse(opts.payload));
          prints.push(req);
          return { getResponseCode: () => 200, getHeaders: () => ({ 'Content-Type': 'application/pdf' }), getContentText: () => '',
            getBlob: () => ({ print: req, name: '', setContentType() { return this; }, setName(n) { this.name = n; return this; } }) };
        }
        const method = String(url).split('/').pop();
        const json = opts && opts.contentType === 'application/json';
        const body = json ? JSON.parse(opts.payload) : Object.assign({}, opts.payload);
        out.push({ method, body });
        return { getContentText: () => JSON.stringify({ ok: true, result: { message_id: out.length } }) };
      },
    },
    Utilities: {
      newBlob: (html) => ({ getAs: () => ({ html, name: '', setName(n) { this.name = n; return this; } }) }),
      formatDate: (d, tz, fmt) => {
        const x = new Date(d.getTime() + 7 * 3600 * 1000);
        const M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        if (fmt === 'MMM d, yyyy') return M[x.getUTCMonth()] + ' ' + x.getUTCDate() + ', ' + x.getUTCFullYear();
        return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate()) + ' ' + pad(x.getUTCHours()) + ':' + pad(x.getUTCMinutes());
      },
    },
  };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(GS, ctx, { filename: 'NickReakhBot_Cloud.gs' });
  sandbox.__NOW = nowMs;
  vm.runInContext('Date.now = function () { return __NOW; };', ctx);
  // The visitor log row: record the words instead of writing a Sheet row
  ctx.trackVisitorToSheet = (chatId, user, lang, label) => { visits.push(label); return true; };
  return { ctx, out, logs, visits, prints };
}

// ── The public bot, its NICK Hub answered by a second copy of the Apps Script (as live) ──
function loadPublic(nowMs) {
  const hubGas = loadGas(nowMs);
  const hubCall = (body) => JSON.parse(JSON.stringify(hubGas.ctx.handleHubAction_(Object.assign({ hubKey: 'TEST_HUB_KEY' }, body))));
  const visits = [];
  const hub = {
    getProjectsSummary: async () => hubCall({ hubAction: 'projects_summary' }),
    lookupUnit: async (code, slug) => hubCall({ hubAction: 'unit_lookup', code: String(code || ''), slug: slug ? String(slug) : '' }),
    setUnitStatus: async ({ chatId, slug, unitCode, status }) => hubCall({ hubAction: 'unit_status', chatId, slug, unitCode, status }),
    trackVisitor: async (v) => { visits.push(v.actionLabel); return { ok: true }; },
  };
  const pdfs = [];
  const projects = createProjectEngine({
    now: () => nowMs,
    generatePdf: async ({ rendered, outPath, fileName }) => { pdfs.push(rendered.html); return { path: outPath, fileName, project: rendered.project, unit: rendered.unit, calc: rendered.calc }; },
  });
  const out = [], db = {};
  const api = async (m, b) => { out.push({ method: m, body: b }); return { ok: true, result: { message_id: out.length } }; };
  const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
  const bot = createBot({ api, store, flow, nickId: NICK, projects, hub, now: () => nowMs });
  return { bot, out, visits, pdfs, projects };
}

const REAL_NOW = Date.now;
function rig(nowIso, lang, who) {
  const nowMs = ICT(nowIso);
  // Both bots read the same clock: the Apps Script sandbox and this process (payment schedule dates start today)
  Date.now = () => nowMs;
  const from = who === 'nick' ? { id: Number(NICK), first_name: 'Nick' } : { id: 9401, first_name: 'Ken', last_name: 'Sato', language_code: lang === 'jp' ? 'ja' : 'en' };
  const pub = loadPublic(nowMs);
  const gas = loadGas(nowMs);
  gas.ctx.setUserLang(String(from.id), lang === 'jp' ? 'JP' : 'EN');
  let n = 100;
  const ready = pub.bot.handleUpdate({ update_id: ++n, callback_query: { id: 'c0', from, data: 'l:' + lang, message: { message_id: 2, chat: { id: from.id, type: 'private' } } } });
  async function tapBoth(data, opts = {}) {
    await ready;
    const msg = Object.assign({ message_id: 2, chat: { id: from.id, type: 'private' } }, opts.photo ? { photo: [{ file_id: 'x' }] } : {});
    pub.out.length = 0; pub.visits.length = 0;
    await pub.bot.handleUpdate({ update_id: ++n, callback_query: { id: 'cb' + n, from, data, message: msg } });
    const pubOut = pub.out.slice(), pubVisits = pub.visits.slice();
    const g = tapGas(opts.gasData || data, opts);
    return { pubOut, gasOut: g.out, pubVisits, gasVisits: g.visits, cbId: 'cb' + n };
  }
  function tapGas(data, opts = {}) {
    const msg = Object.assign({ message_id: 2, chat: { id: from.id, type: 'private' } }, opts.photo ? { photo: [{ file_id: 'x' }] } : {});
    gas.out.length = 0; gas.visits.length = 0;
    gas.ctx.handleUpdate({ callback_query: { id: 'cb' + n, from, data, message: msg } });
    return { out: gas.out.slice(), visits: gas.visits.slice() };
  }
  async function typeBoth(text) {
    await ready;
    pub.out.length = 0; gas.out.length = 0;
    await pub.bot.handleUpdate({ update_id: ++n, message: { message_id: 50 + n, from, chat: { id: from.id, type: 'private' }, text } });
    gas.ctx.handleUpdate({ message: { message_id: 50 + n, from, chat: { id: from.id, type: 'private' }, text } });
    return { pubOut: pub.out.slice(), gasOut: gas.out.slice() };
  }
  return { tapBoth, tapGas, typeBoth, pub, gas, from };
}

// ── Making the two bots' calls comparable ──
function photoOf(v) {
  const s = String(v || '');
  if (!s.startsWith('local://')) return s;
  const rel = path.relative(ASSETS, s.slice(8)).split(path.sep).join('/');
  return FILE_IDS[rel] || 'NO_FILE_ID:' + rel;
}
function norm(call) {
  const b = call.body || {};
  const o = { method: call.method };
  ['text', 'caption', 'parse_mode', 'show_alert', 'disable_web_page_preview'].forEach((k) => { if (b[k] !== undefined) o[k] = b[k]; });
  if (b.chat_id !== undefined) o.chat_id = String(b.chat_id);
  if (b.message_id !== undefined) o.message_id = String(b.message_id);
  if (b.callback_query_id !== undefined) o.callback_query_id = String(b.callback_query_id);
  if (b.reply_markup !== undefined) o.reply_markup = typeof b.reply_markup === 'string' ? JSON.parse(b.reply_markup) : b.reply_markup;
  if (b.photo !== undefined) o.photo = photoOf(b.photo);
  if (b.media !== undefined) o.media = b.media.map((m) => ({ type: m.type, media: photoOf(m.media) }));
  if (b.document !== undefined) o.document = typeof b.document === 'string' ? path.basename(b.document.slice(8)) : b.document.name;
  return o;
}
function sameCalls(label, a, b) {
  // REAKH shows "sending a file" while the print helper works; the public bot makes its PDF on the Mac
  const noAction = (c) => c.method !== 'sendChatAction';
  // The PDF file itself differs until the public bot also uses the print helper (REAKH first); its name is checked below
  const noFile = (o) => (o.document !== undefined ? Object.assign(o, { document: 'PDF' }) : o);
  const A = a.filter(noAction).map(norm).map(noFile), B = b.filter(noAction).map(norm).map(noFile);
  const sa = JSON.stringify(A), sb = JSON.stringify(B);
  if (sa !== sb) {
    let i = 0;
    while (i < Math.max(A.length, B.length) && JSON.stringify(A[i]) === JSON.stringify(B[i])) i++;
    throw new Error(label + ': call ' + (i + 1) + ' differs\n  public: ' + JSON.stringify(A[i]).slice(0, 1500) + '\n  REAKH:  ' + JSON.stringify(B[i]).slice(0, 1500));
  }
}
function buttonsOf(calls) {
  const btns = [];
  calls.forEach((c) => {
    let rm = c.body && c.body.reply_markup;
    if (typeof rm === 'string') rm = JSON.parse(rm);
    ((rm && rm.inline_keyboard) || []).forEach((row) => row.forEach((x) => btns.push(x)));
  });
  return btns;
}
function checkButtons(label, calls) {
  buttonsOf(calls).forEach((x) => {
    assert.ok(!EMOJI.test(x.text), label + ': emoji on a button: ' + x.text);
    if (x.callback_data) assert.ok(Buffer.byteLength(x.callback_data) <= 64, label + ': button id over 64 bytes: ' + x.callback_data);
  });
}

const SLUGS = Object.keys(TABS);
const ALL_UNITS = [];
SLUGS.forEach((s) => BASE_ROWS[s].forEach((r) => ALL_UNITS.push([s, r[0]])));

// Used as a library by the side by side preview (rig, norm): only run the checks when started directly
if (require.main !== module) module.exports = { rig, norm, buttonsOf, photoOf, ICT };
else (async () => {
  const counts = { screens: 0 };
  async function compare(r, label, data, opts) {
    const res = await r.tapBoth(data, opts);
    sameCalls(label + ' ' + data, res.pubOut, res.gasOut);
    checkButtons(label + ' ' + data, res.gasOut);
    if (res.pubVisits.length) assert.deepStrictEqual(res.gasVisits, res.pubVisits, label + ' ' + data + ': visitor log words differ');
    counts.screens++;
    return res;
  }

  for (const when of ['2026-12-07T10:00:00', '2026-12-31T23:59:00', '2027-01-01T00:00:00']) {
    for (const lang of ['en', 'jp']) {
      const r = rig(when, lang, 'client');
      let err = null;
      try {
        // projects list, each project page, its price sheets and its units list
        await compare(r, when + ' ' + lang, 'pj:menu');
        for (const slug of SLUGS) {
          await compare(r, when + ' ' + lang, 'pj:view:' + slug);
          await compare(r, when + ' ' + lang, 'pj:sheets:' + slug);
          await compare(r, when + ' ' + lang, 'pj:units:' + slug);
        }
        // every unit: the card; on 7 Dec in English every unit also gets the quotation and both schedules, otherwise every 7th
        const full = when.startsWith('2026-12-07') && lang === 'en';
        for (let i = 0; i < ALL_UNITS.length; i++) {
          const [slug, code] = ALL_UNITS[i];
          await compare(r, when + ' ' + lang, 'pj:pick:' + slug + ':' + code);
          if (full || i % 7 === 0) {
            const q = await compare(r, when + ' ' + lang, 'qtpdf:' + slug + ':' + code);
            // the PDF quotation itself: the VIP desk's own Buyer Quotation for this unit, from the print helper
            const want = (doc, spa) => ({ key: 'TEST_PRINT_KEY', project: slug, unit: code, doc, lang: lang === 'jp' ? 'ja' : 'en', client: 'Ken Sato', spa });
            const sent = (qq) => qq.gasOut.find((c) => c.method === 'sendDocument').body.document.print;
            const defSpa = /^ts/.test(slug) ? 20 : 10;
            assert.deepStrictEqual(sent(q), want('quotation', defSpa), when + ' ' + lang + ' ' + slug + ' ' + code + ': print request for the quotation');
            const s10 = await compare(r, when + ' ' + lang, 'qt:' + slug + ':' + code);
            assert.deepStrictEqual(sent(s10), want('schedule', defSpa), slug + ' ' + code + ': print request for the schedule');
            // file names Nick chose: "TS9 35X1 - Quotation.pdf", "TS9 35X1 - Payment Schedule (JP).pdf"
            const fname = (qq) => qq.gasOut.find((c) => c.method === 'sendDocument').body.document.name;
            const base = slug.toUpperCase() + ' ' + code.toUpperCase().replace(/[^A-Z0-9]/g, '') + ' - ';
            const jp = lang === 'jp' ? ' (JP)' : '';
            assert.strictEqual(fname(q), base + 'Quotation' + jp + '.pdf', slug + ' ' + code + ': quotation file name');
            assert.strictEqual(fname(s10), base + 'Payment Schedule' + jp + '.pdf', slug + ' ' + code + ': schedule file name');
            if (/^ts/.test(slug)) {
              const s10b = await compare(r, when + ' ' + lang, 'qt:' + slug + ':' + code + ':10');
              assert.deepStrictEqual(sent(s10b), want('schedule', 10), slug + ' ' + code + ': print request for the 10% schedule');
            }
          }
        }
      } catch (e) { err = e; }
      t('Every project screen matches the public bot: ' + when + ' Phnom Penh, ' + lang.toUpperCase(), () => { if (err) throw err; });
    }
  }

  // Nick's own view: the unit card with the status buttons, then a status change from the photo card
  {
    const r = rig('2026-12-07T10:00:00', 'en', 'nick');
    let err = null;
    try {
      await compare(r, 'nick', 'pj:pick:ts9:29X1');
      await compare(r, 'nick', 'pj:pick:ts11:38C1');
      await compare(r, 'nick', 'hu:ts9:29X1:Reserved', { photo: true });
      await compare(r, 'nick', 'pj:pick:ts9:29X1');
      await compare(r, 'nick', 'hu:ts9:29X1:Available', { photo: true });
    } catch (e) { err = e; }
    t('Nick: status buttons on the unit card and the status change match the public bot', () => { if (err) throw err; });
  }

  // A client cannot change a status
  {
    const r = rig('2026-12-07T10:00:00', 'en', 'client');
    let err = null;
    try { await compare(r, 'client', 'hu:ts9:29X1:Sold'); } catch (e) { err = e; }
    t('A client tapping a status button gets "Admin only", as on the public bot', () => { if (err) throw err; });
  }

  // A unit code typed in the chat
  {
    const r = rig('2026-12-07T10:00:00', 'en', 'client');
    let err = null;
    try {
      // "/29x1" is left out: the public bot answers any unknown /command first; REAKH shows the unit (as before)
      for (const text of ['29X1', '29x1', '#13S3', '38C1']) {
        const res = await r.typeBoth(text);
        sameCalls('typed ' + text, res.pubOut, res.gasOut);
        checkButtons('typed ' + text, res.gasOut);
      }
    } catch (e) { err = e; }
    t('A typed unit code (29X1, 29x1, #13S3, 38C1 in two projects) matches the public bot', () => { if (err) throw err; });
  }

  // Older buttons still in chats open the new screens
  {
    const r = rig('2026-12-07T10:00:00', 'jp', 'client');
    let err = null;
    try {
      const pairs = [
        ['menu_projects', 'pj:menu'], ['proj_dir_menu', 'pj:menu'], ['menu_ts9', 'pj:view:ts9'], ['ts8_menu_main', 'pj:view:ts8'],
        ['proj_view_ts11', 'pj:view:ts11'], ['proj_units_ts7', 'pj:units:ts7'], ['unit_pick_ts9_29X1', 'pj:pick:ts9:29X1'],
        ['quote_ts9_29X1', 'qt:ts9:29X1'], ['qspa_20_ts9_29X1', 'qt:ts9:29X1:20'],
      ];
      for (const [oldId, newId] of pairs) {
        const a = r.tapGas(newId), b = r.tapGas(oldId);
        sameCalls('old button ' + oldId, a.out, b.out);
      }
      const mm = r.tapGas('m:menu').out.map(norm), mm2 = r.tapGas('menu_main').out.map(norm);
      assert.deepStrictEqual(mm, mm2, 'Main menu button opens the REAKH main menu');
    } catch (e) { err = e; }
    t('Older REAKH buttons (menu_ts9, unit_pick_, quote_, qspa_ ...) open the same screens as the new ones', () => { if (err) throw err; });
  }

  // Spot checks of what Nick will see on 7 Dec and on 1 Jan
  {
    const plain = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
    let err = null;
    try {
      const r = rig('2026-12-07T10:00:00', 'en', 'client');
      let out = r.tapGas('pj:pick:ts9:29X1').out;
      assert.ok(out.some((c) => c.method === 'sendMediaGroup'), 'layout and Christmas picture as an album');
      let card = plain(out.find((c) => c.method === 'sendMessage').body.text);
      assert.ok(card.includes('Final Price: $73,928 Net') && card.includes('15% Off + $3,000 Bonus + $1,000 Christmas') && card.includes('Valid until 31 Dec 2026'), card);
      const kb = JSON.stringify(buttonsOf(out));
      assert.ok(kb.includes('Get VIP PDF Quotation') && !kb.includes('"Payment Schedule"'), 'unit card offers the quotation, not the schedule');
      out = r.tapGas('qtpdf:ts9:29X1').out;
      const doc = out.find((c) => c.method === 'sendDocument');
      assert.ok(plain(doc.body.caption).includes('Christmas price valid until: 31 Dec 2026') && JSON.parse(doc.body.reply_markup).inline_keyboard.some((row) => row[0].text === 'Payment Schedule'), 'quotation caption and its Payment Schedule button');
      assert.ok(doc.body.document.print.unit === '29X1' && doc.body.document.print.doc === 'quotation' && doc.body.document.name === 'TS9 29X1 - Quotation.pdf', 'the VIP desk quotation for 29X1');
      out = r.tapGas('pj:view:ts9').out;
      // Christmas: project picture + Christmas picture as one album, then the card (Nick, 8 Dec 2026)
      const pvAlbum = out.find((c) => c.method === 'sendMediaGroup');
      const pv = out.find((c) => c.method === 'sendMessage' && /TIME SQUARE 9/.test(c.body.text || ''));
      assert.ok(pvAlbum && pvAlbum.body.media.length === 2 && pv && !/Yields and prices|future income/.test(pv.body.text), 'project page: album with the Christmas picture, then the card, no disclaimer');
      const r2 = rig('2027-01-01T00:00:00', 'en', 'client');
      const pv2 = r2.tapGas('pj:view:ts9').out;
      assert.ok(!pv2.some((c) => c.method === 'sendMediaGroup') && pv2.some((c) => c.method === 'sendPhoto' && /TIME SQUARE 9/.test(c.body.caption || '') && !/Christmas/.test(c.body.caption)), 'from 1 Jan 2027 the project page is one picture again, no Christmas');
      card = plain(r2.tapGas('pj:pick:ts9:29X1').out.find((c) => /UNIT 29X1/.test(c.body.text || c.body.caption || '')).body.caption);
      assert.ok(card.includes('Final Price: $74,928 Net') && !/Christmas/.test(card), card);
    } catch (e) { err = e; }
    t('REAKH 29X1: $73,928 with the Christmas line until 31 Dec 2026, $74,928 without it from 1 Jan 2027', () => { if (err) throw err; });
  }

  console.log('\n  ' + counts.screens + ' screens compared, public bot vs REAKH');
  console.log(`\nRESULTS: ${passed} / ${total} TESTS PASSED (${Math.round((passed / total) * 100)}%)`);
  if (passed !== total) process.exit(1);
})();
