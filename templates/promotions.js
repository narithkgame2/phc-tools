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
