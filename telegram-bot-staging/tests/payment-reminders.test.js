// Payment reminders (Nick, 9 Dec 2026): VIP desk sync, the 9:00 check, Nick's buttons, client groups.
// Runs the built NickReakhBot_Cloud.gs in a sandbox with a fake Sheet and a fake Telegram. No network.
// Run: node telegram-bot-staging/tests/payment-reminders.test.js (after node deploy/cloud/build-cloud-script.cjs)

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const GS = fs.readFileSync(path.join(__dirname, '..', 'deploy', 'cloud', 'NickReakhBot_Cloud.gs'), 'utf8');
const NICK = '353195979';
const pad = (n) => String(n).padStart(2, '0');

function fakeSheet(name) {
  let rows = []; // rows[0] is the header row
  const fmtCalls = [];
  const sh = {
    name,
    rows: () => rows,
    getName: () => name,
    getLastRow: () => rows.length,
    setFrozenRows: () => {},
    appendRow: (vals) => { rows.push(vals.slice()); },
    deleteRow: (r) => { rows.splice(r - 1, 1); },
    getRange: (r, c, nr, nc) => {
      nr = nr || 1; nc = nc || 1;
      const rng = {
        setValues: (v) => { v.forEach((row, i) => { rows[r - 1 + i] = rows[r - 1 + i] || []; row.forEach((x, j) => { rows[r - 1 + i][c - 1 + j] = x; }); }); return rng; },
        getValues: () => rows.slice(r - 1, r - 1 + nr).map((row) => { const out = []; for (let j = 0; j < nc; j++) out.push(row[c - 1 + j] === undefined ? '' : row[c - 1 + j]); return out; }),
        setValue: (v) => { rows[r - 1] = rows[r - 1] || []; rows[r - 1][c - 1] = v; return rng; },
        getValue: () => (rows[r - 1] && rows[r - 1][c - 1] !== undefined ? rows[r - 1][c - 1] : ''),
        setNumberFormat: (f) => { fmtCalls.push(f); return rng; },
        setFontWeight: () => rng,
      };
      return rng;
    },
  };
  return sh;
}

function loadGas() {
  const out = [];
  const visits = [];
  const props = { TELEGRAM_BOT_TOKEN: 'REAKH_TOKEN', SPREADSHEET_ID: 'TEST_SHEET', HUB_API_KEY: 'HUB', PAY_SYNC_KEY: 'PAYKEY' };
  const sheets = {};
  const ss = {
    getSheetByName: (n) => sheets[n] || null,
    insertSheet: (n) => { sheets[n] = fakeSheet(n); return sheets[n]; },
    getSheets: () => Object.values(sheets),
  };
  const cache = {};
  const sandbox = {
    console,
    Logger: { log: () => {} },
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k) => (k in props ? props[k] : null),
      setProperty: (k, v) => { props[k] = String(v); },
      deleteProperty: (k) => { delete props[k]; },
      getProperties: () => Object.assign({}, props),
      setProperties: (o) => { Object.keys(o).forEach((k) => { props[k] = String(o[k]); }); },
    }) },
    SpreadsheetApp: { openById: () => ss },
    CacheService: { getScriptCache: () => ({ get: (k) => (k in cache ? cache[k] : null), put: (k, v) => { cache[k] = String(v); }, remove: (k) => { delete cache[k]; } }) },
    LockService: { getScriptLock: () => ({ waitLock: () => {}, releaseLock: () => {} }) },
    ContentService: { createTextOutput: (t) => ({ text: t, setMimeType() { return this; } }), MimeType: { JSON: 'json' } },
    HtmlService: { createHtmlOutput: (t) => ({ html: t }) },
    UrlFetchApp: {
      fetch: (url, opts) => {
        if (String(url).indexOf('api.telegram.org') === -1) return { getResponseCode: () => 200, getContentText: () => '{}' };
        const parts = String(url).split('/');
        const method = parts.pop();
        const token = parts.pop().replace(/^bot/, '');
        const body = JSON.parse(opts.payload);
        out.push({ method, token, body });
        return { getContentText: () => JSON.stringify({ ok: true, result: { message_id: out.length } }) };
      },
    },
    Utilities: {
      formatDate: (d, tz, fmt) => {
        const x = new Date(d.getTime() + 7 * 3600 * 1000);
        if (fmt === 'yyyy-MM-dd') return x.getUTCFullYear() + '-' + pad(x.getUTCMonth() + 1) + '-' + pad(x.getUTCDate());
        if (fmt === 'H') return String(x.getUTCHours());
        return x.toISOString();
      },
    },
  };
  const ctx = vm.createContext(sandbox);
  vm.runInContext(GS, ctx, { filename: 'NickReakhBot_Cloud.gs' });
  vm.runInContext('Date.now = function () { return __NOW; };', ctx);
  ctx.trackVisitorToSheet = () => { visits.push(1); return true; };
  return { ctx, out, props, sheets, visits, setNow: (ms) => { sandbox.__NOW = ms; } };
}

