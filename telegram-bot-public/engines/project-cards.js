// The developer project screens shared by @Nick_Cambodia_Bot (bot.js) and @Nick_REAKH_Bot (copied into the Apps
// Script at build time by build-cloud-script.cjs). REAKH must show exactly these screens (Nick, 7 Dec 2026), so both
// bots build the text and buttons here. No Node modules: the caller passes the project engine (engines/project-core.js),
// esc, contactUrl, nickBtn and menuBtn, and may pass fmtMoney (Apps Script uses its own without locale formatting).

const fmtUsdDefault = (n) => '$' + Math.round(n).toLocaleString('en-US');
// Payment plans (Nick, 7 Dec 2026). Every Time Square project: booking $500 or $1,000, SPA 10% or 20%, 1% a month
// (35 or 45 months), then the remaining balance in the final month. Mekong View: 10% SPA, 24 months, 66% remaining.
// Same maths as the VIP desk, and every schedule adds up to the price exactly.
const PLAN_MONTHS = { ts7: 35, ts8: 35, ts9: 45, ts10: 45, ts11: 35, mvt2: 24, mvt6: 24 };
const isTimeSquare = (slug) => /^ts(7|8|9|10|11)$/.test(slug);
// Payment schedules open on 20% SPA where it is offered (Time Square), with one button for 10% (Nick, 8 Dec 2026)
const defaultSpa = (slug) => (isTimeSquare(slug) ? 20 : 10);
const spaOptions = (slug) => (isTimeSquare(slug) ? [10, 20] : [10]);
function paymentPlan(slug, net, spaPct, booking) {
  // The VIP desk maths, to the cent: SPA = price x SPA% less booking, 1% a month, the rest in the final month
  const months = PLAN_MONTHS[slug] || 35;
  const price = Math.max(0, Math.round((Number(net) || 0) * 100) / 100);
  const bk = Math.min(booking || 1000, price);
  const monthly = price / 100;
  const remPct = 100 - spaPct - months;
  return { months, spaPct, booking: bk, spaDue: Math.max(0, (price * spaPct) / 100 - bk), monthly, instTotal: monthly * months, remPct, remaining: Math.max(0, (price * remPct) / 100) };
}
// Whole dollars when there are no cents, else with cents (same as the VIP desk PDF)
function fmtMoneyDefault(n) {
  const num = Math.round((Number(n) || 0) * 100) / 100;
  const whole = Math.abs(num - Math.round(num)) < 0.005;
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 });
}

