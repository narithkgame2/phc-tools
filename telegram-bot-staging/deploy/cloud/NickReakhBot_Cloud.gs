// ═══════════════════════════════════════════════════════════════
//  @Nick_REAKH_Bot Cloud Engine (Google Apps Script Webhook)
//  Aligned 1:1 with staging-bot-poller.cjs & property-search-flow.cjs
//  Brand: NICK | カンボジア不動産投資 (No hyphens, no fluff, pure numbers)
// ═══════════════════════════════════════════════════════════════

const NICK_CHAT_ID = '353195979';
const WATCHDOG_INTERVAL_MINUTES = 15;
const MODE_CONFIRM_CHECKS = 2;
const MODE_NOTIFY_COOLDOWN_MS = 60 * 60 * 1000;

const GUIDE_FILE_IDS = {
  en: 'BQACAgUAAxkDAAIDI2sOMXWbajspAhRr8hsEVesty6knAAK-IwACbk5xVLfe7FWISfjkPQQ',
  jp: 'BQACAgUAAxkDAAIDJGsOMXuTiC4SJnTQo_5V7epo1BJwAAK_IwACbk5xVBSYLpKGHqHtPQQ'
};

const FAQ_FILE_IDS = {
  "EN": {
    "faq_1": "AgACAgUAAxkDAAIDJWsOMmJ6Q4bK7heikHdmqoZtFM_UAALMF2sbbk5xVMoSmQl-rRpYAQADAgADdwADPQQ",
    "faq_2": "AgACAgUAAxkDAAIDJmsOMmQZbCqYPvkGiyO97swDOSx7AALNF2sbbk5xVCxGXJj720OOAQADAgADdwADPQQ",
    "faq_3": "AgACAgUAAxkDAAIDJ2sOMmXIQmk1S2LuxMsxT1UaWENSAALOF2sbbk5xVMXU6rYMBNQqAQADAgADdwADPQQ",
    "faq_4": "AgACAgUAAxkDAAIDKGsOMmas93oS7pE_4bYzffU7twP3AALPF2sbbk5xVKnxGwP7BbSgAQADAgADdwADPQQ",
    "faq_5": "AgACAgUAAxkDAAIDKWsOMmdNvqAweDPBnad_tOiJpdBqAALQF2sbbk5xVOVMiNhGtENCAQADAgADdwADPQQ"
  },
  "JP": {
    "faq_1": "AgACAgUAAxkDAAIDKmsOMmgf8tG9AXzQJvANQY0dH4XuAALRF2sbbk5xVKqUQixT_PkdAQADAgADdwADPQQ",
    "faq_2": "AgACAgUAAxkDAAIDK2sOMmmCyt0TbUqU86QucRTKQnC7AALSF2sbbk5xVJAUAliRMvSsAQADAgADdwADPQQ",
    "faq_3": "AgACAgUAAxkDAAIDLGsOMmrt_r0jBYh6rZSLh1YuqeAYAALTF2sbbk5xVBrsyjQdzljnAQADAgADdwADPQQ",
    "faq_4": "AgACAgUAAxkDAAIDLWsOMmzE8j33NhXhyHrp62lvFTj7AALUF2sbbk5xVKirdX_0cDCRAQADAgADdwADPQQ",
    "faq_5": "AgACAgUAAxkDAAIDLmsOMm1kl3annpDrwo_KLCznZXr1AALVF2sbbk5xVKD_zIp6Y6AgAQADAgADdwADPQQ"
  },
  "KH": {
    "faq_1": "AgACAgUAAxkDAAIDL2sOMm4pgn9yGEyOvOlI13jUQe2cAALWF2sbbk5xVFdEdzvCSmx3AQADAgADdwADPQQ",
    "faq_2": "AgACAgUAAxkDAAIDMGsOMm-KAytKsF6Bw2XfXrqb7rl9AALXF2sbbk5xVJOFuYG6s8-JAQADAgADeQADPQQ",
    "faq_3": "AgACAgUAAxkDAAIDMWsOMnCT-VdcyNxHvXSBhzwkBA6-AALYF2sbbk5xVMQavVMsPuHWAQADAgADeQADPQQ",
    "faq_4": "AgACAgUAAxkDAAIDMmsOMnGkli595zmOEtHaxuTcq6mdAALZF2sbbk5xVIohHd_FL0SyAQADAgADeQADPQQ",
    "faq_5": "AgACAgUAAxkDAAIDM2sOMnINYDKBujUVlLQUcI6TPmiVAALaF2sbbk5xVDyRLO2zRXI4AQADAgADdwADPQQ"
  }
};

// Unit layout photos and the Christmas promo, cached as Telegram file_ids of this bot (upload-layout-photos.cjs)
const LAYOUT_FILE_IDS = {
  "time-square-7/layouts/2026-10-21_TS7_1Bed_Duplex_Layout.jpg": "AgACAgUAAxkDAAIDomsWbYt0DoSZ1o0wtTPykDyybZf_AAI0FGsbG6S4VMK_Utbdm2PXAQADAgADeQADPQQ",
  "time-square-7/layouts/2026-10-21_TS7_FloorPlate_KeyPlan.jpg": "AgACAgUAAxkDAAIDo2sWbY3MF0K3MAHhAaSldhnLpJRwAAI1FGsbG6S4VKh1FzuXNvboAQADAgADeQADPQQ",
  "time-square-7/hero/TS7_Main.jpg": "AgACAgUAAxkDAAIDpGsWbY8iR7QlptvF9TdOiOMSrsUGAAI2FGsbG6S4VF68Kikq0otQAQADAgADeQADPQQ",
  "time-square-7/layouts/TS7 Duplex Layout (1st Level)_wm.webp": "AgACAgUAAxkDAAIDpWsWbZD5GahzlCzqtMPpFGErq_DBAAI3FGsbG6S4VBpSmlGM6JjQAQADAgADeQADPQQ",
  "time-square-8/layouts/3 Bed Type A.jpg": "AgACAgUAAxkDAAIDpmsWbZLorEDKwQShdTuM15RU750-AAI4FGsbG6S4VHCgqNbb6wjKAQADAgADdwADPQQ",
  "time-square-8/price-lists/2026-11-20_TS8_Special_Discount_Flyer.jpg": "AgACAgUAAxkDAAIDp2sWbZOb08m_Qp0Jn-ZH5RkD5JVhAAI5FGsbG6S4VH49X-I3Dvf_AQADAgADeQADPQQ",
  "time-square-8/layouts/2 Bed Type B, C.jpg": "AgACAgUAAxkDAAIDqGsWbZX4XU-8R2yIKYeiAAF31exApgACOhRrGxukuFQ8QbNg4ofEJQEAAwIAA3cAAz0E",
  "time-square-8/layouts/1 Bed Type D,E,F,G,H,I.jpg": "AgACAgUAAxkDAAIDqWsWbZZJdoLjRgyAcJwS9_cBkQz2AAI7FGsbG6S4VOPAycfyaGhOAQADAgADdwADPQQ",
  "time-square-8/layouts/1 Bed Type K.jpg": "AgACAgUAAxkDAAIDqmsWbZeh0VZ80FPPzYOU7tINGfdZAAI8FGsbG6S4VGht0iXXDoeWAQADAgADdwADPQQ",
  "time-square-8/layouts/1 Bed Type L,M,N,O,P.jpg": "AgACAgUAAxkDAAIDq2sWbZijZjdGNH5G1CsXP9sO8psnAAI9FGsbG6S4VO2tH-LFKubbAQADAgADdwADPQQ",
  "time-square-8/layouts/2 Bed Type Q, R.jpg": "AgACAgUAAxkDAAIDrGsWbZoWtQQWW7oWOy4JEN3sPx6cAAI-FGsbG6S4VK-SGUVnIaH4AQADAgADdwADPQQ",
  "time-square-9/layouts/TS9 Unit Layout Type A.webp": "AgACAgUAAxkDAAIDrWsWbZtgDcUy84J2nZin7X2dP2tQAAI_FGsbG6S4VPDE3eMLXXfjAQADAgADdwADPQQ",
  "time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg": "AgACAgUAAxkDAAIDrmsWbZ50_kbsx5FXX27cShPGcvcBAAJAFGsbG6S4VMzO02hJm-LqAQADAgADeQADPQQ",
  "time-square-9/layouts/TS9 Unit Layout Type B.webp": "AgACAgUAAxkDAAIDr2sWbaH7TVODEDz3oo7Zj48Qlju6AAJBFGsbG6S4VFgJjX8CsIuCAQADAgADdwADPQQ",
  "time-square-9/layouts/TS9 Unit Layout Type C.webp": "AgACAgUAAxkDAAIDsGsWbaMT4o1ZDxpSz0skZ1Dz0N4wAAJCFGsbG6S4VLW6IVzVzPcHAQADAgADdwADPQQ",
  "time-square-9/layouts/TS9 Unit Layout Type DEFGHIJ.webp": "AgACAgUAAxkDAAIDsWsWbaVAHDvFi3kan4db-A2hmaksAAJDFGsbG6S4VH0MlCeYU_8QAQADAgADdwADPQQ",
  "time-square-9/layouts/TS9 Unit Layout Type L.webp": "AgACAgUAAxkDAAIDsmsWbadTjGpXI8nYxtKJ6-uf3xIHAAJEFGsbG6S4VOTz-fm8lI0kAQADAgADdwADPQQ",
  "time-square-9/layouts/TS9 Unit Layout Type MK.webp": "AgACAgUAAxkDAAIDs2sWbaiKe4hAhLzkZsgZwW0cvGHNAAJFFGsbG6S4VHm6LjaddvaHAQADAgADdwADPQQ",
  "time-square-9/layouts/TS9 Unit Layout Type NOPQRST.webp": "AgACAgUAAxkDAAIDtGsWbarlRlFVUtWIuAABjjP0LCFo9AACRhRrGxukuFQUoKp3G5DskgEAAwIAA3cAAz0E",
  "time-square-9/price-lists/2026-11-20_TS9_Type_X_Flyer_Promo.jpg": "AgACAgUAAxkDAAIDtWsWbazG_7uW-NQ54Ufsus2K3gJrAAJHFGsbG6S4VMNd-12i9wb9AQADAgADeQADPQQ",
  "time-square-10/layouts/Crystal_Floorplan.webp": "AgACAgUAAxkDAAIDtmsWba2-VDrBcaXDJ4Woo06orMb7AAJIFGsbG6S4VIWn1cDOdfeHAQADAgADeQADPQQ",
  "time-square-11/layouts/Type_A_2Bed_75sqm.jpg": "AgACAgUAAxkDAAIDt2sWba73_6aCcWgdlwIwk4peuN07AAJJFGsbG6S4VNHH1f2E5SMOAQADAgADdwADPQQ",
  "time-square-11/layouts/Floor_Plate_New_Layout_S1_S5.jpg": "AgACAgUAAxkDAAIDuGsWbbA85EJtBFOcjL4ewPq8DDQCAAJKFGsbG6S4VEZoNJ-xXHQjAQADAgADeQADPQQ",
  "time-square-11/layouts/Type_B_1Bed_50sqm.jpg": "AgACAgUAAxkDAAIDuWsWbbHoVxce7fV7CMmnIeW-xrYIAAJLFGsbG6S4VFGqQVbRb9sVAQADAgADdwADPQQ",
  "time-square-11/layouts/Type_C_1Bed_45sqm.jpg": "AgACAgUAAxkDAAIDumsWbbQxzoS3mVUbFxlr7XXuN7IkAAJMFGsbG6S4VIfpbE3cCAH-AQADAgADdwADPQQ",
  "time-square-11/layouts/Type_D_1Bed_38sqm.jpg": "AgACAgUAAxkDAAIDu2sWbbZ830wm6RRNwWIMomag4aUFAAJNFGsbG6S4VP3K_c1-IHo2AQADAgADdwADPQQ",
  "time-square-11/layouts/S1_S3_30sqm.jpg": "AgACAgUAAxkDAAIDvGsWbbeytLMo82_nuwABcah9L_k-7QACThRrGxukuFRI2IhYBPXXaAEAAwIAA3kAAz0E",
  "time-square-11/layouts/S2_S5_40sqm.jpg": "AgACAgUAAxkDAAIDvWsWbbh8NMd9_r6jeKDWJQU4QBowAAJPFGsbG6S4VOgnNKiOKzdcAQADAgADeQADPQQ",
  "time-square-11/layouts/Floor_Plate_Directions.jpg": "AgACAgUAAxkDAAIDvmsWbbojPXG8Y99ZxtoQFfjUrqv3AAJQFGsbG6S4VDoJwnGItuqJAQADAgADeQADPQQ",
  "mekong-view-2/layouts/MVT2_Sales_Table.jpg": "AgACAgUAAxkDAAIDv2sWbbtG_3a9Jl3_aj4-SH7qWfYhAAJRFGsbG6S4VJYaFohu75ToAQADAgADeQADPQQ",
  "mekong-view-6/layouts/MVT6_Sales_Table.jpg": "AgACAgUAAxkDAAIDv2sWbbtG_3a9Jl3_aj4-SH7qWfYhAAJRFGsbG6S4VJYaFohu75ToAQADAgADeQADPQQ",
  "time-square-christmas-promo.jpg": "AgACAgUAAxkDAAIDwWsWbb1waKFMc748LxW3f4HpvpRPAAJSFGsbG6S4VBb2P8R0S36MAQADAgADeQADPQQ"
};
const CLOUD_HERO_FILES = {
  "ts7": "time-square-7/hero/TS7_Main.jpg",
  "ts8": "time-square-8/price-lists/2026-11-20_TS8_Special_Discount_Flyer.jpg",
  "ts9": "time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg",
  "ts10": "time-square-10/layouts/Crystal_Floorplan.webp",
  "ts11": "time-square-11/layouts/Floor_Plate_New_Layout_S1_S5.jpg",
  "mvt2": "mekong-view-2/layouts/MVT2_Sales_Table.jpg",
  "mvt6": "mekong-view-6/layouts/MVT6_Sales_Table.jpg"
};
const CLOUD_XMAS_PROMO = "time-square-christmas-promo.jpg";
function cloudUnitType(unitCode, floor) {
  var code = String(unitCode || '').trim().toUpperCase();
  var fl = String(floor == null ? '' : floor).trim().toUpperCase();
  if (fl && code.indexOf(fl) === 0 && code.length > fl.length) return code.slice(fl.length);
  return code.replace(/^\d+/, '');
}

function cloudLayoutCandidates(slug, unitCode, floor) {
  var key = String(slug || '').toLowerCase();
  var col = cloudUnitType(unitCode, floor);
  var fl = parseInt(floor, 10) || 0;
  var hero = CLOUD_HERO_FILES[key] ? [CLOUD_HERO_FILES[key]] : [];
  function one(p) { return [p].concat(hero); }
  function inList(list) { return list.indexOf(col) !== -1; }
  if (key === 'ts7') {
    var c7 = ['time-square-7/layouts/2026-10-21_TS7_1Bed_Duplex_Layout.jpg'];
    if (fl >= 40) c7.push('time-square-7/layouts/TS7 Duplex Layout (1st Level)_wm.webp');
    c7.push('time-square-7/layouts/2026-10-21_TS7_FloorPlate_KeyPlan.jpg');
    return c7.concat(hero);
  }
  if (key === 'ts8') {
    if (col === 'A') return one('time-square-8/layouts/3 Bed Type A.jpg');
    if (inList(['B', 'C', 'B1', 'B2', 'C1', 'C2'])) return one('time-square-8/layouts/2 Bed Type B, C.jpg');
    if (inList(['D', 'E', 'F', 'G', 'H', 'I'])) return one('time-square-8/layouts/1 Bed Type D,E,F,G,H,I.jpg');
    if (col === 'K') return one('time-square-8/layouts/1 Bed Type K.jpg');
    if (inList(['L', 'M', 'N', 'O', 'P'])) return one('time-square-8/layouts/1 Bed Type L,M,N,O,P.jpg');
    if (inList(['Q', 'R'])) return one('time-square-8/layouts/2 Bed Type Q, R.jpg');
    return hero;
  }
  if (key === 'ts9') {
    if (col === 'A') return one('time-square-9/layouts/TS9 Unit Layout Type A.webp');
    if (col === 'B') return one('time-square-9/layouts/TS9 Unit Layout Type B.webp');
    if (col === 'C') return one('time-square-9/layouts/TS9 Unit Layout Type C.webp');
    if (inList(['D', 'E', 'F', 'G', 'H', 'I', 'J'])) return one('time-square-9/layouts/TS9 Unit Layout Type DEFGHIJ.webp');
    if (col === 'L') return one('time-square-9/layouts/TS9 Unit Layout Type L.webp');
    if (inList(['M', 'K', 'M1', 'M2'])) return ['time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg', 'time-square-9/layouts/TS9 Unit Layout Type MK.webp'].concat(hero);
    if (inList(['N', 'O', 'P', 'Q', 'R', 'S', 'T'])) return one('time-square-9/layouts/TS9 Unit Layout Type NOPQRST.webp');
    if (/^X/.test(col)) return one('time-square-9/price-lists/2026-11-20_TS9_Type_X_Flyer_Promo.jpg');
    return hero;
  }
  if (key === 'ts11') {
    if (/^A/.test(col)) return one('time-square-11/layouts/Type_A_2Bed_75sqm.jpg');
    if (/^B/.test(col)) return one('time-square-11/layouts/Type_B_1Bed_50sqm.jpg');
    if (/^C/.test(col)) return one('time-square-11/layouts/Type_C_1Bed_45sqm.jpg');
    if (col === 'D') return one('time-square-11/layouts/Type_D_1Bed_38sqm.jpg');
    if (col === 'S1' || col === 'S3') return one('time-square-11/layouts/S1_S3_30sqm.jpg');
    if (col === 'S2' || col === 'S5') return one('time-square-11/layouts/S2_S5_40sqm.jpg');
    return one('time-square-11/layouts/Floor_Plate_Directions.jpg');
  }
  return hero;
}

// ── VIP desk payment schedule (copied from phc-tools/templates/payment-schedule.js at build time) ──
const PS_MONTHS_EN = ["January","February","March","April","May","June","July","August","September","October","November","December"];
const PS_MON_EN = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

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

let CURRENT_MSG_IS_MEDIA = false;

// ── 1. WEBHOOK ENTRY POINTS ───────────────────────────────────

