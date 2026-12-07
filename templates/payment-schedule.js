/**
 * NICK CAMBODIA · PAYMENT SCHEDULE (dated, month by month)
 * The same rows, dates and amounts as the VIP desk "Payment Schedule" document (nickcambodia.com/vip-desk):
 *   1. Booking fee on the booking day
 *   2. SPA down payment 14 days after booking (or the end of that month if sooner), less the booking
 *   3. Instalments of 1% at the end of each month after the SPA month
 *   4. The remaining balance at the end of the month after the last instalment ("Final Month")
 * Used by @Nick_Cambodia_Bot (Chrome PDF) and embedded into the @Nick_REAKH_Bot Apps Script (Drive PDF).
 * Plain functions on purpose: the cloud builder copies them into Apps Script with Function.toString().
 */

(function (root, factory) {
  if (typeof module === 'object' && module.exports) {
    module.exports = factory();
  } else {
    root.NickPaymentSchedule = factory();
  }
}(typeof self !== 'undefined' ? self : this, function () {

  var PS_MONTHS_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var PS_MON_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // Hand-made thousands separators: Apps Script must not depend on locale support
  function psGroup(cents, withCents) {
    var neg = cents < 0;
    var c = Math.abs(cents);
    var whole = String(Math.floor(c / 100));
    var out = '';
    while (whole.length > 3) { out = ',' + whole.slice(-3) + out; whole = whole.slice(0, -3); }
    out = whole + out;
    if (withCents) { var cc = String(c % 100); out += '.' + (cc.length < 2 ? '0' + cc : cc); }
    return (neg ? '-$' : '$') + out;
  }

  function psFmtUsd(n) {
    return psGroup(Math.round((Number(n) || 0) * 100), true);
  }

  // Whole dollars when there are no cents, otherwise the cents too (cards and captions)
  function psFmtMoney(n) {
    var cents = Math.round((Number(n) || 0) * 100);
    return psGroup(cents, cents % 100 !== 0);
  }

  function psEsc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function psPct(p) {
    var n = Number(p) || 0;
    return (Math.round(n) === n ? String(n) : n.toFixed(1)) + '%';
  }

  // Dates are plain { y, m (0 to 11), d } so the server time zone never shifts a day
  function psToday(offsetHours) {
    var t = new Date(Date.now() + (offsetHours == null ? 7 : offsetHours) * 3600000);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
  }

  function psEndOfMonth(y, m) {
    var t = new Date(Date.UTC(y, m + 1, 0));
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
  }

  function psAddDays(ymd, days) {
    var t = new Date(Date.UTC(ymd.y, ymd.m, ymd.d + days));
    return { y: t.getUTCFullYear(), m: t.getUTCMonth(), d: t.getUTCDate() };
  }

  function psDateLabel(ymd, lang, monthOnly) {
    var isJa = lang === 'ja' || lang === 'jp';
    if (isJa) return monthOnly ? ymd.y + '年' + (ymd.m + 1) + '月' : ymd.y + '年' + (ymd.m + 1) + '月' + ymd.d + '日';
    return monthOnly ? PS_MONTHS_EN[ymd.m] + ' ' + ymd.y : PS_MON_EN[ymd.m] + ' ' + ymd.d + ', ' + ymd.y;
  }

  // o: { net, spaPct, months, booking, bookingYmd, slug, lang }
  function buildPaymentSchedule(o) {
    var lang = o.lang || 'en';
    var isJa = lang === 'ja' || lang === 'jp';
    var total = Math.round((Number(o.net) || 0) * 100) / 100;
    var spaPct = Number(o.spaPct) || 10;
    var months = Number(o.months) || 35;
    var bk = Math.min(Number(o.booking) || 1000, total);
    var isMvt = o.slug === 'mvt2' || o.slug === 'mvt6';
    var booking = o.bookingYmd || psToday(7);
    var plus14 = psAddDays(booking, 14);
    var monthEnd = psEndOfMonth(booking.y, booking.m);
    var spa = (plus14.y > monthEnd.y || (plus14.y === monthEnd.y && (plus14.m > monthEnd.m || (plus14.m === monthEnd.m && plus14.d > monthEnd.d)))) ? monthEnd : plus14;
    var spaNet = (total * spaPct) / 100 - bk;
    var monthly = total / 100;
    var remPct = 100 - spaPct - months;
    var finalAmt = (total * remPct) / 100;
    var rows = [];
    rows.push({ num: 1, kind: 'booking', date: booking, monthOnly: false, stage: isJa ? '予約金' : 'Booking Fee', amount: bk });
    rows.push({ num: 2, kind: 'spa', date: spa, monthOnly: false, stage: isJa ? 'SPA頭金 (' + psPct(spaPct) + ')' : 'SPA Down Payment (' + psPct(spaPct) + ')', amount: spaNet });
    for (var i = 1; i <= months; i++) {
      rows.push({
        num: 2 + i,
        kind: 'installment-' + i,
        date: psEndOfMonth(spa.y, spa.m + i),
        monthOnly: true,
        stage: isJa ? '分割払い ' + i + '/' + months : 'Instalment ' + i + '/' + months + (isMvt ? ' (0% Int)' : ''),
        amount: monthly
      });
    }
    var finalDate = psEndOfMonth(spa.y, spa.m + months + 1);
    rows.push({
      num: rows.length + 1,
      kind: 'final',
      date: finalDate,
      monthOnly: false,
      stage: isJa ? '残金 (' + psPct(remPct) + (isMvt ? ')' : '・最終月)') : 'Remaining Balance (' + psPct(remPct) + (isMvt ? ')' : ' · Final Month)'),
      amount: finalAmt
    });
    var cumul = 0;
    for (var r = 0; r < rows.length; r++) {
      cumul += rows[r].amount;
      rows[r].cumulative = cumul;
      rows[r].balance = Math.max(0, total - cumul);
      rows[r].dateLabel = psDateLabel(rows[r].date, lang, rows[r].monthOnly);
    }
    return { total: total, spaPct: spaPct, months: months, booking: bk, bookingDate: booking, spaDate: spa, finalDate: finalDate, spaNet: spaNet, monthly: monthly, remPct: remPct, finalAmt: finalAmt, rows: rows };
  }

  function psLogo() {
    return '<svg width="40" height="40" viewBox="0 0 1250 1250" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><clipPath id="ps_lc"><circle cx="625" cy="625" r="612"/></clipPath></defs>' +
      '<g clip-path="url(#ps_lc)"><rect width="1250" height="1250" fill="#073642"/></g>' +
      '<g transform="translate(0 105)"><g fill="none" stroke="#86BE3F" stroke-width="38">' +
      '<path d="M 362 652 A 315 315 0 1 1 925 582"/><path d="M 912 636 A 315 315 0 0 1 418 718"/>' +
      '<path d="M 452 488 L 628 312 L 804 488"/><path d="M 480 505 L 480 648 L 362 648"/><path d="M 776 505 L 776 648 L 912 648"/></g>' +
      '<g fill="#86BE3F"><path d="M 628 212 L 660 318 L 596 318 Z"/>' +
      '<path d="M 404 520 Q 402 470 424 438 Q 440 470 452 488 L 470 505 L 418 540 Z"/>' +
      '<path d="M 846 520 Q 848 470 826 438 Q 810 470 798 488 L 780 505 L 832 540 Z"/></g></g></svg>';
  }

  // o: { lang, projName, unitCode, badge, detail, client, schedule, issueYmd, noLogo, noWebFonts }
  function renderPaymentScheduleHtml(o) {
    var lang = o.lang || 'en';
    var isJa = lang === 'ja' || lang === 'jp';
    var s = o.schedule;
    var issue = psDateLabel(o.issueYmd || s.bookingDate, lang, false);
    var navy = '#073642', gold = '#9E8052', tx2 = '#55686C', tx3 = '#8A9A9D';
    var font = "'Plus Jakarta Sans','Noto Sans JP','Hiragino Sans',Arial,sans-serif";
    var serif = "'Shippori Mincho','Noto Serif JP',Georgia,serif";
    var client = o.client || (isJa ? 'お客様' : 'Valued Client');
    var head = isJa
      ? { agency: 'NICK | カンボジア不動産投資', sub: '買う前に、正しく比較しましょう', issue: '発行日', title: 'お支払いスケジュール', overview: '支払い計画書', total: 'ご購入総額', booking: '予約金 (Booking)', spa: '契約頭金 (SPA)', client: 'ご提案先', cols: ['#', '期日', '支払い項目', '金額 (USD)', '累計額', '残金'], tot: 'ご購入総額', foot: 'カンボジア不動産アドバイザー' }
      : { agency: 'NICK | Cambodia Property Investment', sub: 'Compare with real numbers before you buy', issue: 'ISSUE DATE', title: 'PAYMENT SCHEDULE', overview: 'CLIENT PAYMENT OVERVIEW', total: 'TOTAL PURCHASE PRICE', booking: 'Booking', spa: 'SPA', client: 'Client', cols: ['#', 'DUE DATE', 'STAGE', 'AMOUNT', 'CUMULATIVE', 'BALANCE'], tot: 'TOTAL', foot: 'Cambodia Property Advisor' };
    var th = 'background:' + navy + ';color:#ffffff;font-size:9px;letter-spacing:0.8px;font-weight:600;padding:7px 8px;';
    var td = 'font-size:10px;padding:6px 8px;border-bottom:1px solid #E6E1D8;color:' + navy + ';';
    var body = '';
    for (var i = 0; i < s.rows.length; i++) {
      var r = s.rows[i];
      var last = r.kind === 'final';
      body += '<tr>' +
        '<td style="' + td + 'text-align:center;color:' + tx3 + ';">' + r.num + '</td>' +
        '<td style="' + td + 'white-space:nowrap;">' + psEsc(r.dateLabel) + '</td>' +
        '<td style="' + td + 'color:' + tx2 + ';' + (last ? 'font-weight:600;color:' + navy + ';' : '') + '">' + psEsc(r.stage) + '</td>' +
        '<td style="' + td + 'text-align:right;' + (last ? 'font-weight:700;' : '') + '">' + psFmtUsd(r.amount) + '</td>' +
        '<td style="' + td + 'text-align:right;">' + psFmtUsd(r.cumulative) + '</td>' +
        '<td style="' + td + 'text-align:right;">' + psFmtUsd(r.balance) + '</td>' +
        '</tr>';
    }
    var tot = 'background:' + navy + ';color:#ffffff;font-size:10px;font-weight:700;padding:8px;';
    body += '<tr><td colspan="3" style="' + tot + '">' + head.tot + '</td>' +
      '<td style="' + tot + 'text-align:right;color:#E3C98F;">' + psFmtUsd(s.total) + '</td>' +
      '<td style="' + tot + 'text-align:right;">' + psFmtUsd(s.total) + '</td>' +
      '<td style="' + tot + 'text-align:right;">$0.00</td></tr>';
    var fonts = o.noWebFonts ? '' : '<link href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&family=Shippori+Mincho:wght@700&display=swap" rel="stylesheet">';
    return '<!DOCTYPE html><html lang="' + (isJa ? 'ja' : 'en') + '"><head><meta charset="UTF-8">' + fonts +
      '<style>@page{size:A4 portrait;margin:12mm 12mm 12mm;}*{box-sizing:border-box;}body{margin:0;font-family:' + font + ';color:' + navy + ';-webkit-print-color-adjust:exact;print-color-adjust:exact;}table{border-collapse:collapse;width:100%;}tr{page-break-inside:avoid;}thead{display:table-header-group;}</style>' +
      '</head><body>' +
      '<table style="border-bottom:2px solid ' + gold + ';margin-bottom:18px;"><tr>' +
      '<td style="width:52px;padding:0 0 10px 0;vertical-align:middle;">' + (o.noLogo ? '' : psLogo()) + '</td>' +
      '<td style="padding:0 0 10px 0;vertical-align:middle;"><div style="font-family:' + serif + ';font-size:16px;font-weight:700;">' + head.agency + '</div>' +
      '<div style="font-size:9.5px;color:' + tx2 + ';margin-top:2px;">' + head.sub + '</div></td>' +
      '<td style="padding:0 0 10px 0;text-align:right;vertical-align:top;"><div style="font-size:9px;font-weight:700;letter-spacing:1.5px;">' + head.issue + '</div>' +
      '<div style="font-size:10.5px;color:' + tx3 + ';margin-top:4px;">' + psEsc(issue) + '</div></td>' +
      '</tr></table>' +
      '<div style="font-size:24px;letter-spacing:2px;font-weight:600;">' + head.title + '</div>' +
      '<div style="font-size:9.5px;letter-spacing:2.5px;color:' + tx3 + ';margin:4px 0 14px;">' + psEsc(String(o.projName || '').toUpperCase()) + ' · ' + head.overview + '</div>' +
      '<table style="background:#F3EFE8;border-left:4px solid ' + gold + ';margin-bottom:16px;"><tr>' +
      '<td style="padding:12px 16px;vertical-align:top;">' +
      '<div style="font-size:22px;color:' + gold + ';font-weight:600;">' + psEsc(o.unitCode) + '</div>' +
      '<div style="margin:5px 0 4px;"><span style="display:inline-block;background:' + navy + ';color:#FAF8F5;font-size:10.5px;font-weight:700;letter-spacing:0.8px;padding:3px 10px;border-radius:20px;">' + psEsc(o.badge || '') + '</span></div>' +
      '<div style="font-size:9.5px;color:' + tx2 + ';">' + psEsc(o.detail || '') + '<br>' + head.client + ': <b>' + psEsc(client) + '</b></div></td>' +
      '<td style="padding:12px 16px;text-align:right;vertical-align:top;">' +
      '<div style="font-size:18px;font-weight:700;">' + psFmtUsd(s.total) + '</div>' +
      '<div style="font-size:8px;color:' + tx3 + ';letter-spacing:0.5px;">' + head.total + '</div>' +
      '<div style="font-size:9px;color:' + tx3 + ';margin-top:5px;">' + head.booking + ': ' + psEsc(psDateLabel(s.bookingDate, lang, false)) + '</div>' +
      '<div style="font-size:9px;color:' + tx3 + ';margin-top:2px;">' + head.spa + ': ' + psEsc(psDateLabel(s.spaDate, lang, false)) + '</div></td>' +
      '</tr></table>' +
      '<table><thead><tr>' +
      '<th style="' + th + 'width:32px;text-align:center;">' + head.cols[0] + '</th>' +
      '<th style="' + th + 'text-align:left;">' + head.cols[1] + '</th>' +
      '<th style="' + th + 'text-align:left;">' + head.cols[2] + '</th>' +
      '<th style="' + th + 'text-align:right;">' + head.cols[3] + '</th>' +
      '<th style="' + th + 'text-align:right;">' + head.cols[4] + '</th>' +
      '<th style="' + th + 'text-align:right;">' + head.cols[5] + '</th>' +
      '</tr></thead><tbody>' + body + '</tbody></table>' +
      '<div style="border-top:1px solid #E6E1D8;margin-top:28px;padding-top:18px;text-align:center;">' +
      '<div style="color:' + gold + ';font-size:9px;">◆</div>' +
      '<div style="font-family:' + serif + ';font-size:16px;font-weight:700;letter-spacing:3px;">NICK</div>' +
      '<div style="font-size:9.5px;color:' + gold + ';letter-spacing:0.5px;margin-top:2px;">' + head.foot + '</div></div>' +
      '</body></html>';
  }

  return {
    buildPaymentSchedule: buildPaymentSchedule,
    renderPaymentScheduleHtml: renderPaymentScheduleHtml,
    psGroup: psGroup,
    psFmtUsd: psFmtUsd,
    psFmtMoney: psFmtMoney,
    psDateLabel: psDateLabel,
    psToday: psToday,
    psEndOfMonth: psEndOfMonth,
    psAddDays: psAddDays,
    psEsc: psEsc,
    psPct: psPct,
    psLogo: psLogo,
    PS_MONTHS_EN: PS_MONTHS_EN,
    PS_MON_EN: PS_MON_EN
  };
}));
