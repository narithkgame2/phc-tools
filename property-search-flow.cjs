// ═══════════════════════════════════════════════════════════════
//  PHC LUXURY PROPERTY SEARCH CONCIERGE (v3.1)
//  Minimal, Numbers-First, Strictly Aligned with Nick's Brand Style
//  Zero Marketing Badges · Zero Fluff Rationale · Real Units Only
// ═══════════════════════════════════════════════════════════════

const fs = require('fs');
const path = require('path');

const INVENTORY_FILE = path.join(__dirname, 'data', 'multi-channel-inventory.json');
const CSV_FILE = path.join(__dirname, 'telegram-bot-public', 'data', 'listings.csv');
const PLACES_FILE = path.join(__dirname, 'telegram-bot-public', 'config', 'places.json');

const userSearchState = {};
const userAlertSubscriptions = {};

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function sanitizeUtf8(str) {
  if (!str) return '';
  const s = typeof str.toWellFormed === 'function' ? str.toWellFormed() : String(str);
  return s
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFD\uD800-\uDFFF]/g, '')
    .normalize('NFC')
    .trim();
}

function fmtUsd(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

let placesMap = null;
function getPlacesMap() {
  if (placesMap) return placesMap;
  placesMap = new Map();
  try {
    if (fs.existsSync(PLACES_FILE)) {
      const data = JSON.parse(fs.readFileSync(PLACES_FILE, 'utf8'));
      if (Array.isArray(data.places)) {
        data.places.forEach(p => {
          if (p.name) {
            placesMap.set(p.name.toLowerCase().trim(), p);
          }
        });
      }
    }
  } catch (e) {}
  return placesMap;
}

function findPlace(name) {
  if (!name) return null;
  const pm = getPlacesMap();
  const lower = name.toLowerCase().trim();
  if (pm.has(lower)) return pm.get(lower);
  for (const [key, val] of pm.entries()) {
    if (lower.includes(key) || key.includes(lower)) return val;
  }
  return null;
}

function cleanTitle(s) {
  if (!s) return '';
  let str = s.normalize('NFKD').replace(/\s+/g, ' ').trim();
  str = str.replace(/\s*[-–—]\s*/g, ' · ');
  if (str === str.toUpperCase() && str.length > 3) {
    str = str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  }
  return str;
}

function getBudgetLabel(budget, isJP, isRent = false) {
  const budgetLabelsEN = {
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

  const budgetLabelsJP = {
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
  return (isJP ? budgetLabelsJP[budget] : budgetLabelsEN[budget]) || (isJP ? '全価格帯' : 'All budgets');
}

function getLocLabel(loc, isJP) {
  const locLabelsEN = {
    dp: 'Daun Penh',
    tb: 'Tonle Bassac',
    bkk1: 'BKK1',
    ttp: 'TTP',
    tk: 'Toul Kork',
    any: 'All Districts'
  };
  const locLabelsJP = {
    dp: 'ダウンペン',
    tb: 'トンレバサック',
    bkk1: 'BKK1',
    ttp: 'TTP',
    tk: 'トゥールコック',
    any: '市内全域'
  };
  return (isJP ? locLabelsJP[loc] : locLabelsEN[loc]) || (isJP ? '市内全域' : 'All Districts');
}

function isSearchCallback(data) {
  if (!data) return false;
  return data.startsWith('srch_') || data === 'btn_explore_prop' || data === 'lead_flow_buy' || data === 'lead_flow_rent';
}

// ── STEP 1: OBJECTIVE (BUY VS RENT) ───────────────────────────
function renderStep1(lang = 'EN') {
  const isJP = lang === 'JP';
  const text = isJP ?
    `<b>ご希望の目的</b>\n<i>ステップ1/3</i>\n\nプノンペンでのご用件をお選びください：` :
    `<b>Your Objective</b>\n<i>Step 1 of 3</i>\n\nWhat are you looking for in Phnom Penh?`;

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

  return { text, reply_markup: { inline_keyboard } };
}

// ── STEP 2: BUDGET (BUY OR RENT) ──────────────────────────────
function renderStep2(state = {}, lang = 'EN') {
  const isJP = lang === 'JP';
  const isRent = state.type === 'Rent';

  if (!isRent) {
    const text = isJP ?
      `<b>ご予算</b>\n<i>ステップ2/3</i>\n\nご希望の価格帯をお選びください：` :
      `<b>Your budget</b>\n<i>Step 2 of 3</i>\n\nWhat range suits you?`;

    const inline_keyboard = isJP ? [
      [{ text: '5万ドル未満', callback_data: 'srch_bg_sale_under50k' }],
      [{ text: '5万から10万ドル', callback_data: 'srch_bg_sale_50to100k' }],
      [{ text: '10万から20万ドル', callback_data: 'srch_bg_sale_100to200k' }],
      [{ text: '20万ドル以上', callback_data: 'srch_bg_sale_above200k' }],
      [{ text: 'まだ決めていない', callback_data: 'srch_bg_sale_any' }],
      [{ text: '戻る', callback_data: 'srch_step0_start' }]
    ] : [
      [{ text: 'Under $50,000', callback_data: 'srch_bg_sale_under50k' }],
      [{ text: '$50,000 to $100,000', callback_data: 'srch_bg_sale_50to100k' }],
      [{ text: '$100,000 to $200,000', callback_data: 'srch_bg_sale_100to200k' }],
      [{ text: 'Above $200,000', callback_data: 'srch_bg_sale_above200k' }],
      [{ text: 'Not decided yet', callback_data: 'srch_bg_sale_any' }],
      [{ text: 'Back', callback_data: 'srch_step0_start' }]
    ];

    return { text, reply_markup: { inline_keyboard } };
  }

  const text = isJP ?
    `<b>ご予算</b>\n<i>ステップ2/3</i>\n\nご希望の月額賃料をお選びください：` :
    `<b>Monthly budget</b>\n<i>Step 2 of 3</i>\n\nWhat monthly rent suits you?`;

  const inline_keyboard = isJP ? [
    [{ text: '月額 500ドル未満', callback_data: 'srch_bg_rent_under500' }],
    [{ text: '月額 500から1,000ドル', callback_data: 'srch_bg_rent_500to1000' }],
    [{ text: '月額 1,000から2,000ドル', callback_data: 'srch_bg_rent_1000to2000' }],
    [{ text: '月額 2,000ドル以上', callback_data: 'srch_bg_rent_above2000' }],
    [{ text: 'まだ決めていない', callback_data: 'srch_bg_rent_any' }],
    [{ text: '戻る', callback_data: 'srch_step0_start' }]
  ] : [
    [{ text: 'Under $500 / month', callback_data: 'srch_bg_rent_under500' }],
    [{ text: '$500 to $1,000 / month', callback_data: 'srch_bg_rent_500to1000' }],
    [{ text: '$1,000 to $2,000 / month', callback_data: 'srch_bg_rent_1000to2000' }],
    [{ text: 'Above $2,000 / month', callback_data: 'srch_bg_rent_above2000' }],
    [{ text: 'Not decided yet', callback_data: 'srch_bg_rent_any' }],
    [{ text: 'Back', callback_data: 'srch_step0_start' }]
  ];

  return { text, reply_markup: { inline_keyboard } };
}

// ── STEP 3: DISTRICT (2-COLUMN GRID) ──────────────────────────
function renderStep3(state = {}, lang = 'EN') {
  const isJP = lang === 'JP';
  const text = isJP ?
    `<b>エリア</b>\n<i>ステップ3/3</i>\n\nプノンペンのどのエリアをご希望ですか？` :
    `<b>Your district</b>\n<i>Step 3 of 3</i>\n\nWhere in Phnom Penh?`;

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
      { text: 'その他', callback_data: 'srch_loc_any' }
    ],
    [{ text: '戻る', callback_data: 'srch_back_to_budget' }]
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
      { text: 'Others', callback_data: 'srch_loc_any' }
    ],
    [{ text: 'Back', callback_data: 'srch_back_to_budget' }]
  ];

  return { text, reply_markup: { inline_keyboard } };
}

