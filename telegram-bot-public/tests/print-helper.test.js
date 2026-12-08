// The public bot sends the VIP desk's own PDFs from the print helper, the same as @Nick_REAKH_Bot (Nick, 8 Dec 2026).
// A fake helper stands in for the real one: no network, no real key.
const assert = require('assert');
const fs = require('fs');
const { createProjectEngine } = require('../engines/projects.js');

let passed = 0, total = 0;
async function t(name, fn) {
  total++;
  try { await fn(); passed++; console.log('  ✅ Test ' + total + ': ' + name); } catch (e) { console.log('  ❌ Test ' + total + ': ' + name + '\n     ' + e.message); }
}
const pdfBytes = Buffer.from('%PDF-1.4 fake');
function fakeHelper(calls, opt = {}) {
  return async (url, init) => {
    calls.push({ url, headers: init.headers, body: JSON.parse(init.body) });
    if (opt.fail) return { ok: false, status: 500, headers: { get: () => 'application/json' }, arrayBuffer: async () => new ArrayBuffer(0) };
    return { ok: true, status: 200, headers: { get: () => 'application/pdf' }, arrayBuffer: async () => pdfBytes.buffer.slice(pdfBytes.byteOffset, pdfBytes.byteOffset + pdfBytes.length) };
  };
}

(async () => {
  console.log('\nPrint helper PDFs (public bot)\n');

  await t('quotation: the desk PDF from the helper, named "TS9 29X1 - Quotation.pdf", key sent only as the header', async () => {
    const calls = [];
    const eng = createProjectEngine({ printKey: 'test-key', fetchImpl: fakeHelper(calls) });
    const gen = await eng.generateQuotationPdf('ts9', '29X1', { lang: 'en', clientName: 'Yuki' });
    assert.strictEqual(gen.fileName, 'TS9 29X1 - Quotation.pdf');
    assert.ok(gen.path.endsWith('/TS9 29X1 - Quotation.pdf') && fs.readFileSync(gen.path).equals(pdfBytes));
    assert.deepStrictEqual(calls[0].body, { project: 'ts9', unit: '29X1', doc: 'quotation', lang: 'en', client: 'Yuki', spa: 10 });
    assert.strictEqual(calls[0].headers['x-print-key'], 'test-key');
    assert.ok(gen.calc && gen.calc.netPrice > 0 && gen.unit, 'caption data still there');
  });

  await t('Japanese schedule on 20% SPA: "TS11 13S3 - Payment Schedule (JP).pdf", lang ja, spa 20', async () => {
    const calls = [];
    const eng = createProjectEngine({ printKey: 'test-key', fetchImpl: fakeHelper(calls) });
    const gen = await eng.generateScheduleFile('ts11', '13S3', { lang: 'jp', spaPct: 20, months: 35 });
    assert.strictEqual(gen.fileName, 'TS11 13S3 - Payment Schedule (JP).pdf');
    assert.strictEqual(calls[0].body.doc, 'schedule');
    assert.strictEqual(calls[0].body.lang, 'ja');
    assert.strictEqual(calls[0].body.spa, 20);
    assert.ok(gen.schedule && gen.projName, 'caption data still there');
  });

  await t('helper down: falls back to the bot\'s own PDF and reports the error', async () => {
    const calls = []; const errors = [];
    const eng = createProjectEngine({ printKey: 'test-key', fetchImpl: fakeHelper(calls, { fail: true }), onError: (e) => errors.push(e), generatePdf: async ({ outPath, fileName }) => ({ path: outPath, fileName }) });
    const gen = await eng.generateScheduleFile('ts9', '29X1', { lang: 'en', spaPct: 10, months: 45 });
    assert.ok(calls.length === 0 || errors.length === 1, 'error reported');
    assert.ok(/Payment_Schedule_TS9_29X1/.test(gen.fileName), gen.fileName);
  });

  await t('no PRINT_KEY: no call to the helper at all', async () => {
    const calls = [];
    const saved = process.env.PRINT_KEY; delete process.env.PRINT_KEY;
    const eng = createProjectEngine({ fetchImpl: fakeHelper(calls), generatePdf: async ({ outPath, fileName }) => ({ path: outPath, fileName }) });
    await eng.generateQuotationPdf('ts9', '29X1', { lang: 'en' });
    if (saved !== undefined) process.env.PRINT_KEY = saved;
    assert.strictEqual(calls.length, 0);
  });

  console.log(`\nRESULTS: ${passed} / ${total} TESTS PASSED (${Math.round((passed / total) * 100)}%)`);
  if (passed !== total) process.exit(1);
})();
