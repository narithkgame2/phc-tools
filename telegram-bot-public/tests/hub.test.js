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

  await t('/explore, updated Telegram ☰ commands (MENU_V=3), and 1-tap unit quotation schedule work cleanly', async () => {
    const { commandList, MENU_V } = require('../bot.js');
    assert.strictEqual(MENU_V, 3);
    assert.ok(['projects', 'explore', 'list'].every((c) => commandList('en').some((x) => x.command === c)));
    assert.ok(['projects', 'explore', 'list'].every((c) => commandList('jp').some((x) => x.command === c)));

    const sent = [], db = {};
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
    const hub = {
      lookupUnit: async () => ({ ok: true, matches: [{ slug: 'ts9', tabName: 'TS9', unitCode: '5X1', floor: '5F', beds: '1', gross: 45, net: 35, listPrice: 80000, netPrice: 72000, status: 'Available' }] }),
    };
    const bot = createBot({ api, store, flow, nickId: '353195979', hub });
    const en = { id: 9201, first_name: 'Alex', language_code: 'en' };
    await bot.handleUpdate({ update_id: 50, message: { message_id: 1, chat: { id: 9201, type: 'private' }, from: en, text: '/start' } });
    await bot.handleUpdate({ update_id: 51, callback_query: { id: 'c0', from: en, data: 'l:en', message: { message_id: 1, chat: { id: 9201, type: 'private' } } } });
    sent.length = 0;

    await bot.handleUpdate({ update_id: 52, message: { message_id: 2, chat: { id: 9201, type: 'private' }, from: en, text: '/explore' } });
    assert.ok(sent.some((s) => /Your Objective/.test(s.body.text || '')));

    sent.length = 0;
    await bot.handleUpdate({ update_id: 53, callback_query: { id: 'c1', from: en, data: 'qt:ts9:5X1', message: { message_id: 3, chat: { id: 9201, type: 'private' } } } });
    const q = sent.find((s) => /UNIT QUOTATION/.test(s.body.text || ''));
    assert.ok(q && /Total Schedule: \$72,000/.test(q.body.text) && /vip-desk\/\?project=ts9&unit=5X1/.test(JSON.stringify(q.body.reply_markup)));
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

    // 1. /projects + project detail card
    await bot.handleUpdate({ update_id: 30, message: { message_id: 1, chat: { id: 9001, type: 'private' }, from: jpClient, text: '/projects' } });
    assert.ok(sent.some((s) => /開発プロジェクト一覧/.test(s.body.text || '')));
    sent.length = 0;
    await bot.handleUpdate({ update_id: 31, callback_query: { id: 'c1', from: jpClient, data: 'pj:view:ts9', message: { message_id: 2, chat: { id: 9001, type: 'private' } } } });
    const pCard = sent.find((s) => /TIME SQUARE 9/i.test(s.body.text || ''));
    assert.ok(pCard && /45戸 販売中/.test(pCard.body.text) && pCard.body.reply_markup.inline_keyboard.some((r) => r[0].url === 'https://line.me/ti/p/@615ueovq'));

    // 2. Client looks up 5X1 -> sees VIP Desk link & LINE link (no admin buttons)
    sent.length = 0;
    await bot.handleUpdate({ update_id: 32, message: { message_id: 3, chat: { id: 9001, type: 'private' }, from: jpClient, text: '5X1' } });
    const cUnit = sent.find((s) => /Unit 5X1/.test(s.body.text || ''));
    assert.ok(cUnit && !JSON.stringify(cUnit.body.reply_markup).includes('hu:ts9'), 'client must not see admin buttons');
    assert.ok(cUnit.body.reply_markup.inline_keyboard.some((r) => /vip-desk\/\?project=ts9&unit=5X1/.test(r[0].url || '')));

    // 3. Nick looks up 5X1 + taps Set Sold -> Sheet updated + toast sent
    sent.length = 0;
    const nick = { id: 353195979, first_name: 'Nick' };
    await bot.handleUpdate({ update_id: 33, message: { message_id: 4, chat: { id: 353195979, type: 'private' }, from: nick, text: '5X1' } });
    const nUnit = sent.find((s) => /Unit 5X1/.test(s.body.text || ''));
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

  await t('project overview shows Campaign & Price Range, pj:units browses units, pj:pick + qt generates quotation', async () => {
    const sent = [], db = {};
    const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
    const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
    const unitRec = { slug: 'ts9', tabName: 'Time Square 9 (TS9)', unitCode: '5X1', floor: '5F', beds: '1', gross: 45, net: 35, listPrice: 80000, discount: 10, rebate: 0, netPrice: 72000, ppsqm: 2057, status: 'Available' };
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
            topUnits: [unitRec],
          },
        },
      }),
      lookupUnit: async () => ({ ok: true, matches: [unitRec] }),
    };
    const bot = createBot({ api, store, flow, nickId: '353195979', hub });
    const enClient = { id: 9301, first_name: 'Ben', language_code: 'en' };
    await bot.handleUpdate({ update_id: 60, callback_query: { id: 'c0', from: enClient, data: 'l:en', message: { message_id: 1, chat: { id: 9301, type: 'private' } } } });

    // 1. pj:view:ts9 -> Campaign, Price Range, Available Units button & VIP Desk Price List URL
    sent.length = 0;
    await bot.handleUpdate({ update_id: 61, callback_query: { id: 'c1', from: enClient, data: 'pj:view:ts9', message: { message_id: 2, chat: { id: 9301, type: 'private' } } } });
    const ov = sent.find((s) => /Time Square 9/.test(s.body.text || ''));
    assert.ok(ov, 'project detail card rendered');
    assert.ok(/Price Range:.*\$50,058 to \$120,000 Net/.test(ov.body.text), 'must show live Price Range');
    assert.ok(/Campaign:.*Up to 15% discount \+ Up to \$3,000 rebate/.test(ov.body.text), 'must show live Campaign');
    const ovBtns = JSON.stringify(ov.body.reply_markup);
    assert.ok(ovBtns.includes('pj:units:ts9'), 'must have pj:units:ts9 button');
    assert.ok(ovBtns.includes('vip-desk/?project=ts9'), 'must have VIP Desk price list link');

    // 2. pj:units:ts9 -> clickable unit pick button (pj:pick:ts9:5X1)
    sent.length = 0;
    await bot.handleUpdate({ update_id: 62, callback_query: { id: 'c2', from: enClient, data: 'pj:units:ts9', message: { message_id: 2, chat: { id: 9301, type: 'private' } } } });
    const br = sent.find((s) => /Available Units/.test(s.body.text || ''));
    assert.ok(br, 'units browser rendered');
    assert.ok(JSON.stringify(br.body.reply_markup).includes('pj:pick:ts9:5X1'), 'must include pj:pick button');

    // 3. pj:pick:ts9:5X1 -> unit sheet card with qt:ts9:5X1 button -> quote schedule
    sent.length = 0;
    await bot.handleUpdate({ update_id: 63, callback_query: { id: 'c3', from: enClient, data: 'pj:pick:ts9:5X1', message: { message_id: 2, chat: { id: 9301, type: 'private' } } } });
    const uc = sent.find((s) => /Unit 5X1/.test(s.body.text || ''));
    assert.ok(uc && JSON.stringify(uc.body.reply_markup).includes('qt:ts9:5X1'), 'unit card must include quotation button');

    sent.length = 0;
    await bot.handleUpdate({ update_id: 64, callback_query: { id: 'c4', from: enClient, data: 'qt:ts9:5X1', message: { message_id: 3, chat: { id: 9301, type: 'private' } } } });
    const qt = sent.find((s) => /UNIT QUOTATION/.test(s.body.text || ''));
    assert.ok(qt && /Total Schedule: \$72,000/.test(qt.body.text), 'quotation schedule must show $72,000 net');
  });

  console.log(`\nRESULTS: ${passed} / ${total} TESTS PASSED (${Math.round(passed / total * 100)}%)`);
  process.exit(passed === total ? 0 : 1);
})();