// ── INVENTORY LOADER (CSV + DEVELOPER ALLOCATIONS) ─────────────
function loadCombinedInventory() {
  const list = [];

  // 1. Load Nick's verified listings from listings.csv
  if (fs.existsSync(CSV_FILE)) {
    try {
      const csvText = fs.readFileSync(CSV_FILE, 'utf8');
      const lines = csvText.split(/\r?\n/).filter(Boolean);
      const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim());
      
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i];
        if (!line.trim()) continue;
        
        // Simple CSV cell parser handling quotes
        const cells = [];
        let cur = '', inQ = false;
        for (let c = 0; c < line.length; c++) {
          const char = line[c];
          if (char === '"') inQ = !inQ;
          else if (char === ',' && !inQ) {
            cells.push(cur.replace(/^"|"$/g, '').trim());
            cur = '';
          } else {
            cur += char;
          }
        }
        cells.push(cur.replace(/^"|"$/g, '').trim());

        const row = {};
        headers.forEach((h, idx) => { row[h] = cells[idx] || ''; });

        const status = (row['Status'] || '').toLowerCase();
        if (status !== 'active') continue;

        const type = (row['Buy or Rent'] || 'Buy').toLowerCase() === 'rent' ? 'Rent' : 'Sale';
        const price = Number((row['Price (USD)'] || '0').replace(/[^0-9]/g, '')) || 0;
        const rent = Number((row['Monthly rent (USD)'] || '0').replace(/[^0-9]/g, '')) || 0;
        const net = Number((row['Net size (sqm)'] || '0').replace(/[^0-9.]/g, '')) || 0;
        const gross = Number((row['Gross size (sqm)'] || '0').replace(/[^0-9.]/g, '')) || 0;
        const sqm = Number((row['Size (sqm)'] || '0').replace(/[^0-9.]/g, '')) || (net || gross);
        const rawName = row['Project'] || '';
        const name = cleanTitle(rawName);
        let district = row['Area'] || '';
        if (!district || district === 'Others' || district === 'Phnom Penh') {
          const pl = findPlace(name);
          if (pl && pl.khan) {
            district = pl.khan;
          }
        }
        if (!district || district === 'Others') district = 'Phnom Penh';
        const beds = row['Bedrooms'] || '';
        const floor = row['Floor'] || '';
        const id = row['Ref'] || '';
        const photo = row['Photo link'] || '';

        if (!name || name === 'Others') continue;
        if (type === 'Sale' && price <= 0) continue;
        if (type === 'Rent' && rent <= 0) continue;

        list.push({
          id,
          name,
          district,
          type,
          price: type === 'Sale' ? price : rent,
          sqm,
          net,
          gross,
          beds,
          floor,
          photo: photo.startsWith('http') ? photo : 'https://t.me/NickREAKH',
          source: 'csv'
        });
      }
    } catch (e) {
      console.error('Error parsing listings.csv:', e.message);
    }
  }

  // 2. Load Developer Projects from data/projects/
  const projDir = path.join(__dirname, 'data', 'projects');
  if (fs.existsSync(projDir)) {
    try {
      const files = fs.readdirSync(projDir).filter(f => f.endsWith('.json'));
      files.forEach(file => {
        try {
          const p = JSON.parse(fs.readFileSync(path.join(projDir, file), 'utf8'));
          const pName = p.name || '';
          const pDist = p.location ? p.location.split(',')[0].trim() : 'Toul Kork';
          const pId = p.projectId || file.replace('.json', '');

          if (Array.isArray(p.unitTypes)) {
            p.unitTypes.forEach(ut => {
              if (Array.isArray(ut.availableUnits)) {
                ut.availableUnits.slice(0, 3).forEach(u => {
                  const price = u.netPrice || u.listPrice || 0;
                  if (price > 0) {
                    list.push({
                      id: `${pId.toUpperCase()}-${u.unitCode || u.column || 'U'}`,
                      name: pName,
                      district: pDist,
                      type: 'Sale',
                      price,
                      sqm: u.grossAreaSqm || ut.grossAreaSqm || 0,
                      net: u.netAreaSqm || 0,
                      gross: u.grossAreaSqm || ut.grossAreaSqm || 0,
                      beds: String(ut.bedrooms || 1),
                      floor: String(u.floor || ''),
                      photo: 'https://t.me/NickREAKH',
                      source: 'developer'
                    });
                  }
                });
              }
            });
          }
        } catch (e) {}
      });
    } catch (e) {}
  }

  // 3. Fallback: load verified named listings from multi-channel-inventory.json
  if (fs.existsSync(INVENTORY_FILE)) {
    try {
      const data = JSON.parse(fs.readFileSync(INVENTORY_FILE, 'utf8'));
      const rawList = data.listings || [];
      rawList.forEach(m => {
        if (!m.price || m.price <= 0) return;
        const snippet = sanitizeUtf8(m.snippet || '');
        
        let building = '';
        const bldgMatch = snippet.match(/📍\s*([^·|\n🏷]+)/);
        if (bldgMatch) {
          building = bldgMatch[1].trim();
        }
        if (!building || building.length < 3 || /phnom penh|chamkarmon|toul kork|bkk/i.test(building)) {
          let t = (m.title || '').replace(/^(#Newlisting|#ForSale|#ForRent)\s*/iu, '').trim();
          if (!/ខុនដូ|អាផាតមិន|វីឡា|condo for sale|for rent|^\|/i.test(t)) {
            building = t.split('·')[0].split('|')[0].trim();
          }
        }

        // STRICT FILTER: reject any placeholder or nameless entry
        if (!building || building.length < 3 || /Property$|Residence -|ខុនដូ|^\|/i.test(building)) {
          return;
        }

        building = building.replace(/ - /g, ' · ').replace(/^[\p{Extended_Pictographic}\p{Emoji}\p{Symbol}\s]+/u, '').trim();

        const sizeM = snippet.match(/(\d+(?:\.\d+)?\s*(?:m²|sqm))/i);
        const sqm = sizeM ? Number(sizeM[1].replace(/[^0-9.]/g, '')) : 0;
        const floorM = snippet.match(/(\d+)(?:st|nd|rd|th)?\s*(?:floor|F)?/i);
        const floor = floorM ? floorM[1] : '';
        const bedM = snippet.match(/(\d+)\s*🛏/);
        const beds = bedM ? bedM[1] : (m.beds ? m.beds.replace(/[^0-9]/g, '') : '');

        list.push({
          id: m.id || '',
          name: building,
          district: m.location || 'Phnom Penh',
          type: m.type === 'Rent' ? 'Rent' : 'Sale',
          price: m.price,
          sqm,
          net: 0,
          gross: 0,
          beds,
          floor,
          photo: m.link || 'https://t.me/NickREAKH',
          source: 'channel'
        });
      });
    } catch (e) {}
  }

  return list;
}

// ── FILTER INVENTORY ──────────────────────────────────────────
function filterInventory(state) {
  const all = loadCombinedInventory();
  const isRent = state.type === 'Rent';

  // 1. Transaction Type
  let matches = all.filter(l => isRent ? l.type === 'Rent' : l.type === 'Sale');

  // 2. District Filter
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
    matches = matches.filter(l => {
      const text = `${l.district || ''} ${l.name || ''}`.toLowerCase();
      return keywords.some(k => text.includes(k));
    });
  }

  // 3. Budget Filter
  if (state.budget && state.budget !== 'any') {
    let minP = 0, maxP = Infinity;
    if (isRent) {
      if (state.budget === 'under500' || state.budget === 'rent_under500') { minP = 0; maxP = 500; }
      else if (state.budget === '500to1000' || state.budget === 'rent_500to1000') { minP = 500; maxP = 1000; }
      else if (state.budget === '1000to2000' || state.budget === 'rent_1000to2000') { minP = 1000; maxP = 2000; }
      else if (state.budget === 'above2000' || state.budget === 'rent_above2000') { minP = 2000; maxP = Infinity; }
    } else {
      if (state.budget === 'under50k' || state.budget === 'sale_under50k') { minP = 0; maxP = 50000; }
      else if (state.budget === '50to100k' || state.budget === 'sale_50to100k') { minP = 50000; maxP = 100000; }
      else if (state.budget === '100to200k' || state.budget === 'sale_100to200k') { minP = 100000; maxP = 200000; }
      else if (state.budget === 'above200k' || state.budget === 'sale_above200k') { minP = 200000; maxP = Infinity; }
    }
    matches = matches.filter(l => l.price >= minP && l.price <= maxP);
  }

  // Deduplicate by name + price
  const seen = new Set();
  const deduped = [];
  for (const m of matches) {
    const key = `${m.name.toLowerCase().replace(/[^a-z0-9]/g, '')}_${m.price}`;
    if (!seen.has(key)) {
      seen.add(key);
      deduped.push(m);
    }
  }

  // Sort ascending by price
  deduped.sort((a, b) => a.price - b.price);
  return deduped;
}