function createProjectCards(deps) {
  const projEngine = deps.projEngine;
  const esc = deps.esc;
  const contactUrl = deps.contactUrl;
  const nickBtn = deps.nickBtn;
  const menuBtn = deps.menuBtn;
  const fmtUsd = deps.fmtUsd || fmtUsdDefault;
  const fmtMoney = deps.fmtMoney || fmtMoneyDefault;

  // Handover follows the nickcambodia VIP desk (Nick, 7 Dec 2026)
  const PROJECTS = {
    ts7: { title: 'Time Square 7 · Toul Kork', loc: 'Toul Kork, Phnom Penh', handover: 'Q4 2028', price: 'From $78,500 Net ($1,208 / sqm)', campaign: 'Special 1BR Duplex: 40C2 $78.5k, 41B1 & 41E1 $79.5k · 12% + $3,000 duplex promo', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 35 Months @ 1% per month (0% interest)\nRemaining Balance: 55% (or 45% with 20% SPA) in the final month' },
    ts8: { title: 'Time Square 8 · Toul Tompoung', loc: 'Toul Tompoung, Phnom Penh', handover: 'Q4 2028', price: 'From $84,000 Net ($1,400 / sqm)', campaign: '10% + $3k–$5k rebate · Special Units: 37D $84k, 37Q $100k, 46M $103k, 43G $130k', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 35 Months @ 1% per month (0% interest)\nRemaining Balance: 55% (or 45% with 20% SPA) in the final month' },
    ts9: { title: 'Time Square 9 · BKK1', loc: 'BKK1, Phnom Penh', handover: 'Q4 2029', price: 'From $48,450 Net ($1,671 / sqm)', campaign: '10% to 15% + up to $3,000 bonus', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 45 Months @ 1% per month (0% interest)\nRemaining Balance: 45% (or 35% with 20% SPA) in the final month' },
    ts10: { title: 'Time Square 10 · Beachfront', loc: 'Otres Beachfront, Sihanoukville', handover: 'Q4 2029', price: 'From $67,738 Net ($1,042 / sqm)', campaign: '14% developer discount', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 45 Months @ 1% per month (0% interest)\nRemaining Balance: 45% (or 35% with 20% SPA) in the final month' },
    ts11: { title: 'Time Square 11 · BKK3', loc: 'BKK3, Phnom Penh', handover: 'Q4 2030', price: 'From $38,965 Net ($1,299 / sqm)', campaign: '10% developer discount · Last Units: 13S3 $38,965, 9S2 $48,981, 15S5 $49,896, 9C5 $52,479, 36C1 $64,152, 32B2 $67,327, 9A5 $82,000, 10A3 $83,000, 13A5 $83,500', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 35 Months @ 1% per month (0% interest)\nRemaining Balance: 55% (or 45% with 20% SPA) in the final month' },
    mvt2: { title: 'Mekong View 2 · Chroy Changvar', loc: 'Chroy Changvar, Phnom Penh', handover: 'Completed (Ready to Move In)', price: 'From $87,495 Net ($940 / sqm)', campaign: '5% developer discount (or 15% cash discount)', plan: 'Option 1: 10% Down · 24 Months @ 1% per month · 66% Handover\nOption 2: 100% Cash with 15% Discount' },
    mvt6: { title: 'Mekong View 6 · Chroy Changvar', loc: 'Riverfront Chroy Changvar, Phnom Penh', handover: 'Completed (Ready to Move In)', price: 'From $94,810 Net ($1,243 / sqm)', campaign: '5% developer discount (or 15% cash discount)', plan: 'Option 1: 10% Down · 24 Months @ 1% per month · 66% Handover\nOption 2: 100% Cash with 15% Discount' },
  };
  function buildProjectsMenuCard(lang) {
    const isJP = lang === 'jp';
    const text = isJP
      ? '<b>開発プロジェクト一覧</b>\n\n▫️ <i>デベロッパー直接販売物件（無金利分割プラン対応）</i>\n\n詳細・現在の販売状況を見るプロジェクトをお選びください。'
      : '<b>DEVELOPER PROJECTS</b>\n\n▫️ <i>Official developer inventory and 0% interest payment plans in Phnom Penh and Sihanoukville.</i>\n\nSelect a project below to see live sheet availability and pricing.';
    const inline_keyboard = [
      [{ text: 'Time Square 7 (TK) · From $78.5k', callback_data: 'pj:view:ts7' }],
      [{ text: 'Time Square 8 (TTP) · From $84k', callback_data: 'pj:view:ts8' }],
      [{ text: 'Time Square 9 (BKK1) · From $48k', callback_data: 'pj:view:ts9' }],
      [{ text: 'Time Square 10 (Beachfront) · From $67k', callback_data: 'pj:view:ts10' }],
      [{ text: 'Time Square 11 (BKK3) · From $38k', callback_data: 'pj:view:ts11' }],
      [{ text: 'Mekong View 2 · From $87k', callback_data: 'pj:view:mvt2' }],
      [{ text: 'Mekong View 6 · From $94k', callback_data: 'pj:view:mvt6' }],
      [{ text: menuBtn(lang), callback_data: 'm:menu' }],
    ];
    return { text, reply_markup: { inline_keyboard } };
  }
  function buildProjectDetailCard(slug, lang, stats) {
    const p = PROJECTS[slug] || PROJECTS.ts9;
    const isJP = lang === 'jp';
    // Short overview in Nick's own layout (8 Dec 2026): lowest price only, no unit lists or availability counts
    // (the unit buttons show those), Christmas without the date, and the payment plan on 20% SPA.
    // "From" is always the Entry button's price, so the two never disagree (Nick, 8 Dec 2026)
    const anchors = projEngine.getAnchorUnits(slug, stats);
    const entryPrice = anchors.length && anchors[0].unit && anchors[0].unit.netPrice;
    const minPrice = entryPrice ? fmtUsd(entryPrice) : stats && stats.minAvailablePrice ? fmtUsd(stats.minAvailablePrice) : (String(p.price).match(/\$[\d,]+/) || [''])[0];
    const priceLine = isJP ? minPrice + '〜' : 'From ' + minPrice;
    // Christmas comes from templates/promotions.js and disappears by itself after 31 Dec 2026
    const xmas = projEngine.getChristmasPromoInfo ? projEngine.getChristmasPromoInfo(slug) : null;
    const unitList = /Special|Last Type|特別価格/;
    let offers = (p.campaign ? p.campaign.split(' · ') : []);
    if (stats && (stats.maxDiscount > 0 || stats.maxRebate > 0)) {
      offers = [];
      if (stats.maxDiscount > 0) offers.push(isJP ? '最大' + stats.maxDiscount + '%割引' : 'Up to ' + stats.maxDiscount + '% discount');
      const maxReb = Number(stats.maxRebate || 0);
      if (maxReb > 0) offers.push(isJP ? '最大' + fmtUsd(maxReb) + 'キャッシュバック' : 'Up to ' + fmtUsd(maxReb) + ' rebate');
    }
    offers = offers.filter((o) => !unitList.test(o)).map((o) => '▫️ ' + esc(o));
    if (xmas) {
      const full = isJP ? xmas.projJP : xmas.projEN;
      const rest = full.replace(/^[^:：]*[:：]\s*/, '');
      const noS = /S Type|Sタイプ/.test(full);
      offers.push('▫️ <b>' + (isJP ? 'クリスマス特典' + (noS ? '（Sタイプ除く）' : '') : 'Christmas Promo' + (noS ? ' (not S Type)' : '')) + ':</b> ' + esc(rest));
    }
    const offerBlock = offers.length ? '\n\n<blockquote>' + offers.join('\n') + '</blockquote>' : '';
    const months = PLAN_MONTHS[slug] || 35;
    const planRows = isTimeSquare(slug)
      ? (isJP
          ? ['予約金: $1,000〜', 'SPA: 20%', '分割払い: ' + months + 'か月 × 月1%（無金利）', '最終残金: ' + (80 - months) + '%']
          : ['Booking: From $1,000', 'SPA: 20%', 'Installments: ' + months + ' Months @ 1% per month (0% interest)', 'Remaining Balance: ' + (80 - months) + '%'])
      : String(p.plan).split('\n');
    const text = '<b>' + esc(String(p.title).toUpperCase()) + '</b>\n\n'
      + '▫️ <b>' + (isJP ? '所在地' : 'Location') + ':</b> ' + esc(p.loc) + '\n'
      + '▫️ <b>' + (isJP ? '引き渡し' : 'Handover') + ':</b> ' + esc(p.handover) + '\n'
      + '▫️ <b>' + (isJP ? '権利形態' : 'Title') + ':</b> Foreign Freehold Strata Title\n'
      + '▫️ <b>' + (isJP ? '販売価格' : 'Price Range') + ':</b> ' + esc(priceLine)
      + offerBlock + '\n\n'
      + '<blockquote><b>' + (isJP ? '支払いプラン' : 'Payment Plan') + '</b>\n' + planRows.map((l) => '▫️ ' + esc(l)).join('\n') + '</blockquote>';
    const vipUrl = 'https://www.nickcambodia.com/vip-desk/?project=' + encodeURIComponent(slug);
    const inline_keyboard = [];
    anchors.forEach((a) => {
      const uItem = a.unit;
      const sqmTxt = uItem.grossAreaSqm > 0 ? ' · ' + uItem.grossAreaSqm + ' sqm' : '';
      inline_keyboard.push([{
        text: 'Unit ' + uItem.unitCode + sqmTxt + ' · ' + fmtUsd(uItem.netPrice) + ' (' + a.tag + ')',
        callback_data: 'pj:pick:' + slug + ':' + uItem.unitCode,
      }]);
    });
    inline_keyboard.push([
      { text: isJP ? '価格表画像を見る' : 'View Price Sheets', callback_data: 'pj:sheets:' + slug },
      { text: isJP ? '空室一覧' : 'All Units', callback_data: 'pj:units:' + slug },
    ]);
    inline_keyboard.push([
      { text: 'VIP Desk ↗', url: vipUrl },
      { text: isJP ? 'LINEでNickへ ↗' : 'Message Nick ↗', url: contactUrl(lang) },
    ]);
    inline_keyboard.push([{ text: isJP ? 'プロジェクト一覧に戻る' : 'Back to projects', callback_data: 'pj:menu' }]);
    const heroPhoto = projEngine.getHeroPhoto(slug);
    // While Christmas runs, its picture goes with the project picture so the offer lines make sense (Nick, 8 Dec 2026)
    const promoPhoto = xmas && projEngine.getChristmasPromoPhoto ? projEngine.getChristmasPromoPhoto() : null;
    return { text, reply_markup: { inline_keyboard }, heroPhoto, promoPhoto };
  }

  function buildProjectUnitsBrowserCard(slug, lang, stats) {
    const p = PROJECTS[slug] || PROJECTS.ts9;
    const isJP = lang === 'jp';
    const jsonSpecial = projEngine.listAllUnits(slug).filter((x) => x.specialUnitOffer && /avail/i.test(x.status));
    let units = stats && Array.isArray(stats.topUnits) ? stats.topUnits.map((x) => (projEngine.applyPromos ? projEngine.applyPromos(slug, x) : x)) : [];
    if (units.length === 0) {
      units = projEngine.listAllUnits(slug).filter((x) => /avail/i.test(x.status)).sort((a, b) => (a.netPrice || 9999999) - (b.netPrice || 9999999)).slice(0, 8);
    } else if (jsonSpecial.length > 0) {
      const byCode = new Map(jsonSpecial.map((u) => [String(u.unitCode || '').toUpperCase(), u]));
      units.forEach((u) => {
        const k = String(u.unitCode || '').toUpperCase();
        if (!byCode.has(k)) byCode.set(k, u);
      });
      units = [...byCode.values()].sort((a, b) => (a.netPrice || 9999999) - (b.netPrice || 9999999)).slice(0, 8);
    }
    const vipUrl = 'https://www.nickcambodia.com/vip-desk/?project=' + encodeURIComponent(slug);
    if (units.length === 0) {
      return {
        text: '<b>' + esc(p.title) + '</b>\n\n' + (isJP ? '販売中の部屋はVIP DeskまたはNickへお問い合わせください。' : 'View full availability on VIP Desk or ask Nick directly.'),
        reply_markup: {
          inline_keyboard: [
            [{ text: isJP ? 'VIP Deskで全価格表を見る ↗' : 'Open Price List (VIP Desk) ↗', url: vipUrl }],
            [{ text: isJP ? 'LINEでNickへ ↗' : 'Message Nick ↗', url: contactUrl(lang) }],
            [{ text: isJP ? 'プロジェクト詳細へ戻る' : 'Back to project', callback_data: 'pj:view:' + slug }],
          ],
        },
      };
    }
    const rows = units.map((unit) => {
      const areaPart = unit.gross > 0 ? ' · ' + unit.gross + ' sqm' : (unit.net > 0 ? ' · ' + unit.net + ' sqm' : '');
      const bedPart = unit.beds ? ' · ' + unit.beds + 'BR' : '';
      return [{
        text: 'Unit ' + unit.unitCode + ' · ' + fmtUsd(unit.netPrice) + bedPart + areaPart,
        callback_data: 'pj:pick:' + slug + ':' + unit.unitCode,
      }];
    });
    const availCount = stats && stats.available ? stats.available : units.length;
    rows.push([{ text: isJP ? 'VIP Deskで全' + availCount + '戸を見る ↗' : 'View all ' + availCount + ' units in VIP Desk ↗', url: vipUrl }]);
    rows.push([{ text: isJP ? 'プロジェクト詳細へ戻る' : 'Back to project', callback_data: 'pj:view:' + slug }]);
    const sampleCode = esc(units[0].unitCode);
    const text = isJP
      ? '<b>' + esc(p.title) + ' · 販売中ピックアップ（価格順）</b>\n\n部屋をタップすると間取り・<b>PDFお見積書作成</b>ができます。直接番号（例：<code>' + sampleCode + '</code>）を送っても検索できます。'
      : '<b>' + esc(p.title) + ' · Available Units (Lowest Net Price)</b>\n\nTap any unit to view floorplan and <b>VIP PDF Quotation</b>, or type any unit code (e.g. <code>' + sampleCode + '</code>).';
    return { text, reply_markup: { inline_keyboard: rows } };
  }
  function buildSheetUnitCard(unit, lang, admin, showQuoteFiles) {
    const isJP = lang === 'jp';
    const rich = projEngine.findUnit(unit.slug, unit.unitCode, unit);
    const uObj = (rich && rich.unit) || unit;
    const calc = (rich && rich.calc) || projEngine.calculateSchedule(unit.slug, uObj, null);
    const stLower = String(uObj.status || 'Available').toLowerCase();
    const soldBadge = stLower.includes('sold') ? (isJP ? ' (成約済み)' : ' (SOLD)') : stLower.includes('reserv') ? (isJP ? ' (商談中)' : ' (RESERVED)') : '';
    const bedCount = uObj.beds || 1;
    const layoutVal = isJP ? bedCount + 'LDK' : bedCount + ' Bed';
    const typeCol = uObj.column || String(uObj.unitCode || '').replace(/[0-9]/g, '');
    const rawFl = String(uObj.floorLabel || uObj.floor || 'TBD').trim();
    const floorVal = /^\d+$/.test(rawFl) ? rawFl + 'F' : rawFl;
    const areaParts = [];
    if (uObj.gross > 0) areaParts.push(uObj.gross + ' sqm (' + (isJP ? '総面積' : 'Gross') + ')');
    if (uObj.net > 0) areaParts.push(uObj.net + ' sqm (' + (isJP ? '専有面積' : 'Net') + ')');
    const sizeVal = areaParts.join(' · ') || 'See floor plan';
    const rawDisc = uObj.discount > 0 ? (uObj.discount <= 1 ? uObj.discount * 100 : uObj.discount) : calc.discountPercent;
    const discPct = Number(Number(rawDisc || 0).toFixed(2));
    const savedAmt = Math.max(0, (calc.listPrice || 0) - (calc.netPrice || 0));
    const PR = projEngine.promo;
    const cardSlugKey = uObj.slug || unit.slug;
    const discParts = PR
      ? PR.promoDiscountParts(cardSlugKey, uObj, discPct, uObj.rebate, uObj.christmasExtra, isJP)
      : [discPct > 0 ? discPct + '% Off' : '', uObj.rebate > 0 ? fmtUsd(uObj.rebate) + ' Rebate' : ''].filter(Boolean).join(' + ');
    const freeItems = PR ? PR.promoFreeItems(cardSlugKey, uObj, isJP) : '';
    const freeRow = freeItems ? '\n▫️ <b>' + (isJP ? '家電特典' : 'Free') + ':</b> ' + esc(freeItems) : '';
    const discRow = (savedAmt > 0 || discParts)
      ? '\n▫️ <b>' + (isJP ? '割引・特典' : 'Discount') + ':</b> ' + (savedAmt > 0 ? fmtUsd(savedAmt) + (isJP ? ' 割引' : ' Saved') : '') + (discParts ? (savedAmt > 0 ? ' (' + discParts + ')' : discParts) : '')
      : (uObj.specialUnitOffer ? '\n▫️ <b>' + (isJP ? '特別価格' : 'Special Offer') + ':</b> ' + (isJP ? '最終特別価格（限定住戸）' : 'Final Special Unit Price') : '');
    const ppsqmVal = uObj.ppsqm > 0 ? uObj.ppsqm : (uObj.gross > 0 && calc.netPrice > 0 ? Math.round(calc.netPrice / uObj.gross) : 0);
    const ppsqm = ppsqmVal > 0 ? ' (' + fmtUsd(ppsqmVal) + ' / sqm)' : '';
    const projMeta = PROJECTS[uObj.slug] || PROJECTS[unit.slug];
    const projTitle = ((projMeta && projMeta.title.split(' · ')[0]) || uObj.tabName || unit.tabName || '').replace(/\s*\(.*\)/, '').toUpperCase();
    const cardSlug = uObj.slug || unit.slug;
    const pp = paymentPlan(cardSlug, calc.netPrice || uObj.netPrice, defaultSpa(cardSlug));
    const feeBlock = (uObj.slug === 'mvt2' || uObj.slug === 'mvt6')
      ? '\n\n<blockquote><b>' + (isJP ? '管理費・駐車場' : 'Building Fees') + ':</b>\n▫️ Management: $0.70 / sqm\n▫️ Parking: $25 / car / mo</blockquote>'
      : '';
    const xmasUnit = projEngine.getChristmasPromoInfo ? projEngine.getChristmasPromoInfo(uObj.slug, uObj) : null;
    const xmasRow = xmasUnit && (isJP ? xmasUnit.noteJP : xmasUnit.noteEN)
      ? '\n\n▫️ <b>' + (isJP ? 'クリスマス特典' : 'Christmas Offer') + ':</b> ' + esc(isJP ? xmasUnit.noteJP : xmasUnit.noteEN)
      : '';
    const text = '<b>' + esc(projTitle) + ' · UNIT ' + esc(uObj.unitCode) + soldBadge + '</b>\n\n'
      + '<b>' + (isJP ? '住戸概要:' : 'Unit Overview:') + '</b>\n'
      + '▫️ <b>' + (isJP ? '間取り' : 'Layout') + ':</b> ' + esc(layoutVal) + '\n'
      + (typeCol ? '▫️ <b>' + (isJP ? 'タイプ' : 'Type') + ':</b> ' + esc(typeCol) + '\n' : '')
      + '▫️ <b>' + (isJP ? '階数' : 'Floor') + ':</b> ' + esc(floorVal) + '\n'
      + '▫️ <b>' + (isJP ? '面積' : 'Size') + ':</b> ' + esc(sizeVal) + '\n'
      + '▫️ <b>' + (isJP ? '引き渡し' : 'Handover') + ':</b> ' + esc((projMeta && projMeta.handover) || 'Q4 2027') + '\n'
      + '▫️ <b>' + (isJP ? '権利形態' : 'Title') + ':</b> Foreign Freehold Strata Title\n'
      + '▫️ <b>' + (isJP ? '最終価格' : 'Final Price') + ':</b> ' + fmtUsd(calc.netPrice || uObj.netPrice) + ' Net' + ppsqm + discRow + freeRow + xmasRow + '\n\n'
      + '<blockquote><b>' + (isJP ? 'お支払いプラン' : 'Payment Plan') + ':</b>\n'
      + (isJP
        ? '▫️ 予約金: ' + fmtMoney(pp.booking) + '\n'
          + '▫️ SPA（' + pp.spaPct + '%・予約金差引）: ' + fmtMoney(pp.spaDue) + '\n'
          + '▫️ 分割払い: 月々' + fmtMoney(pp.monthly) + ' × ' + pp.months + 'か月\n'
          + '▫️ 最終お支払い（' + pp.remPct + '%）: ' + fmtMoney(pp.remaining)
        : '▫️ Booking: ' + fmtMoney(pp.booking) + '\n'
          + '▫️ SPA (' + pp.spaPct + '% - booking): ' + fmtMoney(pp.spaDue) + '\n'
          + '▫️ Installments: ' + fmtMoney(pp.monthly) + ' x ' + pp.months + ' Months\n'
          + '▫️ Final Payment (' + pp.remPct + '%): ' + fmtMoney(pp.remaining))
      + '</blockquote>' + feeBlock;
    const shortProj = (uObj.slug || 'project').toUpperCase();
    const kb = [
      [
        { text: isJP ? 'VIP PDF見積書' : 'Get VIP PDF Quotation', callback_data: 'qtpdf:' + uObj.slug + ':' + uObj.unitCode },
        { text: isJP ? 'LINEでNickへ ↗' : 'Message Nick ↗', url: contactUrl(lang) },
      ],
      [
        { text: isJP ? '内覧を予約する' : 'Book Private Tour', callback_data: 'g:tour:0' },
        { text: isJP ? '« ' + shortProj + 'に戻る' : '« Back to ' + shortProj, callback_data: 'pj:view:' + uObj.slug },
      ],
    ];
    if (admin) {
      kb.push([
        { text: 'Set Available', callback_data: 'hu:' + uObj.slug + ':' + uObj.unitCode + ':Available' },
        { text: 'Set Reserved', callback_data: 'hu:' + uObj.slug + ':' + uObj.unitCode + ':Reserved' },
        { text: 'Set Sold', callback_data: 'hu:' + uObj.slug + ':' + uObj.unitCode + ':Sold' },
      ]);
    }
    const layoutPhoto = projEngine.getUnitLayoutPhoto(uObj.slug, uObj);
    // the card mentions the Christmas offer: its picture goes with the layout (Nick, 7 Dec 2026)
    const promoPhoto = xmasRow && projEngine.getChristmasPromoPhoto ? projEngine.getChristmasPromoPhoto() : null;
    return { text, reply_markup: { inline_keyboard: kb }, layoutPhoto, promoPhoto };
  }
  // The text payment schedule: every SPA option of the project, the same numbers as the VIP desk.
  // Sent for the qt: button (the REAKH style text quotation), and instead of the PDF if the PDF cannot be made.
  function buildUnitQuotationCard(unit, lang, spaPick) {
    const isJP = lang === 'jp';
    const spa = spaOptions(unit.slug).includes(Number(spaPick)) ? Number(spaPick) : defaultSpa(unit.slug);
    const otherSpa = spaOptions(unit.slug).find((x) => x !== spa);
    const net = Math.round(Number(unit.netPrice || unit.listPrice || 0));
    const projTitle = (PROJECTS[unit.slug] && PROJECTS[unit.slug].title.split(' · ')[0]) || unit.tabName;
    const areaStr = [unit.gross > 0 ? unit.gross + ' sqm ' + (isJP ? '総面積' : 'gross') : '', unit.net > 0 ? unit.net + ' sqm ' + (isJP ? '専有面積' : 'net') : ''].filter(Boolean).join(' · ') || 'See floor plan';
    const ts = isTimeSquare(unit.slug);
    const blocks = [spa].map(() => {
      const p = paymentPlan(unit.slug, net, spa);
      return isJP
        ? '<blockquote><b>SPA ' + spa + '%プラン</b>\n'
          + '① 予約金: ' + fmtMoney(p.booking) + '\n'
          + '② SPA（' + spa + '%・予約金差引）: ' + fmtMoney(p.spaDue) + '\n'
          + '③ 分割払い: ' + p.months + 'か月 × 月々' + fmtMoney(p.monthly) + '（計 ' + fmtMoney(p.instTotal) + '）\n'
          + '④ 残金（' + p.remPct + '%・最終月）: ' + fmtMoney(p.remaining) + '</blockquote>'
        : '<blockquote><b>' + spa + '% SPA plan</b>\n'
          + '① Booking: ' + fmtMoney(p.booking) + '\n'
          + '② SPA (' + spa + '% less booking): ' + fmtMoney(p.spaDue) + '\n'
          + '③ Installments: ' + p.months + ' × ' + fmtMoney(p.monthly) + ' / mo (' + fmtMoney(p.instTotal) + ')\n'
          + '④ Remaining Balance (' + p.remPct + '%, final month): ' + fmtMoney(p.remaining) + '</blockquote>';
    }).join('\n');
    const foot = isJP
      ? (ts ? '予約金は$500または$1,000。SPAのお支払いが同額増減し、合計は変わりません。\n' : '') + '無金利の分割プラン・銀行審査不要。合計 ' + fmtUsd(net) + '。'
      : (ts ? 'Booking can be $500 or $1,000: the SPA payment moves by the same amount and the total stays the same.\n' : '') + '0% developer financing, no bank approval. Total ' + fmtUsd(net) + '.';
    const text = (isJP ? '<b>お支払いスケジュール</b>\n' : '<b>PAYMENT SCHEDULE</b>\n')
      + '<b>' + esc(projTitle) + ' · ' + (isJP ? '' : 'Unit ') + esc(unit.unitCode) + '</b> (' + esc(areaStr) + ')\n'
      + '▫️ <b>' + (isJP ? '最終価格' : 'Net Price') + ':</b> ' + fmtUsd(net) + '\n\n'
      + blocks + '\n<i>' + foot + '</i>';
    const kb = [
      ...(otherSpa ? [[{ text: isJP ? 'SPA ' + otherSpa + '%プランを見る' : 'View ' + otherSpa + '% SPA plan', callback_data: 'qt:' + unit.slug + ':' + unit.unitCode + ':' + otherSpa }]] : []),
      [{ text: nickBtn(lang) + ' ↗', url: contactUrl(lang) }],
      [{ text: isJP ? '« 物件詳細に戻る' : '« Back to unit', callback_data: 'pj:pick:' + unit.slug + ':' + unit.unitCode }],
      [{ text: menuBtn(lang), callback_data: 'm:menu' }],
    ];
    return { text, reply_markup: { inline_keyboard: kb } };
  }
  const projBtnLabel = (l) => (l === 'jp' ? '開発プロジェクト一覧' : l === 'kh' ? 'គម្រោងអភិវឌ្ឍន៍' : 'Developer projects');

  // Price sheets: the developer pictures one by one with their captions; the buttons sit under the last one
  function buildSheetsMessages(slug, lang) {
    const p = PROJECTS[slug] || PROJECTS.ts9;
    const sheets = projEngine.getPriceListPhotos(slug);
    if (sheets.length === 0) {
      const vipUrl = 'https://www.nickcambodia.com/vip-desk/?project=' + encodeURIComponent(slug);
      return {
        photos: [],
        text: '<b>' + esc(p.title) + '</b>\n\n' + (lang === 'jp' ? '最新の価格表はVIP Deskでご覧いただけます。' : 'View the latest developer price sheets on VIP Desk.'),
        reply_markup: { inline_keyboard: [[{ text: lang === 'jp' ? 'VIP Deskで開く ↗' : 'Open VIP Desk ↗', url: vipUrl }], [{ text: lang === 'jp' ? 'プロジェクト詳細' : '« Back to Project', callback_data: 'pj:view:' + slug }]] },
      };
    }
    return {
      photos: sheets.map((file, i) => {
        const cap = projEngine.getSheetCaption
          ? projEngine.getSheetCaption(file, lang, p.title, i, sheets.length)
          : '<b>' + esc(p.title.split(' · ')[0]) + ' · ' + (lang === 'jp' ? '公式価格表' : 'DEVELOPER PRICE SHEET') + (sheets.length > 1 ? ' (' + (i + 1) + '/' + sheets.length + ')' : '') + '</b>';
        const m = { photo: file, caption: cap };
        if (i === sheets.length - 1) {
          m.reply_markup = { inline_keyboard: [[{ text: lang === 'jp' ? 'プロジェクト詳細に戻る' : '« Back to Project', callback_data: 'pj:view:' + slug }], [{ text: lang === 'jp' ? 'プロジェクト一覧' : 'All Projects', callback_data: 'pj:menu' }]] };
        }
        return m;
      }),
    };
  }

  // The caption and buttons under the VIP PDF quotation; Payment Schedule is offered only here (Nick, 7 Dec 2026)
  function buildQuotationReply(slug, picked, gen, lang) {
    const isJP = lang === 'jp';
    const projMeta = PROJECTS[slug] || PROJECTS.ts9;
    const projTitle = ((gen.project && gen.project.name) || projMeta.title.split(' · ')[0]).replace(/\s*\(.*\)/, '').toUpperCase();
    const calc = gen.calc || projEngine.calculateSchedule(slug, picked, gen.project);
    const bedLbl = isJP ? (picked.beds || 1) + 'LDK' : (picked.beds || 1) + ' Bed';
    const sizeLbl = picked.gross > 0 ? picked.gross + ' sqm (' + (isJP ? '総面積' : 'Gross') + ')' : 'See floor plan';
    const handoverLbl = (projMeta && projMeta.handover) || 'Q4 2027';
    const PRq = projEngine.promo;
    const qUnit = (gen && gen.unit) || picked;
    const discParts = PRq
      ? PRq.promoDiscountParts(slug, qUnit, calc.discountPercent, calc.cashRebateUsd, calc.christmasExtra, isJP)
      : [calc.discountPercent > 0 ? calc.discountPercent + '% Off' : '', picked.rebate > 0 ? fmtUsd(picked.rebate) + ' Rebate' : ''].filter(Boolean).join(' + ');
    const discRow = calc.discountAmount > 0
      ? '▫️ <b>' + (isJP ? '割引・特典' : 'Discount') + ':</b> ' + fmtUsd(calc.discountAmount) + (isJP ? ' 割引' : ' Saved') + (discParts ? ' (' + discParts + ')' : '') + '\n'
      : '';
    const untilRow = Number(calc.christmasExtra) > 0 && PRq
      ? '▫️ <b>' + (isJP ? 'クリスマス限定' : 'Christmas price valid until') + ':</b> ' + PRq.promoValidUntil(isJP) + '\n'
      : '';
    // Layout Nick chose (8 Dec 2026): facts, then the discount and Christmas date in a quote block
    const offer = (discRow + untilRow).replace(/\n$/, '');
    const cap = '<b>' + esc(projTitle) + ' · UNIT ' + esc(picked.unitCode) + '</b>\n\n'
      + '▫️ <b>' + (isJP ? '間取り' : 'Layout') + ':</b> ' + esc(bedLbl) + '\n'
      + '▫️ <b>' + (isJP ? '面積' : 'Size') + ':</b> ' + esc(sizeLbl) + '\n'
      + '▫️ <b>' + (isJP ? '引き渡し' : 'Handover') + ':</b> ' + esc(handoverLbl) + '\n'
      + '▫️ <b>' + (isJP ? '最終価格' : 'Final Price') + ':</b> ' + fmtUsd(calc.netPrice) + ' USD'
      + (offer ? '\n\n<blockquote>' + offer + '</blockquote>' : '');
    const projDisplay = ((gen.project && gen.project.name) || projMeta.title.split(' · ')[0]).replace(/\s*\(.*\)/, '');
    const kb = [
      [{ text: nickBtn(lang) + ' ↗', url: contactUrl(lang) }],
      [{ text: isJP ? '« ' + projDisplay + 'に戻る' : '« Back to ' + projDisplay, callback_data: 'pj:view:' + slug }],
      [{ text: isJP ? 'お支払いスケジュール' : 'Payment Schedule', callback_data: 'qt:' + slug + ':' + picked.unitCode }],
    ];
    return { caption: cap, reply_markup: { inline_keyboard: kb } };
  }

  // The buttons under the payment schedule PDF (and its text fallback)
  function buildScheduleKeyboard(slug, unitCode, lang, spa) {
    const isJP = lang === 'jp';
    const otherSpa = spaOptions(slug).find((x) => x !== spa);
    return [
      ...(otherSpa ? [[{ text: isJP ? 'SPA ' + otherSpa + '%のスケジュール' : 'View ' + otherSpa + '% SPA schedule', callback_data: 'qt:' + slug + ':' + unitCode + ':' + otherSpa }]] : []),
      [{ text: nickBtn(lang) + ' ↗', url: contactUrl(lang) }],
      [{ text: isJP ? '« 物件詳細に戻る' : '« Back to unit', callback_data: 'pj:pick:' + slug + ':' + unitCode }],
    ];
  }

  // The caption under the payment schedule PDF (gen = generateScheduleFile result). Layout Nick chose (8 Dec 2026):
  // amounts only (the dates are in the PDF), total in a quote block
  function buildScheduleCaption(gen, slug, unitCode, lang) {
    const isJP = lang === 'jp';
    const sc = gen.schedule;
    const head = '<b>' + esc(String(gen.projName || slug).toUpperCase()) + ' · UNIT ' + esc(unitCode) + '</b>\n\n';
    return isJP
      ? head + '<b>お支払いスケジュール</b>\n'
        + '▫️ 予約金: ' + fmtMoney(sc.booking) + '\n'
        + '▫️ SPA（' + sc.spaPct + '%・予約金差引）: ' + fmtMoney(sc.spaNet) + '\n'
        + '▫️ 分割払い: 月々' + fmtMoney(sc.monthly) + ' × ' + sc.months + 'か月\n'
        + '▫️ 最終お支払い（' + sc.remPct + '%）: ' + fmtMoney(sc.finalAmt) + '\n\n'
        + '<blockquote>▫️ 合計 ' + fmtMoney(sc.total) + '</blockquote>'
      : head + '<b>Payment Schedule</b>\n'
        + '▫️ Booking: ' + fmtMoney(sc.booking) + '\n'
        + '▫️ SPA (' + sc.spaPct + '% - booking): ' + fmtMoney(sc.spaNet) + '\n'
        + '▫️ Installments: ' + fmtMoney(sc.monthly) + ' x ' + sc.months + ' Months\n'
        + '▫️ Final Payment (' + sc.remPct + '%): ' + fmtMoney(sc.finalAmt) + '\n\n'
        + '<blockquote>▫️ Total ' + fmtMoney(sc.total) + '</blockquote>';
  }

  return {
    PROJECTS,
    projBtnLabel,
    buildProjectsMenuCard,
    buildProjectDetailCard,
    buildProjectUnitsBrowserCard,
    buildSheetUnitCard,
    buildUnitQuotationCard,
    buildSheetsMessages,
    buildQuotationReply,
    buildScheduleKeyboard,
    buildScheduleCaption,
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createProjectCards, fmtUsd: fmtUsdDefault, fmtMoney: fmtMoneyDefault, paymentPlan, PLAN_MONTHS, isTimeSquare, defaultSpa, spaOptions };
}
