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
  "time-square-christmas-promo.jpg": "AgACAgUAAxkDAAIDwWsWbb1waKFMc748LxW3f4HpvpRPAAJSFGsbG6S4VBb2P8R0S36MAQADAgADeQADPQQ",
  "time-square-7/price-lists/2026-12-03_TS7_1BR_Duplex_Special_Offer.jpg": "AgACAgUAAxkDAAID0msWfOTf_aN9SgXuwG9Imbz1INyBAAKPFGsbG6S4VO37Dt2U_X0MAQADAgADeQADPQQ",
  "time-square-7/price-lists/2026-10-21_TS7_Duplex_Developer_PriceList.jpg": "AgACAgUAAxkDAAIDo2sWbY3MF0K3MAHhAaSldhnLpJRwAAI1FGsbG6S4VKh1FzuXNvboAQADAgADeQADPQQ",
  "time-square-7/price-lists/2026-10-21_TS7_Duplex_Payment_Plan.jpg": "AgACAgUAAxkDAAID1GsWfOc0bWU3ns66rAcaLwNt0ti-AAKQFGsbG6S4VFTq726Z89hyAQADAgADeQADPQQ",
  "time-square-8/price-lists/2026-12-03_TS8_Special_Unit_Offer.jpg": "AgACAgUAAxkDAAID1WsWfOlTi3MPLjn4M0xZ5Ho_Wx6CAAKRFGsbG6S4VC61o05KJSfPAQADAgADeQADPQQ",
  "time-square-8/price-lists/2026-11-20_TS8_Standard_Duplex_PriceList.jpg": "AgACAgUAAxkDAAID1msWfOtHS98YUZlYz-V5PghyHkoVAAKSFGsbG6S4VA3sNyGxrR1-AQADAgADeQADPQQ",
  "time-square-8/price-lists/2026-11-20_TS8_Premium_Duplex_1Bed_PriceList.jpg": "AgACAgUAAxkDAAID12sWfOx5mW_f5KKDkD84STEOzWKBAAKTFGsbG6S4VB5tWGRaVn_MAQADAgADeQADPQQ",
  "time-square-11/price-lists/Master_Price_List_7F_39F.jpg": "AgACAgUAAxkDAAID3msWfPalAyyZqaPM4J4dd3zQ2NrwAAKbFGsbG6S4VIaFCOeVO4-wAQADAgADeQADPQQ",
  "time-square-11/price-lists/Special_Layout_Price_List.jpg": "AgACAgUAAxkDAAID32sWfPeJ2pv1LvTTX0tVKSf5rTqPAAKdFGsbG6S4VD9Hj_T5bUGZAQADAgADeQADPQQ",
  "mekong-view-2/price-lists/Sales_Table_All_Towers.jpg": "AgACAgUAAxkDAAIDv2sWbbtG_3a9Jl3_aj4-SH7qWfYhAAJRFGsbG6S4VJYaFohu75ToAQADAgADeQADPQQ",
  "mekong-view-6/price-lists/Sales_Table_All_Towers.jpg": "AgACAgUAAxkDAAIDv2sWbbtG_3a9Jl3_aj4-SH7qWfYhAAJRFGsbG6S4VJYaFohu75ToAQADAgADeQADPQQ",
  "time-square-11/price-lists/2026-12-08_TS11_Christmas_Type_A3_A5.jpg": "AgACAgUAAxkDAAIESWsXwq_94HfmCgWd11ETndcs6qeaAAKnFWsbG6TAVL2uU-8zVQRcAQADAgADeQADPQQ",
  "time-square-11/price-lists/2026-12-08_TS11_Last_Units_Type_ABC.jpg": "AgACAgUAAxkDAAIESmsXwrK94DGawn_bX7i-Udwn6yBJAAKoFWsbG6TAVBq87H0ojOCXAQADAgADeQADPQQ",
  "time-square-11/price-lists/2026-12-08_TS11_Last_Units_Type_S.jpg": "AgACAgUAAxkDAAIES2sXwrQd73TKX7gVvguAMZwhidcvAAKpFWsbG6TAVIP4wWS44mbsAQADAgADdwADPQQ",
  "time-square-9/price-lists/2026-12-08_TS9_Gatsby_5F_24F_PriceList.jpg": "AgACAgUAAxkDAAIETGsXxGOW_qXIKRdGkFjdbHa8_BIMAAK6FWsbG6TAVGCa_p8ZUDXRAQADAgADdwADPQQ",
  "time-square-9/price-lists/2026-12-08_TS9_Gatsby_25F_39F_PriceList.jpg": "AgACAgUAAxkDAAIETWsXxGVbnAzELxC8JTM_XywTt3pFAAK7FWsbG6TAVK-XrPvGwEMZAQADAgADdwADPQQ",
  "time-square-9/price-lists/2026-12-08_TS9_Type_M_PriceList.jpg": "AgACAgUAAxkDAAIETmsXxGZsz-j1EfE64oTyEK92YaMIAAK8FWsbG6TAVFrGLXlxbeYwAQADAgADeQADPQQ",
  "time-square-9/price-lists/2026-12-08_TS9_1Bed_Type_X_PriceList.jpg": "AgACAgUAAxkDAAIET2sXxGixYF8JlOT8v1OTIELVOxPTAAK9FWsbG6TAVK-s8WJj3PK-AQADAgADeQADPQQ",
  "time-square-9/price-lists/2026-12-08_TS9_Type_M_Flyer_Christmas.jpg": "AgACAgUAAxkDAAIEUGsXxGnUvHFMOZbpahEsjX0vN2O6AAK-FWsbG6TAVD8I_iMaGosXAQADAgADeQADPQQ",
  "time-square-9/price-lists/2026-12-08_TS9_Type_X_Flyer_Christmas.jpg": "AgACAgUAAxkDAAIEUWsXxGsz2FCcX3_uDr6zIaaV6Z5xAAK_FWsbG6TAVCEjva-C7kxnAQADAgADeQADPQQ"
};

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

// ── Shared with @Nick_Cambodia_Bot (copied at build time; edit the originals, then rebuild) ──
const NB_PROMO = (function () {
  var module = { exports: {} };
// Promotions with an end date (Nick, 7 Dec 2026).
// One source for @Nick_Cambodia_Bot, @Nick_REAKH_Bot (copied into the Apps Script at build time) and the tests.
// Prices in the project files and in the Google Sheet are the normal prices WITHOUT the Christmas extra.
// While a promotion runs, the bots take the extra off on top; after its last day (Phnom Penh time) it stops by itself.
//
// Christmas Special Promotion (flyer, Nick 7 Dec 2026), valid until 31 Dec 2026:
//   TS7, TS8, TS9, TS10 and TS11: Buy 3 units extra 3% off, Buy 5 units extra 5% off.
//   TS9 Type X on 20F and above: extra $1,000 off.
//   Excludes TS11 S Type.
//   TS11 Type A3 and A5, 7F to 39F (developer flyer, Nick 8 Dec 2026), 9 Dec to 31 Dec 2026: 10% + $3,000 off,
//   with a TV, 3 air conditioners and a fridge. 10A3, 9A5 and 13A5 have lower flyer prices ($83,000, $82,000, $83,500);
//   their extra is the gap from the normal 10% price. After 31 Dec the normal 10% price comes back by itself.
// TS9 New Layout promotion (flyer), no end date: Type X1, X2, X3, X5. 20F to 38F: 15% + $3,000 bonus + free TV,
// AC and refrigerator (TV, AC and Refrigerator per the 8 Dec 2026 flyer, Nick). 5F to 19F: 15% only.

var PROMO_CHRISTMAS_LAST_DAY = '2026-12-31';
var PROMO_TS_SLUGS = ['ts7', 'ts8', 'ts9', 'ts10', 'ts11'];

// The first moment after the last day, Phnom Penh time (UTC+7, no daylight saving).
function promoEndMs(lastDay) {
  var p = String(lastDay).split('-');
  return Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + 1, 0, 0, 0) - 7 * 3600 * 1000;
}

function promoChristmasActive(nowMs) {
  var now = nowMs === undefined || nowMs === null ? Date.now() : Number(nowMs);
  return now < promoEndMs(PROMO_CHRISTMAS_LAST_DAY);
}

function promoValidUntil(isJP) {
  return isJP ? '2026年12月31日' : '31 Dec 2026';
}

function promoUnitCol(unit) {
  if (!unit) return '';
  var c = String(unit.column || unit.displayColumn || '').toUpperCase();
  if (c) return c;
  return String(unit.unitCode || '').replace(/^\d+[A-Z]?(?=[A-Z])/i, '').replace(/[0-9]/g, '').toUpperCase() || String(unit.unitCode || '').replace(/[0-9]/g, '').toUpperCase();
}

function promoUnitFloor(unit) {
  return parseInt(unit && (unit.floor || unit.floorLabel), 10) || 0;
}

function promoIsTs9TypeX(slug, unit) {
  return String(slug || '').toLowerCase() === 'ts9' && /^X/.test(promoUnitCol(unit));
}

function promoIsTs11TypeA35(slug, unit) {
  var fl = promoUnitFloor(unit);
  return String(slug || '').toLowerCase() === 'ts11' && /^A[35]$/.test(promoUnitCol(unit)) && fl >= 7 && fl <= 39;
}

// Flyer price units: normal 10% price minus flyer price (10A3 87,714 to 83,000; 9A5 87,467 to 82,000; 13A5 88,556 to 83,500)
var PROMO_TS11_A_FLYER_EXTRA = { '10A3': 4714, '9A5': 5467, '13A5': 5056 };

function promoIsTs11SType(slug, unit) {
  return String(slug || '').toLowerCase() === 'ts11' && /^S[0-9]*$/.test(promoUnitCol(unit));
}

// The Christmas $1,000 for one unit (0 when it does not apply or the promotion has ended).
function promoChristmasExtra(slug, unit, nowMs) {
  if (!promoChristmasActive(nowMs)) return 0;
  if (unit && unit.specialUnitOffer) return 0;
  if (promoIsTs11TypeA35(slug, unit)) return PROMO_TS11_A_FLYER_EXTRA[String(unit.unitCode || '').toUpperCase()] || 3000;
  return promoIsTs9TypeX(slug, unit) && promoUnitFloor(unit) >= 20 ? 1000 : 0;
}

// The free appliances: TS9 New Layout promotion (no end date) and TS11 Type A3/A5 (until 31 Dec 2026).
function promoFreeItems(slug, unit, isJP, nowMs) {
  if (promoIsTs11TypeA35(slug, unit)) {
    if (!promoChristmasActive(nowMs)) return '';
    return isJP ? 'テレビ・エアコン3台・冷蔵庫' : 'TV, 3 Air Conditioners & Fridge';
  }
  var fl = promoUnitFloor(unit);
  if (!promoIsTs9TypeX(slug, unit) || fl < 20 || fl > 38) return '';
  return isJP ? 'テレビ・エアコン・冷蔵庫' : 'TV, AC & Refrigerator';
}

// What the flyer calls the fixed amount off: Bonus for TS9 Type X, Rebate everywhere else.
function promoRebateLabel(slug, unit, isJP) {
  if (isJP) return promoIsTs9TypeX(slug, unit) ? 'ボーナス' : 'キャッシュバック';
  return promoIsTs9TypeX(slug, unit) ? 'Bonus' : 'Rebate';
}

// The Christmas line on a unit card ('' when it does not apply or has ended).
function promoChristmasUnitNote(slug, unit, isJP, nowMs) {
  var key = String(slug || '').toLowerCase();
  if (!promoChristmasActive(nowMs)) return '';
  if (PROMO_TS_SLUGS.indexOf(key) < 0) return '';
  if (promoIsTs11SType(key, unit)) return '';
  if (promoIsTs11TypeA35(key, unit) && promoChristmasExtra(key, unit, nowMs) > 0) {
    return isJP
      ? 'TS11 Type A3・A5 クリスマス価格（上記価格に反映済み）、テレビ・エアコン3台・冷蔵庫付き。3戸購入でさらに3%OFF・5戸購入でさらに5%OFF。' + promoValidUntil(true) + 'まで。'
      : 'TS11 Type A3 and A5 Christmas price, included in the price above, with TV, 3 air conditioners and fridge. Buy 3 extra 3% off · Buy 5 extra 5% off. Valid until ' + promoValidUntil(false) + '.';
  }
  if (promoChristmasExtra(key, unit, nowMs) > 0) {
    return isJP
      ? 'TS9 Type X（20階以上）さらに$1,000OFF、上記価格に反映済み。' + promoValidUntil(true) + 'まで。'
      : 'Extra $1,000 Off (TS9 Type X 20F+), included in the price above. Valid until ' + promoValidUntil(false) + '.';
  }
  return isJP
    ? '3戸購入でさらに3%OFF・5戸購入でさらに5%OFF。' + promoValidUntil(true) + 'まで。'
    : 'Buy 3 extra 3% off · Buy 5 extra 5% off. Valid until ' + promoValidUntil(false) + '.';
}

// The Christmas part of a project card ('' when the project has none or it has ended).
function promoChristmasProjectNote(slug, isJP, nowMs) {
  var key = String(slug || '').toLowerCase();
  if (!promoChristmasActive(nowMs)) return '';
  if (PROMO_TS_SLUGS.indexOf(key) < 0) return '';
  var until = promoValidUntil(isJP);
  if (key === 'ts9') {
    return isJP
      ? 'クリスマス特典（' + until + 'まで）：Type X（20階以上）さらに$1,000OFF・3戸購入でさらに3%OFF・5戸購入でさらに5%OFF'
      : 'Christmas until ' + until + ': Type X (20F+) extra $1,000 off · Buy 3 units extra 3% off · Buy 5 units extra 5% off';
  }
  if (key === 'ts11') {
    return isJP
      ? 'クリスマス特典（' + until + 'まで、Sタイプは対象外）：Type A3・A5 10%OFF＋$3,000、テレビ・エアコン3台・冷蔵庫付き・3戸購入でさらに3%OFF・5戸購入でさらに5%OFF'
      : 'Christmas until ' + until + ' (not for S Type): Type A3 and A5 10% + $3,000 off with TV, 3 air conditioners and fridge · Buy 3 units extra 3% off · Buy 5 units extra 5% off';
  }
  return isJP
    ? 'クリスマス特典（' + until + 'まで）：3戸購入でさらに3%OFF・5戸購入でさらに5%OFF'
    : 'Christmas until ' + until + ': Buy 3 units extra 3% off · Buy 5 units extra 5% off';
}

// A copy of the unit with today's promotions applied: the price drops by the Christmas extra while it runs.
// unit.netPrice must be the normal price (without the Christmas extra).
function promoApplyUnit(slug, unit, nowMs) {
  var out = {};
  for (var k in unit) if (Object.prototype.hasOwnProperty.call(unit, k)) out[k] = unit[k];
  var extra = promoChristmasExtra(slug, unit, nowMs);
  out.christmasExtra = extra;
  if (extra > 0 && Number(out.netPrice) > 0) out.netPrice = Math.round(Number(out.netPrice)) - extra;
  return out;
}

// "15% Off + $3,000 Bonus + $1,000 Christmas" (EN) or "15%OFF ＋ ボーナス$3,000 ＋ クリスマス$1,000" (JP).
function promoDiscountParts(slug, unit, discPct, rebate, christmasExtra, isJP) {
  var fmt = function (n) { return '$' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var parts = [];
  var pct = Number(Number(discPct || 0).toFixed(2));
  if (pct > 0) parts.push(isJP ? pct + '%OFF' : pct + '% Off');
  if (Number(rebate) > 0) parts.push(isJP ? promoRebateLabel(slug, unit, true) + fmt(rebate) : fmt(rebate) + ' ' + promoRebateLabel(slug, unit, false));
  if (Number(christmasExtra) > 0) parts.push(isJP ? 'クリスマス' + fmt(christmasExtra) : fmt(christmasExtra) + ' Christmas');
  return parts.join(isJP ? ' ＋ ' : ' + ');
}

var PROMO_FUNCS = ['promoEndMs', 'promoChristmasActive', 'promoValidUntil', 'promoUnitCol', 'promoUnitFloor', 'promoIsTs9TypeX', 'promoIsTs11TypeA35', 'promoIsTs11SType', 'promoChristmasExtra', 'promoFreeItems', 'promoRebateLabel', 'promoChristmasUnitNote', 'promoChristmasProjectNote', 'promoApplyUnit', 'promoDiscountParts'];

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    PROMO_CHRISTMAS_LAST_DAY: PROMO_CHRISTMAS_LAST_DAY,
    PROMO_TS_SLUGS: PROMO_TS_SLUGS,
    PROMO_FUNCS: PROMO_FUNCS,
    promoEndMs: promoEndMs,
    promoChristmasActive: promoChristmasActive,
    promoValidUntil: promoValidUntil,
    promoUnitCol: promoUnitCol,
    promoUnitFloor: promoUnitFloor,
    promoIsTs9TypeX: promoIsTs9TypeX,
    promoIsTs11SType: promoIsTs11SType,
    promoIsTs11TypeA35: promoIsTs11TypeA35,
    PROMO_TS11_A_FLYER_EXTRA: PROMO_TS11_A_FLYER_EXTRA,
    promoChristmasExtra: promoChristmasExtra,
    promoFreeItems: promoFreeItems,
    promoRebateLabel: promoRebateLabel,
    promoChristmasUnitNote: promoChristmasUnitNote,
    promoChristmasProjectNote: promoChristmasProjectNote,
    promoApplyUnit: promoApplyUnit,
    promoDiscountParts: promoDiscountParts,
  };
}

  return module.exports;
})();