// 9 Dec 2026 09:30 Phnom Penh = 02:30 UTC
const T0 = Date.UTC(2026, 11, 9, 2, 30);
const isoPlus = (days) => { const d = new Date(T0 + 7 * 3600e3 + days * 86400e3); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); };

function deal(nextDueIso) {
  const rows = [
    { kind: 'booking', stage: 'Booking Fee', date: '2026-03-10', amount: 1000, status: 'paid' },
    { kind: 'spa', stage: 'SPA Down Payment (20%)', date: '2026-03-31', amount: 8000, status: 'paid' },
  ];
  for (let i = 1; i <= 8; i++) rows.push({ kind: 'installment-' + i, stage: 'Instalment ' + i + '/35', date: '2026-' + pad(3 + i) + '-28', amount: 450, status: 'paid' });
  rows.push({ kind: 'installment-9', stage: 'Instalment 9/35', date: nextDueIso, amount: 450, status: 'unpaid' });
  rows.push({ kind: 'handover', stage: 'Remaining Balance (45%)', date: '2029-03-31', amount: 20250, status: 'unpaid' });
  return { id: '1765271234567', client: 'Mr. Test', proj: 'ts11', projName: 'Time Square 11', projCode: 'TS11', uid: '13D', beds: '1 Bed', size: '38.00㎡', net: 45000, stage: 'paying', rows };
}

function post(g, body) {
  const res = g.ctx.doPost({ postData: { contents: JSON.stringify(body) } });
  return res.text ? JSON.parse(res.text) : res;
}

let n = 0;
function test(name, fn) { n++; fn(); console.log('  ok ' + n + ' ' + name); }

console.log('\nPayment reminders');

const g = loadGas();
g.setNow(T0);

test('sync with a wrong key is refused and writes nothing', () => {
  const r = post(g, { hubAction: 'pay_sync', payKey: 'WRONG', deals: [deal(isoPlus(7))] });
  assert.strictEqual(r.ok, false);
  assert.strictEqual(g.sheets.Payments, undefined);
});

test('sync with the key makes the Payments tab and one row', () => {
  const r = post(g, { hubAction: 'pay_sync', payKey: 'PAYKEY', deals: [deal(isoPlus(7))] });
  assert.strictEqual(r.ok, true);
  const rows = g.sheets.Payments.rows();
  assert.strictEqual(rows.length, 2);
  const row = rows[1];
  assert.strictEqual(row[0], '1765271234567');
  assert.strictEqual(row[1], 'Mr. Test');
  assert.strictEqual(row[4], 'Japanese');
  assert.strictEqual(row[5], 'Instalment 9/35');
  assert.strictEqual(row[7], '$450.00');
  assert.strictEqual(row[8], '10 / 12');
});

