// Tour booking in @Nick_Cambodia_Bot works like @Nick_REAKH_Bot (Nick, 8 Dec 2026): only free times, every suggestion is a
// button, the tapped time is the time booked, and the hub reads "16:00" as 16:00. A fake hub stands in for the Calendar.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { createBot } = require('../bot.js');
const flow = require('../config/flow.json');

let passed = 0, total = 0;
async function t(name, fn) {
  total++;
  try { await fn(); passed++; console.log('  ✅ Test ' + total + ': ' + name); } catch (e) { console.log('  ❌ Test ' + total + ': ' + name + '\n     ' + e.message); }
}
const days = [
  { offset: 0, date: '2026-12-08', openCodes: ['1600'], openLabels: ['16:00'] },
  { offset: 1, date: '2026-12-09', openCodes: ['1100', '1400', '1600'], openLabels: ['11:00', '14:00', '16:00'] },
  { offset: 2, date: '2026-12-10', openCodes: ['0900'], openLabels: ['09:00'] },
];
function rig(opt = {}) {
  const sent = [], db = {}, bookings = [];
  const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true }; };
  const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
  const hub = {
    getTourAvailability: async () => ({ ok: true, days: opt.days || days }),
    bookTourHold: async (info) => { bookings.push(info); return opt.conflict ? { ok: true, conflict: true, nextOpen: ['x'] } : { ok: true, created: true, date: '2026-12-09', slotLabel: '11:00' }; },
  };
  const bot = createBot({ api, store, flow, nickId: '353195979', hub });
  const from = { id: 9501, first_name: 'Ken', language_code: 'en' };
  let n = 1;
  const tap = async (data) => { sent.length = 0; await bot.handleUpdate({ update_id: n++, callback_query: { id: 'c' + n, from, data, message: { message_id: 5, chat: { id: 9501, type: 'private' } } } }); return sent.slice(); };
  const kb = (out) => { const m = out.find((s) => s.body && s.body.reply_markup); return m ? m.body.reply_markup.inline_keyboard.flat() : []; };
  return { tap, kb, bookings };
}
const tourStep = (Array.isArray(flow.steps) ? flow.steps : Array.isArray(flow) ? flow : Object.values(flow.steps || flow)).find((s) => s.id === 'tourday');
const dayBtn = (label) => 'g:tourday:' + tourStep.buttons.findIndex((b) => b.l === label);

(async () => {
  console.log('\nTour booking (public bot)\n');

  await t('Today: only the free time (16:00) is shown, and tapping it books 16:00 today', async () => {
    const r = rig();
    await r.tap('l:en'); await r.tap('g:tour:0');
    const out = await r.tap(dayBtn('Today'));
    const btns = r.kb(out).filter((b) => /^\d\d:\d\d$/.test(b.text));
    assert.deepStrictEqual(btns.map((b) => b.text), ['16:00'], JSON.stringify(r.kb(out)));
    await r.tap(btns[0].callback_data);
    assert.strictEqual(r.bookings.length, 1);
    assert.strictEqual(r.bookings[0].timeKey, '16:00');
    assert.ok(/today/i.test(r.bookings[0].dayKey), r.bookings[0].dayKey);
  });

  await t('This week: the next open times are buttons with the date, and a tap books that exact date and time', async () => {
    const r = rig();
    await r.tap('l:en'); await r.tap('g:tour:0');
    const out = await r.tap(dayBtn('This week'));
    const labels = r.kb(out).map((b) => b.text);
    assert.ok(labels.includes('Wed Dec 9 · 11:00') && labels.includes('Thu Dec 10 · 09:00') && labels.includes('Back'), labels.join(' | '));
    const pick = r.kb(out).find((b) => b.text === 'Wed Dec 9 · 14:00');
    assert.strictEqual(pick.callback_data, 'tb:2026-12-09:1400');
    await r.tap(pick.callback_data);
    assert.deepStrictEqual([r.bookings[0].dayKey, r.bookings[0].timeKey], ['2026-12-09', '14:00']);
  });

  await t('a full day offers the next open times as buttons', async () => {
    const r = rig({ days: [{ offset: 0, date: '2026-12-08', openCodes: [], openLabels: [] }].concat(days.slice(1)) });
    await r.tap('l:en'); await r.tap('g:tour:0');
    const out = await r.tap(dayBtn('Today'));
    assert.ok(r.kb(out).some((b) => b.callback_data === 'tb:2026-12-09:1100'), r.kb(out).map((b) => b.text).join(' | '));
  });

  await t('a clash: the message offers the open times as buttons, plus Pick another time', async () => {
    const r = rig({ conflict: true });
    await r.tap('l:en'); await r.tap('g:tour:0');
    const t1 = await r.tap(dayBtn('Tomorrow'));
    const out = await r.tap(r.kb(t1).find((b) => b.text === '11:00').callback_data);
    const b = r.kb(out);
    assert.ok(b.some((x) => /^tb:/.test(x.callback_data || '')) && b.some((x) => x.text === 'Pick another time'), b.map((x) => x.text).join(' | '));
  });

  await t('Japanese: dates read 12月9日（水）', async () => {
    const r = rig();
    await r.tap('l:jp'); await r.tap('g:tour:0');
    const out = await r.tap(dayBtn('This week'));
    assert.ok(r.kb(out).some((b) => b.text === '12月9日（水） · 11:00'), r.kb(out).map((b) => b.text).join(' | '));
  });

  await t('the REAKH hub reads "16:00", "09:00" and "1100" as those exact slots', async () => {
    const gs = fs.readFileSync(path.join(__dirname, '../../telegram-bot-staging/deploy/cloud/NickReakhBot_Cloud.gs'), 'utf8');
    const slots = gs.match(/const TOUR_TIME_SLOTS = \[[\s\S]*?\];/)[0];
    const fn = gs.match(/function mapHubTimeCode_\(timeKey\) \{[\s\S]*?\n\}/)[0];
    const ctx = {}; vm.createContext(ctx); vm.runInContext(slots.replace('const ', 'var ') + '\n' + fn, ctx);
    assert.deepStrictEqual(['16:00', '09:00', '1100', '14:00', 'afternoon'].map((k) => ctx.mapHubTimeCode_(k)), ['1600', '0900', '1100', '1400', '1400']);
  });

  console.log(`\nRESULTS: ${passed} / ${total} TESTS PASSED (${Math.round((passed / total) * 100)}%)`);
  if (passed !== total) process.exit(1);
})();