function doGet(e) {
  const action = e && e.parameter && e.parameter.action ? String(e.parameter.action).toLowerCase() : '';
  if (action === 'inventory') {
    const projectParam = e && e.parameter && e.parameter.project ? String(e.parameter.project).toLowerCase() : '';
    return ContentService.createTextOutput(JSON.stringify(getLiveInventoryJson(projectParam)))
      .setMimeType(ContentService.MimeType.JSON);
  }
  if (action === 'mode') {
    return ContentService.createTextOutput(JSON.stringify(getBotModeSnapshot()))
      .setMimeType(ContentService.MimeType.JSON);
  }
  return ContentService.createTextOutput(JSON.stringify({
    status: 'online',
    service: '@Nick_REAKH_Bot Cloud Engine',
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return HtmlService.createHtmlOutput('');
    }
    const update = JSON.parse(e.postData.contents);
    if (update && update.hubAction) {
      return ContentService.createTextOutput(JSON.stringify(handleHubAction_(update)))
        .setMimeType(ContentService.MimeType.JSON);
    }
    if (update && update.update_id) {
      const cache = CacheService.getScriptCache();
      const seenKey = 'seen_up_' + update.update_id;
      if (cache.get(seenKey)) {
        return HtmlService.createHtmlOutput('');
      }
      cache.put(seenKey, '1', 21600);
    }
    handleUpdate(update);
  } catch (err) {
    Logger.log('Error handling doPost: ' + err.toString());
  }
  return HtmlService.createHtmlOutput('');
}

// ── 2. UPDATE ROUTER ──────────────────────────────────────────

function handleUpdate(update) {
  const token = getBotToken();
  if (!token) {
    Logger.log('TELEGRAM_BOT_TOKEN not configured in Script Properties.');
    return;
  }

  if (update.message) {
    const msg = update.message;
    const chatId = String(msg.chat.id);
    const text = (msg.text || msg.caption || '').trim();
    const senderName = msg.from ? (msg.from.first_name || 'Client') : 'Client';
    const userName = msg.from && msg.from.username ? '@' + msg.from.username : senderName;
    const userLang = getUserLang(chatId);

    if (String(chatId) !== String(NICK_CHAT_ID)) {
      const startMatch = text.match(/^\/start(?:@[A-Za-z0-9_]+)?\s+([A-Za-z0-9_-]{1,32})/i);
      const startSource = startMatch ? startMatch[1].toLowerCase() : '';
      trackVisitorToSheet(chatId, msg.from || {}, userLang, text ? text.slice(0, 60) : '[Media]', startSource);
    }
    handleMessage(chatId, text, senderName, userName, userLang, token, msg);
    return;
  }

  if (update.callback_query) {
    const cb = update.callback_query;
    const cbId = cb.id;
    const dataStr = cb.data;
    const msg = cb.message;
    const chatId = msg ? String(msg.chat.id) : '';
    const messageId = msg ? msg.message_id : null;
    const user = cb.from || {};
    const userId = String(user.id || chatId);
    const userLang = getUserLang(chatId || userId);
    CURRENT_MSG_IS_MEDIA = Boolean(msg && (msg.photo || msg.document));

    if (String(userId) !== String(NICK_CHAT_ID) && String(chatId) !== String(NICK_CHAT_ID)) {
      const effectiveLang = (dataStr.indexOf('set_lang_') === 0 || dataStr.indexOf('lang_set_') === 0)
        ? dataStr.replace('set_lang_', '').replace('lang_set_', '').toUpperCase()
        : userLang;
      trackVisitorToSheet(chatId || userId, user, effectiveLang, summarizeVisitorAction(dataStr), '');
    }
    handleCallback(cbId, dataStr, chatId, messageId, user, userLang, token);
    CURRENT_MSG_IS_MEDIA = false;
    return;
  }
}

// ── 3. COMMAND & MESSAGE HANDLER ──────────────────────────────

function handleMessage(chatId, text, senderName, userName, userLang, token, rawMsg) {
  const isJP = userLang === 'JP';
  const cmd = text ? text.split(/\s+/)[0].split('@')[0].toLowerCase() : '';

  if (cmd === '/start' || cmd === '/inquire' || text.toLowerCase() === 'hi' || text.toLowerCase() === 'hello') {
    clearUserMode(chatId);
    const menu = getMainMenu(userLang, senderName);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: menu.text,
      parse_mode: 'HTML',
      reply_markup: menu.reply_markup
    });
    return;
  }

  if (cmd === '/explore' || cmd === '/search') {
    clearUserMode(chatId);
    setUserSearchState(chatId, { type: 'Sale', page: 1 });
    const card = getSearchStep1(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (cmd === '/buy' || cmd === '/sale') {
    clearUserMode(chatId);
    const state = { type: 'Sale', page: 1 };
    setUserSearchState(chatId, state);
    const card = getSearchStep2(state, userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (cmd === '/rent') {
    clearUserMode(chatId);
    const state = { type: 'Rent', page: 1 };
    setUserSearchState(chatId, state);
    const card = getSearchStep2(state, userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (cmd === '/projects' || cmd === '/directory') {
    clearUserMode(chatId);
    const card = getProjectsMenu(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (cmd === '/tour' || cmd === '/book') {
    clearUserMode(chatId);
    const card = getTourStep1(userLang, 'PORTFOLIO');
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (cmd === '/nick' || cmd === '/ask') {
    clearUserMode(chatId);
    const card = getAskNickStep1(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (cmd === '/list' || cmd === '/owner') {
    clearUserMode(chatId);
    const card = getOwnerIntakeStep1(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (cmd === '/guide' || cmd === '/purchaseguide' || cmd === '/steps') {
    clearUserMode(chatId);
    sendGuidePdf(chatId, userLang, token);
    return;
  }

  if (cmd === '/faq' || cmd === '/legal' || cmd === '/tax') {
    clearUserMode(chatId);
    const card = getFaqMenu(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (cmd === '/lang') {
    clearUserMode(chatId);
    const card = getLanguageMenu();
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  // Interactive Mode: Estimate with my numbers / Check a listing
  const modeState = getUserMode(chatId);
  if (modeState && modeState.mode === 'estimate') {
    handleEstimateInput(chatId, text, modeState, userLang, token);
    return;
  }

  if (modeState && modeState.mode === 'check') {
    clearUserMode(chatId);
    const ack = isJP
      ? '受け取りました。Nickが内容を確認し、1営業日以内にご返信いたします。'
      : 'Received. Nick will check it and reply within 1 business day.';
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: ack,
      parse_mode: 'HTML',
      reply_markup: { inline_keyboard: [[{ text: isJP ? '戻る' : 'Back', callback_data: 'btn_more_menu' }]] }
    });
    if (String(chatId) !== String(NICK_CHAT_ID)) {
      logLeadToSheet('Check Listing', rawMsg && rawMsg.from ? rawMsg.from : userName, chatId, userLang, text || '[Photo/Media]', 'Pending Review');
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: '📋 <b>LISTING CHECK REQUEST</b>\n\n▫️ <b>From:</b> ' + escapeHtml(userName) + '\n▫️ <b>Content:</b> ' + escapeHtml(text || '[Photo/Media attached]'),
        parse_mode: 'HTML'
      });
    }
    return;
  }

  // Admin-only Google Sheet Two-Way Inventory, Stats & Mode Watchdog Commands (Nick ID: 353195979)
  if (String(chatId) === String(NICK_CHAT_ID) && cmd === '/botmode') {
    handleBotModeCommand(chatId, token);
    return;
  }
  if (String(chatId) === String(NICK_CHAT_ID) && (cmd === '/sold' || cmd === '/reserve' || cmd === '/reserved' || cmd === '/available' || cmd === '/unitstatus' || cmd === '/sheetsync' || cmd === '/sheetstatus' || cmd === '/stats')) {
    handleAdminSheetCommand(chatId, text, token);
    return;
  }

  // Direct Unit Code Lookup (e.g. 5X1, /5X1, #5X1, 38C1, A608)
  if (text && /^[#/]?[a-z0-9]{2,10}$/i.test(text) && /\d/.test(text)) {
    const handledUnit = findAndSendSheetUnitCard(chatId, text, userLang, token);
    if (handledUnit) return;
  }

  // Fallback to Main Menu
  const menu = getMainMenu(userLang, senderName);
  sendTelegram('sendMessage', token, {
    chat_id: chatId,
    text: menu.text,
    parse_mode: 'HTML',
    reply_markup: menu.reply_markup
  });
}

// ── 4. CALLBACK QUERY HANDLER ─────────────────────────────────

function handleCallback(cbId, dataStr, chatId, messageId, user, userLang, token) {
  const isJP = userLang === 'JP';
  const userId = String(user.id || chatId);
  const userName = user.username ? '@' + user.username : (user.first_name || 'Client');

  // Toast alert callbacks must answer once with text/show_alert
  if (dataStr === 'srch_alert_on') {
    sendTelegram('answerCallbackQuery', token, {
      callback_query_id: cbId,
      text: isJP ? '🔔 登録しました。条件に合う新着物件が出次第ご連絡します。' : '🔔 Match alert enabled! Nick will notify you when new listings are added.',
      show_alert: true
    });
    return;
  }

  if (dataStr.startsWith('adm_set_') && String(userId) === String(NICK_CHAT_ID)) {
    const parts = dataStr.replace('adm_set_', '').split('_');
    const slug = parts[0];
    const nextStatus = parts[parts.length - 1];
    const unitCode = parts.slice(1, -1).join('_');
    const updated = setSheetUnitStatusBySlug(slug, unitCode, nextStatus);
    if (updated) {
      sendTelegram('answerCallbackQuery', token, {
        callback_query_id: cbId,
        text: '✅ ' + slug.toUpperCase() + ' ' + unitCode + ' → ' + nextStatus,
        show_alert: false
      });
      const card = buildSheetUnitCard(updated, userLang, true);
      if (CURRENT_MSG_IS_MEDIA && messageId) {
        // The card is the caption of the unit photo: update the caption in place
        sendTelegram('editMessageCaption', token, { chat_id: chatId, message_id: messageId, caption: card.text, parse_mode: 'HTML', reply_markup: card.reply_markup });
      } else {
        editTelegram(chatId, messageId, token, card.text, card.reply_markup);
      }
    } else {
      sendTelegram('answerCallbackQuery', token, {
        callback_query_id: cbId,
        text: '⚠️ Could not update Google Sheet for ' + unitCode,
        show_alert: true
      });
    }
    return;
  }

  sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId });

  // 1. Language Switcher (supports both staging set_lang_* and btn_change_lang)
  if (dataStr === 'btn_change_lang' || dataStr === 'menu_lang') {
    const card = getLanguageMenu();
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('set_lang_') || dataStr.startsWith('lang_set_')) {
    const chosenLang = dataStr.replace('set_lang_', '').replace('lang_set_', '').toUpperCase();
    setUserLang(chatId, chosenLang);
    clearUserMode(chatId);
    const menu = getMainMenu(chosenLang, user.first_name || 'Client');
    editTelegram(chatId, messageId, token, menu.text, menu.reply_markup);
    return;
  }

  // 2. Navigation: Main Menu & More Menu
  if (dataStr === 'menu_main') {
    clearUserMode(chatId);
    const menu = getMainMenu(userLang, user.first_name || 'Client');
    editTelegram(chatId, messageId, token, menu.text, menu.reply_markup);
    return;
  }

  if (dataStr === 'btn_more_menu') {
    clearUserMode(chatId);
    const more = getMoreMenu(userLang);
    editTelegram(chatId, messageId, token, more.text, more.reply_markup);
    return;
  }

  if (dataStr === 'btn_check_listing') {
    setUserMode(chatId, { mode: 'check' });
    const card = getCheckListingCard(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr === 'btn_estimate_yield') {
    setUserMode(chatId, { mode: 'estimate', step: 'price' });
    const card = getEstimateYieldCard(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  // 3. Guide PDF (both button callback variants)
  if (dataStr === 'btn_purchase_guide' || dataStr === 'btn_get_guide') {
    sendGuidePdf(chatId, userLang, token);
    return;
  }

  // 4. /explore: 3-Step Search Concierge
  if (dataStr === 'srch_step0_start' || dataStr === 'btn_explore_prop' || dataStr === 'btn_custom_search') {
    setUserSearchState(chatId, { type: 'Sale', page: 1 });
    const card = getSearchStep1(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr === 'srch_step1_sale' || dataStr === 'lead_flow_buy') {
    const state = getUserSearchState(chatId) || {};
    state.type = 'Sale';
    setUserSearchState(chatId, state);
    const card = getSearchStep2(state, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr === 'srch_step1_rent' || dataStr === 'lead_flow_rent') {
    const state = getUserSearchState(chatId) || {};
    state.type = 'Rent';
    setUserSearchState(chatId, state);
    const card = getSearchStep2(state, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr === 'srch_back_to_budget') {
    const state = getUserSearchState(chatId) || { type: 'Sale' };
    const card = getSearchStep2(state, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('srch_bg_')) {
    const rawBudget = dataStr.replace('srch_bg_sale_', '').replace('srch_bg_rent_', '');
    const state = getUserSearchState(chatId) || { type: 'Sale' };
    state.budget = rawBudget;
    setUserSearchState(chatId, state);
    const card = getSearchStep3(state, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('srch_loc_')) {
    const loc = dataStr.replace('srch_loc_', '');
    const state = getUserSearchState(chatId) || { type: 'Sale' };
    state.location = loc;
    state.page = 1;
    setUserSearchState(chatId, state);
    const card = renderResultsCard(state, 1, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('srch_pg_')) {
    const p = parseInt(dataStr.replace('srch_pg_', ''), 10) || 1;
    const state = getUserSearchState(chatId) || { type: 'Sale' };
    state.page = p;
    setUserSearchState(chatId, state);
    const card = renderResultsCard(state, p, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  // 5. /projects: Directory & Overview Cards
  if (dataStr === 'menu_projects' || dataStr === 'proj_dir_menu') {
    const card = getProjectsMenu(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (['menu_ts7', 'ts8_menu_main', 'menu_ts8', 'menu_ts9', 'menu_ts10', 'menu_ts11', 'menu_mvt2', 'menu_mvt6'].indexOf(dataStr) !== -1 || dataStr.startsWith('proj_view_')) {
    const slug = dataStr.replace('menu_', '').replace('_menu_main', '').replace('proj_view_', '');
    const card = getProjectOverviewCard(slug, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('proj_units_')) {
    const slug = dataStr.replace('proj_units_', '').toLowerCase();
    const card = getProjectUnitsBrowserCard(slug, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  // 10% / 20% SPA switch on the payment schedule: sends that version of the PDF
  if (dataStr.startsWith('qspa_')) {
    const qp = dataStr.replace('qspa_', '').split('_');
    const qSlug = (qp[1] || '').toLowerCase();
    const qUnit = qp.slice(2).join('_').toUpperCase();
    const qu = findSheetUnitInTab(qSlug, qUnit);
    if (qu) sendCloudScheduleFile(chatId, qu, userLang, qp[0], token);
    return;
  }

  if (dataStr.startsWith('quote_')) {
    const parts = dataStr.replace('quote_', '').split('_');
    const slug = (parts[0] || '').toLowerCase();
    const unitCode = parts.slice(1).join('_').toUpperCase();
    const u = findSheetUnitInTab(slug, unitCode);
    if (u) sendCloudScheduleFile(chatId, u, userLang, 10, token);
    return;
  }

  // 6. /tour: 3-Step Flow
  if (dataStr === 'tour' || dataStr === 'tour_start_wizard' || dataStr.startsWith('btn_book_')) {
    const unit = dataStr.startsWith('btn_book_') ? dataStr.replace('btn_book_', '') : 'PORTFOLIO';
    const card = getTourStep1(userLang, unit);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('tour_fmt_')) {
    const parts = dataStr.replace('tour_fmt_', '').split('_');
    const fmt = parts[0] || 'inperson';
    const unit = parts.slice(1).join('_') || 'PORTFOLIO';
    const card = getTourStep2(userLang, fmt, unit);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('tour_back_fmt_')) {
    const unit = dataStr.replace('tour_back_fmt_', '') || 'PORTFOLIO';
    const card = getTourStep1(userLang, unit);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('tour_day_')) {
    const parts = dataStr.replace('tour_day_', '').split('_');
    const day = parts[0] || 'today';
    const fmt = parts[1] || 'inperson';
    const unit = parts.slice(2).join('_') || 'PORTFOLIO';
    const card = getTourStep3(userLang, day, fmt, unit);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('tour_back_day_')) {
    const parts = dataStr.replace('tour_back_day_', '').split('_');
    const fmt = parts[0] || 'inperson';
    const unit = parts.slice(1).join('_') || 'PORTFOLIO';
    const card = getTourStep2(userLang, fmt, unit);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('tour_time_')) {
    const parts = dataStr.replace('tour_time_', '').split('_');
    const timeCode = parts[0] || '0900';
    const dayCode = parts[1] || 'today';
    const fmt = parts[2] || 'inperson';
    const unit = parts.slice(3).join('_') || 'PORTFOLIO';

    const timeMap = { '0900': '09:00', '1100': '11:00', '1400': '14:00', '1600': '16:00' };
    const timeLabel = timeMap[timeCode] || '09:00';
    const fmtLabel = fmt === 'video' ? (isJP ? 'ビデオ通話' : 'Video call') : (isJP ? 'プノンペン現地対面内覧' : 'In person in Phnom Penh');

    let displayName = unit;
    if (unit === 'PORTFOLIO') displayName = isJP ? '厳選ポートフォリオ候補' : 'Curated Portfolio Units';
    else if (unit === 'RENT') displayName = isJP ? 'プノンペン厳選賃貸物件' : 'Curated Rental Residences';
    else if (unit === 'SALE') displayName = isJP ? 'プノンペン厳選購入物件' : 'Curated Acquisition Condos';

    const targetYmd = resolveTourDayYmd(dayCode);
    const slotWindow = buildTourSlotWindow(targetYmd, timeCode);
    const dayLabel = formatTourDayLabel(dayCode, targetYmd, isJP);

    // Re-check Google Calendar availability before confirming (prevents double-booking)
    if (slotWindow && !isTourSlotAvailable(slotWindow.start, slotWindow.end)) {
      const recSlots = findNextOpenTourSlots(1, 4, fmt, unit, isJP);
      const conflictText = isJP
        ? '⚠️ <b>ご指定の日時（' + escapeHtml(dayLabel) + ' ' + timeLabel + '）は先約が入りました。</b>\n\n空きのある別の日時をお選びください：'
        : '⚠️ <b>' + escapeHtml(dayLabel) + ' at ' + timeLabel + ' is no longer available.</b>\n\nHere are the next available times:';
      const altKeyboard = buildRecommendedSlotsKeyboard(recSlots, fmt, unit, isJP);
      editTelegram(chatId, messageId, token, conflictText, altKeyboard);
      return;
    }

    let calRes = { created: false, meetLink: '' };
    if (String(userId) !== String(NICK_CHAT_ID) && slotWindow) {
      calRes = createPendingTourEvent(slotWindow.start, slotWindow.end, displayName, fmtLabel, user, userLang, fmt === 'video');
    }

    const confirmText = isJP ?
      '✅ <b>内覧のご希望を受け付けました</b>\n\n' +
      '▫️ <b>形式：</b> ' + fmtLabel + '\n' +
      '▫️ <b>希望枠：</b> ' + escapeHtml(dayLabel) + ' ' + timeLabel + '（プノンペン時間）\n' +
      '▫️ <b>対象：</b> ' + escapeHtml(displayName) + '\n' +
      '▫️ <b>担当：</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nickが日程を確認し、1営業日以内にご連絡いたします。</blockquote>\n\n' +
      'お急ぎの場合は、以下のボタンより直接ご連絡いただけます：' :
      '✅ <b>Tour requested</b>\n\n' +
      '▫️ <b>Format:</b> ' + fmtLabel + '\n' +
      '▫️ <b>Requested slot:</b> ' + escapeHtml(dayLabel) + ' at ' + timeLabel + ' (Phnom Penh time)\n' +
      '▫️ <b>Property:</b> ' + escapeHtml(displayName) + '\n' +
      '▫️ <b>Advisor:</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nick confirms the exact time and replies within 1 business day.</blockquote>\n\n' +
      'Need immediate confirmation? Tap below:';

    const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
    const contactText = isJP ? 'LINEでNickへ連絡 ↗' : 'Message Nick on Telegram ↗';
    const confirmKeyboard = {
      inline_keyboard: [
        [{ text: contactText, url: contactUrl }],
        [{ text: isJP ? 'メインメニュー' : 'Main Menu', callback_data: 'menu_main' }]
      ]
    };

    editTelegram(chatId, messageId, token, confirmText, confirmKeyboard);

    if (String(userId) !== String(NICK_CHAT_ID)) {
      logLeadToSheet('Tour', user, userId, userLang, displayName, dayLabel + ' ' + timeLabel + ' (' + fmtLabel + ')', calRes.meetLink ? ('Meet: ' + calRes.meetLink) : '');
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: '🚨 <b>NEW TOUR REQUEST</b>\n\n' +
          '▫️ <b>Client:</b> ' + escapeHtml(userName) + '\n' +
          '▫️ <b>Slot:</b> ' + escapeHtml(dayLabel) + ' at ' + timeLabel + ' (Phnom Penh time)\n' +
          '▫️ <b>Format:</b> ' + fmtLabel + '\n' +
          '▫️ <b>Property:</b> ' + escapeHtml(displayName) + '\n' +
          (calRes.created ? '▫️ <b>Calendar:</b> Added as [Tour - Pending]\n' : '') +
          (calRes.meetLink ? '▫️ <b>Google Meet:</b> ' + escapeHtml(calRes.meetLink) + '\n' : '') +
          '▫️ <b>Status:</b> Reply within 1 business day',
        parse_mode: 'HTML'
      });
    }
    return;
  }

  // 7. /nick: 3-Step Flow
  if (dataStr === 'ask_start_wizard' || dataStr === 'ask_back_goal') {
    const card = getAskNickStep1(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('ask_goal_')) {
    const goal = dataStr.replace('ask_goal_', '');
    const card = getAskNickStep2(userLang, goal);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('ask_back_time_')) {
    const goal = dataStr.replace('ask_back_time_', '') || 'invest';
    const card = getAskNickStep2(userLang, goal);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('ask_time_')) {
    const rest = dataStr.replace('ask_time_', '').split('_');
    const time = rest[0] || 'now';
    const goal = rest[1] || 'invest';
    const card = getAskNickStep3(userLang, goal, time);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('ask_reply_first_')) {
    const parts = dataStr.replace('ask_reply_first_', '').split('_');
    const goalCode = parts[0] || 'invest';
    const timeCode = parts[1] || 'now';

    const goalMapEN = { live: 'Live in it', invest: 'Invest', rentout: 'Rent it out' };
    const goalMapJP = { live: '自分で住む', invest: '投資する', rentout: '賃貸に出す' };
    const timeMapEN = { now: 'Now', mid: 'In 3 to 6 months', later: 'Later' };
    const timeMapJP = { now: 'すぐに', mid: '3か月から6か月後', later: 'まだ先' };

    const goalLabel = (isJP ? goalMapJP[goalCode] : goalMapEN[goalCode]) || 'Invest';
    const timeLabel = (isJP ? timeMapJP[timeCode] : timeMapEN[timeCode]) || 'Now';

    const confirmText = isJP ?
      '✅ <b>ありがとうございます</b>\n\n' +
      '▫️ <b>目的：</b> ' + goalLabel + '\n' +
      '▫️ <b>時期：</b> ' + timeLabel + '\n' +
      '▫️ <b>担当：</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nickが内容を確認し、1営業日以内にご連絡いたします。</blockquote>' :
      '✅ <b>Thank you</b>\n\n' +
      '▫️ <b>Goal:</b> ' + goalLabel + '\n' +
      '▫️ <b>Timeline:</b> ' + timeLabel + '\n' +
      '▫️ <b>Advisor:</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nick will review your request and reply within 1 business day.</blockquote>';

    const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
    const contactText = isJP ? 'LINEでNickへ直接相談 ↗' : 'Message Nick on Telegram ↗';
    const confirmKeyboard = {
      inline_keyboard: [
        [{ text: contactText, url: contactUrl }],
        [{ text: isJP ? 'メインメニュー' : 'Main Menu', callback_data: 'menu_main' }]
      ]
    };

    editTelegram(chatId, messageId, token, confirmText, confirmKeyboard);

    if (String(userId) !== String(NICK_CHAT_ID)) {
      logLeadToSheet('Ask Nick', user, userId, userLang, goalLabel, timeLabel);
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: '🚨 <b>NEW ADVISORY INQUIRY · ASK NICK</b>\n\n' +
          '▫️ <b>Client:</b> ' + escapeHtml(userName) + '\n' +
          '▫️ <b>Goal:</b> ' + goalLabel + '\n' +
          '▫️ <b>Timeline:</b> ' + timeLabel + '\n' +
          '▫️ <b>Status:</b> Reply within 1 business day',
        parse_mode: 'HTML'
      });
    }
    return;
  }

  // 8. /list: Owner Intake 3-Step Flow
  if (dataStr === 'owner_start_wizard') {
    const card = getOwnerIntakeStep1(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('owner_goal_')) {
    const goal = dataStr.replace('owner_goal_', '');
    const card = getOwnerIntakeStep2(userLang, goal);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('owner_back_proj_')) {
    const goal = dataStr.replace('owner_back_proj_', '') || 'sell';
    const card = getOwnerIntakeStep2(userLang, goal);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('owner_proj_')) {
    const parts = dataStr.replace('owner_proj_', '').split('_');
    const proj = parts[0] || 'TS';
    const goal = parts[1] || 'sell';
    const card = getOwnerIntakeStep3(userLang, goal, proj);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('owner_bed_')) {
    const parts = dataStr.replace('owner_bed_', '').split('_');
    const bedCode = parts[0] || '1BR';
    const projCode = parts[1] || 'TS';
    const goalCode = parts[2] || 'sell';

    const projMapEN = { TS: 'Time Square Series', MV: 'Mekong View Series', BKK: 'BKK1 / Chamkarmon', OTHER: 'Other Phnom Penh District' };
    const projMapJP = { TS: 'Time Square シリーズ', MV: 'Mekong View シリーズ', BKK: 'BKK1 / 桑園エリア', OTHER: 'その他プノンペン市内' };
    const goalMapEN = { sell: 'Sell My Condo', rent: 'Rent My Condo' };
    const goalMapJP = { sell: 'コンドミニアム売却', rent: '賃貸募集（入居者募集）' };
    const bedMapEN = { '1BR': 'Studio / 1 bedroom (30 to 50 sqm)', '2BR': '2 bedrooms (55 to 80 sqm)', '3BR': '3+ bedrooms / Penthouse (90+ sqm)' };
    const bedMapJP = { '1BR': '1LDK / スタジオ (30から50㎡)', '2BR': '2LDK (55から80㎡)', '3BR': '3LDK以上 / ペントハウス (90㎡以上)' };

    const projLabel = (isJP ? projMapJP[projCode] : projMapEN[projCode]) || 'Time Square Series';
    const goalLabel = (isJP ? goalMapJP[goalCode] : goalMapEN[goalCode]) || 'Resale';
    const bedLabel = (isJP ? bedMapJP[bedCode] : bedMapEN[bedCode]) || '1 bedroom';

    const confirmText = isJP ?
      '✅ <b>物件掲載のお申し込みを受け付けました</b>\n\n' +
      '▫️ <b>目的：</b> ' + goalLabel + '\n' +
      '▫️ <b>プロジェクト：</b> ' + projLabel + '\n' +
      '▫️ <b>間取り：</b> ' + bedLabel + '\n' +
      '▫️ <b>担当窓口：</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nickが近隣相場と成約データを精査し、1営業日以内にご連絡いたします。</blockquote>\n\n' +
      'お部屋の写真や希望価格を直接お送りいただく場合は、以下よりご連絡ください：' :
      '✅ <b>Property intake received</b>\n\n' +
      '▫️ <b>Goal:</b> ' + goalLabel + '\n' +
      '▫️ <b>Project:</b> ' + projLabel + '\n' +
      '▫️ <b>Layout:</b> ' + bedLabel + '\n' +
      '▫️ <b>Desk:</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nick will review comparative pricing and market absorption, then contact you within 1 business day.</blockquote>\n\n' +
      'You can also send photos and exact pricing directly to Nick:';

    const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
    const contactText = isJP ? 'LINEでNickへ写真・詳細を送る ↗' : 'Send Photos & Details to Nick ↗';
    const confirmKeyboard = {
      inline_keyboard: [
        [{ text: contactText, url: contactUrl }],
        [{ text: isJP ? 'メインメニュー' : 'Main Menu', callback_data: 'menu_main' }]
      ]
    };

    editTelegram(chatId, messageId, token, confirmText, confirmKeyboard);

    if (String(userId) !== String(NICK_CHAT_ID)) {
      logLeadToSheet('List Property', user, userId, userLang, goalLabel + ' · ' + projLabel + ' · ' + bedLabel, 'Submitted');
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: '🚨 <b>NEW OWNER LISTING INTAKE</b>\n\n' +
          '▫️ <b>Owner:</b> ' + escapeHtml(userName) + '\n' +
          '▫️ <b>Goal:</b> ' + goalLabel + '\n' +
          '▫️ <b>Project:</b> ' + projLabel + '\n' +
          '▫️ <b>Layout:</b> ' + bedLabel + '\n' +
          '▫️ <b>Status:</b> Reply within 1 business day',
        parse_mode: 'HTML'
      });
    }
    return;
  }

  // 9. /faq Topics
  if (dataStr === 'faq_menu' || dataStr === 'btn_legal_guide' || dataStr === 'legal_back' || dataStr === 'guide_back') {
    const card = getFaqMenu(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('faq_')) {
    const card = getFaqTopicCard(dataStr, userLang);
    const langBucket = FAQ_FILE_IDS[userLang] || FAQ_FILE_IDS.EN || {};
    const photoId = langBucket[dataStr] || (FAQ_FILE_IDS.EN && FAQ_FILE_IDS.EN[dataStr]);
    if (photoId) {
      const res = sendTelegram('sendPhoto', token, {
        chat_id: chatId,
        photo: photoId,
        caption: card.text,
        parse_mode: 'HTML',
        reply_markup: card.reply_markup
      });
      if (res && res.ok) return;
    }
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: card.reply_markup
    });
    return;
  }

  // 10. Direct Unit Picker & Admin 1-Tap Sheet Status Update
  if (dataStr.startsWith('unit_pick_')) {
    const rest = dataStr.replace('unit_pick_', '');
    const idx = rest.indexOf('_');
    if (idx !== -1) {
      const slug = rest.slice(0, idx);
      const unitCode = rest.slice(idx + 1);
      const item = findSheetUnitInTab(slug, unitCode);
      if (item) {
        // A fresh card with its photos (an album or a photo cannot replace a text message in place)
        sendSheetUnitCard(chatId, buildSheetUnitCard(item, userLang, String(userId) === String(NICK_CHAT_ID)), token);
      }
    }
    return;
  }
}

// ── 5. MAIN MENU, MORE MENU & LANGUAGE MENU (EXACT ALIGNMENT) ──

function getMainMenu(lang, firstName) {
  if (lang === 'JP') {
    return {
      text: '<b>NICK | カンボジア不動産投資</b>\n' +
        '<i>プノンペン在住・日本語対応</i>\n\n' +
        '買う前に、正しく比較しましょう。\n' +
        'ご用件をお選びください：',
      reply_markup: {
        inline_keyboard: [
          [{ text: '物件を購入する', callback_data: 'lead_flow_buy' }],
          [{ text: '賃貸物件を探す', callback_data: 'lead_flow_rent' }],
          [{ text: '内覧を予約する', callback_data: 'btn_book_PORTFOLIO' }],
          [{ text: '購入ガイド (PDF)', callback_data: 'btn_purchase_guide' }],
          [{ text: 'その他', callback_data: 'btn_more_menu' }],
          [
            { text: '言語', callback_data: 'btn_change_lang' },
            { text: 'Nickに相談', url: 'https://line.me/ti/p/@615ueovq' }
          ]
        ]
      }
    };
  }

  if (lang === 'KH') {
    return {
      text: '<b>NICK | カンボジア不動産投資</b>\n' +
        '<i>ទិញអចលនទ្រព្យនៅកម្ពុជា ជាមួយភាពច្បាស់លាស់</i>\n\n' +
        'ប្រៀបធៀបឱ្យបានត្រឹមត្រូវ មុនពេលទិញ។\n' +
        'តើអ្នកចង់ធ្វើអ្វី?',
      reply_markup: {
        inline_keyboard: [
          [{ text: 'ទិញអចលនទ្រព្យ', callback_data: 'lead_flow_buy' }],
          [{ text: 'រកផ្ទះជួល', callback_data: 'lead_flow_rent' }],
          [{ text: 'ណាត់ការមើលអចលនទ្រព្យ', callback_data: 'btn_book_PORTFOLIO' }],
          [{ text: 'ឯកសារឥតគិតថ្លៃ (PDF)', callback_data: 'btn_purchase_guide' }],
          [{ text: 'ផ្សេងៗ', callback_data: 'btn_more_menu' }],
          [
            { text: 'ភាសា', callback_data: 'btn_change_lang' },
            { text: 'ទាក់ទង Nick', url: 'https://t.me/Nick_REAKH' }
          ]
        ]
      }
    };
  }

  // Default: EN
  return {
    text: '<b>NICK | カンボジア不動産投資</b>\n' +
      '<i>Phnom Penh property, by the numbers</i>\n\n' +
      'Compare properly before you buy.\n' +
      'What would you like to do?',
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Find a property to buy', callback_data: 'lead_flow_buy' }],
        [{ text: 'Find a place to rent', callback_data: 'lead_flow_rent' }],
        [{ text: 'Book a tour', callback_data: 'btn_book_PORTFOLIO' }],
        [{ text: 'Free Guide (PDF)', callback_data: 'btn_purchase_guide' }],
        [{ text: 'More', callback_data: 'btn_more_menu' }],
        [
          { text: 'Language', callback_data: 'btn_change_lang' },
          { text: 'Talk to Nick', url: 'https://t.me/Nick_REAKH' }
        ]
      ]
    }
  };
}

function getMoreMenu(lang) {
  if (lang === 'JP') {
    return {
      text: '<b>その他</b>\n\nそのほかのメニューです。',
      reply_markup: {
        inline_keyboard: [
          [{ text: 'よくある質問', callback_data: 'faq_menu' }],
          [{ text: '物件のチェックを依頼', callback_data: 'btn_check_listing' }],
          [{ text: 'ご自身の数値で試算', callback_data: 'btn_estimate_yield' }],
          [{ text: '物件を貸したい・売りたい (オーナー様)', callback_data: 'owner_start_wizard' }],
          [{ text: '開発プロジェクト一覧', callback_data: 'menu_projects' }],
          [{ text: '戻る', callback_data: 'menu_main' }]
        ]
      }
    };
  }

  if (lang === 'KH') {
    return {
      text: '<b>ផ្សេងៗ</b>\n\nអ្វីៗផ្សេងទៀតដែលប្រព័ន្ធអាចធ្វើបាន។',
      reply_markup: {
        inline_keyboard: [
          [{ text: 'សំណួរញឹកញាប់', callback_data: 'faq_menu' }],
          [{ text: 'ពិនិត្យបញ្ជីអចលនទ្រព្យឱ្យខ្ញុំ', callback_data: 'btn_check_listing' }],
          [{ text: 'ប៉ាន់ស្មានតាមលេខខ្ញុំ', callback_data: 'btn_estimate_yield' }],
          [{ text: 'ដាក់លក់ ឬដាក់ជួល (ម្ចាស់ផ្ទះ)', callback_data: 'owner_start_wizard' }],
          [{ text: 'គម្រោងអភិវឌ្ឍន៍', callback_data: 'menu_projects' }],
          [{ text: 'ត្រឡប់ក្រោយ', callback_data: 'menu_main' }]
        ]
      }
    };
  }

  return {
    text: '<b>More</b>\n\nEverything else the bot can do.',
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Common questions', callback_data: 'faq_menu' }],
        [{ text: 'Check a listing for me', callback_data: 'btn_check_listing' }],
        [{ text: 'Estimate with my numbers', callback_data: 'btn_estimate_yield' }],
        [{ text: 'List Your Property (Owners & Landlords)', callback_data: 'owner_start_wizard' }],
        [{ text: 'Developer projects', callback_data: 'menu_projects' }],
        [{ text: 'Back', callback_data: 'menu_main' }]
      ]
    }
  };
}

function getCheckListingCard(lang) {
  if (lang === 'JP') {
    return {
      text: '<b>物件のチェックを依頼</b>\n\n他のサイトで気になる物件を見つけましたか？リンク、スクリーンショット、またはご自身の計算をお送りください。購入を進める前に確認すべき点をNickがお伝えします。',
      reply_markup: { inline_keyboard: [[{ text: '戻る', callback_data: 'btn_more_menu' }]] }
    };
  }
  if (lang === 'KH') {
    return {
      text: '<b>ពិនិត្យបញ្ជីអចលនទ្រព្យឱ្យខ្ញុំ</b>\n\nរកឃើញអ្វីមួយនៅលើអ៊ីនធឺណិតឬ? សូមផ្ញើតំណ ឬរូបថតអេក្រង់។\nNick នឹងប្រាប់អ្នកថាគួរពិនិត្យអ្វីមុនពេលបន្ត។',
      reply_markup: { inline_keyboard: [[{ text: 'ត្រឡប់ក្រោយ', callback_data: 'btn_more_menu' }]] }
    };
  }
  return {
    text: '<b>Check a listing for me</b>\n\nFound something online? Send the link, a screenshot or your own calculation. Nick will tell you what to check before you go further.',
    reply_markup: { inline_keyboard: [[{ text: 'Back', callback_data: 'btn_more_menu' }]] }
  };
}

function getEstimateYieldCard(lang) {
  if (lang === 'JP') {
    return {
      text: '<b>ご自身の数値で試算</b>\n\n3つの質問のあと、年間の手取りが分かります。\n\n<b>① 物件の価格は？</b>（ドル）\n例：<code>68000</code>\n\n<i>価格、家賃、広さの3つをまとめて <code>68000 650 35</code> と送ることもできます。</i>',
      reply_markup: { inline_keyboard: [[{ text: '戻る', callback_data: 'btn_more_menu' }]] }
    };
  }
  return {
    text: '<b>Estimate with my numbers</b>\n\nThree short questions, then you see what you keep each year.\n\n<b>① What is the price?</b> (USD)\nExample: <code>68000</code>\n\n<i>You can also send all three at once: price, rent, size, like <code>68000 650 35</code></i>',
    reply_markup: { inline_keyboard: [[{ text: 'Back', callback_data: 'btn_more_menu' }]] }
  };
}

function handleEstimateInput(chatId, text, modeState, userLang, token) {
  const isJP = userLang === 'JP';
  const nums = (String(text || '').replace(/[,，]/g, '').match(/\d+(?:\.\d+)?/g) || []).map(Number);

  if (nums.length >= 2) {
    clearUserMode(chatId);
    const price = nums[0];
    const rent = nums[1];
    const size = nums[2] || 0;
    return sendEstimateResult(chatId, price, rent, size, isJP, token);
  }

  const val = nums[0] || 0;
  if (modeState.step === 'price') {
    if (val <= 0) {
      sendTelegram('sendMessage', token, {
        chat_id: chatId,
        text: isJP ? '価格を数字で送ってください。\n例：<code>68000</code>' : 'Please send the price as a number.\nExample: <code>68000</code>',
        parse_mode: 'HTML'
      });
      return;
    }
    setUserMode(chatId, { mode: 'estimate', step: 'rent', price: val });
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: isJP ? '<b>② 想定の月額家賃は？</b>（ドル）\n例：<code>650</code>' : '<b>② What is the monthly rent?</b> (USD)\nExample: <code>650</code>',
      parse_mode: 'HTML'
    });
    return;
  }

  if (modeState.step === 'rent') {
    if (val <= 0) {
      sendTelegram('sendMessage', token, {
        chat_id: chatId,
        text: isJP ? '月額家賃を数字で送ってください。\n例：<code>650</code>' : 'Please send the monthly rent as a number.\nExample: <code>650</code>',
        parse_mode: 'HTML'
      });
      return;
    }
    setUserMode(chatId, { mode: 'estimate', step: 'size', price: modeState.price, rent: val });
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: isJP ? '<b>③ お部屋の広さは？</b>（㎡）\n例：<code>35</code>（不明な場合は <code>0</code>）' : '<b>③ What is the unit size?</b> (sqm)\nExample: <code>35</code> (or send <code>0</code> if unknown)',
      parse_mode: 'HTML'
    });
    return;
  }

  clearUserMode(chatId);
  sendEstimateResult(chatId, modeState.price, modeState.rent, val, isJP, token);
}

function sendEstimateResult(chatId, price, rent, size, isJP, token) {
  const year = rent * 12;
  const tax = year * 0.14;
  const mgmt = year * 0.10;
  const empty = rent;
  const bld = size > 0 ? 1.5 * size * 12 : 0;
  const net = year - tax - mgmt - empty - bld;
  const grossPct = price > 0 ? ((year / price) * 100).toFixed(1) : null;
  const netPct = price > 0 ? ((net / price) * 100).toFixed(1) : null;

  const usd = function(n) { return '$' + Math.round(n).toLocaleString('en-US'); };
  const dol = function(n) { return Math.round(n).toLocaleString('en-US') + 'ドル'; };

  let text;
  if (isJP) {
    const lines = [
      '<b>試算結果（年間）</b>',
      '<i>お送りいただいた数値に基づきます</i>',
      '',
      '家賃：' + dol(year),
      '▫️ 税金 14%：' + dol(tax),
      '▫️ 賃貸管理費 10%：' + dol(mgmt),
      '▫️ 空室 1か月：' + dol(empty)
    ];
    if (size > 0) lines.push('▫️ 建物の管理費（' + size + '㎡、1㎡あたり月1.5ドル）：' + dol(bld));
    lines.push('<b>手取り：' + dol(net) + '</b>');
    if (price > 0) lines.push('', '表面利回り ' + grossPct + '% → <b>手取りの利回り 約' + netPct + '%</b>');
    lines.push('');
    if (size <= 0) lines.push('※建物の管理費（1㎡あたり月1から2ドル）は含みません。');
    lines.push('※税金は海外在住の場合の14%です。修繕費は含みません。');
    lines.push('※利回り・価格は参考値であり、将来の収益を保証するものではありません。');
    text = lines.join('\n');
  } else {
    const lines = [
      '<b>Your estimate (per year)</b>',
      '<i>Based on the numbers you sent</i>',
      '',
      'Rent: ' + usd(year),
      '▫️ Tax 14%: ' + usd(tax),
      '▫️ Rental management 10%: ' + usd(mgmt),
      '▫️ Empty months, 1 month: ' + usd(empty)
    ];
    if (size > 0) lines.push('▫️ Building management (' + size + ' sqm at $1.5 per sqm a month): ' + usd(bld));
    lines.push('<b>You keep: ' + usd(net) + '</b>');
    if (price > 0) lines.push('', 'Gross yield ' + grossPct + '% → <b>net yield about ' + netPct + '%</b>');
    lines.push('');
    if (size <= 0) lines.push('Building management ($1 to $2 per sqm a month) is not included.');
    lines.push('Tax is the 14% for owners living abroad. Repairs are not included.');
    lines.push('Yields and prices are for reference only and do not guarantee future income.');
    text = lines.join('\n');
  }

  sendTelegram('sendMessage', token, {
    chat_id: chatId,
    text: text,
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [{ text: isJP ? 'もう一度試算する' : 'Estimate again', callback_data: 'btn_estimate_yield' }],
        [{ text: isJP ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }]
      ]
    }
  });
}

function getLanguageMenu() {
  return {
    text: 'Choose your language / 言語を選択してください / ជ្រើសរើសភាសា',
    reply_markup: {
      inline_keyboard: [
        [
          { text: 'English', callback_data: 'set_lang_EN' },
          { text: '日本語', callback_data: 'set_lang_JP' },
          { text: 'ខ្មែរ', callback_data: 'set_lang_KH' }
        ],
        [
          { text: 'Back', callback_data: 'menu_main' }
        ]
      ]
    }
  };
}

// ── 6. /EXPLORE 3-STEP SEARCH CONCIERGE (V3.1 CLEAN) ──────────

function getSearchStep1(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '<b>ご希望の目的</b>\n<i>ステップ1/3</i>\n\nプノンペンでのご用件をお選びください：' :
    '<b>Your Objective</b>\n<i>Step 1 of 3</i>\n\nWhat are you looking for in Phnom Penh?';

  const inline_keyboard = isJP ? [
    [{ text: '物件を購入する (売買)', callback_data: 'srch_step1_sale' }],
    [{ text: '賃貸物件を探す (賃貸)', callback_data: 'srch_step1_rent' }],
    [{ text: '所有物件を掲載する (オーナー様)', callback_data: 'owner_start_wizard' }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: 'Buy a property', callback_data: 'srch_step1_sale' }],
    [{ text: 'Find a place to rent', callback_data: 'srch_step1_rent' }],
    [{ text: 'List your property (Owners)', callback_data: 'owner_start_wizard' }],
    [{ text: 'Main menu', callback_data: 'menu_main' }]
  ];

  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getSearchStep2(state, lang) {
  const isJP = lang === 'JP';
  const isRent = state.type === 'Rent';

  if (!isRent) {
    const text = isJP ?
      '<b>ご予算</b>\n<i>ステップ2/3</i>\n\nご希望の価格帯をお選びください：' :
      '<b>Your budget</b>\n<i>Step 2 of 3</i>\n\nWhat price range suits you?';

    const inline_keyboard = isJP ? [
      [{ text: '5万ドル未満', callback_data: 'srch_bg_sale_under50k' }],
      [{ text: '5万から10万ドル', callback_data: 'srch_bg_sale_50to100k' }],
      [{ text: '10万から20万ドル', callback_data: 'srch_bg_sale_100to200k' }],
      [{ text: '20万ドル以上', callback_data: 'srch_bg_sale_above200k' }],
      [{ text: '全価格帯', callback_data: 'srch_bg_sale_any' }],
      [{ text: '戻る', callback_data: 'srch_step0_start' }]
    ] : [
      [{ text: 'Under $50,000', callback_data: 'srch_bg_sale_under50k' }],
      [{ text: '$50,000 to $100,000', callback_data: 'srch_bg_sale_50to100k' }],
      [{ text: '$100,000 to $200,000', callback_data: 'srch_bg_sale_100to200k' }],
      [{ text: 'Above $200,000', callback_data: 'srch_bg_sale_above200k' }],
      [{ text: 'All budgets', callback_data: 'srch_bg_sale_any' }],
      [{ text: 'Back', callback_data: 'srch_step0_start' }]
    ];
    return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
  } else {
    const text = isJP ?
      '<b>ご予算</b>\n<i>ステップ2/3</i>\n\nご希望の月額賃料をお選びください：' :
      '<b>Monthly budget</b>\n<i>Step 2 of 3</i>\n\nWhat monthly rent suits you?';

    const inline_keyboard = isJP ? [
      [{ text: '月額 500ドル未満', callback_data: 'srch_bg_rent_under500' }],
      [{ text: '月額 500から1,000ドル', callback_data: 'srch_bg_rent_500to1000' }],
      [{ text: '月額 1,000から2,000ドル', callback_data: 'srch_bg_rent_1000to2000' }],
      [{ text: '月額 2,000ドル以上', callback_data: 'srch_bg_rent_above2000' }],
      [{ text: '全価格帯', callback_data: 'srch_bg_rent_any' }],
      [{ text: '戻る', callback_data: 'srch_step0_start' }]
    ] : [
      [{ text: 'Under $500/mo', callback_data: 'srch_bg_rent_under500' }],
      [{ text: '$500 to $1,000/mo', callback_data: 'srch_bg_rent_500to1000' }],
      [{ text: '$1,000 to $2,000/mo', callback_data: 'srch_bg_rent_1000to2000' }],
      [{ text: 'Above $2,000/mo', callback_data: 'srch_bg_rent_above2000' }],
      [{ text: 'All budgets', callback_data: 'srch_bg_rent_any' }],
      [{ text: 'Back', callback_data: 'srch_step0_start' }]
    ];
    return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
  }
}

function getSearchStep3(state, lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '<b>エリア</b>\n<i>ステップ3/3</i>\n\nプノンペンのどのエリアをご希望ですか？' :
    '<b>Your district</b>\n<i>Step 3 of 3</i>\n\nWhere in Phnom Penh?';

  const inline_keyboard = isJP ? [
    [
      { text: 'ダウンペン', callback_data: 'srch_loc_dp' },
      { text: 'トンレバサック', callback_data: 'srch_loc_tb' }
    ],
    [
      { text: 'BKK1', callback_data: 'srch_loc_bkk1' },
      { text: 'TTP', callback_data: 'srch_loc_ttp' }
    ],
    [
      { text: 'トゥールコック', callback_data: 'srch_loc_tk' },
      { text: '市内全域', callback_data: 'srch_loc_any' }
    ],
    [{ text: 'ご予算の選択に戻る', callback_data: 'srch_back_to_budget' }]
  ] : [
    [
      { text: 'Daun Penh', callback_data: 'srch_loc_dp' },
      { text: 'Tonle Bassac', callback_data: 'srch_loc_tb' }
    ],
    [
      { text: 'BKK1', callback_data: 'srch_loc_bkk1' },
      { text: 'TTP', callback_data: 'srch_loc_ttp' }
    ],
    [
      { text: 'Toul Kork', callback_data: 'srch_loc_tk' },
      { text: 'All Districts', callback_data: 'srch_loc_any' }
    ],
    [{ text: 'Back to budget', callback_data: 'srch_back_to_budget' }]
  ];

  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function renderResultsCard(state, page, lang) {
  const isJP = lang === 'JP';
  const allMatches = filterInventory(state);
  const pageSize = 3;
  const isRent = state.type === 'Rent';
  const budgetStr = getBudgetLabel(state.budget, isJP, isRent);
  const locStr = getLocLabel(state.location, isJP);
  const filterSummary = (isRent ? (isJP ? '賃貸' : 'Rent') : (isJP ? '売買' : 'Buy')) + ' · ' + locStr + ' · ' + budgetStr;

  if (allMatches.length === 0) {
    const text = isJP ?
      '<b>ご希望の条件を承りました</b>\n<i>' + escapeHtml(filterSummary) + '</i>\n\n' +
      '指定の条件に現在空室のある物件をNickが直接確認し、1営業日以内にご連絡いたします。\n' +
      'お急ぎの場合は、LINEにて直接ご相談いただけます。' :
      '<b>Your search is saved</b>\n<i>' + escapeHtml(filterSummary) + '</i>\n\n' +
      'Nick will check availability and send you options for this search within 1 business day.\n' +
      'You can also message him now on Telegram.';

    const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
    const contactText = isJP ? 'LINEでNickに相談 ↗' : 'Message Nick on Telegram ↗';
    const keyboard = [
      [{ text: contactText, url: contactUrl }],
      [{ text: isJP ? '🔔 この条件の新着通知を受け取る' : '🔔 Alert me to new matches', callback_data: 'srch_alert_on' }],
      [
        { text: isJP ? '🔄 条件を変更する' : '🔄 Change my search', callback_data: 'srch_step0_start' },
        { text: isJP ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }
      ]
    ];
    return { text: text, reply_markup: { inline_keyboard: keyboard } };
  }

  const totalPages = Math.ceil(allMatches.length / pageSize) || 1;
  const curPage = Math.max(1, Math.min(page || 1, totalPages));
  const startIndex = (curPage - 1) * pageSize;
  const currentSlice = allMatches.slice(startIndex, startIndex + pageSize);

  let text = '<b>' + (isJP ? 'ご希望に近い物件' : 'Close to your search') + '</b>\n' +
    '<i>' + escapeHtml(filterSummary) + '</i>\n\n';

  text += currentSlice.map(function(item) {
    return formatListingBlock(item, isJP);
  }).join('\n\n');

  text += '\n\n<i>' + (isJP ? '※販売・空室状況と価格は、お問い合わせいただいた時点で確認します。' : 'Availability and price are confirmed when you ask.') + '</i>';

  const keyboard = [];
  if (curPage < totalPages) {
    keyboard.push([{ text: isJP ? '次の3件を見る ➡' : 'Next 3 listings ➡', callback_data: 'srch_pg_' + (curPage + 1) }]);
  } else if (totalPages > 1 && curPage === totalPages) {
    keyboard.push([{ text: isJP ? '最初の3件に戻る ⬅' : 'Back to first 3 ⬅', callback_data: 'srch_pg_1' }]);
  }

  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickに相談 ↗' : 'Message Nick on Telegram ↗';
  keyboard.push([{ text: contactText, url: contactUrl }]);
  keyboard.push([{ text: isJP ? '🔔 この条件の新着通知を受け取る' : '🔔 Alert me to new matches', callback_data: 'srch_alert_on' }]);
  keyboard.push([
    { text: isJP ? '🔄 条件を変更する' : '🔄 Change my search', callback_data: 'srch_step0_start' },
    { text: isJP ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }
  ]);

  return { text: text, reply_markup: { inline_keyboard: keyboard } };
}

function formatListingBlock(l, isJP) {
  const priceFormatted = fmtUsd(l.price) + (l.type === 'Rent' ? (isJP ? '/月' : '/mo') : ' USD');
  let perSqmText = '';
  const areaForCalc = l.net || l.gross || l.sqm;
  if (l.type === 'Sale' && l.price > 0 && areaForCalc > 0) {
    const psqm = Math.round(l.price / areaForCalc);
    perSqmText = ' (' + fmtUsd(psqm) + ' / ' + (isJP ? '㎡' : 'sqm') + ')';
  }

  const specsParts = [];
  if (l.net && l.gross) {
    specsParts.push(isJP ? l.net + '㎡（専有）/ ' + l.gross + '㎡（総面積）' : l.net + ' sqm net / ' + l.gross + ' sqm gross');
  } else if (l.net) {
    specsParts.push(isJP ? l.net + '㎡（専有）' : l.net + ' sqm net');
  } else if (l.gross) {
    specsParts.push(isJP ? l.gross + '㎡（総面積）' : l.gross + ' sqm gross');
  } else if (l.sqm > 0) {
    specsParts.push(l.sqm + ' ' + (isJP ? '㎡' : 'sqm'));
  }

  if (l.beds) {
    specsParts.push(isJP ? l.beds + 'LDK' : l.beds + 'BR');
  }

  if (l.floor) {
    specsParts.push(isJP ? l.floor + '階' : 'Floor ' + l.floor);
  }

  const specsLine = specsParts.join(' · ');
  const photoText = isJP ? '実物写真・詳細を見る ↗' : 'Photos and details ↗';
  const cleanLink = escapeHtml(l.photo || 'https://t.me/NickREAKH');

  let block = '<blockquote><b>' + escapeHtml(l.name) + '</b> · ' + escapeHtml(l.district) + '\n';
  block += '▫️ <b>' + (isJP ? '価格' : 'Price') + ':</b> ' + priceFormatted + perSqmText + '\n';
  if (specsLine) {
    block += '▫️ <b>' + (isJP ? '仕様' : 'Specs') + ':</b> ' + escapeHtml(specsLine) + '\n';
  }
  block += '🔗 <a href="' + cleanLink + '">' + photoText + '</a></blockquote>';
  return block;
}

// ── 7. DEVELOPER PROJECTS DIRECTORY ───────────────────────────

function getProjectsMenu(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '<b>開発プロジェクト一覧</b>\n\n▫️ <i>プノンペン・シアヌークビルのデベロッパー直接販売物件（無金利分割対応）</i>\n\n詳細・代表間取りを見るプロジェクトをお選びください：' :
    '<b>DEVELOPER PROJECTS</b>\n\n▫️ <i>Official developer inventory and 0% interest payment plans in Phnom Penh & Sihanoukville.</i>\n\nSelect a development below to view pricing and payment terms:';

  const inline_keyboard = [
    [{ text: 'Time Square 7 (TK) · From $78.5k', callback_data: 'menu_ts7' }],
    [{ text: 'Time Square 8 (TTP) · From $84k', callback_data: 'ts8_menu_main' }],
    [{ text: 'Time Square 9 (BKK1) · From $50k', callback_data: 'menu_ts9' }],
    [{ text: 'Time Square 10 (Beachfront) · From $67k', callback_data: 'menu_ts10' }],
    [{ text: 'Time Square 11 (BKK3) · From $38k', callback_data: 'menu_ts11' }],
    [
      { text: 'Mekong View 2 · From $87k', callback_data: 'menu_mvt2' },
      { text: 'Mekong View 6 · From $94k', callback_data: 'menu_mvt6' }
    ],
    [{ text: isJP ? '条件を指定して探す' : 'Other Projects (Custom Search)', callback_data: 'srch_step0_start' }],
    [{ text: isJP ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }]
  ];

  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getProjectOverviewCard(slug, lang) {
  const isJP = lang === 'JP';
  const specs = {
    ts7: {
      title: 'TIME SQUARE 7 · TOUL KORK',
      loc: 'Toul Kork, Phnom Penh',
      handover: 'Q4 2027',
      price: 'From $78,500 Net ($1,208 / sqm)',
      campaign: 'Special 1BR Duplex: 40C2 $78.5k, 41B1 & 41E1 $79.5k · 12% + $3,000 duplex promo · Christmas: Buy 3 +3%, Buy 5 +5%',
      plan: '▫️ Booking: $500 or $1,000\n▫️ SPA: 10% or 20% (less booking), within 14 days\n▫️ Installments: 35 Months @ 1%/mo (0% interest)\n▫️ Remaining Balance: 55% (or 45% with 20% SPA) in the final month'
    },
    ts8: {
      title: 'TIME SQUARE 8 · TOUL TOMPOUNG',
      loc: 'Toul Tompoung (Russian Market), Phnom Penh',
      handover: 'Q4 2028',
      price: 'From $84,000 Net ($1,400 / sqm)',
      campaign: '10% + $3k–$5k rebate · Special Units: 37D $84k, 37Q $100k, 46M $103k, 43G $130k · Christmas: Buy 3 +3%, Buy 5 +5%',
      plan: '▫️ Booking: $500 or $1,000\n▫️ SPA: 10% or 20% (less booking), within 14 days\n▫️ Installments: 35 Months @ 1%/mo (0% interest)\n▫️ Remaining Balance: 55% (or 45% with 20% SPA) in the final month'
    },
    ts9: {
      title: 'TIME SQUARE 9 · BKK1',
      loc: 'Street 306, BKK1, Phnom Penh',
      handover: 'Q4 2027',
      price: 'From $50,058 Net ($1,726 / sqm)',
      campaign: '10% to 15% + up to $4,000 rebate · Christmas: Type X (20F+) extra $1,000 off · Buy 3 extra 3% off, Buy 5 extra 5% off (excl. Type X 20F+)',
      plan: '▫️ Booking: $500 or $1,000\n▫️ SPA: 10% or 20% (less booking), within 14 days\n▫️ Installments: 45 Months @ 1%/mo (0% interest)\n▫️ Remaining Balance: 45% (or 35% with 20% SPA) in the final month'
    },
    ts10: {
      title: 'TIME SQUARE 10 · BEACHFRONT',
      loc: 'Otres Beachfront, Sihanoukville',
      handover: 'Q4 2027',
      price: 'From $67,738 Net ($1,042 / sqm)',
      campaign: '14% developer discount · Christmas: Buy 3 extra 3% off, Buy 5 extra 5% off',
      plan: '▫️ Booking: $500 or $1,000\n▫️ SPA: 10% or 20% (less booking), within 14 days\n▫️ Installments: 45 Months @ 1%/mo (0% interest)\n▫️ Remaining Balance: 45% (or 35% with 20% SPA) in the final month'
    },
    ts11: {
      title: 'TIME SQUARE 11 · BKK3',
      loc: 'BKK3 / Toul Tompoung, Phnom Penh',
      handover: 'Q4 2027',
      price: 'From $38,965 Net ($1,299 / sqm)',
      campaign: '10% developer discount · Last Type B/C/S Units: 13S3 $38,965, 24S1 $41,382, 29S3 $43,799, 37C5 $64,746, 32B2 $67,327, 34B2 $68,688 · Christmas: Buy 3 +3%, Buy 5 +5% (excl. S Type)',
      plan: '▫️ Booking: $500 or $1,000\n▫️ SPA: 10% or 20% (less booking), within 14 days\n▫️ Installments: 35 Months @ 1%/mo (0% interest)\n▫️ Remaining Balance: 55% (or 45% with 20% SPA) in the final month'
    },
    mvt2: {
      title: 'MEKONG VIEW 2 · CHROY CHANGVAR',
      loc: 'Chroy Changvar Peninsula, Phnom Penh',
      handover: 'Completed (Ready to Move In)',
      price: 'From $87,495 Net ($940 / sqm)',
      campaign: '5% developer discount (or 15% cash discount)',
      plan: '▫️ Option 1: 10% Down · 24 Months @ 1%/mo · 66% Handover\n▫️ Option 2: 100% Cash with 15% Instant Discount'
    },
    mvt6: {
      title: 'MEKONG VIEW 6 · CHROY CHANGVAR',
      loc: 'Riverfront Chroy Changvar, Phnom Penh',
      handover: 'Completed (Ready to Move In)',
      price: 'From $94,810 Net ($1,243 / sqm)',
      campaign: '5% developer discount (or 15% cash discount)',
      plan: '▫️ Option 1: 10% Down · 24 Months @ 1%/mo · 66% Handover\n▫️ Option 2: 100% Cash with 15% Instant Discount'
    }
  };

  const p = specs[slug] || specs.ts8;
  const sheetStats = getSheetProjectStats(slug);
  const priceLine = sheetStats && sheetStats.minAvailablePrice
    ? (sheetStats.maxAvailablePrice && sheetStats.maxAvailablePrice > sheetStats.minAvailablePrice
        ? fmtUsd(sheetStats.minAvailablePrice) + ' to ' + fmtUsd(sheetStats.maxAvailablePrice) + ' Net'
        : 'From ' + fmtUsd(sheetStats.minAvailablePrice) + ' Net')
    : (sheetStats && sheetStats.total > 0 && sheetStats.available === 0 ? 'Sold Out' : p.price);
  let campaignText = p.campaign;
  if (sheetStats && (sheetStats.maxDiscount > 0 || sheetStats.maxRebate > 0)) {
    const cParts = [];
    if (sheetStats.maxDiscount > 0) cParts.push((isJP ? '最大' + sheetStats.maxDiscount + '%割引' : 'Up to ' + sheetStats.maxDiscount + '% discount'));
    const maxReb = slug === 'ts9' ? Math.max(4000, Number(sheetStats.maxRebate || 0)) : Number(sheetStats.maxRebate || 0);
    if (maxReb > 0) cParts.push((isJP ? '最大' + fmtUsd(maxReb) + 'キャッシュバック' : 'Up to ' + fmtUsd(maxReb) + ' rebate'));
    if (slug === 'ts7') {
      cParts.push(isJP ? '特別価格1BR: 40C2 $78.5k · 41B1 $79.5k · 41E1 $79.5k' : 'Special 1BR: 40C2 $78.5k · 41B1 $79.5k · 41E1 $79.5k');
    }
    if (slug === 'ts8') {
      cParts.push(isJP ? '特別価格住戸: 37D $84k · 37Q $100k · 46M $103k · 43G $130k' : 'Special Units: 37D $84k · 37Q $100k · 46M $103k · 43G $130k');
    }
    if (slug === 'ts9') {
      cParts.push(isJP ? 'クリスマス特典：Type X(20F+) さらに$1,000割引 · 3戸で+3% / 5戸で+5%割引' : 'Christmas: Type X (20F+) extra $1,000 off · Buy 3 extra 3% off · Buy 5 extra 5% off');
    } else if (slug === 'ts11') {
      cParts.push(isJP ? 'クリスマス特典：3戸購入+3%割引 / 5戸購入+5%割引（Sタイプ除く）' : 'Christmas: Buy 3 extra 3% off · Buy 5 extra 5% off (excl. S Type)');
    } else if (['ts7', 'ts8', 'ts10'].indexOf(slug) !== -1) {
      cParts.push(isJP ? 'クリスマス特典：3戸購入+3%割引 / 5戸購入+5%割引' : 'Christmas: Buy 3 extra 3% off · Buy 5 extra 5% off');
    }
    campaignText = cParts.join(' · ');
  }
  const availabilityRow = sheetStats && sheetStats.total > 0
    ? '▫️ <b>' + (isJP ? '現在の空き状況' : 'Availability') + ':</b> ' +
      (isJP
        ? sheetStats.available + '戸 販売中 / ' + sheetStats.reserved + '戸 商談中 / ' + sheetStats.sold + '戸 成約済み'
        : sheetStats.available + ' available · ' + sheetStats.reserved + ' reserved · ' + sheetStats.sold + ' sold') + '\n'
    : '';

  const text = '<b>' + p.title + '</b>\n\n' +
    '▫️ <b>' + (isJP ? '所在地' : 'Location') + ':</b> ' + p.loc + '\n' +
    '▫️ <b>' + (isJP ? '引き渡し' : 'Handover') + ':</b> ' + p.handover + '\n' +
    '▫️ <b>' + (isJP ? '権利形態' : 'Title') + ':</b> Foreign Freehold Strata Title\n' +
    '▫️ <b>' + (isJP ? '販売価格帯' : 'Price Range') + ':</b> ' + priceLine + '\n' +
    '▫️ <b>' + (isJP ? '特典・割引' : 'Campaign') + ':</b> ' + escapeHtml(campaignText) + '\n' +
    availabilityRow + '\n' +
    '<blockquote><b>' + (isJP ? '支払いプラン' : 'Developer Payment Plan') + ':</b>\n' +
    p.plan + '</blockquote>\n\n' +
    '<i>' + (isJP ? '※利回り・価格は参考値であり、将来の収益を保証するものではありません。' : 'Yields and prices are for reference only and do not guarantee future income.') + '</i>';

  const vipUrl = 'https://www.nickcambodia.com/vip-desk/?project=' + encodeURIComponent(slug);
  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickに詳細を聞く ↗' : 'Ask Nick for floor plans & sheets ↗';

  const inline_keyboard = [
    [{ text: isJP ? '🏠 空室一覧・見積もりを見る' : '🏠 Available Units & Quotations', callback_data: 'proj_units_' + slug }],
    [{ text: isJP ? '📋 VIP Deskで全価格表を見る ↗' : '📋 Open Price List (VIP Desk) ↗', url: vipUrl }],
    [{ text: contactText, url: contactUrl }],
    [{ text: isJP ? '内覧を予約する' : 'Book Private Tour', callback_data: 'btn_book_' + slug.toUpperCase() }],
    [{ text: isJP ? 'プロジェクト一覧に戻る' : '« Back to All Projects', callback_data: 'menu_projects' }]
  ];

  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getProjectUnitsBrowserCard(slug, lang) {
  const isJP = lang === 'JP';
  const st = getSheetProjectStats(slug);
  const units = st && Array.isArray(st.topUnits) ? st.topUnits : [];
  const vipUrl = 'https://www.nickcambodia.com/vip-desk/?project=' + encodeURIComponent(slug);
  if (units.length === 0) {
    return {
      text: '<b>' + slug.toUpperCase() + '</b>\n\n' + (isJP ? '販売中の部屋はVIP DeskまたはNickへお問い合わせください。' : 'View full availability on VIP Desk or ask Nick directly.'),
      reply_markup: {
        inline_keyboard: [
          [{ text: isJP ? '📋 VIP Deskで全価格表を見る ↗' : '📋 Open Price List (VIP Desk) ↗', url: vipUrl }],
          [{ text: isJP ? '⬅ プロジェクト詳細へ' : '⬅ Back to Project', callback_data: 'proj_view_' + slug }]
        ]
      }
    };
  }
  const rows = units.map(function(u) {
    const areaPart = u.gross > 0 ? (' · ' + u.gross + '㎡') : (u.net > 0 ? (' · ' + u.net + '㎡') : '');
    const bedPart = u.beds ? (' · ' + u.beds + 'BR') : '';
    return [{
      text: 'Unit ' + u.unitCode + ' · ' + fmtUsd(u.netPrice) + bedPart + areaPart,
      callback_data: 'unit_pick_' + slug + '_' + u.unitCode
    }];
  });
  rows.push([{ text: isJP ? '📋 VIP Deskで全' + st.available + '戸を見る ↗' : '📋 View all ' + st.available + ' units in VIP Desk ↗', url: vipUrl }]);
  rows.push([{ text: isJP ? '⬅ プロジェクト詳細へ' : '⬅ Back to Project', callback_data: 'proj_view_' + slug }]);
  const text = isJP
    ? '🏢 <b>' + slug.toUpperCase() + ' · 販売中ピックアップ（価格順）</b>\n\n部屋をタップすると詳細・<b>お支払いスケジュール</b>をご覧いただけます。直接番号（例：<code>' + escapeHtml(units[0].unitCode) + '</code>）を送っても検索できます。'
    : '🏢 <b>' + slug.toUpperCase() + ' · Available Units (Lowest Net Price)</b>\n\nTap any unit to view specs and the <b>Payment Schedule</b>, or type any unit code (e.g. <code>' + escapeHtml(units[0].unitCode) + '</code>).';
  return { text: text, reply_markup: { inline_keyboard: rows } };
}

// Payment plans (Nick, 7 Dec 2026). Every Time Square project: booking $500 or $1,000, SPA 10% or 20%, 1% a month
// (35 or 45 months), then the remaining balance in the final month. Same maths as the VIP desk and @Nick_Cambodia_Bot.
const PLAN_MONTHS = { ts7: 35, ts8: 35, ts9: 45, ts10: 45, ts11: 35, mvt2: 24, mvt6: 24 };
function cloudPaymentPlan(slug, net, spaPct) {
  const months = PLAN_MONTHS[slug] || 35;
  const price = Math.max(0, Math.round((Number(net) || 0) * 100) / 100);
  const bk = Math.min(1000, price);
  // Exact cents like the VIP desk schedule: SPA less booking, 1% a month, then the remaining percentage
  const monthly = price / 100;
  const remPct = 100 - spaPct - months;
  return { months: months, booking: bk, spaDue: Math.max(0, (price * spaPct) / 100 - bk), monthly: monthly, instTotal: monthly * months, remPct: remPct, remaining: Math.max(0, (price * remPct) / 100) };
}

// Opens on 10% SPA; Time Square units get one button that switches to 20% (and back) in the same message.
function buildCloudUnitQuotationCard(u, lang, spaPick) {
  const isJP = lang === 'JP';
  const net = Math.round(Number(u.netPrice || u.listPrice || 0));
  const isTs = cloudIsTimeSquare(u.slug);
  const spa = isTs && Number(spaPick) === 20 ? 20 : 10;
  const otherSpa = isTs ? (spa === 10 ? 20 : 10) : 0;
  const areaStr = [u.gross > 0 ? (u.gross + ' sqm ' + (isJP ? '総面積' : 'gross')) : '', u.net > 0 ? (u.net + ' sqm ' + (isJP ? '専有面積' : 'net')) : ''].filter(Boolean).join(' · ') || 'See floor plan';
  const projName = CLOUD_PROJ_NAMES[u.slug] || u.tabName;
  const p = cloudPaymentPlan(u.slug, net, spa);
  const block = isJP
    ? '<blockquote><b>SPA ' + spa + '%プラン</b>\n' +
      '① 予約金: ' + psFmtMoney(p.booking) + '\n' +
      '② SPA（' + spa + '%・予約金差引）: ' + psFmtMoney(p.spaDue) + '\n' +
      '③ 分割払い: ' + p.months + 'か月 × 月々' + psFmtMoney(p.monthly) + '（計 ' + psFmtMoney(p.instTotal) + '）\n' +
      '④ 残金（' + p.remPct + '%・最終月）: ' + psFmtMoney(p.remaining) + '</blockquote>'
    : '<blockquote><b>' + spa + '% SPA plan</b>\n' +
      '① Booking: ' + psFmtMoney(p.booking) + '\n' +
      '② SPA (' + spa + '% less booking): ' + psFmtMoney(p.spaDue) + '\n' +
      '③ Installments: ' + p.months + ' × ' + psFmtMoney(p.monthly) + ' / mo (' + psFmtMoney(p.instTotal) + ')\n' +
      '④ Remaining Balance (' + p.remPct + '%, final month): ' + psFmtMoney(p.remaining) + '</blockquote>';
  const foot = isJP
    ? (isTs ? '予約金は$500または$1,000。SPAのお支払いが同額増減し、合計は変わりません。\n' : '') + '無金利の分割プラン・銀行審査不要。合計 ' + fmtUsd(net) + '。'
    : (isTs ? 'Booking can be $500 or $1,000: the SPA payment moves by the same amount and the total stays the same.\n' : '') + '0% developer financing, no bank approval. Total ' + fmtUsd(net) + '.';
  const text = (isJP ? '<b>お支払いスケジュール</b>\n' : '<b>PAYMENT SCHEDULE</b>\n') +
    '<b>' + escapeHtml(projName) + ' · ' + (isJP ? '' : 'Unit ') + escapeHtml(u.unitCode) + '</b> (' + escapeHtml(areaStr) + ')\n' +
    '▫️ <b>' + (isJP ? '最終価格' : 'Net Price') + ':</b> ' + fmtUsd(net) + '\n\n' +
    block + '\n<i>' + foot + '</i>';
  const c = cloudContact(isJP);
  const keyboard = [];
  if (otherSpa) keyboard.push([{ text: isJP ? 'SPA ' + otherSpa + '%プランを見る' : 'View ' + otherSpa + '% SPA plan', callback_data: 'qspa_' + otherSpa + '_' + u.slug + '_' + u.unitCode }]);
  keyboard.push([{ text: c.text, url: c.url }]);
  keyboard.push([{ text: isJP ? '« 物件詳細に戻る' : '« Back to unit', callback_data: 'unit_pick_' + u.slug + '_' + u.unitCode }]);
  keyboard.push([{ text: isJP ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }]);
  return { text: text, reply_markup: { inline_keyboard: keyboard } };
}

// ── 8. /TOUR 3-STEP HELPERS ───────────────────────────────────

function getTourStep1(lang, unitRef) {
  const isJP = lang === 'JP';
  const unit = unitRef || 'PORTFOLIO';
  const text = isJP ?
    '📅 <b>内覧を予約</b>\n<i>ステップ1/3</i>\n\nどのように物件をご覧になりますか？' :
    '📅 <b>Book a Tour</b>\n<i>Step 1 of 3</i>\n\nHow would you like to see the property?';

  const inline_keyboard = isJP ? [
    [{ text: '🏢 プノンペンで現地内覧', callback_data: 'tour_fmt_inperson_' + unit }],
    [{ text: '🎥 ビデオ通話で内覧', callback_data: 'tour_fmt_video_' + unit }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: '🏢 In person in Phnom Penh', callback_data: 'tour_fmt_inperson_' + unit }],
    [{ text: '🎥 Video call', callback_data: 'tour_fmt_video_' + unit }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getTourStep2(lang, fmt, unitRef) {
  const isJP = lang === 'JP';
  const unit = unitRef || 'PORTFOLIO';
  const text = isJP ?
    '📅 <b>日程を選択</b>\n<i>ステップ2/3</i>\n\nご希望の日程をお選びください：' :
    '📅 <b>Pick a day</b>\n<i>Step 2 of 3</i>\n\nWhich day works best for your schedule?';

  const inline_keyboard = isJP ? [
    [{ text: '今日', callback_data: 'tour_day_today_' + fmt + '_' + unit }],
    [{ text: '明日', callback_data: 'tour_day_tomorrow_' + fmt + '_' + unit }],
    [{ text: '今週中', callback_data: 'tour_day_thisweek_' + fmt + '_' + unit }],
    [{ text: '⬅ 戻る', callback_data: 'tour_back_fmt_' + unit }]
  ] : [
    [{ text: 'Today', callback_data: 'tour_day_today_' + fmt + '_' + unit }],
    [{ text: 'Tomorrow', callback_data: 'tour_day_tomorrow_' + fmt + '_' + unit }],
    [{ text: 'This week', callback_data: 'tour_day_thisweek_' + fmt + '_' + unit }],
    [{ text: '⬅ Back', callback_data: 'tour_back_fmt_' + unit }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getTourStep3(lang, day, fmt, unitRef) {
  const isJP = lang === 'JP';
  const unit = unitRef || 'PORTFOLIO';

  if (day === 'thisweek') {
    const weekSlots = findNextOpenTourSlots(1, 4, fmt, unit, isJP);
    const text = isJP
      ? '📅 <b>空き時間を選択</b>\n<i>ステップ3/3 · プノンペン時間</i>\n\n今週の予約可能な時間帯はこちらです：'
      : '📅 <b>Pick an available time</b>\n<i>Step 3 of 3 · Phnom Penh time</i>\n\nNext open slots this week:';
    return { text: text, reply_markup: buildRecommendedSlotsKeyboard(weekSlots, fmt, unit, isJP) };
  }

  const offset = day === 'tomorrow' ? 1 : 0;
  const ymd = getPhnomPenhYmd(offset);
  const dateStr = formatYmdIso(ymd);
  const dayLabel = formatTourDayLabel(day, ymd, isJP);
  const openSlots = getOpenSlotsForYmd(ymd);

  if (openSlots.length > 0) {
    const rows = [];
    for (let i = 0; i < openSlots.length; i += 2) {
      const row = [{
        text: openSlots[i].label,
        callback_data: 'tour_time_' + openSlots[i].code + '_' + dateStr + '_' + fmt + '_' + unit
      }];
      if (openSlots[i + 1]) {
        row.push({
          text: openSlots[i + 1].label,
          callback_data: 'tour_time_' + openSlots[i + 1].code + '_' + dateStr + '_' + fmt + '_' + unit
        });
      }
      rows.push(row);
    }
    rows.push([{ text: isJP ? '⬅ 戻る' : '⬅ Back', callback_data: 'tour_back_day_' + fmt + '_' + unit }]);
    const text = isJP
      ? '📅 <b>時間を選択（' + escapeHtml(dayLabel) + '）</b>\n<i>ステップ3/3 · プノンペン時間</i>\n\nご希望の時間帯をお選びください：'
      : '📅 <b>Pick a time (' + escapeHtml(dayLabel) + ')</b>\n<i>Step 3 of 3 · Phnom Penh time</i>\n\nAvailable time windows:';
    return { text: text, reply_markup: { inline_keyboard: rows } };
  }

  // Chosen day is full or past -> automatically recommend next open slots
  const recSlots = findNextOpenTourSlots(offset + 1, 4, fmt, unit, isJP);
  const text = isJP
    ? '📅 <b>' + escapeHtml(dayLabel) + ' は満席です</b>\n<i>ステップ3/3 · プノンペン時間</i>\n\n代わりに予約可能な直近の候補時間はこちらです：'
    : '📅 <b>No open slots left for ' + escapeHtml(dayLabel) + '</b>\n<i>Step 3 of 3 · Phnom Penh time</i>\n\nRecommended next available times:';
  return { text: text, reply_markup: buildRecommendedSlotsKeyboard(recSlots, fmt, unit, isJP) };
}

// ── 9. /NICK 3-STEP HELPERS ───────────────────────────────────

function getAskNickStep1(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '👤 <b>Nickに相談</b>\n<i>ステップ1/3</i>\n\nご利用の目的をお選びください。' :
    '👤 <b>Ask Nick</b>\n<i>Step 1 of 3</i>\n\nWhat is this for?';

  const inline_keyboard = isJP ? [
    [{ text: '🏠 自分で住む', callback_data: 'ask_goal_live' }],
    [{ text: '📈 投資する', callback_data: 'ask_goal_invest' }],
    [{ text: '🔑 賃貸に出す', callback_data: 'ask_goal_rentout' }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: '🏠 Live in it', callback_data: 'ask_goal_live' }],
    [{ text: '📈 Invest', callback_data: 'ask_goal_invest' }],
    [{ text: '🔑 Rent it out', callback_data: 'ask_goal_rentout' }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getAskNickStep2(lang, goal) {
  const isJP = lang === 'JP';
  const g = goal || 'invest';
  const text = isJP ?
    '👤 <b>Nickに相談</b>\n<i>ステップ2/3</i>\n\nいつ頃をご検討ですか？' :
    '👤 <b>Ask Nick</b>\n<i>Step 2 of 3</i>\n\nWhen are you planning to buy or rent?';

  const inline_keyboard = isJP ? [
    [{ text: '⚡ すぐに', callback_data: 'ask_time_now_' + g }],
    [{ text: '⏳ 3か月から6か月後', callback_data: 'ask_time_mid_' + g }],
    [{ text: '🗓️ まだ先', callback_data: 'ask_time_later_' + g }],
    [{ text: '⬅ 戻る', callback_data: 'ask_back_goal' }]
  ] : [
    [{ text: '⚡ Now', callback_data: 'ask_time_now_' + g }],
    [{ text: '⏳ In 3 to 6 months', callback_data: 'ask_time_mid_' + g }],
    [{ text: '🗓️ Later', callback_data: 'ask_time_later_' + g }],
    [{ text: '⬅ Back', callback_data: 'ask_back_goal' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getAskNickStep3(lang, goal, time) {
  const isJP = lang === 'JP';
  const g = goal || 'invest';
  const t = time || 'now';
  const text = isJP ?
    '👤 <b>Nickに相談</b>\n<i>ステップ3/3</i>\n\nご希望の連絡方法をお選びください。' :
    '👤 <b>Ask Nick</b>\n<i>Step 3 of 3</i>\n\nHow should Nick reply?';

  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const inline_keyboard = isJP ? [
    [{ text: 'LINEで直接相談 ↗', url: contactUrl }],
    [{ text: 'TelegramでNickから連絡', callback_data: 'ask_reply_first_' + g + '_' + t }],
    [{ text: '⬅ 戻る', callback_data: 'ask_back_time_' + g }]
  ] : [
    [{ text: '💬 Message Nick now on Telegram ↗', url: contactUrl }],
    [{ text: '📩 Nick messages me first', callback_data: 'ask_reply_first_' + g + '_' + t }],
    [{ text: '⬅ Back', callback_data: 'ask_back_time_' + g }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 10. /LIST OWNER INTAKE 3-STEP HELPERS ─────────────────────

function getOwnerIntakeStep1(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '🤝 <b>物件掲載・募集（オーナー様専用）</b>\n<i>ステップ1/3 · 目的</i>\n\n所有コンドミニアムの売却または賃貸募集をお選びください：' :
    '🤝 <b>List Your Property</b>\n<i>Step 1 of 3 · Owner Intake</i>\n\nAre you looking to sell or rent out your condominium in Phnom Penh?';

  const inline_keyboard = isJP ? [
    [{ text: '🏷️ コンドミニアム売却', callback_data: 'owner_goal_sell' }],
    [{ text: '🔑 賃貸募集（入居者募集）', callback_data: 'owner_goal_rent' }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: '🏷️ Sell My Condo', callback_data: 'owner_goal_sell' }],
    [{ text: '🔑 Rent My Condo', callback_data: 'owner_goal_rent' }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getOwnerIntakeStep2(lang, goal) {
  const isJP = lang === 'JP';
  const g = goal || 'sell';
  const text = isJP ?
    '🤝 <b>物件掲載・募集（オーナー様専用）</b>\n<i>ステップ2/3 · 物件名</i>\n\n所有物件のプロジェクトまたはエリアをお選びください：' :
    '🤝 <b>List Your Property</b>\n<i>Step 2 of 3 · Development</i>\n\nWhich development or project is your property in?';

  const inline_keyboard = isJP ? [
    [{ text: 'Time Square シリーズ', callback_data: 'owner_proj_TS_' + g }],
    [{ text: 'Mekong View シリーズ', callback_data: 'owner_proj_MV_' + g }],
    [{ text: 'BKK1 / 桑園エリア', callback_data: 'owner_proj_BKK_' + g }],
    [{ text: 'その他プノンペン市内', callback_data: 'owner_proj_OTHER_' + g }],
    [{ text: '⬅ 戻る', callback_data: 'owner_start_wizard' }]
  ] : [
    [{ text: '🏢 Time Square Series', callback_data: 'owner_proj_TS_' + g }],
    [{ text: '🌊 Mekong View Series', callback_data: 'owner_proj_MV_' + g }],
    [{ text: '📍 BKK1 / Chamkarmon', callback_data: 'owner_proj_BKK_' + g }],
    [{ text: '🌐 Other Phnom Penh District', callback_data: 'owner_proj_OTHER_' + g }],
    [{ text: '⬅ Back', callback_data: 'owner_start_wizard' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getOwnerIntakeStep3(lang, goal, proj) {
  const isJP = lang === 'JP';
  const g = goal || 'sell';
  const p = proj || 'TS';
  const text = isJP ?
    '🤝 <b>物件掲載・募集（オーナー様専用）</b>\n<i>ステップ3/3 · 間取り</i>\n\nお部屋の間取り・広さをお選びください：' :
    '🤝 <b>List Your Property</b>\n<i>Step 3 of 3 · Unit Layout</i>\n\nWhat is the bedroom count or layout of your unit?';

  const inline_keyboard = isJP ? [
    [{ text: '1LDK / スタジオ (30から50㎡)', callback_data: 'owner_bed_1BR_' + p + '_' + g }],
    [{ text: '2LDK (55から80㎡)', callback_data: 'owner_bed_2BR_' + p + '_' + g }],
    [{ text: '3LDK以上 / ペントハウス (90㎡以上)', callback_data: 'owner_bed_3BR_' + p + '_' + g }],
    [{ text: '⬅ 戻る', callback_data: 'owner_back_proj_' + g }]
  ] : [
    [{ text: 'Studio / 1 bedroom (30 to 50 sqm)', callback_data: 'owner_bed_1BR_' + p + '_' + g }],
    [{ text: '2 bedrooms (55 to 80 sqm)', callback_data: 'owner_bed_2BR_' + p + '_' + g }],
    [{ text: '3+ bedrooms / Penthouse (90+ sqm)', callback_data: 'owner_bed_3BR_' + p + '_' + g }],
    [{ text: '⬅ Back', callback_data: 'owner_back_proj_' + g }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 11. /FAQ 5-TOPIC HELPERS (EXACT ALIGNMENT, ZERO HYPHENS) ─

function getFaqMenu(lang) {
  if (lang === 'JP') {
    return {
      text: '<b>よくある質問</b>\n\n知りたい項目をお選びください。',
      reply_markup: {
        inline_keyboard: [
          [{ text: '外国人の所有', callback_data: 'faq_1' }],
          [{ text: '購入にかかる費用', callback_data: 'faq_2' }],
          [{ text: '賃貸収入の税金', callback_data: 'faq_3' }],
          [{ text: '購入の流れ', callback_data: 'faq_4' }],
          [{ text: '海外から購入', callback_data: 'faq_5' }],
          [{ text: '戻る', callback_data: 'menu_main' }]
        ]
      }
    };
  }

  if (lang === 'KH') {
    return {
      text: '<b>សំណួរញឹកញាប់</b>\n\nសូមជ្រើសរើសប្រធានបទ។',
      reply_markup: {
        inline_keyboard: [
          [{ text: 'កម្មសិទ្ធិជនបរទេស', callback_data: 'faq_1' }],
          [{ text: 'ចំណាយផ្សេងៗ', callback_data: 'faq_2' }],
          [{ text: 'ពន្ធ និងថ្លៃលើការជួល', callback_data: 'faq_3' }],
          [{ text: 'ដំណើរការទិញ', callback_data: 'faq_4' }],
          [{ text: 'ទិញពីក្រៅប្រទេស', callback_data: 'faq_5' }],
          [{ text: 'ត្រឡប់ក្រោយ', callback_data: 'menu_main' }]
        ]
      }
    };
  }

  return {
    text: '<b>Common questions</b>\n\nPick a topic.',
    reply_markup: {
      inline_keyboard: [
        [{ text: 'Foreign ownership', callback_data: 'faq_1' }],
        [{ text: 'Extra costs', callback_data: 'faq_2' }],
        [{ text: 'Rental tax and fees', callback_data: 'faq_3' }],
        [{ text: 'How buying works', callback_data: 'faq_4' }],
        [{ text: 'Buying from abroad', callback_data: 'faq_5' }],
        [{ text: 'Back', callback_data: 'menu_main' }]
      ]
    }
  };
}

function getFaqTopicCard(topicId, lang) {
  const isJP = lang === 'JP';
  const isKH = lang === 'KH';

  const topics = {
    faq_1: isJP
      ? '<b>外国人も所有できます</b>\n\n▫️ <b>階数：</b>地上階より上の部屋\n▫️ <b>外国人枠：</b>1棟の70%まで\n▫️ <b>権利証：</b>ストラタタイトルが必要\n\n<blockquote>土地は、外国人の名義では所有できません。</blockquote>\n\n詳しくはLINEでご相談ください。'
      : (isKH
          ? '<b>ជនបរទេសអាចកាន់កាប់អចលនទ្រព្យបាន</b>\n\n▫️ <b>ជាន់៖</b> ចាប់ពីជាន់ទី ១ ឡើងទៅ (ក្រៅពីជាន់ផ្ទាល់ដី)\n▫️ <b>កូតាជនបរទេស៖</b> មិនលើស 70% ក្នុងមួយអគារ\n▫️ <b>ប្លង់៖</b> ត្រូវមាន Strata Title\n\n<blockquote>ជនបរទេសមិនអាចកាន់កាប់ដីក្រោមឈ្មោះខ្លួនបានទេ។</blockquote>\n\nសូមសាកសួរ Nick តាម Telegram សម្រាប់ព័ត៌មានលម្អិត។'
          : '<b>Foreigners can own property</b>\n\n▫️ <b>Floor:</b> a unit above the ground floor\n▫️ <b>Foreign quota:</b> up to 70% of a building\n▫️ <b>Title:</b> a strata title is required\n\n<blockquote>Foreigners cannot own land in their own name.</blockquote>\n\nAsk Nick on Telegram for the details.'),
    faq_2: isJP
      ? '<b>物件価格以外の費用</b>\n\n<b>購入時</b>\n▫️ <b>移転税：</b>4%\n▫️ <b>弁護士：</b>500ドル※\n▫️ <b>所有権移転の手続き費用：</b>物件による\n\n<b>保有中</b>\n▫️ <b>固定資産税：</b>年0.1%（評価額のうち約2万5,000ドルを超える部分）\n▫️ <b>建物の管理費：</b>1㎡あたり月1ドルから2ドル\n▫️ <b>賃貸管理費：</b>家賃の5%から10%\n▫️ <b>賃貸収入の税金：</b>海外在住14%、居住者10%\n\n<b>売却時</b>\n▫️ <b>キャピタルゲイン税：</b>売却益の20%（2027年1月から開始予定、変更の可能性あり）\n\n<i>※カンボジアでの一般的な費用です。弁護士によって異なり、日本人弁護士の場合は高くなります。</i>\n\n<blockquote>予約金と頭金は、物件価格に含まれます。追加の費用ではありません。</blockquote>\n\n移転税をデベロッパーが負担するキャンペーンもあります。金額は物件ごとに確認してお伝えします。'
      : (isKH
          ? '<b>ចំណាយផ្សេងៗ</b>\n\n<b>ពេលទិញ</b>\n▫️ <b>ពន្ធផ្ទេរកម្មសិទ្ធិ៖</b> 4%\n▫️ <b>មេធាវី៖</b> 500 ដុល្លារ*\n▫️ <b>ថ្លៃផ្ទេរកម្មសិទ្ធិ៖</b> អាស្រ័យលើគម្រោង\n\n<b>ពេលកាន់កាប់</b>\n▫️ <b>ពន្ធលើអចលនទ្រព្យ៖</b> 0.1% ក្នុងមួយឆ្នាំ លើតម្លៃលើសពីប្រហែល 25,000 ដុល្លារ\n▫️ <b>ថ្លៃគ្រប់គ្រងអគារ៖</b> 1 ~ 2 ដុល្លារ ក្នុងមួយម៉ែត្រការ៉េ ក្នុងមួយខែ\n▫️ <b>ថ្លៃគ្រប់គ្រងការជួល៖</b> 5% ~ 10% នៃថ្លៃជួល\n▫️ <b>ពន្ធលើចំណូលជួល៖</b> 14% បើរស់នៅក្រៅប្រទេស និង 10% បើរស់នៅក្នុងប្រទេស\n\n<blockquote>ប្រាក់កក់ និងប្រាក់បង់ដំបូង ជាផ្នែកនៃតម្លៃ មិនមែនជាចំណាយបន្ថែមទេ។</blockquote>'
          : '<b>Costs beyond the price</b>\n\n<b>When you buy</b>\n▫️ <b>Transfer tax:</b> 4%\n▫️ <b>Lawyer:</b> $500*\n▫️ <b>Title transfer fee:</b> depends on the project\n\n<b>While you own it</b>\n▫️ <b>Property tax:</b> 0.1% a year on the value above about $25,000\n▫️ <b>Building management:</b> $1 to $2 per sqm a month\n▫️ <b>Rental management:</b> 5% to 10% of the rent\n▫️ <b>Rental income tax:</b> 14% if you live abroad, 10% if resident\n\n<b>When you sell</b>\n▫️ <b>Capital gains tax:</b> 20% of the gain, scheduled from January 2027, may change\n\n<i>*The usual fee in Cambodia. It depends on the lawyer, and a foreign lawyer may cost more.</i>\n\n<blockquote>The booking fee and down payment are part of the price, not extra costs.</blockquote>\n\nSome developers pay the transfer tax as a promotion. Nick confirms the figures for each project.'),
    faq_3: isJP
      ? '<b>家賃から引かれるもの</b>\n\n▫️ <b>税金：</b>海外在住14%、居住者10%\n▫️ <b>賃貸管理費：</b>家賃の5%から10%\n▫️ <b>建物の管理費：</b>1㎡あたり月1ドルから2ドル\n▫️ <b>空室：</b>年に約10%を見込みます\n\n<blockquote>手取り ＝ 家賃 － 税金 － 賃貸管理費 － 建物の管理費 － 空室</blockquote>\n\n実際の物件での試算はLINEでどうぞ。'
      : (isKH
          ? '<b>អ្វីដែលកាត់ពីថ្លៃជួល</b>\n\n▫️ <b>ពន្ធ៖</b> 14% បើរស់នៅក្រៅប្រទេស និង 10% បើជានិវាសនជន\n▫️ <b>ថ្លៃគ្រប់គ្រងការជួល៖</b> 5% ~ 10% នៃថ្លៃជួល\n▫️ <b>ថ្លៃគ្រប់គ្រងអគារ៖</b> 1 ~ 2 ដុល្លារ ក្នុងមួយម៉ែត្រការ៉េ ក្នុងមួយខែ\n▫️ <b>ខែទំនេរ៖</b> ប្រហែល 10% ក្នុងមួយឆ្នាំ\n\n<blockquote>ចំណូលសុទ្ធ = ថ្លៃជួល − ពន្ធ − ថ្លៃគ្រប់គ្រងការជួល − ថ្លៃគ្រប់គ្រងអគារ − ខែទំនេរ</blockquote>'
          : '<b>What comes off the rent</b>\n\n▫️ <b>Tax:</b> 14% if you live abroad, 10% if resident\n▫️ <b>Rental management:</b> 5% to 10% of the rent\n▫️ <b>Building management:</b> $1 to $2 per sqm a month\n▫️ <b>Empty months:</b> plan for about 10% a year\n\n<blockquote>What you keep = rent minus tax, rental management, building management and empty months</blockquote>\n\nAsk Nick for an estimate on a real unit.'),
    faq_4: isJP
      ? '<b>購入の流れ（6ステップ）</b>\n\n① <b>予約：</b>予約金 500ドルから2,000ドル\n② <b>頭金と契約：</b>価格の20%から30%\n③ <b>分割払い：</b>建設中に支払い\n④ <b>残金：</b>引き渡し時に支払い（割合は物件によります）\n⑤ <b>引き渡し：</b>部屋を点検して鍵を受け取り\n⑥ <b>登記：</b>ご本人の名義に\n\n<blockquote>手順はほぼ共通です。違うのは、各段階の金額と期間です。</blockquote>\n\n物件ごとの支払い計画はLINEでお伝えします。'
      : (isKH
          ? '<b>ដំណើរការទិញ (៦ ជំហាន)</b>\n\n① <b>ប្រាក់កក់៖</b> 500 ~ 2,000 ដុល្លារ\n② <b>ប្រាក់បង់ដំបូង និងកិច្ចសន្យា៖</b> 20% ~ 30% នៃតម្លៃ\n③ <b>បង់រំលោះ៖</b> ក្នុងអំឡុងពេលសាងសង់\n④ <b>ប្រាក់នៅសល់៖</b> ចំនួនប្រាក់នៅសល់ បង់ពេលប្រគល់\n⑤ <b>ការប្រគល់៖</b> ពិនិត្យបន្ទប់ ហើយទទួលកូនសោ\n⑥ <b>ប្លង់៖</b> ចុះបញ្ជីផ្ទេរកម្មសិទ្ធិក្នុងនាមរបស់អ្នក\n\n<blockquote>ដំណាក់កាលជាទូទៅដូចគ្នា។ អ្វីដែលខុសគ្នា គឺចំនួនទឹកប្រាក់ និងពេលវេលានៃការបង់។</blockquote>'
          : '<b>The buying process: 6 steps</b>\n\n① <b>Booking:</b> fee of $500 to $2,000\n② <b>Down payment and contract:</b> 20% to 30%\n③ <b>Instalments:</b> during construction\n④ <b>Balance:</b> paid at handover (the share depends on the project)\n⑤ <b>Handover:</b> inspect the unit, collect the keys\n⑥ <b>Title:</b> registered in your name\n\n<blockquote>The steps are almost always the same. What changes is the amount and timing of each payment.</blockquote>\n\nAsk Nick for the plan of a specific project.'),
    faq_5: isJP
      ? '<b>海外からでも購入できます</b>\n\n① <b>オンライン：</b>物件選び、ご相談、送金まで\n② <b>契約書：</b>原本に手書きで署名（電子署名は不可）\n③ <b>国際宅配便：</b>DHLなどで原本を送り、デベロッパーや売主も署名します\n\n<blockquote>委任状による購入も可能ですが、手続きが複雑になります。</blockquote>\n\n価格と家賃は、通常、米ドルで取引されます。'
      : (isKH
          ? '<b>អាចទិញពីក្រៅប្រទេសបាន</b>\n\n① <b>តាមអនឡាញ៖</b> ជ្រើសបន្ទប់ សួរព័ត៌មាន និងផ្ទេរប្រាក់\n② <b>កិច្ចសន្យា៖</b> ចុះហត្ថលេខាដៃលើច្បាប់ដើម (មិនអាចចុះហត្ថលេខាអេឡិចត្រូនិកបានទេ)\n③ <b>ផ្ញើតាម DHL៖</b> ផ្ញើច្បាប់ដើម ហើយអ្នកលក់ ឬអ្នកអភិវឌ្ឍនឹងចុះហត្ថលេខាដែរ\n\n<blockquote>អាចប្រើលិខិតប្រគល់សិទ្ធិបាន ប៉ុន្តែដំណើរការអាចនឹងស្មុគស្មាញជាង។</blockquote>'
          : '<b>You can buy from abroad</b>\n\n① <b>Online:</b> choosing the unit, questions and transfers\n② <b>Contract:</b> signed by hand on the originals (no digital signature)\n③ <b>Courier:</b> originals go by DHL or similar, and the developer or seller signs them too\n\n<blockquote>A power of attorney is also possible, but the process is more involved.</blockquote>\n\nPrices and rents are usually in US dollars.')
  };

  const text = topics[topicId] || topics.faq_1;
  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickに相談 ↗' : (isKH ? 'និយាយជាមួយ Nick តាម Telegram ↗' : 'Message Nick on Telegram ↗');

  const inline_keyboard = [
    [{ text: contactText, url: contactUrl }],
    [{ text: isJP ? 'よくある質問' : (isKH ? 'សំណួរញឹកញាប់' : 'Common questions'), callback_data: 'faq_menu' }],
    [{ text: isJP ? '戻る' : (isKH ? 'ត្រឡប់ក្រោយ' : 'Back'), callback_data: 'menu_main' }]
  ];

  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 12. GUIDE DISPATCH HELPERS ────────────────────────────────

function sendGuidePdf(chatId, lang, token) {
  const isJP = lang === 'JP';
  const isKH = lang === 'KH';
  const cacheKey = isJP ? 'jp' : 'en';
  const fileId = GUIDE_FILE_IDS[cacheKey];

  const caption = isJP
    ? '<b>カンボジア投資ガイド 2026</b>\n\n' +
      '▫️ <b>相場：</b> 主要エリアの平米単価と家賃\n' +
      '▫️ <b>実例：</b> 5年間の手取り利回り（J Tower 2）\n' +
      '▫️ <b>税金：</b> 移転税4%と賃貸税14%の内訳\n' +
      '▫️ <b>手順：</b> 購入7ステップと権利証の確認点\n\n' +
      '<blockquote>購入前に市場価格と比較できます。ご質問は公式LINEまたは下のよくある質問へ。</blockquote>'
    : (isKH
        ? '<b>Cambodia Condo Guide 2026 (45 pages)</b>\n\n' +
          '▫️ <b>តម្លៃ៖</b> តម្លៃតាមតំបន់ និងថ្លៃជួលសង្កាត់សំខាន់ៗ\n' +
          '▫️ <b>ករណីសិក្សា៖</b> ផលចំណេញ 5 ឆ្នាំជាក់ស្តែង (J Tower 2)\n' +
          '▫️ <b>ពន្ធ៖</b> ពន្ធផ្ទេរ 4% និងពន្ធជួល 14%\n' +
          '▫️ <b>បញ្ជី៖</b> 7 ជំហានទិញ និងការផ្ទៀងផ្ទាត់ប្លង់\n\n' +
          '<blockquote>ប្រៀបធៀបតម្លៃទីផ្សារជាក់ស្តែង មុនពេលទិញ។ ឯកសារនេះជាភាសាអង់គ្លេស។</blockquote>'
        : '<b>Cambodia Condo Guide 2026 (45 pages)</b>\n\n' +
          '▫️ <b>Prices:</b> Sqm and rent map by district\n' +
          '▫️ <b>Case study:</b> Real 5 year ROI (J Tower 2)\n' +
          '▫️ <b>Taxes:</b> Transfer, rental and annual fees\n' +
          '▫️ <b>Checklist:</b> 7 steps and title checks\n\n' +
          '<blockquote>Benchmark prices and costs before you buy. Questions? Message Nick below.</blockquote>');

  const contactBtn = isJP
    ? { text: 'LINEでNickに相談 ↗', url: 'https://line.me/ti/p/@615ueovq' }
    : { text: isKH ? 'និយាយជាមួយ Nick តាម Telegram ↗' : 'Message Nick on Telegram ↗', url: 'https://t.me/Nick_REAKH' };

  const faqBtnText = isJP ? 'よくある質問' : (isKH ? 'សំណួរញឹកញាប់' : 'Common questions');
  const menuBtnText = isJP ? 'メインメニュー' : (isKH ? 'ម៉ឺនុយដើម' : 'Main menu');

  const replyMarkup = {
    inline_keyboard: [
      [contactBtn],
      [{ text: faqBtnText, callback_data: 'faq_menu' }],
      [{ text: menuBtnText, callback_data: 'menu_main' }]
    ]
  };

  sendTelegram('sendDocument', token, {
    chat_id: chatId,
    document: fileId,
    caption: caption,
    parse_mode: 'HTML',
    reply_markup: replyMarkup
  });
}

// ── 13. INVENTORY & SEARCH LOGIC ──────────────────────────────

function filterInventory(state) {
  const isRent = state.type === 'Rent';
  let matches = INVENTORY_DATA.filter(function(l) {
    return isRent ? l.type === 'Rent' : l.type === 'Sale';
  });

  if (state.location && state.location !== 'any') {
    const locMap = {
      bkk1: ['bkk1', 'bkk 1', 'boeung keng kang 1', 'bkk'],
      tb: ['tonle bassac', 'bassac', 'aeon'],
      ttp: ['chamkarmon', 'toul tompoung', 'russian market', 'ttp', 'boeng trabek'],
      tk: ['toul kork', 'boeng kak', 'tk'],
      cc: ['chroy changvar', 'chroy changva', 'ocic'],
      dp: ['daun penh', 'doun penh', 'riverside', 'wat phnom']
    };
    const keywords = locMap[state.location] || [state.location];
    matches = matches.filter(function(l) {
      const text = ((l.district || '') + ' ' + (l.name || '')).toLowerCase();
      return keywords.some(function(k) { return text.indexOf(k) !== -1; });
    });
  }

  if (state.budget && state.budget !== 'any') {
    let minP = 0, maxP = Infinity;
    if (!isRent) {
      if (state.budget === 'under50k') maxP = 50000;
      else if (state.budget === '50to100k') { minP = 50000; maxP = 100000; }
      else if (state.budget === '100to200k') { minP = 100000; maxP = 200000; }
      else if (state.budget === 'above200k') minP = 200000;
    } else {
      if (state.budget === 'under500') maxP = 500;
      else if (state.budget === '500to1000') { minP = 500; maxP = 1000; }
      else if (state.budget === '1000to2000') { minP = 1000; maxP = 2000; }
      else if (state.budget === 'above2000') minP = 2000;
    }
    matches = matches.filter(function(l) { return l.price >= minP && l.price <= maxP; });
  }

  const seen = {};
  const deduped = [];
  matches.forEach(function(item) {
    const key = (item.name + '_' + item.price).toLowerCase();
    if (!seen[key]) {
      seen[key] = true;
      deduped.push(item);
    }
  });

  deduped.sort(function(a, b) { return a.price - b.price; });
  return deduped;
}

function getBudgetLabel(budget, isJP, isRent) {
  const labelsEN = {
    under50k: 'Under $50,000',
    '50to100k': '$50,000 to $100,000',
    '100to200k': '$100,000 to $200,000',
    above200k: 'Above $200,000',
    under500: 'Under $500/mo',
    '500to1000': '$500 to $1,000/mo',
    '1000to2000': '$1,000 to $2,000/mo',
    above2000: 'Above $2,000/mo',
    any: 'All budgets'
  };
  const labelsJP = {
    under50k: '5万ドル未満',
    '50to100k': '5万から10万ドル',
    '100to200k': '10万から20万ドル',
    above200k: '20万ドル以上',
    under500: '月額 500ドル未満',
    '500to1000': '月額 500から1,000ドル',
    '1000to2000': '月額 1,000から2,000ドル',
    above2000: '月額 2,000ドル以上',
    any: '全価格帯'
  };
  return (isJP ? labelsJP[budget] : labelsEN[budget]) || (isJP ? '全価格帯' : 'All budgets');
}

function getLocLabel(loc, isJP) {
  const labelsEN = { dp: 'Daun Penh', tb: 'Tonle Bassac', bkk1: 'BKK1', ttp: 'TTP', tk: 'Toul Kork', cc: 'Chroy Changvar', any: 'All Districts' };
  const labelsJP = { dp: 'ダウンペン', tb: 'トンレバサック', bkk1: 'BKK1', ttp: 'TTP', tk: 'トゥールコック', cc: 'チュロイチャンバー', any: '市内全域' };
  return (isJP ? labelsJP[loc] : labelsEN[loc]) || (isJP ? '市内全域' : 'All Districts');
}

function fmtUsd(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

function escapeHtml(text) {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ── 14. USER STATE & SECRETS ──────────────────────────────────

function getBotToken() {
  return PropertiesService.getScriptProperties().getProperty('TELEGRAM_BOT_TOKEN');
}

// ── 14B. GOOGLE SHEETS LEAD CRM & LIVE PROJECT SYNC ───────────

const SHEET_PROJECT_TABS = {
  ts7: 'TS7 - Time Square 7',
  ts8: 'TS8 - Time Square 8',
  ts9: 'TS9 - Time Square 9',
  ts10: 'TS10 - Time Square 10',
  ts11: 'TS11 - Time Square 11',
  mvt2: 'MVT2 - Mekong View 2',
  mvt6: 'MVT6 - Mekong View 6'
};

function getTargetSpreadsheet() {
  try {
    const sheetId = PropertiesService.getScriptProperties().getProperty('SPREADSHEET_ID');
    if (!sheetId || typeof SpreadsheetApp === 'undefined') return null;
    return SpreadsheetApp.openById(String(sheetId).trim());
  } catch (e) {
    Logger.log('Spreadsheet open error: ' + e.toString());
    return null;
  }
}

function formatClientIdentity(userOrName) {
  if (userOrName && typeof userOrName === 'object') {
    const first = String(userOrName.first_name || '').trim();
    const uname = String(userOrName.username || '').trim().replace(/^@/, '');
    const label = uname ? (first ? first + ' (@' + uname + ')' : '@' + uname) : (first || 'Client');
    const tgLink = uname ? ('https://t.me/' + uname) : 'Private ID';
    return { label: label, tgLink: tgLink };
  }
  const s = String(userOrName || 'Client').trim();
  const m = s.match(/@([a-zA-Z0-9_]+)/);
  return { label: s, tgLink: m ? ('https://t.me/' + m[1]) : 'Private ID' };
}

function nowPhnomPenhStamp() {
  if (typeof Utilities !== 'undefined' && Utilities.formatDate) {
    return Utilities.formatDate(new Date(), 'Asia/Phnom_Penh', 'yyyy-MM-dd HH:mm');
  }
  return new Date().toISOString().slice(0, 16).replace('T', ' ');
}

function ensureLeadsSheet(ss) {
  let tab = ss.getSheetByName('Leads');
  const headers = [['Timestamp (PP)', 'Flow', 'Client / Handle', 'Telegram Link', 'Chat ID', 'Language', 'Details / Property', 'Requested / Timeline', 'Stage', 'Assigned Agent', 'Notes']];
  if (!tab) {
    tab = ss.insertSheet('Leads');
    tab.getRange(1, 1, 1, 11).setValues(headers)
      .setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
    tab.setFrozenRows(1);
    if (typeof SpreadsheetApp !== 'undefined' && typeof SpreadsheetApp.newDataValidation === 'function') {
      tab.getRange('I2:I1000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['New', 'Assigned', 'Contacted', 'Viewing', 'Closed'], true).build());
      tab.getRange('J2:J1000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Unassigned', 'Nick', 'Team Agent'], true).build());
    }
    return tab;
  }

  // Safely upgrade legacy 8-column Leads header if still present
  const col4Header = String(tab.getRange(1, 4, 1, 1).getValues()[0][0] || '').trim();
  if (col4Header === 'Chat ID') {
    const lastRow = tab.getLastRow();
    if (lastRow >= 2) {
      const oldRows = tab.getRange(2, 1, lastRow - 1, 8).getValues();
      const upgraded = oldRows.map(function(r) {
        const idObj = formatClientIdentity(r[2]);
        const lang = String(r[4] || 'EN');
        return [r[0], r[1], r[2], idObj.tgLink, r[3], lang, r[5], r[6], r[7] || 'New', lang === 'JP' ? 'Nick' : 'Unassigned', ''];
      });
      tab.clear();
      tab.getRange(1, 1, 1, 11).setValues(headers).setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
      tab.getRange(2, 1, upgraded.length, 11).setValues(upgraded);
    } else {
      tab.getRange(1, 1, 1, 11).setValues(headers).setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
    }
    tab.setFrozenRows(1);
    if (typeof SpreadsheetApp !== 'undefined' && typeof SpreadsheetApp.newDataValidation === 'function') {
      tab.getRange('I2:I1000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['New', 'Assigned', 'Contacted', 'Viewing', 'Closed'], true).build());
      tab.getRange('J2:J1000').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['Unassigned', 'Nick', 'Team Agent'], true).build());
    }
  }
  return tab;
}

function ensureVisitorsSheet(ss) {
  let tab = ss.getSheetByName('Visitors');
  const headers = [[
    'Chat ID', 'Client / Handle', 'Telegram Link', 'Menu Lang', 'App Lang', 'Source', 'First Seen (PP)', 'Last Active (PP)', 'Last Action', 'Total Taps'
  ]];
  if (!tab) {
    tab = ss.insertSheet('Visitors');
    tab.getRange(1, 1, 1, 10).setValues(headers)
      .setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
    tab.setFrozenRows(1);
    return tab;
  }

  // Safely upgrade legacy 8-column Visitors sheet if present
  const col5Header = String(tab.getRange(1, 5, 1, 1).getValues()[0][0] || '').trim();
  if (col5Header === 'First Seen (PP)') {
    const lastRow = tab.getLastRow();
    if (lastRow >= 2) {
      const oldRows = tab.getRange(2, 1, lastRow - 1, 8).getValues();
      const upgraded = oldRows.map(function(r) {
        return [r[0], r[1], r[2], r[3] || 'EN', 'unknown', 'direct', r[4], r[5], r[6], r[7]];
      });
      tab.clear();
      tab.getRange(1, 1, 1, 10).setValues(headers).setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
      tab.getRange(2, 1, upgraded.length, 10).setValues(upgraded);
    } else {
      tab.getRange(1, 1, 1, 10).setValues(headers).setBackground('#1F5641').setFontColor('#FFFFFF').setFontWeight('bold');
    }
    tab.setFrozenRows(1);
  }
  return tab;
}

function summarizeVisitorAction(dataStr) {
  const s = String(dataStr || '');
  if (!s) return 'Tap';
  if (s === 'menu_main') return 'Main menu';
  if (s === 'btn_more_menu') return 'More menu';
  if (s === 'btn_purchase_guide' || s === 'btn_get_guide') return 'Guide PDF';
  if (s === 'lead_flow_buy' || s === 'srch_step1_sale') return 'Browse: Buy';
  if (s === 'lead_flow_rent' || s === 'srch_step1_rent') return 'Browse: Rent';
  if (s.indexOf('srch_bg_') === 0) return 'Budget: ' + s.replace('srch_bg_', '');
  if (s.indexOf('srch_loc_') === 0) return 'District: ' + s.replace('srch_loc_', '').toUpperCase();
  if (s === 'menu_projects') return 'Projects directory';
  if (s === 'faq_menu' || s.indexOf('faq_') === 0) return 'FAQ: ' + s;
  if (s.indexOf('set_lang_') === 0) return 'Language: ' + s.replace('set_lang_', '');
  if (s.indexOf('adm_set_') === 0) return 'Admin status';
  if (s.indexOf('quote_') === 0) return 'Payment schedule: ' + s.replace('quote_', '');
  if (s.indexOf('qspa_') === 0) return 'Schedule SPA switch: ' + s.replace('qspa_', '');
  return s.slice(0, 50);
}

function trackVisitorToSheet(chatId, userObj, lang, actionLabel, startSource) {
  try {
    const cid = String(chatId || '').trim();
    if (!cid || cid === String(NICK_CHAT_ID)) return false;
    const ss = getTargetSpreadsheet();
    if (!ss) return false;
    const tab = ensureVisitorsSheet(ss);
    const idObj = formatClientIdentity(userObj);
    const stamp = nowPhnomPenhStamp();
    const appLang = String((userObj && userObj.language_code) || 'unknown').trim().toLowerCase() || 'unknown';
    const cleanNewSrc = String(startSource || '').trim().toLowerCase();

    const cache = CacheService.getScriptCache();
    if (cleanNewSrc) cache.put('src_' + cid, cleanNewSrc, 21600);

    const cacheKey = 'vis_row_' + cid;
    let cachedInfo = null;
    const rawCache = cache.get(cacheKey);
    if (rawCache) {
      try { cachedInfo = JSON.parse(rawCache); } catch (e) {}
    }

    let rowNum = -1;
    let firstSeen = stamp;
    let prevTaps = 0;
    let savedSource = 'direct';

    if (cachedInfo && cachedInfo.row >= 2) {
      const checkId = String(tab.getRange(cachedInfo.row, 1, 1, 1).getValues()[0][0] || '').trim();
      if (checkId === cid) {
        rowNum = cachedInfo.row;
        firstSeen = cachedInfo.firstSeen || stamp;
        prevTaps = Number(cachedInfo.taps || 0);
        savedSource = cachedInfo.source || 'direct';
      }
    }

    if (rowNum === -1) {
      const lastRow = tab.getLastRow();
      if (lastRow >= 2) {
        const ids = tab.getRange(2, 1, lastRow - 1, 10).getValues();
        for (let r = 0; r < ids.length; r++) {
          if (String(ids[r][0] || '').trim() === cid) {
            rowNum = r + 2;
            savedSource = String(ids[r][5] || 'direct').trim() || 'direct';
            firstSeen = ids[r][6] || stamp;
            prevTaps = Number(ids[r][9] || 0);
            break;
          }
        }
      }
    }

    const finalSource = cleanNewSrc || savedSource || 'direct';
    cache.put('src_' + cid, finalSource, 21600);

    const nextTaps = prevTaps + 1;
    if (rowNum !== -1) {
      tab.getRange(rowNum, 2, 1, 9).setValues([[
        idObj.label, idObj.tgLink, lang || 'EN', appLang, finalSource, firstSeen, stamp, actionLabel || '', nextTaps
      ]]);
      cache.put(cacheKey, JSON.stringify({ row: rowNum, firstSeen: firstSeen, taps: nextTaps, source: finalSource }), 21600);
    } else {
      tab.appendRow([cid, idObj.label, idObj.tgLink, lang || 'EN', appLang, finalSource, stamp, stamp, actionLabel || '', 1]);
      const newRow = tab.getLastRow();
      cache.put(cacheKey, JSON.stringify({ row: newRow, firstSeen: stamp, taps: 1, source: finalSource }), 21600);
    }
    return true;
  } catch (e) {
    Logger.log('trackVisitorToSheet error: ' + e.toString());
    return false;
  }
}

function logLeadToSheet(flow, userOrName, chatId, lang, details, timeline, extraNote) {
  try {
    const ss = getTargetSpreadsheet();
    if (!ss) return false;
    const tab = ensureLeadsSheet(ss);
    const idObj = formatClientIdentity(userOrName);
    const stamp = nowPhnomPenhStamp();
    const defaultAgent = lang === 'JP' ? 'Nick' : 'Unassigned';
    const src = CacheService.getScriptCache().get('src_' + String(chatId)) || '';
    const appLang = (userOrName && typeof userOrName === 'object' && userOrName.language_code)
      ? String(userOrName.language_code).toLowerCase()
      : '';
    const noteParts = [];
    if (src && src !== 'direct') noteParts.push('Source: ' + src);
    if (appLang) noteParts.push('App: ' + appLang);
    if (extraNote) noteParts.push(extraNote);
    tab.appendRow([
      stamp, flow, idObj.label, idObj.tgLink, String(chatId), lang || 'EN', details || '', timeline || '', 'New', defaultAgent, noteParts.join(' · ')
    ]);
    return true;
  } catch (e) {
    Logger.log('logLeadToSheet error: ' + e.toString());
    return false;
  }
}

function resolveProjectTab(ss, slugOrCode) {
  const norm = String(slugOrCode || '').trim().toLowerCase().replace(/^\//, '');
  const expected = SHEET_PROJECT_TABS[norm];
  if (expected) {
    const exact = ss.getSheetByName(expected);
    if (exact) return { slug: norm, sheet: exact };
  }
  const sheets = ss.getSheets();
  for (let i = 0; i < sheets.length; i++) {
    const name = sheets[i].getName();
    if (name.toLowerCase().indexOf(norm + ' -') === 0 || name.toLowerCase() === norm) {
      return { slug: norm, sheet: sheets[i] };
    }
  }
  return null;
}

function getSheetProjectStats(slug) {
  const key = 'sh_stats_' + String(slug || '').toLowerCase();
  const cache = CacheService.getScriptCache();
  const cached = cache.get(key);
  if (cached) {
    try { return JSON.parse(cached); } catch (e) {}
  }

  const ss = getTargetSpreadsheet();
  if (!ss) return null;
  const resolved = resolveProjectTab(ss, slug);
  if (!resolved) return null;

  const sheet = resolved.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    const emptyStats = { total: 0, available: 0, reserved: 0, sold: 0, minAvailablePrice: null };
    cache.put(key, JSON.stringify(emptyStats), 60);
    return emptyStats;
  }

  // Read Columns A..M
  const vals = sheet.getRange(2, 1, lastRow - 1, 13).getValues();
  let total = 0, available = 0, reserved = 0, sold = 0;
  let minAvailablePrice = null, maxAvailablePrice = null, maxDiscount = 0, maxRebate = 0;
  const availUnits = [];

  for (let i = 0; i < vals.length; i++) {
    const unitCode = String(vals[i][0] || '').trim();
    if (!unitCode) continue;
    total++;
    const st = String(vals[i][10] || 'Available').trim().toLowerCase();
    const netPrice = Number(vals[i][8] || 0);
    const rawDisc = Number(vals[i][6] || 0);
    const discPct = rawDisc > 0 ? (rawDisc <= 1 ? Math.round(rawDisc * 100) : Math.round(rawDisc)) : 0;
    const rebate = Number(vals[i][7] || 0);
    if (discPct > maxDiscount) maxDiscount = discPct;
    if (rebate > maxRebate) maxRebate = rebate;

    if (st.indexOf('sold') !== -1) {
      sold++;
    } else if (st.indexOf('reserv') !== -1 || st.indexOf('hold') !== -1) {
      reserved++;
    } else {
      available++;
      if (netPrice > 0 && (minAvailablePrice === null || netPrice < minAvailablePrice)) minAvailablePrice = netPrice;
      if (netPrice > 0 && (maxAvailablePrice === null || netPrice > maxAvailablePrice)) maxAvailablePrice = netPrice;
      availUnits.push({
        unitCode: unitCode,
        floor: String(vals[i][1] || ''),
        beds: vals[i][2] !== '' && vals[i][2] != null ? String(vals[i][2]) : '',
        gross: Number(vals[i][3] || 0),
        net: Number(vals[i][4] || 0),
        netPrice: netPrice,
        listPrice: Number(vals[i][5] || 0),
        discount: discPct,
        rebate: rebate,
        ppsqm: Number(vals[i][9] || 0)
      });
    }
  }

  availUnits.sort(function(a, b) { return (a.netPrice || 9999999) - (b.netPrice || 9999999); });
  const stats = {
    total: total,
    available: available,
    reserved: reserved,
    sold: sold,
    minAvailablePrice: minAvailablePrice,
    maxAvailablePrice: maxAvailablePrice,
    maxDiscount: maxDiscount,
    maxRebate: maxRebate,
    topUnits: availUnits.slice(0, 8)
  };
  cache.put(key, JSON.stringify(stats), 60);
  return stats;
}

function clearAllSheetCaches() {
  const cache = CacheService.getScriptCache();
  const slugs = Object.keys(SHEET_PROJECT_TABS);
  for (let i = 0; i < slugs.length; i++) {
    cache.remove('sh_stats_' + slugs[i]);
    cache.remove('sh_map_' + slugs[i]);
  }
}

function getLiveInventoryJson(projectSlug) {
  const ss = getTargetSpreadsheet();
  if (!ss) {
    return { ok: true, source: 'fallback', updatedAt: new Date().toISOString(), projects: {} };
  }
  const cache = CacheService.getScriptCache();
  const slugs = projectSlug && SHEET_PROJECT_TABS[projectSlug] ? [projectSlug] : Object.keys(SHEET_PROJECT_TABS);
  const out = {};

  for (let s = 0; s < slugs.length; s++) {
    const slug = slugs[s];
    const cacheKey = 'sh_map_' + slug;
    const cached = cache.get(cacheKey);
    if (cached) {
      try { out[slug] = JSON.parse(cached); continue; } catch (e) {}
    }
    const resolved = resolveProjectTab(ss, slug);
    const map = {};
    if (resolved) {
      const sheet = resolved.sheet;
      const lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        const vals = sheet.getRange(2, 1, lastRow - 1, 11).getValues();
        for (let r = 0; r < vals.length; r++) {
          const code = String(vals[r][0] || '').trim().toUpperCase();
          if (!code) continue;
          const stRaw = String(vals[r][10] || 'Available').trim().toLowerCase();
          if (stRaw.indexOf('sold') !== -1) map[code] = 'sold';
          else if (stRaw.indexOf('reserv') !== -1 || stRaw.indexOf('hold') !== -1) map[code] = 'reserved';
        }
      }
    }
    cache.put(cacheKey, JSON.stringify(map), 60);
    out[slug] = map;
  }

  return { ok: true, source: 'google-sheet', updatedAt: new Date().toISOString(), projects: out };
}

function computeSheetStatsSummary(ss) {
  const visTab = ensureVisitorsSheet(ss);
  const leadsTab = ensureLeadsSheet(ss);

  let totalVis = 0, visEN = 0, visJP = 0, visKH = 0, active7d = 0;
  const appLangCounts = {};
  const sourceCounts = {};
  const sevenDaysAgoMs = Date.now() - (7 * 24 * 60 * 60 * 1000);
  const visLastRow = visTab.getLastRow();
  if (visLastRow >= 2) {
    const visRows = visTab.getRange(2, 1, visLastRow - 1, 10).getValues();
    for (let i = 0; i < visRows.length; i++) {
      if (!String(visRows[i][0] || '').trim()) continue;
      totalVis++;
      const l = String(visRows[i][3] || 'EN').toUpperCase();
      if (l === 'JP') visJP++;
      else if (l === 'KH') visKH++;
      else visEN++;
      const al = String(visRows[i][4] || 'unknown').toLowerCase();
      appLangCounts[al] = (appLangCounts[al] || 0) + 1;
      const src = String(visRows[i][5] || 'direct').toLowerCase();
      sourceCounts[src] = (sourceCounts[src] || 0) + 1;
      const activeStr = String(visRows[i][7] || '').trim();
      if (activeStr) {
        const parsedMs = Date.parse(activeStr.replace(' ', 'T') + '+07:00');
        if (!isNaN(parsedMs) && parsedMs >= sevenDaysAgoMs) active7d++;
      }
    }
  }

  let totalLeads = 0, waitingNew = 0, unassignedLeads = 0;
  const latestRows = [];
  const leadLastRow = leadsTab.getLastRow();
  if (leadLastRow >= 2) {
    const leadRows = leadsTab.getRange(2, 1, leadLastRow - 1, 11).getValues();
    for (let j = 0; j < leadRows.length; j++) {
      if (!String(leadRows[j][0] || '').trim() && !String(leadRows[j][2] || '').trim()) continue;
      totalLeads++;
      const stg = String(leadRows[j][8] || 'New').trim();
      const agt = String(leadRows[j][9] || 'Unassigned').trim();
      if (stg.toLowerCase() === 'new') waitingNew++;
      if (agt.toLowerCase() === 'unassigned') unassignedLeads++;
    }
    for (let k = Math.max(0, leadRows.length - 3); k < leadRows.length; k++) {
      const r = leadRows[k];
      if (!String(r[2] || '').trim()) continue;
      latestRows.unshift({
        ts: String(r[1] || ''),
        name: String(r[2] || ''),
        lang: String(r[5] || 'EN'),
        stage: String(r[8] || 'New'),
        agent: String(r[9] || 'Unassigned')
      });
    }
  }

  return {
    totalVis: totalVis,
    visEN: visEN,
    visJP: visJP,
    visKH: visKH,
    active7d: active7d,
    appLangCounts: appLangCounts,
    sourceCounts: sourceCounts,
    totalLeads: totalLeads,
    waitingNew: waitingNew,
    unassignedLeads: unassignedLeads,
    latestRows: latestRows
  };
}

function handleAdminSheetCommand(chatId, rawText, token) {
  const parts = String(rawText || '').trim().split(/\s+/);
  const cmd = (parts[0] || '').toLowerCase().split('@')[0];

  if (cmd === '/sheetsync') {
    clearAllSheetCaches();
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: '✅ <b>Google Sheet cache refreshed.</b>\nLive bot project cards now pull fresh counts directly from each project tab.',
      parse_mode: 'HTML'
    });
    return;
  }

  if (cmd === '/stats') {
    const ss = getTargetSpreadsheet();
    if (!ss) {
      sendTelegram('sendMessage', token, {
        chat_id: chatId,
        text: '⚠️ <b>SPREADSHEET_ID is not set in Script Properties yet.</b>',
        parse_mode: 'HTML'
      });
      return;
    }
    const summary = computeSheetStatsSummary(ss);
    const appLangTop = Object.keys(summary.appLangCounts)
      .sort(function(a, b) { return summary.appLangCounts[b] - summary.appLangCounts[a]; })
      .slice(0, 5)
      .map(function(k) { return escapeHtml(k) + ' (' + summary.appLangCounts[k] + ')'; })
      .join(' · ');
    const srcTop = Object.keys(summary.sourceCounts)
      .sort(function(a, b) { return summary.sourceCounts[b] - summary.sourceCounts[a]; })
      .slice(0, 5)
      .map(function(k) { return escapeHtml(k) + ' (' + summary.sourceCounts[k] + ')'; })
      .join(' · ');

    const msgLines = [
      '📈 <b>BOT VISITORS &amp; LEADS</b>\n',
      '▫️ <b>Unique Visitors:</b> ' + summary.totalVis + ' (Menu EN: ' + summary.visEN + ' · JP: ' + summary.visJP + ' · KH: ' + summary.visKH + ')',
      '▫️ <b>Active Last 7 Days:</b> ' + summary.active7d,
      appLangTop ? ('▫️ <b>App Languages:</b> ' + appLangTop) : '▫️ <b>App Languages:</b> None yet',
      srcTop ? ('▫️ <b>Sources:</b> ' + srcTop) : '▫️ <b>Sources:</b> None yet',
      '▫️ <b>Total Inquiries:</b> ' + summary.totalLeads,
      '▫️ <b>Waiting Reply (New):</b> ' + summary.waitingNew + ' (' + summary.unassignedLeads + ' unassigned)'
    ];
    if (summary.latestRows.length > 0) {
      msgLines.push('\n<b>Latest Inquiries:</b>');
      for (let m = 0; m < summary.latestRows.length; m++) {
        const lr = summary.latestRows[m];
        msgLines.push('▫️ ' + escapeHtml(lr.ts) + ' · ' + escapeHtml(lr.name) + ' (' + escapeHtml(lr.lang) + ') · <b>' + escapeHtml(lr.stage) + '</b> / ' + escapeHtml(lr.agent));
      }
    }
    sendTelegram('sendMessage', token, { chat_id: chatId, text: msgLines.join('\n'), parse_mode: 'HTML' });
    return;
  }

  if (cmd === '/sheetstatus') {
    const ss = getTargetSpreadsheet();
    if (!ss) {
      sendTelegram('sendMessage', token, {
        chat_id: chatId,
        text: '⚠️ <b>SPREADSHEET_ID is not set in Script Properties yet.</b>\nAdd SPREADSHEET_ID in Apps Script > Project Settings to connect your Google Sheet.',
        parse_mode: 'HTML'
      });
      return;
    }
    const slugs = Object.keys(SHEET_PROJECT_TABS);
    const lines = ['📊 <b>GOOGLE SHEET LIVE INVENTORY</b>\n'];
    for (let i = 0; i < slugs.length; i++) {
      const s = slugs[i];
      const st = getSheetProjectStats(s);
      if (st) {
        lines.push('▫️ <b>' + s.toUpperCase() + ':</b> ' + st.available + ' available · ' + st.reserved + ' reserved · ' + st.sold + ' sold');
      }
    }
    sendTelegram('sendMessage', token, { chat_id: chatId, text: lines.join('\n'), parse_mode: 'HTML' });
    return;
  }

  let projArg = parts[1];
  let unitArg = parts[2];
  let statusArg = parts[3];

  if (cmd === '/sold') statusArg = 'Sold';
  else if (cmd === '/reserve' || cmd === '/reserved') statusArg = 'Reserved';
  else if (cmd === '/available') statusArg = 'Available';

  if (!projArg || !unitArg || !statusArg) {
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: '<b>Admin Unit Status Usage:</b>\n' +
        '▫️ <code>/sold TS9 5X1</code>\n' +
        '▫️ <code>/reserve TS9 5X1</code>\n' +
        '▫️ <code>/available TS9 5X1</code>\n' +
        '▫️ <code>/sheetstatus</code> · <code>/sheetsync</code>',
      parse_mode: 'HTML'
    });
    return;
  }

  const ss = getTargetSpreadsheet();
  if (!ss) {
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: '⚠️ <b>SPREADSHEET_ID not configured in Script Properties.</b>',
      parse_mode: 'HTML'
    });
    return;
  }

  const resolved = resolveProjectTab(ss, projArg);
  if (!resolved) {
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: '❌ Project tab not found for: <code>' + escapeHtml(projArg) + '</code> (Use TS7, TS8, TS9, TS10, TS11, MVT2, MVT6)',
      parse_mode: 'HTML'
    });
    return;
  }

  const normStLower = String(statusArg).trim().toLowerCase();
  const cleanStatus = normStLower.indexOf('sold') !== -1 ? 'Sold'
    : (normStLower.indexOf('reserv') !== -1 || normStLower.indexOf('hold') !== -1 ? 'Reserved' : 'Available');

  const sheet = resolved.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) {
    sendTelegram('sendMessage', token, { chat_id: chatId, text: '❌ Project tab is empty.', parse_mode: 'HTML' });
    return;
  }

  const unitCodes = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  const targetNorm = String(unitArg).trim().toUpperCase().replace(/^[/#]/, '');
  let foundRow = -1;
  for (let r = 0; r < unitCodes.length; r++) {
    if (String(unitCodes[r][0] || '').trim().toUpperCase() === targetNorm) {
      foundRow = r + 2;
      break;
    }
  }

  if (foundRow === -1) {
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: '❌ Unit <code>' + escapeHtml(targetNorm) + '</code> not found in <b>' + escapeHtml(sheet.getName()) + '</b>.',
      parse_mode: 'HTML'
    });
    return;
  }

  const stamp = typeof Utilities !== 'undefined' && Utilities.formatDate
    ? Utilities.formatDate(new Date(), 'Asia/Phnom_Penh', 'yyyy-MM-dd HH:mm')
    : new Date().toISOString().slice(0, 16).replace('T', ' ');
  sheet.getRange(foundRow, 11).setValue(cleanStatus);
  sheet.getRange(foundRow, 12).setValue(stamp);
  CacheService.getScriptCache().remove('sh_stats_' + resolved.slug);
  CacheService.getScriptCache().remove('sh_map_' + resolved.slug);
  const updatedStats = getSheetProjectStats(resolved.slug);

  sendTelegram('sendMessage', token, {
    chat_id: chatId,
    text: '✅ <b>Google Sheet Updated</b>\n\n' +
      '▫️ <b>Tab:</b> ' + escapeHtml(sheet.getName()) + '\n' +
      '▫️ <b>Unit:</b> ' + escapeHtml(targetNorm) + ' → <b>' + cleanStatus + '</b>\n' +
      '▫️ <b>Live Counts:</b> ' + updatedStats.available + ' available · ' + updatedStats.reserved + ' reserved · ' + updatedStats.sold + ' sold',
    parse_mode: 'HTML'
  });
}

function rowToSheetUnit(slug, tabName, rowArr) {
  return {
    slug: slug,
    tabName: tabName,
    unitCode: String(rowArr[0] || '').trim(),
    floor: String(rowArr[1] || '').trim(),
    beds: rowArr[2] !== '' && rowArr[2] != null ? String(rowArr[2]) : '',
    gross: Number(rowArr[3] || 0),
    net: Number(rowArr[4] || 0),
    listPrice: Number(rowArr[5] || 0),
    discount: Number(rowArr[6] || 0),
    rebate: Number(rowArr[7] || 0),
    netPrice: Number(rowArr[8] || 0),
    ppsqm: Number(rowArr[9] || 0),
    status: String(rowArr[10] || 'Available').trim(),
    updatedAt: String(rowArr[11] || '').trim(),
    notes: String(rowArr[12] || '').trim()
  };
}

function findSheetUnitInTab(slug, unitCode) {
  const ss = getTargetSpreadsheet();
  if (!ss) return null;
  const resolved = resolveProjectTab(ss, slug);
  if (!resolved) return null;
  const sheet = resolved.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  const targetNorm = String(unitCode || '').trim().toUpperCase().replace(/^[/#]/, '');
  const vals = sheet.getRange(2, 1, lastRow - 1, 13).getValues();
  for (let r = 0; r < vals.length; r++) {
    if (String(vals[r][0] || '').trim().toUpperCase() === targetNorm) {
      return rowToSheetUnit(resolved.slug, sheet.getName(), vals[r]);
    }
  }
  return null;
}

function setSheetUnitStatusBySlug(slug, unitCode, nextStatus) {
  const ss = getTargetSpreadsheet();
  if (!ss) return null;
  const resolved = resolveProjectTab(ss, slug);
  if (!resolved) return null;
  const sheet = resolved.sheet;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return null;
  const targetNorm = String(unitCode || '').trim().toUpperCase().replace(/^[/#]/, '');
  const vals = sheet.getRange(2, 1, lastRow - 1, 13).getValues();
  for (let r = 0; r < vals.length; r++) {
    if (String(vals[r][0] || '').trim().toUpperCase() === targetNorm) {
      const rowNum = r + 2;
      const stamp = typeof Utilities !== 'undefined' && Utilities.formatDate
        ? Utilities.formatDate(new Date(), 'Asia/Phnom_Penh', 'yyyy-MM-dd HH:mm')
        : new Date().toISOString().slice(0, 16).replace('T', ' ');
      sheet.getRange(rowNum, 11).setValue(nextStatus);
      sheet.getRange(rowNum, 12).setValue(stamp);
      CacheService.getScriptCache().remove('sh_stats_' + resolved.slug);
      CacheService.getScriptCache().remove('sh_map_' + resolved.slug);
      vals[r][10] = nextStatus;
      vals[r][11] = stamp;
      return rowToSheetUnit(resolved.slug, sheet.getName(), vals[r]);
    }
  }
  return null;
}

// The unit card and payment schedule copy @Nick_Cambodia_Bot's clean layout (Nick, 7 Dec 2026):
// one overview list, one payment plan quote on 10% SPA, and the same four buttons.
const CLOUD_PROJ_NAMES = { ts7: 'Time Square 7', ts8: 'Time Square 8', ts9: 'Time Square 9', ts10: 'Time Square 10', ts11: 'Time Square 11', mvt2: 'Mekong View 2', mvt6: 'Mekong View 6' };
const CLOUD_HANDOVER = { ts7: 'Q4 2027', ts8: 'Q4 2028', ts9: 'Q4 2027', ts10: 'Q4 2027', ts11: 'Q4 2027', mvt2: 'Completed (Ready to Move In)', mvt6: 'Completed (Ready to Move In)' };
function cloudIsTimeSquare(slug) { return /^ts(7|8|9|10|11)$/.test(String(slug || '')); }
function cloudContact(isJP) {
  return { url: isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH', text: isJP ? 'LINEでNickへ ↗' : 'Message Nick ↗' };
}

function buildSheetUnitCard(u, lang, isAdmin) {
  const isJP = lang === 'JP';
  const projName = (CLOUD_PROJ_NAMES[u.slug] || u.tabName || '').toUpperCase();
  const stLower = String(u.status || 'Available').toLowerCase();
  const soldBadge = stLower.indexOf('sold') !== -1 ? (isJP ? ' (成約済み)' : ' (SOLD)') : (stLower.indexOf('reserv') !== -1 ? (isJP ? ' (商談中)' : ' (RESERVED)') : '');
  const beds = u.beds || 1;
  const layoutVal = isJP ? beds + 'LDK' : beds + ' Bed';
  const typeCol = cloudUnitType(u.unitCode, u.floor);
  const rawFl = String(u.floor || 'TBD').trim();
  const floorVal = /^\d+$/.test(rawFl) ? rawFl + 'F' : rawFl;
  const areaParts = [];
  if (u.gross > 0) areaParts.push(u.gross + ' sqm (' + (isJP ? '総面積' : 'Gross') + ')');
  if (u.net > 0) areaParts.push(u.net + ' sqm (' + (isJP ? '専有面積' : 'Net') + ')');
  const sizeVal = areaParts.join(' · ') || 'See floor plan';
  const net = Math.round(Number(u.netPrice || u.listPrice || 0));
  const rawDiscVal = u.discount > 0 ? (u.discount <= 1 ? u.discount * 100 : u.discount) : (u.listPrice > net && u.listPrice > 0 ? ((u.listPrice - net) / u.listPrice) * 100 : 0);
  const discPct = Number(Number(rawDiscVal || 0).toFixed(2));
  const savedAmt = Math.max(0, (Number(u.listPrice) || 0) - net);
  const discParts = [discPct > 0 ? discPct + '% Off' : '', u.rebate > 0 ? fmtUsd(u.rebate) + ' Rebate' : ''].filter(Boolean).join(' + ');
  const discRow = (savedAmt > 0 || discParts)
    ? '\n▫️ <b>' + (isJP ? '割引・特典' : 'Discount') + ':</b> ' + (savedAmt > 0 ? fmtUsd(savedAmt) + (isJP ? ' 割引' : ' Saved') : '') + (discParts ? (savedAmt > 0 ? ' (' + discParts + ')' : discParts) : '')
    : '';
  const ppsqmVal = u.ppsqm > 0 ? u.ppsqm : (u.gross > 0 && net > 0 ? Math.round(net / u.gross) : 0);
  const ppsqm = ppsqmVal > 0 ? ' (' + fmtUsd(ppsqmVal) + ' / sqm)' : '';
  const uFl = parseInt(u.floor, 10) || 0;
  let xmasRow = '';
  if (cloudIsTimeSquare(u.slug)) {
    if (u.slug === 'ts9' && /^X/.test(typeCol) && uFl >= 20) {
      xmasRow = '\n\n▫️ <b>' + (isJP ? 'クリスマス特典' : 'Christmas Offer') + ':</b> ' + (isJP ? '20階以上 Type X さらに$1,000割引' : 'Extra $1,000 Off (TS9 Type X 20F+)');
    } else if (!(u.slug === 'ts11' && /^S[1235]?$/.test(typeCol))) {
      xmasRow = '\n\n▫️ <b>' + (isJP ? 'クリスマス特典' : 'Christmas Offer') + ':</b> ' + (isJP ? '3戸購入でさらに3%割引・5戸でさらに5%割引' : 'Buy 3 extra 3% off · Buy 5 extra 5% off');
    }
  }
  const isTs = cloudIsTimeSquare(u.slug);
  const pp = cloudPaymentPlan(u.slug, net, 10);
  const feeBlock = (u.slug === 'mvt2' || u.slug === 'mvt6')
    ? '\n\n<blockquote><b>' + (isJP ? '管理費・駐車場' : 'Building Fees') + ':</b>\n▫️ Management: $0.70 / sqm\n▫️ Parking: $25 / car / mo</blockquote>'
    : '';
  const text = '<b>' + escapeHtml(projName) + ' · UNIT ' + escapeHtml(u.unitCode) + soldBadge + '</b>\n\n' +
    '<b>' + (isJP ? '住戸概要:' : 'Unit Overview:') + '</b>\n' +
    '▫️ <b>' + (isJP ? '間取り' : 'Layout') + ':</b> ' + escapeHtml(layoutVal) + '\n' +
    (typeCol ? '▫️ <b>' + (isJP ? 'タイプ' : 'Type') + ':</b> ' + escapeHtml(typeCol) + '\n' : '') +
    '▫️ <b>' + (isJP ? '階数' : 'Floor') + ':</b> ' + escapeHtml(floorVal) + '\n' +
    '▫️ <b>' + (isJP ? '面積' : 'Size') + ':</b> ' + escapeHtml(sizeVal) + '\n' +
    '▫️ <b>' + (isJP ? '引き渡し' : 'Handover') + ':</b> ' + escapeHtml(CLOUD_HANDOVER[u.slug] || 'Q4 2027') + '\n' +
    '▫️ <b>' + (isJP ? '権利形態' : 'Title') + ':</b> Foreign Freehold Strata Title\n' +
    '▫️ <b>' + (isJP ? '最終価格' : 'Final Price') + ':</b> ' + fmtUsd(net) + ' Net' + ppsqm + discRow + xmasRow + '\n\n' +
    '<blockquote><b>' + (isJP ? 'お支払いプラン' : 'Payment Plan') + ':</b>\n' +
    (isJP
      ? '▫️ 予約金: ' + psFmtMoney(pp.booking) + '\n' +
        '▫️ SPA（10%・予約金差引）: ' + psFmtMoney(pp.spaDue) + '\n' +
        '▫️ 分割払い: 月々' + psFmtMoney(pp.monthly) + ' × ' + pp.months + 'か月\n' +
        '▫️ 最終お支払い（' + pp.remPct + '%）: ' + psFmtMoney(pp.remaining)
      : '▫️ Booking: ' + psFmtMoney(pp.booking) + '\n' +
        '▫️ SPA (10% - booking): ' + psFmtMoney(pp.spaDue) + '\n' +
        '▫️ Installments: ' + psFmtMoney(pp.monthly) + ' x ' + pp.months + ' Months\n' +
        '▫️ Final Payment (' + pp.remPct + '%): ' + psFmtMoney(pp.remaining)) +
    '</blockquote>' + feeBlock;

  const c = cloudContact(isJP);
  const shortProj = String(u.slug || 'project').toUpperCase();
  const keyboard = [
    [
      { text: isJP ? 'お支払いスケジュール' : 'Payment Schedule', callback_data: 'quote_' + u.slug + '_' + u.unitCode },
      { text: c.text, url: c.url }
    ],
    [
      { text: isJP ? '内覧を予約する' : 'Book Private Tour', callback_data: 'btn_book_' + shortProj + '_' + u.unitCode },
      { text: isJP ? '« ' + shortProj + 'に戻る' : '« Back to ' + shortProj, callback_data: 'proj_view_' + u.slug }
    ]
  ];
  if (isAdmin) {
    keyboard.push([
      { text: 'Set Available', callback_data: 'adm_set_' + u.slug + '_' + u.unitCode + '_Available' },
      { text: 'Set Reserved', callback_data: 'adm_set_' + u.slug + '_' + u.unitCode + '_Reserved' },
      { text: 'Set Sold', callback_data: 'adm_set_' + u.slug + '_' + u.unitCode + '_Sold' }
    ]);
  }
  return { text: text, reply_markup: { inline_keyboard: keyboard }, photos: cloudUnitPhotoIds(u, Boolean(xmasRow)) };
}

// Layout photo of the unit, plus the Christmas picture when the card mentions the offer
function cloudUnitPhotoIds(u, withPromo) {
  const ids = [];
  const cands = cloudLayoutCandidates(u.slug, u.unitCode, u.floor);
  for (let i = 0; i < cands.length; i++) {
    if (LAYOUT_FILE_IDS[cands[i]]) { ids.push(LAYOUT_FILE_IDS[cands[i]]); break; }
  }
  const promo = LAYOUT_FILE_IDS[CLOUD_XMAS_PROMO];
  if (withPromo && promo && ids.indexOf(promo) === -1) ids.push(promo);
  return ids;
}

// Sends a unit card the way @Nick_Cambodia_Bot does: two photos go first as one album and the card follows
// (an album cannot carry buttons); one photo carries the card as its caption; no photo sends plain text.
function sendSheetUnitCard(chatId, card, token) {
  const photos = card.photos || [];
  const plainLen = String(card.text || '').replace(/<[^>]+>/g, '').length;
  if (photos.length >= 2) {
    const al = sendTelegram('sendMediaGroup', token, {
      chat_id: chatId,
      media: photos.map(function(id) { return { type: 'photo', media: id }; })
    });
    if (al && al.ok) {
      return sendTelegram('sendMessage', token, { chat_id: chatId, text: card.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: card.reply_markup });
    }
  }
  if (photos.length >= 1 && plainLen <= 1000) {
    const pr = sendTelegram('sendPhoto', token, { chat_id: chatId, photo: photos[0], caption: card.text, parse_mode: 'HTML', reply_markup: card.reply_markup });
    if (pr && pr.ok) return pr;
  }
  return sendTelegram('sendMessage', token, { chat_id: chatId, text: card.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: card.reply_markup });
}

// Payment Schedule button: the dated VIP desk schedule as a PDF (Apps Script turns the HTML into the PDF).
// The 20% (or 10%) button sends that version. If the PDF cannot be made, the text schedule is sent instead.
function sendCloudScheduleFile(chatId, u, lang, spaPick, token) {
  const isJP = lang === 'JP';
  const isTs = cloudIsTimeSquare(u.slug);
  const spa = isTs && Number(spaPick) === 20 ? 20 : 10;
  const otherSpa = isTs ? (spa === 10 ? 20 : 10) : 0;
  const c = cloudContact(isJP);
  const kb = [];
  if (otherSpa) kb.push([{ text: isJP ? 'SPA ' + otherSpa + '%のスケジュール' : 'View ' + otherSpa + '% SPA schedule', callback_data: 'qspa_' + otherSpa + '_' + u.slug + '_' + u.unitCode }]);
  kb.push([{ text: c.text, url: c.url }]);
  kb.push([{ text: isJP ? '« 物件詳細に戻る' : '« Back to unit', callback_data: 'unit_pick_' + u.slug + '_' + u.unitCode }]);
  try {
    const psLang = isJP ? 'ja' : 'en';
    const net = Math.round(Number(u.netPrice || u.listPrice || 0));
    const sc = buildPaymentSchedule({ net: net, spaPct: spa, months: PLAN_MONTHS[u.slug] || 35, booking: 1000, slug: u.slug, lang: psLang });
    const projName = CLOUD_PROJ_NAMES[u.slug] || u.tabName || String(u.slug || '').toUpperCase();
    const beds = Number(u.beds) || 1;
    const bedLbl = isJP ? beds + 'LDK' : beds + ' Bed';
    const type = cloudUnitType(u.unitCode, u.floor);
    const fl = String(u.floor || '').trim();
    const detail = [bedLbl, u.gross > 0 ? u.gross + ' sqm' : '', fl ? (isJP ? fl + '階' : 'Floor ' + (/^\d+$/.test(fl) ? fl + 'F' : fl)) : ''].filter(Boolean).join(' · ');
    const html = renderPaymentScheduleHtml({ lang: psLang, projName: projName, unitCode: u.unitCode, badge: bedLbl + (type ? ' · Type ' + type : ''), detail: detail, schedule: sc, noLogo: true, noWebFonts: true });
    const fileName = 'Payment_Schedule_' + String(u.slug || '').toUpperCase() + '_' + String(u.unitCode || 'unit').replace(/[^a-zA-Z0-9_-]/g, '_') + '_SPA' + spa + '.pdf';
    const pdf = Utilities.newBlob(html, 'text/html', 'schedule.html').getAs('application/pdf').setName(fileName);
    const first = sc.rows[2] ? sc.rows[2].date : sc.finalDate;
    const D = function(ymd, monthOnly) { return psDateLabel(ymd, psLang, monthOnly); };
    const head = '<b>' + escapeHtml(projName.toUpperCase()) + ' · UNIT ' + escapeHtml(u.unitCode) + '</b>\n';
    const cap = isJP
      ? head + '<b>お支払いスケジュール（SPA ' + spa + '%）</b>\n\n' +
        '▫️ 予約金: ' + psFmtMoney(sc.booking) + '（' + D(sc.bookingDate) + '）\n' +
        '▫️ SPA（' + spa + '%・予約金差引）: ' + psFmtMoney(sc.spaNet) + '（' + D(sc.spaDate) + '）\n' +
        '▫️ 分割払い: 月々' + psFmtMoney(sc.monthly) + ' × ' + sc.months + 'か月（' + D(first, true) + 'から）\n' +
        '▫️ 最終お支払い（' + sc.remPct + '%）: ' + psFmtMoney(sc.finalAmt) + '（' + D(sc.finalDate) + '）\n\n' +
        '<i>合計 ' + psFmtMoney(sc.total) + (isTs ? '。予約金は$500にもできます（SPAのお支払いが同額増えます）。' : '。') + '</i>'
      : head + '<b>Payment Schedule (' + spa + '% SPA)</b>\n\n' +
        '▫️ Booking: ' + psFmtMoney(sc.booking) + ' (' + D(sc.bookingDate) + ')\n' +
        '▫️ SPA (' + spa + '% - booking): ' + psFmtMoney(sc.spaNet) + ' (' + D(sc.spaDate) + ')\n' +
        '▫️ Installments: ' + psFmtMoney(sc.monthly) + ' x ' + sc.months + ' Months (from ' + D(first, true) + ')\n' +
        '▫️ Final Payment (' + sc.remPct + '%): ' + psFmtMoney(sc.finalAmt) + ' (' + D(sc.finalDate) + ')\n\n' +
        '<i>Total ' + psFmtMoney(sc.total) + (isTs ? '. Booking can also be $500: the SPA payment is then $500 more.' : '.') + '</i>';
    const res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendDocument', {
      method: 'post',
      payload: { chat_id: String(chatId), caption: cap, parse_mode: 'HTML', reply_markup: JSON.stringify({ inline_keyboard: kb }), document: pdf },
      muteHttpExceptions: true
    });
    const out = JSON.parse(res.getContentText());
    if (!out.ok) throw new Error(out.description || 'sendDocument failed');
    return out;
  } catch (e) {
    Logger.log('Payment schedule PDF failed: ' + e.toString());
    const card = buildCloudUnitQuotationCard(u, lang, spa);
    return sendTelegram('sendMessage', token, { chat_id: chatId, text: card.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: card.reply_markup });
  }
}

function findAndSendSheetUnitCard(chatId, rawText, lang, token) {
  const ss = getTargetSpreadsheet();
  if (!ss) return false;
  const cleanCode = String(rawText || '').trim().toUpperCase().replace(/^[/#]/, '');
  const slugs = Object.keys(SHEET_PROJECT_TABS);
  const matches = [];

  for (let s = 0; s < slugs.length; s++) {
    const item = findSheetUnitInTab(slugs[s], cleanCode);
    if (item) matches.push(item);
  }

  if (matches.length === 0) return false;

  const isAdmin = String(chatId) === String(NICK_CHAT_ID);
  if (matches.length === 1) {
    sendSheetUnitCard(chatId, buildSheetUnitCard(matches[0], lang, isAdmin), token);
    return true;
  }

  const pickerRows = matches.map(function(m) {
    return [{
      text: m.tabName + ' · ' + m.unitCode + ' (' + m.status + ')',
      callback_data: 'unit_pick_' + m.slug + '_' + m.unitCode
    }];
  });
  pickerRows.push([{ text: lang === 'JP' ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }]);
  sendTelegram('sendMessage', token, {
    chat_id: chatId,
    text: '<b>Unit ' + escapeHtml(cleanCode) + '</b> found in ' + matches.length + ' projects. Pick one:',
    parse_mode: 'HTML',
    reply_markup: { inline_keyboard: pickerRows }
  });
  return true;
}

// ── 14C. GOOGLE CALENDAR LIVE AVAILABILITY & PENDING HOLD ─────

const TOUR_TIME_SLOTS = [
  { code: '0900', hour: 9, minute: 0, label: '09:00' },
  { code: '1100', hour: 11, minute: 0, label: '11:00' },
  { code: '1400', hour: 14, minute: 0, label: '14:00' },
  { code: '1600', hour: 16, minute: 0, label: '16:00' }
];

function getPhnomPenhYmd(dayOffset) {
  const ppMs = Date.now() + (7 * 3600 * 1000) + ((dayOffset || 0) * 86400 * 1000);
  const d = new Date(ppMs);
  return {
    year: d.getUTCFullYear(),
    month: d.getUTCMonth(),
    day: d.getUTCDate(),
    weekday: d.getUTCDay()
  };
}

function formatYmdIso(ymd) {
  const m = String(ymd.month + 1).padStart(2, '0');
  const d = String(ymd.day).padStart(2, '0');
  return ymd.year + '-' + m + '-' + d;
}

function resolveTourDayYmd(dayCode) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(String(dayCode || ''))) {
    const p = String(dayCode).split('-');
    const dt = new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12, 0, 0));
    return { year: Number(p[0]), month: Number(p[1]) - 1, day: Number(p[2]), weekday: dt.getUTCDay() };
  }
  if (dayCode === 'tomorrow') return getPhnomPenhYmd(1);
  if (dayCode === 'thisweek') return getPhnomPenhYmd(1);
  return getPhnomPenhYmd(0);
}

function formatTourDayLabel(dayCode, ymd, isJP) {
  const monthsEN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const daysEN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const daysJP = ['日', '月', '火', '水', '木', '金', '土'];
  const shortDate = isJP
    ? (ymd.month + 1) + '月' + ymd.day + '日 (' + daysJP[ymd.weekday] + ')'
    : daysEN[ymd.weekday] + ' ' + monthsEN[ymd.month] + ' ' + ymd.day;
  if (dayCode === 'today') return (isJP ? '今日 ' : 'Today · ') + shortDate;
  if (dayCode === 'tomorrow') return (isJP ? '明日 ' : 'Tomorrow · ') + shortDate;
  return shortDate;
}

function buildPhnomPenhDate(ymd, hour, minute) {
  return new Date(Date.UTC(ymd.year, ymd.month, ymd.day, hour - 7, minute, 0, 0));
}

function buildTourSlotWindow(ymd, timeCode) {
  const match = TOUR_TIME_SLOTS.filter(function(s) { return s.code === timeCode; })[0] || TOUR_TIME_SLOTS[0];
  const start = buildPhnomPenhDate(ymd, match.hour, match.minute);
  const end = new Date(start.getTime() + (60 * 60 * 1000));
  return { start: start, end: end, code: match.code, label: match.label };
}

function getDefaultCalendarSafe() {
  try {
    if (typeof CalendarApp === 'undefined') return null;
    const calId = PropertiesService.getScriptProperties().getProperty('CALENDAR_ID');
    if (calId && String(calId).trim()) {
      return CalendarApp.getCalendarById(String(calId).trim()) || CalendarApp.getDefaultCalendar();
    }
    return CalendarApp.getDefaultCalendar();
  } catch (e) {
    Logger.log('Calendar access error: ' + e.toString());
    return null;
  }
}

function getCalendarEventsForYmd(ymd) {
  const cal = getDefaultCalendarSafe();
  if (!cal) return [];
  try {
    const dayStart = buildPhnomPenhDate(ymd, 0, 0);
    const dayEnd = buildPhnomPenhDate(ymd, 23, 59);
    return cal.getEvents(dayStart, dayEnd) || [];
  } catch (e) {
    Logger.log('Calendar getEvents error: ' + e.toString());
    return [];
  }
}

function hasCalendarConflict(events, slotStart, slotEnd) {
  const sMs = slotStart.getTime();
  const eMs = slotEnd.getTime();
  // Require at least 30 minutes lead time for bookings
  if (sMs < Date.now() + (30 * 60 * 1000)) return true;

  for (let i = 0; i < events.length; i++) {
    const ev = events[i];
    if (typeof ev.isAllDayEvent === 'function' && ev.isAllDayEvent()) continue;
    if (typeof ev.getMyStatus === 'function') {
      const st = String(ev.getMyStatus() || '');
      if (st === 'NO') continue;
    }
    const evS = ev.getStartTime().getTime();
    const evE = ev.getEndTime().getTime();
    if (evS < eMs && evE > sMs) return true;
  }
  return false;
}

function isTourSlotAvailable(slotStart, slotEnd) {
  if (slotStart.getTime() < Date.now() + (30 * 60 * 1000)) return false;
  const cal = getDefaultCalendarSafe();
  if (!cal) return true;
  try {
    const events = cal.getEvents(slotStart, slotEnd) || [];
    return !hasCalendarConflict(events, slotStart, slotEnd);
  } catch (e) {
    Logger.log('isTourSlotAvailable error: ' + e.toString());
    return true;
  }
}

function getOpenSlotsForYmd(ymd) {
  const events = getCalendarEventsForYmd(ymd);
  const open = [];
  for (let i = 0; i < TOUR_TIME_SLOTS.length; i++) {
    const slot = TOUR_TIME_SLOTS[i];
    const start = buildPhnomPenhDate(ymd, slot.hour, slot.minute);
    const end = new Date(start.getTime() + (60 * 60 * 1000));
    if (!hasCalendarConflict(events, start, end)) {
      open.push(slot);
    }
  }
  return open;
}

function findNextOpenTourSlots(startOffset, maxCount, fmt, unit, isJP) {
  const results = [];
  for (let offset = startOffset; offset <= startOffset + 6 && results.length < maxCount; offset++) {
    const ymd = getPhnomPenhYmd(offset);
    const dateStr = formatYmdIso(ymd);
    const dayLabel = formatTourDayLabel(dateStr, ymd, isJP);
    const open = getOpenSlotsForYmd(ymd);
    for (let j = 0; j < open.length && results.length < maxCount; j++) {
      results.push({
        label: dayLabel + ' · ' + open[j].label,
        callback_data: 'tour_time_' + open[j].code + '_' + dateStr + '_' + fmt + '_' + unit
      });
    }
  }
  return results;
}

function buildRecommendedSlotsKeyboard(slots, fmt, unit, isJP) {
  const rows = [];
  for (let i = 0; i < slots.length; i++) {
    rows.push([{ text: slots[i].label, callback_data: slots[i].callback_data }]);
  }
  if (rows.length === 0) {
    const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
    rows.push([{ text: isJP ? 'LINEで日程を相談 ↗' : 'Ask Nick for custom time ↗', url: contactUrl }]);
  }
  rows.push([{ text: isJP ? '⬅ 戻る' : '⬅ Back', callback_data: 'tour_back_day_' + fmt + '_' + unit }]);
  return { inline_keyboard: rows };
}

function createPendingTourEvent(slotStart, slotEnd, displayName, fmtLabel, userObj, userLang, isVideo) {
  const idObj = formatClientIdentity(userObj);
  const title = '[Tour - Pending] ' + displayName + ' · ' + idObj.label;
  const desc = [
    'Client: ' + idObj.label,
    'Telegram: ' + idObj.tgLink,
    'Format: ' + fmtLabel,
    'Property: ' + displayName,
    'Language: ' + (userLang || 'EN'),
    '',
    'Status: Pending confirmation from Nick (booked via @Nick_REAKH_Bot).',
    'Delete or move this event to free up the time slot automatically.'
  ].join('\n');

  // If Video call + Calendar Advanced Service enabled, generate a real Google Meet link
  if (isVideo && typeof Calendar !== 'undefined' && Calendar.Events && typeof Calendar.Events.insert === 'function') {
    try {
      const calProp = PropertiesService.getScriptProperties().getProperty('CALENDAR_ID');
      const calId = calProp && String(calProp).trim() ? String(calProp).trim() : 'primary';
      const resource = {
        summary: title,
        description: desc,
        start: { dateTime: slotStart.toISOString(), timeZone: 'Asia/Phnom_Penh' },
        end: { dateTime: slotEnd.toISOString(), timeZone: 'Asia/Phnom_Penh' },
        conferenceData: {
          createRequest: {
            requestId: 'tour_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
            conferenceSolutionKey: { type: 'hangoutsMeet' }
          }
        }
      };
      const ev = Calendar.Events.insert(resource, calId, { conferenceDataVersion: 1 });
      const epUri = ev && ev.conferenceData && ev.conferenceData.entryPoints && ev.conferenceData.entryPoints[0]
        ? ev.conferenceData.entryPoints[0].uri
        : '';
      const meetLink = (ev && ev.hangoutLink) || epUri || '';
      return { created: true, meetLink: meetLink };
    } catch (e) {
      Logger.log('Calendar API Meet error (falling back to CalendarApp): ' + e.toString());
    }
  }

  const cal = getDefaultCalendarSafe();
  if (!cal) return { created: false, meetLink: '' };
  try {
    cal.createEvent(title, slotStart, slotEnd, { description: desc });
    return { created: true, meetLink: '' };
  } catch (e) {
    Logger.log('createPendingTourEvent error: ' + e.toString());
    return { created: false, meetLink: '' };
  }
}

function getUserLang(chatId) {
  const cache = CacheService.getScriptCache();
  return cache.get('lang_' + chatId) || 'EN';
}

function setUserLang(chatId, lang) {
  const cache = CacheService.getScriptCache();
  cache.put('lang_' + chatId, lang, 21600);
}

function getUserSearchState(chatId) {
  const cache = CacheService.getScriptCache();
  const raw = cache.get('srch_' + chatId);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setUserSearchState(chatId, state) {
  const cache = CacheService.getScriptCache();
  cache.put('srch_' + chatId, JSON.stringify(state), 3600);
}

function getUserMode(chatId) {
  const cache = CacheService.getScriptCache();
  const raw = cache.get('mode_' + chatId);
  try {
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setUserMode(chatId, obj) {
  const cache = CacheService.getScriptCache();
  cache.put('mode_' + chatId, JSON.stringify(obj), 1800);
}

function clearUserMode(chatId) {
  const cache = CacheService.getScriptCache();
  cache.remove('mode_' + chatId);
}

// ── 15. TELEGRAM API CLIENT ───────────────────────────────────

function sendTelegram(method, token, payload) {
  try {
    const url = 'https://api.telegram.org/bot' + token + '/' + method;
    const options = {
      method: 'post',
      contentType: 'application/json',
      payload: JSON.stringify(payload),
      muteHttpExceptions: true
    };
    const res = UrlFetchApp.fetch(url, options);
    return JSON.parse(res.getContentText());
  } catch (e) {
    Logger.log('Telegram API Error (' + method + '): ' + e.toString());
    return { ok: false };
  }
}

function editTelegram(chatId, messageId, token, text, replyMarkup) {
  if (CURRENT_MSG_IS_MEDIA || !messageId) {
    return sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
      reply_markup: replyMarkup
    });
  }
  return sendTelegram('editMessageText', token, {
    chat_id: chatId,
    message_id: messageId,
    text: text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: replyMarkup
  });
}

// ── 15B. ONLINE (CLOUD) VS OFFLINE (LOCAL MAC) MODE WATCHDOG ──

function isQuietHoursICT_(nowMs) {
  const ictHour = new Date((nowMs || Date.now()) + (7 * 60 * 60 * 1000)).getUTCHours();
  return ictHour >= 22 || ictHour < 7;
}

function formatBotModeCard(snapshot, titleLine, extraQuote) {
  const modeLabel = snapshot.mode === 'cloud_online'
    ? '☁️ Cloud (Online 24/7 Apps Script)'
    : snapshot.mode === 'webhook_error'
      ? '⚠️ Cloud Webhook Delivery Warning'
      : '💻 Local Mac (Offline / Lab Polling)';
  const triggerLabel = snapshot.triggerActive ? 'Active (every 15 min)' : 'Waiting for first check (or add via Triggers UI)';
  const lines = [
    '<b>' + titleLine + '</b>',
    '',
    '▫️ <b>Active engine:</b> ' + modeLabel,
    '▫️ <b>Check interval:</b> Every ' + WATCHDOG_INTERVAL_MINUTES + ' minutes (' + MODE_CONFIRM_CHECKS + ' checks to confirm)',
    '▫️ <b>Notification limit:</b> Max 1 alert per 60 minutes (quiet 22:00 to 07:00 ICT)',
    '▫️ <b>Watchdog trigger:</b> ' + triggerLabel
  ];
  if (snapshot.lastError) {
    lines.push('▫️ <b>Last Telegram notice:</b> ' + escapeHtml(String(snapshot.lastError).slice(0, 120)));
  }
  lines.push('');
  lines.push('<blockquote>' + (extraQuote || 'Only one controller runs at a time so there are no duplicate replies.') + '</blockquote>\n');
  lines.push('Send /botmode anytime for an instant check.');
  return lines.join('\n');
}

function getBotModeSnapshot() {
  const props = PropertiesService.getScriptProperties();
  const all = props.getProperties();
  const token = all.TELEGRAM_BOT_TOKEN || '';
  let detected = 'unknown';
  let webhookUrl = '';
  let lastError = '';

  if (token) {
    const info = sendTelegram('getWebhookInfo', token, {});
    if (info && info.ok && info.result) {
      webhookUrl = String(info.result.url || '');
      lastError = String(info.result.last_error_message || '');
      if (/script\.google\.com/i.test(webhookUrl)) {
        detected = lastError ? 'webhook_error' : 'cloud_online';
      } else if (!webhookUrl) {
        detected = 'mac_offline';
      } else {
        detected = 'cloud_online';
      }
    }
  }

  let triggerActive = false;
  if (all.BOT_MODE_LAST_CHECK) {
    const lastMs = Date.parse(all.BOT_MODE_LAST_CHECK);
    if (!isNaN(lastMs) && (Date.now() - lastMs) <= (35 * 60 * 1000)) {
      triggerActive = true;
    }
  }
  if (!triggerActive) {
    try {
      const triggers = ScriptApp.getProjectTriggers();
      for (let i = 0; i < triggers.length; i++) {
        if (triggers[i].getHandlerFunction() === 'cloudModeWatchdog') {
          triggerActive = true;
          break;
        }
      }
    } catch (e) {}
  }

  return {
    ok: true,
    mode: detected,
    storedMode: all.BOT_MODE || '',
    webhookUrlSet: !!webhookUrl,
    lastError: lastError,
    lastCheckIso: all.BOT_MODE_LAST_CHECK || '',
    lastNotifyIso: all.BOT_MODE_NOTIFY_AT ? new Date(Number(all.BOT_MODE_NOTIFY_AT)).toISOString() : '',
    intervalMinutes: WATCHDOG_INTERVAL_MINUTES,
    confirmChecks: MODE_CONFIRM_CHECKS,
    cooldownMinutes: Math.round(MODE_NOTIFY_COOLDOWN_MS / 60000),
    quietHours: '22:00 to 07:00 ICT',
    triggerActive: triggerActive
  };
}

function handleBotModeCommand(chatId, token) {
  const snap = getBotModeSnapshot();
  sendTelegram('sendMessage', token, {
    chat_id: chatId,
    text: formatBotModeCard(snap, '🛰 @Nick_REAKH_Bot · Active Engine Status'),
    parse_mode: 'HTML',
    disable_web_page_preview: true
  });
}

function cloudModeWatchdog() {
  const lock = LockService.getScriptLock();
  try { lock.waitLock(15000); } catch (e) { return; }
  try {
    const token = getBotToken();
    if (!token) return;
    const props = PropertiesService.getScriptProperties();
    const all = props.getProperties();
    const now = Date.now();
    const snap = getBotModeSnapshot();
    if (snap.mode === 'unknown') return;

    const prevMode = all.BOT_MODE || '';
    const lastNotifyAt = Number(all.BOT_MODE_NOTIFY_AT || 0);
    const updates = { BOT_MODE_LAST_CHECK: new Date(now).toISOString() };

    if (!prevMode) {
      updates.BOT_MODE = snap.mode;
      updates.BOT_MODE_PENDING = '';
      updates.BOT_MODE_PENDING_COUNT = '0';
      props.setProperties(updates);
      return;
    }

    if (snap.mode === prevMode) {
      updates.BOT_MODE_PENDING = '';
      updates.BOT_MODE_PENDING_COUNT = '0';
      props.setProperties(updates);
      return;
    }

    const pendingMode = all.BOT_MODE_PENDING || '';
    const pendingCount = (pendingMode === snap.mode ? Number(all.BOT_MODE_PENDING_COUNT || 0) : 0) + 1;
    if (pendingCount < MODE_CONFIRM_CHECKS) {
      updates.BOT_MODE_PENDING = snap.mode;
      updates.BOT_MODE_PENDING_COUNT = String(pendingCount);
      props.setProperties(updates);
      return;
    }

    // Confirmed change across 2 checks (about 15 to 30 min): record new mode
    updates.BOT_MODE = snap.mode;
    updates.BOT_MODE_PENDING = '';
    updates.BOT_MODE_PENDING_COUNT = '0';

    const cooldownOk = (now - lastNotifyAt) >= MODE_NOTIFY_COOLDOWN_MS;
    if (cooldownOk && !isQuietHoursICT_(now)) {
      const title = snap.mode === 'cloud_online'
        ? '☁️ @Nick_REAKH_Bot · Cloud Online is now in charge'
        : snap.mode === 'webhook_error'
          ? '⚠️ @Nick_REAKH_Bot · Cloud Webhook Warning'
          : '💻 @Nick_REAKH_Bot · Offline Local Mac is now in charge';
      const quote = snap.mode === 'cloud_online'
        ? 'The 24/7 Google Cloud engine is answering clients with live Sheet and Calendar sync.'
        : snap.mode === 'webhook_error'
          ? 'Telegram reported a webhook error. Check Apps Script Executions if replies stop.'
          : 'The Cloud webhook is paused so local Mac testing can answer updates.';
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: formatBotModeCard(snap, title, quote),
        parse_mode: 'HTML',
        disable_web_page_preview: true
      });
      updates.BOT_MODE_NOTIFY_AT = String(now);
    }

    props.setProperties(updates);
  } finally {
    lock.releaseLock();
  }
}

function installCloudWatchdog() {
  let installedByApi = false;
  try {
    const existing = ScriptApp.getProjectTriggers();
    for (let i = 0; i < existing.length; i++) {
      if (existing[i].getHandlerFunction() === 'cloudModeWatchdog') {
        ScriptApp.deleteTrigger(existing[i]);
      }
    }
    ScriptApp.newTrigger('cloudModeWatchdog')
      .timeBased()
      .everyMinutes(WATCHDOG_INTERVAL_MINUTES)
      .create();
    installedByApi = true;
  } catch (e) {
    Logger.log('ScriptApp trigger API not authorized (' + e.message + '). Use Apps Script left sidebar > Triggers (clock icon) > + Add Trigger > Function: cloudModeWatchdog > Time-driven > Minutes timer > Every 15 minutes.');
  }
  const snap = getBotModeSnapshot();
  if (snap.mode !== 'unknown') {
    PropertiesService.getScriptProperties().setProperties({
      BOT_MODE: snap.mode,
      BOT_MODE_PENDING: '',
      BOT_MODE_PENDING_COUNT: '0',
      BOT_MODE_LAST_CHECK: new Date().toISOString()
    });
  }
  Logger.log((installedByApi ? 'Installed' : 'Initialized state for') + ' @Nick_REAKH_Bot cloudModeWatchdog (every ' + WATCHDOG_INTERVAL_MINUTES + ' minutes). Current mode: ' + snap.mode);
}

// ── 15C. NICK HUB BRIDGE FOR @Nick_Cambodia_Bot ────────────────

function mapHubDayToYmd_(dayKey) {
  const k = String(dayKey || '').toLowerCase();
  if (/^\d{4}-\d{2}-\d{2}$/.test(k)) return resolveTourDayYmd(k);
  if (/tomorrow|明日|ថ្ងៃស្អែក/.test(k)) return getPhnomPenhYmd(1);
  if (/weekend|週末|ចុងសប្តាហ៍/.test(k)) {
    const today = getPhnomPenhYmd(0);
    const delta = (6 - today.weekday + 7) % 7 || 6;
    return getPhnomPenhYmd(delta);
  }
  if (/next week|来週|សប្តាហ៍ក្រោយ/.test(k)) {
    const today = getPhnomPenhYmd(0);
    const delta = (8 - today.weekday) % 7 || 7;
    return getPhnomPenhYmd(delta);
  }
  return getPhnomPenhYmd(0);
}

function mapHubTimeCode_(timeKey) {
  const k = String(timeKey || '').toLowerCase();
  if (/afternoon|午後|រសៀល|13|14|15/.test(k)) return '1400';
  if (/evening|夕方|ល្ងាច|17|18|19/.test(k)) return '1700';
  if (/morning|午前|ព្រឹក|10|11/.test(k)) return '1000';
  return '1000';
}

function handleHubAction_(body) {
  const props = PropertiesService.getScriptProperties();
  const expectedKey = String(props.getProperty('HUB_API_KEY') || props.getProperty('BOT_HUB_KEY') || '').trim();
  const providedKey = String(body && body.hubKey || '').trim();
  if (!expectedKey || providedKey !== expectedKey) {
    return { ok: false, error: 'unauthorized' };
  }
  const action = String(body.hubAction || '').toLowerCase();

  if (action === 'visitor') {
    const ok = trackVisitorToSheet(
      body.chatId,
      body.from || {},
      String(body.lang || 'JP').toUpperCase(),
      String(body.actionLabel || ''),
      String(body.startSource || '')
    );
    return { ok: !!ok };
  }

  if (action === 'stats') {
    const ss = getTargetSpreadsheet();
    if (!ss) return { ok: false, error: 'no_sheet' };
    return Object.assign({ ok: true }, computeSheetStatsSummary(ss));
  }

  if (action === 'projects_summary' || action === 'sheet_sync') {
    if (action === 'sheet_sync') clearAllSheetCaches();
    const ss = getTargetSpreadsheet();
    if (!ss) return { ok: false, error: 'no_sheet' };
    const slugs = Object.keys(SHEET_PROJECT_TABS);
    const projects = {};
    for (let i = 0; i < slugs.length; i++) {
      projects[slugs[i]] = getSheetProjectStats(slugs[i]);
    }
    return { ok: true, projects: projects };
  }

  if (action === 'unit_lookup') {
    const ss = getTargetSpreadsheet();
    if (!ss) return { ok: false, error: 'no_sheet' };
    const cleanCode = String(body.code || '').trim().toUpperCase().replace(/^[/#]/, '');
    if (!cleanCode) return { ok: true, matches: [] };
    const targetSlug = String(body.slug || '').trim().toLowerCase();
    const slugs = targetSlug && SHEET_PROJECT_TABS[targetSlug] ? [targetSlug] : Object.keys(SHEET_PROJECT_TABS);
    const matches = [];
    for (let s = 0; s < slugs.length; s++) {
      const item = findSheetUnitInTab(slugs[s], cleanCode);
      if (item) matches.push(item);
    }
    return { ok: true, matches: matches };
  }

  if (action === 'unit_status') {
    if (String(body.chatId || '') !== String(NICK_CHAT_ID)) {
      return { ok: false, error: 'admin_only' };
    }
    const slug = String(body.slug || '').trim().toLowerCase();
    const code = String(body.unitCode || '').trim().toUpperCase().replace(/^[/#]/, '');
    const status = String(body.status || '').trim();
    if (!slug || !code || ['Available', 'Reserved', 'Sold'].indexOf(status) === -1) {
      return { ok: false, error: 'invalid_unit_status' };
    }
    const updated = setSheetUnitStatusBySlug(slug, code, status);
    if (!updated) return { ok: false, error: 'unit_not_found' };
    return { ok: true, unit: updated };
  }

  if (action === 'tour_slots') {
    const days = [];
    for (let offset = 0; offset < 7; offset++) {
      const ymd = getPhnomPenhYmd(offset);
      const open = getOpenSlotsForYmd(ymd);
      days.push({
        offset: offset,
        date: formatYmdIso(ymd),
        openCodes: open.map(function(s) { return s.code; }),
        openLabels: open.map(function(s) { return s.label; })
      });
    }
    return { ok: true, days: days };
  }

  if (action === 'book_tour') {
    const ymd = mapHubDayToYmd_(body.dayKey);
    const timeCode = mapHubTimeCode_(body.timeKey);
    const win = buildTourSlotWindow(ymd, timeCode);
    const available = isTourSlotAvailable(win.start, win.end);
    if (!available) {
      const nextSlots = findNextOpenTourSlots(0, 3, 'inperson', 'general', String(body.lang || '').toUpperCase() === 'JP');
      return {
        ok: true,
        available: false,
        created: false,
        conflict: true,
        nextOpen: nextSlots.map(function(s) { return s.label; })
      };
    }
    const userObj = body.from || { id: body.chatId, first_name: body.clientName || 'Client' };
    const idObj = formatClientIdentity(userObj);
    const fmtLabel = String(body.modeLabel || 'Viewing');
    const langUpper = String(body.lang || 'JP').toUpperCase();
    const res = createPendingTourEvent(win.start, win.end, '@Nick_Cambodia_Bot Tour', fmtLabel, userObj, langUpper, false);
    logLeadToSheet(
      'Tour Request (@Nick_Cambodia_Bot)',
      userObj,
      body.chatId,
      langUpper,
      fmtLabel + ' · ' + formatYmdIso(ymd) + ' ' + win.label,
      formatYmdIso(ymd),
      res && res.created ? '[Tour - Pending]' : ''
    );
    return {
      ok: true,
      available: true,
      created: !!(res && res.created),
      conflict: false,
      date: formatYmdIso(ymd),
      slotLabel: win.label,
      clientLabel: idObj.label
    };
  }

  return { ok: false, error: 'unknown_hub_action' };
}

// ── 16. EMBEDDED VERIFIED INVENTORY ───────────────────────────

const INVENTORY_DATA = [
  {
    "id": "TS7-5001",
    "name": "Time Square 7",
    "district": "Toul Kork",
    "type": "Sale",
    "price": 175000,
    "sqm": 130,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "43",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS6-5002",
    "name": "Time Square 6",
    "district": "BKK1",
    "type": "Sale",
    "price": 395000,
    "sqm": 190,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "41",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS8-5003",
    "name": "Time Square 8",
    "district": "TTP",
    "type": "Sale",
    "price": 99000,
    "sqm": 73,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "32",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "ME-5004",
    "name": "Morgan EnMaison",
    "district": "Chroy Changvar",
    "type": "Sale",
    "price": 55000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "5",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS6-5006",
    "name": "Time Square 6",
    "district": "BKK1",
    "type": "Sale",
    "price": 390000,
    "sqm": 170,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "45",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "ORK-5007",
    "name": "Orkide",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 75000,
    "sqm": 85.57,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS5-5008",
    "name": "Time Square 5",
    "district": "BKK1",
    "type": "Sale",
    "price": 82000,
    "sqm": 32,
    "net": 32,
    "gross": 41,
    "beds": "1",
    "floor": "15",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS5-5009",
    "name": "Time Square 5",
    "district": "BKK1",
    "type": "Sale",
    "price": 285000,
    "sqm": 100,
    "net": 100,
    "gross": 135,
    "beds": "3",
    "floor": "44",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "HR-5010",
    "name": "H Residence",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 50000,
    "sqm": 37.7,
    "net": 37.7,
    "gross": 0,
    "beds": "1",
    "floor": "16",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS5-5011",
    "name": "Time Square 5",
    "district": "BKK1",
    "type": "Sale",
    "price": 75000,
    "sqm": 50,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "10",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS5-5012",
    "name": "Time Square 5",
    "district": "BKK1",
    "type": "Sale",
    "price": 88000,
    "sqm": 56,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "25",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "CMP-5013",
    "name": "Chip Mong Parkland",
    "district": "Toul Kork",
    "type": "Sale",
    "price": 47000,
    "sqm": 32,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "10",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "JT2-5014",
    "name": "J Tower 2",
    "district": "BKK1",
    "type": "Sale",
    "price": 178000,
    "sqm": 65,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "12",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "LT271-5015",
    "name": "L Tower 271",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 58000,
    "sqm": 52.5,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "11",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS306-5019",
    "name": "Time Square 306",
    "district": "BKK1",
    "type": "Sale",
    "price": 70000,
    "sqm": 43,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "JT2-5020",
    "name": "J Tower 2",
    "district": "BKK1",
    "type": "Sale",
    "price": 180000,
    "sqm": 65,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS3-5021",
    "name": "Time Square 3",
    "district": "Toul Kork",
    "type": "Sale",
    "price": 145000,
    "sqm": 100,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "12",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "ASR-5023",
    "name": "Agile Sky Residence",
    "district": "Boeng Keng Kang",
    "type": "Sale",
    "price": 95000,
    "sqm": 43,
    "net": 43,
    "gross": 58,
    "beds": "1",
    "floor": "35",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "JT3-5024",
    "name": "J Tower 3",
    "district": "BKK1",
    "type": "Sale",
    "price": 370000,
    "sqm": 178,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "58",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS5-5025",
    "name": "Time Square 5",
    "district": "BKK1",
    "type": "Sale",
    "price": 270000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS5-5026",
    "name": "Time Square 5",
    "district": "BKK1",
    "type": "Sale",
    "price": 89000,
    "sqm": 41,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "15",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "CMP-5027",
    "name": "Chip Mong Parkland",
    "district": "Toul Kork",
    "type": "Sale",
    "price": 97000,
    "sqm": 52.6,
    "net": 52.6,
    "gross": 0,
    "beds": "2",
    "floor": "10",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "RH-5028",
    "name": "Residence H",
    "district": "Sen Sok",
    "type": "Sale",
    "price": 69000,
    "sqm": 60,
    "net": 60,
    "gross": 0,
    "beds": "2",
    "floor": "6",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS302-5033",
    "name": "Time Square 302",
    "district": "BKK1",
    "type": "Sale",
    "price": 98000,
    "sqm": 57,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "8",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS302-5034",
    "name": "Time Square 302",
    "district": "BKK1",
    "type": "Sale",
    "price": 100000,
    "sqm": 57,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "10",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "MR-5035",
    "name": "M Residence",
    "district": "BKK1",
    "type": "Sale",
    "price": 58000,
    "sqm": 35,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "11",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS3-5036",
    "name": "Time Square 3",
    "district": "Toul Kork",
    "type": "Sale",
    "price": 95000,
    "sqm": 50,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "21",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS5-5037",
    "name": "Time Square 5",
    "district": "BKK1",
    "type": "Sale",
    "price": 130000,
    "sqm": 80,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "19",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "TS8-5038",
    "name": "Time Square 8",
    "district": "TTP",
    "type": "Sale",
    "price": 64000,
    "sqm": 47,
    "net": 0,
    "gross": 47,
    "beds": "1",
    "floor": "",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "ORK-5039",
    "name": "Orkide",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 62000,
    "sqm": 54.86,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "17",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "LR-5040",
    "name": "L Residence",
    "district": "7 Makara",
    "type": "Sale",
    "price": 59000,
    "sqm": 65,
    "net": 65,
    "gross": 78,
    "beds": "2",
    "floor": "7",
    "photo": "https://t.me/NickREAKH",
    "source": "csv"
  },
  {
    "id": "malaynoprental_35237",
    "name": "Land For Lease in Takmau · Svay Rolom",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 2800,
    "sqm": 473,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/35237",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3051",
    "name": "𝗬𝗨𝗘𝗧𝗔𝗜 𝗥𝗜𝗩𝗘𝗥 𝗩𝗜𝗘𝗪 𝗖𝗢𝗡𝗗𝗢",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 34000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "34",
    "photo": "https://t.me/NickREAKH/3051",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3044",
    "name": "𝗥𝗢𝗠𝗗𝗨𝗢𝗟 𝗖𝗜𝗧𝗬",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 58000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "58",
    "photo": "https://t.me/NickREAKH/3044",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3035",
    "name": "𝗔𝗡𝗔𝗧𝗔 𝗥𝗘𝗦𝗜𝗗𝗘𝗡𝗖𝗘",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 44880,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "44",
    "photo": "https://t.me/NickREAKH/3035",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3031",
    "name": "TIME SQUARE 9",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 3000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "9",
    "photo": "https://t.me/NickREAKH/3031",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3030",
    "name": "TIME SQUARE 8",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 84000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "8",
    "photo": "https://t.me/NickREAKH/3030",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3029",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟭𝟬",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 45000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "45",
    "photo": "https://t.me/NickREAKH/3029",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35193",
    "name": "De Castle Diamond · Boeng Kak 2",
    "district": "Toul Kork",
    "type": "Rent",
    "price": 600,
    "sqm": 71.25,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "600",
    "photo": "https://t.me/malaynoprental/35193",
    "source": "channel"
  },
  {
    "id": "malaynopsale_21660",
    "name": "ដីសម្រាប់លក់ $922,500",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 922500,
    "sqm": 615,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "922",
    "photo": "https://t.me/malaynopsale/21660",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35158",
    "name": "ផ្ទះកែស្អាតសម្រាប់ជួល $2,500/month",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 2500,
    "sqm": 320,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/35158",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35146",
    "name": "ផ្ទះកែស្អាតសម្រាប់ជួល $2,500/month",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 2500,
    "sqm": 260,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/35146",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3022",
    "name": "𝗠 𝗥𝗘𝗦𝗜𝗗𝗘𝗡𝗖𝗘",
    "district": "BKK1",
    "type": "Rent",
    "price": 45000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "45",
    "photo": "https://t.me/NickREAKH/3022",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35124",
    "name": "Aurea Square · BKK1",
    "district": "BKK1",
    "type": "Rent",
    "price": 2000,
    "sqm": 165,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/35124",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3018",
    "name": "𝗚𝗢𝗟𝗗𝗘𝗡 𝗢𝗡𝗘 𝗥𝗘𝗦𝗜𝗗𝗘𝗡𝗖𝗘",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 88000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "88",
    "photo": "https://t.me/NickREAKH/3018",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3008",
    "name": "𝗚𝗢𝗟𝗗𝗘𝗡 𝗢𝗡𝗘 𝗥𝗘𝗦𝗜𝗗𝗘𝗡𝗖𝗘",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 54850,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "54",
    "photo": "https://t.me/NickREAKH/3008",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35102",
    "name": "Aurea Square · BKK1",
    "district": "BKK1",
    "type": "Rent",
    "price": 2500,
    "sqm": 205,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/35102",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35091",
    "name": "Serviced Apartment · Tuol Tumpung I",
    "district": "Chamkarmon",
    "type": "Rent",
    "price": 700,
    "sqm": 65,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "700",
    "photo": "https://t.me/malaynoprental/35091",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35080",
    "name": "Serviced Apartment · Tuol Tumpung I",
    "district": "Chamkarmon",
    "type": "Rent",
    "price": 500,
    "sqm": 40,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "500",
    "photo": "https://t.me/malaynoprental/35080",
    "source": "channel"
  },
  {
    "id": "NickREAKH_3007",
    "name": "From $78,500",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 78500,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "78",
    "photo": "https://t.me/NickREAKH/3007",
    "source": "channel"
  },
  {
    "id": "malaynopsale_21615",
    "name": "Casa Meridian · Tonle Bassac",
    "district": "Tonle Bassac",
    "type": "Sale",
    "price": 120000,
    "sqm": 79.5,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "120",
    "photo": "https://t.me/malaynopsale/21615",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35045",
    "name": "Serviced Apartment · Tuol Tumpung I",
    "district": "Chamkarmon",
    "type": "Rent",
    "price": 650,
    "sqm": 55,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "650",
    "photo": "https://t.me/malaynoprental/35045",
    "source": "channel"
  },
  {
    "id": "malaynoprental_35022",
    "name": "Serviced Apartment · Tuol Tumpung I",
    "district": "Chamkarmon",
    "type": "Rent",
    "price": 750,
    "sqm": 65,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "750",
    "photo": "https://t.me/malaynoprental/35022",
    "source": "channel"
  },
  {
    "id": "malaynopsale_21593",
    "name": "Borey Blue Diamond ·  ជ្រោយចង្វារ",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 650000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "5",
    "floor": "650",
    "photo": "https://t.me/malaynopsale/21593",
    "source": "channel"
  },
  {
    "id": "malaynopsale_21582",
    "name": "Borey ST (House C10)  ·  Cheung Aek",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 98000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "98",
    "photo": "https://t.me/malaynopsale/21582",
    "source": "channel"
  },
  {
    "id": "malaynopsale_21571",
    "name": "Borey ST · កម្ពស់3ជាន់",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 98000,
    "sqm": 180,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "98",
    "photo": "https://t.me/malaynopsale/21571",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34941",
    "name": "Renovated Flat · Phsar Thmei III",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 1800,
    "sqm": 198,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "1",
    "photo": "https://t.me/malaynoprental/34941",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34908",
    "name": "Flat សម្រាប់ជួល $300/month🍃",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 300,
    "sqm": 90,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "300",
    "photo": "https://t.me/malaynoprental/34908",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2996",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟱",
    "district": "BKK1",
    "type": "Sale",
    "price": 88000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "88",
    "photo": "https://t.me/NickREAKH/2996",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34886",
    "name": "Borey PH · Chak Angrae Kraom",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Rent",
    "price": 3500,
    "sqm": 550,
    "net": 0,
    "gross": 0,
    "beds": "5",
    "floor": "3",
    "photo": "https://t.me/malaynoprental/34886",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34874",
    "name": "Two Flat Houses · Phsar Thmei II",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 1200,
    "sqm": 90,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/malaynoprental/34874",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34853",
    "name": "Serviced Apartment · Tonle Bassac",
    "district": "Tonle Bassac",
    "type": "Rent",
    "price": 2500,
    "sqm": 130,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/34853",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34842",
    "name": "ការិយាល័យសម្រាប់ជួល $800/month🧑‍💼💼",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 800,
    "sqm": 108,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "800",
    "photo": "https://t.me/malaynoprental/34842",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34831",
    "name": "Aura Condominium · Boeng Reang",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 900,
    "sqm": 83,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "900",
    "photo": "https://t.me/malaynoprental/34831",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34798",
    "name": "Aura Condominium · Boeng Reang",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 950,
    "sqm": 85,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "950",
    "photo": "https://t.me/malaynoprental/34798",
    "source": "channel"
  },
  {
    "id": "malaynopsale_21504",
    "name": "Land on Street 201 · Takhmao",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 450000,
    "sqm": 63,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "450",
    "photo": "https://t.me/malaynopsale/21504",
    "source": "channel"
  },
  {
    "id": "malaynoprental_34775",
    "name": "Aura Condominium · Boeng Reang",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 1050,
    "sqm": 97,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/malaynoprental/34775",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2992",
    "name": "𝗚𝗢𝗟𝗗𝗘𝗡 𝗢𝗡𝗘 𝗥𝗘𝗦𝗜𝗗𝗘𝗡𝗖𝗘",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 88000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "88",
    "photo": "https://t.me/NickREAKH/2992",
    "source": "channel"
  },
  {
    "id": "malaynopsale_21446",
    "name": "Embassy Residences · Tonle Bassac",
    "district": "Tonle Bassac",
    "type": "Sale",
    "price": 110000,
    "sqm": 58.11,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "110",
    "photo": "https://t.me/malaynopsale/21446",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2981",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟴",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 3000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "1",
    "photo": "https://t.me/NickREAKH/2981",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2291",
    "name": "\udd25ផ្ទះអាជីវកម្មប្រភេទ​ A  សម្រាប់លក់",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Sale",
    "price": 360000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/penghuothproperty/2291",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2286",
    "name": "\udd25ផ្ទះអាជីវកម្មប្រភេទ​ D  មានគ្រឿងសង្ហារឹមស្រាប់ ​សម្រាប់លក់",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Sale",
    "price": 129000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "2",
    "photo": "https://t.me/penghuothproperty/2286",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2976",
    "name": "𝗝 𝗧𝗢𝗪𝗘𝗥 𝟮",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 230000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "230",
    "photo": "https://t.me/NickREAKH/2976",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2974",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟲",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 205000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "205",
    "photo": "https://t.me/NickREAKH/2974",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2969",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟭𝟬",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 78000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "78",
    "photo": "https://t.me/NickREAKH/2969",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2281",
    "name": "\udd25ផ្ទះអាជីវកម្មប្រភេទ​ D  មានគ្រឿងសង្ហារឹមស្រាប់ ​សម្រាប់លក់",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Sale",
    "price": 145000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/penghuothproperty/2281",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2953",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟱",
    "district": "BKK1",
    "type": "Sale",
    "price": 135000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "135",
    "photo": "https://t.me/NickREAKH/2953",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2951",
    "name": "Terra Villas",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 265000,
    "sqm": 157,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "5",
    "photo": "https://t.me/NickREAKH/2951",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2950",
    "name": "Starting from $8X,XXX",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 8,
    "sqm": 65,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "8",
    "photo": "https://t.me/NickREAKH/2950",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2943",
    "name": "𝗠 𝗥𝗘𝗦𝗜𝗗𝗘𝗡𝗖𝗘",
    "district": "BKK1",
    "type": "Rent",
    "price": 45000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "45",
    "photo": "https://t.me/NickREAKH/2943",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2939",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟴",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 130000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "130",
    "photo": "https://t.me/NickREAKH/2939",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2929",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟱",
    "district": "BKK1",
    "type": "Sale",
    "price": 88000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "88",
    "photo": "https://t.me/NickREAKH/2929",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2922",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟲",
    "district": "BKK1",
    "type": "Sale",
    "price": 250000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "250",
    "photo": "https://t.me/NickREAKH/2922",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2915",
    "name": "M Residence",
    "district": "BKK1",
    "type": "Sale",
    "price": 45000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "45",
    "photo": "https://t.me/NickREAKH/2915",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2900",
    "name": "Starting from $8X,XXX",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 8,
    "sqm": 65,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "8",
    "photo": "https://t.me/NickREAKH/2900",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20729",
    "name": "ដីសម្រាប់លក់ – $4,600/sqm",
    "district": "BKK1",
    "type": "Sale",
    "price": 4600,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "4",
    "photo": "https://t.me/malaynopsale/20729",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2892",
    "name": "Time Square 8",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 5000,
    "sqm": 85,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "8",
    "photo": "https://t.me/NickREAKH/2892",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32992",
    "name": "Renovated Duplex · Chey Chummeah",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 2500,
    "sqm": 200,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/32992",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32981",
    "name": "Embassy Central · BKK1",
    "district": "BKK1",
    "type": "Rent",
    "price": 1200,
    "sqm": 75,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "1",
    "photo": "https://t.me/malaynoprental/32981",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32970",
    "name": "Renovated Flat · Chrouy Changvar",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 2000,
    "sqm": 180,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/32970",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20717",
    "name": "Flat សម្រាប់លក់ $140,000",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 140000,
    "sqm": 150,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "140",
    "photo": "https://t.me/malaynopsale/20717",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32959",
    "name": "Serviced Apartment · Boeng Kak 2",
    "district": "Toul Kork",
    "type": "Rent",
    "price": 2200,
    "sqm": 127,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/32959",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2891",
    "name": "Tenanted Condos for Sale in Phnom Penh",
    "district": "Sen Sok",
    "type": "Sale",
    "price": 35000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "8",
    "photo": "https://t.me/NickREAKH/2891",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32948",
    "name": "R & F City (Building A) · Chak Angrae Leu",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 420,
    "sqm": 43.97,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "420",
    "photo": "https://t.me/malaynoprental/32948",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32937",
    "name": "Serviced Apartment · Boeng Kak 2",
    "district": "Toul Kork",
    "type": "Rent",
    "price": 850,
    "sqm": 49,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "850",
    "photo": "https://t.me/malaynoprental/32937",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20706",
    "name": "R & F City (Building A) · Chak Angrae Leu",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 76000,
    "sqm": 43.97,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "76",
    "photo": "https://t.me/malaynopsale/20706",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32926",
    "name": "Renovated Flat · Chrouy Changvar",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 2000,
    "sqm": 180,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/32926",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32915",
    "name": "Serviced Apartment · Boeng Kak 2",
    "district": "Toul Kork",
    "type": "Rent",
    "price": 1400,
    "sqm": 92,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "1",
    "photo": "https://t.me/malaynoprental/32915",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2879",
    "name": "𝗟 𝗧𝗢𝗪𝗘𝗥 𝗟𝗢𝗙𝗧",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 49500,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "",
    "photo": "https://t.me/NickREAKH/2879",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2190",
    "name": "\udcb0 តម្លៃជួល",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Rent",
    "price": 1500,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/penghuothproperty/2190",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32903",
    "name": "ផេនហោសសម្រាប់ជួល $6,500/month",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 6500,
    "sqm": 222,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "6",
    "photo": "https://t.me/malaynoprental/32903",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32892",
    "name": "One Park · Boeng Kak 1",
    "district": "Toul Kork",
    "type": "Rent",
    "price": 800,
    "sqm": 77.84,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "800",
    "photo": "https://t.me/malaynoprental/32892",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32881",
    "name": "Apartment · Chrouy Changvar",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 2200,
    "sqm": 200,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/32881",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32870",
    "name": "One Park · Boeng Kak 1",
    "district": "Toul Kork",
    "type": "Rent",
    "price": 600,
    "sqm": 52.75,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "600",
    "photo": "https://t.me/malaynoprental/32870",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20661",
    "name": "One Park · Boeng Kak 1",
    "district": "Toul Kork",
    "type": "Sale",
    "price": 275000,
    "sqm": 77.84,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "275",
    "photo": "https://t.me/malaynopsale/20661",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20650",
    "name": "One Park · Boeng Kak 1",
    "district": "Toul Kork",
    "type": "Sale",
    "price": 195000,
    "sqm": 52.75,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "195",
    "photo": "https://t.me/malaynopsale/20650",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32812",
    "name": "Penthouse · BKK2",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 6500,
    "sqm": 222,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "6",
    "photo": "https://t.me/malaynoprental/32812",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32709",
    "name": "ផេនហោសសម្រាប់ជួល $3,000/month",
    "district": "BKK1",
    "type": "Rent",
    "price": 3000,
    "sqm": 225,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "3",
    "photo": "https://t.me/malaynoprental/32709",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32697",
    "name": "East One · Boeng Reang",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 380,
    "sqm": 38,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "380",
    "photo": "https://t.me/malaynoprental/32697",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32686",
    "name": "GIA Tower · Tonle Bassac",
    "district": "Tonle Bassac",
    "type": "Rent",
    "price": 3000,
    "sqm": 115.44,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "3",
    "photo": "https://t.me/malaynoprental/32686",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32675",
    "name": "Renovated Flat · BKK1",
    "district": "BKK1",
    "type": "Rent",
    "price": 600,
    "sqm": 50,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "600",
    "photo": "https://t.me/malaynoprental/32675",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32664",
    "name": "Penthouse · BKK1",
    "district": "BKK1",
    "type": "Rent",
    "price": 6000,
    "sqm": 500,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "6",
    "photo": "https://t.me/malaynoprental/32664",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32652",
    "name": "The Peak (Tower 2) · Tonle Bassac",
    "district": "Tonle Bassac",
    "type": "Rent",
    "price": 1300,
    "sqm": 89.5,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "1",
    "photo": "https://t.me/malaynoprental/32652",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20580",
    "name": "Flat សម្រាប់លក់ $75,000",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 75000,
    "sqm": 62.5,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "75",
    "photo": "https://t.me/malaynopsale/20580",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32641",
    "name": "Serviced Apartment · BKK1",
    "district": "BKK1",
    "type": "Rent",
    "price": 2800,
    "sqm": 160,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "2",
    "photo": "https://t.me/malaynoprental/32641",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20558",
    "name": "Time Square 5 · BKK1",
    "district": "BKK1",
    "type": "Sale",
    "price": 125000,
    "sqm": 60,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "125",
    "photo": "https://t.me/malaynopsale/20558",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20547",
    "name": "East One · Boeng Reang",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 90000,
    "sqm": 84.5,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "90",
    "photo": "https://t.me/malaynopsale/20547",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20535",
    "name": "Cluster House សម្រាប់លក់ $268,000",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 268000,
    "sqm": 300,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "268",
    "photo": "https://t.me/malaynopsale/20535",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20502",
    "name": "Embassy Residences · Tonle Bassac",
    "district": "Tonle Bassac",
    "type": "Sale",
    "price": 135000,
    "sqm": 60.1,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "135",
    "photo": "https://t.me/malaynopsale/20502",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32574",
    "name": "Serviced Apartment · Boeng Kak 1",
    "district": "Toul Kork",
    "type": "Rent",
    "price": 300,
    "sqm": 50,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/malaynoprental/32574",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32562",
    "name": "J Tower 1 (Type A7) · Tonle Bassac",
    "district": "Tonle Bassac",
    "type": "Rent",
    "price": 600,
    "sqm": 45,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/malaynoprental/32562",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20490",
    "name": "La Vista One · Chrouy Changvar",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 220000,
    "sqm": 85.17,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "220",
    "photo": "https://t.me/malaynopsale/20490",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20479",
    "name": "The Bridge",
    "district": "Tonle Bassac",
    "type": "Sale",
    "price": 158000,
    "sqm": 91,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "158",
    "photo": "https://t.me/malaynopsale/20479",
    "source": "channel"
  },
  {
    "id": "malaynopsale_20468",
    "name": "De Castle Royal",
    "district": "BKK1",
    "type": "Sale",
    "price": 290000,
    "sqm": 165.89,
    "net": 0,
    "gross": 0,
    "beds": "3",
    "floor": "290",
    "photo": "https://t.me/malaynopsale/20468",
    "source": "channel"
  },
  {
    "id": "malaynoprental_32551",
    "name": "East One · Boeng Reang",
    "district": "Phnom Penh",
    "type": "Rent",
    "price": 750,
    "sqm": 84.5,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "17",
    "photo": "https://t.me/malaynoprental/32551",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2134",
    "name": "តម្លៃលក់",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Rent",
    "price": 145000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "145",
    "photo": "https://t.me/penghuothproperty/2134",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2866",
    "name": "𝗥𝗘𝗦𝗜𝗗𝗘𝗡𝗖𝗘 𝗟",
    "district": "Chamkarmon",
    "type": "Sale",
    "price": 35000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "35",
    "photo": "https://t.me/NickREAKH/2866",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2101",
    "name": "តម្លៃលក់",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Sale",
    "price": 125000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "125",
    "photo": "https://t.me/penghuothproperty/2101",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2857",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟲",
    "district": "BKK1",
    "type": "Sale",
    "price": 395000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "395",
    "photo": "https://t.me/NickREAKH/2857",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2850",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟲",
    "district": "BKK1",
    "type": "Sale",
    "price": 390000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "390",
    "photo": "https://t.me/NickREAKH/2850",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2840",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟲",
    "district": "BKK1",
    "type": "Sale",
    "price": 98000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "98",
    "photo": "https://t.me/NickREAKH/2840",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2086",
    "name": "តម្លៃជួល",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Rent",
    "price": 2500,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/penghuothproperty/2086",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2082",
    "name": "ផ្ទះអាជីវកម្មប្រភេទ​ D  មានគ្រឿងសង្ហារឹមស្រាប់ ​សម្រាប់លក់ឬ ជួល",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Rent",
    "price": 140000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "140",
    "photo": "https://t.me/penghuothproperty/2082",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2834",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟲",
    "district": "BKK1",
    "type": "Sale",
    "price": 98000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "98",
    "photo": "https://t.me/NickREAKH/2834",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2070",
    "name": "តម្លៃលក់",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Sale",
    "price": 145000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "145",
    "photo": "https://t.me/penghuothproperty/2070",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2044",
    "name": "តម្លៃជួល",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Rent",
    "price": 1350,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "1",
    "photo": "https://t.me/penghuothproperty/2044",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2823",
    "name": "𝗩𝗨𝗘 𝗔𝗦𝗧𝗢𝗡",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 80000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "2",
    "floor": "80",
    "photo": "https://t.me/NickREAKH/2823",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2822",
    "name": "𝗠𝗢𝗥𝗚𝗔𝗡 𝗘𝗡𝗠𝗔𝗜𝗦𝗢𝗡",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 55000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "",
    "floor": "55",
    "photo": "https://t.me/NickREAKH/2822",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2816",
    "name": "𝗢𝗥𝗞𝗜𝗗𝗘",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 75000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "75",
    "photo": "https://t.me/NickREAKH/2816",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2031",
    "name": "ផ្ទះអាជីវកម្មប្រភេទ C សម្រាប់លក់",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Sale",
    "price": 180000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "180",
    "photo": "https://t.me/penghuothproperty/2031",
    "source": "channel"
  },
  {
    "id": "penghuothproperty_2027",
    "name": "ផ្ទះល្វែងកូនកាត់ ​ សម្រាប់លក់",
    "district": "Peng Huoth (Chbar Ampov)",
    "type": "Sale",
    "price": 188000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "188",
    "photo": "https://t.me/penghuothproperty/2027",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2808",
    "name": "𝗧𝗜𝗠𝗘 𝗦𝗤𝗨𝗔𝗥𝗘 𝟲",
    "district": "BKK1",
    "type": "Sale",
    "price": 390000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "390",
    "photo": "https://t.me/NickREAKH/2808",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2775",
    "name": "Time Square 7",
    "district": "Toul Kork",
    "type": "Sale",
    "price": 88000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "88",
    "photo": "https://t.me/NickREAKH/2775",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2773",
    "name": "TS9 Special Promotion",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 4000,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "1",
    "floor": "9",
    "photo": "https://t.me/NickREAKH/2773",
    "source": "channel"
  },
  {
    "id": "NickREAKH_2769",
    "name": "THE SQUARE 7",
    "district": "Phnom Penh",
    "type": "Sale",
    "price": 194250,
    "sqm": 0,
    "net": 0,
    "gross": 0,
    "beds": "4",
    "floor": "7",
    "photo": "https://t.me/NickREAKH/2769",
    "source": "channel"
  }
];
