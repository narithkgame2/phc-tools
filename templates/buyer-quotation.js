/**
 * NICK CAMBODIA · VIP BUYER QUOTATION TEMPLATE
 * Exact visual match to Nick Cambodia VIP Sales Desk (nickcambodia.com/vip-desk)
 * Brand Fonts: Shippori Mincho + Plus Jakarta Sans + Noto Sans JP
 * Single Source of Truth for both Web Sales Desk and Telegram PDF / Image Quotations.
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.renderBuyerQuotationHTML = factory().renderBuyerQuotationHTML;
  }
}(typeof self !== 'undefined' ? self : this, function () {

  // Grouped by hand (no locale), so Apps Script prints the same text as Node: $73,928.00
  function fUSD(n) {
    const cents = Math.round((Number(n) || 0) * 100);
    const neg = cents < 0;
    const abs = Math.abs(cents);
    const whole = String(Math.floor(abs / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return (neg ? '-$' : '$') + whole + '.' + String(abs % 100).padStart(2, '0');
  }

  // Whole dollars grouped by hand ("3,000"), the same text toLocaleString('en-US') gives in Node
  function fGrp(n) {
    const v = Number(n) || 0;
    if (Math.round(v) !== v) return v.toLocaleString('en-US');
    return (v < 0 ? '-' : '') + String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatPct(p) {
    const n = Number(p) || 0;
    return Number.isInteger(n) ? `${n}%` : `${n.toFixed(1)}%`;
  }

  function roundelSvg(isJa) {
    const textTag = isJa
      ? `<text x="625" y="1112" text-anchor="middle" font-family="'Noto Sans JP','Hiragino Sans',sans-serif" font-weight="700" font-size="215" fill="#fff" letter-spacing="14">日本語</text>`
      : '';
    return `<div style="width:40px;height:40px;border-radius:50%;overflow:hidden;flex-shrink:0;"><svg viewBox="0 0 1250 1250" xmlns="http://www.w3.org/2000/svg">
      <defs><clipPath id="lc_vip"><circle cx="625" cy="625" r="612"/></clipPath></defs>
      <g clip-path="url(#lc_vip)"><rect width="1250" height="1250" fill="#073642"/></g>
      <g transform="translate(0 105)">
        <g fill="none" stroke="#86BE3F" stroke-width="38" stroke-linecap="butt" stroke-linejoin="miter">
          <path d="M 362 652 A 315 315 0 1 1 925 582"/>
          <path d="M 912 636 A 315 315 0 0 1 418 718"/>
          <path d="M 452 488 L 628 312 L 804 488"/>
          <path d="M 480 505 L 480 648 L 362 648"/>
          <path d="M 776 505 L 776 648 L 912 648"/>
        </g>
        <g fill="#86BE3F">
          <path d="M 628 212 L 660 318 L 596 318 Z"/>
          <path d="M 404 520 Q 402 470 424 438 Q 440 470 452 488 L 470 505 L 418 540 Z"/>
          <path d="M 846 520 Q 848 470 826 438 Q 810 470 798 488 L 780 505 L 832 540 Z"/>
        </g>
      </g>${textTag}
    </svg></div>`;
  }

  function renderBuyerQuotationHTML(project, unit, calculation, options = {}) {
    const lang = options.lang || 'en';
    const isJa = lang === 'ja' || lang === 'jp';
    const forImage = Boolean(options.forImage);
    const clientName = escHtml(options.clientName || (isJa ? 'お客様' : 'Valued Client'));

    // Project metadata
    const rawProjId = String(project.projectId || project.id || '').toLowerCase();
    const isTS9 = rawProjId === 'ts9' || rawProjId === 'time-square-9' || (project.name && project.name.includes('9'));
    const isTS10 = rawProjId === 'ts10' || rawProjId === 'time-square-10' || (project.name && project.name.includes('10'));
    const isMvt = rawProjId.startsWith('mvt') || rawProjId.startsWith('mekong-view');
    const projName = escHtml((project.name || project.projectName || (isTS9 ? 'Time Square 9' : 'Time Square')).replace(/\s*\(.*\)/, '').toUpperCase());
    const cityLabel = isTS10 ? 'SIHANOUKVILLE' : 'PHNOM PENH';
    const distRaw = (project.location && project.location.district) ? project.location.district.toUpperCase() : (isTS9 ? 'BKK1' : 'CHAMKARMON');
    const projLoc = escHtml(distRaw.includes(cityLabel) ? distRaw : `${cityLabel}, ${distRaw}`);

    // Unit specifications
    const unitCode = escHtml(unit.unitCode || '39A');
    const grossVal = Number(unit.grossAreaSqm || unit.gross || calculation.grossAreaSqm || (unit.grossSize ? parseInt(unit.grossSize, 10) : 65));
    const netVal = Number(unit.netAreaSqm || unit.net || (unit.netSize ? parseInt(unit.netSize, 10) : 0));

    let bedLabel = unit.bedrooms ? `${unit.bedrooms} Bed` : (grossVal >= 120 ? '3 Bed' : '1 Bed');
    if (typeof unit.bedrooms === 'string' && unit.bedrooms.includes('Bed')) bedLabel = unit.bedrooms;
    if (isJa) bedLabel = bedLabel.replace(' Bed', 'LDK').replace(' Beds', 'LDK');

    const rawCol = unit.column || (unit.unitCode ? String(unit.unitCode).replace(/[0-9]/g, '') : 'A');
    const typeLabel = escHtml(unit.unitType && !/residences/i.test(unit.unitType) ? unit.unitType : `Type ${rawCol || 'A'}`);
    const floorNum = parseInt(unit.floor, 10) || 0;
    const floorLabel = unit.floor ? `Floor ${escHtml(String(unit.floor).replace(/F$/i, ''))}F` : '';
    const zoneLabel = floorNum >= 35 ? (isJa ? '高層階' : 'High Zone') : (floorNum >= 20 ? (isJa ? '中層階' : 'Mid Zone') : '');

    let oriLabel = unit.orientation || '';
    if (!oriLabel && isTS9) {
      if (rawCol === 'A') oriLabel = 'South-East (Street 51)';
      else if (rawCol === 'B') oriLabel = 'East Facing (Street 51)';
      else if (rawCol === 'C') oriLabel = 'North-East (Street 278 & 51)';
    }

    const grossText = grossVal > 0 ? (isJa ? `総面積: ${grossVal} sqm` : `Gross Size: ${grossVal} sqm`) : '';
    const netText = netVal > 0 ? (isJa ? `専有面積: ${netVal} sqm` : `Net Size: ${netVal} sqm`) : '';
    const metaBits = [floorLabel, zoneLabel, escHtml(oriLabel), grossText, netText].filter(Boolean).join(' · ');

    // Pricing
    const netPrice = Math.round(Number(calculation.netPrice || unit.netPrice || unit.price || unit.listPrice || 0));
    const listPrice = Math.round(Number(unit.listPrice || calculation.listPrice || netPrice));
    const discountAmt = Math.max(0, Number(calculation.discountAmount !== undefined ? calculation.discountAmount : (listPrice - netPrice)));

    // Payment schedule aligned with VIP Desk
    const sched = calculation.schedule || {};
    const bookingDeposit = Number(sched.bookingDeposit || 1000);
    const downPaymentPct = Number(calculation.downPaymentPercent || sched.downPaymentPercent || 10);
    const downPaymentTotal = Math.round(netPrice * (downPaymentPct / 100));
    const downPaymentDue = Math.max(0, downPaymentTotal - bookingDeposit);

    const durationMonths = Number(sched.durationMonths || (isMvt ? 24 : 38));
    const monthlyPct = Number(sched.monthlyPercent ? (sched.monthlyPercent * durationMonths) : durationMonths);
    const totalInstallments = Math.round(netPrice * (monthlyPct / 100));
    const monthlyInstallment = Math.round(totalInstallments / durationMonths);

    const handoverPct = Math.max(0, 100 - downPaymentPct - monthlyPct);
    const handoverBalance = Math.max(0, netPrice - downPaymentTotal - totalInstallments);

    const today = escHtml(options.issueDate || new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));

    // VIP Desk localized labels
    const agencyName = isJa ? 'NICK | カンボジア不動産投資' : 'NICK | Cambodia Property Investment';
    const agencyTagline = isJa ? '買う前に、正しく比較しましょう' : 'Compare with real numbers before you buy';
    const issueLabel = isJa ? '発行日 / Issue Date' : 'ISSUE DATE';
    const docTitle = isJa ? 'お見積書 / Buyer Quotation' : 'Buyer Quotation';
    const prepForLabel = isJa ? 'ご提案先 / PREPARED FOR' : 'PREPARED FOR';

    const listLbl = isJa ? '定価 (List Price)' : 'LIST PRICE';
    const saveLbl = isJa ? '割引額 (You Save)' : 'YOU SAVE';
    const finalLbl = isJa ? '最終販売価格 (Final Price)' : 'FINAL PRICE';
    const discPct = Number(calculation.discountPercent || 0);
    const rebateUsd = Number(calculation.cashRebateUsd || 0);
    // Bonus or Rebate as on the developer flyer, plus a running promotion with its last day (templates/promotions.js)
    const xmasUsd = Number(calculation.christmasExtra || 0);
    const rebateWord = (isJa ? calculation.rebateLabelJP : calculation.rebateLabel) || (isJa ? 'キャッシュバック' : 'Rebate');
    const saveTags = [
      discPct > 0 ? (isJa ? `${discPct}%OFF` : `${discPct}% Off`) : '',
      rebateUsd > 0 ? (isJa ? `${rebateWord}$${fGrp(rebateUsd)}` : `$${fGrp(rebateUsd)} ${rebateWord}`) : '',
      xmasUsd > 0 ? (isJa ? `クリスマス$${fGrp(xmasUsd)}` : `$${fGrp(xmasUsd)} Christmas`) : '',
    ].filter(Boolean).join(isJa ? ' ＋ ' : ' + ');
    const promoUntil = xmasUsd > 0 ? (isJa ? calculation.promoValidUntilJP : calculation.promoValidUntil) : '';

    const schHeading = isJa ? 'お支払いスケジュール / PAYMENT SCHEDULE' : 'PAYMENT SCHEDULE';
    const colStage = isJa ? '支払い項目 (STAGE)' : 'STAGE';
    const colAmt = isJa ? '金額 (USD)' : 'AMOUNT (USD)';

    const row1Title = isJa ? '予約金 (Booking Fee)' : 'Booking Fee';
    const row1Sub = isJa ? '予約時にお支払い' : 'Upon reservation';
    const row2Title = isJa ? `契約頭金 SPA (${formatPct(downPaymentPct)})` : `SPA (${formatPct(downPaymentPct)})`;
    const row2Sub = isJa ? `予約金を充当 · 差引支払額 ${fUSD(downPaymentDue)}` : `Less booking: Net ${fUSD(downPaymentDue)}`;
    const row3Title = isJa
      ? (isMvt ? '月々分割払い (0%金利 · 24ヶ月)' : `月々分割払い (${formatPct(monthlyPct)})`)
      : (isMvt ? 'Monthly Instalments (0% Interest)' : `Installments (${formatPct(monthlyPct)})`);
    const row3Sub = isJa ? `${durationMonths}ヶ月 × ${fUSD(monthlyInstallment)} / 月` : `${durationMonths} months x ${fUSD(monthlyInstallment)} / month`;
    // Time Square projects: the balance is due in the final month right after the last installment, not at handover
    // (Nick, 7 Dec 2026). Mekong View keeps its own plan.
    const row4Title = isMvt
      ? (isJa ? `引渡時残金 (${formatPct(handoverPct)})` : `Handover (${formatPct(handoverPct)})`)
      : (isJa ? `残金 (${formatPct(handoverPct)}・最終月)` : `Remaining Balance (${formatPct(handoverPct)})`);
    const row4Sub = isMvt
      ? (isJa ? '物件完成・鍵の引渡時' : 'Upon key collection')
      : (isJa ? `最終分割払い（${durationMonths}回目）の翌月` : `Final month, after installment ${durationMonths}`);
    const totTitle = isJa ? 'ご購入総額 (Total Purchase Price)' : 'Total Purchase Price';
    const totSub = isJa ? '100% 物件取得総額' : '100% full acquisition price';

    const promoBanner = saveTags
      ? `<div class="promo-strip"><span style="font-weight:700;color:#073642;">${escHtml(saveTags)}</span><span style="color:#8A9A9D;">·</span><span>${isJa ? 'デベロッパー承認条件に基づきます' : 'Subject to developer confirmation'}</span>${promoUntil ? `<span style="color:#8A9A9D;">·</span><span>${isJa ? 'クリスマス価格は' + escHtml(promoUntil) + 'まで' : 'Christmas price valid until ' + escHtml(promoUntil)}</span>` : ''}</div>`
      : '';
    const footerName = isJa ? 'Nick' : 'N I C K';
    const footerSubline = isJa ? 'カンボジア不動産アドバイザー · 公式LINE: @615ueovq' : 'Cambodia Property Advisor';

    // @Nick_REAKH_Bot (Apps Script) turns this HTML into a PDF with Google's converter, which ignores flex, grid,
    // CSS variables, web fonts and inline SVG. options.pdfConverter gives the same document as plain tables with the
    // same numbers and words (Nick, 7 Dec 2026). The default layout above is unchanged.
    if (options.pdfConverter) {
      const navy = '#073642', gold = '#9E8052', tx2 = '#55686C', tx3 = '#8A9A9D', grn = '#15803d', cream = '#FAF8F5', line = '#E2DDD2';
      const font = "'Plus Jakarta Sans','Noto Sans JP','Hiragino Sans',Arial,sans-serif";
      const serif = "'Shippori Mincho','Noto Serif JP',Georgia,serif";
      const cell = 'font-size:10.5px;padding:7px 10px;border-bottom:1px solid ' + line + ';color:' + navy + ';vertical-align:middle;';
      const row = (num, title, sub, pct, amt, bold) => '<tr>'
        + '<td style="' + cell + 'text-align:center;font-weight:700;width:36px;">' + num + '</td>'
        + '<td style="' + cell + '"><div style="font-size:11px;font-weight:600;">' + title + '</div><div style="font-size:9px;color:' + tx3 + ';margin-top:1px;">' + sub + '</div></td>'
        + '<td style="' + cell + 'text-align:center;width:68px;' + (pct === '—' ? 'color:' + tx3 + ';' : 'font-weight:600;') + '">' + pct + '</td>'
        + '<td style="' + cell + 'text-align:right;width:132px;font-size:11.5px;font-weight:' + (bold ? '700' : '600') + ';">' + amt + '</td></tr>';
      const th = 'background:' + navy + ';color:#ffffff;font-size:9px;font-weight:600;letter-spacing:0.9px;padding:7px 10px;';
      const promoT = saveTags
        ? '<div style="padding:7px 12px;background:#F6F1E8;border:1px solid #DCCDB3;font-size:9.5px;color:#7a5c1a;margin-bottom:10px;">'
          + '<b style="color:' + navy + ';">' + escHtml(saveTags) + '</b> · ' + (isJa ? 'デベロッパー承認条件に基づきます' : 'Subject to developer confirmation')
          + (promoUntil ? ' · ' + (isJa ? 'クリスマス価格は' + escHtml(promoUntil) + 'まで' : 'Christmas price valid until ' + escHtml(promoUntil)) : '')
          + '</div>'
        : '';
      return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4 portrait;margin:10mm 12mm 10mm;}'
        + 'body{margin:0;font-family:' + font + ';color:' + navy + ';}table{border-collapse:collapse;width:100%;}</style></head><body>'
        + '<table style="border-bottom:2px solid ' + gold + ';margin-bottom:15px;"><tr>'
        + '<td style="padding:0 0 10px 0;vertical-align:middle;"><div style="font-family:' + serif + ';font-size:15.5px;font-weight:700;">' + agencyName + '</div>'
        + '<div style="font-size:9.5px;color:' + tx2 + ';margin-top:2px;">' + agencyTagline + '</div></td>'
        + '<td style="padding:0 0 10px 0;text-align:right;vertical-align:top;"><div style="font-size:8px;letter-spacing:1.4px;color:' + tx3 + ';font-weight:700;">' + issueLabel + '</div>'
        + '<div style="font-size:11px;font-weight:600;margin-top:2px;">' + today + '</div></td></tr></table>'
        + '<table style="margin-bottom:18px;"><tr><td style="background:' + navy + ';color:#ffffff;text-align:center;padding:34px 10px;font-size:24px;font-weight:600;font-style:italic;">' + docTitle + '</td></tr></table>'
        + '<div style="font-family:' + serif + ';font-size:22px;font-weight:700;letter-spacing:1.8px;">' + projName + '</div>'
        + '<div style="font-size:10px;letter-spacing:2.2px;color:' + tx3 + ';margin-bottom:12px;">' + projLoc + '</div>'
        + '<table style="background:' + cream + ';border:1px solid ' + line + ';border-left:3px solid ' + gold + ';margin-bottom:12px;"><tr>'
        + '<td style="padding:11px 16px;vertical-align:middle;"><div style="font-size:25px;font-weight:800;">' + unitCode + '</div>'
        + '<div style="margin:4px 0 3px;"><span style="background:' + navy + ';color:' + cream + ';font-size:10.5px;font-weight:700;padding:3px 10px;">' + escHtml(bedLabel) + ' · ' + typeLabel + '</span></div>'
        + (metaBits ? '<div style="font-size:9.5px;color:' + tx2 + ';margin-top:3px;">' + metaBits + '</div>' : '') + '</td>'
        + '<td style="padding:11px 16px;text-align:right;vertical-align:middle;"><div style="font-size:8px;letter-spacing:1.4px;color:' + tx3 + ';margin-bottom:2px;">' + prepForLabel + '</div>'
        + '<div style="font-weight:700;font-size:15.5px;">' + clientName + '</div></td></tr></table>'
        + '<table style="margin:12px 0 14px;"><tr>'
        + '<td style="width:33%;background:' + cream + ';border:1px solid ' + line + ';padding:12px 10px;text-align:center;"><div style="font-size:8.5px;letter-spacing:1.2px;color:' + tx3 + ';font-weight:600;margin-bottom:5px;">' + listLbl + '</div>'
        + '<div style="font-size:16.5px;font-weight:700;color:' + tx2 + ';text-decoration:line-through;">' + fUSD(listPrice) + '</div></td>'
        + '<td style="width:4px;"></td>'
        + '<td style="width:33%;background:' + cream + ';border:1px solid ' + line + ';padding:12px 10px;text-align:center;"><div style="font-size:8.5px;letter-spacing:1.2px;color:' + tx3 + ';font-weight:600;margin-bottom:5px;">' + saveLbl + '</div>'
        + '<div style="font-size:16.5px;font-weight:700;color:' + grn + ';">' + fUSD(discountAmt) + '</div></td>'
        + '<td style="width:4px;"></td>'
        + '<td style="width:33%;background:' + navy + ';border:1px solid ' + navy + ';padding:12px 10px;text-align:center;"><div style="font-size:8.5px;letter-spacing:1.2px;color:#DCD8D0;font-weight:600;margin-bottom:5px;">' + finalLbl + '</div>'
        + '<div style="font-size:18px;font-weight:800;color:' + cream + ';">' + fUSD(netPrice) + '</div></td></tr></table>'
        + '<div style="font-size:9.5px;letter-spacing:1.8px;color:' + gold + ';font-weight:700;margin:12px 0 8px;border-bottom:1px solid ' + line + ';padding-bottom:4px;">' + schHeading + '</div>'
        + '<table style="border:1px solid ' + line + ';margin-bottom:10px;"><tr>'
        + '<th style="' + th + 'width:36px;text-align:center;">#</th><th style="' + th + 'text-align:left;">' + colStage + '</th>'
        + '<th style="' + th + 'width:68px;text-align:center;">%</th><th style="' + th + 'width:132px;text-align:right;">' + colAmt + '</th></tr>'
        + row(1, row1Title, row1Sub, '—', fUSD(bookingDeposit), false)
        + row(2, row2Title, row2Sub, formatPct(downPaymentPct), fUSD(downPaymentTotal), false)
        + row(3, row3Title, row3Sub, formatPct(monthlyPct), fUSD(totalInstallments), true)
        + row(4, row4Title, row4Sub, formatPct(handoverPct), fUSD(handoverBalance), false)
        + '<tr style="background:' + cream + ';border-top:1.5px solid ' + gold + ';"><td style="' + cell + '"></td>'
        + '<td style="' + cell + '"><div style="font-size:11.5px;font-weight:700;">' + totTitle + '</div><div style="font-size:9px;color:' + tx3 + ';margin-top:1px;">' + totSub + '</div></td>'
        + '<td style="' + cell + 'text-align:center;font-weight:700;">100%</td>'
        + '<td style="' + cell + 'text-align:right;font-size:13px;font-weight:800;">' + fUSD(netPrice) + '</td></tr></table>'
        + promoT
        + '<div style="text-align:center;margin-top:16px;"><div style="color:' + gold + ';font-size:9px;margin-bottom:5px;">———  ◆  ———</div>'
        + '<div style="font-family:' + serif + ';font-size:15px;font-weight:700;letter-spacing:3px;">' + footerName + '</div>'
        + '<div style="font-size:9px;color:' + tx2 + ';margin-top:2px;">' + footerSubline + '</div></div>'
        + '</body></html>';
    }

    return `<!DOCTYPE html>
<html>
<head>
<meta charset='utf-8'>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&family=Noto+Sans+JP:wght@400;500;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Shippori+Mincho:wght@600;700&display=swap" rel="stylesheet">
<style>
@page { size: A4 portrait; margin: 10mm 12mm 10mm; }
* { box-sizing: border-box; margin: 0; padding: 0; }
:root { --navy:#073642; --gold:#9E8052; --tx2:#55686C; --tx3:#8A9A9D; --grn:#15803d; }
body {
  background: #ffffff;
  color: var(--navy);
  font-family: 'Plus Jakarta Sans', 'Noto Sans JP', -apple-system, BlinkMacSystemFont, sans-serif;
  -webkit-font-smoothing: antialiased;
  -webkit-print-color-adjust: exact !important;
  print-color-adjust: exact !important;
  ${forImage ? 'width: 820px; padding: 24px 30px 20px;' : 'padding: 6px 4px;'}
}
.lh { display:flex; justify-content:space-between; align-items:flex-start; border-bottom:2px solid var(--gold); padding-bottom:10px; margin-bottom:${forImage ? '12px' : '15px'}; }
.agency-name { font-family:'Shippori Mincho','Noto Sans JP',Georgia,serif; font-size:15.5px; font-weight:700; color:var(--navy); letter-spacing:0.03em; line-height:1.3; }
.agency-sub { font-size:9.5px; color:var(--tx2); letter-spacing:0.04em; margin-top:2px; }
.banner {
  width:100%; height:${forImage ? '78px' : '110px'};
  background:linear-gradient(135deg,#04232B,#073642);
  border-radius:8px; display:flex; align-items:center; justify-content:center;
  margin-bottom:${forImage ? '14px' : '18px'}; position:relative; overflow:hidden;
}
.banner::before {
  content:''; position:absolute; inset:0;
  background-image:repeating-linear-gradient(45deg,rgba(200,164,90,0.07) 0,rgba(200,164,90,0.07) 1px,transparent 0,transparent 36px);
}
.banner-txt { font-family:'Plus Jakarta Sans','Noto Sans JP',sans-serif; font-size:${forImage ? '22px' : '24px'}; font-weight:600; color:#ffffff; font-style:italic; position:relative; z-index:2; letter-spacing:0.5px; }
.proj-title { font-family:'Shippori Mincho',Georgia,serif; font-size:22px; font-weight:700; color:var(--navy); letter-spacing:1.8px; text-transform:uppercase; margin-bottom:2px; }
.proj-sub { font-size:10px; letter-spacing:2.2px; color:var(--tx3); text-transform:uppercase; margin-bottom:12px; }
.badge-box {
  background:#FAF8F5; border:1px solid #E2DDD2; border-left:3px solid var(--gold); border-radius:6px;
  padding:11px 16px; display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;
}
.unit-id { font-size:25px; font-weight:800; color:var(--navy); line-height:1.1; }
.pill { display:inline-block; background:var(--navy); color:#FAF8F5; font-size:10.5px; font-weight:700; letter-spacing:0.5px; padding:3px 10px; border-radius:20px; margin:4px 0 3px; }
.unit-specs { font-size:9.5px; color:var(--tx2); margin-top:3px; line-height:1.45; }
.prep-lbl { font-size:8px; letter-spacing:1.4px; color:var(--tx3); text-transform:uppercase; margin-bottom:2px; }
.prep-val { font-weight:700; color:var(--navy); font-size:15.5px; line-height:1.25; }
.price-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin:12px 0 14px; }
.price-box { background:#FAF8F5; border:1px solid #E2DDD2; border-radius:8px; padding:12px 10px; text-align:center; }
.price-box-navy { background:var(--navy); border:1px solid var(--navy); border-radius:8px; padding:12px 10px; text-align:center; }
.price-lbl { font-size:8.5px; letter-spacing:1.2px; text-transform:uppercase; color:var(--tx3); font-weight:600; margin-bottom:5px; }
.price-lbl-gold { font-size:8.5px; letter-spacing:1.2px; text-transform:uppercase; color:rgba(250,248,245,0.78); font-weight:600; margin-bottom:5px; }
.price-val-list { font-family:'Inter',sans-serif; font-size:16.5px; font-weight:700; color:var(--tx2); text-decoration:line-through; text-decoration-color:rgba(14,30,53,0.35); }
.price-val-save { font-family:'Inter',sans-serif; font-size:16.5px; font-weight:700; color:var(--grn); }
.price-val-final { font-family:'Inter',sans-serif; font-size:18px; font-weight:800; color:#FAF8F5; }
.sec-hdr { font-size:9.5px; letter-spacing:1.8px; text-transform:uppercase; color:var(--gold); font-weight:700; margin:12px 0 8px; display:flex; align-items:center; gap:10px; }
.sec-line { flex:1; height:1px; background:#E2DDD2; }
.tbl { width:100%; border-collapse:collapse; border:1px solid #E2DDD2; border-radius:8px; overflow:hidden; margin-bottom:10px; }
.tbl th { background:var(--navy); color:#FAF8F5; font-size:9px; font-weight:600; letter-spacing:0.9px; text-transform:uppercase; padding:7px 10px; }
.tbl td { padding:7px 10px; border-bottom:1px solid #E2DDD2; vertical-align:middle; }
.row-tot { background:#FAF8F5; border-top:1.5px solid var(--gold); }
.promo-strip { display:flex; align-items:center; gap:6px; padding:7px 12px; background:rgba(158,128,82,0.08); border:1px solid rgba(158,128,82,0.28); border-radius:6px; font-size:9.5px; color:#7a5c1a; margin-bottom:10px; }
.ftr { text-align:center; margin-top:${forImage ? '10px' : '16px'}; }
.disc { font-size:8.5px; color:var(--tx3); margin-bottom:8px; }
</style>
</head>
<body>
  <div class="lh">
    <div style="display:flex;align-items:center;gap:12px;">
      ${roundelSvg(isJa)}
      <div>
        <div class="agency-name">${agencyName}</div>
        <div class="agency-sub">${agencyTagline}</div>
      </div>
    </div>
    <div style="text-align:right;">
      <div style="font-size:8px;letter-spacing:1.4px;color:#8A9A9D;font-weight:700;text-transform:uppercase;">${issueLabel}</div>
      <div style="font-size:11px;color:#073642;font-weight:600;margin-top:2px;">${today}</div>
    </div>
  </div>

  <div class="banner"><div class="banner-txt">${docTitle}</div></div>

  <div class="proj-title">${projName}</div>
  <div class="proj-sub">${projLoc}</div>

  <div class="badge-box">
    <div>
      <div class="unit-id">${unitCode}</div>
      <div><span class="pill">${escHtml(bedLabel)} · ${typeLabel}</span></div>
      ${metaBits ? `<div class="unit-specs">${metaBits}</div>` : ''}
    </div>
    <div style="text-align:right;">
      <div class="prep-lbl">${prepForLabel}</div>
      <div class="prep-val">${clientName}</div>
    </div>
  </div>

  <div class="price-grid">
    <div class="price-box">
      <div class="price-lbl">${listLbl}</div>
      <div class="price-val-list">${fUSD(listPrice)}</div>
    </div>
    <div class="price-box">
      <div class="price-lbl">${saveLbl}</div>
      <div class="price-val-save">${fUSD(discountAmt)}</div>
    </div>
    <div class="price-box-navy">
      <div class="price-lbl-gold">${finalLbl}</div>
      <div class="price-val-final">${fUSD(netPrice)}</div>
    </div>
  </div>

  <div class="sec-hdr"><span>${schHeading}</span><span class="sec-line"></span></div>

  <table class="tbl">
    <thead>
      <tr>
        <th style="width:36px;text-align:center;">#</th>
        <th style="text-align:left;">${colStage}</th>
        <th style="width:68px;text-align:center;">%</th>
        <th style="width:132px;text-align:right;">${colAmt}</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">1</td>
        <td><div style="font-size:11px;font-weight:600;color:#073642;">${row1Title}</div><div style="font-size:9px;color:#8A9A9D;margin-top:1px;">${row1Sub}</div></td>
        <td style="text-align:center;color:#8A9A9D;font-size:10.5px;">—</td>
        <td style="text-align:right;font-size:11.5px;font-weight:600;color:#073642;">${fUSD(bookingDeposit)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">2</td>
        <td><div style="font-size:11px;font-weight:600;color:#073642;">${row2Title}</div><div style="font-size:9px;color:#8A9A9D;margin-top:1px;">${row2Sub}</div></td>
        <td style="text-align:center;font-weight:600;color:#073642;font-size:10.5px;">${formatPct(downPaymentPct)}</td>
        <td style="text-align:right;font-size:11.5px;font-weight:600;color:#073642;">${fUSD(downPaymentTotal)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">3</td>
        <td><div style="font-size:11px;font-weight:600;color:#073642;">${row3Title}</div><div style="font-size:9px;color:#8A9A9D;margin-top:1px;">${row3Sub}</div></td>
        <td style="text-align:center;font-weight:600;color:#073642;font-size:10.5px;">${formatPct(monthlyPct)}</td>
        <td style="text-align:right;font-size:11.5px;font-weight:700;color:#073642;">${fUSD(totalInstallments)}</td>
      </tr>
      <tr>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:10.5px;">4</td>
        <td><div style="font-size:11px;font-weight:600;color:#073642;">${row4Title}</div><div style="font-size:9px;color:#8A9A9D;margin-top:1px;">${row4Sub}</div></td>
        <td style="text-align:center;font-weight:600;color:#073642;font-size:10.5px;">${formatPct(handoverPct)}</td>
        <td style="text-align:right;font-size:11.5px;font-weight:600;color:#073642;">${fUSD(handoverBalance)}</td>
      </tr>
      <tr class="row-tot">
        <td></td>
        <td><div style="font-size:11.5px;font-weight:700;color:#073642;">${totTitle}</div><div style="font-size:9px;color:#8A9A9D;margin-top:1px;">${totSub}</div></td>
        <td style="text-align:center;font-weight:700;color:#073642;font-size:11px;">100%</td>
        <td style="text-align:right;font-size:13px;font-weight:800;color:#073642;">${fUSD(netPrice)}</td>
      </tr>
    </tbody>
  </table>

  ${promoBanner}

  <div class="ftr">
    <div style="display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:5px;">
      <span style="height:1px;width:32px;background:#9E8052;"></span>
      <span style="color:#9E8052;font-size:9px;">◆</span>
      <span style="height:1px;width:32px;background:#9E8052;"></span>
    </div>
    <div style="font-family:'Shippori Mincho','Plus Jakarta Sans',sans-serif;font-size:15px;font-weight:700;letter-spacing:3px;color:#073642;">${footerName}</div>
    <div style="font-size:9px;color:#55686C;letter-spacing:0.4px;margin-top:2px;">${footerSubline}</div>
  </div>
</body>
</html>`;
  }

  return { renderBuyerQuotationHTML, fUSD };
}));
