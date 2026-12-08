// Christmas promotion ends by itself (Nick, 7 Dec 2026): until 31 Dec 2026 the unit card, the PDF quotation and the
// payment schedule use the price with the Christmas $1,000; from 1 Jan 2027 (Phnom Penh time) the normal price returns
// and every Christmas line and picture disappears. Drives the real bot screen by screen on three dates.
const assert = require('assert');
const { createBot } = require('../bot.js');
const { createProjectEngine } = require('../engines/projects.js');
const flow = require('../config/flow.json');

let passed = 0, total = 0;
async function t(name, fn) {
  total++;
  try { await fn(); passed++; console.log(`  ✅ Test ${total}: ${name}`); }
  catch (e) { console.log(`  ❌ Test ${total}: ${name}\n     ${e.message}`); }
}

const ICT = (s) => Date.parse(s + '+07:00');
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;

function rig(nowIso, lang) {
  const nowMs = ICT(nowIso);
  const pdfs = [];
  const projects = createProjectEngine({
    now: () => nowMs,
    generatePdf: async ({ rendered, outPath, fileName }) => {
      pdfs.push(rendered.html);
      return { path: outPath, fileName, project: rendered.project, unit: rendered.unit, calc: rendered.calc };
    },
  });
  const sent = [], db = {};
  const api = async (m, b) => { sent.push({ method: m, body: b }); return { ok: true, result: { message_id: sent.length } }; };
  const store = { get: (k) => db[String(k)], set: (k, v) => { db[String(k)] = JSON.parse(JSON.stringify(v)); }, delete: (k) => { delete db[String(k)]; } };
  const bot = createBot({ api, store, flow, nickId: '353195979', projects, now: () => nowMs });
  const client = { id: 9401, first_name: 'Ken', language_code: lang === 'jp' ? 'ja' : 'en' };
  let n = 100;
  const tap = async (data) => {
    sent.length = 0;
    await bot.handleUpdate({ update_id: ++n, callback_query: { id: 'c' + n, from: client, data, message: { message_id: 2, chat: { id: client.id, type: 'private' } } } });
    return sent.slice();
  };
  return { tap, pdfs, lang };
}
const plain = (s) => String(s || '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&');
const cardOf = (out) => {
  const m = out.find((s) => (s.method === 'sendMessage' || s.method === 'sendPhoto') && /UNIT 29X1/.test((s.body.text || s.body.caption || '')));
  return m ? plain(m.body.text || m.body.caption) : '';
};

