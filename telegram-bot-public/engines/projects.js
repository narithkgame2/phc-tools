const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');
const { createProjectCore, SLUG_TO_ID, DEFAULT_SCHEDULES } = require('./project-core.js');

function resolveDir(custom, candidates) {
  if (custom) return custom;
  for (const dir of candidates) if (fs.existsSync(dir)) return dir;
  return candidates[0];
}

// Quotations and schedules open on 20% SPA for Time Square, 10% elsewhere (Nick, 8 Dec 2026); same rule as project-cards.js
function defaultSpaPct(slug) { return /^ts(7|8|9|10|11)$/.test(String(slug || '').toLowerCase()) ? 20 : 10; }

function createProjectEngine(opts = {}) {
  const dataDir = resolveDir(opts.dataDir, [
    path.join(__dirname, '..', 'data', 'projects'),
    path.join(__dirname, '..', '..', 'data', 'projects'),
  ]);
  const assetsDir = resolveDir(opts.assetsDir, [
    path.join(__dirname, '..', 'assets', 'projects'),
    path.join(__dirname, '..', '..', 'assets', 'projects'),
  ]);
  const templatesDir = resolveDir(opts.templatesDir, [
    path.join(__dirname, '..', 'templates'),
    path.join(__dirname, '..', '..', 'templates'),
  ]);
  const chromePath = opts.chromePath || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  const tmpDir = opts.tmpDir || '/tmp';
  const cache = {};
  // Promotions with an end date (templates/promotions.js): the clock decides, so they stop by themselves (Nick, 7 Dec 2026)
  const nowMs = () => Number(typeof opts.now === 'function' ? opts.now() : Date.now());
  const PR = require(path.join(templatesDir, 'promotions.js'));

  function existingAsset(rel) {
    if (!rel) return null;
    const full = path.join(assetsDir, rel);
    return fs.existsSync(full) ? full : null;
  }

  function loadProject(slug) {
    const key = String(slug || '').toLowerCase();
    const id = SLUG_TO_ID[key] || key;
    if (cache[key]) return cache[key];
    const file = path.join(dataDir, id + '.json');
    if (!fs.existsSync(file)) return null;
    try {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      cache[key] = parsed;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  const core = createProjectCore({ loadProject, existingAsset, PR, nowMs });
  const { listAllUnits, calculateSchedule, findUnit, getHeroPhoto, getPriceListPhotos, getSheetCaption, getUnitLayoutPhoto, getAnchorUnits, filterExploreUnits, getChristmasPromoInfo, getChristmasPromoPhoto, applyPromos } = core;

  function renderQuotationHtml(slug, unitCode, options = {}) {
    const found = findUnit(slug, unitCode, options.hubMatch);
    if (!found) return null;
    const tplPath = path.join(templatesDir, 'buyer-quotation.js');
    if (!fs.existsSync(tplPath)) return null;
    delete require.cache[require.resolve(tplPath)];
    const { renderBuyerQuotationHTML } = require(tplPath);
    const safeClient = String(options.clientName || (options.lang === 'jp' ? 'お客様' : 'Valued Client'));
    const langCode = options.lang === 'jp' ? 'ja' : 'en';
    const html = renderBuyerQuotationHTML(found.project, found.unit, found.calc, Object.assign({}, options, {
      lang: langCode,
      clientName: safeClient,
    }));
    return { html, project: found.project, unit: found.unit, calc: found.calc };
  }

  function runChrome(args) {
    return new Promise((resolve, reject) => {
      if (!fs.existsSync(chromePath)) return reject(new Error('Google Chrome binary not found'));
      execFile(chromePath, args, { timeout: 25000 }, (err) => (err ? reject(err) : resolve()));
    });
  }

  // The VIP desk's own PDFs from the print helper (print-service in the nickcambodia repo), the same as @Nick_REAKH_Bot
  // (Nick, 8 Dec 2026). Needs PRINT_KEY in ~/.phc-secrets/nick-cambodia-bot.env; without it, or if the helper fails,
  // the bot makes its own PDF as before.
  const PRINT_URL = opts.printUrl || process.env.PRINT_URL || 'https://nick-print.vercel.app/api/print';
  const printKey = () => String(opts.printKey || process.env.PRINT_KEY || '').trim();
  // File names Nick chose: "TS9 35X1 - Quotation.pdf", "TS9 35X1 - Payment Schedule (JP).pdf"
  const docName = (slug, unitCode, kind, lang) => {
    const clean = (v) => String(v || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    return clean(slug) + ' ' + clean(unitCode) + ' - ' + kind + (lang === 'jp' ? ' (JP)' : '') + '.pdf';
  };
  async function printDesk(slug, unitCode, doc, options, kind) {
    const key = printKey();
    if (!key) return null;
    const doFetch = opts.fetchImpl || fetch;
    const res = await doFetch(PRINT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-print-key': key },
      body: JSON.stringify({ project: slug, unit: unitCode, doc, lang: options.lang === 'jp' ? 'ja' : 'en', client: options.clientName || '', spa: options.spaPct || defaultSpaPct(slug) }),
      signal: AbortSignal.timeout(60000),
    });
    const type = String((res.headers && res.headers.get && res.headers.get('content-type')) || '');
    if (!res.ok || type.indexOf('pdf') === -1) throw new Error('Print helper ' + res.status);
    const buf = Buffer.from(await res.arrayBuffer());
    const dir = fs.mkdtempSync(path.join(tmpDir, 'nick-print-'));
    const fileName = docName(slug, unitCode, kind, options.lang);
    const outPath = path.join(dir, fileName);
    fs.writeFileSync(outPath, buf);
    return { path: outPath, fileName };
  }

  async function generateQuotationFile(kind, slug, unitCode, options = {}) {
    const isPdf = kind === 'pdf';
    const rendered = renderQuotationHtml(slug, unitCode, Object.assign({}, options, { forImage: !isPdf }));
    if (!rendered) throw new Error('Unit not found for quotation');
    const safeSlug = String(slug || 'proj').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    const safeUnit = String(unitCode || 'unit').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = `VIP_Quotation_${safeSlug}_${safeUnit}.${isPdf ? 'pdf' : 'png'}`;
    const outPath = path.join(tmpDir, fileName);

    if (isPdf && typeof opts.generatePdf === 'function') {
      return opts.generatePdf({ rendered, outPath, fileName, slug, unitCode, options });
    }
    if (isPdf && printKey()) {
      try {
        const printed = await printDesk(slug, (rendered.unit && rendered.unit.unitCode) || unitCode, 'quotation', options, 'Quotation');
        if (printed) return Object.assign(printed, { project: rendered.project, unit: rendered.unit, calc: rendered.calc });
      } catch (e) {
        if (typeof opts.onError === 'function') opts.onError(e);
      }
    }
    if (!isPdf && typeof opts.generateImage === 'function') {
      return opts.generateImage({ rendered, outPath, fileName, slug, unitCode, options });
    }

    const htmlPath = path.join(tmpDir, `VIP_Quotation_${safeSlug}_${safeUnit}_${isPdf ? 'pdf' : 'img'}.html`);
    fs.writeFileSync(htmlPath, rendered.html, 'utf8');
    const common = [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--disable-crashpad',
      '--disable-features=Crashpad',
      '--crash-dumps-dir=/tmp',
      '--user-data-dir=/tmp/c_data_nick',
    ];
    if (isPdf) {
      await runChrome(common.concat(['--no-pdf-header-footer', `--print-to-pdf=${outPath}`, `file://${htmlPath}`]));
    } else {
      await runChrome(common.concat(['--hide-scrollbars', '--force-device-scale-factor=2', '--window-size=820,825', `--screenshot=${outPath}`, `file://${htmlPath}`]));
    }
    return { path: outPath, fileName, project: rendered.project, unit: rendered.unit, calc: rendered.calc };
  }

  // The dated month by month schedule as a PDF, the same document as the VIP desk "Payment Schedule" (Nick, 7 Dec 2026)
  async function generateScheduleFile(slug, unitCode, options = {}) {
    const found = findUnit(slug, unitCode, options.hubMatch);
    if (!found) throw new Error('Unit not found for schedule');
    const tplPath = path.join(templatesDir, 'payment-schedule.js');
    delete require.cache[require.resolve(tplPath)];
    const PS = require(tplPath);
    const key = String(slug || '').toLowerCase();
    const isJa = options.lang === 'jp';
    const u = found.unit;
    const net = Number(found.calc && found.calc.netPrice) || Number(u.netPrice) || 0;
    const months = Number(options.months) || (DEFAULT_SCHEDULES[key] && DEFAULT_SCHEDULES[key].durationMonths) || 35;
    const schedule = PS.buildPaymentSchedule({ net, spaPct: options.spaPct || defaultSpaPct(key), months, booking: 1000, slug: key, lang: isJa ? 'ja' : 'en' });
    const beds = Number(u.beds) || 1;
    const bedLbl = isJa ? beds + 'LDK' : beds + ' Bed';
    const type = String(u.column || String(u.unitCode || '').replace(/^\d+/, '') || '').toUpperCase();
    const gross = Number(u.grossAreaSqm || u.gross) || 0;
    const fl = String(u.floorLabel || u.floor || '').trim();
    const detail = [bedLbl, gross > 0 ? gross + ' sqm' : '', fl ? (isJa ? fl.replace(/F$/i, '') + '階' : 'Floor ' + (/^\d+$/.test(fl) ? fl + 'F' : fl)) : ''].filter(Boolean).join(' · ');
    const projName = ((found.project && found.project.name) || key.toUpperCase()).replace(/\s*\(.*\)/, '');
    const html = PS.renderPaymentScheduleHtml({ lang: isJa ? 'ja' : 'en', projName, unitCode: u.unitCode, badge: bedLbl + ' · Type ' + type, detail, client: options.clientName, schedule });
    const safeSlug = key.replace(/[^a-z0-9]/g, '').toUpperCase();
    const safeUnit = String(u.unitCode || 'unit').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = 'Payment_Schedule_' + safeSlug + '_' + safeUnit + '_SPA' + schedule.spaPct + '.pdf';
    const outPath = path.join(tmpDir, fileName);
    if (typeof opts.generatePdf === 'function') {
      const res = await opts.generatePdf({ rendered: { html }, outPath, fileName, slug, unitCode, options });
      return Object.assign({ schedule, projName }, res);
    }
    if (printKey()) {
      try {
        const printed = await printDesk(key, u.unitCode || unitCode, 'schedule', Object.assign({}, options, { spaPct: schedule.spaPct }), 'Payment Schedule');
        if (printed) return Object.assign({ schedule, projName, unit: u }, printed);
      } catch (e) {
        if (typeof opts.onError === 'function') opts.onError(e);
      }
    }
    const htmlPath = outPath.replace(/\.pdf$/, '.html');
    fs.writeFileSync(htmlPath, html, 'utf8');
    await runChrome(['--headless', '--disable-gpu', '--no-sandbox', '--disable-crashpad', '--disable-features=Crashpad', '--crash-dumps-dir=/tmp', '--user-data-dir=/tmp/c_data_nick', '--no-pdf-header-footer', '--print-to-pdf=' + outPath, 'file://' + htmlPath]);
    return { path: outPath, fileName, schedule, projName, unit: u };
  }

  return {
    SLUG_TO_ID,
    loadProject,
    listAllUnits,
    calculateSchedule,
    findUnit,
    getHeroPhoto,
    getPriceListPhotos,
    getSheetCaption,
    getUnitLayoutPhoto,
    getAnchorUnits,
    filterExploreUnits,
    getChristmasPromoInfo,
    getChristmasPromoPhoto,
    applyPromos,
    promo: PR,
    nowMs,
    generateScheduleFile,
    renderQuotationHtml,
    generateQuotationPdf: (slug, unitCode, options) => generateQuotationFile('pdf', slug, unitCode, options),
    generateQuotationImage: (slug, unitCode, options) => generateQuotationFile('image', slug, unitCode, options),
  };
}

module.exports = { createProjectEngine, SLUG_TO_ID };
