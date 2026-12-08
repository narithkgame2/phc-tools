// Tests the Dec 2, 2026 upgrades ported from @Nick_REAKH_Bot into @Nick_Cambodia_Bot:
// 1. Live Google Sheet inventory status sync (?action=inventory Sold/Reserved filtering)
// 2. Visitors demography + /start source attribution + Nick-only /stats
// 3. Live Google Calendar /tour busy-slot filtering, conflict prevention, and [Tour - Pending] hold
// 4. NickBot_Backup.gs 60-minute notification cooldown and 22:00-07:00 ICT quiet hours
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createBot } = require('../bot.js');
const { createNickHub, applyInventoryStatus } = require('../engines/nick-hub.js');
const flow = require('../config/flow.json');

let passed = 0, total = 0;
async function t(name, fn) {
  total++;
  try { await fn(); passed++; console.log(`  ✅ Test ${total}: ${name}`); }
  catch (e) { console.log(`  ❌ Test ${total}: ${name}\n     ${e.message}`); }
}

(async () => {
  await t('nick-hub stays off gracefully when URL or key are omitted', async () => {
    const h = createNickHub({});
    assert.strictEqual(h.enabled, false);
    assert.strictEqual(h.hasInventorySync, false);
    assert.strictEqual(await h.trackVisitor({ chatId: 1 }), null);
    assert.strictEqual(await h.getTourAvailability(), null);
    assert.strictEqual(await h.getStats(), null);
  });

  await t('applyInventoryStatus hides Sold and Reserved units from ?action=inventory feed', async () => {
    const raw = [
      { id: 'TS9-5X1', name: 'Time Square 9', type: 'buy', price: 78000 },
      { id: 'TS9-6A2', name: 'Time Square 9', type: 'buy', price: 82000 },
      { id: 'TS7-38C1', name: 'Time Square 7', type: 'buy', price: 88000 },
      { id: 'RES-101', name: 'BKK1 Resale', type: 'buy', price: 95000 },
    ];
    const invJson = {
      ok: true,
      projects: {
        ts9: { '5X1': 'Sold', '6A2': 'Available' },
        ts7: { '38C1': 'Reserved' },
      },
    };
    const filtered = applyInventoryStatus(raw, invJson);
    assert.deepStrictEqual(filtered.map((x) => x.id), ['TS9-6A2', 'RES-101']);

    const hub = createNickHub({
      inventoryUrl: 'https://example.test/exec',
      fetchImpl: async () => ({ ok: true, json: async () => invJson }),
    });
    const out = await hub.filterListings(raw);
    assert.deepStrictEqual(out.map((x) => x.id), ['TS9-6A2', 'RES-101']);
  });

  await t('tracks appLang + /start source + Visitors hub call and restricts /stats to Nick', async () => {
    const sent = [];
    const db = {};
    const hubCalls = [];
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = {
      get: (k) => db[String(k)],
      set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); },
      delete: (k) => { delete db[String(k)]; },
      all: () => Object.values(db),
    };
    const hub = {
      trackVisitor: async (p) => { hubCalls.push(p); return { ok: true }; },
      getStats: async () => ({ ok: true, totalVis: 12, active7d: 5, totalLeads: 3, waitingNew: 1 }),
    };
    const bot = createBot({ api, store, flow, nickId: '353195979', hub, now: () => Date.UTC(2026, 11, 2, 3, 0, 0) });

    // Client arrives from YouTube deep link
    await bot.handleUpdate({
      update_id: 1,
      message: { message_id: 1, chat: { id: 5001, type: 'private' }, from: { id: 5001, first_name: 'Ken', language_code: 'ja' }, text: '/start youtube' },
    });
    assert.strictEqual(db['5001'].appLang, 'ja');
    assert.strictEqual(db['5001'].int.source, 'youtube');
    assert.ok(hubCalls.some((c) => c.chatId === 5001 && c.startSource === 'youtube'));

    // Non-admin stranger cannot run /stats
    sent.length = 0;
    await bot.handleUpdate({
      update_id: 2,
      message: { message_id: 2, chat: { id: 5001, type: 'private' }, from: { id: 5001, first_name: 'Ken', language_code: 'ja' }, text: '/stats' },
    });
    assert.ok(!sent.some((s) => /VISITORS/.test(s.body.text || '')), 'non-admin must be refused');

    // Nick gets full stats card
    sent.length = 0;
    await bot.handleUpdate({
      update_id: 3,
      message: { message_id: 3, chat: { id: 353195979, type: 'private' }, from: { id: 353195979, first_name: 'Nick' }, text: '/stats' },
    });
    const statsMsg = sent.find((s) => /VISITORS/.test(s.body.text || ''));
    assert.ok(statsMsg, 'expected /stats reply for Nick');
    assert.ok(/youtube \(1\)/.test(statsMsg.body.text), 'expected youtube source count');
    assert.ok(/Master Sheet Visitors:.*12/.test(statsMsg.body.text), 'expected sheet stats');
  });

  await t('/tour filters busy Calendar slots, blocks double bookings with LINE fallback, and creates [Tour - Pending] hold', async () => {
    const sent = [];
    const db = {};
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = {
      get: (k) => db[String(k)],
      set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); },
      delete: (k) => { delete db[String(k)]; },
    };
    let modeConflict = true;
    const hub = {
      getTourAvailability: async () => ({
        ok: true,
        days: [{ offset: 0, openCodes: ['1400', '1700'], openLabels: ['14:00', '17:00'] }],
      }),
      bookTourHold: async () => modeConflict
        ? { ok: true, available: false, conflict: true, nextOpen: ['Tomorrow · 14:00', 'Tomorrow · 17:00'] }
        : { ok: true, available: true, created: true, conflict: false, date: '2026-12-03', slotLabel: '14:00' },
    };
    const bot = createBot({ api, store, flow, nickId: '353195979', hub, now: () => Date.UTC(2026, 11, 2, 3, 0, 0) });
    const from = { id: 7001, first_name: 'Hana', language_code: 'ja' };
    const tap = (data) => bot.handleUpdate({ update_id: 10, callback_query: { id: 'cb', from, data, message: { message_id: 9, chat: { id: 7001, type: 'private' } } } });

    await bot.handleUpdate({ update_id: 9, message: { message_id: 1, chat: { id: 7001, type: 'private' }, from, text: '/tour' } });
    await tap('g:tour:0'); // In person
    await tap('g:tourday:0'); // Today -> Morning 1000 is filtered out because openCodes is [1400, 1700]
    const timeScreen = sent[sent.length - 1];
    assert.ok(timeScreen.body.reply_markup.inline_keyboard.length < 5, 'busy morning slot should be removed');

    // Attempt Morning slot when conflict=true -> blocked cleanly with LINE CTA + nextOpen
    sent.length = 0;
    await tap('g:tourtime:1');
    const conflictMsg = sent.find((s) => /すでに予約が入っています/.test(s.body.text || ''));
    assert.ok(conflictMsg, 'expected Japanese conflict message');
    assert.ok(/Tomorrow · 14:00/.test(conflictMsg.body.text), 'expected next open suggestions');
    assert.ok(conflictMsg.body.reply_markup.inline_keyboard.some((row) => row[0].url === 'https://line.me/ti/p/@615ueovq'));
    assert.ok(!sent.some((s) => s.body.chat_id === '353195979'), 'Nick should not get booked notice on conflict');

    // Retry when available -> creates [Tour - Pending] hold and tells Nick
    modeConflict = false;
    sent.length = 0;
    await tap('g:tourtime:1');
    const nickCard = sent.find((s) => s.body.chat_id === '353195979');
    assert.ok(nickCard && /\[Tour - Pending\]/.test(nickCard.body.text), 'expected [Tour - Pending] note on Nick card');
  });

  await t('NickBot_Backup enforces 60-min handover alert cooldown and quiet hours', () => {
    const src = fs.readFileSync(path.join(__dirname, '..', 'deploy', 'backup', 'NickBot_Backup.gs'), 'utf8');
    let nowMs = Date.UTC(2026, 11, 2, 3, 0, 0); // 10:00 ICT (daytime)
    const DateProxy = class extends Date {
      constructor(...a) { super(...(a.length ? a : [nowMs])); }
      static now() { return nowMs; }
    };
    const P = { BACKUP_KEY: 'k', TELEGRAM_BOT_TOKEN: '123:abc' };
    const sent = [];
    const sandbox = {
      Date: DateProxy,
      console: { log: () => {}, error: () => {} },
      PropertiesService: {
        getScriptProperties: () => ({
          getProperty: (k) => P[k] || null,
          getProperties: () => Object.assign({}, P),
          setProperties: (o) => Object.assign(P, o),
          deleteProperty: (k) => { delete P[k]; },
        }),
      },
      LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
      CacheService: { getScriptCache: () => ({ get: () => null, put: () => {} }) },
      ScriptApp: { getProjectTriggers: () => [] },
      HtmlService: { createHtmlOutput: (s) => ({ s }) },
      ContentService: { MimeType: { JSON: 'application/json' }, createTextOutput: (s) => ({ setMimeType: () => s, content: s }) },
      UrlFetchApp: {
        fetch: (u, o) => {
          const m = u.match(/\/([^/?]+)$/);
          const method = m ? m[1] : '';
          const body = o && o.payload ? JSON.parse(o.payload) : {};
          if (method === 'sendMessage') sent.push(body);
          if (method === 'getWebhookInfo') return { getContentText: () => JSON.stringify({ ok: true, result: { url: P.hook === '1' ? 'https://script.google.com/exec' : '' } }) };
          return { getContentText: () => JSON.stringify({ ok: true }) };
        },
      },
    };
    vm.runInNewContext(src, sandbox);

    const cfg = { nickId: '353195979', quietHours: true, msg: {}, flow: { steps: [] }, cmds: {}, guide: {} };
    sandbox.doPost({ parameter: { a: 'sync', k: 'k' }, postData: { contents: JSON.stringify({ t: nowMs, url: 'https://script.google.com/macros/s/x/exec', hash: 'h1', lhash: 'l1', cfg, live: { langs: {} }, ack: 0 }) } });

    // 1. First flap (10:00 ICT): alerts once silent, then once back -> total 2 msgs
    nowMs += 5 * 60000; P.beat = String(nowMs - 4 * 60000);
    sandbox.watchdog();
    assert.strictEqual(sent.length, 1);
    nowMs += 5 * 60000;
    sandbox.doPost({ parameter: { a: 'sync', k: 'k' }, postData: { contents: JSON.stringify({ t: nowMs, url: 'https://script.google.com/macros/s/x/exec', hash: 'h1', lhash: 'l1', ack: 0 }) } });
    assert.strictEqual(sent.length, 2);

    // 2. Second flap 10 min later (within 60-min cooldown) -> failover switches hook, ZERO notification spam!
    nowMs += 10 * 60000; P.beat = String(nowMs - 4 * 60000);
    sandbox.watchdog();
    assert.strictEqual(P.hook, '1');
    assert.strictEqual(sent.length, 2, 'must suppress second silent alert inside 60 min cooldown');
    nowMs += 5 * 60000;
    sandbox.doPost({ parameter: { a: 'sync', k: 'k' }, postData: { contents: JSON.stringify({ t: nowMs, url: 'https://script.google.com/macros/s/x/exec', hash: 'h1', lhash: 'l1', ack: 0 }) } });
    assert.strictEqual(P.hook, '0');
    assert.strictEqual(sent.length, 2, 'must suppress second Mac-is-back alert inside 60 min cooldown');

    // 3. Quiet hours (23:00 ICT = 16:00 UTC) after cooldown expires -> zero alert
    nowMs = Date.UTC(2026, 11, 2, 16, 0, 0);
    P.beat = String(nowMs - 4 * 60000);
    sandbox.watchdog();
    assert.strictEqual(P.hook, '1');
    assert.strictEqual(sent.length, 2, 'must stay silent during 22:00-07:00 ICT quiet hours');
  });

  await t('/guide strips PHC branding from custom PDF titles and adds Common questions button', async () => {
    const sent = [], db = {}, guides = { en: { fileId: 'file_en_26', title: 'Cambodia Condo Investment Guide 2026 | PHC' } };
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
    const guideStore = { get: (k) => guides[k], set: (k, v) => { guides[k] = v; } };
    const bot = createBot({ api, store, flow, nickId: '353195979', guideStore });
    await bot.handleUpdate({ update_id: 20, message: { message_id: 1, chat: { id: 8801, type: 'private' }, from: { id: 8801, first_name: 'Sam', language_code: 'en' }, text: '/guide' } });
    const doc = sent.find((s) => s.method === 'sendDocument');
    assert.ok(doc && !/PHC|Property Hub/i.test(doc.body.caption), 'legacy PHC branding must be scrubbed from caption');
    assert.ok(/Cambodia Condo Investment Guide 2026/.test(doc.body.caption));
    assert.ok(/▫️ <b>Prices:<\/b>/.test(doc.body.caption) && /<blockquote>/.test(doc.body.caption), 'new structured 4-bullet + quote caption required');
    assert.ok(doc.body.reply_markup.inline_keyboard.some((row) => row[0].callback_data === 'g:more:0'), 'Common questions button missing');
  });

  await t('/list 3-step owner intake wizard collects goal, project, layout and notifies Nick', async () => {
    const sent = [], db = {};
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
    const bot = createBot({ api, store, flow, nickId: '353195979' });
    const jp = { id: 9101, first_name: 'Satoshi', language_code: 'ja' };
    await bot.handleUpdate({ update_id: 40, message: { message_id: 1, chat: { id: 9101, type: 'private' }, from: jp, text: '/list' } });
    assert.ok(sent.some((s) => /物件の掲載/.test(s.body.text || '')));
    sent.length = 0;
    await bot.handleUpdate({ update_id: 41, callback_query: { id: 'c1', from: jp, data: 'ol:goal:sell', message: { message_id: 2, chat: { id: 9101, type: 'private' } } } });
    await bot.handleUpdate({ update_id: 42, callback_query: { id: 'c2', from: jp, data: 'ol:proj:TS:sell', message: { message_id: 2, chat: { id: 9101, type: 'private' } } } });
    await bot.handleUpdate({ update_id: 43, callback_query: { id: 'c3', from: jp, data: 'ol:bed:1BR:TS:sell', message: { message_id: 2, chat: { id: 9101, type: 'private' } } } });
    const conf = sent.find((s) => /物件掲載のお申し込みを受け付けました/.test(s.body.text || ''));
    assert.ok(conf && conf.body.reply_markup.inline_keyboard.some((r) => r[0].url === 'https://line.me/ti/p/@615ueovq'));
    assert.ok(sent.some((s) => s.body.chat_id === '353195979' && /New Owner Listing Intake/.test(s.body.text || '')));
  });

  await t('/explore, trimmed 6-item ☰ commands (MENU_V=4), hidden /nick/buy/rent/list/stop, and quotation schedule work cleanly', async () => {
    const { commandList, MENU_V } = require('../bot.js');
    assert.strictEqual(MENU_V, 4);
    assert.deepStrictEqual(commandList('en').map((x) => x.command), ['start', 'projects', 'explore', 'tour', 'guide', 'faq']);
    assert.deepStrictEqual(commandList('jp').map((x) => x.command), ['start', 'projects', 'explore', 'tour', 'guide', 'faq']);

    const sent = [], db = {};
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
    const hub = {
      lookupUnit: async () => ({ ok: true, matches: [{ slug: 'ts9', tabName: 'TS9', unitCode: '5X1', floor: '5F', beds: '1', gross: 45, net: 35, listPrice: 80000, netPrice: 72000, status: 'Available' }] }),
    };
    // the schedule PDF is rendered by Chrome in real use; here the engine hands the HTML back instead
    const pdfs = [];
    const { createProjectEngine } = require('../engines/projects.js');
    const schedEngine = createProjectEngine({ generatePdf: async ({ rendered, outPath, fileName }) => { pdfs.push(rendered.html); return { path: outPath, fileName }; } });
    const bot = createBot({ api, store, flow, nickId: '353195979', hub, projects: schedEngine });
    const en = { id: 9201, first_name: 'Alex', language_code: 'en' };
    await bot.handleUpdate({ update_id: 50, message: { message_id: 1, chat: { id: 9201, type: 'private' }, from: en, text: '/start' } });
    await bot.handleUpdate({ update_id: 51, callback_query: { id: 'c0', from: en, data: 'l:en', message: { message_id: 1, chat: { id: 9201, type: 'private' } } } });
    sent.length = 0;

    await bot.handleUpdate({ update_id: 52, message: { message_id: 2, chat: { id: 9201, type: 'private' }, from: en, text: '/explore' } });
    const exp = sent.find((s) => /Explore Properties/.test(s.body.text || ''));
    assert.ok(exp && /Find a property to buy/.test(JSON.stringify(exp.body.reply_markup)) && /Find a place to rent/.test(JSON.stringify(exp.body.reply_markup)));

    // Hidden menu commands (/nick, /buy, /rent, /list, /stop) still respond
    sent.length = 0;
    await bot.handleUpdate({ update_id: 521, message: { message_id: 21, chat: { id: 9201, type: 'private' }, from: en, text: '/nick' } });
    assert.ok(sent.some((s) => /t\.me\/Nick_REAKH/.test(JSON.stringify(s.body.reply_markup || {}))), '/nick stays working');
    sent.length = 0;
    await bot.handleUpdate({ update_id: 522, message: { message_id: 22, chat: { id: 9201, type: 'private' }, from: en, text: '/buy' } });
    assert.ok(sent.some((s) => /budget/i.test(s.body.text || '')), '/buy stays working');
    sent.length = 0;
    await bot.handleUpdate({ update_id: 523, message: { message_id: 23, chat: { id: 9201, type: 'private' }, from: en, text: '/list' } });
    assert.ok(sent.some((s) => /LIST/i.test(s.body.text || '')), '/list stays working');
    sent.length = 0;
    await bot.handleUpdate({ update_id: 524, message: { message_id: 24, chat: { id: 9201, type: 'private' }, from: en, text: '/stop' } });
    assert.ok(sent.some((s) => /alerts/i.test(s.body.text || '')), '/stop stays working');

    // Smart /explore matcher (ex:match -> ex:bg:50_100 -> ex:bd:50_100:1)
    sent.length = 0;
    await bot.handleUpdate({ update_id: 525, callback_query: { id: 'em1', from: en, data: 'ex:match', message: { message_id: 25, chat: { id: 9201, type: 'private' } } } });
    assert.ok(sent.some((s) => /Select Your Budget/.test(s.body.text || '')));
    sent.length = 0;
    await bot.handleUpdate({ update_id: 526, callback_query: { id: 'em2', from: en, data: 'ex:bg:50_100', message: { message_id: 25, chat: { id: 9201, type: 'private' } } } });
    assert.ok(sent.some((s) => /Preferred Bedrooms/.test(s.body.text || '')));
    sent.length = 0;
    await bot.handleUpdate({ update_id: 527, callback_query: { id: 'em3', from: en, data: 'ex:bd:50_100:1', message: { message_id: 25, chat: { id: 9201, type: 'private' } } } });
    assert.ok(sent.some((s) => /Verified Matching Units/.test(s.body.text || '') && /pj:pick:/.test(JSON.stringify(s.body.reply_markup))));

    sent.length = 0;
    // Payment Schedule opens on 20% SPA for Time Square (Nick, 8 Dec 2026), with one button for 10%
    await bot.handleUpdate({ update_id: 52, callback_query: { id: 'c0', from: en, data: 'qt:ts9:5X1', message: { message_id: 3, chat: { id: 9201, type: 'private' } } } });
    const q0 = sent.find((s) => s.method === 'sendDocument' && /Payment_Schedule_TS9_5X1_SPA20\.pdf/.test(s.body.document || ''));
    assert.ok(q0 && /qt:ts9:5X1:10/.test(JSON.stringify(q0.body.reply_markup)), 'default schedule is 20% with a 10% button');
    sent.length = 0;
    pdfs.length = 0;
    await bot.handleUpdate({ update_id: 53, callback_query: { id: 'c1', from: en, data: 'qt:ts9:5X1:10', message: { message_id: 3, chat: { id: 9201, type: 'private' } } } });
    const q = sent.find((s) => s.method === 'sendDocument' && /Payment_Schedule_TS9_5X1_SPA10\.pdf/.test(s.body.document || ''));
    assert.ok(q, 'schedule PDF sent');
    const qt = q.body.caption.replace(/<[^>]+>/g, '');
    // Caption layout Nick chose (8 Dec 2026): amounts only (dates are in the PDF), total in a quote block
    assert.ok(/Payment Schedule\n▫️ Booking: \$1,000\n▫️ SPA \(10% - booking\): \$6,200\n▫️ Installments: \$720 x 45 Months\n▫️ Final Payment \(45%\): \$32,400\n\n▫️ Total \$72,000/.test(qt) && /<blockquote>▫️ Total \$72,000<\/blockquote>/.test(q.body.caption), 'caption has the plan and the total in a quote block');
    assert.ok(/Total \$72,000/.test(qt) && !/Handover/i.test(qt), 'total shown, no Handover wording');
    const html = pdfs[0] || '';
    assert.ok(/PAYMENT SCHEDULE/.test(html) && /Instalment 45\/45/.test(html) && /Remaining Balance \(45% · Final Month\)/.test(html) && /\$72,000\.00/.test(html), 'PDF has every row and the total');
    assert.ok((html.match(/Instalment \d+\/45/g) || []).length === 45, '45 instalment rows');
    assert.ok(/qt:ts9:5X1:20/.test(JSON.stringify(q.body.reply_markup)), 'button for the 20% schedule');
    sent.length = 0;
    await bot.handleUpdate({ update_id: 54, callback_query: { id: 'c2', from: en, data: 'qt:ts9:5X1:20', message: { message_id: 3, chat: { id: 9201, type: 'private' } } } });
    const q2 = sent.find((s) => s.method === 'sendDocument' && /SPA20\.pdf/.test(s.body.document || ''));
    const qt2 = q2 && q2.body.caption.replace(/<[^>]+>/g, '');
    assert.ok(qt2 && /SPA \(20% - booking\): \$13,400[\s\S]*Final Payment \(35%\): \$25,200[\s\S]*Total \$72,000/.test(qt2), '20% schedule adds up');
    assert.ok(/qt:ts9:5X1:10/.test(JSON.stringify(q2.body.reply_markup)), 'button back to 10%');
  });

  await t('/projects, unit lookup (5X1), 1-tap admin Sold status toast, and /sheetstatus work cleanly', async () => {
    const sent = [], db = {};
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
    let unitStatus = 'Available';
    const unitObj = () => ({ slug: 'ts9', tabName: 'TS9', unitCode: '5X1', floor: '5F', beds: '1', gross: 45, net: 35, listPrice: 80000, discount: 10, rebate: 0, netPrice: 72000, ppsqm: 2057, status: unitStatus, notes: 'Corner unit' });
    const hub = {
      getProjectsSummary: async () => ({
        ok: true,
        projects: {
          ts9: {
            total: 50,
            available: 45,
            reserved: 2,
            sold: 3,
            minAvailablePrice: 50058,
            maxAvailablePrice: 120000,
            maxDiscount: 15,
            maxRebate: 3000,
            topUnits: [{ unitCode: '5X1', floor: '5F', beds: '1', gross: 45, net: 35, netPrice: 72000, listPrice: 80000, discount: 10, rebate: 0, ppsqm: 2057 }],
          },
        },
      }),
      lookupUnit: async (code) => ({ ok: true, matches: /5X1/i.test(code) ? [unitObj()] : [] }),
      setUnitStatus: async ({ status }) => { unitStatus = status; return { ok: true, unit: unitObj() }; },
    };
    const bot = createBot({ api, store, flow, nickId: '353195979', hub });
    const jpClient = { id: 9001, first_name: 'Yuki', language_code: 'ja' };

    // 1. /projects + project detail card (now sends photo + caption + anchors + price sheets)
    await bot.handleUpdate({ update_id: 30, message: { message_id: 1, chat: { id: 9001, type: 'private' }, from: jpClient, text: '/projects' } });
    assert.ok(sent.some((s) => /開発プロジェクト一覧/.test(s.body.text || '')));
    sent.length = 0;
    await bot.handleUpdate({ update_id: 31, callback_query: { id: 'c1', from: jpClient, data: 'pj:view:ts9', message: { message_id: 2, chat: { id: 9001, type: 'private' } } } });
    const pCard = sent.find((s) => /TIME SQUARE 9/i.test(s.body.caption || s.body.text || ''));
    assert.ok(pCard && /\$48,450〜[\s\S]*SPA: 20%/.test(pCard.body.caption || pCard.body.text) && JSON.stringify(pCard.body.reply_markup).includes('https://line.me/ti/p/@615ueovq'));

    // 2. Client looks up 5X1 -> sees Layout Photo/Unit Card, VIP PDF Quotation, & LINE link (no admin buttons, no extra clutter)
    sent.length = 0;
    await bot.handleUpdate({ update_id: 32, message: { message_id: 3, chat: { id: 9001, type: 'private' }, from: jpClient, text: '5X1' } });
    const cUnit = sent.find((s) => /UNIT 5X1/i.test(s.body.caption || s.body.text || ''));
    assert.ok(cUnit && !JSON.stringify(cUnit.body.reply_markup).includes('hu:ts9'), 'client must not see admin buttons');
    assert.ok(JSON.stringify(cUnit.body.reply_markup).includes('qtpdf:ts9:5X1') && !JSON.stringify(cUnit.body.reply_markup).includes('qtimg:'));

    // 3. Nick looks up 5X1 + taps Set Sold -> Sheet updated + toast sent
    sent.length = 0;
    const nick = { id: 353195979, first_name: 'Nick' };
    await bot.handleUpdate({ update_id: 33, message: { message_id: 4, chat: { id: 353195979, type: 'private' }, from: nick, text: '5X1' } });
    const nUnit = sent.find((s) => /UNIT 5X1/i.test(s.body.caption || s.body.text || ''));
    assert.ok(nUnit && JSON.stringify(nUnit.body.reply_markup).includes('hu:ts9:5X1:Sold'));
    sent.length = 0;
    await bot.handleUpdate({ update_id: 34, callback_query: { id: 'c2', from: nick, data: 'hu:ts9:5X1:Sold', message: { message_id: 5, chat: { id: 353195979, type: 'private' } } } });
    assert.strictEqual(unitStatus, 'Sold');
    assert.ok(sent.some((s) => s.method === 'answerCallbackQuery' && /5X1 set to Sold/.test(s.body.text || '')));

    // 4. Nick runs /sheetstatus
    sent.length = 0;
    await bot.handleUpdate({ update_id: 35, message: { message_id: 6, chat: { id: 353195979, type: 'private' }, from: nick, text: '/sheetstatus' } });
    assert.ok(sent.some((s) => /TS9:.*45 available/.test(s.body.text || '')));
  });

  await t('project hero photo, price sheets, layout photo, and VIP PDF + Image quotations work end to end', async () => {
    const { createProjectEngine } = require('../engines/projects.js');
    // the clock is fixed to 7 Dec 2026 so the Christmas pictures and prices stay in this test after 31 Dec
    const mockProjects = Object.assign(createProjectEngine({ now: () => Date.parse('2026-12-07T12:00:00+07:00') }), {
      generateQuotationPdf: async () => ({ path: '/tmp/VIP_Quotation_TS8_45AO.pdf', fileName: 'VIP_Quotation_TS8_45AO.pdf', project: { name: 'Time Square 8' }, calc: { netPrice: 101990, discountAmount: 14665 } }),
      generateQuotationImage: async () => ({ path: '/tmp/VIP_Quotation_TS8_45AO.png', fileName: 'VIP_Quotation_TS8_45AO.png', project: { name: 'Time Square 8' }, calc: { netPrice: 101990, discountAmount: 14665 } }),
    });
    const sent = [], db = {};
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
    const bot = createBot({ api, store, flow, nickId: '353195979', projects: mockProjects });
    const enClient = { id: 9301, first_name: 'Ben', language_code: 'en' };
    await bot.handleUpdate({ update_id: 60, callback_query: { id: 'c0', from: enClient, data: 'l:en', message: { message_id: 1, chat: { id: 9301, type: 'private' } } } });

    // 1. pj:view:ts8 -> sends clean Hero Photo (no REAKH/IPS watermark) + Campaign + Anchors + Price Sheets button
    sent.length = 0;
    await bot.handleUpdate({ update_id: 61, callback_query: { id: 'c1', from: enClient, data: 'pj:view:ts8', message: { message_id: 2, chat: { id: 9301, type: 'private' } } } });
    // While Christmas runs the project picture and the Christmas picture go as one album, then the card (Nick, 8 Dec 2026)
    const ovAlbum = sent.find((s) => s.method === 'sendMediaGroup');
    const ovMsg = sent.find((s) => s.method === 'sendMessage' && /Time Square 8/i.test(s.body.text || ''));
    const ov = sent.find((s) => s.method === 'sendPhoto' && /Time Square 8/i.test(s.body.caption || ''))
      || (ovAlbum && ovMsg ? { body: { photo: ovAlbum.body.media[0].media, caption: ovMsg.body.text, reply_markup: ovMsg.body.reply_markup } } : null);
    assert.ok(ov, 'TS8 hero photo + caption dispatched');
    assert.ok(/2026-11-20_TS8_Special_Discount_Flyer\.jpg/.test(ov.body.photo), 'uses unwatermarked TS8 promo flyer');
    assert.ok(!/Yields and prices|future income/i.test(ov.body.caption), 'project card must not carry ROI yield disclaimer');
    const ovBtns = JSON.stringify(ov.body.reply_markup);
    assert.ok(ovBtns.includes('pj:pick:ts8:37D') && ovBtns.includes('pj:sheets:ts8') && ovBtns.includes('pj:units:ts8'));
    assert.ok(!/[🏠🖼️📋🎯🏢🔑💰📄⬅]/.test(ovBtns), 'project buttons stay free of decorative emojis');

    // Clean unwatermarked heroes on TS10 and TS11 (no IPS / realestate.com.kh watermark)
    assert.ok(/Floor_Plate_New_Layout_S1_S5\.jpg/.test(mockProjects.getHeroPhoto('ts11') || ''), 'TS11 must use clean master plan, not IPS TS11_Main');
    assert.ok(/Crystal_Floorplan\.webp/.test(mockProjects.getHeroPhoto('ts10') || ''), 'TS10 must use clean Crystal Floorplan');

    // 2. pj:sheets:ts8 -> sends all TS8 Price Sheet photos + Special Unit & Christmas flyers with dedicated campaign captions
    sent.length = 0;
    await bot.handleUpdate({ update_id: 62, callback_query: { id: 'c2', from: enClient, data: 'pj:sheets:ts8', message: { message_id: 2, chat: { id: 9301, type: 'private' } } } });
    const sheets = sent.filter((s) => s.method === 'sendPhoto');
    assert.strictEqual(sheets.length, 5, 'TS8 Special Unit flyer + 3 price sheets + Christmas flyer sent');
    const ts8Special = sheets.find((s) => /2026-12-03_TS8_Special_Unit_Offer\.jpg/.test(s.body.photo || ''));
    const xmasSheet = sheets.find((s) => /time-square-christmas-promo\.jpg/.test(s.body.photo || ''));
    assert.ok(ts8Special && /FINAL SPECIAL OFFER/.test(ts8Special.body.caption || '') && /Unit 37D:\<\/b\> \$84,000/.test(ts8Special.body.caption || '') && /Unit 43G:\<\/b\> \$130,000/.test(ts8Special.body.caption || ''));
    assert.ok(xmasSheet && /CHRISTMAS SPECIAL PROMOTION/.test(xmasSheet.body.caption || '') && /Buy 3 Units/.test(xmasSheet.body.caption || '') && /TS9 Type X \(20F\+\)/.test(xmasSheet.body.caption || ''));
    assert.ok(JSON.stringify(sheets[4].body.reply_markup).includes('pj:view:ts8'));

    // 3. pj:pick:ts8:45AO -> sends Floorplan Layout Photo + Unit Overview card + clean 4-button client layout matching Nick_REAKH_Bot
    sent.length = 0;
    await bot.handleUpdate({ update_id: 63, callback_query: { id: 'c3', from: enClient, data: 'pj:pick:ts8:45AO', message: { message_id: 2, chat: { id: 9301, type: 'private' } } } });
    const album = sent.find((s) => s.method === 'sendMediaGroup');
    assert.ok(album && album.body.media.length === 2 && /1 Bed Type L,M,N,O,P\.jpg/.test(album.body.media[0].media) && /time-square-christmas-promo\.jpg/.test(album.body.media[1].media), 'layout photo and Christmas picture as one album');
    const ucMsg = sent.find((s) => s.method === 'sendMessage' && /TIME SQUARE 8 · UNIT 45AO/.test(s.body.text || ''));
    assert.ok(ucMsg && sent.indexOf(ucMsg) > sent.indexOf(album), 'card follows the album');
    const uc = { body: { caption: ucMsg.body.text, reply_markup: ucMsg.body.reply_markup } };
    assert.ok(/Unit Overview:/.test(uc.body.caption) && /Title:.*Foreign Freehold Strata Title/.test(uc.body.caption));
    assert.ok(!/Yields and prices|future income/i.test(uc.body.caption), 'unit card must not carry ROI yield disclaimer');
    // Payment plan wording Nick set on 7 Dec 2026
    const ucTxt = uc.body.caption.replace(/<[^>]+>/g, '');
    assert.ok(/Booking: \$1,000\n▫️ SPA \(20% - booking\): \$[\d,.]+\n▫️ Installments: \$[\d,.]+ x 35 Months\n▫️ Final Payment \(45%\): \$[\d,.]+/.test(ucTxt), 'unit card payment plan uses Nick\'s wording');
    assert.ok(!/remaining|or \$500/i.test(ucTxt), 'unit card keeps the plan to four lines');
    const ucKb = JSON.stringify(uc.body.reply_markup);
    assert.ok(ucKb.includes('qtpdf:ts8:45AO') && ucKb.includes('Message Nick ↗'));
    assert.ok(!ucKb.includes('qtimg:') && !ucKb.includes('qt:ts8:') && !ucKb.includes('Print / Customize') && !/[🏠🖼️📋🎯🏢🔑💰📄⬅]/.test(ucKb), 'no extra clutter buttons or emojis');

    // 4. qtpdf:ts8:45AO -> sends VIP PDF Quotation cleanly without ROI yield disclaimer
    sent.length = 0;
    await bot.handleUpdate({ update_id: 64, callback_query: { id: 'c4', from: enClient, data: 'qtpdf:ts8:45AO', message: { message_id: 3, chat: { id: 9301, type: 'private' } } } });
    const pdfMsg = sent.find((s) => s.method === 'sendDocument' && /VIP_Quotation_TS8_45AO\.pdf/.test(s.body.document || ''));
    assert.ok(pdfMsg && !/Official Quotation File:/.test(pdfMsg.body.caption) && /\$101,990 USD/.test(pdfMsg.body.caption) && /<blockquote>▫️ <b>Discount:/.test(pdfMsg.body.caption), 'PDF quotation sent, discount in a quote block');
    assert.ok(!/Yields and prices|future income/i.test(pdfMsg.body.caption), 'PDF caption must not carry ROI yield disclaimer');
    assert.ok(JSON.stringify(pdfMsg.body.reply_markup).includes('« Back to Time Square 8'));
    assert.ok(JSON.stringify(pdfMsg.body.reply_markup).includes('"Payment Schedule","callback_data":"qt:ts8:45AO"'), 'Payment Schedule button under the PDF');

    // 5. TS7 38C1 uses actual Duplex Layout + clean Japanese VIP Desk quotation HTML (no ROI yield disclaimer)
    assert.ok(/2026-10-21_TS7_1Bed_Duplex_Layout\.jpg/.test(mockProjects.getUnitLayoutPhoto('ts7', { unitCode: '38C1', floor: 38 }) || ''));
    const jpHtml = mockProjects.renderQuotationHtml('ts7', '38C1', { lang: 'jp', clientName: 'テスト様' }).html;
    assert.ok(/お見積書 \/ Buyer Quotation/.test(jpHtml) && /最終販売価格 \(Final Price\)/i.test(jpHtml) && /@615ueovq/.test(jpHtml));
    assert.ok(!/future income|将来の収益を保証/.test(jpHtml), 'quotation HTML must not carry ROI yield disclaimer');

    // 6. Christmas Special rules (flyer, Nick 7 Dec 2026; the clock is fixed to 7 Dec here, the date switch is in promotions.test.js):
    //    TS7 to TS11 Buy 3 / Buy 5, TS11 S Type excluded, TS9 Type X 20F+ extra $1,000 on top of the $3,000 New Layout bonus
    const { createProjectEngine: cpe7 } = require('../engines/projects.js');
    const dec7 = cpe7({ now: () => Date.parse('2026-12-07T12:00:00+07:00') });
    assert.strictEqual(dec7.getChristmasPromoInfo('ts8', { unitCode: '45AO', floor: 45 }).eligibleBulk, true);
    assert.strictEqual(dec7.getChristmasPromoInfo('ts11', { unitCode: '17S1', floor: 17 }).eligibleBulk, false);
    const ts9x = dec7.getChristmasPromoInfo('ts9', { unitCode: '20X2', floor: 20 });
    assert.strictEqual(ts9x.eligibleBulk, true, 'the flyer has no Buy 5 exclusion for TS9 Type X');
    assert.strictEqual(ts9x.typeXExtra, 1000);
    const ts9Unit = dec7.findUnit('ts9', '20X2');
    assert.strictEqual(ts9Unit.unit.rebate, 3000);
    assert.strictEqual(ts9Unit.unit.christmasExtra, 1000);

    // 7. Time Square 8 Final Special Unit Offers: 37D ($84k), 37Q ($100k), 46M ($103k vs $129,476 list), 43G ($130k vs $162,981 list)
    const u37d = mockProjects.findUnit('ts8', '37D');
    const u37q = mockProjects.findUnit('ts8', '37Q');
    const u46m = mockProjects.findUnit('ts8', '46M');
    const u43g = mockProjects.findUnit('ts8', '43G');
    assert.ok(u37d && u37d.calc.netPrice === 84000 && u37d.unit.grossAreaSqm === 60);
    assert.ok(u37q && u37q.calc.netPrice === 100000 && u37q.unit.grossAreaSqm === 73);
    assert.ok(u46m && u46m.calc.listPrice === 129476 && u46m.calc.netPrice === 103000 && u46m.calc.discountAmount === 26476 && u46m.calc.discountPercent === 20.45);
    assert.ok(u43g && u43g.calc.listPrice === 162981 && u43g.calc.netPrice === 130000 && u43g.calc.discountAmount === 32981 && u43g.calc.discountPercent === 20.24);

    // 8. Time Square 9 Gatsby 5-39F update (24 white available units + separated X/M special units + 2 new price sheets)
    const ts9Sheets = mockProjects.getPriceListPhotos('ts9');
    assert.ok(ts9Sheets.some((p) => /2026-12-08_TS9_Gatsby_5F_24F_PriceList\.jpg/.test(p)));
    assert.ok(ts9Sheets.some((p) => /2026-12-08_TS9_Gatsby_25F_39F_PriceList\.jpg/.test(p)));
    const u36j = mockProjects.findUnit('ts9', '36J');
    const u8s = mockProjects.findUnit('ts9', '8S');
    const u34c = mockProjects.findUnit('ts9', '34C');
    const u5h = mockProjects.findUnit('ts9', '5H');
    assert.ok(u36j && u36j.unit.status === 'sold' && u36j.calc.listPrice === 164150 && u36j.calc.netPrice === 147735);
    assert.ok(u8s && u8s.unit.status === 'available' && u8s.calc.listPrice === 101120 && u8s.calc.netPrice === 91008);
    assert.ok(u34c && u34c.unit.status === 'available' && u34c.calc.listPrice === 418210 && u34c.calc.netPrice === 376389);
    assert.ok(u5h && u5h.unit.status === 'sold', 'sold Gatsby units stay marked sold');

    // 9. Time Square 11 Last Units (Type B, C & S) + 2 new flyers + before/after 10% discount prices
    const ts11Sheets = mockProjects.getPriceListPhotos('ts11');
    assert.ok(ts11Sheets.some((p) => /2026-12-08_TS11_Last_Units_Type_ABC\.jpg/.test(p)));
    assert.ok(ts11Sheets.some((p) => /2026-12-08_TS11_Last_Units_Type_S\.jpg/.test(p)));
    const ts11Expected = [
      ['32B2', 74808, 67327],
      ['9C5', 58311, 52479],
      ['36C1', 71280, 64152],
      ['9S2', 54424, 48981],
      ['15S5', 55440, 49896],
      ['13S3', 43294, 38965],
    ];
    // flyers of 8 Dec 2026: these are gone
    for (const code of ['34B2', '37C5', '29S3', '24S1']) assert.strictEqual(mockProjects.findUnit('ts11', code).unit.status, 'sold', 'TS11 ' + code + ' sold');
    for (const [code, listP, netP] of ts11Expected) {
      const hit = mockProjects.findUnit('ts11', code);
      assert.ok(hit && hit.unit.status === 'available' && hit.calc.listPrice === listP && hit.calc.netPrice === netP && hit.calc.discountPercent === 10, `TS11 ${code} mismatch`);
    }
    assert.strictEqual(mockProjects.findUnit('ts11', '17S1').unit.status, 'sold');
    const keepSpecial = mockProjects.findUnit('ts8', '46M', { unitCode: '46M', listPrice: 129476, netPrice: 113528, status: 'Reserved' });
    assert.strictEqual(keepSpecial.calc.netPrice, 103000, 'special offer price stays protected over stale sheet price');
    assert.strictEqual(keepSpecial.unit.status, 'Reserved', 'sheet Reserved/Sold status still syncs');

    // 10. Time Square 7 Special Final Prices (40C2 $78.5k, 41B1 $79.5k, 41E1 $79.5k) + campaign captions across TS7/TS8/TS9
    const ts7Sheets = mockProjects.getPriceListPhotos('ts7');
    assert.ok(ts7Sheets.some((p) => /2026-12-03_TS7_1BR_Duplex_Special_Offer\.jpg/.test(p)));
    const ts7Cap = mockProjects.getSheetCaption(ts7Sheets[0], 'en', 'TIME SQUARE 7', 0, ts7Sheets.length);
    assert.ok(/TIME SQUARE 7 · 1BR DUPLEX/.test(ts7Cap) && /40C2:<\/b> \$78,500/.test(ts7Cap) && /41E1:<\/b> \$79,500/.test(ts7Cap));
    const u40c2 = mockProjects.findUnit('ts7', '40C2');
    const u41b1 = mockProjects.findUnit('ts7', '41B1');
    const u41e1 = mockProjects.findUnit('ts7', '41E1');
    assert.ok(u40c2 && u40c2.calc.listPrice === 98437 && u40c2.calc.netPrice === 78500 && u40c2.calc.discountPercent === 20.25);
    assert.ok(u41b1 && u41b1.calc.listPrice === 99750 && u41b1.calc.netPrice === 79500 && u41b1.calc.discountPercent === 20.3);
    assert.ok(u41e1 && u41e1.calc.listPrice === 99750 && u41e1.calc.netPrice === 79500 && u41e1.calc.discountPercent === 20.3);
  });

  console.log(`\nRESULTS: ${passed} / ${total} TESTS PASSED (${Math.round(passed / total * 100)}%)`);
  process.exit(passed === total ? 0 : 1);
})();