// ── FORMAT ONE LISTING CARD (NICK'S CLEAN SPEC) ───────────────
function formatListingBlock(l, isJP) {
  const priceFormatted = fmtUsd(l.price) + (l.type === 'Rent' ? (isJP ? '/月' : '/mo') : ' USD');
  
  let perSqmText = '';
  if (l.type === 'Sale' && l.sqm > 0) {
    const psqm = Math.round(l.price / l.sqm);
    perSqmText = ` (${fmtUsd(psqm)} / ${isJP ? '㎡' : 'sqm'})`;
  }

  const specsParts = [];
  if (l.net && l.gross) {
    specsParts.push(isJP ? `${l.net}㎡（専有）/ ${l.gross}㎡（総面積）` : `${l.net} sqm net / ${l.gross} sqm gross`);
  } else if (l.net) {
    specsParts.push(isJP ? `${l.net}㎡（専有）` : `${l.net} sqm net`);
  } else if (l.gross) {
    specsParts.push(isJP ? `${l.gross}㎡（総面積）` : `${l.gross} sqm gross`);
  } else if (l.sqm > 0) {
    specsParts.push(`${l.sqm} ${isJP ? '㎡' : 'sqm'}`);
  }

  if (l.beds) {
    specsParts.push(isJP ? `${l.beds}LDK` : `${l.beds}BR`);
  }

  if (l.floor) {
    specsParts.push(isJP ? `${l.floor}階` : `Floor ${l.floor}`);
  }

  const specsLine = specsParts.join(' · ');
  const displayName = cleanTitle(l.name);
  const photoText = isJP ? '実物写真・詳細を見る ↗' : 'Photos and details ↗';
  const cleanLink = escapeHtml(l.photo || 'https://t.me/NickREAKH');

  let block = `<blockquote><b>${escapeHtml(displayName)}</b> · ${escapeHtml(l.district)}\n`;
  block += `▫️ <b>${isJP ? '価格' : 'Price'}:</b> ${priceFormatted}${perSqmText}\n`;
  if (specsLine) {
    block += `▫️ <b>${isJP ? '仕様' : 'Specs'}:</b> ${escapeHtml(specsLine)}\n`;
  }
  block += `🔗 <a href="${cleanLink}">${photoText}</a></blockquote>`;
  return block;
}