(async () => {
  for (const when of ['2026-12-07T10:00:00', '2026-12-31T23:59:00']) {
    await t('Christmas running (' + when + ' Phnom Penh): 29X1 card, project page, price sheets, PDF quotation, schedule', async () => {
      const r = rig(when, 'en');
      await r.tap('l:en');

      // project page: hero photo, short Christmas line (no date, Nick 8 Dec 2026), TS9 has no Buy 5 exclusion, no disclaimer, no emoji buttons
      let out = await r.tap('pj:view:ts9');
      const pvAlbum = out.find((s) => s.method === 'sendMediaGroup');
      const pv = out.find((s) => s.method === 'sendMessage' && /TIME SQUARE 9/.test(s.body.text || ''));
      assert.ok(pvAlbum && pvAlbum.body.media.length === 2 && /christmas/i.test(pvAlbum.body.media[1].media) && pv, 'project page: project picture and Christmas picture as one album, then the card');
      const pvTxt = plain(pv.body.text);
      assert.ok(/Christmas Promo: Type X \(20F\+\) extra \$1,000 off · Buy 3 units extra 3% off · Buy 5 units extra 5% off/.test(pvTxt), pvTxt);
      assert.ok(!/excl\. Type X|Yields and prices|future income/.test(pvTxt), 'no invented exclusion, no disclaimer');
      assert.ok(!EMOJI.test(JSON.stringify(pv.body.reply_markup)), 'no emoji in project buttons');
      out = await r.tap('pj:view:ts11');
      assert.ok(/Christmas Promo \(not S Type\): Type A3 and A5 10% \+ \$3,000 off with TV, 3 air conditioners and fridge · Buy 3 units extra 3% off · Buy 5 units extra 5% off/.test(plain(out.find((s) => s.method === 'sendMessage' && /TIME SQUARE 11/.test(s.body.text || '')).body.text)));

      // price sheets: the Christmas picture is there with its end date; the Type X flyer shows $3,000 bonus and the Christmas extra
      out = await r.tap('pj:sheets:ts9');
      const pics = out.filter((s) => s.method === 'sendPhoto');
      const xmasPic = pics.find((s) => /time-square-christmas-promo\.jpg/.test(s.body.photo));
      assert.ok(xmasPic && /Christmas offers until 31 Dec 2026\./.test(plain(xmasPic.body.caption)), 'Christmas picture with its end date');
      const xPic = pics.find((s) => /TS9_Type_X_Flyer_Promo/.test(s.body.photo));
      assert.ok(xPic && /Floors 20F to 38F: 15% OFF \+ \$3,000 Bonus \+ Free TV, Refrigerator & Washing Machine/.test(plain(xPic.body.caption)) && /Christmas: 20F\+ extra \$1,000 OFF \(until 31 Dec 2026\)/.test(plain(xPic.body.caption)), plain(xPic.body.caption));

      // unit card: layout + Christmas picture as an album, then the card with the Christmas price
      out = await r.tap('pj:pick:ts9:29X1');
      const album = out.find((s) => s.method === 'sendMediaGroup');
      assert.ok(album && album.body.media.length === 2 && /time-square-christmas-promo\.jpg/.test(album.body.media[1].media), 'layout and Christmas picture together');
      const card = cardOf(out);
      assert.ok(card.includes('Type: X1'), 'Type X1');
      assert.ok(card.includes('Final Price: $73,928 Net ($1,719 / sqm)'), card);
      assert.ok(card.includes('Discount: $17,752 Saved (15% Off + $3,000 Bonus + $1,000 Christmas)'), card);
      assert.ok(card.includes('Free: TV, Refrigerator & Washing Machine'), card);
      assert.ok(card.includes('Christmas Offer: Extra $1,000 Off (TS9 Type X 20F+), included in the price above. Valid until 31 Dec 2026.'), card);
      assert.ok(card.includes('SPA (10% - booking): $6,392.80'), card);
      const kb = JSON.stringify(out.find((s) => s.body && s.body.reply_markup && /qtpdf/.test(JSON.stringify(s.body.reply_markup))).body.reply_markup);
      assert.ok(kb.indexOf('Get VIP PDF Quotation') > -1 && kb.indexOf('"Payment Schedule"') === -1, 'unit card offers the quotation, not the schedule');

      // PDF quotation: same price, the split and the end date in the caption and in the PDF
      out = await r.tap('qtpdf:ts9:29X1');
      const doc = out.find((s) => s.method === 'sendDocument');
      const cap = plain(doc.body.caption);
      assert.ok(cap.includes('Final Price: $73,928 USD') && cap.includes('Discount: $17,752 Saved (15% Off + $3,000 Bonus + $1,000 Christmas)') && cap.includes('Christmas price valid until: 31 Dec 2026'), cap);
      assert.ok(JSON.stringify(doc.body.reply_markup).includes('"Payment Schedule","callback_data":"qt:ts9:29X1"'), 'Payment Schedule only under the quotation');
      const html = r.pdfs[r.pdfs.length - 1];
      assert.ok(html.includes('$73,928') && html.includes('15% Off + $3,000 Bonus + $1,000 Christmas') && html.includes('Christmas price valid until 31 Dec 2026'), 'PDF shows the same price and the date');

      // payment schedule PDF: same total
      out = await r.tap('qt:ts9:29X1');
      assert.ok(plain(out.find((s) => s.method === 'sendDocument').body.caption).includes('Total $73,928'), 'schedule total matches');

      // a low floor Type X keeps the normal price and only shows Buy 3 / Buy 5; TS11 S Type shows no Christmas at all
      out = await r.tap('pj:pick:ts9:5X1');
      const low = plain((out.find((s) => /UNIT 5X1/.test(s.body.text || s.body.caption || '')) || { body: {} }).body.text || (out.find((s) => /UNIT 5X1/.test(s.body.caption || '')) || { body: {} }).body.caption);
      assert.ok(/Christmas Offer: Buy 3 extra 3% off · Buy 5 extra 5% off\. Valid until 31 Dec 2026\./.test(low) && !/\$1,000 Christmas|Free:/.test(low), low);
      out = await r.tap('pj:pick:ts11:13S3');
      const s3 = out.find((s) => /UNIT 13S3/.test(s.body.text || s.body.caption || ''));
      assert.ok(s3 && !/Christmas/.test(plain(s3.body.text || s3.body.caption)) && !out.some((s) => s.method === 'sendMediaGroup'), 'S Type: no Christmas line, no album');
    });
  }

  await t('Christmas over (1 Jan 2027 00:00 Phnom Penh): normal price, no Christmas line, no Christmas picture anywhere', async () => {
    const r = rig('2027-01-01T00:00:00', 'en');
    await r.tap('l:en');
    let out = await r.tap('pj:view:ts9');
    assert.ok(!/Christmas/i.test(plain(out.find((s) => s.method === 'sendPhoto').body.caption)), 'project page without Christmas');
    out = await r.tap('pj:sheets:ts9');
    assert.ok(!out.some((s) => /christmas/i.test(s.body.photo || '')), 'no Christmas picture in the price sheets');
    const xPic = out.find((s) => /TS9_Type_X_Flyer_Promo/.test(s.body.photo || ''));
    assert.ok(xPic && !/Christmas/.test(plain(xPic.body.caption)) && /15% OFF \+ \$3,000 Bonus/.test(plain(xPic.body.caption)));
    out = await r.tap('pj:pick:ts9:29X1');
    assert.ok(!out.some((s) => s.method === 'sendMediaGroup'), 'only the layout picture');
    const card = cardOf(out);
    assert.ok(card.includes('Final Price: $74,928 Net') && card.includes('Discount: $16,752 Saved (15% Off + $3,000 Bonus)') && card.includes('SPA (10% - booking): $6,492.80'), card);
    assert.ok(card.includes('Free: TV, Refrigerator & Washing Machine') && !/Christmas/.test(card), card);
    out = await r.tap('qtpdf:ts9:29X1');
    const cap = plain(out.find((s) => s.method === 'sendDocument').body.caption);
    assert.ok(cap.includes('Final Price: $74,928 USD') && !/Christmas/.test(cap), cap);
    const html = r.pdfs[r.pdfs.length - 1];
    assert.ok(html.includes('$74,928') && !/Christmas/.test(html), 'PDF without Christmas');
    out = await r.tap('qt:ts9:29X1');
    assert.ok(plain(out.find((s) => s.method === 'sendDocument').body.caption).includes('Total $74,928'));
  });

  await t('Japanese unit card on 7 Dec shows the same numbers and the end date', async () => {
    const r = rig('2026-12-07T10:00:00', 'jp');
    await r.tap('l:jp');
    const card = cardOf(await r.tap('pj:pick:ts9:29X1'));
    assert.ok(card.includes('最終価格: $73,928 Net'), card);
    assert.ok(card.includes('$17,752 割引 (15%OFF ＋ ボーナス$3,000 ＋ クリスマス$1,000)'), card);
    assert.ok(card.includes('家電特典: テレビ・冷蔵庫・洗濯機'), card);
    assert.ok(card.includes('クリスマス特典: TS9 Type X（20階以上）さらに$1,000OFF、上記価格に反映済み。2026年12月31日まで。'), card);
    assert.ok(card.includes('SPA（10%・予約金差引）: $6,392.80'), card);
  });

  console.log(`\nRESULTS: ${passed} / ${total} TESTS PASSED (${Math.round((passed / total) * 100)}%)`);
  if (passed !== total) process.exit(1);
})();