test('before 9:00 nothing is checked', () => {
  g.setNow(T0 - 2 * 3600e3); // 7:30
  g.ctx.cloudModeWatchdog();
  assert.strictEqual(g.out.filter((o) => o.body.chat_id === NICK && /Payment reminder/.test(o.body.text || '')).length, 0);
  g.setNow(T0);
});

test('at 9:30 a payment due in 7 days sends Nick one review, copy only (no group yet)', () => {
  g.ctx.sendPaymentReminders('REAKH_TOKEN');
  const reviews = g.out.filter((o) => o.method === 'sendMessage' && o.body.chat_id === NICK && /Payment reminder ready/.test(o.body.text));
  assert.strictEqual(reviews.length, 1);
  const m = reviews[0].body;
  assert.ok(/in 7 days/.test(m.text));
  assert.ok(/分割お支払いのご案内/.test(m.text), 'client message in Japanese');
  assert.ok(/お支払い期限まであと7日/.test(m.text));
  assert.ok(/今月の分割お支払いについてご案内いたします。/.test(m.text));
  assert.ok(/お手続き完了後、送金控えをお送りいただけますと幸いです。/.test(m.text));
  assert.ok(!/お問い合わせ|公式LINE|line\.me|🔎|延滞金/.test(m.text), 'no signature, no LINE request, no warning before the due date');
  assert.ok(/<b>Time Square 11 \| 分割お支払いのご案内<\/b>/.test(m.text), 'bold converted to HTML');
  const labels = m.reply_markup.inline_keyboard.flat().map((b) => b.text);
  assert.deepStrictEqual(labels, ['Copy message', 'Already paid', 'Skip']);
  labels.forEach((l) => assert.ok(!/[\u{1F300}-\u{1FAFF}☀-➿]/u.test(l), 'no emoji in buttons'));
  assert.ok(/2026-12-09\|installment-9/.test(g.sheets.Payments.rows()[1][10]));
});

test('a second run the same day sends nothing again', () => {
  const before = g.out.length;
  g.ctx.sendPaymentReminders('REAKH_TOKEN');
  g.props.PAY_REMIND_DAY = ''; // even when the day marker is cleared, Last reminder stops a repeat
  g.ctx.sendPaymentReminders('REAKH_TOKEN');
  assert.strictEqual(g.out.length, before);
});

test('Copy message sends Nick plain text without the ** marks', () => {
  g.ctx.handleCallback('cb1', 'pr:c:1765271234567', NICK, 77, { id: Number(NICK) }, 'EN', 'REAKH_TOKEN');
  const plain = g.out.filter((o) => o.method === 'sendMessage' && o.body.chat_id === NICK && !o.body.parse_mode).pop();
  assert.ok(plain && /Time Square 11 \| 分割お支払いのご案内/.test(plain.body.text));
  assert.ok(!/\*\*/.test(plain.body.text));
});

test('a client tapping a reminder button does nothing', () => {
  const before = g.out.filter((o) => o.method === 'sendMessage').length;
  g.ctx.handleCallback('cb2', 'pr:g:1765271234567', '555', 78, { id: 555 }, 'EN', 'REAKH_TOKEN');
  assert.strictEqual(g.out.filter((o) => o.method === 'sendMessage').length, before);
});