// ── STEP 4: RENDER RESULTS CARD (NICK'S EXACT BRAND STYLE) ────
function renderResultsCard(state, page = 1, lang = 'EN') {
  const isJP = lang === 'JP';
  const allMatches = filterInventory(state);
  const pageSize = 3;
  const isRent = state.type === 'Rent';
  const budgetStr = state.budgetLabel || getBudgetLabel(state.budget, isJP, isRent);
  const locStr = state.locLabel || getLocLabel(state.location, isJP);
  const filterSummary = `${isRent ? (isJP ? '賃貸' : 'Rent') : (isJP ? '売買' : 'Buy')} · ${locStr} · ${budgetStr}`;

  // If 0 matches: Transparent notice without silent substitution
  if (allMatches.length === 0) {
    const text = isJP ?
      `<b>ご希望の条件を承りました</b>\n<i>${escapeHtml(filterSummary)}</i>\n\n` +
      `指定の条件に現在空室のある物件をNickが直接確認し、1営業日以内にご連絡いたします。\n` +
      `お急ぎの場合は、LINEにて直接ご相談いただけます。` :
      `<b>Your search is saved</b>\n<i>${escapeHtml(filterSummary)}</i>\n\n` +
      `Nick will check availability and send you options for this search within 1 business day.\n` +
      `You can also message him now on Telegram.`;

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
    return { text, reply_markup: { inline_keyboard: keyboard } };
  }

  const startIndex = (page - 1) * pageSize;
  const rawBatch = allMatches.slice(startIndex, startIndex + pageSize);
  const totalCount = allMatches.length;

  let text = isJP ?
    `<b>ご希望に近い物件</b>\n<i>${escapeHtml(filterSummary)}</i>\n\n` :
    `<b>Close to your search</b>\n<i>${escapeHtml(filterSummary)}</i>\n\n`;

  // Render each listing in Nick's clean card style
  text += rawBatch.map(l => formatListingBlock(l, isJP)).join('\n\n');

  // Closing disclaimer note
  text += isJP ?
    `\n\n<i>※販売・空室状況と価格は、お問い合わせいただいた時点で確認します。</i>` :
    `\n\n<i>Availability and price are confirmed when you ask.</i>`;

  const keyboard = [];

  // Pagination rows
  const hasNext = startIndex + pageSize < totalCount;
  const hasPrev = page > 1;

  if (hasNext && hasPrev) {
    keyboard.push([
      { text: isJP ? '⬅ 前の3件' : '⬅ Previous 3', callback_data: `srch_pg_${page - 1}` },
      { text: isJP ? '次の3件 ➡' : 'Next 3 ➡', callback_data: `srch_pg_${page + 1}` }
    ]);
  } else if (hasNext) {
    keyboard.push([{ text: isJP ? '次の3件を見る ➡' : 'Next 3 listings ➡', callback_data: `srch_pg_${page + 1}` }]);
  } else if (hasPrev) {
    keyboard.push([{ text: isJP ? '⬅ 前の3件を見る' : '⬅ Previous 3', callback_data: `srch_pg_${page - 1}` }]);
  }

  // Action Buttons
  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickに相談 ↗' : 'Message Nick on Telegram ↗';

  keyboard.push([{ text: contactText, url: contactUrl }]);
  keyboard.push([{ text: isJP ? '🔔 この条件の新着通知を受け取る' : '🔔 Alert me to new matches', callback_data: 'srch_alert_on' }]);
  keyboard.push([
    { text: isJP ? '🔄 条件を変更する' : '🔄 Change my search', callback_data: 'srch_step0_start' },
    { text: isJP ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }
  ]);

  return { text, reply_markup: { inline_keyboard: keyboard } };
}

