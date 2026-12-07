// Which photo goes with a unit card in the @Nick_REAKH_Bot cloud script.
// Mirrors getUnitLayoutPhoto() in telegram-bot-public/engines/projects.js (checked by tests/cloud-layout-map.test.js).
// Plain functions on purpose: build-cloud-script.cjs copies them into Apps Script with Function.toString().
// Paths are relative to phc-tools/assets/projects; upload-layout-photos.cjs turns them into Telegram file_ids.

var CLOUD_HERO_FILES = {
  ts7: 'time-square-7/hero/TS7_Main.jpg',
  ts8: 'time-square-8/price-lists/2026-11-20_TS8_Special_Discount_Flyer.jpg',
  ts9: 'time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg',
  ts10: 'time-square-10/layouts/Crystal_Floorplan.webp',
  ts11: 'time-square-11/layouts/Floor_Plate_New_Layout_S1_S5.jpg',
  mvt2: 'mekong-view-2/layouts/MVT2_Sales_Table.jpg',
  mvt6: 'mekong-view-6/layouts/MVT6_Sales_Table.jpg'
};
var CLOUD_XMAS_PROMO = 'time-square-christmas-promo.jpg';

// Unit type from the unit code: the floor prefix comes off ("29X1" on floor 29 is "X1", "45AO" on floor "45A" is "O")
function cloudUnitType(unitCode, floor) {
  var code = String(unitCode || '').trim().toUpperCase();
  var fl = String(floor == null ? '' : floor).trim().toUpperCase();
  if (fl && code.indexOf(fl) === 0 && code.length > fl.length) return code.slice(fl.length);
  return code.replace(/^\d+/, '');
}

// Candidate photos in order of preference; the first one with a cached file_id is used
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

// Every photo the cloud script may send, for upload-layout-photos.cjs
function cloudAllLayoutAssets() {
  var probes = {
    ts7: [['1A', '10'], ['45A', '45']],
    ts8: ['A', 'B', 'D', 'K', 'L', 'Q', 'Z'].map(function (c) { return ['5' + c, '5']; }),
    ts9: ['A', 'B', 'C', 'D', 'L', 'M', 'N', 'X1', 'Z'].map(function (c) { return ['5' + c, '5']; }),
    ts10: [['5B1', '5']],
    ts11: ['A1', 'B1', 'C1', 'D', 'S1', 'S2', 'Z'].map(function (c) { return ['5' + c, '5']; }),
    mvt2: [['5A', '5']],
    mvt6: [['5A', '5']]
  };
  var seen = {};
  var out = [];
  Object.keys(probes).forEach(function (slug) {
    probes[slug].forEach(function (p) {
      cloudLayoutCandidates(slug, p[0], p[1]).forEach(function (rel) {
        if (!seen[rel]) { seen[rel] = true; out.push(rel); }
      });
    });
  });
  if (!seen[CLOUD_XMAS_PROMO]) out.push(CLOUD_XMAS_PROMO);
  return out;
}

module.exports = { CLOUD_HERO_FILES: CLOUD_HERO_FILES, CLOUD_XMAS_PROMO: CLOUD_XMAS_PROMO, cloudUnitType: cloudUnitType, cloudLayoutCandidates: cloudLayoutCandidates, cloudAllLayoutAssets: cloudAllLayoutAssets };