test('Nick types the Group ID as a number in the Sheet; Send to group posts there as text id', () => {
  g.sheets.Payments.rows()[1][9] = -1001234567890; // Sheets turns a typed id into a Number
  g.ctx.handleMessage(NICK, '/paytest', 'Nick', '@nick', 'EN', 'REAKH_TOKEN', { chat: { id: Number(NICK), type: 'private' }, from: { id: Number(NICK) } });
  const review = g.out.filter((o) => o.body.chat_id === NICK && /Payment reminder ready/.test(o.body.text || '')).pop();
  const labels = review.body.reply_markup.inline_keyboard.flat().map((b) => b.text);
  assert.deepStrictEqual(labels, ['Send to group', 'Copy message', 'Already paid', 'Skip']);
  g.ctx.handleCallback('cb3', 'pr:g:1765271234567', NICK, 79, { id: Number(NICK) }, 'EN', 'REAKH_TOKEN');
  const sent = g.out.filter((o) => o.method === 'sendMessage' && o.body.chat_id === '-1001234567890').pop();
  assert.ok(sent, 'posted in the group');
  assert.strictEqual(typeof sent.body.chat_id, 'string');
  assert.strictEqual(sent.body.parse_mode, 'HTML');
  assert.strictEqual(sent.token, 'REAKH_TOKEN', 'phase 1 posts with REAKH');
  const edit = g.out.filter((o) => o.method === 'editMessageReplyMarkup').pop();
  assert.strictEqual(edit.body.reply_markup.inline_keyboard[0][0].text, 'Sent to group');
});

test('PAY_GROUP_BOT_TOKEN makes the other bot post in the group', () => {
  g.props.PAY_GROUP_BOT_TOKEN = 'PUBLIC_TOKEN';
  g.ctx.handleMessage(NICK, '/paytest', 'Nick', '@nick', 'EN', 'REAKH_TOKEN', { chat: { id: Number(NICK), type: 'private' }, from: { id: Number(NICK) } });
  g.ctx.handleCallback('cb4', 'pr:g:1765271234567', NICK, 80, { id: Number(NICK) }, 'EN', 'REAKH_TOKEN');
  const sent = g.out.filter((o) => o.body.chat_id === '-1001234567890').pop();
  assert.strictEqual(sent.token, 'PUBLIC_TOKEN');
  delete g.props.PAY_GROUP_BOT_TOKEN;
});

test('in a group the bot answers /groupid only, and never tracks it as a visitor', () => {
  const before = g.out.length;
  g.ctx.handleUpdate({ update_id: 1, message: { chat: { id: -1009, type: 'supergroup' }, from: { id: 42, first_name: 'Client' }, text: 'Hello everyone' } });
  assert.strictEqual(g.out.length, before, 'quiet on normal chat');
  g.ctx.handleUpdate({ update_id: 2, message: { chat: { id: -1009, type: 'supergroup' }, from: { id: 42 }, text: '/groupid@Nick_REAKH_Bot' } });
  const reply = g.out[g.out.length - 1];
  assert.strictEqual(reply.body.chat_id, '-1009');
  assert.ok(/-1009/.test(reply.body.text));
  assert.strictEqual(g.visits.length, 0);
});

test('a new sync keeps the Group ID and Language Nick typed; English then gives an English message', () => {
  g.sheets.Payments.rows()[1][4] = 'English';
  const d = deal(isoPlus(0));
  d.rows[10].status = 'unpaid';
  post(g, { hubAction: 'pay_sync', payKey: 'PAYKEY', deals: [d] });
  const row = g.sheets.Payments.rows()[1];
  assert.strictEqual(row[9], -1001234567890);
  assert.strictEqual(row[4], 'English');
  g.ctx.handleMessage(NICK, '/paytest', 'Nick', '@nick', 'EN', 'REAKH_TOKEN', { chat: { id: Number(NICK), type: 'private' }, from: { id: Number(NICK) } });
  const review = g.out.filter((o) => /Payment reminder ready/.test(o.body.text || '')).pop();
  assert.ok(/INSTALLMENT REMINDER/.test(review.body.text));
  assert.ok(/Status: Due today/.test(review.body.text));
});