// ── CALLBACK ROUTER ───────────────────────────────────────────
async function handleSearchCallback(cb, botToken, userLang = 'EN') {
  const chatId = cb.message.chat.id;
  const messageId = cb.message.message_id;
  const data = cb.data;

  if (!userSearchState[chatId]) {
    userSearchState[chatId] = { type: 'Sale', page: 1 };
  }
  const state = userSearchState[chatId];
  const isJP = userLang === 'JP';

  // Match Alert Action
  if (data === 'srch_alert_on') {
    userAlertSubscriptions[chatId] = {
      type: state.type || 'Sale',
      budget: state.budget || 'any',
      location: state.location || 'any',
      subscribedAt: Date.now()
    };
    await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        callback_query_id: cb.id,
        text: isJP ? '🔔 登録しました。条件に合う新着物件が出次第ご連絡します。' : '🔔 Match alert enabled! Nick will notify you when new listings are added.',
        show_alert: true
      })
    }).catch(() => {});
    return;
  }

  await fetch(`https://api.telegram.org/bot${botToken}/answerCallbackQuery`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ callback_query_id: cb.id })
  }).catch(() => {});

  let card = null;

  // Step 1: Start / Objective
  if (data === 'srch_step0_start' || data === 'btn_explore_prop') {
    userSearchState[chatId] = { type: 'Sale', page: 1 };
    card = renderStep1(userLang);
  }
  // Step 2: Budget
  else if (data === 'srch_step1_sale' || data === 'lead_flow_buy') {
    state.type = 'Sale';
    state.budget = null;
    state.location = null;
    card = renderStep2(state, userLang);
  } else if (data === 'srch_step1_rent' || data === 'lead_flow_rent') {
    state.type = 'Rent';
    state.budget = null;
    state.location = null;
    card = renderStep2(state, userLang);
  } else if (data === 'srch_back_to_budget') {
    card = renderStep2(state, userLang);
  }
  // Step 3: District
  else if (data.startsWith('srch_bg_')) {
    const rawBudget = data.replace('srch_bg_sale_', '').replace('srch_bg_rent_', '');
    state.budget = rawBudget;

    const budgetLabelsEN = {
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

    const budgetLabelsJP = {
      under50k: '5万ドル未満',
      '50to100k': '5万から10万ドル',
      '100to200k': '10万から20万ドル',
      above200k: '20万ドル以上',
      under500: '月額 500ドル未満',
      '500to1000': '月額 500から1,000ドル',
      '1000to2000': '月額 1,000から2,000ドル',
      above2000: '月額 2,000ドル以上',
      any: '予算指定なし'
    };

    state.budgetLabel = (isJP ? budgetLabelsJP[rawBudget] : budgetLabelsEN[rawBudget]) || (isJP ? '予算指定' : 'Selected Budget');
    card = renderStep3(state, userLang);
  }
  // Step 4: Results
  else if (data.startsWith('srch_loc_')) {
    const loc = data.replace('srch_loc_', '');
    state.location = loc;
    const locLabelsEN = {
      dp: 'Daun Penh',
      tb: 'Tonle Bassac',
      bkk1: 'BKK1',
      ttp: 'TTP',
      tk: 'Toul Kork',
      any: 'All Districts'
    };
    const locLabelsJP = {
      dp: 'ダウンペン',
      tb: 'トンレバサック',
      bkk1: 'BKK1',
      ttp: 'TTP',
      tk: 'トゥールコック',
      any: '市内全域'
    };
    state.locLabel = (isJP ? locLabelsJP[loc] : locLabelsEN[loc]) || (isJP ? '全エリア' : 'All Districts');
    state.page = 1;
    card = renderResultsCard(state, 1, userLang);
  }
  // Pagination
  else if (data.startsWith('srch_pg_')) {
    const p = parseInt(data.replace('srch_pg_', ''), 10) || 1;
    state.page = p;
    card = renderResultsCard(state, p, userLang);
  }

  if (card) {
    try {
      await fetch(`https://api.telegram.org/bot${botToken}/editMessageText`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          message_id: messageId,
          text: card.text,
          parse_mode: 'HTML',
          disable_web_page_preview: true,
          reply_markup: card.reply_markup
        })
      });
    } catch (e) {
      console.error('Failed to editMessageText in search concierge:', e.message);
    }
  }
}

async function handleSearchCommand(chatId, botToken, userLang = 'EN') {
  userSearchState[chatId] = { type: 'Sale', page: 1 };
  const card = renderStep1(userLang);
  try {
    await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: card.text,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
        reply_markup: card.reply_markup
      })
    });
  } catch (e) {
    console.error('Failed to send search command message:', e.message);
  }
}

module.exports = {
  renderStep1,
  renderStep2,
  renderStep3,
  renderResultsCard,
  filterInventory,
  handleSearchCallback,
  handleSearchCommand,
  isSearchCallback,
  loadCombinedInventory,
  formatListingBlock,
  escapeHtml,
  sanitizeUtf8,
  fmtUsd
};
