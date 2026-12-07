const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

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
    'time-square-9/price-lists/2026-12-03_TS9_Gatsby_5F_24F_PriceList.jpg',
    'time-square-9/price-lists/2026-12-03_TS9_Gatsby_25F_39F_PriceList.jpg',
    'time-square-9/price-lists/2026-11-20_TS9_Type_M_PriceList.jpg',
    'time-square-9/price-lists/2026-11-20_TS9_1Bed_Type_X_PriceList.jpg',
    'time-square-9/price-lists/2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg',
    'time-square-9/price-lists/2026-11-20_TS9_Type_X_Flyer_Promo.jpg',
    'time-square-christmas-promo.jpg',
  ],
  ts10: [
    'time-square-10/layouts/Crystal_Floorplan.webp',
    'time-square-christmas-promo.jpg',
  ],
  ts11: [
    'time-square-11/price-lists/2026-12-03_TS11_Last_Units_Type_BC.jpg',
    'time-square-11/price-lists/2026-12-03_TS11_Last_Units_Type_S.jpg',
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

function resolveDir(custom, candidates) {
  if (custom) return custom;
  for (const dir of candidates) if (fs.existsSync(dir)) return dir;
  return candidates[0];
}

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

  function listAllUnits(slug) {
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
      grossAreaSqm: Number((unit && (unit.grossAreaSqm || unit.gross)) || 0),
      downPaymentPercent: schedule.downPaymentPercent,
      schedule,
    };
  }

  function findUnit(slug, unitCode, hubMatch) {
    const key = String(slug || '').toLowerCase();
    const target = String(unitCode || '').trim().toUpperCase();
    const proj = loadProject(key);
    const jsonUnit = listAllUnits(key).find((u) => u.unitCode.toUpperCase() === target) || null;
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
        if (Number(hubMatch.netPrice) > 0) merged.netPrice = Math.round(Number(hubMatch.netPrice));
        if (hubMatch.discount !== undefined) merged.discount = Number(hubMatch.discount);
        if (hubMatch.rebate !== undefined) merged.rebate = Number(hubMatch.rebate);
      }
      if (hubMatch.status) merged.status = String(hubMatch.status);
    }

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

  function getPriceListPhotos(slug) {
    const list = PRICE_LIST_FILES[String(slug || '').toLowerCase()] || [];
    return list.map(existingAsset).filter(Boolean);
  }

  function getSheetCaption(filePath, lang, projTitle, idx, total) {
    const isJP = lang === 'jp';
    const base = path.basename(String(filePath || ''));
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
        : `<b>TIME SQUARE 8 · DUPLEX SUPER DISCOUNT</b>\n\n<blockquote>📍 Toul Tompoung, Phnom Penh</blockquote>\n\n▫️ <b>Duplex 1, 2 &amp; 3 Bed:</b> 10% OFF + $3,000 Rebate\n▫️ <b>Premium Duplex 1 Bed (85 sqm):</b> 10% OFF + $5,000 Rebate\n▫️ <b>Payment Plan:</b> 40 Months @ 1%/mo (0% interest)`;
    }

    if (base === '2026-11-20_TS9_Type_M_Flyer_Starting_50k.jpg') {
      return isJP
        ? `<b>TIME SQUARE 9 · 新レイアウト TYPE M1 &amp; M2</b>\n\n<blockquote>📍 BKK1（Street 306）, プノンペン · $50,058〜</blockquote>\n\n▫️ <b>割引特典：</b> 特別15%OFF\n▫️ <b>対象タイプ：</b> Type M2（29 sqm）・Type M1（50 sqm）\n▫️ <b>お支払いプラン：</b> 無金利38ヶ月分割対応`
        : `<b>TIME SQUARE 9 · NEW SPECIAL LAYOUT TYPE M</b>\n\n<blockquote>📍 BKK1 (Street 306), Phnom Penh · From $50,058 Net</blockquote>\n\n▫️ <b>Campaign:</b> 15% Developer Discount\n▫️ <b>Available Types:</b> Type M2 (29 sqm) · Type M1 (50 sqm)\n▫️ <b>Payment Plan:</b> 38 Months @ 1%/mo (0% interest)`;
    }

    if (base === '2026-11-20_TS9_Type_X_Flyer_Promo.jpg') {
      return isJP
        ? `<b>TIME SQUARE 9 · TYPE X 1ベッド特別プロモ</b>\n\n<blockquote>📍 BKK1（Street 306）, プノンペン · 総面積 43 sqm</blockquote>\n\n▫️ <b>5階〜19階：</b> 15%OFF\n▫️ <b>20階以上：</b> 15%OFF ＋ $4,000割引（クリスマス+$1,000含む）＋ 家電特典付き\n▫️ <b>お支払いプラン：</b> 無金利38ヶ月分割対応`
        : `<b>TIME SQUARE 9 · TYPE X 1 BED SPECIAL PROMO</b>\n\n<blockquote>📍 BKK1 (Street 306), Phnom Penh · 43 sqm Gross</blockquote>\n\n▫️ <b>Floors 5F to 19F:</b> 15% Developer Discount\n▫️ <b>Floors 20F+:</b> 15% OFF + $4,000 Rebate (incl. Christmas $1,000 extra) + Free Appliances\n▫️ <b>Payment Plan:</b> 38 Months @ 1%/mo (0% interest)`;
    }

    if (base === 'time-square-christmas-promo.jpg') {
      return isJP
        ? `<b>🎄 クリスマス特別プロモーション</b>\n\n<blockquote>対象物件：<b>TS7, TS8, TS9, TS10 &amp; TS11</b></blockquote>\n\n▫️ <b>3戸同時購入：</b> さらに3%OFF\n▫️ <b>5戸同時購入：</b> さらに5%OFF\n▫️ <b>TS9 Type X（20階以上）：</b> さらに$1,000OFF\n\nTS11 Sタイプはまとめ買い対象外です。\n\n期間限定のクリスマス特別オファーです。`
        : `<b>🎄 CHRISTMAS SPECIAL PROMOTION</b>\n\n<blockquote>Applicable to <b>TS7, TS8, TS9, TS10 &amp; TS11</b></blockquote>\n\n▫️ <b>Buy 3 Units:</b> Extra 3% OFF\n▫️ <b>Buy 5 Units:</b> Extra 5% OFF\n▫️ <b>TS9 Type X (20F+):</b> Extra $1,000 OFF\n\nExcludes TS11 S Type.\n\nLimited time Christmas offers.`;
    }

    if (base === '2026-12-03_TS11_Last_Units_Type_BC.jpg') {
      return isJP
        ? `<b>TIME SQUARE 11 · 最終残戸（TYPE B &amp; C）</b>\n\n<blockquote>BKK3エリア最終対象住戸（10%割引適用価格）</blockquote>\n\n▫️ <b>Unit 32B2（50 sqm）：</b> $74,808 → $67,327\n▫️ <b>Unit 34B2（50 sqm）：</b> $76,320 → $68,688\n▫️ <b>Unit 37C5（45 sqm）：</b> $71,940 → $64,746`
        : `<b>TIME SQUARE 11 · LAST UNITS (TYPE B &amp; C)</b>\n\n<blockquote>Selected final units in BKK3 with 10% developer discount</blockquote>\n\n▫️ <b>Unit 32B2 (50 sqm):</b> $74,808 → $67,327\n▫️ <b>Unit 34B2 (50 sqm):</b> $76,320 → $68,688\n▫️ <b>Unit 37C5 (45 sqm):</b> $71,940 → $64,746`;
    }

    if (base === '2026-12-03_TS11_Last_Units_Type_S.jpg') {
      return isJP
        ? `<b>TIME SQUARE 11 · 最終残戸（TYPE S）</b>\n\n<blockquote>人気の30 sqmコンパクト1LDK最終対象住戸（10%割引適用価格）</blockquote>\n\n▫️ <b>Unit 29S3（30 sqm）：</b> $48,666 → $43,799\n▫️ <b>Unit 24S1（30 sqm）：</b> $45,980 → $41,382\n▫️ <b>Unit 13S3（30 sqm）：</b> $43,294 → $38,965`
        : `<b>TIME SQUARE 11 · LAST UNIT TYPE S</b>\n\n<blockquote>Selected compact 30 sqm 1 Bedroom units with 10% developer discount</blockquote>\n\n▫️ <b>Unit 29S3 (30 sqm):</b> $48,666 → $43,799\n▫️ <b>Unit 24S1 (30 sqm):</b> $45,980 → $41,382\n▫️ <b>Unit 13S3 (30 sqm):</b> $43,294 → $38,965`;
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
      if (/^X/.test(col)) return existingAsset('time-square-9/price-lists/2026-11-20_TS9_Type_X_Flyer_Promo.jpg') || getHeroPhoto(key);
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
      pool = stats.topUnits.map((u) => Object.assign({ slug: key, beds: Number(u.beds || 1), grossAreaSqm: Number(u.gross || 0) }, u));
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
    const schedule = PS.buildPaymentSchedule({ net, spaPct: options.spaPct || 10, months, booking: 1000, slug: key, lang: isJa ? 'ja' : 'en' });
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
    const htmlPath = outPath.replace(/\.pdf$/, '.html');
    fs.writeFileSync(htmlPath, html, 'utf8');
    await runChrome(['--headless', '--disable-gpu', '--no-sandbox', '--disable-crashpad', '--disable-features=Crashpad', '--crash-dumps-dir=/tmp', '--user-data-dir=/tmp/c_data_nick', '--no-pdf-header-footer', '--print-to-pdf=' + outPath, 'file://' + htmlPath]);
    return { path: outPath, fileName, schedule, projName, unit: u };
  }

  function getChristmasPromoPhoto() {
    return existingAsset('time-square-christmas-promo.jpg');
  }

  function getChristmasPromoInfo(slug, unit) {
    const key = String(slug || '').toLowerCase();
    if (!['ts7', 'ts8', 'ts9', 'ts10', 'ts11'].includes(key)) return null;
    if (!unit) {
      if (key === 'ts9') {
        return {
          projEN: 'Christmas Special: Buy 3 units extra 3% off · Buy 5 units extra 5% off (excl. Type X 20F+) · Type X (20F+) extra $1,000 off',
          projJP: 'クリスマス特典：3戸購入でさらに3%割引・5戸でさらに5%割引（20階以上のType X除く）· Type X（20階以上）はさらに$1,000割引',
        };
      }
      if (key === 'ts11') {
        return {
          projEN: 'Christmas Special: Buy 3 units extra 3% off · Buy 5 units extra 5% off (excl. S Type)',
          projJP: 'クリスマス特典：3戸購入でさらに3%割引・5戸購入でさらに5%割引（Sタイプ除く）',
        };
      }
      return {
        projEN: 'Christmas Special: Buy 3 units extra 3% off · Buy 5 units extra 5% off',
        projJP: 'クリスマス特典：3戸購入でさらに3%割引・5戸購入でさらに5%割引',
      };
    }
    const col = String(unit.column || String(unit.unitCode || '').replace(/[0-9]/g, '')).toUpperCase();
    const fl = parseInt(unit.floor, 10) || 0;
    if (key === 'ts11' && /^S[1235]?$/.test(col)) {
      return { eligibleBulk: false, typeXExtra: 0, noteEN: '', noteJP: '' };
    }
    if (key === 'ts9' && /^X/.test(col) && fl >= 20) {
      return {
        eligibleBulk: false,
        typeXExtra: 1000,
        noteEN: 'Christmas Special: Extra $1,000 Off (TS9 Type X 20F+)',
        noteJP: 'クリスマス特典：20階以上 Type X さらに$1,000割引',
      };
    }
    return {
      eligibleBulk: true,
      typeXExtra: 0,
      noteEN: 'Christmas Special: Buy 3 extra 3% off · Buy 5 extra 5% off',
      noteJP: 'クリスマス特典：3戸購入でさらに3%割引・5戸でさらに5%割引',
    };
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
    generateScheduleFile,
    renderQuotationHtml,
    generateQuotationPdf: (slug, unitCode, options) => generateQuotationFile('pdf', slug, unitCode, options),
    generateQuotationImage: (slug, unitCode, options) => generateQuotationFile('image', slug, unitCode, options),
  };
}

module.exports = { createProjectEngine, SLUG_TO_ID };