test('when reminders go out: the 1st of the due month, 7 days before, then weekly while overdue', () => {
  const base = { last: '', info: { rows: [{ kind: 'installment-1', stage: 'x', date: '2027-01-31', amount: 1, status: 'unpaid' }] } };
  const due = (today) => !!g.ctx.payDueReminder_(base, today, false);
  assert.strictEqual(due('2026-12-01'), false, 'the 1st of an earlier month');
  assert.strictEqual(due('2027-01-01'), true, 'the 1st of the due month');
  assert.strictEqual(due('2027-01-02'), false);
  assert.strictEqual(due('2027-01-24'), true, '7 days before');
  assert.strictEqual(due('2027-01-26'), false, 'no longer 5 days before');
  assert.strictEqual(due('2027-01-31'), false, 'no message on the due day itself');
  assert.strictEqual(due('2027-02-01'), false);
  assert.strictEqual(due('2027-02-07'), true, '7 days overdue');
  assert.strictEqual(due('2027-02-14'), true, '14 days overdue');
  assert.strictEqual(due('2027-02-10'), false);
});

test('the overdue message is a separate notice that mentions the SPA charge, in Japanese and English', () => {
  const info = { projName: 'Time Square 11', client: 'Mr. Test', uid: '13D', rows: [] };
  const row = { kind: 'installment-10', stage: 'x', date: '2027-01-31', amount: 450, status: 'unpaid' };
  const ja = g.ctx.payBuildMessage_(info, row, 'Japanese', -7);
  assert.ok(/お支払い期日経過のご連絡/.test(ja));
  assert.ok(/分割お支払いの期日（Jan 31, 2027）を過ぎておりますが/.test(ja));
  assert.ok(/期日を7日経過/.test(ja));
  assert.ok(/売買契約書（SPA）の規定により、延滞金が発生する場合がございます。/.test(ja));
  assert.ok(/すでにお振込み済みの場合は、送金控えをお送りください。行き違いの際はご容赦ください。/.test(ja));
  assert.ok(!/お問い合わせ|公式LINE|🔎/.test(ja));
  const en = g.ctx.payBuildMessage_(info, row, 'English', -7);
  assert.ok(/PAYMENT OVERDUE NOTICE/.test(en));
  assert.ok(/your installment due on Jan 31, 2027 has not yet been received/.test(en));
  assert.ok(/Overdue by 7 days/.test(en));
  assert.ok(/Under your SPA, late payments may be subject to a late payment charge/.test(en));
  assert.ok(!/CONTACT|t\.me|🔎/.test(en));
  const enBefore = g.ctx.payBuildMessage_(info, row, 'English', 7);
  assert.ok(/INSTALLMENT REMINDER/.test(enBefore) && !/late payment|CONTACT|🔎/.test(enBefore));
});

test('Already paid stops further reminders for that payment', () => {
  g.ctx.handleMessage(NICK, '/paytest', 'Nick', '@nick', 'EN', 'REAKH_TOKEN', { chat: { id: Number(NICK), type: 'private' }, from: { id: Number(NICK) } });
  g.ctx.handleCallback('cb5', 'pr:p:1765271234567', NICK, 81, { id: Number(NICK) }, 'EN', 'REAKH_TOKEN');
  assert.ok(/paid:installment-9/.test(g.sheets.Payments.rows()[1][10]));
  const d = g.ctx.payReadDeals_(g.sheets.Payments)[0];
  assert.strictEqual(g.ctx.payDueReminder_(d, isoPlus(0), false), null);
});

test('an old button after the reminder was handled says so and sends nothing', () => {
  const before = g.out.filter((o) => o.method === 'sendMessage').length;
  g.ctx.handleCallback('cb6', 'pr:g:1765271234567', NICK, 82, { id: Number(NICK) }, 'EN', 'REAKH_TOKEN');
  assert.strictEqual(g.out.filter((o) => o.method === 'sendMessage').length, before);
  assert.ok(/old/.test(g.out[g.out.length - 1].body.text));
});

test('removing the deal in the VIP desk deletes its row', () => {
  post(g, { hubAction: 'pay_remove', payKey: 'PAYKEY', id: '1765271234567' });
  assert.strictEqual(g.sheets.Payments.rows().length, 1);
});

console.log('\n' + n + ' tests passed\n');