const NB_CORE_LIB = (function () {
  var module = { exports: {} };
// The developer project data and pricing rules shared by @Nick_Cambodia_Bot (engines/projects.js) and
// @Nick_REAKH_Bot (copied into the Apps Script at build time by build-cloud-script.cjs). No Node modules here:
// the caller gives loadProject (the project file), existingAsset (a picture, or null), PR (templates/promotions.js)
// and nowMs (the clock). Same data in, same screens out, on both bots (Nick, 7 Dec 2026).
const SLUG_TO_ID = {
  ts7: 'time-square-7',
  ts8: 'time-square-8',
  ts9: 'time-square-9',
  ts10: 'time-square-10',
  ts11: 'time-square-11',
  mvt2: 'mekong-view-2',
  mvt6: 'mekong-view-6',
};

const HERO_FILES = {
  ts7: ['time-square-7/hero/TS7_Main.jpg'],
  ts8: ['time-square-8/price-lists/2026-11-20_TS8_Special_Discount_Flyer.jpg'],
  ts9: ['time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg'],
  ts10: ['time-square-10/layouts/Crystal_Floorplan.webp'],
  ts11: ['time-square-11/layouts/Floor_Plate_New_Layout_S1_S5.jpg'],
  mvt2: ['mekong-view-2/layouts/MVT2_Sales_Table.jpg'],
  mvt6: ['mekong-view-6/layouts/MVT6_Sales_Table.jpg'],
};

const PRICE_LIST_FILES = {
  ts7: [
    'time-square-7/price-lists/2026-12-03_TS7_1BR_Duplex_Special_Offer.jpg',
    'time-square-7/price-lists/2026-10-21_TS7_Duplex_Developer_PriceList.jpg',
    'time-square-7/price-lists/2026-10-21_TS7_Duplex_Payment_Plan.jpg',
    'time-square-christmas-promo.jpg',
  ],
  ts8: [
    'time-square-8/price-lists/2026-12-03_TS8_Special_Unit_Offer.jpg',
    'time-square-8/price-lists/2026-11-20_TS8_Standard_Duplex_PriceList.jpg',
    'time-square-8/price-lists/2026-11-20_TS8_Premium_Duplex_1Bed_PriceList.jpg',
    'time-square-8/price-lists/2026-11-20_TS8_Special_Discount_Flyer.jpg',
    'time-square-christmas-promo.jpg',
  ],
  ts9: [
    'time-square-9/price-lists/2026-12-08_TS9_Gatsby_5F_24F_PriceList.jpg',
    'time-square-9/price-lists/2026-12-08_TS9_Gatsby_25F_39F_PriceList.jpg',
    'time-square-9/price-lists/2026-12-08_TS9_Type_M_PriceList.jpg',
    'time-square-9/price-lists/2026-12-08_TS9_1Bed_Type_X_PriceList.jpg',
    'time-square-9/price-lists/2026-12-08_TS9_Type_M_Flyer_Christmas.jpg',
    'time-square-9/price-lists/2026-12-08_TS9_Type_X_Flyer_Christmas.jpg',
    'time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg',
    'time-square-9/price-lists/2026-11-20_TS9_Type_X_Flyer_Promo.jpg',
    'time-square-christmas-promo.jpg',
  ],
  ts10: [
    'time-square-10/layouts/Crystal_Floorplan.webp',
    'time-square-christmas-promo.jpg',
  ],
  ts11: [
    'time-square-11/price-lists/2026-12-08_TS11_Christmas_Type_A3_A5.jpg',
    'time-square-11/price-lists/2026-12-08_TS11_Last_Units_Type_ABC.jpg',
    'time-square-11/price-lists/2026-12-08_TS11_Last_Units_Type_S.jpg',
    'time-square-11/price-lists/Master_Price_List_7F_39F.jpg',
    'time-square-11/price-lists/Special_Layout_Price_List.jpg',
    'time-square-christmas-promo.jpg',
  ],
  mvt2: ['mekong-view-2/price-lists/Sales_Table_All_Towers.jpg'],
  mvt6: ['mekong-view-6/price-lists/Sales_Table_All_Towers.jpg'],
};

const DEFAULT_SCHEDULES = {
  // used only when a project file has no plan; the settled plans (Nick, 7 Dec 2026)
  ts7: { bookingDeposit: 1000, downPaymentPercent: 10, monthlyPercent: 1, durationMonths: 35 },
  ts8: { bookingDeposit: 1000, downPaymentPercent: 10, monthlyPercent: 1, durationMonths: 35 },
  ts9: { bookingDeposit: 1000, downPaymentPercent: 10, monthlyPercent: 1, durationMonths: 45 },
  ts10: { bookingDeposit: 1000, downPaymentPercent: 10, monthlyPercent: 1, durationMonths: 45 },
  ts11: { bookingDeposit: 1000, downPaymentPercent: 10, monthlyPercent: 1, durationMonths: 35 },
  mvt2: { bookingDeposit: 1000, downPaymentPercent: 10, monthlyPercent: 1, durationMonths: 24 },
  mvt6: { bookingDeposit: 1000, downPaymentPercent: 10, monthlyPercent: 1, durationMonths: 24 },
};

function escHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function createProjectCore(deps) {
  const loadProject = deps.loadProject;
  const existingAsset = deps.existingAsset;
  const PR = deps.PR;
  const nowMs = deps.nowMs;

  // Units with the normal prices from the project file (no Christmas extra)
  function listBaseUnits(slug) {
    const proj = loadProject(slug);
    if (!proj) return [];
    const out = [];
    for (const t of proj.unitTypes || []) {
      for (const u of t.availableUnits || []) {
        const netPrice = Math.round(Number(u.netPrice || u.price || u.listPrice || 0));
        const listPrice = Math.round(Number(u.listPrice || netPrice || 0));
        const grossAreaSqm = Number(u.grossAreaSqm || t.grossAreaSqm || 0);
        const netAreaSqm = Number(u.netAreaSqm || t.netAreaSqm || 0);
        const beds = Number(u.bedrooms || t.bedrooms || 1) || 1;
        out.push({
          slug: String(slug).toLowerCase(),
          projectId: proj.projectId,
          tabName: proj.name,
          unitCode: String(u.unitCode || '').trim(),
          column: String(u.column || '').toUpperCase() || String(u.unitCode || '').replace(/[0-9]/g, '').toUpperCase(),
          floor: String(u.floor || ''),
          floorLabel: u.floorLabel || '',
          unitType: u.unitType || t.typeName || '',
          orientation: u.orientation || '',
          beds,
          bedrooms: beds,
          grossAreaSqm,
          netAreaSqm,
          gross: grossAreaSqm,
          net: netAreaSqm,
          listPrice,
          netPrice,
          discount: u.discountPercent !== undefined ? Number(u.discountPercent) : Number((proj.activePromotion && proj.activePromotion.discountPercent) || 0),
          rebate: u.cashRebateUsd !== undefined ? Number(u.cashRebateUsd) : Number((proj.activePromotion && proj.activePromotion.cashRebateUsd) || 0),
          status: String(u.status || 'Available'),
          specialUnitOffer: Boolean(u.specialUnitOffer),
          planNote: u.planNote || '',
        });
      }
    }
    return out;
  }

  // Units as clients see them today: running promotions taken off the price
  function listAllUnits(slug) {
    const key = String(slug || '').toLowerCase();
    return listBaseUnits(key).map((u) => PR.promoApplyUnit(key, u, nowMs()));
  }
  function applyPromos(slug, unit) {
    return PR.promoApplyUnit(String(slug || '').toLowerCase(), unit, nowMs());
  }

  function calculateSchedule(slug, unit, proj) {
    const key = String(slug || '').toLowerCase();
    const def = DEFAULT_SCHEDULES[key] || DEFAULT_SCHEDULES.ts7;
    const plan = (proj && proj.activePromotion && proj.activePromotion.standardPaymentPlan) || {};
    const schedule = {
      bookingDeposit: Number(plan.bookingDepositUsd || def.bookingDeposit),
      downPaymentPercent: Number(plan.downPaymentPercent || def.downPaymentPercent),
      monthlyPercent: Number(plan.constructionInstallmentPercentPerMonth || def.monthlyPercent),
      durationMonths: Number(plan.constructionDurationMonths || def.durationMonths),
    };
    const netPrice = Math.round(Number((unit && (unit.netPrice || unit.price || unit.listPrice)) || 0));
    const listPrice = Math.round(Number((unit && unit.listPrice) || netPrice || 0));
    const discountAmount = Math.max(0, listPrice - netPrice);
    const discountPercent = unit && unit.discount ? Number(unit.discount) : (listPrice > 0 && discountAmount > 0 ? Number(((discountAmount / listPrice) * 100).toFixed(2)) : 0);
    return {
      listPrice,
      netPrice,
      discountAmount,
      discountPercent,
      cashRebateUsd: Number((unit && unit.rebate) || 0),
      christmasExtra: Number((unit && unit.christmasExtra) || 0),
      rebateLabel: PR.promoRebateLabel(key, unit, false),
      rebateLabelJP: PR.promoRebateLabel(key, unit, true),
      promoValidUntil: Number((unit && unit.christmasExtra) || 0) > 0 ? PR.promoValidUntil(false) : '',
      promoValidUntilJP: Number((unit && unit.christmasExtra) || 0) > 0 ? PR.promoValidUntil(true) : '',
      grossAreaSqm: Number((unit && (unit.grossAreaSqm || unit.gross)) || 0),
      downPaymentPercent: schedule.downPaymentPercent,
      schedule,
    };
  }

  function findUnit(slug, unitCode, hubMatch) {
    const key = String(slug || '').toLowerCase();
    const target = String(unitCode || '').trim().toUpperCase();
    const proj = loadProject(key);
    const jsonUnit = listBaseUnits(key).find((u) => u.unitCode.toUpperCase() === target) || null;
    if (!jsonUnit && !hubMatch) return null;

    const merged = Object.assign({}, jsonUnit || {
      slug: key,
      projectId: SLUG_TO_ID[key] || key,
      tabName: (proj && proj.name) || key.toUpperCase(),
      unitCode: target,
    });

    if (hubMatch) {
      if (hubMatch.floor) merged.floor = String(hubMatch.floor);
      if (hubMatch.beds) { merged.beds = Number(hubMatch.beds) || hubMatch.beds; merged.bedrooms = merged.beds; }
      if (Number(hubMatch.gross) > 0) { merged.gross = Number(hubMatch.gross); merged.grossAreaSqm = merged.gross; }
      if (Number(hubMatch.net) > 0) { merged.net = Number(hubMatch.net); merged.netAreaSqm = merged.net; }
      if (!merged.specialUnitOffer) {
        if (Number(hubMatch.listPrice) > 0) merged.listPrice = Math.round(Number(hubMatch.listPrice));
        // a unit that was already priced today carries christmasExtra: add it back so the extra comes off only once
        if (Number(hubMatch.netPrice) > 0) merged.netPrice = Math.round(Number(hubMatch.netPrice)) + Number(hubMatch.christmasExtra || 0);
        // the Sheet keeps the discount as a fraction (0.15); the cards and quotations use a percentage (15)
        if (hubMatch.discount !== undefined) {
          const d = Number(hubMatch.discount) || 0;
          merged.discount = d > 0 && d <= 1 ? Math.round(d * 10000) / 100 : d;
        }
        if (hubMatch.rebate !== undefined) merged.rebate = Number(hubMatch.rebate);
      }
      if (hubMatch.status) merged.status = String(hubMatch.status);
    }

    // the Sheet and the project file both hold the normal price; today's promotions come off here, once
    const priced = PR.promoApplyUnit(key, merged, nowMs());
    Object.keys(priced).forEach((k) => { merged[k] = priced[k]; });

    const project = proj || {
      projectId: SLUG_TO_ID[key] || key,
      name: merged.tabName || key.toUpperCase(),
      location: { district: 'Phnom Penh' },
      projectDetails: { handover: 'Q4 2027' },
    };
    const calc = calculateSchedule(key, merged, proj);
    return { project, unit: merged, calc };
  }

  function getHeroPhoto(slug) {
    const list = HERO_FILES[String(slug || '').toLowerCase()] || [];
    for (const rel of list) {
      const full = existingAsset(rel);
      if (full) return full;
    }
    return null;
  }

  const XMAS_REPLACED_FILES = [
    'time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg',
    'time-square-9/price-lists/2026-11-20_TS9_Type_X_Flyer_Promo.jpg',
  ];
  function getPriceListPhotos(slug) {
    const xmasOn = PR.promoChristmasActive(nowMs());
    // Christmas pictures show until 31 Dec only; the older flyers they replace come back after it (Nick, 8 Dec 2026)
    const list = (PRICE_LIST_FILES[String(slug || '').toLowerCase()] || [])
      .filter((rel) => (xmasOn ? !XMAS_REPLACED_FILES.includes(rel) : !/christmas/i.test(rel)));
    return list.map(existingAsset).filter(Boolean);
  }

  function getSheetCaption(filePath, lang, projTitle, idx, total) {
    const isJP = lang === 'jp';
    const base = String(filePath || '').split('/').pop();
    const sheetCounter = total > 1 ? ` (${idx + 1}/${total})` : '';

    if (base === '2026-12-03_TS7_1BR_Duplex_Special_Offer.jpg') {
      return isJP
        ? `<b>TIME SQUARE 7 · 1BR デュプレックス特別価格</b>\n\n<blockquote>📍 トゥールコーク（Toul Kork）, プノンペン</blockquote>\n\n<b>住戸詳細（Special Final Prices）</b>\n\n▫️ <b>タイプ：</b> 1ベッドルーム デュプレックス\n▫️ <b>総面積：</b> 65 sqm\n▫️ <b>Unit 40C2：</b> $78,500\n▫️ <b>Unit 41B1：</b> $79,500\n▫️ <b>Unit 41E1：</b> $79,500\n\nタイムスクエア7の開放的な1LDKデュプレックスを限定最終価格でご検討いただける貴重な機会です。`
        : `<b>TIME SQUARE 7 · 1BR DUPLEX</b>\n\n<blockquote>📍 Toul Kork, Phnom Penh · From $78,500</blockquote>\n\n<b>UNIT DETAILS</b>\n\n▫️ <b>Unit Type:</b> 1 Bedroom Duplex\n▫️ <b>Size:</b> 65 sqm\n▫️ <b>40C2:</b> $78,500\n▫️ <b>41B1:</b> $79,500\n▫️ <b>41E1:</b> $79,500\n\nSpecial Final Prices. A rare opportunity to secure a spacious 1 Bedroom duplex at Time Square 7 with exclusive final pricing. Limited units available.`;
    }

    if (base === '2026-12-03_TS8_Special_Unit_Offer.jpg') {
      return isJP
        ? `<b>TIME SQUARE 8 · 最終特別オファー</b>\n\n<blockquote>タイムスクエア8の厳選クラシック＆デュプレックス住戸を対象とした限定特別最終価格です。</blockquote>\n\n<b>特別価格住戸（最終販売価格）</b>\n\n▫️ <b>Unit 37D（60 sqm）：</b> $84,000\n▫️ <b>Unit 37Q（73 sqm）：</b> $100,000\n▫️ <b>Unit 46M（79 sqm）：</b> $103,000\n▫️ <b>Unit 43G（104 sqm）：</b> $130,000\n\nタイムスクエア8のお好みの住戸を特別条件でご検討いただける貴重な機会です。`
        : `<b>TIME SQUARE 8 · FINAL SPECIAL OFFER</b>\n\n<blockquote>Take advantage of these exclusive final offer prices on selected Classic and Duplex units at Time Square 8!</blockquote>\n\n<b>SPECIAL UNIT PRICES</b>\n\n▫️ <b>Unit 37D:</b> $84,000\n▫️ <b>Unit 37Q:</b> $100,000\n▫️ <b>Unit 46M:</b> $103,000\n▫️ <b>Unit 43G:</b> $130,000\n\nA great opportunity to secure your preferred unit at an exceptional price in Time Square 8.`;
    }

    if (base === '2026-11-20_TS8_Special_Discount_Flyer.jpg') {
      return isJP
        ? `<b>TIME SQUARE 8 · デュプレックス特別キャンペーン</b>\n\n<blockquote>📍 トゥールトンポン（Toul Tompoung）, プノンペン</blockquote>\n\n▫️ <b>スタンダード デュプレックス（1/2/3LDK）：</b> 10%OFF ＋ $3,000割引\n▫️ <b>プレミアム デュプレックス 1LDK（85 sqm）：</b> 10%OFF ＋ $5,000割引\n▫️ <b>お支払いプラン：</b> 無金利40ヶ月分割対応`
        : `<b>TIME SQUARE 8 · DUPLEX SUPER DISCOUNT</b>\n\n<blockquote>📍 Toul Tompoung, Phnom Penh</blockquote>\n\n▫️ <b>Duplex 1, 2 &amp; 3 Bed:</b> 10% OFF + $3,000 Rebate\n▫️ <b>Premium Duplex 1 Bed (85 sqm):</b> 10% OFF + $5,000 Rebate\n▫️ <b>Payment Plan:</b> 40 Months @ 1% per month (0% interest)`;
    }

    if (base === '2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg' || base === '2026-12-08_TS9_Type_M_Flyer_Christmas.jpg') {
      return isJP
        ? `<b>TIME SQUARE 9 · 新レイアウト TYPE M1 &amp; M2</b>\n\n<blockquote>📍 BKK1, プノンペン · $48,450〜</blockquote>\n\n▫️ <b>割引特典：</b> 特別15%OFF\n▫️ <b>対象タイプ：</b> Type M2（29 sqm）・Type M1（50 sqm）\n▫️ <b>お支払いプラン：</b> 無金利38ヶ月分割対応`
        : `<b>TIME SQUARE 9 · NEW SPECIAL LAYOUT TYPE M</b>\n\n<blockquote>📍 BKK1, Phnom Penh · From $48,450 Net</blockquote>\n\n▫️ <b>Campaign:</b> 15% Developer Discount\n▫️ <b>Available Types:</b> Type M2 (29 sqm) · Type M1 (50 sqm)\n▫️ <b>Payment Plan:</b> 38 Months @ 1% per month (0% interest)`;
    }

    if (base === '2026-11-20_TS9_Type_X_Flyer_Promo.jpg' || base === '2026-12-08_TS9_Type_X_Flyer_Christmas.jpg') {
      return isJP
        ? `<b>TIME SQUARE 9 · TYPE X 1ベッド特別プロモ</b>\n\n<blockquote>📍 BKK1, プノンペン · 総面積 43 sqm</blockquote>\n\n▫️ <b>5階〜19階：</b> 15%OFF\n▫️ <b>20階〜38階：</b> 15%OFF ＋ ボーナス$3,000 ＋ テレビ・エアコン・冷蔵庫\n${PR.promoChristmasActive(nowMs()) ? '▫️ <b>クリスマス特典：</b> 20階以上 さらに$1,000OFF（' + PR.promoValidUntil(true) + 'まで）\n' : ''}▫️ <b>お支払いプラン：</b> 無金利38ヶ月分割対応`
        : `<b>TIME SQUARE 9 · TYPE X 1 BED SPECIAL PROMO</b>\n\n<blockquote>📍 BKK1, Phnom Penh · 43 sqm Gross</blockquote>\n\n▫️ <b>Floors 5F to 19F:</b> 15% Developer Discount\n▫️ <b>Floors 20F to 38F:</b> 15% OFF + $3,000 Bonus + Free TV, AC &amp; Refrigerator\n${PR.promoChristmasActive(nowMs()) ? '▫️ <b>Christmas:</b> 20F+ extra $1,000 OFF (until ' + PR.promoValidUntil(false) + ')\n' : ''}▫️ <b>Payment Plan:</b> 38 Months @ 1% per month (0% interest)`;
    }

    if (base === 'time-square-christmas-promo.jpg') {
      return isJP
        ? `<b>🎄 クリスマス特別プロモーション</b>\n\n<blockquote>対象物件：<b>TS7, TS8, TS9, TS10 &amp; TS11</b></blockquote>\n\n▫️ <b>3戸同時購入：</b> さらに3%OFF\n▫️ <b>5戸同時購入：</b> さらに5%OFF\n▫️ <b>TS9 Type X（20階以上）：</b> さらに$1,000OFF\n\nTS11 Sタイプは対象外です。\n\n${PR.promoValidUntil(true)}までのクリスマス特別オファーです。`
        : `<b>🎄 CHRISTMAS SPECIAL PROMOTION</b>\n\n<blockquote>Applicable to <b>TS7, TS8, TS9, TS10 &amp; TS11</b></blockquote>\n\n▫️ <b>Buy 3 Units:</b> Extra 3% OFF\n▫️ <b>Buy 5 Units:</b> Extra 5% OFF\n▫️ <b>TS9 Type X (20F+):</b> Extra $1,000 OFF\n\nExcludes TS11 S Type.\n\nChristmas offers until ${PR.promoValidUntil(false)}.`;
    }

    // TS11 developer flyers of 8 Dec 2026 (Nick): Type A3/A5 Christmas offer, last A/B/C units, last S units
    if (base === '2026-12-08_TS11_Christmas_Type_A3_A5.jpg') {
      return isJP
        ? `<b>TIME SQUARE 11 · TYPE A3・A5 クリスマス特典</b>\n\n<blockquote>BKK3, プノンペン · 2LDK 75 sqm · 7階〜39階</blockquote>\n\n▫️ <b>割引特典：</b> 10%OFF ＋ $3,000\n▫️ <b>家電特典：</b> テレビ・エアコン3台・冷蔵庫\n▫️ <b>期間：</b> 12月9日〜${PR.promoValidUntil(true)}`
        : `<b>TIME SQUARE 11 · TYPE A3 &amp; A5 CHRISTMAS OFFER</b>\n\n<blockquote>BKK3, Phnom Penh · 2 Bed 75 sqm · Floors 7F to 39F</blockquote>\n\n▫️ <b>Discount:</b> 10% + $3,000 OFF\n▫️ <b>Included:</b> TV, 3 Air Conditioners &amp; Fridge\n▫️ <b>Valid:</b> 9 Dec to ${PR.promoValidUntil(false)}`;
    }

    if (base === '2026-12-08_TS11_Last_Units_Type_ABC.jpg') {
      return isJP
        ? `<b>TIME SQUARE 11 · 最終残戸（TYPE A・B・C）</b>\n\n<blockquote>BKK3, プノンペン · クリスマス価格</blockquote>\n\n▫️ <b>Unit 10A3（75 sqm）：</b> $97,460 → $83,000\n▫️ <b>Unit 9A5（75 sqm）：</b> $97,185 → $82,000\n▫️ <b>Unit 13A5（75 sqm）：</b> $98,395 → $83,500\n▫️ <b>Unit 32B2（50 sqm）：</b> $74,808 → $67,327\n▫️ <b>Unit 9C5（45 sqm）：</b> $58,311 → $52,479\n▫️ <b>Unit 36C1（45 sqm）：</b> $71,280 → $64,152`
        : `<b>TIME SQUARE 11 · LAST UNITS (TYPE A, B &amp; C)</b>\n\n<blockquote>BKK3, Phnom Penh · Christmas prices</blockquote>\n\n▫️ <b>Unit 10A3 (75 sqm):</b> $97,460 → $83,000\n▫️ <b>Unit 9A5 (75 sqm):</b> $97,185 → $82,000\n▫️ <b>Unit 13A5 (75 sqm):</b> $98,395 → $83,500\n▫️ <b>Unit 32B2 (50 sqm):</b> $74,808 → $67,327\n▫️ <b>Unit 9C5 (45 sqm):</b> $58,311 → $52,479\n▫️ <b>Unit 36C1 (45 sqm):</b> $71,280 → $64,152`;
    }

    if (base === '2026-12-08_TS11_Last_Units_Type_S.jpg') {
      return isJP
        ? `<b>TIME SQUARE 11 · 最終残戸（TYPE S）</b>\n\n<blockquote>BKK3, プノンペン · 10%割引適用価格</blockquote>\n\n▫️ <b>Unit 9S2（40 sqm）：</b> $54,424 → $48,981\n▫️ <b>Unit 15S5（40 sqm）：</b> $55,440 → $49,896\n▫️ <b>Unit 13S3（30 sqm）：</b> $43,294 → $38,965`
        : `<b>TIME SQUARE 11 · LAST UNIT TYPE S</b>\n\n<blockquote>BKK3, Phnom Penh · 10% developer discount</blockquote>\n\n▫️ <b>Unit 9S2 (40 sqm):</b> $54,424 → $48,981\n▫️ <b>Unit 15S5 (40 sqm):</b> $55,440 → $49,896\n▫️ <b>Unit 13S3 (30 sqm):</b> $43,294 → $38,965`;
    }

    const head = escHtml(String(projTitle || '').split(' · ')[0]);
    const label = isJP ? '公式価格表' : 'DEVELOPER PRICE SHEET';
    return `<b>${head} · ${label}${sheetCounter}</b>`;
  }

  function getUnitLayoutPhoto(slug, unit) {
    const key = String(slug || '').toLowerCase();
    const col = String((unit && (unit.column || String(unit.unitCode || '').replace(/[0-9]/g, ''))) || '').toUpperCase();
    const floor = parseInt((unit && unit.floor) || '0', 10) || 0;

    if (key === 'ts7') {
      return existingAsset('time-square-7/layouts/2026-10-21_TS7_1Bed_Duplex_Layout.jpg')
        || (floor >= 40 ? existingAsset('time-square-7/layouts/TS7 Duplex Layout (1st Level)_wm.webp') : null)
        || existingAsset('time-square-7/layouts/2026-10-21_TS7_FloorPlate_KeyPlan.jpg')
        || getHeroPhoto(key);
    }
    if (key === 'ts8') {
      if (col === 'A') return existingAsset('time-square-8/layouts/3 Bed Type A.jpg') || getHeroPhoto(key);
      if (['B', 'C', 'B1', 'B2', 'C1', 'C2'].includes(col)) return existingAsset('time-square-8/layouts/2 Bed Type B, C.jpg') || getHeroPhoto(key);
      if (['D', 'E', 'F', 'G', 'H', 'I'].includes(col)) return existingAsset('time-square-8/layouts/1 Bed Type D,E,F,G,H,I.jpg') || getHeroPhoto(key);
      if (col === 'K') return existingAsset('time-square-8/layouts/1 Bed Type K.jpg') || getHeroPhoto(key);
      if (['L', 'M', 'N', 'O', 'P'].includes(col)) return existingAsset('time-square-8/layouts/1 Bed Type L,M,N,O,P.jpg') || getHeroPhoto(key);
      if (['Q', 'R'].includes(col)) return existingAsset('time-square-8/layouts/2 Bed Type Q, R.jpg') || getHeroPhoto(key);
      return getHeroPhoto(key);
    }
    if (key === 'ts9') {
      if (col === 'A') return existingAsset('time-square-9/layouts/TS9 Unit Layout Type A.webp') || getHeroPhoto(key);
      if (col === 'B') return existingAsset('time-square-9/layouts/TS9 Unit Layout Type B.webp') || getHeroPhoto(key);
      if (col === 'C') return existingAsset('time-square-9/layouts/TS9 Unit Layout Type C.webp') || getHeroPhoto(key);
      if (['D', 'E', 'F', 'G', 'H', 'I', 'J'].includes(col)) return existingAsset('time-square-9/layouts/TS9 Unit Layout Type DEFGHIJ.webp') || getHeroPhoto(key);
      if (col === 'L') return existingAsset('time-square-9/layouts/TS9 Unit Layout Type L.webp') || getHeroPhoto(key);
      if (['M', 'K', 'M1', 'M2'].includes(col)) {
        return existingAsset('time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg')
          || existingAsset('time-square-9/layouts/TS9 Unit Layout Type MK.webp')
          || getHeroPhoto(key);
      }
      if (['N', 'O', 'P', 'Q', 'R', 'S', 'T'].includes(col)) return existingAsset('time-square-9/layouts/TS9 Unit Layout Type NOPQRST.webp') || getHeroPhoto(key);
      if (/^X/.test(col)) return (PR.promoChristmasActive(nowMs()) ? existingAsset('time-square-9/price-lists/2026-12-08_TS9_Type_X_Flyer_Christmas.jpg') : null) || existingAsset('time-square-9/price-lists/2026-11-20_TS9_Type_X_Flyer_Promo.jpg') || getHeroPhoto(key);
      return getHeroPhoto(key);
    }
    if (key === 'ts11') {
      if (/^A/.test(col)) return existingAsset('time-square-11/layouts/Type_A_2Bed_75sqm.jpg') || getHeroPhoto(key);
      if (/^B/.test(col)) return existingAsset('time-square-11/layouts/Type_B_1Bed_50sqm.jpg') || getHeroPhoto(key);
      if (/^C/.test(col)) return existingAsset('time-square-11/layouts/Type_C_1Bed_45sqm.jpg') || getHeroPhoto(key);
      if (col === 'D') return existingAsset('time-square-11/layouts/Type_D_1Bed_38sqm.jpg') || getHeroPhoto(key);
      if (col === 'S1' || col === 'S3') return existingAsset('time-square-11/layouts/S1_S3_30sqm.jpg') || getHeroPhoto(key);
      if (col === 'S2' || col === 'S5') return existingAsset('time-square-11/layouts/S2_S5_40sqm.jpg') || getHeroPhoto(key);
      return existingAsset('time-square-11/layouts/Floor_Plate_Directions.jpg') || getHeroPhoto(key);
    }
    return getHeroPhoto(key);
  }

  function getAnchorUnits(slug, stats) {
    const key = String(slug || '').toLowerCase();
    const jsonAvail = listAllUnits(key).filter((u) => /avail/i.test(u.status || 'Available'));
    let pool = jsonAvail;
    if (stats && Array.isArray(stats.topUnits) && stats.topUnits.length > 0 && pool.length === 0) {
      pool = stats.topUnits.map((u) => applyPromos(key, Object.assign({ slug: key, beds: Number(u.beds || 1), grossAreaSqm: Number(u.gross || 0) }, u)));
    }
    if (pool.length === 0) return [];
    const byPrice = pool.slice().sort((a, b) => (a.netPrice || 9999999) - (b.netPrice || 9999999));
    const entry = byPrice[0];
    const used = new Set([entry.unitCode]);

    const midCandidates = byPrice.filter((u) => !used.has(u.unitCode));
    const best = midCandidates.length ? midCandidates[Math.floor(midCandidates.length * 0.45)] : null;
    if (best) used.add(best.unitCode);

    const bySize = pool.filter((u) => !used.has(u.unitCode)).sort((a, b) => (b.grossAreaSqm || 0) - (a.grossAreaSqm || 0) || (b.netPrice || 0) - (a.netPrice || 0));
    const spacious = bySize[0] || null;

    const picks = [{ tag: 'Entry', unit: entry }];
    if (best) picks.push({ tag: 'Best Value', unit: best });
    if (spacious) picks.push({ tag: 'Spacious', unit: spacious });
    return picks;
  }

  function filterExploreUnits({ budget = 'any', beds = 'any', slug } = {}) {
    const slugs = slug ? [String(slug).toLowerCase()] : Object.keys(SLUG_TO_ID);
    const out = [];
    for (const s of slugs) {
      for (const u of listAllUnits(s)) {
        if (!/avail/i.test(u.status || 'Available')) continue;
        const p = u.netPrice || 0;
        if (budget === 'u50' && !(p > 0 && p < 50000)) continue;
        if (budget === '50_100' && !(p >= 50000 && p <= 100000)) continue;
        if (budget === '100_200' && !(p > 100000 && p <= 200000)) continue;
        if (budget === 'a200' && !(p > 200000)) continue;
        if (beds === '1' && Number(u.beds) !== 1) continue;
        if (beds === '2' && Number(u.beds) !== 2) continue;
        if (beds === '3' && Number(u.beds) < 3) continue;
        out.push(u);
      }
    }
    return out.sort((a, b) => (a.netPrice || 9999999) - (b.netPrice || 9999999));
  }

  function getChristmasPromoPhoto() {
    return PR.promoChristmasActive(nowMs()) ? existingAsset('time-square-christmas-promo.jpg') : null;
  }

  // Christmas wording from templates/promotions.js (flyer, Nick 7 Dec 2026); null after 31 Dec 2026
  function getChristmasPromoInfo(slug, unit) {
    const key = String(slug || '').toLowerCase();
    if (!PR.promoChristmasActive(nowMs()) || !PR.PROMO_TS_SLUGS.includes(key)) return null;
    if (!unit) {
      return { projEN: PR.promoChristmasProjectNote(key, false, nowMs()), projJP: PR.promoChristmasProjectNote(key, true, nowMs()) };
    }
    return {
      eligibleBulk: !PR.promoIsTs11SType(key, unit),
      typeXExtra: PR.promoChristmasExtra(key, unit, nowMs()),
      noteEN: PR.promoChristmasUnitNote(key, unit, false, nowMs()),
      noteJP: PR.promoChristmasUnitNote(key, unit, true, nowMs()),
    };
  }

  return {
    loadProject,
    listBaseUnits,
    listAllUnits,
    applyPromos,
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
    promo: PR,
    nowMs,
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = { createProjectCore, SLUG_TO_ID, HERO_FILES, PRICE_LIST_FILES, DEFAULT_SCHEDULES, escHtml };
}

  return module.exports;
})();

const NB_CARDS_LIB = (function () {
  var module = { exports: {} };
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

  return module.exports;
})();

const NB_QUOTE_LIB = (function () {
  var module = { exports: {} };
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

  return module.exports;
})();

const NB_CONTACT = {"line":"https://line.me/ti/p/@615ueovq","telegram":"https://t.me/Nick_REAKH"};
const NB_MSG = {"nickBtn":{"jp":"LINEでNickに相談","en":"Message Nick on Telegram","kh":"និយាយជាមួយ Nick តាម Telegram"},"menuBtn":{"jp":"メインメニュー","en":"Main menu","kh":"ម៉ឺនុយ"}};
const NB_UNIT_KEYS = ["unitCode","column","floor","floorLabel","unitType","orientation","bedrooms","grossAreaSqm","netAreaSqm","listPrice","netPrice","price","discountPercent","cashRebateUsd","status","specialUnitOffer","planNote"];
const NB_PROJECT_DATA = {"ts7":{"p":{"projectId":"time-square-7","name":"Time Square 7","location":{"district":"Toul Kork"},"projectDetails":{"handover":"Q3 2028"},"activePromotion":{"discountPercent":12,"cashRebateUsd":3000,"standardPaymentPlan":{"bookingDepositUsd":1000,"downPaymentPercent":10,"constructionInstallmentPercentPerMonth":1,"constructionDurationMonths":35,"handoverBalancePercent":55}}},"t":[{"h":{"typeName":"1-Bedroom Duplex Loft","bedrooms":1,"grossAreaSqm":65},"u":[["38B1","B1",38,"38F",null,"Outer City View",null,65,null,95813,81315,null,null,null,"sold",null,null],["38B2","B2",38,"38F",null,"Inner Courtyard Atrium",null,65,null,95813,81315,null,null,null,"sold",null,null],["38C1","C1",38,"38F",null,"Outer City View",null,65,null,95813,81315,null,null,null,"available",null,null],["38C2","C2",38,"38F",null,"Inner Courtyard Atrium",null,65,null,95813,81315,null,null,null,"available",null,null],["38D1","D1",38,"38F",null,"Outer City View",null,65,null,95813,81315,null,null,null,"available",null,null],["38D2","D2",38,"38F",null,"Inner Courtyard Atrium",null,65,null,95813,81315,null,null,null,"sold",null,null],["38E1","E1",38,"38F",null,"Outer City View",null,65,null,95813,81315,null,null,null,"available",null,null],["38E2","E2",38,"38F",null,"Inner Courtyard Atrium",null,65,null,95813,81315,null,null,null,"sold",null,null],["39B1","B1",39,"39F",null,"Outer City View",null,65,null,97125,82470,null,null,null,"available",null,null],["39B2","B2",39,"39F",null,"Inner Courtyard Atrium",null,65,null,97125,82470,null,null,null,"available",null,null],["39C1","C1",39,"39F",null,"Outer City View",null,65,null,97125,82470,null,null,null,"available",null,null],["39C2","C2",39,"39F",null,"Inner Courtyard Atrium",null,65,null,97125,82470,null,null,null,"available",null,null],["39D1","D1",39,"39F",null,"Outer City View",null,65,null,97125,82470,null,null,null,"available",null,null],["39D2","D2",39,"39F",null,"Inner Courtyard Atrium",null,65,null,97125,82470,null,null,null,"available",null,null],["39E1","E1",39,"39F",null,"Outer City View",null,65,null,97125,82470,null,null,null,"available",null,null],["39E2","E2",39,"39F",null,"Inner Courtyard Atrium",null,65,null,97125,82470,null,null,null,"sold",null,null],["40B1","B1",40,"40F",null,"Outer City View",null,65,null,98437,83625,null,null,null,"available",null,null],["40B2","B2",40,"40F",null,"Inner Courtyard Atrium",null,65,null,98437,83625,null,null,null,"sold",null,null],["40C1","C1",40,"40F",null,"Outer City View",null,65,null,98437,83625,null,null,null,"available",null,null],["40C2","C2",40,"40F",null,"Inner Courtyard Atrium",null,65,null,98437,78500,null,20.25,0,"available",true,"Special Final Offer: $78,500 Net ($19,937 / 20.25% total discount vs $98,437 list price)"],["40D1","D1",40,"40F",null,"Outer City View",null,65,null,98437,83625,null,null,null,"sold",null,null],["40D2","D2",40,"40F",null,"Inner Courtyard Atrium",null,65,null,98437,83625,null,null,null,"available",null,null],["40E1","E1",40,"40F",null,"Outer City View",null,65,null,98437,83625,null,null,null,"available",null,null],["40E2","E2",40,"40F",null,"Inner Courtyard Atrium",null,65,null,98437,83625,null,null,null,"available",null,null],["41B1","B1",41,"41F",null,"Outer City View",null,65,null,99750,79500,null,20.3,0,"available",true,"Special Final Offer: $79,500 Net ($20,250 / 20.3% total discount vs $99,750 list price)"],["41B2","B2",41,"41F",null,"Inner Courtyard Atrium",null,65,null,99750,84780,null,null,null,"available",null,null],["41C1","C1",41,"41F",null,"Outer City View",null,65,null,99750,84780,null,null,null,"sold",null,null],["41C2","C2",41,"41F",null,"Inner Courtyard Atrium",null,65,null,99750,84780,null,null,null,"sold",null,null],["41D1","D1",41,"41F",null,"Outer City View",null,65,null,99750,84780,null,null,null,"available",null,null],["41D2","D2",41,"41F",null,"Inner Courtyard Atrium",null,65,null,99750,84780,null,null,null,"available",null,null],["41E1","E1",41,"41F",null,"Outer City View",null,65,null,99750,79500,null,20.3,0,"available",true,"Special Final Offer: $79,500 Net ($20,250 / 20.3% total discount vs $99,750 list price)"],["41E2","E2",41,"41F",null,"Inner Courtyard Atrium",null,65,null,99750,84780,null,null,null,"available",null,null],["42B1","B1",42,"42F",null,"Outer City View",null,65,null,101062,85935,null,null,null,"sold",null,null],["42B2","B2",42,"42F",null,"Inner Courtyard Atrium",null,65,null,101062,85935,null,null,null,"sold",null,null],["42C1","C1",42,"42F",null,"Outer City View",null,65,null,101062,85935,null,null,null,"available",null,null],["42C2","C2",42,"42F",null,"Inner Courtyard Atrium",null,65,null,101062,85935,null,null,null,"available",null,null],["42D1","D1",42,"42F",null,"Outer City View",null,65,null,101062,85935,null,null,null,"available",null,null],["42D2","D2",42,"42F",null,"Inner Courtyard Atrium",null,65,null,101062,85935,null,null,null,"available",null,null],["42E1","E1",42,"42F",null,"Outer City View",null,65,null,101062,85935,null,null,null,"sold",null,null],["42E2","E2",42,"42F",null,"Inner Courtyard Atrium",null,65,null,101062,85935,null,null,null,"available",null,null],["45AB1","B1",45,"45AF",null,"Outer City View",null,65,null,103688,88245,null,null,null,"sold",null,null],["45AB2","B2",45,"45AF",null,"Inner Courtyard Atrium",null,65,null,103688,88245,null,null,null,"sold",null,null],["45AC1","C1",45,"45AF",null,"Outer City View",null,65,null,103688,88245,null,null,null,"available",null,null],["45AC2","C2",45,"45AF",null,"Inner Courtyard Atrium",null,65,null,103688,88245,null,null,null,"available",null,null],["45D1","D1",45,"45AF",null,"Outer City View",null,65,null,103688,88245,null,null,null,"sold",null,null],["45D2","D2",45,"45AF",null,"Inner Courtyard Atrium",null,65,null,103688,88245,null,null,null,"sold",null,null],["45AE1","E1",45,"45AF",null,"Outer City View",null,65,null,103688,88245,null,null,null,"available",null,null],["45AE2","E2",45,"45AF",null,"Inner Courtyard Atrium",null,65,null,103688,88245,null,null,null,"sold",null,null]]}]},"ts8":{"p":{"projectId":"time-square-8","name":"Time Square 8","location":{"district":"Chamkar Mon / Toul Tom Poung"},"projectDetails":{"handover":"Q4 2028"},"activePromotion":{"discountPercent":10,"cashRebateUsd":5000,"standardPaymentPlan":{"bookingDepositUsd":1000,"downPaymentPercent":10,"constructionInstallmentPercentPerMonth":1,"constructionDurationMonths":35,"handoverBalancePercent":55}}},"t":[{"h":{"typeName":"Premium Duplex 1-Bedroom","bedrooms":1,"grossAreaSqm":85},"u":[["47B1","B1",47,"47F",null,"Outer City View",null,85,null,141094,121985,null,10,5000,"available",null,null],["47B2","B2",47,"47F",null,"Inner Courtyard Atrium",null,85,null,141094,121985,null,10,5000,"sold",null,null],["47C1","C1",47,"47F",null,"Outer City View",null,85,null,141094,121985,null,10,5000,"available",null,null],["47C2","C2",47,"47F",null,"Inner Courtyard Atrium",null,85,null,141094,121985,null,10,5000,"available",null,null],["46B1","B1",46,"46F",null,"Outer City View",null,85,null,137157,118441,null,10,5000,"sold",null,null],["46B2","B2",46,"46F",null,"Inner Courtyard Atrium",null,85,null,137157,118441,null,10,5000,"available",null,null],["46C1","C1",46,"46F",null,"Outer City View",null,85,null,137157,118441,null,10,5000,"available",null,null],["46C2","C2",46,"46F",null,"Inner Courtyard Atrium",null,85,null,137157,118441,null,10,5000,"available",null,null],["45B1","B1",45,"45F",null,"Outer City View",null,85,null,134532,116079,null,10,5000,"available",null,null],["45B2","B2",45,"45F",null,"Inner Courtyard Atrium",null,85,null,134532,116079,null,10,5000,"available",null,null],["45C1","C1",45,"45F",null,"Outer City View",null,85,null,134532,116079,null,10,5000,"available",null,null],["45C2","C2",45,"45F",null,"Inner Courtyard Atrium",null,85,null,134532,116079,null,10,5000,"available",null,null],["45AB1","B1",44,"45AF",null,"Outer City View",null,85,null,132563,114307,null,10,5000,"sold",null,null],["45AB2","B2",44,"45AF",null,"Inner Courtyard Atrium",null,85,null,132563,114307,null,10,5000,"available",null,null],["45AC1","C1",44,"45AF",null,"Outer City View",null,85,null,132563,114307,null,10,5000,"available",null,null],["45AC2","C2",44,"45AF",null,"Inner Courtyard Atrium",null,85,null,132563,114307,null,10,5000,"sold",null,null],["43B1","B1",43,"43F",null,"Outer City View",null,85,null,130594,112535,null,10,5000,"available",null,null],["43B2","B2",43,"43F",null,"Inner Courtyard Atrium",null,85,null,130594,112535,null,10,5000,"sold",null,null],["43C1","C1",43,"43F",null,"Outer City View",null,85,null,130594,112535,null,10,5000,"sold",null,null],["43C2","C2",43,"43F",null,"Inner Courtyard Atrium",null,85,null,130594,112535,null,10,5000,"available",null,null],["42B1","B1",42,"42F",null,"Outer City View",null,85,null,128625,110762,null,10,5000,"available",null,null],["42B2","B2",42,"42F",null,"Inner Courtyard Atrium",null,85,null,128625,110762,null,10,5000,"available",null,null],["42C1","C1",42,"42F",null,"Outer City View",null,85,null,128625,110762,null,10,5000,"available",null,null],["42C2","C2",42,"42F",null,"Inner Courtyard Atrium",null,85,null,128625,110762,null,10,5000,"available",null,null],["41B1","B1",41,"41F",null,"Outer City View",null,85,null,126657,108991,null,10,5000,"sold",null,null],["41B2","B2",41,"41F",null,"Inner Courtyard Atrium",null,85,null,126657,108991,null,10,5000,"sold",null,null],["41C1","C1",41,"41F",null,"Outer City View",null,85,null,126657,108991,null,10,5000,"sold",null,null],["41C2","C2",41,"41F",null,"Inner Courtyard Atrium",null,85,null,126657,108991,null,10,5000,"available",null,null]]},{"h":{"typeName":"Standard Duplex (Mixed Stacks)","bedrooms":1,"grossAreaSqm":79},"u":[["47L","L",47,"47F",null,"Outer City View",1,79,null,133193,116874,null,10,3000,"available",null,null],["46L","L",46,"46F",null,"Outer City View",1,79,null,129476,113528,null,10,3000,"available",null,null],["46M","M",46,"46F",null,"Inner Courtyard Atrium",1,79,null,129476,103000,null,20.45,0,"available",true,"Final Special Unit Offer: $103,000 Net ($26,476 / 20.45% total discount vs $129,476 list price)"],["45AL","L",44,"45AF",null,"Outer City View",1,79,null,119180,104262,null,10,3000,"available",null,null],["45AO","O",44,"45AF",null,"Inner Courtyard Atrium",1,73,null,116655,101990,null,10,3000,"available",null,null],["45D","D",45,"45F",null,"Outer City View",2,112,null,180810,159729,null,10,3000,"available",null,null],["42D","D",42,"42F",null,"Outer City View",2,112,null,172872,152585,null,10,3000,"available",null,null],["45AH","H",44,"45AF",null,"Inner Courtyard Atrium",2,104,null,165438,145894,null,10,3000,"available",null,null],["43G","G",43,"43F",null,"Outer City View",2,104,null,162981,130000,null,20.24,0,"available",true,"Final Special Unit Offer: $130,000 Net ($32,981 / 20.24% total discount vs $162,981 list price)"],["46R","R",46,"46F",null,"Outer City View",3,124,null,204089,180680,null,10,3000,"available",null,null],["45Q","Q",45,"45F",null,"Inner Courtyard Atrium",3,124,null,200183,177165,null,10,3000,"available",null,null],["45AA","A",44,"45AF",null,"Outer City View",4,173,null,275730,245157,null,10,3000,"available",null,null]]},{"h":{"typeName":"Classic Special Offer Units (37F)","bedrooms":1,"grossAreaSqm":60},"u":[["37D","D",37,"37F","1 Bed Classic (Type D)","South Facing (Street 410)",1,60,null,84000,84000,null,0,0,"available",true,"Final Special Unit Offer: $84,000 Net (TS8 Classic 1-Bed 60 sqm)"],["37Q","Q",37,"37F","2 Bed Classic (Type Q)","North Facing (Mao Tse Toung Blvd)",2,73,null,100000,100000,null,0,0,"available",true,"Final Special Unit Offer: $100,000 Net (TS8 Classic 2-Bed 73 sqm)"]]}]},"ts9":{"p":{"projectId":"time-square-9","name":"Time Square 9","location":{"district":"Boeung Keng Kang 1 (BKK1)"},"projectDetails":{"handover":"Q4 2027"},"activePromotion":{"discountPercent":10,"cashRebateUsd":0,"standardPaymentPlan":{"bookingDepositUsd":1000,"downPaymentPercent":10,"constructionInstallmentPercentPerMonth":1,"constructionDurationMonths":45,"handoverBalancePercent":45}}},"t":[{"h":{"typeName":"Time Square 9 BKK1 Residences","bedrooms":1,"grossAreaSqm":60},"u":[["5X1","X1",5,"5F",null,null,1,43,null,73320,62322,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["5X2","X2",5,"5F",null,null,1,43,null,73320,62322,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["5X3","X3",5,"5F",null,null,1,43,null,73320,62322,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["5X5","X5",5,"5F",null,null,1,43,null,73320,62322,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["7X1","X1",7,"7F",null,null,1,43,null,75000,63750,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["7X2","X2",7,"7F",null,null,1,43,null,75000,63750,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["7X3","X3",7,"7F",null,null,1,43,null,75000,63750,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["7X5","X5",7,"7F",null,null,1,43,null,75000,63750,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["8X1","X1",8,"8F",null,null,1,43,null,75840,64464,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["8X2","X2",8,"8F",null,null,1,43,null,75840,64464,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["8X3","X3",8,"8F",null,null,1,43,null,75840,64464,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["8X5","X5",8,"8F",null,null,1,43,null,75840,64464,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["10X1","X1",10,"10F",null,null,1,43,null,77490,65866,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["10X2","X2",10,"10F",null,null,1,43,null,77490,65866,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["10X3","X3",10,"10F",null,null,1,43,null,77490,65866,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["10X5","X5",10,"10F",null,null,1,43,null,77490,65866,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["11X1","X1",11,"11F",null,null,1,43,null,78330,66580,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["11X2","X2",11,"11F",null,null,1,43,null,78330,66580,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["11X3","X3",11,"11F",null,null,1,43,null,78330,66580,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["11X5","X5",11,"11F",null,null,1,43,null,78330,66580,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["12X1","X1",12,"12F",null,null,1,43,null,78990,67141,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["12X2","X2",12,"12F",null,null,1,43,null,78990,67141,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["12X3","X3",12,"12F",null,null,1,43,null,78990,67141,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["12X5","X5",12,"12F",null,null,1,43,null,78990,67141,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["13X1","X1",13,"13F",null,null,1,43,null,79680,67728,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["13X2","X2",13,"13F",null,null,1,43,null,79680,67728,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["13X3","X3",13,"13F",null,null,1,43,null,79680,67728,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["13X5","X5",13,"13F",null,null,1,43,null,79680,67728,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["14X1","X1",14,"14F",null,null,1,43,null,80340,68289,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["14X2","X2",14,"14F",null,null,1,43,null,80340,68289,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["14X3","X3",14,"14F",null,null,1,43,null,80340,68289,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["14X5","X5",14,"14F",null,null,1,43,null,80340,68289,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["17X1","X1",17,"17F",null,null,1,43,null,82320,69972,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["17X2","X2",17,"17F",null,null,1,43,null,82320,69972,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["17X3","X3",17,"17F",null,null,1,43,null,82320,69972,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["17X5","X5",17,"17F",null,null,1,43,null,82320,69972,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["18X1","X1",18,"18F",null,null,1,43,null,83010,70558,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["18X2","X2",18,"18F",null,null,1,43,null,83010,70558,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["18X3","X3",18,"18F",null,null,1,43,null,83010,70558,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["18X5","X5",18,"18F",null,null,1,43,null,83010,70558,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["19X1","X1",19,"19F",null,null,1,43,null,83670,71119,null,15,0,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["19X2","X2",19,"19F",null,null,1,43,null,83670,71119,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["19X3","X3",19,"19F",null,null,1,43,null,83670,71119,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["19X5","X5",19,"19F",null,null,1,43,null,83670,71119,null,15,0,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 5-19). Includes 15% developer discount."],["20X1","X1",20,"20F",null,null,1,43,null,84330,68681,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["20X2","X2",20,"20F",null,null,1,43,null,84330,68681,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["20X3","X3",20,"20F",null,null,1,43,null,84330,68681,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["20X5","X5",20,"20F",null,null,1,43,null,84330,68681,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["21X1","X1",21,"21F",null,null,1,43,null,84990,69242,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["21X2","X2",21,"21F",null,null,1,43,null,84990,69242,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["21X3","X3",21,"21F",null,null,1,43,null,84990,69242,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["21X5","X5",21,"21F",null,null,1,43,null,84990,69242,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["22X1","X1",22,"22F",null,null,1,43,null,85830,69956,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["22X2","X2",22,"22F",null,null,1,43,null,85830,69956,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["22X3","X3",22,"22F",null,null,1,43,null,85830,69956,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["22X5","X5",22,"22F",null,null,1,43,null,85830,69956,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["23X1","X1",23,"23F",null,null,1,43,null,86670,70670,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["23X2","X2",23,"23F",null,null,1,43,null,86670,70670,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["23X3","X3",23,"23F",null,null,1,43,null,86670,70670,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["23X5","X5",23,"23F",null,null,1,43,null,86670,70670,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["28X1","X1",28,"28F",null,null,1,43,null,90890,74257,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["28X2","X2",28,"28F",null,null,1,43,null,90890,74257,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["28X3","X3",28,"28F",null,null,1,43,null,90890,74257,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["28X5","X5",28,"28F",null,null,1,43,null,90890,74257,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["29X1","X1",29,"29F",null,null,1,43,null,91680,74928,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["29X2","X2",29,"29F",null,null,1,43,null,91680,74928,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["29X3","X3",29,"29F",null,null,1,43,null,91680,74928,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["29X5","X5",29,"29F",null,null,1,43,null,91680,74928,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["30X1","X1",30,"30F",null,null,1,43,null,92400,75540,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["30X2","X2",30,"30F",null,null,1,43,null,92400,75540,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["30X3","X3",30,"30F",null,null,1,43,null,92400,75540,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["30X5","X5",30,"30F",null,null,1,43,null,92400,75540,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["31X1","X1",31,"31F",null,null,1,43,null,93510,76484,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["31X2","X2",31,"31F",null,null,1,43,null,93510,76484,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["31X3","X3",31,"31F",null,null,1,43,null,93510,76484,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["31X5","X5",31,"31F",null,null,1,43,null,93510,76484,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["32X1","X1",32,"32F",null,null,1,43,null,94500,77325,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["32X2","X2",32,"32F",null,null,1,43,null,94500,77325,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["32X3","X3",32,"32F",null,null,1,43,null,94500,77325,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["32X5","X5",32,"32F",null,null,1,43,null,94500,77325,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["33X1","X1",33,"33F",null,null,1,43,null,95490,78167,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["33X2","X2",33,"33F",null,null,1,43,null,95490,78167,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["33X3","X3",33,"33F",null,null,1,43,null,95490,78167,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["33X5","X5",33,"33F",null,null,1,43,null,95490,78167,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["34X1","X1",34,"34F",null,null,1,43,null,96510,79034,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["34X2","X2",34,"34F",null,null,1,43,null,96510,79034,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["34X3","X3",34,"34F",null,null,1,43,null,96510,79034,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["34X5","X5",34,"34F",null,null,1,43,null,96510,79034,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["35X1","X1",35,"35F",null,null,1,43,null,97500,79875,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["35X2","X2",35,"35F",null,null,1,43,null,97500,79875,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["35X3","X3",35,"35F",null,null,1,43,null,97500,79875,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["35X5","X5",35,"35F",null,null,1,43,null,97500,79875,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["36X1","X1",36,"36F",null,null,1,43,null,98490,80717,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["36X2","X2",36,"36F",null,null,1,43,null,98490,80717,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["36X3","X3",36,"36F",null,null,1,43,null,98490,80717,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["36X5","X5",36,"36F",null,null,1,43,null,98490,80717,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["38X1","X1",38,"38F",null,null,1,43,null,101670,83420,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["38X2","X2",38,"38F",null,null,1,43,null,101670,83420,null,15,3000,"sold",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["38X3","X3",38,"38F",null,null,1,43,null,101670,83420,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["38X5","X5",38,"38F",null,null,1,43,null,101670,83420,null,15,3000,"available",null,"Prime BKK1 43 sqm 1-Bed (Floor 20-38). Includes 15% discount + $3,000 bonus + full home appliances package (TV, AC, Refrigerator). Christmas: extra $1,000 off until 31 Dec 2026, added by the bot (templates/promotions.js)."],["15M1","M1",15,"15F",null,null,1,50,null,100440,85374,null,15,0,"available",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["15M2","M2",15,"15F",null,null,1,29,null,61560,52326,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["14M1","M1",14,"14F",null,null,1,50,null,99622,84679,null,15,0,"sold",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["14M2","M2",14,"14F",null,null,1,29,null,61058,51899,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["13M1","M1",13,"13F",null,null,1,50,null,98803,83983,null,15,0,"sold",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["13M2","M2",13,"13F",null,null,1,29,null,60557,51473,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["12M1","M1",12,"12F",null,null,1,50,null,97948,83256,null,15,0,"available",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["12M2","M2",12,"12F",null,null,1,29,null,60032,51027,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["11M1","M1",11,"11F",null,null,1,50,null,97129,82560,null,15,0,"sold",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["11M2","M2",11,"11F",null,null,1,29,null,59531,50601,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["10M1","M1",10,"10F",null,null,1,50,null,96088,81675,null,15,0,"sold",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["10M2","M2",10,"10F",null,null,1,29,null,58892,50058,null,15,0,"available",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["9M1","M1",9,"9F",null,null,1,50,null,95083,80821,null,15,0,"available",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["9M2","M2",9,"9F",null,null,1,29,null,58277,49535,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["8M1","M1",8,"8F",null,null,1,50,null,94042,79936,null,15,0,"available",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["8M2","M2",8,"8F",null,null,1,29,null,57638,48992,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["7M1","M1",7,"7F",null,null,1,50,null,93000,79050,null,15,0,"sold",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["7M2","M2",7,"7F",null,null,1,29,null,57000,48450,null,15,0,"available",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["6M1","M1",6,"6F",null,null,1,50,null,91958,78164,null,15,0,"available",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["6M2","M2",6,"6F",null,null,1,29,null,56362,47908,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["5M1","M1",5,"5F",null,null,1,50,null,90917,77279,null,15,0,"available",null,"Time Square 9 New Special Layout M1 (50 sqm 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign."],["5M2","M2",5,"5F",null,null,1,29,null,55723,47365,null,15,0,"sold",null,"Time Square 9 New Special Layout M2 (29 sqm compact 1-Bed, Floors 5F-15F). Water Festival 15% discount campaign starting from $50k."],["5B","B",5,"5F",null,null,1,80,null,134420,120978,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["7B","B",7,"7F",null,null,1,80,null,137500,123750,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["10B","B",10,"10F",null,null,1,80,null,142065,127858,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["15B","B",15,"15F",null,null,1,80,null,148500,133650,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20B","B",20,"20F",null,null,1,80,null,154600,139140,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25B","B",25,"25F",null,null,1,80,null,161280,145152,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30B","B",30,"30F",null,null,1,80,null,169800,152820,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["35B","B",35,"35F",null,null,1,80,null,178750,160875,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39B","B",39,"39F",null,null,1,80,null,192500,173250,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["5D","D",5,"5F",null,null,1,75,null,122200,109980,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["7D","D",7,"7F",null,null,1,75,null,125000,112500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["10D","D",10,"10F",null,null,1,75,null,129150,116235,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["15D","D",15,"15F",null,null,1,75,null,135000,121500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20D","D",20,"20F",null,null,1,75,null,140550,126495,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25D","D",25,"25F",null,null,1,75,null,147200,132480,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30D","D",30,"30F",null,null,1,75,null,154000,138600,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["35D","D",35,"35F",null,null,1,75,null,162500,146250,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39D","D",39,"39F",null,null,1,75,null,175000,157500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["5E","E",5,"5F",null,null,1,75,null,122200,109980,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7E","E",7,"7F",null,null,1,75,null,125000,112500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10E","E",10,"10F",null,null,1,75,null,129150,116235,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15E","E",15,"15F",null,null,1,75,null,135000,121500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20E","E",20,"20F",null,null,1,75,null,140550,126495,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25E","E",25,"25F",null,null,1,75,null,147200,132480,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30E","E",30,"30F",null,null,1,75,null,154000,138600,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35E","E",35,"35F",null,null,1,75,null,162500,146250,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39E","E",39,"39F",null,null,1,75,null,175000,157500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5F","F",5,"5F",null,null,1,75,null,122200,109980,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7F","F",7,"7F",null,null,1,75,null,125000,112500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10F","F",10,"10F",null,null,1,75,null,129150,116235,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15F","F",15,"15F",null,null,1,75,null,135000,121500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20F","F",20,"20F",null,null,1,75,null,140550,126495,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25F","F",25,"25F",null,null,1,75,null,147200,132480,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30F","F",30,"30F",null,null,1,75,null,154000,138600,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35F","F",35,"35F",null,null,1,75,null,162500,146250,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39F","F",39,"39F",null,null,1,75,null,175000,157500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5G","G",5,"5F",null,null,1,75,null,122200,109980,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7G","G",7,"7F",null,null,1,75,null,125000,112500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10G","G",10,"10F",null,null,1,75,null,129150,116235,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15G","G",15,"15F",null,null,1,75,null,135000,121500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20G","G",20,"20F",null,null,1,75,null,140550,126495,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25G","G",25,"25F",null,null,1,75,null,147200,132480,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30G","G",30,"30F",null,null,1,75,null,154000,138600,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35G","G",35,"35F",null,null,1,75,null,162500,146250,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39G","G",39,"39F",null,null,1,75,null,175000,157500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5H","H",5,"5F",null,null,1,75,null,122200,109980,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7H","H",7,"7F",null,null,1,75,null,125000,112500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10H","H",10,"10F",null,null,1,75,null,129150,116235,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15H","H",15,"15F",null,null,1,75,null,135000,121500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20H","H",20,"20F",null,null,1,75,null,140550,126495,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25H","H",25,"25F",null,null,1,75,null,147200,132480,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30H","H",30,"30F",null,null,1,75,null,154000,138600,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35H","H",35,"35F",null,null,1,75,null,162500,146250,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39H","H",39,"39F",null,null,1,75,null,175000,157500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5I","I",5,"5F",null,null,1,75,null,122200,109980,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7I","I",7,"7F",null,null,1,75,null,125000,112500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10I","I",10,"10F",null,null,1,75,null,129150,116235,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15I","I",15,"15F",null,null,1,75,null,135000,121500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20I","I",20,"20F",null,null,1,75,null,140550,126495,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25I","I",25,"25F",null,null,1,75,null,147200,132480,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30I","I",30,"30F",null,null,1,75,null,154000,138600,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35I","I",35,"35F",null,null,1,75,null,162500,146250,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39I","I",39,"39F",null,null,1,75,null,175000,157500,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5J","J",5,"5F",null,null,1,75,null,122200,109980,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["7J","J",7,"7F",null,null,1,75,null,125000,112500,null,10,0,"available",null,"Perimeter unit facing outward per floor plan."],["10J","J",10,"10F",null,null,1,75,null,129150,116235,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["15J","J",15,"15F",null,null,1,75,null,135000,121500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20J","J",20,"20F",null,null,1,75,null,140550,126495,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25J","J",25,"25F",null,null,1,75,null,147200,132480,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30J","J",30,"30F",null,null,1,75,null,154000,138600,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["35J","J",35,"35F",null,null,1,75,null,162500,146250,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39J","J",39,"39F",null,null,1,75,null,175000,157500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["5L","L",5,"5F",null,null,1,60,null,97760,87984,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["7L","L",7,"7F",null,null,1,60,null,100000,90000,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["10L","L",10,"10F",null,null,1,60,null,103320,92988,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["15L","L",15,"15F",null,null,1,60,null,108000,97200,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20L","L",20,"20F",null,null,1,60,null,112440,101196,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25L","L",25,"25F",null,null,1,60,null,117760,105984,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30L","L",30,"30F",null,null,1,60,null,123200,110880,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["35L","L",35,"35F",null,null,1,60,null,130000,117000,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39L","L",39,"39F",null,null,1,60,null,140000,126000,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["5N","N",5,"5F",null,null,1,60,null,97760,87984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7N","N",7,"7F",null,null,1,60,null,100000,90000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10N","N",10,"10F",null,null,1,60,null,103320,92988,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15N","N",15,"15F",null,null,1,60,null,108000,97200,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20N","N",20,"20F",null,null,1,60,null,112440,101196,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25N","N",25,"25F",null,null,1,60,null,117760,105984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30N","N",30,"30F",null,null,1,60,null,123200,110880,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35N","N",35,"35F",null,null,1,60,null,130000,117000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39N","N",39,"39F",null,null,1,60,null,140000,126000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5O","O",5,"5F",null,null,1,60,null,97760,87984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7O","O",7,"7F",null,null,1,60,null,100000,90000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10O","O",10,"10F",null,null,1,60,null,103320,92988,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15O","O",15,"15F",null,null,1,60,null,108000,97200,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20O","O",20,"20F",null,null,1,60,null,112440,101196,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25O","O",25,"25F",null,null,1,60,null,117760,105984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30O","O",30,"30F",null,null,1,60,null,123200,110880,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35O","O",35,"35F",null,null,1,60,null,130000,117000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39O","O",39,"39F",null,null,1,60,null,140000,126000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5P","P",5,"5F",null,null,1,60,null,97760,87984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7P","P",7,"7F",null,null,1,60,null,100000,90000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10P","P",10,"10F",null,null,1,60,null,103320,92988,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15P","P",15,"15F",null,null,1,60,null,108000,97200,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20P","P",20,"20F",null,null,1,60,null,112440,101196,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25P","P",25,"25F",null,null,1,60,null,117760,105984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30P","P",30,"30F",null,null,1,60,null,123200,110880,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35P","P",35,"35F",null,null,1,60,null,130000,117000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39P","P",39,"39F",null,null,1,60,null,140000,126000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5Q","Q",5,"5F",null,null,1,60,null,97760,87984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7Q","Q",7,"7F",null,null,1,60,null,100000,90000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10Q","Q",10,"10F",null,null,1,60,null,103320,92988,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15Q","Q",15,"15F",null,null,1,60,null,108000,97200,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20Q","Q",20,"20F",null,null,1,60,null,112440,101196,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25Q","Q",25,"25F",null,null,1,60,null,117760,105984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30Q","Q",30,"30F",null,null,1,60,null,123200,110880,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35Q","Q",35,"35F",null,null,1,60,null,130000,117000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39Q","Q",39,"39F",null,null,1,60,null,140000,126000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5R","R",5,"5F",null,null,1,60,null,97760,87984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7R","R",7,"7F",null,null,1,60,null,100000,90000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10R","R",10,"10F",null,null,1,60,null,103320,92988,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15R","R",15,"15F",null,null,1,60,null,108000,97200,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20R","R",20,"20F",null,null,1,60,null,112440,101196,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["25R","R",25,"25F",null,null,1,60,null,117760,105984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30R","R",30,"30F",null,null,1,60,null,123200,110880,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35R","R",35,"35F",null,null,1,60,null,130000,117000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["39R","R",39,"39F",null,null,1,60,null,140000,126000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5S","S",5,"5F",null,null,1,60,null,97760,87984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["7S","S",7,"7F",null,null,1,60,null,100000,90000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["10S","S",10,"10F",null,null,1,60,null,103320,92988,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["15S","S",15,"15F",null,null,1,60,null,108000,97200,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["20S","S",20,"20F",null,null,1,60,null,112440,101196,null,10,0,"available",null,"Faces internal lightwell courtyard per floor plan."],["25S","S",25,"25F",null,null,1,60,null,117760,105984,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["30S","S",30,"30F",null,null,1,60,null,123200,110880,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["35S","S",35,"35F",null,null,1,60,null,130000,117000,null,10,0,"available",null,"Faces internal lightwell courtyard per floor plan."],["39S","S",39,"39F",null,null,1,60,null,140000,126000,null,10,0,"sold",null,"Faces internal lightwell courtyard per floor plan."],["5T","T",5,"5F",null,null,1,60,null,97760,87984,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["7T","T",7,"7F",null,null,1,60,null,100000,90000,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["10T","T",10,"10F",null,null,1,60,null,103320,92988,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["15T","T",15,"15F",null,null,1,60,null,108000,97200,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20T","T",20,"20F",null,null,1,60,null,112440,101196,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25T","T",25,"25F",null,null,1,60,null,117760,105984,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30T","T",30,"30F",null,null,1,60,null,123200,110880,null,10,0,"available",null,"Perimeter unit facing outward per floor plan."],["35T","T",35,"35F",null,null,1,60,null,130000,117000,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39T","T",39,"39F",null,null,1,60,null,140000,126000,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["5K","K",5,"5F",null,null,2,95,null,158860,142974,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["7K","K",7,"7F",null,null,2,95,null,162500,146250,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["10K","K",10,"10F",null,null,2,95,null,167895,151105,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["15K","K",15,"15F",null,null,2,95,null,175500,157950,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20K","K",20,"20F",null,null,2,95,null,182715,164443,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25K","K",25,"25F",null,null,2,95,null,191480,172332,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30K","K",30,"30F",null,null,2,95,null,200300,180270,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["35K","K",35,"35F",null,null,2,95,null,211350,190215,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39K","K",39,"39F",null,null,2,95,null,227500,204750,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20M","M",20,"20F",null,null,2,90,null,168660,151794,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25M","M",25,"25F",null,null,2,90,null,176640,158976,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30M","M",30,"30F",null,null,2,90,null,184800,166320,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["35M","M",35,"35F",null,null,2,90,null,195000,175500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39M","M",39,"39F",null,null,2,90,null,210000,189000,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["5A","A",5,"5F",null,null,3,130,null,219960,197964,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["7A","A",7,"7F",null,null,3,130,null,225000,202500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["10A","A",10,"10F",null,null,3,130,null,232470,209223,null,10,0,"available",null,"Perimeter unit facing outward per floor plan."],["15A","A",15,"15F",null,null,3,130,null,243000,218700,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20A","A",20,"20F",null,null,3,130,null,252990,227691,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25A","A",25,"25F",null,null,3,130,null,265200,238680,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30A","A",30,"30F",null,null,3,130,null,277200,249480,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["35A","A",35,"35F",null,null,3,130,null,292500,263250,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39A","A",39,"39F",null,null,3,130,null,315000,283500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["5C","C",5,"5F",null,null,4,190,null,312720,281448,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["7C","C",7,"7F",null,null,4,190,null,325000,292500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["10C","C",10,"10F",null,null,4,190,null,335730,302157,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["15C","C",15,"15F",null,null,4,190,null,351000,315900,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["20C","C",20,"20F",null,null,4,190,null,365430,328887,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["25C","C",25,"25F",null,null,4,190,null,376080,338472,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["30C","C",30,"30F",null,null,4,190,null,400000,360000,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["35C","C",35,"35F",null,null,4,190,null,422500,380250,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["39C","C",39,"39F",null,null,4,190,null,455000,409500,null,10,0,"sold",null,"Perimeter unit facing outward per floor plan."],["11H","H",11,"11F","Gatsby Type H","North Facing (Street 278)",1,75,50,130550,117495,null,10,0,"available",null,null],["11I","I",11,"11F","Gatsby Type I","North Facing (Street 278)",1,75,50,130550,117495,null,10,0,"available",null,null],["13H","H",13,"13F","Gatsby Type H","North Facing (Street 278)",1,75,50,132800,119520,null,10,0,"available",null,null],["13J","J",13,"13F","Gatsby Type J","North Facing (Street 278)",1,75,50,132800,119520,null,10,0,"available",null,null],["16I","I",16,"16F","Gatsby Type I","North Facing (Street 278)",1,75,50,136100,122490,null,10,0,"available",null,null],["27J","J",27,"27F","Gatsby Type J","North Facing (Street 278)",1,75,50,150000,135000,null,10,0,"available",null,null],["32J","J",32,"32F","Gatsby Type J","North Facing (Street 278)",1,75,50,157500,141750,null,10,0,"available",null,null],["36J","J",36,"36F","Gatsby Type J","North Facing (Street 278)",1,75,50,164150,147735,null,10,0,"sold",null,null],["8S","S",8,"8F","Gatsby Type S","South Facing (City View)",1,60,40,101120,91008,null,10,0,"available",null,null],["12R","R",12,"12F","Gatsby Type R","South Facing (City View)",1,60,40,105320,94788,null,10,0,"available",null,null],["13S","S",13,"13F","Gatsby Type S","South Facing (City View)",1,60,40,106240,95616,null,10,0,"available",null,null],["21R","R",21,"21F","Gatsby Type R","South Facing (City View)",1,60,40,113320,101988,null,10,0,"available",null,null],["22S","S",22,"22F","Gatsby Type S","South Facing (City View)",1,60,40,114440,102996,null,10,0,"available",null,null],["27S","S",27,"27F","Gatsby Type S","South Facing (City View)",1,60,40,120000,108000,null,10,0,"available",null,null],["6A","A",6,"6F","Gatsby Type A","South-East (Street 51)",3,130,90,222480,200232,null,10,0,"available",null,null],["9A","A",9,"9F","Gatsby Type A","South-East (Street 51)",3,130,90,230040,207036,null,10,0,"available",null,null],["14A","A",14,"14F","Gatsby Type A","South-East (Street 51)",3,130,90,241020,216918,null,10,0,"available",null,null],["32C","C",32,"32F","Gatsby Type C","North-East (Street 278 & 51)",4,190,130,409500,368550,null,10,0,"available",null,null],["34C","C",34,"34F","Gatsby Type C","North-East (Street 278 & 51)",4,190,130,418210,376389,null,10,0,"available",null,null]]}]},"ts10":{"p":{"projectId":"time-square-10","name":"Time Square 10","location":{"district":"Otres Beach / Mittapheap"},"projectDetails":{"handover":"Q4 2027"},"activePromotion":{"discountPercent":14,"cashRebateUsd":0,"standardPaymentPlan":{"bookingDepositUsd":1000,"downPaymentPercent":10,"constructionInstallmentPercentPerMonth":1,"constructionDurationMonths":45,"handoverBalancePercent":45}}},"t":[{"h":{"typeName":"Ocean Diamond & Gold Residences","bedrooms":3,"grossAreaSqm":140},"u":[["7B1","B1",7,"7F",null,"Ocean View (Otres Beach)",3,140,105,169013,145351,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["8B1","B1",8,"8F",null,"Ocean View (Otres Beach)",3,140,105,171549,147532,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["10B1","B1",10,"10F",null,"Ocean View (Otres Beach)",3,140,105,176400,151704,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["6B2","B2",6,"6F",null,"Ocean View (Otres Beach)",3,140,105,166587,143265,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["7B2","B2",7,"7F",null,"Ocean View (Otres Beach)",3,140,105,169013,145351,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["10B2","B2",10,"10F",null,"Ocean View (Otres Beach)",3,140,105,176400,151704,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["11B2","B2",11,"11F",null,"Ocean View (Otres Beach)",3,140,105,178825,153790,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["16B2","B2",16,"16F",null,"Ocean View (Otres Beach)",3,140,105,191063,164314,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["20B2","B2",20,"20F",null,"Ocean View (Otres Beach)",3,140,105,198450,170667,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["25B2","B2",25,"25F",null,"Ocean View (Otres Beach)",3,140,105,204624,175977,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["7B3","B3",7,"7F",null,"Ocean View (Otres Beach)",3,140,105,169013,145351,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["9B3","B3",9,"9F",null,"Ocean View (Otres Beach)",3,140,105,173974,149618,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["11B3","B3",11,"11F",null,"Ocean View (Otres Beach)",3,140,105,178825,153790,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["16B3","B3",16,"16F",null,"Ocean View (Otres Beach)",3,140,105,191063,164314,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["21B3","B3",21,"21F",null,"Ocean View (Otres Beach)",3,140,105,199662,171709,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["25B3","B3",25,"25F",null,"Ocean View (Otres Beach)",3,140,105,204624,175977,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (140 sqm)."],["17C2","C2",17,"17F",null,"Ocean View (Otres Beach)",2,100,75,138285,118925,null,14,0,"available",null,"Time Square 10 2-Bed Oceanfront residence (100 sqm)."],["6C5","C5",6,"6F",null,"Ocean View (Otres Beach)",2,100,75,118991,102332,null,14,0,"available",null,"Time Square 10 2-Bed Oceanfront residence (100 sqm)."],["7C5","C5",7,"7F",null,"Ocean View (Otres Beach)",2,100,75,120723,103822,null,14,0,"available",null,"Time Square 10 2-Bed Oceanfront residence (100 sqm)."],["9C5","C5",9,"9F",null,"Ocean View (Otres Beach)",2,100,75,124267,106870,null,14,0,"available",null,"Time Square 10 2-Bed Oceanfront residence (100 sqm)."],["15C5","C5",15,"15F",null,"Ocean View (Otres Beach)",2,100,75,134741,115877,null,14,0,"available",null,"Time Square 10 2-Bed Oceanfront residence (100 sqm)."],["26L2","L2",26,"26F",null,"Mountain & Park View",2,78,58,112032,96348,null,14,0,"available",null,"Time Square 10 2-Bed Oceanfront residence (78 sqm)."],["6K1","K1",6,"6F",null,"Mountain & Park View",2,90,67,108929,93679,null,14,0,"available",null,"Time Square 10 2-Bed Oceanfront residence (90 sqm)."],["17K1","K1",17,"17F",null,"Mountain & Park View",2,90,67,122047,104960,null,14,0,"available",null,"Time Square 10 2-Bed Oceanfront residence (90 sqm)."],["6J1","J1",6,"6F",null,"Mountain & Park View",3,113,85,131911,113443,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["8J1","J1",8,"8F",null,"Mountain & Park View",3,113,85,133875,115133,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["11J1","J1",11,"11F",null,"Mountain & Park View",3,113,85,139854,120274,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["15J1","J1",15,"15F",null,"Mountain & Park View",3,113,85,145745,125341,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["20J1","J1",20,"20F",null,"Mountain & Park View",3,113,85,150743,129639,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["27J1","J1",27,"27F",null,"Mountain & Park View",3,113,85,157704,135625,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["29J1","J1",29,"29F",null,"Mountain & Park View",3,113,85,160650,138159,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["15J2","J2",15,"15F",null,"Mountain & Park View",3,113,85,145745,125341,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["16J2","J2",16,"16F",null,"Mountain & Park View",3,113,85,146727,126185,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["20J2","J2",20,"20F",null,"Mountain & Park View",3,113,85,150743,129639,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["25J2","J2",25,"25F",null,"Mountain & Park View",3,113,85,155652,133861,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."],["27J2","J2",27,"27F",null,"Mountain & Park View",3,113,85,157704,135625,null,14,0,"available",null,"Time Square 10 3-Bed Oceanfront residence (113 sqm)."]]}]},"ts11":{"p":{"projectId":"time-square-11","name":"Time Square 11 (Time Castle XI)","location":{"district":"Boeung Keng Kang 3 (BKK3)"},"projectDetails":{"handover":"Q4 2027"},"activePromotion":{"discountPercent":10,"cashRebateUsd":0,"standardPaymentPlan":{"bookingDepositUsd":1000,"downPaymentPercent":10,"constructionInstallmentPercentPerMonth":1,"constructionDurationMonths":35,"handoverBalancePercent":55}}},"t":[{"h":{"typeName":"Time Castle XI Residences","bedrooms":1,"grossAreaSqm":45},"u":[["7A1","A1",7,"7F",null,"North-West Corner (St 113)",2,75,56,96580,86922,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["7A2","A2",7,"7F",null,"South-West Corner (St 113)",2,75,56,96580,86922,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["7A3","A3",7,"7F",null,"South-East Corner (St 390)",2,75,56,96580,86922,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["7A5","A5",7,"7F",null,"North-East Corner",2,75,56,96580,86922,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["7B1","B1",7,"7F",null,"West Facing (Street 113)",1,50,36,63216,56894,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["7B2","B2",7,"7F",null,"West Facing (Street 113)",1,50,36,63216,56894,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["7B3","B3",7,"7F",null,"West Facing (Street 113)",1,50,36,63216,56894,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["7C1","C1",7,"7F",null,"South Facing (Street 390)",1,45,33,57948,52153,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["7C2","C2",7,"7F",null,"East Facing",1,45,33,57948,52153,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["7C3","C3",7,"7F",null,"East Facing",1,45,33,57948,52153,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["7C5","C5",7,"7F",null,"North Facing",1,45,33,57948,52153,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["7D","D",7,"7F",null,"East Facing",1,38,28,49168,44251,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["8A1","A1",8,"8F",null,"North-West Corner (St 113)",2,75,56,96855,87170,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["8A2","A2",8,"8F",null,"South-West Corner (St 113)",2,75,56,96855,87170,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["8A3","A3",8,"8F",null,"South-East Corner (St 390)",2,75,56,96855,87170,null,10,0,"available",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["8A5","A5",8,"8F",null,"North-East Corner",2,75,56,96855,87170,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["8B1","B1",8,"8F",null,"West Facing (Street 113)",1,50,36,63396,57056,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["8B2","B2",8,"8F",null,"West Facing (Street 113)",1,50,36,63396,57056,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["8B3","B3",8,"8F",null,"West Facing (Street 113)",1,50,36,63396,57056,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["8C1","C1",8,"8F",null,"South Facing (Street 390)",1,45,33,58113,52302,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["8C2","C2",8,"8F",null,"East Facing",1,45,33,58113,52302,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["8C3","C3",8,"8F",null,"East Facing",1,45,33,58113,52302,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["8C5","C5",8,"8F",null,"North Facing",1,45,33,58113,52302,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["8D","D",8,"8F",null,"East Facing",1,38,28,49308,44377,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["9A1","A1",9,"9F",null,"North-West Corner (St 113)",2,75,56,97185,87467,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["9A2","A2",9,"9F",null,"South-West Corner (St 113)",2,75,56,97185,87467,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["9A3","A3",9,"9F",null,"South-East Corner (St 390)",2,75,56,97185,87467,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["9A5","A5",9,"9F",null,"North-East Corner",2,75,56,97185,87467,null,10,0,"available",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["9B1","B1",9,"9F",null,"West Facing (Street 113)",1,50,36,63612,57251,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["9B2","B2",9,"9F",null,"West Facing (Street 113)",1,50,36,63612,57251,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["9B3","B3",9,"9F",null,"West Facing (Street 113)",1,50,36,63612,57251,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["9C1","C1",9,"9F",null,"South Facing (Street 390)",1,45,33,58311,52480,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["9C2","C2",9,"9F",null,"East Facing",1,45,33,58311,52480,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["9C3","C3",9,"9F",null,"East Facing",1,45,33,58311,52480,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["9C5","C5",9,"9F",null,"North Facing",1,45,33,58311,52479,null,10,0,"available",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["9D","D",9,"9F",null,"East Facing",1,38,28,49476,44528,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["10A1","A1",10,"10F",null,"North-West Corner (St 113)",2,75,56,97460,87714,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["10A2","A2",10,"10F",null,"South-West Corner (St 113)",2,75,56,97460,87714,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["10A3","A3",10,"10F",null,"South-East Corner (St 390)",2,75,56,97460,87714,null,10,0,"available",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["10A5","A5",10,"10F",null,"North-East Corner",2,75,56,97460,87714,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["10B1","B1",10,"10F",null,"West Facing (Street 113)",1,50,36,63792,57413,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["10B2","B2",10,"10F",null,"West Facing (Street 113)",1,50,36,63792,57413,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["10B3","B3",10,"10F",null,"West Facing (Street 113)",1,50,36,63792,57413,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["10C1","C1",10,"10F",null,"South Facing (Street 390)",1,45,33,58476,52628,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["10C2","C2",10,"10F",null,"East Facing",1,45,33,58476,52628,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["10C3","C3",10,"10F",null,"East Facing",1,45,33,58476,52628,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["10C5","C5",10,"10F",null,"North Facing",1,45,33,58476,52628,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["10D","D",10,"10F",null,"East Facing",1,38,28,49616,44654,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["11A1","A1",11,"11F",null,"North-West Corner (St 113)",2,75,56,97790,88011,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["11A2","A2",11,"11F",null,"South-West Corner (St 113)",2,75,56,97790,88011,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["11A3","A3",11,"11F",null,"South-East Corner (St 390)",2,75,56,97790,88011,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["11A5","A5",11,"11F",null,"North-East Corner",2,75,56,97790,88011,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["11B1","B1",11,"11F",null,"West Facing (Street 113)",1,50,36,64008,57607,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["11B2","B2",11,"11F",null,"West Facing (Street 113)",1,50,36,64008,57607,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["11B3","B3",11,"11F",null,"West Facing (Street 113)",1,50,36,64008,57607,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["11C1","C1",11,"11F",null,"South Facing (Street 390)",1,45,33,58674,52807,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["11C2","C2",11,"11F",null,"East Facing",1,45,33,58674,52807,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["11C3","C3",11,"11F",null,"East Facing",1,45,33,58674,52807,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["11C5","C5",11,"11F",null,"North Facing",1,45,33,58674,52807,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["11D","D",11,"11F",null,"East Facing",1,38,28,49784,44806,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["12A1","A1",12,"12F",null,"North-West Corner (St 113)",2,75,56,98065,88259,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["12A2","A2",12,"12F",null,"South-West Corner (St 113)",2,75,56,98065,88259,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["12A3","A3",12,"12F",null,"South-East Corner (St 390)",2,75,56,98065,88259,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["12A5","A5",12,"12F",null,"North-East Corner",2,75,56,98065,88259,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["12B1","B1",12,"12F",null,"West Facing (Street 113)",1,50,36,64188,57769,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["12B2","B2",12,"12F",null,"West Facing (Street 113)",1,50,36,64188,57769,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["12B3","B3",12,"12F",null,"West Facing (Street 113)",1,50,36,64188,57769,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["12C1","C1",12,"12F",null,"South Facing (Street 390)",1,45,33,58839,52955,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["12C2","C2",12,"12F",null,"East Facing",1,45,33,58839,52955,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["12C3","C3",12,"12F",null,"East Facing",1,45,33,58839,52955,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["12C5","C5",12,"12F",null,"North Facing",1,45,33,58839,52955,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["12D","D",12,"12F",null,"East Facing",1,38,28,49924,44932,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["13A1","A1",13,"13F",null,"North-West Corner (St 113)",2,75,56,98395,88556,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["13A2","A2",13,"13F",null,"South-West Corner (St 113)",2,75,56,98395,88556,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["13A3","A3",13,"13F",null,"South-East Corner (St 390)",2,75,56,98395,88556,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["13A5","A5",13,"13F",null,"North-East Corner",2,75,56,98395,88556,null,10,0,"available",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["13B1","B1",13,"13F",null,"West Facing (Street 113)",1,50,36,64404,57964,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["13B2","B2",13,"13F",null,"West Facing (Street 113)",1,50,36,64404,57964,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["13B3","B3",13,"13F",null,"West Facing (Street 113)",1,50,36,64404,57964,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["13C1","C1",13,"13F",null,"South Facing (Street 390)",1,45,33,59037,53133,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["13C2","C2",13,"13F",null,"East Facing",1,45,33,59037,53133,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["13C3","C3",13,"13F",null,"East Facing",1,45,33,59037,53133,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["13C5","C5",13,"13F",null,"North Facing",1,45,33,59037,53133,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["13D","D",13,"13F",null,"East Facing",1,38,28,50092,45083,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["14A1","A1",14,"14F",null,"North-West Corner (St 113)",2,75,56,98670,88803,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["14A2","A2",14,"14F",null,"South-West Corner (St 113)",2,75,56,98670,88803,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["14A3","A3",14,"14F",null,"South-East Corner (St 390)",2,75,56,98670,88803,null,10,0,"available",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["14A5","A5",14,"14F",null,"North-East Corner",2,75,56,98670,88803,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["14B1","B1",14,"14F",null,"West Facing (Street 113)",1,50,36,64584,58126,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["14B2","B2",14,"14F",null,"West Facing (Street 113)",1,50,36,64584,58126,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["14B3","B3",14,"14F",null,"West Facing (Street 113)",1,50,36,64584,58126,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["14C1","C1",14,"14F",null,"South Facing (Street 390)",1,45,33,59202,53282,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["14C2","C2",14,"14F",null,"East Facing",1,45,33,59202,53282,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["14C3","C3",14,"14F",null,"East Facing",1,45,33,59202,53282,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["14C5","C5",14,"14F",null,"North Facing",1,45,33,59202,53282,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["14D","D",14,"14F",null,"East Facing",1,38,28,50232,45209,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["15A1","A1",15,"15F",null,"North-West Corner (St 113)",2,75,56,99000,89100,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["15A2","A2",15,"15F",null,"South-West Corner (St 113)",2,75,56,99000,89100,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["15A3","A3",15,"15F",null,"South-East Corner (St 390)",2,75,56,99000,89100,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["15A5","A5",15,"15F",null,"North-East Corner",2,75,56,99000,89100,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["15B1","B1",15,"15F",null,"West Facing (Street 113)",1,50,36,64800,58320,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["15B2","B2",15,"15F",null,"West Facing (Street 113)",1,50,36,64800,58320,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["15B3","B3",15,"15F",null,"West Facing (Street 113)",1,50,36,64800,58320,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["15C1","C1",15,"15F",null,"South Facing (Street 390)",1,45,33,59400,53460,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["15C2","C2",15,"15F",null,"East Facing",1,45,33,59400,53460,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["15C3","C3",15,"15F",null,"East Facing",1,45,33,59400,53460,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["15C5","C5",15,"15F",null,"North Facing",1,45,33,59400,53460,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["15D","D",15,"15F",null,"East Facing",1,38,28,50400,45360,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["15S5","S5",15,"15F",null,"South-West Corner (St 113 & 390)",1,40,30,55440,49896,null,10,0,"available",null,"Time Castle XI Special Layout Type S5 (40㎡ G / 30㎡ N · South-West Corner (St 113 & 390))."],["16A1","A1",16,"16F",null,"North-West Corner (St 113)",2,75,56,99330,89397,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["16A2","A2",16,"16F",null,"South-West Corner (St 113)",2,75,56,99330,89397,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["16A3","A3",16,"16F",null,"South-East Corner (St 390)",2,75,56,99330,89397,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["16A5","A5",16,"16F",null,"North-East Corner",2,75,56,99330,89397,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["16B1","B1",16,"16F",null,"West Facing (Street 113)",1,50,36,65016,58514,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["16B2","B2",16,"16F",null,"West Facing (Street 113)",1,50,36,65016,58514,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["16B3","B3",16,"16F",null,"West Facing (Street 113)",1,50,36,65016,58514,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["16C1","C1",16,"16F",null,"South Facing (Street 390)",1,45,33,59598,53638,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["16C2","C2",16,"16F",null,"East Facing",1,45,33,59598,53638,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["16C3","C3",16,"16F",null,"East Facing",1,45,33,59598,53638,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["16C5","C5",16,"16F",null,"North Facing",1,45,33,59598,53638,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["16D","D",16,"16F",null,"East Facing",1,38,28,50568,45511,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["17A1","A1",17,"17F",null,"North-West Corner (St 113)",2,75,56,99605,89645,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["17A2","A2",17,"17F",null,"South-West Corner (St 113)",2,75,56,99605,89645,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["17A3","A3",17,"17F",null,"South-East Corner (St 390)",2,75,56,99605,89645,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["17A5","A5",17,"17F",null,"North-East Corner",2,75,56,99605,89645,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["17B1","B1",17,"17F",null,"West Facing (Street 113)",1,50,36,65196,58676,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["17B2","B2",17,"17F",null,"West Facing (Street 113)",1,50,36,65196,58676,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["17B3","B3",17,"17F",null,"West Facing (Street 113)",1,50,36,65196,58676,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["17C1","C1",17,"17F",null,"South Facing (Street 390)",1,45,33,59763,53787,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["17C2","C2",17,"17F",null,"East Facing",1,45,33,59763,53787,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["17C3","C3",17,"17F",null,"East Facing",1,45,33,59763,53787,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["17C5","C5",17,"17F",null,"North Facing",1,45,33,59763,53787,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["17D","D",17,"17F",null,"East Facing",1,38,28,50708,45637,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["18A1","A1",18,"18F",null,"North-West Corner (St 113)",2,75,56,99935,89942,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["18A2","A2",18,"18F",null,"South-West Corner (St 113)",2,75,56,99935,89942,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["18A3","A3",18,"18F",null,"South-East Corner (St 390)",2,75,56,99935,89942,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["18A5","A5",18,"18F",null,"North-East Corner",2,75,56,99935,89942,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["18B1","B1",18,"18F",null,"West Facing (Street 113)",1,50,36,65412,58871,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["18B2","B2",18,"18F",null,"West Facing (Street 113)",1,50,36,65412,58871,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["18B3","B3",18,"18F",null,"West Facing (Street 113)",1,50,36,65412,58871,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["18C1","C1",18,"18F",null,"South Facing (Street 390)",1,45,33,59961,53965,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["18C2","C2",18,"18F",null,"East Facing",1,45,33,59961,53965,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["18C3","C3",18,"18F",null,"East Facing",1,45,33,59961,53965,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["18C5","C5",18,"18F",null,"North Facing",1,45,33,59961,53965,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["18D","D",18,"18F",null,"East Facing",1,38,28,50876,45788,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["19A1","A1",19,"19F",null,"North-West Corner (St 113)",2,75,56,100210,90189,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["19A2","A2",19,"19F",null,"South-West Corner (St 113)",2,75,56,100210,90189,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["19A3","A3",19,"19F",null,"South-East Corner (St 390)",2,75,56,100210,90189,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["19A5","A5",19,"19F",null,"North-East Corner",2,75,56,100210,90189,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["19B1","B1",19,"19F",null,"West Facing (Street 113)",1,50,36,65592,59033,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["19B2","B2",19,"19F",null,"West Facing (Street 113)",1,50,36,65592,59033,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["19B3","B3",19,"19F",null,"West Facing (Street 113)",1,50,36,65592,59033,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["19C1","C1",19,"19F",null,"South Facing (Street 390)",1,45,33,60126,54113,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["19C2","C2",19,"19F",null,"East Facing",1,45,33,60126,54113,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["19C3","C3",19,"19F",null,"East Facing",1,45,33,60126,54113,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["19C5","C5",19,"19F",null,"North Facing",1,45,33,60126,54113,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["19D","D",19,"19F",null,"East Facing",1,38,28,51016,45914,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["20A1","A1",20,"20F",null,"North-West Corner (St 113)",2,75,56,100540,90486,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["20A2","A2",20,"20F",null,"South-West Corner (St 113)",2,75,56,100540,90486,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["20A3","A3",20,"20F",null,"South-East Corner (St 390)",2,75,56,100540,90486,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["20A5","A5",20,"20F",null,"North-East Corner",2,75,56,100540,90486,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["20B1","B1",20,"20F",null,"West Facing (Street 113)",1,50,36,65808,59227,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["20B2","B2",20,"20F",null,"West Facing (Street 113)",1,50,36,65808,59227,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["20B3","B3",20,"20F",null,"West Facing (Street 113)",1,50,36,65808,59227,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["20C1","C1",20,"20F",null,"South Facing (Street 390)",1,45,33,60324,54292,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["20C2","C2",20,"20F",null,"East Facing",1,45,33,60324,54292,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["20C3","C3",20,"20F",null,"East Facing",1,45,33,60324,54292,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["20C5","C5",20,"20F",null,"North Facing",1,45,33,60324,54292,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["20D","D",20,"20F",null,"East Facing",1,38,28,51184,46066,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["21A1","A1",21,"21F",null,"North-West Corner (St 113)",2,75,56,100815,90734,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["21A2","A2",21,"21F",null,"South-West Corner (St 113)",2,75,56,100815,90734,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["21A3","A3",21,"21F",null,"South-East Corner (St 390)",2,75,56,100815,90734,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["21A5","A5",21,"21F",null,"North-East Corner",2,75,56,100815,90734,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["21B1","B1",21,"21F",null,"West Facing (Street 113)",1,50,36,65988,59389,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["21B2","B2",21,"21F",null,"West Facing (Street 113)",1,50,36,65988,59389,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["21B3","B3",21,"21F",null,"West Facing (Street 113)",1,50,36,65988,59389,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["21C1","C1",21,"21F",null,"South Facing (Street 390)",1,45,33,60489,54440,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["21C2","C2",21,"21F",null,"East Facing",1,45,33,60489,54440,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["21C3","C3",21,"21F",null,"East Facing",1,45,33,60489,54440,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["21C5","C5",21,"21F",null,"North Facing",1,45,33,60489,54440,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["21D","D",21,"21F",null,"East Facing",1,38,28,51324,46192,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["22A1","A1",22,"22F",null,"North-West Corner (St 113)",2,75,56,102080,91872,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["22A2","A2",22,"22F",null,"South-West Corner (St 113)",2,75,56,102080,91872,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["22A3","A3",22,"22F",null,"South-East Corner (St 390)",2,75,56,102080,91872,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["22A5","A5",22,"22F",null,"North-East Corner",2,75,56,102080,91872,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["22B1","B1",22,"22F",null,"West Facing (Street 113)",1,50,36,66816,60134,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["22B2","B2",22,"22F",null,"West Facing (Street 113)",1,50,36,66816,60134,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["22B3","B3",22,"22F",null,"West Facing (Street 113)",1,50,36,66816,60134,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["22C1","C1",22,"22F",null,"South Facing (Street 390)",1,45,33,61248,55123,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["22C2","C2",22,"22F",null,"East Facing",1,45,33,61248,55123,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["22C3","C3",22,"22F",null,"East Facing",1,45,33,61248,55123,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["22C5","C5",22,"22F",null,"North Facing",1,45,33,61248,55123,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["22D","D",22,"22F",null,"East Facing",1,38,28,51968,46771,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["23A1","A1",23,"23F",null,"North-West Corner (St 113)",2,75,56,103290,92961,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["23A2","A2",23,"23F",null,"South-West Corner (St 113)",2,75,56,103290,92961,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["23A3","A3",23,"23F",null,"South-East Corner (St 390)",2,75,56,103290,92961,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["23A5","A5",23,"23F",null,"North-East Corner",2,75,56,103290,92961,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["23B1","B1",23,"23F",null,"West Facing (Street 113)",1,50,36,67608,60847,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["23B2","B2",23,"23F",null,"West Facing (Street 113)",1,50,36,67608,60847,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["23B3","B3",23,"23F",null,"West Facing (Street 113)",1,50,36,67608,60847,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["23C1","C1",23,"23F",null,"South Facing (Street 390)",1,45,33,61974,55777,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["23C2","C2",23,"23F",null,"East Facing",1,45,33,61974,55777,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["23C3","C3",23,"23F",null,"East Facing",1,45,33,61974,55777,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["23C5","C5",23,"23F",null,"North Facing",1,45,33,61974,55777,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["23D","D",23,"23F",null,"East Facing",1,38,28,52584,47326,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["24A1","A1",24,"24F",null,"North-West Corner (St 113)",2,75,56,104500,94050,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["24A2","A2",24,"24F",null,"South-West Corner (St 113)",2,75,56,104500,94050,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["24A3","A3",24,"24F",null,"South-East Corner (St 390)",2,75,56,104500,94050,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["24A5","A5",24,"24F",null,"North-East Corner",2,75,56,104500,94050,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["24B1","B1",24,"24F",null,"West Facing (Street 113)",1,50,36,68400,61560,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["24B2","B2",24,"24F",null,"West Facing (Street 113)",1,50,36,68400,61560,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["24B3","B3",24,"24F",null,"West Facing (Street 113)",1,50,36,68400,61560,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["24C1","C1",24,"24F",null,"South Facing (Street 390)",1,45,33,62700,56430,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["24C2","C2",24,"24F",null,"East Facing",1,45,33,62700,56430,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["24C3","C3",24,"24F",null,"East Facing",1,45,33,62700,56430,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["24C5","C5",24,"24F",null,"North Facing",1,45,33,62700,56430,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["24D","D",24,"24F",null,"East Facing",1,38,28,53200,47880,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["25A1","A1",25,"25F",null,"North-West Corner (St 113)",2,75,56,105710,95139,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["25A2","A2",25,"25F",null,"South-West Corner (St 113)",2,75,56,105710,95139,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["25A3","A3",25,"25F",null,"South-East Corner (St 390)",2,75,56,105710,95139,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["25A5","A5",25,"25F",null,"North-East Corner",2,75,56,105710,95139,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["25B1","B1",25,"25F",null,"West Facing (Street 113)",1,50,36,69192,62273,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["25B2","B2",25,"25F",null,"West Facing (Street 113)",1,50,36,69192,62273,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["25B3","B3",25,"25F",null,"West Facing (Street 113)",1,50,36,69192,62273,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["25C1","C1",25,"25F",null,"South Facing (Street 390)",1,45,33,63426,57083,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["25C2","C2",25,"25F",null,"East Facing",1,45,33,63426,57083,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["25C3","C3",25,"25F",null,"East Facing",1,45,33,63426,57083,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["25C5","C5",25,"25F",null,"North Facing",1,45,33,63426,57083,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["25D","D",25,"25F",null,"East Facing",1,38,28,53816,48434,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["26A1","A1",26,"26F",null,"North-West Corner (St 113)",2,75,56,106920,96228,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["26A2","A2",26,"26F",null,"South-West Corner (St 113)",2,75,56,106920,96228,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["26A3","A3",26,"26F",null,"South-East Corner (St 390)",2,75,56,106920,96228,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["26A5","A5",26,"26F",null,"North-East Corner",2,75,56,106920,96228,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["26B1","B1",26,"26F",null,"West Facing (Street 113)",1,50,36,69984,62986,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["26B2","B2",26,"26F",null,"West Facing (Street 113)",1,50,36,69984,62986,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["26B3","B3",26,"26F",null,"West Facing (Street 113)",1,50,36,69984,62986,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["26C1","C1",26,"26F",null,"South Facing (Street 390)",1,45,33,64152,57737,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["26C2","C2",26,"26F",null,"East Facing",1,45,33,64152,57737,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["26C3","C3",26,"26F",null,"East Facing",1,45,33,64152,57737,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["26C5","C5",26,"26F",null,"North Facing",1,45,33,64152,57737,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["26D","D",26,"26F",null,"East Facing",1,38,28,52892,47603,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["27A1","A1",27,"27F",null,"North-West Corner (St 113)",2,75,56,108185,97367,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["27A2","A2",27,"27F",null,"South-West Corner (St 113)",2,75,56,108185,97367,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["27A3","A3",27,"27F",null,"South-East Corner (St 390)",2,75,56,108185,97367,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["27A5","A5",27,"27F",null,"North-East Corner",2,75,56,108185,97367,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["27B1","B1",27,"27F",null,"West Facing (Street 113)",1,50,36,70812,63731,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["27B2","B2",27,"27F",null,"West Facing (Street 113)",1,50,36,70812,63731,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["27B3","B3",27,"27F",null,"West Facing (Street 113)",1,50,36,70812,63731,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["27C1","C1",27,"27F",null,"South Facing (Street 390)",1,45,33,64911,58420,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["27C2","C2",27,"27F",null,"East Facing",1,45,33,64911,58420,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["27C3","C3",27,"27F",null,"East Facing",1,45,33,64911,58420,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["27C5","C5",27,"27F",null,"North Facing",1,45,33,64911,58420,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["27D","D",27,"27F",null,"East Facing",1,38,28,53508,48157,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["28A1","A1",28,"28F",null,"North-West Corner (St 113)",2,75,56,109395,98456,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["28A2","A2",28,"28F",null,"South-West Corner (St 113)",2,75,56,109395,98456,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["28A3","A3",28,"28F",null,"South-East Corner (St 390)",2,75,56,109395,98456,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["28A5","A5",28,"28F",null,"North-East Corner",2,75,56,109395,98456,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["28B1","B1",28,"28F",null,"West Facing (Street 113)",1,50,36,71604,64444,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["28B2","B2",28,"28F",null,"West Facing (Street 113)",1,50,36,71604,64444,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["28B3","B3",28,"28F",null,"West Facing (Street 113)",1,50,36,71604,64444,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["28C1","C1",28,"28F",null,"South Facing (Street 390)",1,45,33,65637,59073,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["28C2","C2",28,"28F",null,"East Facing",1,45,33,65637,59073,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["28C3","C3",28,"28F",null,"East Facing",1,45,33,65637,59073,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["28C5","C5",28,"28F",null,"North Facing",1,45,33,65637,59073,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["28D","D",28,"28F",null,"East Facing",1,38,28,54124,48712,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["29A1","A1",29,"29F",null,"North-West Corner (St 113)",2,75,56,110605,99545,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["29A2","A2",29,"29F",null,"South-West Corner (St 113)",2,75,56,110605,99545,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["29A3","A3",29,"29F",null,"South-East Corner (St 390)",2,75,56,110605,99545,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["29A5","A5",29,"29F",null,"North-East Corner",2,75,56,110605,99545,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["29B1","B1",29,"29F",null,"West Facing (Street 113)",1,50,36,72396,65156,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["29B2","B2",29,"29F",null,"West Facing (Street 113)",1,50,36,72396,65156,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["29B3","B3",29,"29F",null,"West Facing (Street 113)",1,50,36,72396,65156,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["29C1","C1",29,"29F",null,"South Facing (Street 390)",1,45,33,66363,59727,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["29C2","C2",29,"29F",null,"East Facing",1,45,33,66363,59727,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["29C3","C3",29,"29F",null,"East Facing",1,45,33,66363,59727,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["29C5","C5",29,"29F",null,"North Facing",1,45,33,66363,59727,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["29D","D",29,"29F",null,"East Facing",1,38,28,54768,49291,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["30A1","A1",30,"30F",null,"North-West Corner (St 113)",2,75,56,111815,100634,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["30A2","A2",30,"30F",null,"South-West Corner (St 113)",2,75,56,111815,100634,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["30A3","A3",30,"30F",null,"South-East Corner (St 390)",2,75,56,111815,100634,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["30A5","A5",30,"30F",null,"North-East Corner",2,75,56,111815,100634,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["30B1","B1",30,"30F",null,"West Facing (Street 113)",1,50,36,73188,65869,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["30B2","B2",30,"30F",null,"West Facing (Street 113)",1,50,36,73188,65869,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["30B3","B3",30,"30F",null,"West Facing (Street 113)",1,50,36,73188,65869,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["30C1","C1",30,"30F",null,"South Facing (Street 390)",1,45,33,67089,60380,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["30C2","C2",30,"30F",null,"East Facing",1,45,33,67089,60380,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["30C3","C3",30,"30F",null,"East Facing",1,45,33,67089,60380,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["30C5","C5",30,"30F",null,"North Facing",1,45,33,67089,60380,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["30D","D",30,"30F",null,"East Facing",1,38,28,55384,49846,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["31A1","A1",31,"31F",null,"North-West Corner (St 113)",2,75,56,113080,101772,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["31A2","A2",31,"31F",null,"South-West Corner (St 113)",2,75,56,113080,101772,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["31A3","A3",31,"31F",null,"South-East Corner (St 390)",2,75,56,113080,101772,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["31A5","A5",31,"31F",null,"North-East Corner",2,75,56,113080,101772,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["31B1","B1",31,"31F",null,"West Facing (Street 113)",1,50,36,74016,66614,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["31B2","B2",31,"31F",null,"West Facing (Street 113)",1,50,36,74016,66614,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["31B3","B3",31,"31F",null,"West Facing (Street 113)",1,50,36,74016,66614,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["31C1","C1",31,"31F",null,"South Facing (Street 390)",1,45,33,67848,61063,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["31C2","C2",31,"31F",null,"East Facing",1,45,33,67848,61063,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["31C3","C3",31,"31F",null,"East Facing",1,45,33,67848,61063,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["31C5","C5",31,"31F",null,"North Facing",1,45,33,67848,61063,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["31D","D",31,"31F",null,"East Facing",1,38,28,55692,50123,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["32A1","A1",32,"32F",null,"North-West Corner (St 113)",2,75,56,114290,102861,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["32A2","A2",32,"32F",null,"South-West Corner (St 113)",2,75,56,114290,102861,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["32A3","A3",32,"32F",null,"South-East Corner (St 390)",2,75,56,114290,102861,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["32A5","A5",32,"32F",null,"North-East Corner",2,75,56,114290,102861,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["32B1","B1",32,"32F",null,"West Facing (Street 113)",1,50,36,74808,67327,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["32B2","B2",32,"32F",null,"West Facing (Street 113)",1,50,36,74808,67327,null,10,0,"available",null,"Last Units Special Release: $74,808 -> $67,327 Net (10% Off)"],["32B3","B3",32,"32F",null,"West Facing (Street 113)",1,50,36,74808,67327,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["32C1","C1",32,"32F",null,"South Facing (Street 390)",1,45,33,68574,61717,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["32C2","C2",32,"32F",null,"East Facing",1,45,33,68574,61717,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["32C3","C3",32,"32F",null,"East Facing",1,45,33,68574,61717,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["32C5","C5",32,"32F",null,"North Facing",1,45,33,68574,61717,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["32D","D",32,"32F",null,"East Facing",1,38,28,56000,50400,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["33A1","A1",33,"33F",null,"North-West Corner (St 113)",2,75,56,115500,103950,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["33A2","A2",33,"33F",null,"South-West Corner (St 113)",2,75,56,115500,103950,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["33A3","A3",33,"33F",null,"South-East Corner (St 390)",2,75,56,115500,103950,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["33A5","A5",33,"33F",null,"North-East Corner",2,75,56,115500,103950,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["33B1","B1",33,"33F",null,"West Facing (Street 113)",1,50,36,75600,68040,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["33B2","B2",33,"33F",null,"West Facing (Street 113)",1,50,36,75600,68040,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["33B3","B3",33,"33F",null,"West Facing (Street 113)",1,50,36,75600,68040,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["33C1","C1",33,"33F",null,"South Facing (Street 390)",1,45,33,69300,62370,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["33C2","C2",33,"33F",null,"East Facing",1,45,33,69300,62370,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["33C3","C3",33,"33F",null,"East Facing",1,45,33,69300,62370,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["33C5","C5",33,"33F",null,"North Facing",1,45,33,69300,62370,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["33D","D",33,"33F",null,"East Facing",1,38,28,56308,50677,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["34A1","A1",34,"34F",null,"North-West Corner (St 113)",2,75,56,116600,104940,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["34A2","A2",34,"34F",null,"South-West Corner (St 113)",2,75,56,116600,104940,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["34A3","A3",34,"34F",null,"South-East Corner (St 390)",2,75,56,116600,104940,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["34A5","A5",34,"34F",null,"North-East Corner",2,75,56,116600,104940,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["34B1","B1",34,"34F",null,"West Facing (Street 113)",1,50,36,76320,68688,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["34B2","B2",34,"34F",null,"West Facing (Street 113)",1,50,36,76320,68688,null,10,0,"sold",null,"Last Units Special Release: $76,320 -> $68,688 Net (10% Off)"],["34B3","B3",34,"34F",null,"West Facing (Street 113)",1,50,36,76320,68688,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["34C1","C1",34,"34F",null,"South Facing (Street 390)",1,45,33,69960,62964,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["34C2","C2",34,"34F",null,"East Facing",1,45,33,69960,62964,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["34C3","C3",34,"34F",null,"East Facing",1,45,33,69960,62964,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["34C5","C5",34,"34F",null,"North Facing",1,45,33,69960,62964,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["34D","D",34,"34F",null,"East Facing",1,38,28,56616,50954,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["35A1","A1",35,"35F",null,"North-West Corner (St 113)",2,75,56,117700,105930,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["35A2","A2",35,"35F",null,"South-West Corner (St 113)",2,75,56,117700,105930,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["35A3","A3",35,"35F",null,"South-East Corner (St 390)",2,75,56,117700,105930,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["35A5","A5",35,"35F",null,"North-East Corner",2,75,56,117700,105930,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["35B1","B1",35,"35F",null,"West Facing (Street 113)",1,50,36,77040,69336,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["35B2","B2",35,"35F",null,"West Facing (Street 113)",1,50,36,77040,69336,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["35B3","B3",35,"35F",null,"West Facing (Street 113)",1,50,36,77040,69336,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["35C1","C1",35,"35F",null,"South Facing (Street 390)",1,45,33,70620,63558,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["35C2","C2",35,"35F",null,"East Facing",1,45,33,70620,63558,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["35C3","C3",35,"35F",null,"East Facing",1,45,33,70620,63558,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["35C5","C5",35,"35F",null,"North Facing",1,45,33,70620,63558,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["35D","D",35,"35F",null,"East Facing",1,38,28,56924,51232,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["36A1","A1",36,"36F",null,"North-West Corner (St 113)",2,75,56,118800,106920,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["36A2","A2",36,"36F",null,"South-West Corner (St 113)",2,75,56,118800,106920,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["36A3","A3",36,"36F",null,"South-East Corner (St 390)",2,75,56,118800,106920,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["36A5","A5",36,"36F",null,"North-East Corner",2,75,56,118800,106920,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["36B1","B1",36,"36F",null,"West Facing (Street 113)",1,50,36,77760,69984,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["36B2","B2",36,"36F",null,"West Facing (Street 113)",1,50,36,77760,69984,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["36B3","B3",36,"36F",null,"West Facing (Street 113)",1,50,36,77760,69984,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["36C1","C1",36,"36F",null,"South Facing (Street 390)",1,45,33,71280,64152,null,10,0,"available",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["36C2","C2",36,"36F",null,"East Facing",1,45,33,71280,64152,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["36C3","C3",36,"36F",null,"East Facing",1,45,33,71280,64152,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["36C5","C5",36,"36F",null,"North Facing",1,45,33,71280,64152,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["36D","D",36,"36F",null,"East Facing",1,38,28,57292,51563,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["37A1","A1",37,"37F",null,"North-West Corner (St 113)",2,75,56,119900,107910,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["37A2","A2",37,"37F",null,"South-West Corner (St 113)",2,75,56,119900,107910,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["37A3","A3",37,"37F",null,"South-East Corner (St 390)",2,75,56,119900,107910,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["37A5","A5",37,"37F",null,"North-East Corner",2,75,56,119900,107910,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["37B1","B1",37,"37F",null,"West Facing (Street 113)",1,50,36,78480,70632,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["37B2","B2",37,"37F",null,"West Facing (Street 113)",1,50,36,78480,70632,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["37B3","B3",37,"37F",null,"West Facing (Street 113)",1,50,36,78480,70632,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["37C1","C1",37,"37F",null,"South Facing (Street 390)",1,45,33,71940,64746,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["37C2","C2",37,"37F",null,"East Facing",1,45,33,71940,64746,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["37C3","C3",37,"37F",null,"East Facing",1,45,33,71940,64746,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["37C5","C5",37,"37F",null,"North Facing",1,45,33,71940,64746,null,10,0,"sold",null,"Last Units Special Release: $71,940 -> $64,746 Net (10% Off)"],["37D","D",37,"37F",null,"East Facing",1,38,28,57568,51811,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["38A1","A1",38,"38F",null,"North-West Corner (St 113)",2,75,56,121000,108900,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["38A2","A2",38,"38F",null,"South-West Corner (St 113)",2,75,56,121000,108900,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["38A3","A3",38,"38F",null,"South-East Corner (St 390)",2,75,56,121000,108900,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["38A5","A5",38,"38F",null,"North-East Corner",2,75,56,121000,108900,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["38B1","B1",38,"38F",null,"West Facing (Street 113)",1,50,36,79200,71280,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["38B2","B2",38,"38F",null,"West Facing (Street 113)",1,50,36,79200,71280,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["38B3","B3",38,"38F",null,"West Facing (Street 113)",1,50,36,79200,71280,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["38C1","C1",38,"38F",null,"South Facing (Street 390)",1,45,33,72600,65340,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["38C2","C2",38,"38F",null,"East Facing",1,45,33,72600,65340,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["38C3","C3",38,"38F",null,"East Facing",1,45,33,72600,65340,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["38C5","C5",38,"38F",null,"North Facing",1,45,33,72600,65340,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["38D","D",38,"38F",null,"East Facing",1,38,28,57876,52088,null,10,0,"sold",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["39A1","A1",39,"39F",null,"North-West Corner (St 113)",2,75,56,122650,110385,null,10,0,"sold",null,"Time Castle XI 2-Bed A1 (75㎡ G / 56㎡ N · North-West Corner (St 113))."],["39A2","A2",39,"39F",null,"South-West Corner (St 113)",2,75,56,122650,110385,null,10,0,"sold",null,"Time Castle XI 2-Bed A2 (75㎡ G / 56㎡ N · South-West Corner (St 113))."],["39A3","A3",39,"39F",null,"South-East Corner (St 390)",2,75,56,122650,110385,null,10,0,"sold",null,"Time Castle XI 2-Bed A3 (75㎡ G / 56㎡ N · South-East Corner (St 390))."],["39A5","A5",39,"39F",null,"North-East Corner",2,75,56,122650,110385,null,10,0,"sold",null,"Time Castle XI 2-Bed A5 (75㎡ G / 56㎡ N · North-East Corner)."],["39B1","B1",39,"39F",null,"West Facing (Street 113)",1,50,36,80280,72252,null,10,0,"sold",null,"Time Castle XI 1-Bed B1 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["39B2","B2",39,"39F",null,"West Facing (Street 113)",1,50,36,80280,72252,null,10,0,"sold",null,"Time Castle XI 1-Bed B2 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["39B3","B3",39,"39F",null,"West Facing (Street 113)",1,50,36,80280,72252,null,10,0,"sold",null,"Time Castle XI 1-Bed B3 (50㎡ G / 36㎡ N · West Facing (Street 113))."],["39C1","C1",39,"39F",null,"South Facing (Street 390)",1,45,33,73590,66231,null,10,0,"sold",null,"Time Castle XI 1-Bed C1 (45㎡ G / 33㎡ N · South Facing (Street 390))."],["39C2","C2",39,"39F",null,"East Facing",1,45,33,73590,66231,null,10,0,"sold",null,"Time Castle XI 1-Bed C2 (45㎡ G / 33㎡ N · East Facing)."],["39C3","C3",39,"39F",null,"East Facing",1,45,33,73590,66231,null,10,0,"sold",null,"Time Castle XI 1-Bed C3 (45㎡ G / 33㎡ N · East Facing)."],["39C5","C5",39,"39F",null,"North Facing",1,45,33,73590,66231,null,10,0,"sold",null,"Time Castle XI 1-Bed C5 (45㎡ G / 33㎡ N · North Facing)."],["39D","D",39,"39F",null,"East Facing",1,38,28,62440,56196,null,10,0,"available",null,"Time Castle XI 1-Bed D (38㎡ G / 28㎡ N · East Facing)."],["17S1","S1",17,"17F",null,"North Facing (New Layout)",1,30,23,43826,39443,null,10,0,"sold",null,"Time Castle XI Special Layout Type S1 (30㎡ G / 23㎡ N · North Facing (New Layout))."],["30S1","S1",30,"30F",null,"North Facing (New Layout)",1,30,23,49199,44279,null,10,0,"sold",null,"Time Castle XI Special Layout Type S1 (30㎡ G / 23㎡ N · North Facing (New Layout))."],["31S1","S1",31,"31F",null,"North Facing (New Layout)",1,30,23,49755,44780,null,10,0,"sold",null,"Time Castle XI Special Layout Type S1 (30㎡ G / 23㎡ N · North Facing (New Layout))."],["9S2","S2",9,"9F",null,"West Facing (Street 113)",1,40,30,54424,48981,null,10,0,"available",null,"Time Castle XI Special Layout Type S2 (40㎡ G / 30㎡ N · West Facing (Street 113))."],["29S3","S3",29,"29F",null,"South Facing (New Layout)",1,30,23,48666,43799,null,10,0,"sold",null,"Last Units Special Release: $48,666 -> $43,799 Net (10% Off)"],["31S3","S3",31,"31F",null,"South Facing (New Layout)",1,30,23,49755,44780,null,10,0,"sold",null,"Time Castle XI Special Layout Type S3 (30㎡ G / 23㎡ N · South Facing (New Layout))."],["32S3","S3",32,"32F",null,"South Facing (New Layout)",1,30,23,50288,45259,null,10,0,"sold",null,"Time Castle XI Special Layout Type S3 (30㎡ G / 23㎡ N · South Facing (New Layout))."],["24S5","S5",24,"24F",null,"South-West Corner (St 113 & 390)",1,40,30,58520,52668,null,10,0,"sold",null,"Time Castle XI Special Layout Type S5 (40㎡ G / 30㎡ N · South-West Corner (St 113 & 390))."],["24S1","S1",24,"24F","1 Bed Type S1 (Special Layout)","North Facing",1,30,23,45980,41382,null,10,0,"sold",null,"Last Units Special Release: $45,980 -> $41,382 Net (10% Off)"],["13S3","S3",13,"13F","1 Bed Type S3 (Special Layout)","South Facing",1,30,23,43294,38965,null,10,0,"available",null,"Last Units Special Release: $43,294 -> $38,965 Net (10% Off)"]]}]},"mvt2":{"p":{"projectId":"mekong-view-2","name":"Mekong View Tower 2 (MVT2)","location":{"district":"Chroy Changvar"},"projectDetails":{"handover":"Completed / Ready to Move In"},"activePromotion":{"discountPercent":5,"cashRebateUsd":0,"standardPaymentPlan":{"bookingDepositUsd":1000,"downPaymentPercent":10,"constructionInstallmentPercentPerMonth":1,"constructionDurationMonths":24,"handoverBalancePercent":66}}},"t":[{"h":{"typeName":"Mekong View 2 Residences","bedrooms":1,"grossAreaSqm":79.63},"u":[["A608","A08",6,"6F",null,"West Facing",1,79.63,63.7,91539,86962,null,5,0,"available",null,"MVT2 1-Bed A608 (79.63㎡ G / 63.7㎡ N · West Facing). Free Decor included."],["A708","A08",7,"7F",null,"West Facing",1,79.63,63.7,92484,87860,null,5,0,"available",null,"MVT2 1-Bed A708 (79.63㎡ G / 63.7㎡ N · West Facing). Free Decor included."],["A808","A08",8,"8F",null,"West Facing",1,79.63,63.7,93429,88758,null,5,0,"available",null,"MVT2 1-Bed A808 (79.63㎡ G / 63.7㎡ N · West Facing). Free Decor included."],["A1008","A08",10,"10F",null,"West Facing",1,79.63,63.7,95319,90553,null,5,0,"available",null,"MVT2 1-Bed A1008 (79.63㎡ G / 63.7㎡ N · West Facing). Free Decor included."],["A1206","A06",12,"12F",null,"West Facing (Rental Attached)",1,79.63,63.7,95666,90883,null,5,0,"available",null,"MVT2 1-Bed A1206 (79.63㎡ G / 63.7㎡ N · West Facing (Rental Attached)) · Active Rental Contract. Free Decor included."],["A1507","A07",15,"15F",null,"West Facing",1,78.45,62.76,96596,91766,null,5,0,"available",null,"MVT2 1-Bed A1507 (78.45㎡ G / 62.76㎡ N · West Facing). Free Decor included."],["A1707","A07",17,"17F",null,"West Facing",1,78.45,62.76,98456,93533,null,5,0,"available",null,"MVT2 1-Bed A1707 (78.45㎡ G / 62.76㎡ N · West Facing). Free Decor included."],["B302","B02",3,"3F",null,"East Facing (Rental Attached)",2,85.46,68.37,96764,91926,null,5,0,"available",null,"MVT2 2-Bed B302 (85.46㎡ G / 68.37㎡ N · East Facing (Rental Attached)) · Active Rental Contract. Free Decor included."],["B303","B03",3,"3F",null,"East Facing",2,89.83,71.86,101033,95981,null,5,0,"available",null,"MVT2 2-Bed B303 (89.83㎡ G / 71.86㎡ N · East Facing). Free Decor included."],["B503","B03",5,"5F",null,"East Facing",2,89.83,71.86,102098,96993,null,5,0,"available",null,"MVT2 2-Bed B503 (89.83㎡ G / 71.86㎡ N · East Facing). Free Decor included."]]}]},"mvt6":{"p":{"projectId":"mekong-view-6","name":"Mekong View Tower 6 (MVT6)","location":{"district":"Chroy Changvar"},"projectDetails":{"handover":"Completed / Ready to Move In"},"activePromotion":{"discountPercent":5,"cashRebateUsd":0,"standardPaymentPlan":{"bookingDepositUsd":1000,"downPaymentPercent":10,"constructionInstallmentPercentPerMonth":1,"constructionDurationMonths":24,"handoverBalancePercent":66}}},"t":[{"h":{"typeName":"Mekong View 6 Residences","bedrooms":2,"grossAreaSqm":81.25},"u":[["1111","11",11,"11F",null,"North-West Facing",2,138.75,111,189705,180220,null,5,0,"available",null,"MVT6 2-Bed Unit 1111 (138.75㎡ G / 111㎡ N · North-West Facing). Free Decor included."],["1211","11",12,"12F",null,"North-West Facing",2,138.75,111,192030,182429,null,5,0,"available",null,"MVT6 2-Bed Unit 1211 (138.75㎡ G / 111㎡ N · North-West Facing). Free Decor included."],["2011","11",20,"20F",null,"North-West Facing",2,138.75,111,202020,191919,null,5,0,"available",null,"MVT6 2-Bed Unit 2011 (138.75㎡ G / 111㎡ N · North-West Facing). Free Decor included."],["312","12",3,"3F",null,"South Facing",2,86.25,69,112125,106519,null,5,0,"available",null,"MVT6 2-Bed Unit 312 (86.25㎡ G / 69㎡ N · South Facing) · Active Rental Contract. Free Decor included."],["512","12",5,"5F",null,"South Facing",2,86.25,69,113160,107502,null,5,0,"available",null,"MVT6 2-Bed Unit 512 (86.25㎡ G / 69㎡ N · South Facing). Free Decor included."],["612","12",6,"6F",null,"South Facing",2,86.25,69,114440,108718,null,5,0,"available",null,"MVT6 2-Bed Unit 612 (86.25㎡ G / 69㎡ N · South Facing). Free Decor included."],["712","12",7,"7F",null,"South Facing",2,86.25,69,115920,110124,null,5,0,"available",null,"MVT6 2-Bed Unit 712 (86.25㎡ G / 69㎡ N · South Facing). Free Decor included."],["912","12",9,"9F",null,"South Facing",2,86.25,69,117300,111435,null,5,0,"available",null,"MVT6 2-Bed Unit 912 (86.25㎡ G / 69㎡ N · South Facing). Free Decor included."],["1012","12",10,"10F",null,"South Facing",2,86.25,69,117800,111910,null,5,0,"available",null,"MVT6 2-Bed Unit 1012 (86.25㎡ G / 69㎡ N · South Facing) · Active Rental Contract. Free Decor included."],["1112","12",11,"11F",null,"South Facing",2,86.25,69,118880,112936,null,5,0,"available",null,"MVT6 2-Bed Unit 1112 (86.25㎡ G / 69㎡ N · South Facing) · Active Rental Contract. Free Decor included."],["1212","12",12,"12F",null,"South Facing",2,86.25,69,120060,114057,null,5,0,"available",null,"MVT6 2-Bed Unit 1212 (86.25㎡ G / 69㎡ N · South Facing). Free Decor included."],["216","16",2,"2F",null,"South Facing",2,107.5,86,138460,131537,null,5,0,"available",null,"MVT6 2-Bed Unit 216 (107.5㎡ G / 86㎡ N · South Facing). Free Decor included."],["316","16",3,"3F",null,"South Facing",2,107.5,86,139750,132763,null,5,0,"available",null,"MVT6 2-Bed Unit 316 (107.5㎡ G / 86㎡ N · South Facing) · Active Rental Contract. Free Decor included."],["317","17",3,"3F",null,"South Facing",2,81.25,65,105625,100344,null,5,0,"available",null,"MVT6 2-Bed Unit 317 (81.25㎡ G / 65㎡ N · South Facing). Free Decor included."],["517","17",5,"5F",null,"South Facing",2,81.25,65,106600,101270,null,5,0,"available",null,"MVT6 2-Bed Unit 517 (81.25㎡ G / 65㎡ N · South Facing) · Active Rental Contract. Free Decor included."],["617","17",6,"6F",null,"South Facing",2,81.25,65,107900,102505,null,5,0,"available",null,"MVT6 2-Bed Unit 617 (81.25㎡ G / 65㎡ N · South Facing). Free Decor included."],["717","17",7,"7F",null,"South Facing",2,81.25,65,109200,103740,null,5,0,"available",null,"MVT6 2-Bed Unit 717 (81.25㎡ G / 65㎡ N · South Facing). Free Decor included."],["518","18",5,"5F",null,"South-East Facing",2,131.25,105,178500,169575,null,5,0,"available",null,"MVT6 2-Bed Unit 518 (131.25㎡ G / 105㎡ N · South-East Facing). Free Decor included."],["618","18",6,"6F",null,"South-East Facing",2,131.25,105,182700,173565,null,5,0,"available",null,"MVT6 2-Bed Unit 618 (131.25㎡ G / 105㎡ N · South-East Facing). Free Decor included."],["718","18",7,"7F",null,"South-East Facing",2,131.25,105,183750,174563,null,5,0,"available",null,"MVT6 2-Bed Unit 718 (131.25㎡ G / 105㎡ N · South-East Facing). Free Decor included."],["1018","18",10,"10F",null,"South-East Facing",2,131.25,105,186900,177555,null,5,0,"available",null,"MVT6 2-Bed Unit 1018 (131.25㎡ G / 105㎡ N · South-East Facing) · Active Rental Contract. Free Decor included."],["301","01",3,"3F",null,"East Facing",2,80,64,102400,97280,null,5,0,"available",null,"MVT6 2-Bed Unit 301 (80㎡ G / 64㎡ N · East Facing). Free Decor included."],["302","02",3,"3F",null,"North-East Facing",2,132.5,106,171720,163134,null,5,0,"available",null,"MVT6 2-Bed Unit 302 (132.5㎡ G / 106㎡ N · North-East Facing) · Active Rental Contract. Free Decor included."],["702","02",7,"7F",null,"North-East Facing",2,132.5,106,178080,169176,null,5,0,"available",null,"MVT6 2-Bed Unit 702 (132.5㎡ G / 106㎡ N · North-East Facing). Free Decor included."],["1503","03",15,"15F",null,"North-West Facing",2,117.5,94,161210,153150,null,5,0,"available",null,"MVT6 2-Bed Unit 1503 (117.5㎡ G / 94㎡ N · North-West Facing). Free Decor included."],["2103","03",21,"21F",null,"North-West Facing",2,117.5,94,169200,160740,null,5,0,"available",null,"MVT6 2-Bed Unit 2103 (117.5㎡ G / 94㎡ N · North-West Facing). Free Decor included."],["905","05",9,"9F",null,"West Facing",1,52.5,42,68880,65436,null,5,0,"available",null,"MVT6 1-Bed Unit 905 (52.5㎡ G / 42㎡ N · West Facing). Free Decor included."],["2105","05",21,"21F",null,"West Facing",1,52.5,42,75810,72020,null,5,0,"available",null,"MVT6 1-Bed Unit 2105 (52.5㎡ G / 42㎡ N · West Facing) · Active Rental Contract. Free Decor included."],["706","06",7,"7F",null,"North Facing",2,72.5,58,94540,89813,null,5,0,"available",null,"MVT6 2-Bed Unit 706 (72.5㎡ G / 58㎡ N · North Facing). Free Decor included."],["906","06",9,"9F",null,"North Facing",2,72.5,58,95700,90915,null,5,0,"available",null,"MVT6 2-Bed Unit 906 (72.5㎡ G / 58㎡ N · North Facing) · Active Rental Contract. Free Decor included."],["1006","06",10,"10F",null,"North Facing",2,72.5,58,96550,91723,null,5,0,"available",null,"MVT6 2-Bed Unit 1006 (72.5㎡ G / 58㎡ N · North Facing) · Active Rental Contract. Free Decor included."],["307","07",3,"3F",null,"North Facing",2,81.25,65,102375,97256,null,5,0,"available",null,"MVT6 2-Bed Unit 307 (81.25㎡ G / 65㎡ N · North Facing). Free Decor included."],["707","07",7,"7F",null,"North Facing",2,81.25,65,105950,100653,null,5,0,"available",null,"MVT6 2-Bed Unit 707 (81.25㎡ G / 65㎡ N · North Facing). Free Decor included."],["1107","07",11,"11F",null,"North Facing",2,81.25,65,109200,103740,null,5,0,"available",null,"MVT6 2-Bed Unit 1107 (81.25㎡ G / 65㎡ N · North Facing). Free Decor included."],["1507","07",15,"15F",null,"North Facing",2,81.25,65,110850,105308,null,5,0,"available",null,"MVT6 2-Bed Unit 1507 (81.25㎡ G / 65㎡ N · North Facing). Free Decor included."],["308","08",3,"3F",null,"North Facing",1,55,44,69300,65835,null,5,0,"available",null,"MVT6 1-Bed Unit 308 (55㎡ G / 44㎡ N · North Facing) · Active Rental Contract. Free Decor included."],["508","08",5,"5F",null,"North Facing",1,55,44,69960,66462,null,5,0,"available",null,"MVT6 1-Bed Unit 508 (55㎡ G / 44㎡ N · North Facing) · Active Rental Contract. Free Decor included."],["708","08",7,"7F",null,"North Facing",1,55,44,71720,68134,null,5,0,"available",null,"MVT6 1-Bed Unit 708 (55㎡ G / 44㎡ N · North Facing). Free Decor included."],["509","09",5,"5F",null,"North Facing",1,55,44,69960,66462,null,5,0,"available",null,"MVT6 1-Bed Unit 509 (55㎡ G / 44㎡ N · North Facing) · Active Rental Contract. Free Decor included."],["110A","10A",1,"1F",null,"North-West Facing",1,85,68,103360,98192,null,5,0,"available",null,"MVT6 1-Bed Unit 110A (85㎡ G / 68㎡ N · North-West Facing). Free Decor included."],["1510A","10A",15,"15F",null,"North-West Facing",1,85,68,305170,289912,null,5,0,"available",null,"MVT6 1-Bed Unit 1510A (85㎡ G / 68㎡ N · North-West Facing). Free Decor included."],["616A","16A",6,"6F",null,"South Facing (Rental Attached)",1,52.5,42,69720,66234,null,5,0,"available",null,"MVT6 1-Bed Unit 616A (52.5㎡ G / 42㎡ N · South Facing (Rental Attached)) · Active Rental Contract. Free Decor included."]]}]}};

// ── DEVELOPER PROJECT SCREENS: the same screens as @Nick_Cambodia_Bot (Nick, 7 Dec 2026) ──
// Copied into NickReakhBot_Cloud.gs by build-cloud-script.cjs. The text and buttons come from the public bot's own code
// (NB_CORE_LIB = telegram-bot-public/engines/project-core.js, NB_CARDS_LIB = engines/project-cards.js,
// NB_PROMO = templates/promotions.js, NB_QUOTE_LIB = templates/buyer-quotation.js). REAKH only sends them:
// the Google Sheet row is the hub data, exactly what @Nick_Cambodia_Bot gets from the NICK Hub.
// Pictures are Telegram file_ids of this bot (LAYOUT_FILE_IDS, from upload-layout-photos.cjs).

var NB_ENGINE = null;
var NB_PROJECT_CACHE = {};

function nbLang(userLang) {
  var l = String(userLang || '').toUpperCase();
  return l === 'JP' ? 'jp' : (l === 'KH' ? 'kh' : 'en');
}

// Same as telegram-bot-public/engines/render.js esc()
function nbEsc(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// "$73,928" grouped by hand (Apps Script has no reliable locale formatting)
function nbFmtUsd(n) {
  return '$' + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

// Japanese clients: LINE; English and Khmer: Nick's Telegram (as contactUrl in the public bot)
function nbContactUrl(lang) {
  return (lang && lang !== 'jp' && NB_CONTACT.telegram) || NB_CONTACT.line;
}

// The project file, unpacked from the compact copy made at build time
function nbLoadProject(slug) {
  var key = String(slug || '').toLowerCase();
  if (NB_PROJECT_CACHE[key]) return NB_PROJECT_CACHE[key];
  var packed = NB_PROJECT_DATA[key];
  if (!packed) return null;
  var proj = JSON.parse(JSON.stringify(packed.p));
  proj.unitTypes = packed.t.map(function (t) {
    var type = JSON.parse(JSON.stringify(t.h));
    type.availableUnits = t.u.map(function (row) {
      var u = {};
      for (var i = 0; i < NB_UNIT_KEYS.length; i++) if (row[i] !== null) u[NB_UNIT_KEYS[i]] = row[i];
      return u;
    });
    return type;
  });
  NB_PROJECT_CACHE[key] = proj;
  return proj;
}

// A picture exists when this bot has its file_id
function nbAsset(rel) {
  return rel && LAYOUT_FILE_IDS[rel] ? rel : null;
}
function nbFileId(rel) {
  return rel ? (LAYOUT_FILE_IDS[rel] || null) : null;
}

function nbEngine() {
  if (NB_ENGINE) return NB_ENGINE;
  var core = NB_CORE_LIB.createProjectCore({
    loadProject: nbLoadProject,
    existingAsset: nbAsset,
    PR: NB_PROMO,
    nowMs: function () { return Date.now(); }
  });
  var cards = NB_CARDS_LIB.createProjectCards({
    projEngine: core,
    esc: nbEsc,
    contactUrl: nbContactUrl,
    nickBtn: function (l) { return NB_MSG.nickBtn[l] || NB_MSG.nickBtn.en; },
    menuBtn: function (l) { return NB_MSG.menuBtn[l] || NB_MSG.menuBtn.en; },
    fmtUsd: nbFmtUsd,
    fmtMoney: psFmtMoney
  });
  NB_ENGINE = { core: core, cards: cards };
  return NB_ENGINE;
}

// Sheet numbers for a project, as the NICK Hub gives them to @Nick_Cambodia_Bot (projects_summary)
function nbStats(slug) {
  return SHEET_PROJECT_TABS[slug] ? (getSheetProjectStats(slug) || null) : null;
}

// The Sheet row (hub data) and the unit merged with the project file, today's promotions applied
function nbResolveUnit(slug, unitCode) {
  var hubMatch = findSheetUnitInTab(slug, unitCode) || null;
  var rich = nbEngine().core.findUnit(slug, unitCode, hubMatch);
  return { hubMatch: hubMatch, unit: (rich && rich.unit) || hubMatch };
}

// Older buttons still sitting in chats open the new screens
function nbMapLegacyCallback(data) {
  var s = String(data || '');
  if (s === 'm:menu') return 'menu_main';
  if (s === 'g:tour:0') return 'tour';
  if (s === 'menu_projects' || s === 'proj_dir_menu') return 'pj:menu';
  var menuSlug = { menu_ts7: 'ts7', menu_ts8: 'ts8', ts8_menu_main: 'ts8', menu_ts9: 'ts9', menu_ts10: 'ts10', menu_ts11: 'ts11', menu_mvt2: 'mvt2', menu_mvt6: 'mvt6' }[s];
  if (menuSlug) return 'pj:view:' + menuSlug;
  if (s.indexOf('proj_view_') === 0) return 'pj:view:' + s.slice(10).toLowerCase();
  if (s.indexOf('proj_units_') === 0) return 'pj:units:' + s.slice(11).toLowerCase();
  var m;
  if ((m = s.match(/^unit_pick_([a-z0-9]+)_(.+)$/i))) return 'pj:pick:' + m[1].toLowerCase() + ':' + m[2];
  if ((m = s.match(/^quote_([a-z0-9]+)_(.+)$/i))) return 'qt:' + m[1].toLowerCase() + ':' + m[2].toUpperCase();
  if ((m = s.match(/^qspa_(\d+)_([a-z0-9]+)_(.+)$/i))) return 'qt:' + m[2].toLowerCase() + ':' + m[3].toUpperCase() + ':' + m[1];
  if ((m = s.match(/^adm_set_([a-z0-9]+)_(.+)_(Available|Reserved|Sold)$/))) return 'hu:' + m[1] + ':' + m[2] + ':' + m[3];
  return s;
}

// Edit the message in place; a photo or a failed edit gets a new message (as the public bot)
function nbEditOrSend(chatId, messageId, token, card) {
  if (!CURRENT_MSG_IS_MEDIA && messageId) {
    var r = sendTelegram('editMessageText', token, { chat_id: chatId, message_id: messageId, text: card.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: card.reply_markup });
    if (r && r.ok) return r;
  }
  return sendTelegram('sendMessage', token, { chat_id: chatId, text: card.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: card.reply_markup });
}

// Unit card: the layout picture carries the card; with the Christmas picture both go first as one album
function nbSendUnitCard(chatId, card, token) {
  var rels = [card.layoutPhoto, card.promoPhoto].filter(Boolean).filter(function (x, i, a) { return a.indexOf(x) === i; });
  var ids = rels.map(nbFileId).filter(Boolean);
  return sendSheetUnitCard(chatId, { text: card.text, reply_markup: card.reply_markup, photos: ids }, token);
}

function nbSendDocument(chatId, token, blob, caption, replyMarkup) {
  var res = UrlFetchApp.fetch('https://api.telegram.org/bot' + token + '/sendDocument', {
    method: 'post',
    payload: { chat_id: String(chatId), caption: caption, parse_mode: 'HTML', reply_markup: JSON.stringify(replyMarkup), document: blob },
    muteHttpExceptions: true
  });
  var out = JSON.parse(res.getContentText());
  if (!out.ok) throw new Error(out.description || 'sendDocument failed');
  return out;
}

function nbClientName(user) {
  return [user && user.first_name, user && user.last_name].filter(Boolean).join(' ') || 'Client';
}

// The VIP desk's own documents as PDF, from the print helper on nickcambodia.com (print-service in the nickcambodia repo).
// It opens the live desk for the unit and saves its Buyer Quotation or Payment Schedule, so both look exactly like the desk.
// Script Properties: PRINT_KEY (the same key as the print helper's PRINT_KEY on Vercel) and, if the address differs, PRINT_URL.
var NB_PRINT_URL = 'https://nick-print.vercel.app/api/print';
function nbPrintDesk(slug, unitCode, doc, lang, clientName, spa, fileName) {
  var props = PropertiesService.getScriptProperties();
  var key = String(props.getProperty('PRINT_KEY') || '').trim();
  if (!key) throw new Error('PRINT_KEY is not set in Script Properties');
  var url = String(props.getProperty('PRINT_URL') || NB_PRINT_URL).trim();
  var res = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-print-key': key },
    payload: JSON.stringify({ project: slug, unit: unitCode, doc: doc, lang: lang === 'jp' ? 'ja' : 'en', client: clientName || '', spa: spa || NB_CARDS_LIB.defaultSpa(slug) }),
    muteHttpExceptions: true
  });
  var type = String((res.getHeaders() || {})['Content-Type'] || (res.getHeaders() || {})['content-type'] || '');
  if (res.getResponseCode() !== 200 || type.indexOf('pdf') === -1) throw new Error('Print helper ' + res.getResponseCode() + ': ' + String(res.getContentText()).slice(0, 150));
  return res.getBlob().setContentType('application/pdf').setName(fileName);
}

// File names Nick chose (8 Dec 2026): "TS9 35X1 - Quotation.pdf", "TS9 35X1 - Payment Schedule (JP).pdf"
function nbDocName(slug, unitCode, kind, lang) {
  var clean = function (v) { return String(v || '').replace(/[^a-zA-Z0-9]/g, '').toUpperCase(); };
  return clean(slug) + ' ' + clean(unitCode) + ' - ' + kind + (lang === 'jp' ? ' (JP)' : '') + '.pdf';
}

// VIP PDF quotation: the VIP desk's own Buyer Quotation (print helper). If it cannot be made, the text quotation card.
function nbSendQuotation(chatId, slug, unitCode, lang, clientName, token) {
  var res = nbResolveUnit(slug, unitCode);
  var picked = res.unit;
  if (!picked) return { ok: false, error: 'unit_not_found' };
  var e = nbEngine();
  try {
    var found = e.core.findUnit(slug, unitCode, res.hubMatch);
    if (!found) throw new Error('Unit not found for quotation');
    var fileName = nbDocName(slug, found.unit.unitCode || unitCode, 'Quotation', lang);
    sendTelegram('sendChatAction', token, { chat_id: chatId, action: 'upload_document' });
    var pdf = nbPrintDesk(slug, found.unit.unitCode || unitCode, 'quotation', lang, clientName, NB_CARDS_LIB.defaultSpa(slug), fileName);
    var qr = e.cards.buildQuotationReply(slug, picked, { project: found.project, unit: found.unit, calc: found.calc }, lang);
    nbSendDocument(chatId, token, pdf, qr.caption, qr.reply_markup);
    return { ok: true };
  } catch (err) {
    Logger.log('Quotation PDF failed: ' + err);
    var fb = e.cards.buildUnitQuotationCard(picked, lang);
    sendTelegram('sendMessage', token, { chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true, text: fb.text, reply_markup: fb.reply_markup });
    return { ok: false, fallback: true, error: String(err) };
  }
}

// The dated payment schedule, the same document as telegram-bot-public/engines/projects.js generateScheduleFile
function nbScheduleGen(slug, unitCode, lang, spa, hubMatch) {
  var found = nbEngine().core.findUnit(slug, unitCode, hubMatch);
  if (!found) throw new Error('Unit not found for schedule');
  var key = String(slug || '').toLowerCase();
  var isJa = lang === 'jp';
  var u = found.unit;
  var net = Number(found.calc && found.calc.netPrice) || Number(u.netPrice) || 0;
  var months = NB_CARDS_LIB.PLAN_MONTHS[key] || 35;
  var schedule = buildPaymentSchedule({ net: net, spaPct: spa || NB_CARDS_LIB.defaultSpa(key), months: months, booking: 1000, slug: key, lang: isJa ? 'ja' : 'en' });
  var beds = Number(u.beds) || 1;
  var bedLbl = isJa ? beds + 'LDK' : beds + ' Bed';
  var type = String(u.column || String(u.unitCode || '').replace(/^\d+/, '') || '').toUpperCase();
  var gross = Number(u.grossAreaSqm || u.gross) || 0;
  var fl = String(u.floorLabel || u.floor || '').trim();
  var detail = [bedLbl, gross > 0 ? gross + ' sqm' : '', fl ? (isJa ? fl.replace(/F$/i, '') + '階' : 'Floor ' + (/^\d+$/.test(fl) ? fl + 'F' : fl)) : ''].filter(Boolean).join(' · ');
  var projName = ((found.project && found.project.name) || key.toUpperCase()).replace(/\s*\(.*\)/, '');
  var fileName = nbDocName(key, u.unitCode || unitCode, 'Payment Schedule', lang);
  return { schedule: schedule, projName: projName, unit: u, fileName: fileName };
}

function nbSendSchedule(chatId, unit, lang, spaPick, hubMatch, token, clientName) {
  var e = nbEngine();
  var slug = unit.slug;
  var spa = NB_CARDS_LIB.spaOptions(slug).indexOf(Number(spaPick)) !== -1 ? Number(spaPick) : NB_CARDS_LIB.defaultSpa(slug);
  var kb = e.cards.buildScheduleKeyboard(slug, unit.unitCode, lang, spa);
  try {
    var gen = nbScheduleGen(slug, unit.unitCode, lang, spa, hubMatch);
    var cap = e.cards.buildScheduleCaption(gen, slug, unit.unitCode, lang);
    sendTelegram('sendChatAction', token, { chat_id: chatId, action: 'upload_document' });
    var pdf = nbPrintDesk(slug, unit.unitCode, 'schedule', lang, clientName, spa, gen.fileName);
    nbSendDocument(chatId, token, pdf, cap, { inline_keyboard: kb });
    return { ok: true };
  } catch (err) {
    Logger.log('Payment schedule PDF failed: ' + err);
    var card = e.cards.buildUnitQuotationCard(unit, lang, spa);
    sendTelegram('sendMessage', token, { chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true, text: card.text, reply_markup: card.reply_markup });
    return { ok: false, fallback: true, error: String(err) };
  }
}

// Every project button (pj:, qtpdf:, qt:, hu:). Returns true when the tap was handled here.
function nbHandleProjectCallback(cbId, data, chatId, messageId, user, userLang, token) {
  var isAdmin = String((user && user.id) || chatId) === String(NICK_CHAT_ID);
  var lang = nbLang(userLang);
  var e;

  // Admin status buttons under a unit card (Nick only)
  if (data.indexOf('hu:') === 0) {
    if (!isAdmin) {
      sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: 'Admin only', show_alert: true });
      return true;
    }
    var hp = data.split(':');
    var hSlug = hp[1], hCode = hp[2], hStatus = hp[3];
    var updated = ['Available', 'Reserved', 'Sold'].indexOf(hStatus) !== -1 ? setSheetUnitStatusBySlug(hSlug, hCode, hStatus) : null;
    if (!updated) {
      sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: 'Could not update Google Sheet.', show_alert: true });
      return true;
    }
    sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: hCode + ' set to ' + hStatus });
    var hCard = nbEngine().cards.buildSheetUnitCard(updated, lang, true);
    if (CURRENT_MSG_IS_MEDIA) {
      sendTelegram('editMessageCaption', token, { chat_id: chatId, message_id: messageId, caption: hCard.text, parse_mode: 'HTML', reply_markup: hCard.reply_markup });
    } else {
      sendTelegram('editMessageText', token, { chat_id: chatId, message_id: messageId, text: hCard.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: hCard.reply_markup });
    }
    return true;
  }

  if (!/^(pj:|qtpdf:|qtimg:|qt:)/.test(data)) return false;
  sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId });
  e = nbEngine();

  if (data === 'pj:menu') {
    nbEditOrSend(chatId, messageId, token, e.cards.buildProjectsMenuCard(lang));
    return true;
  }

  if (data.indexOf('pj:view:') === 0) {
    var vSlug = data.slice(8);
    var vCard = e.cards.buildProjectDetailCard(vSlug, lang, nbStats(vSlug));
    var plainLen = vCard.text.replace(/<[^>]+>/g, '').length;
    var hero = nbFileId(vCard.heroPhoto);
    // Christmas: project picture and Christmas picture as one album, then the card (same as the unit card)
    if (hero && vCard.promoPhoto) {
      nbSendUnitCard(chatId, { text: vCard.text, reply_markup: vCard.reply_markup, layoutPhoto: vCard.heroPhoto, promoPhoto: vCard.promoPhoto }, token);
      return true;
    }
    if (hero && plainLen <= 1000) {
      var pr = sendTelegram('sendPhoto', token, { chat_id: chatId, photo: hero, caption: vCard.text, parse_mode: 'HTML', reply_markup: vCard.reply_markup });
      if (pr && pr.ok) return true;
    }
    nbEditOrSend(chatId, messageId, token, { text: vCard.text, reply_markup: vCard.reply_markup });
    return true;
  }

  if (data.indexOf('pj:sheets:') === 0) {
    var sh = e.cards.buildSheetsMessages(data.slice(10), lang);
    if (sh.photos.length === 0) {
      sendTelegram('sendMessage', token, { chat_id: chatId, parse_mode: 'HTML', text: sh.text, reply_markup: sh.reply_markup });
      return true;
    }
    sh.photos.forEach(function (m) {
      var payload = { chat_id: chatId, photo: nbFileId(m.photo), caption: m.caption, parse_mode: 'HTML' };
      if (m.reply_markup) payload.reply_markup = m.reply_markup;
      sendTelegram('sendPhoto', token, payload);
    });
    return true;
  }

  if (data.indexOf('pj:units:') === 0) {
    var uSlug = data.slice(9);
    nbEditOrSend(chatId, messageId, token, e.cards.buildProjectUnitsBrowserCard(uSlug, lang, nbStats(uSlug)));
    return true;
  }

  if (data.indexOf('pj:pick:') === 0) {
    var kp = data.split(':');
    var picked = nbResolveUnit(kp[2], kp[3]).unit;
    if (picked) nbSendUnitCard(chatId, e.cards.buildSheetUnitCard(picked, lang, isAdmin, true), token);
    return true;
  }

  if (data.indexOf('qtpdf:') === 0 || data.indexOf('qtimg:') === 0) {
    var qp = data.split(':');
    nbSendQuotation(chatId, qp[1], qp[2], lang, nbClientName(user), token);
    return true;
  }

  if (data.indexOf('qt:') === 0) {
    var sp = data.split(':');
    var r = nbResolveUnit(sp[1], sp[2]);
    if (r.unit) nbSendSchedule(chatId, Object.assign({ slug: sp[1] }, r.unit), lang, sp[3], r.hubMatch, token, nbClientName(user));
    return true;
  }
  return true;
}

// A unit code typed in the chat (e.g. 29X1, /29X1, #38C1): the same lookup as the public bot
function findAndSendSheetUnitCard(chatId, rawText, userLang, token) {
  var text = String(rawText || '').trim();
  if (!(/^[#/]?[a-z0-9]{2,10}$/i.test(text) && /[a-z]/i.test(text) && /\d/.test(text))) return false;
  var lang = nbLang(userLang);
  var e = nbEngine();
  var cleanCode = text.toUpperCase().replace(/^[/#]/, '');
  var matches = [];
  Object.keys(SHEET_PROJECT_TABS).forEach(function (s) {
    var item = findSheetUnitInTab(s, cleanCode);
    if (item) matches.push(item);
  });
  if (matches.length === 0) {
    Object.keys(NB_CORE_LIB.SLUG_TO_ID).forEach(function (s) {
      var hit = e.core.listAllUnits(s).filter(function (x) { return x.unitCode.toUpperCase() === cleanCode; })[0];
      if (hit) matches.push(hit);
    });
  }
  if (matches.length === 0) return false;
  var isAdmin = String(chatId) === String(NICK_CHAT_ID);
  if (matches.length === 1) {
    nbSendUnitCard(chatId, e.cards.buildSheetUnitCard(matches[0], lang, isAdmin, true), token);
    return true;
  }
  var rows = matches.map(function (x) {
    return [{ text: x.tabName + ' · ' + x.unitCode + ' (' + x.status + ')', callback_data: 'pj:pick:' + x.slug + ':' + x.unitCode }];
  });
  rows.push([{ text: NB_MSG.menuBtn[lang] || NB_MSG.menuBtn.en, callback_data: 'm:menu' }]);
  sendTelegram('sendMessage', token, { chat_id: chatId, parse_mode: 'HTML', text: '<b>Unit ' + nbEsc(cleanCode) + '</b> found in ' + matches.length + ' projects:', reply_markup: { inline_keyboard: rows } });
  return true;
}

// One time check for Nick: Apps Script editor > select testSendQuotationToNick > Run.
// Sends the TS9 29X1 quotation (English and Japanese) and the payment schedule to Nick's own chat only.
// The PDFs come from the print helper, so they look exactly like the VIP desk's own documents.
function testSendQuotationToNick() {
  var token = getBotToken();
  if (!token) { Logger.log('Bot token is not set in Script Properties. Nothing sent.'); return; }
  var q1 = nbSendQuotation(NICK_CHAT_ID, 'ts9', '29X1', 'en', 'Nick (test)', token);
  var q2 = nbSendQuotation(NICK_CHAT_ID, 'ts9', '29X1', 'jp', 'Nick (test)', token);
  var r = nbResolveUnit('ts9', '29X1');
  var s1 = r.unit ? nbSendSchedule(NICK_CHAT_ID, Object.assign({ slug: 'ts9' }, r.unit), 'en', 10, r.hubMatch, token, 'Nick (test)') : { ok: false, error: 'unit_not_found' };
  Logger.log('Quotation EN: ' + JSON.stringify(q1));
  Logger.log('Quotation JP: ' + JSON.stringify(q2));
  Logger.log('Payment schedule EN: ' + JSON.stringify(s1));
}

// The ☰ command menu, the same 6 items as @Nick_Cambodia_Bot (Nick, 8 Dec 2026). /nick, /list, /buy, /rent still work when typed.
// Run once from the editor (choose setReakhMenu, click Run); a new list shows after the chat is reopened.
var NB_MENU = {
  jp: [['start', 'メインメニュー'], ['projects', '開発プロジェクト'], ['explore', '物件を探す'], ['tour', '内覧を予約する'], ['guide', '無料ガイド（PDF）'], ['faq', 'よくある質問']],
  en: [['start', 'Main menu'], ['projects', 'Developer projects'], ['explore', 'Explore properties'], ['tour', 'Book a tour'], ['guide', 'Free guide (PDF)'], ['faq', 'Common questions']]
};
function setReakhMenu() {
  var token = getBotToken();
  if (!token) { Logger.log('Bot token is not set in Script Properties. Nothing changed.'); return; }
  var list = function (l) { return NB_MENU[l].map(function (x) { return { command: x[0], description: x[1] }; }); };
  var r1 = sendTelegram('setMyCommands', token, { commands: list('jp') });
  var r2 = sendTelegram('setMyCommands', token, { commands: list('en'), language_code: 'en' });
  var r3 = sendTelegram('setMyCommands', token, { commands: list('jp'), language_code: 'ja' });
  var r4 = sendTelegram('deleteMyCommands', token, { scope: { type: 'chat', chat_id: Number(NICK_CHAT_ID) } });
  Logger.log('Menu default: ' + JSON.stringify(r1) + ' · en: ' + JSON.stringify(r2) + ' · ja: ' + JSON.stringify(r3) + ' · Nick chat list cleared: ' + JSON.stringify(r4));
}


// ── PAYMENT REMINDERS (Nick, 9 Dec 2026) ─────────────────────────
// Nick's July design (@PHC_ClientCare_Bot), now for NICK clients and fed by the VIP desk Pipeline.
// 1. The VIP desk posts its deals here (hubAction pay_sync / pay_remove, key PAY_SYNC_KEY).
// 2. One row per deal in the Payments tab of the Master Sheet. Nick only types Language and Group ID.
// 3. From 9:00 Phnom Penh time, once a day: on the 1st of the due month, 7 days before the due date,
//    and every 7 days while overdue, Nick gets a review message. Nothing reaches a client until Nick taps.
// 4. Send to group posts in the client's Telegram group; Copy message sends Nick plain text to paste.
// This file is copied into NickReakhBot_Cloud.gs as is by build-cloud-script.cjs.

var PAY_SHEET_NAME = 'Payments';
var PAY_HEADERS = ['Deal ID', 'Client', 'Project', 'Unit', 'Language', 'Next payment', 'Due', 'Amount', 'Paid', 'Group ID', 'Last reminder', 'Schedule (do not edit)', 'Updated'];
var PAY_COL = { id: 1, client: 2, project: 3, unit: 4, lang: 5, next: 6, due: 7, amount: 8, paid: 9, group: 10, last: 11, sched: 12, updated: 13 };
var PAY_MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function payGetSheet_() {
  var ss = getTargetSpreadsheet();
  if (!ss) return null;
  var sh = ss.getSheetByName(PAY_SHEET_NAME);
  if (!sh) {
    sh = ss.insertSheet(PAY_SHEET_NAME);
    sh.getRange(1, 1, 1, PAY_HEADERS.length).setValues([PAY_HEADERS]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.getRange(2, PAY_COL.group, 999, 1).setNumberFormat('@');
  }
  return sh;
}

// Sheets turns a typed chat id into a Number; Telegram then answers "chat not found" (July gotcha)
function payNormalizeChatId(v) {
  if (v === null || v === undefined) return '';
  if (typeof v === 'number') return String(Math.trunc(v));
  return String(v).replace(/^'/, '').trim();
}

function payUsd(n) {
  var v = Math.round(Number(n || 0) * 100) / 100;
  var parts = v.toFixed(2).split('.');
  return '$' + parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + '.' + parts[1];
}

// 'YYYY-MM-DD' to 'Jan 31, 2027', the same as the VIP desk
function payFmtDate(iso) {
  var m = String(iso || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return String(iso || '');
  return PAY_MON[Number(m[2]) - 1] + ' ' + Number(m[3]) + ', ' + m[1];
}

function payTodayIso_() {
  return Utilities.formatDate(new Date(Date.now()), 'Asia/Phnom_Penh', 'yyyy-MM-dd');
}

function payDaysBetween_(fromIso, toIso) {
  var a = fromIso.split('-'), b = toIso.split('-');
  var da = Date.UTC(Number(a[0]), Number(a[1]) - 1, Number(a[2]));
  var db = Date.UTC(Number(b[0]), Number(b[1]) - 1, Number(b[2]));
  return Math.round((db - da) / 86400000);
}

function payNextRow_(rows) {
  for (var i = 0; i < rows.length; i++) if (rows[i].status !== 'paid') return rows[i];
  return null;
}

function payIsJa_(lang) {
  return /^(ja|jp|japanese|日本)/i.test(String(lang || 'Japanese'));
}

// ── hub actions from the VIP desk ──
function handlePaySyncAction_(body) {
  var expected = String(PropertiesService.getScriptProperties().getProperty('PAY_SYNC_KEY') || '').trim();
  if (!expected || String(body.payKey || '').trim() !== expected) return { ok: false, error: 'unauthorized' };
  var sh = payGetSheet_();
  if (!sh) return { ok: false, error: 'no_sheet' };
  var lock = LockService.getScriptLock();
  try { lock.waitLock(20000); } catch (e) { return { ok: false, error: 'busy' }; }
  try {
    var last = sh.getLastRow();
    var ids = last > 1 ? sh.getRange(2, PAY_COL.id, last - 1, 1).getValues().map(function (r) { return String(r[0]); }) : [];
    if (body.hubAction === 'pay_remove') {
      var at = ids.indexOf(String(body.id || ''));
      if (at >= 0) sh.deleteRow(at + 2);
      return { ok: true, removed: at >= 0 };
    }
    var deals = Array.isArray(body.deals) ? body.deals.slice(0, 200) : [];
    var now = new Date();
    deals.forEach(function (d) {
      if (!d || !d.id || !Array.isArray(d.rows)) return;
      var rows = d.rows.slice(0, 80).map(function (r) {
        return { kind: String(r.kind || ''), stage: String(r.stage || '').slice(0, 80), date: String(r.date || '').slice(0, 10), amount: Number(r.amount || 0), status: r.status === 'paid' ? 'paid' : 'unpaid' };
      });
      var next = payNextRow_(rows);
      var paidCount = rows.filter(function (r) { return r.status === 'paid'; }).length;
      var sched = JSON.stringify({ client: String(d.client || '').slice(0, 80), projName: String(d.projName || '').slice(0, 60), projCode: String(d.projCode || '').slice(0, 12), uid: String(d.uid || '').slice(0, 12), beds: String(d.beds || '').slice(0, 20), size: String(d.size || '').slice(0, 20), net: Number(d.net || 0), rows: rows });
      var values = {};
      values[PAY_COL.client] = String(d.client || '');
      values[PAY_COL.project] = String(d.projName || '');
      values[PAY_COL.unit] = String(d.uid || '');
      values[PAY_COL.next] = next ? next.stage : 'All paid';
      values[PAY_COL.due] = next ? payFmtDate(next.date) : '';
      values[PAY_COL.amount] = next ? payUsd(next.amount) : '';
      values[PAY_COL.paid] = paidCount + ' / ' + rows.length;
      values[PAY_COL.sched] = sched;
      values[PAY_COL.updated] = now;
      var rowAt = ids.indexOf(String(d.id));
      if (rowAt < 0) {
        var fresh = [];
        for (var c = 1; c <= PAY_HEADERS.length; c++) fresh.push(values[c] !== undefined ? values[c] : '');
        fresh[PAY_COL.id - 1] = String(d.id);
        fresh[PAY_COL.lang - 1] = 'Japanese';
        sh.appendRow(fresh);
        sh.getRange(sh.getLastRow(), PAY_COL.id).setNumberFormat('@').setValue(String(d.id));
        ids.push(String(d.id));
      } else {
        // Language, Group ID and Last reminder are Nick's and the bot's: never overwritten here
        [PAY_COL.client, PAY_COL.project, PAY_COL.unit, PAY_COL.next, PAY_COL.due, PAY_COL.amount, PAY_COL.paid, PAY_COL.sched, PAY_COL.updated].forEach(function (col) {
          sh.getRange(rowAt + 2, col).setValue(values[col]);
        });
      }
    });
    return { ok: true, synced: deals.length };
  } finally {
    lock.releaseLock();
  }
}

// ── the message, the same words as the VIP desk Remind button ──
// Nick, 9 Dec 2026: before the due date a friendly notice (no warning, no signature, no LINE request);
// after the due date a separate overdue notice that mentions the SPA late payment charge.
function payBuildMessage_(info, row, lang, daysUntil) {
  var ja = payIsJa_(lang);
  var projName = info.projName || '';
  var client = info.client || (ja ? 'お客様' : 'Valued Client');
  var unitDesc = [info.uid, info.beds, info.size].filter(Boolean).join(' | ');
  var date = payFmtDate(row.date);
  var amount = payUsd(row.amount);
  var kind = row.kind.indexOf('installment-') === 0 ? 'installment' : (row.kind === 'payoff' ? 'spa' : row.kind);
  var overdue = daysUntil < 0;
  var late = Math.abs(daysUntil);
  if (ja) {
    if (overdue) {
      var labelJa = { booking: 'ご予約金のお支払い', spa: 'SPAお支払い', installment: '分割お支払い', handover: '残代金のお支払い' }[kind] || 'お支払い';
      return '**' + projName + ' | お支払い期日経過のご連絡**\n\n' + client + ' 様\n\n' + labelJa + 'の期日（' + date + '）を過ぎておりますが、現在までにご入金の確認ができておりません。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + info.uid + '\n▫️ お支払い額: ' + amount + '\n▫️ ステータス: 期日を' + late + '日経過\n\n売買契約書（SPA）の規定により、延滞金が発生する場合がございます。至急お手続きをお願いいたします。\nすでにお振込み済みの場合は、送金控えをお送りください。行き違いの際はご容赦ください。';
    }
    var statusJa = daysUntil === 0 ? '本日がお支払い期日です' : 'お支払い期限まであと' + daysUntil + '日';
    var thanksJa = '\n\nお手続き完了後、送金控えをお送りいただけますと幸いです。';
    var t = {
      booking: '**' + projName + ' | ご予約金のご案内**\n\n' + client + ' 様\n\nご予約金のお支払いについてご案内いたします。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + unitDesc + '\n▫️ お支払い額: ' + amount + '\n▫️ お支払い期日: ' + date + '\n▫️ ステータス: ' + statusJa + thanksJa,
      spa: '**' + projName + ' | SPAお支払いのご案内**\n\n' + client + ' 様\n\nSPA（売買契約書）お支払いの時期が近づいております。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + info.uid + '\n▫️ お支払い予定額: ' + amount + '\n▫️ お支払い期日: ' + date + '\n▫️ ステータス: ' + statusJa + thanksJa,
      installment: '**' + projName + ' | 分割お支払いのご案内**\n\n' + client + ' 様\n\n今月の分割お支払いについてご案内いたします。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + info.uid + '\n▫️ お支払い額: ' + amount + '\n▫️ お支払い期日: ' + date + '\n▫️ ステータス: ' + statusJa + thanksJa,
      handover: '**' + projName + ' | お引き渡しのご案内**\n\n' + client + ' 様\n\nご購入物件のお引き渡し時期が近づいております。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + unitDesc + '\n▫️ 残代金: ' + amount + '\n▫️ 予定時期: ' + date + '\n\n鍵のお引き渡しおよび現地確認の日程調整のため、残代金のご準備をお願いいたします。'
    };
    return t[kind] || t.installment;
  }
  var upper = projName.toUpperCase();
  if (overdue) {
    var labelEn = { booking: 'booking fee', spa: 'SPA payment', installment: 'installment', handover: 'handover balance' }[kind] || 'payment';
    return '**' + upper + ' | PAYMENT OVERDUE NOTICE**\n\nDear ' + client + ',\n\nOur records show that your ' + labelEn + ' due on ' + date + ' has not yet been received.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + info.uid + '\n▫️ Amount Due: ' + amount + '\n▫️ Status: Overdue by ' + late + ' days\n\nUnder your SPA, late payments may be subject to a late payment charge. Please arrange the payment as soon as possible. If you have already paid, please share your transfer confirmation and kindly disregard this message.';
  }
  var status = daysUntil === 0 ? 'Due today' : 'Due in ' + daysUntil + ' days';
  var thanksEn = '\n\nOnce the transfer is completed, kindly share your transfer confirmation.';
  var e = {
    booking: '**' + upper + ' | BOOKING FEE REMINDER**\n\nDear ' + client + ',\n\nThis is a reminder regarding your booking fee.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + unitDesc + '\n▫️ Amount Due: ' + amount + '\n▫️ Due Date: ' + date + '\n▫️ Status: ' + status + thanksEn,
    spa: '**' + upper + ' | SPA PAYMENT REMINDER**\n\nDear ' + client + ',\n\nThis is a reminder regarding your upcoming SPA payment.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + info.uid + '\n▫️ SPA Amount Due: ' + amount + '\n▫️ Due Date: ' + date + '\n▫️ Status: ' + status + thanksEn,
    installment: '**' + upper + ' | INSTALLMENT REMINDER**\n\nDear ' + client + ',\n\nPlease find your installment details for this month below.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + info.uid + '\n▫️ Amount Due: ' + amount + '\n▫️ Due Date: ' + date + '\n▫️ Status: ' + status + thanksEn,
    handover: '**' + upper + ' | HANDOVER NOTICE**\n\nDear ' + client + ',\n\nYour unit is approaching handover.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + unitDesc + '\n▫️ Handover Balance: ' + amount + '\n▫️ Target Date: ' + date + '\n\nPlease prepare the final payment so we can schedule your key handover and inspection.'
  };
  return e[kind] || e.installment;
}

function payEsc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
// **bold** to Telegram HTML; for LINE / WhatsApp the stars are simply removed
function payToHtml_(text) { return payEsc_(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
function payToPlain_(text) { return String(text).replace(/\*\*(.+?)\*\*/g, '$1'); }

// ── the daily check ──
function payReadDeals_(sh) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  var vals = sh.getRange(2, 1, last - 1, PAY_HEADERS.length).getValues();
  var out = [];
  vals.forEach(function (v, i) {
    var info = null;
    try { info = JSON.parse(v[PAY_COL.sched - 1] || ''); } catch (e) { info = null; }
    if (!info || !Array.isArray(info.rows)) return;
    out.push({ rowNum: i + 2, id: String(v[PAY_COL.id - 1]), lang: String(v[PAY_COL.lang - 1] || 'Japanese'), group: payNormalizeChatId(v[PAY_COL.group - 1]), last: String(v[PAY_COL.last - 1] || ''), info: info });
  });
  return out;
}

// Which reminder is due today for this deal, if any (Nick, 9 Dec 2026; clients pay from the 1st to the due date):
// on the 1st of the due month, 7 days before the due date, then every 7 days while overdue
function payDueReminder_(deal, todayIso, force) {
  var next = payNextRow_(deal.info.rows);
  if (!next || !next.date) return null;
  if (deal.last.indexOf('paid:' + next.kind) >= 0) return null;
  var days = payDaysBetween_(todayIso, next.date);
  var firstOfDueMonth = todayIso.slice(8, 10) === '01' && todayIso.slice(0, 7) === String(next.date).slice(0, 7) && days > 0;
  var hit = firstOfDueMonth || days === 7 || (days < 0 && (-days) % 7 === 0);
  if (!force) {
    if (!hit) return null;
    if (deal.last.indexOf(todayIso + '|' + next.kind) >= 0) return null;
  }
  return { row: next, days: days };
}

function paySendReview_(token, deal, due, todayIso) {
  var text = payBuildMessage_(deal.info, due.row, deal.lang, due.days);
  PropertiesService.getScriptProperties().setProperty('PAYMSG_' + deal.id, JSON.stringify({ k: due.row.kind, t: text, g: deal.group }));
  var info = deal.info;
  var paidRows = info.rows.filter(function (r) { return r.status === 'paid'; });
  var paidSum = paidRows.reduce(function (s, r) { return s + Number(r.amount || 0); }, 0);
  var when = due.days > 0 ? 'in ' + due.days + ' days' : (due.days === 0 ? 'today' : Math.abs(due.days) + ' days overdue');
  var head = '<b>Payment reminder ready</b>\n\n' +
    '▫️ <b>Client:</b> ' + payEsc_(info.client || 'Unnamed') + '\n' +
    '▫️ <b>Unit:</b> ' + payEsc_((info.projCode || info.projName) + ' · ' + info.uid) + '\n' +
    '▫️ <b>Payment:</b> ' + payEsc_(due.row.stage) + ' · ' + payUsd(due.row.amount) + '\n' +
    '▫️ <b>Due:</b> ' + payFmtDate(due.row.date) + ' · ' + when + '\n' +
    '▫️ <b>Paid so far:</b> ' + paidRows.length + ' of ' + info.rows.length + ' · ' + payUsd(paidSum) + '\n' +
    '▫️ <b>Sends to:</b> ' + (deal.group ? 'client group' : 'no group yet, copy only') + ', ' + (payIsJa_(deal.lang) ? 'Japanese' : 'English') + '\n\n' +
    '<blockquote>The client message is below. Nothing is sent until you tap.</blockquote>\n\n' +
    payToHtml_(text);
  var kb = [];
  kb.push(deal.group ? [{ text: 'Send to group', callback_data: 'pr:g:' + deal.id }, { text: 'Copy message', callback_data: 'pr:c:' + deal.id }] : [{ text: 'Copy message', callback_data: 'pr:c:' + deal.id }]);
  kb.push([{ text: 'Already paid', callback_data: 'pr:p:' + deal.id }, { text: 'Skip', callback_data: 'pr:s:' + deal.id }]);
  var res = sendTelegram('sendMessage', token, { chat_id: NICK_CHAT_ID, parse_mode: 'HTML', disable_web_page_preview: true, text: head, reply_markup: { inline_keyboard: kb } });
  return !!(res && res.ok);
}

function payMarkLast_(sh, deal, mark) {
  var cell = sh.getRange(deal.rowNum, PAY_COL.last);
  var prev = String(cell.getValue() || '');
  cell.setValue((mark + (prev ? ' ; ' + prev : '')).slice(0, 300));
}

// Called by cloudModeWatchdog; runs once a day from 9:00 Phnom Penh time
function sendPaymentReminders(token) {
  var props = PropertiesService.getScriptProperties();
  var todayIso = payTodayIso_();
  var hour = Number(Utilities.formatDate(new Date(Date.now()), 'Asia/Phnom_Penh', 'H'));
  if (hour < 9 || props.getProperty('PAY_REMIND_DAY') === todayIso) return;
  var sh = payGetSheet_();
  if (!sh) return;
  props.setProperty('PAY_REMIND_DAY', todayIso);
  payReadDeals_(sh).forEach(function (deal) {
    var due = payDueReminder_(deal, todayIso, false);
    if (!due) return;
    if (paySendReview_(token, deal, due, todayIso)) payMarkLast_(sh, deal, todayIso + '|' + due.row.kind);
  });
}

// /paytest (Nick only): sends the review for every deal's next payment now, whatever the date, to try the buttons
function payTestNow_(token) {
  var sh = payGetSheet_();
  if (!sh) return 'No Master Sheet found.';
  var deals = payReadDeals_(sh);
  if (!deals.length) return 'The Payments tab is empty. Open the VIP desk, set the key in Configure and tap Sync all deals now.';
  var n = 0;
  deals.forEach(function (deal) {
    var due = payDueReminder_(deal, payTodayIso_(), true);
    if (due && paySendReview_(token, deal, due, payTodayIso_())) n++;
  });
  return n ? 'Test: ' + n + ' review message(s) sent above. Nothing went to any client.' : 'Every deal is fully paid.';
}

// ── Nick's buttons ──
function handlePayReminderCallback(cbId, dataStr, chatId, messageId, user, token) {
  if (String(user.id || chatId) !== String(NICK_CHAT_ID)) {
    sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId });
    return;
  }
  var m = String(dataStr).match(/^pr:([gcps]):(\w{1,30})$/);
  if (!m) { sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId }); return; }
  var act = m[1], id = m[2];
  var props = PropertiesService.getScriptProperties();
  var rec = null;
  try { rec = JSON.parse(props.getProperty('PAYMSG_' + id) || ''); } catch (e) { rec = null; }
  if (!rec) {
    sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: 'This reminder is old. Use /paytest for a new one.', show_alert: true });
    return;
  }
  var label = '';
  if (act === 'g') {
    if (!rec.g) { sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: 'No Group ID for this client yet.', show_alert: true }); return; }
    // Phase 1 posts with this bot (REAKH). After Nick's check, PAY_GROUP_BOT_TOKEN (set in Script Properties) makes @Nick_Cambodia_Bot post instead.
    var groupToken = String(props.getProperty('PAY_GROUP_BOT_TOKEN') || '').trim() || token;
    var res = sendTelegram('sendMessage', groupToken, { chat_id: rec.g, parse_mode: 'HTML', disable_web_page_preview: true, text: payToHtml_(rec.t) });
    if (!res || !res.ok) {
      sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: 'Could not send: ' + String((res && res.description) || 'unknown error').slice(0, 150) + '. Is the bot in that group?', show_alert: true });
      return;
    }
    label = 'Sent to group';
  } else if (act === 'c') {
    sendTelegram('sendMessage', token, { chat_id: NICK_CHAT_ID, disable_web_page_preview: true, text: payToPlain_(rec.t) });
    label = 'Copied below: long press, copy, paste to the client';
  } else if (act === 'p') {
    var sh = payGetSheet_();
    var deal = sh ? payReadDeals_(sh).filter(function (d) { return d.id === id; })[0] : null;
    if (deal) payMarkLast_(sh, deal, 'paid:' + rec.k);
    label = 'Marked paid here. Also tap Paid in the VIP desk.';
  } else {
    label = 'Skipped';
  }
  if (act !== 'c') props.deleteProperty('PAYMSG_' + id);
  sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: label.slice(0, 190) });
  sendTelegram('editMessageReplyMarkup', token, { chat_id: chatId, message_id: messageId, reply_markup: { inline_keyboard: [[{ text: label.slice(0, 60), callback_data: 'prx' }]] } });
}

// In a group the bot only answers /groupid and stays quiet otherwise
function handlePayGroupMessage(msg, token) {
  var text = String(msg.text || '').trim().toLowerCase();
  if (text.indexOf('/groupid') !== 0) return;
  sendTelegram('sendMessage', token, {
    chat_id: String(msg.chat.id), parse_mode: 'HTML',
    text: 'Group ID: <code>' + payEsc_(String(msg.chat.id)) + '</code>\nPaste this number into the Group ID column of the Payments tab.'
  });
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
    if (update && (update.hubAction === 'pay_sync' || update.hubAction === 'pay_remove')) {
      return ContentService.createTextOutput(JSON.stringify(handlePaySyncAction_(update)))
        .setMimeType(ContentService.MimeType.JSON);
    }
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
    // In a client group the bot only answers /groupid (payment reminders) and stays quiet otherwise
    if (msg.chat && (msg.chat.type === 'group' || msg.chat.type === 'supergroup')) {
      handlePayGroupMessage(msg, token);
      return;
    }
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
    const card = nbEngine().cards.buildProjectsMenuCard(nbLang(userLang));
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
  if (String(chatId) === String(NICK_CHAT_ID) && cmd === '/paytest') {
    sendTelegram('sendMessage', token, { chat_id: chatId, text: payTestNow_(token) });
    return;
  }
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

  if (dataStr.indexOf('pr:') === 0 || dataStr === 'prx') {
    if (dataStr === 'prx') { sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId }); return; }
    handlePayReminderCallback(cbId, dataStr, chatId, messageId, user, token);
    return;
  }

  if (/^tc[fa]_\d+$/.test(dataStr) || dataStr === 'tcx') {
    handleTourDecision(cbId, dataStr, chatId, messageId, user, token);
    return;
  }

  // Developer projects: the same screens as @Nick_Cambodia_Bot (reakh-project-screens.js); older buttons in chats map to them
  dataStr = nbMapLegacyCallback(dataStr);
  if (nbHandleProjectCallback(cbId, dataStr, chatId, messageId, user, userLang, token)) return;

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
        ? '<b>ご指定の日時（' + escapeHtml(dayLabel) + ' ' + timeLabel + '）は先約が入りました。</b>\n\n空きのある別の日時をお選びください：'
        : '<b>' + escapeHtml(dayLabel) + ' at ' + timeLabel + ' is no longer available.</b>\n\nHere are the next available times:';
      const altKeyboard = buildRecommendedSlotsKeyboard(recSlots, fmt, unit, isJP);
      editTelegram(chatId, messageId, token, conflictText, altKeyboard);
      return;
    }

    let calRes = { created: false, meetLink: '' };
    if (String(userId) !== String(NICK_CHAT_ID) && slotWindow) {
      calRes = createPendingTourEvent(slotWindow.start, slotWindow.end, displayName, fmtLabel, user, userLang, fmt === 'video', '@Nick_REAKH_Bot');
    }

    const confirmText = isJP ?
      '<b>内覧のご希望を受け付けました</b>\n\n' +
      '▫️ <b>形式：</b> ' + fmtLabel + '\n' +
      '▫️ <b>希望枠：</b> ' + escapeHtml(dayLabel) + ' ' + timeLabel + '（プノンペン時間）\n' +
      '▫️ <b>対象：</b> ' + escapeHtml(displayName) + '\n' +
      '▫️ <b>担当：</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nickが日程を確認し、1営業日以内にご連絡いたします。</blockquote>\n\n' +
      'お急ぎの場合は、以下のボタンより直接ご連絡いただけます：' :
      '<b>Tour requested</b>\n\n' +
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
      const rec = { l: userLang, f: fmt, u: unit, tc: timeCode, d: slotWindow ? Utilities.formatDate(slotWindow.start, 'Asia/Phnom_Penh', 'yyyy-MM-dd') : '', s: slotWindow ? slotWindow.start.getTime() : 0, e: calRes.eventId || '', m: calRes.meetLink || '', st: 'pending' };
      if (rec.s) tourSaveRecord(userId, rec);
      const idObj = formatClientIdentity(user);
      const chatLink = tourChatLink(user);
      const nickKb = [[{ text: 'Confirm tour', callback_data: 'tcf_' + userId }], [{ text: 'Ask for another time', callback_data: 'tca_' + userId }]];
      if (user.username) nickKb.push([{ text: 'Open chat with ' + String(user.first_name || user.username).slice(0, 20) + ' ↗', url: chatLink }]);
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: '<b>New tour request</b>\n\n' +
          '▫️ <b>Client:</b> ' + escapeHtml(idObj.label) + '\n' +
          '▫️ <b>Language:</b> ' + tourLangName(userLang) + '\n' +
          '▫️ <b>Tour:</b> ' + (fmt === 'video' ? 'Video call' : 'In person in Phnom Penh') + '\n' +
          '▫️ <b>When:</b> ' + (rec.s ? tourWhenLabel(rec.s, false) : escapeHtml(dayLabel) + ' ' + timeLabel) + ' (Phnom Penh time)\n' +
          '▫️ <b>Interest:</b> ' + escapeHtml(displayName) + '\n' +
          (calRes.meetLink ? '▫️ <b>Google Meet:</b> ' + escapeHtml(calRes.meetLink) + '\n' : '') +
          (user.username ? '' : '▫️ <b>Open chat:</b> ' + chatLink + '\n') +
          '\n<blockquote>' + (calRes.created ? 'Calendar invite sent. Tap Yes in your calendar for your diary.' : 'Not added to the Calendar. Please check it.') + '</blockquote>',
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: { inline_keyboard: nickKb }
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
      '<b>ありがとうございます</b>\n\n' +
      '▫️ <b>目的：</b> ' + goalLabel + '\n' +
      '▫️ <b>時期：</b> ' + timeLabel + '\n' +
      '▫️ <b>担当：</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nickが内容を確認し、1営業日以内にご連絡いたします。</blockquote>' :
      '<b>Thank you</b>\n\n' +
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
      '<b>物件掲載のお申し込みを受け付けました</b>\n\n' +
      '▫️ <b>目的：</b> ' + goalLabel + '\n' +
      '▫️ <b>プロジェクト：</b> ' + projLabel + '\n' +
      '▫️ <b>間取り：</b> ' + bedLabel + '\n' +
      '▫️ <b>担当窓口：</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nickが近隣相場と成約データを精査し、1営業日以内にご連絡いたします。</blockquote>\n\n' +
      'お部屋の写真や希望価格を直接お送りいただく場合は、以下よりご連絡ください：' :
      '<b>Property intake received</b>\n\n' +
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
      [{ text: isJP ? 'この条件の新着通知を受け取る' : 'Alert me to new matches', callback_data: 'srch_alert_on' }],
      [
        { text: isJP ? '条件を変更する' : 'Change my search', callback_data: 'srch_step0_start' },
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
    keyboard.push([{ text: isJP ? '次の3件を見る' : 'Next 3 listings', callback_data: 'srch_pg_' + (curPage + 1) }]);
  } else if (totalPages > 1 && curPage === totalPages) {
    keyboard.push([{ text: isJP ? '最初の3件に戻る' : 'Back to first 3', callback_data: 'srch_pg_1' }]);
  }

  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickに相談 ↗' : 'Message Nick on Telegram ↗';
  keyboard.push([{ text: contactText, url: contactUrl }]);
  keyboard.push([{ text: isJP ? 'この条件の新着通知を受け取る' : 'Alert me to new matches', callback_data: 'srch_alert_on' }]);
  keyboard.push([
    { text: isJP ? '条件を変更する' : 'Change my search', callback_data: 'srch_step0_start' },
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

// ── 8. /TOUR 3-STEP HELPERS ───────────────────────────────────

function getTourStep1(lang, unitRef) {
  const isJP = lang === 'JP';
  const unit = unitRef || 'PORTFOLIO';
  const text = isJP ?
    '<b>内覧を予約</b>\n<i>ステップ1/3</i>\n\nどのように物件をご覧になりますか？' :
    '<b>Book a Tour</b>\n<i>Step 1 of 3</i>\n\nHow would you like to see the property?';

  const inline_keyboard = isJP ? [
    [{ text: 'プノンペンで現地内覧', callback_data: 'tour_fmt_inperson_' + unit }],
    [{ text: 'ビデオ通話で内覧', callback_data: 'tour_fmt_video_' + unit }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: 'In person in Phnom Penh', callback_data: 'tour_fmt_inperson_' + unit }],
    [{ text: 'Video call', callback_data: 'tour_fmt_video_' + unit }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getTourStep2(lang, fmt, unitRef) {
  const isJP = lang === 'JP';
  const unit = unitRef || 'PORTFOLIO';
  const text = isJP ?
    '<b>日程を選択</b>\n<i>ステップ2/3</i>\n\nご希望の日程をお選びください：' :
    '<b>Pick a day</b>\n<i>Step 2 of 3</i>\n\nWhich day works best for your schedule?';

  const inline_keyboard = isJP ? [
    [{ text: '今日', callback_data: 'tour_day_today_' + fmt + '_' + unit }],
    [{ text: '明日', callback_data: 'tour_day_tomorrow_' + fmt + '_' + unit }],
    [{ text: '今週中', callback_data: 'tour_day_thisweek_' + fmt + '_' + unit }],
    [{ text: '戻る', callback_data: 'tour_back_fmt_' + unit }]
  ] : [
    [{ text: 'Today', callback_data: 'tour_day_today_' + fmt + '_' + unit }],
    [{ text: 'Tomorrow', callback_data: 'tour_day_tomorrow_' + fmt + '_' + unit }],
    [{ text: 'This week', callback_data: 'tour_day_thisweek_' + fmt + '_' + unit }],
    [{ text: 'Back', callback_data: 'tour_back_fmt_' + unit }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getTourStep3(lang, day, fmt, unitRef) {
  const isJP = lang === 'JP';
  const unit = unitRef || 'PORTFOLIO';

  if (day === 'thisweek') {
    const weekSlots = findNextOpenTourSlots(1, 4, fmt, unit, isJP);
    const text = isJP
      ? '<b>空き時間を選択</b>\n<i>ステップ3/3 · プノンペン時間</i>\n\n今週の予約可能な時間帯はこちらです：'
      : '<b>Pick an available time</b>\n<i>Step 3 of 3 · Phnom Penh time</i>\n\nNext open slots this week:';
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
    rows.push([{ text: isJP ? '戻る' : 'Back', callback_data: 'tour_back_day_' + fmt + '_' + unit }]);
    const text = isJP
      ? '<b>時間を選択（' + escapeHtml(dayLabel) + '）</b>\n<i>ステップ3/3 · プノンペン時間</i>\n\nご希望の時間帯をお選びください：'
      : '<b>Pick a time (' + escapeHtml(dayLabel) + ')</b>\n<i>Step 3 of 3 · Phnom Penh time</i>\n\nAvailable time windows:';
    return { text: text, reply_markup: { inline_keyboard: rows } };
  }

  // Chosen day is full or past -> automatically recommend next open slots
  const recSlots = findNextOpenTourSlots(offset + 1, 4, fmt, unit, isJP);
  const text = isJP
    ? '<b>' + escapeHtml(dayLabel) + ' は満席です</b>\n<i>ステップ3/3 · プノンペン時間</i>\n\n代わりに予約可能な直近の候補時間はこちらです：'
    : '<b>No open slots left for ' + escapeHtml(dayLabel) + '</b>\n<i>Step 3 of 3 · Phnom Penh time</i>\n\nRecommended next available times:';
  return { text: text, reply_markup: buildRecommendedSlotsKeyboard(recSlots, fmt, unit, isJP) };
}

// ── 9. /NICK 3-STEP HELPERS ───────────────────────────────────

function getAskNickStep1(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '<b>Nickに相談</b>\n<i>ステップ1/3</i>\n\nご利用の目的をお選びください。' :
    '<b>Ask Nick</b>\n<i>Step 1 of 3</i>\n\nWhat is this for?';

  const inline_keyboard = isJP ? [
    [{ text: '自分で住む', callback_data: 'ask_goal_live' }],
    [{ text: '投資する', callback_data: 'ask_goal_invest' }],
    [{ text: '賃貸に出す', callback_data: 'ask_goal_rentout' }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: 'Live in it', callback_data: 'ask_goal_live' }],
    [{ text: 'Invest', callback_data: 'ask_goal_invest' }],
    [{ text: 'Rent it out', callback_data: 'ask_goal_rentout' }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getAskNickStep2(lang, goal) {
  const isJP = lang === 'JP';
  const g = goal || 'invest';
  const text = isJP ?
    '<b>Nickに相談</b>\n<i>ステップ2/3</i>\n\nいつ頃をご検討ですか？' :
    '<b>Ask Nick</b>\n<i>Step 2 of 3</i>\n\nWhen are you planning to buy or rent?';

  const inline_keyboard = isJP ? [
    [{ text: 'すぐに', callback_data: 'ask_time_now_' + g }],
    [{ text: '⏳ 3か月から6か月後', callback_data: 'ask_time_mid_' + g }],
    [{ text: 'まだ先', callback_data: 'ask_time_later_' + g }],
    [{ text: '戻る', callback_data: 'ask_back_goal' }]
  ] : [
    [{ text: 'Now', callback_data: 'ask_time_now_' + g }],
    [{ text: '⏳ In 3 to 6 months', callback_data: 'ask_time_mid_' + g }],
    [{ text: 'Later', callback_data: 'ask_time_later_' + g }],
    [{ text: 'Back', callback_data: 'ask_back_goal' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getAskNickStep3(lang, goal, time) {
  const isJP = lang === 'JP';
  const g = goal || 'invest';
  const t = time || 'now';
  const text = isJP ?
    '<b>Nickに相談</b>\n<i>ステップ3/3</i>\n\nご希望の連絡方法をお選びください。' :
    '<b>Ask Nick</b>\n<i>Step 3 of 3</i>\n\nHow should Nick reply?';

  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const inline_keyboard = isJP ? [
    [{ text: 'LINEで直接相談 ↗', url: contactUrl }],
    [{ text: 'TelegramでNickから連絡', callback_data: 'ask_reply_first_' + g + '_' + t }],
    [{ text: '戻る', callback_data: 'ask_back_time_' + g }]
  ] : [
    [{ text: 'Message Nick now on Telegram ↗', url: contactUrl }],
    [{ text: 'Nick messages me first', callback_data: 'ask_reply_first_' + g + '_' + t }],
    [{ text: 'Back', callback_data: 'ask_back_time_' + g }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 10. /LIST OWNER INTAKE 3-STEP HELPERS ─────────────────────

function getOwnerIntakeStep1(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '<b>物件掲載・募集（オーナー様専用）</b>\n<i>ステップ1/3 · 目的</i>\n\n所有コンドミニアムの売却または賃貸募集をお選びください：' :
    '<b>List Your Property</b>\n<i>Step 1 of 3 · Owner Intake</i>\n\nAre you looking to sell or rent out your condominium in Phnom Penh?';

  const inline_keyboard = isJP ? [
    [{ text: 'コンドミニアム売却', callback_data: 'owner_goal_sell' }],
    [{ text: '賃貸募集（入居者募集）', callback_data: 'owner_goal_rent' }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: 'Sell My Condo', callback_data: 'owner_goal_sell' }],
    [{ text: 'Rent My Condo', callback_data: 'owner_goal_rent' }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getOwnerIntakeStep2(lang, goal) {
  const isJP = lang === 'JP';
  const g = goal || 'sell';
  const text = isJP ?
    '<b>物件掲載・募集（オーナー様専用）</b>\n<i>ステップ2/3 · 物件名</i>\n\n所有物件のプロジェクトまたはエリアをお選びください：' :
    '<b>List Your Property</b>\n<i>Step 2 of 3 · Development</i>\n\nWhich development or project is your property in?';

  const inline_keyboard = isJP ? [
    [{ text: 'Time Square シリーズ', callback_data: 'owner_proj_TS_' + g }],
    [{ text: 'Mekong View シリーズ', callback_data: 'owner_proj_MV_' + g }],
    [{ text: 'BKK1 / 桑園エリア', callback_data: 'owner_proj_BKK_' + g }],
    [{ text: 'その他プノンペン市内', callback_data: 'owner_proj_OTHER_' + g }],
    [{ text: '戻る', callback_data: 'owner_start_wizard' }]
  ] : [
    [{ text: 'Time Square Series', callback_data: 'owner_proj_TS_' + g }],
    [{ text: 'Mekong View Series', callback_data: 'owner_proj_MV_' + g }],
    [{ text: 'BKK1 / Chamkarmon', callback_data: 'owner_proj_BKK_' + g }],
    [{ text: 'Other Phnom Penh District', callback_data: 'owner_proj_OTHER_' + g }],
    [{ text: 'Back', callback_data: 'owner_start_wizard' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getOwnerIntakeStep3(lang, goal, proj) {
  const isJP = lang === 'JP';
  const g = goal || 'sell';
  const p = proj || 'TS';
  const text = isJP ?
    '<b>物件掲載・募集（オーナー様専用）</b>\n<i>ステップ3/3 · 間取り</i>\n\nお部屋の間取り・広さをお選びください：' :
    '<b>List Your Property</b>\n<i>Step 3 of 3 · Unit Layout</i>\n\nWhat is the bedroom count or layout of your unit?';

  const inline_keyboard = isJP ? [
    [{ text: '1LDK / スタジオ (30から50㎡)', callback_data: 'owner_bed_1BR_' + p + '_' + g }],
    [{ text: '2LDK (55から80㎡)', callback_data: 'owner_bed_2BR_' + p + '_' + g }],
    [{ text: '3LDK以上 / ペントハウス (90㎡以上)', callback_data: 'owner_bed_3BR_' + p + '_' + g }],
    [{ text: '戻る', callback_data: 'owner_back_proj_' + g }]
  ] : [
    [{ text: 'Studio / 1 bedroom (30 to 50 sqm)', callback_data: 'owner_bed_1BR_' + p + '_' + g }],
    [{ text: '2 bedrooms (55 to 80 sqm)', callback_data: 'owner_bed_2BR_' + p + '_' + g }],
    [{ text: '3+ bedrooms / Penthouse (90+ sqm)', callback_data: 'owner_bed_3BR_' + p + '_' + g }],
    [{ text: 'Back', callback_data: 'owner_back_proj_' + g }]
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
  if (s === 'menu_projects' || s === 'pj:menu') return 'Projects directory';
  if (s.indexOf('pj:view:') === 0) return 'Project: ' + s.slice(8);
  if (s.indexOf('pj:sheets:') === 0) return 'Price Sheets: ' + s.slice(10);
  if (s.indexOf('pj:units:') === 0) return 'Project Units: ' + s.slice(9);
  if (s.indexOf('pj:pick:') === 0) return 'Unit: ' + s.slice(8).replace(':', ' ');
  if (s.indexOf('qtpdf:') === 0) return 'PDF Quote: ' + s.slice(6).replace(':', ' ');
  if (s.indexOf('qt:') === 0) { const q = s.slice(3).split(':'); return 'Payment schedule: ' + q[0] + ' ' + q[1] + (q[2] ? ' ' + q[2] + '%' : ''); }
  if (s.indexOf('hu:') === 0) return 'Admin status';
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
  rows.push([{ text: isJP ? '戻る' : 'Back', callback_data: 'tour_back_day_' + fmt + '_' + unit }]);
  return { inline_keyboard: rows };
}

// The address that gets every tour as a normal calendar invitation (Nick, 8 Dec 2026): Script property TOUR_INVITE_EMAIL.
// The tour is still created in this script's own calendar; Nick confirms it from the invite. Empty = no invite.
function getTourInviteEmail() {
  try {
    const v = PropertiesService.getScriptProperties().getProperty('TOUR_INVITE_EMAIL');
    return v && String(v).trim() ? String(v).trim() : '';
  } catch (e) {
    return '';
  }
}

function tourLangName(userLang) {
  const l = String(userLang || 'EN').toUpperCase();
  return l === 'JP' ? 'Japanese' : (l === 'KH' ? 'Khmer' : 'English');
}

function tourChatLink(userObj) {
  const uname = userObj && userObj.username ? String(userObj.username).replace(/^@/, '') : '';
  if (uname) return 'https://t.me/' + uname;
  const id = userObj && (userObj.id || userObj.chatId);
  return id ? 'tg://user?id=' + id : '';
}

// "Wed 9 Dec, 11:00" or "12月9日(水) 11:00", Phnom Penh time
function tourWhenLabel(ms, isJP) {
  const d = new Date(Number(ms));
  if (isJP) {
    const wd = ['日', '月', '火', '水', '木', '金', '土'][Number(Utilities.formatDate(d, 'Asia/Phnom_Penh', 'u')) % 7];
    return Utilities.formatDate(d, 'Asia/Phnom_Penh', 'M月d日') + '(' + wd + ') ' + Utilities.formatDate(d, 'Asia/Phnom_Penh', 'HH:mm');
  }
  return Utilities.formatDate(d, 'Asia/Phnom_Penh', 'EEE d MMM, HH:mm');
}

function createPendingTourEvent(slotStart, slotEnd, displayName, fmtLabel, userObj, userLang, isVideo, botLabel) {
  const invite = getTourInviteEmail();
  const idObj = formatClientIdentity(userObj);
  const fmtEn = isVideo ? 'Video call' : 'In person';
  const title = 'Tour pending: ' + idObj.label + ' · ' + fmtEn;
  const chat = tourChatLink(userObj);
  const descLines = [
    'Client: ' + idObj.label,
    'Language: ' + tourLangName(userLang),
    'Tour: ' + (isVideo ? 'Video call' : 'In person in Phnom Penh')
  ];
  if (displayName) descLines.push('Interest: ' + displayName);
  descLines.push('Booked via: ' + (botLabel || '@Nick_REAKH_Bot'));
  if (chat) descLines.push('Open chat: ' + chat);
  descLines.push('', 'To confirm: tap Yes. To cancel: delete this event. The time becomes free again in the bot.');
  const desc = descLines.join('\n');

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
        attendees: invite ? [{ email: invite }] : [],
        conferenceData: {
          createRequest: {
            requestId: 'tour_' + Date.now() + '_' + Math.floor(Math.random() * 100000),
            conferenceSolutionKey: { type: 'hangoutsMeet' }
          }
        }
      };
      const ev = Calendar.Events.insert(resource, calId, { conferenceDataVersion: 1, sendUpdates: invite ? 'all' : 'none' });
      const epUri = ev && ev.conferenceData && ev.conferenceData.entryPoints && ev.conferenceData.entryPoints[0]
        ? ev.conferenceData.entryPoints[0].uri
        : '';
      const meetLink = (ev && ev.hangoutLink) || epUri || '';
      return { created: true, meetLink: meetLink, eventId: (ev && ev.iCalUID) || '' };
    } catch (e) {
      Logger.log('Calendar API Meet error (falling back to CalendarApp): ' + e.toString());
    }
  }

  const cal = getDefaultCalendarSafe();
  if (!cal) return { created: false, meetLink: '' };
  try {
    const opts = { description: desc };
    if (invite) { opts.guests = invite; opts.sendInvites = true; }
    const ev2 = cal.createEvent(title, slotStart, slotEnd, opts);
    return { created: true, meetLink: '', eventId: ev2 ? ev2.getId() : '' };
  } catch (e) {
    Logger.log('createPendingTourEvent error: ' + e.toString());
    return { created: false, meetLink: '' };
  }
}

// ── Tour follow up (Nick, 8 Dec 2026): Confirm tour / Ask for another time / day-before reminder ──
// One record per client in Script properties: TOURREC_<chatId>
function tourSaveRecord(chatId, rec) {
  try { PropertiesService.getScriptProperties().setProperty('TOURREC_' + chatId, JSON.stringify(rec)); } catch (e) { Logger.log('tourSaveRecord: ' + e); }
}

function tourGetRecord(chatId) {
  try {
    const raw = PropertiesService.getScriptProperties().getProperty('TOURREC_' + chatId);
    return raw ? JSON.parse(raw) : null;
  } catch (e) { return null; }
}

// Confirm renames the event to "Tour confirmed: ..."; cancel deletes it so the time is free again
function tourSetEventState(eventId, action) {
  if (!eventId) return false;
  const cal = getDefaultCalendarSafe();
  if (!cal) return false;
  try {
    const ev = cal.getEventById(String(eventId));
    if (!ev) return false;
    if (action === 'confirm') ev.setTitle(String(ev.getTitle()).replace(/^Tour pending:/, 'Tour confirmed:'));
    else ev.deleteEvent();
    return true;
  } catch (e) {
    Logger.log('tourSetEventState error: ' + e.toString());
    return false;
  }
}

function tourContactRow(isJP) {
  return [{ text: isJP ? 'LINEでNickへ連絡 ↗' : 'Message Nick on Telegram ↗', url: isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH' }];
}

function tourConfirmedText(rec) {
  const isJP = rec.l === 'JP';
  const when = tourWhenLabel(rec.s, isJP);
  const video = rec.f === 'video';
  const note = video
    ? (rec.m ? 'Google Meet: ' + rec.m : (isJP ? 'ビデオ通話のリンクはNickよりお送りします。' : 'Nick will send you the video call link.'))
    : (isJP ? '当日の集合場所はNickよりご連絡いたします。' : 'Nick will send you the meeting point before the tour.');
  return isJP
    ? '<b>内覧が確定しました</b>\n\n▫️ <b>日時：</b> ' + when + '（プノンペン時間）\n▫️ <b>形式：</b> ' + (video ? 'ビデオ通話' : 'プノンペン現地対面内覧') + '\n▫️ <b>担当：</b> Nick\n\n<blockquote>' + escapeHtml(note) + '</blockquote>'
    : '<b>Your tour is confirmed</b>\n\n▫️ <b>When:</b> ' + when + ' (Phnom Penh time)\n▫️ <b>Format:</b> ' + (video ? 'Video call' : 'In person in Phnom Penh') + '\n▫️ <b>With:</b> Nick\n\n<blockquote>' + escapeHtml(note) + '</blockquote>';
}

// Nick's buttons under the tour request: tcf_<chatId> confirm, tca_<chatId> ask for another time
function handleTourDecision(cbId, dataStr, chatId, messageId, user, token) {
  if (String(user.id || chatId) !== String(NICK_CHAT_ID)) {
    sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: 'Admin only', show_alert: true });
    return;
  }
  if (dataStr === 'tcx') {
    sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: 'Already done' });
    return;
  }
  const confirm = dataStr.indexOf('tcf_') === 0;
  const clientId = dataStr.slice(4);
  const rec = tourGetRecord(clientId);
  if (!rec || rec.st !== 'pending') {
    sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: 'This tour was already handled.', show_alert: true });
    return;
  }
  const isJP = rec.l === 'JP';
  const when = tourWhenLabel(rec.s, isJP);
  if (confirm) {
    sendTelegram('sendMessage', token, {
      chat_id: clientId, parse_mode: 'HTML', disable_web_page_preview: true,
      text: tourConfirmedText(rec),
      reply_markup: { inline_keyboard: [tourContactRow(isJP), [{ text: isJP ? 'メインメニュー' : 'Main Menu', callback_data: 'menu_main' }]] }
    });
    tourSetEventState(rec.e, 'confirm');
    rec.st = 'confirmed';
  } else {
    tourSetEventState(rec.e, 'cancel');
    const skip = 'tour_time_' + rec.tc + '_' + rec.d + '_';
    const slots = findNextOpenTourSlots(1, 5, rec.f || 'inperson', rec.u || 'PORTFOLIO', isJP)
      .filter(function(x) { return String(x.callback_data).indexOf(skip) !== 0; }).slice(0, 4);
    const kb = buildRecommendedSlotsKeyboard(slots, rec.f || 'inperson', rec.u || 'PORTFOLIO', isJP);
    kb.inline_keyboard.push(tourContactRow(isJP));
    sendTelegram('sendMessage', token, {
      chat_id: clientId, parse_mode: 'HTML',
      text: (isJP
        ? '<blockquote>申し訳ございません。' + when + ' はご案内が難しくなりました。</blockquote>\n\n以下の空き時間からお選びください：'
        : '<blockquote>Sorry, ' + when + ' no longer works for Nick.</blockquote>\n\nPlease pick one of these open times:'),
      reply_markup: kb
    });
    rec.st = 'moved';
  }
  tourSaveRecord(clientId, rec);
  sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId, text: confirm ? 'Client told: confirmed' : 'Client asked to pick another time' });
  sendTelegram('editMessageReplyMarkup', token, {
    chat_id: chatId, message_id: messageId,
    reply_markup: { inline_keyboard: [[{ text: confirm ? 'Confirmed: ' + tourWhenLabel(rec.s, false) : 'Asked for another time', callback_data: 'tcx' }]] }
  });
}

// From 9:00 Phnom Penh time: one reminder for each confirmed tour that is tomorrow; old records are cleared
function sendTourReminders(token) {
  const props = PropertiesService.getScriptProperties();
  const all = props.getProperties();
  const now = Date.now();
  const hour = Number(Utilities.formatDate(new Date(now), 'Asia/Phnom_Penh', 'H'));
  const tomorrow = Utilities.formatDate(new Date(now + 86400000), 'Asia/Phnom_Penh', 'yyyy-MM-dd');
  Object.keys(all).forEach(function(k) {
    if (k.indexOf('TOURREC_') !== 0) return;
    let rec = null;
    try { rec = JSON.parse(all[k]); } catch (e) { props.deleteProperty(k); return; }
    if (!rec || !rec.s || Number(rec.s) < now - 2 * 86400000) { props.deleteProperty(k); return; }
    if (hour < 9 || rec.st !== 'confirmed' || rec.r) return;
    if (Utilities.formatDate(new Date(Number(rec.s)), 'Asia/Phnom_Penh', 'yyyy-MM-dd') !== tomorrow) return;
    const isJP = rec.l === 'JP';
    const video = rec.f === 'video';
    sendTelegram('sendMessage', token, {
      chat_id: k.slice(8), parse_mode: 'HTML',
      text: isJP
        ? '<b>明日の内覧のご案内です</b>\n\n▫️ ' + tourWhenLabel(rec.s, true) + '（プノンペン時間）\n▫️ 形式： ' + (video ? 'ビデオ通話' : 'プノンペン現地対面内覧') + '\n\n<blockquote>ご都合が変わった場合はお知らせください。</blockquote>'
        : '<b>Reminder: your tour is tomorrow</b>\n\n▫️ ' + tourWhenLabel(rec.s, false) + ' (Phnom Penh time)\n▫️ Format: ' + (video ? 'Video call' : 'In person in Phnom Penh') + '\n\n<blockquote>If your plans change, please let Nick know.</blockquote>',
      reply_markup: { inline_keyboard: [tourContactRow(isJP)] }
    });
    rec.r = 1;
    props.setProperty(k, JSON.stringify(rec));
  });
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
    try { sendTourReminders(token); } catch (e) { Logger.log('sendTourReminders error: ' + e.toString()); }
    try { sendPaymentReminders(token); } catch (e) { Logger.log('sendPaymentReminders error: ' + e.toString()); }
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
  // An exact time from @Nick_Cambodia_Bot ("16:00" or "1600") is that slot (Nick, 8 Dec 2026: 16:00 used to become 10:00)
  const hm = k.match(/^\s*(\d{1,2}):?(\d{2})\s*$/);
  if (hm) {
    const code = ('0' + hm[1]).slice(-2) + hm[2];
    if (TOUR_TIME_SLOTS.some(function(s) { return s.code === code; })) return code;
  }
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
    const res = createPendingTourEvent(win.start, win.end, '', fmtLabel, userObj, langUpper, /video|ビデオ/i.test(fmtLabel), '@Nick_Cambodia_Bot');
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
      clientLabel: idObj.label,
      eventId: (res && res.eventId) || '',
      meetLink: (res && res.meetLink) || ''
    };
  }

  // @Nick_Cambodia_Bot: Nick tapped Confirm tour or Ask for another time
  if (action === 'tour_confirm' || action === 'tour_cancel') {
    return { ok: tourSetEventState(String(body.eventId || ''), action === 'tour_confirm' ? 'confirm' : 'cancel') };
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
