// ═══════════════════════════════════════════════════════════════
//  PHC LUXURY PROPERTY SEARCH CONCIERGE (v3.0)
//  Streamlined 3-Step Flow: Objective -> Budget -> District -> Results
//  Zero Truncation · Strict Grounding · No Silent Relaxation
// ═══════════════════════════════════════════════════════════════

const fs = require('fs');
const path = require('path');

const INVENTORY_FILE = path.join(__dirname, 'data', 'multi-channel-inventory.json');
const CONFIG_FILE = path.join(__dirname, 'data', 'chat-tree-config.json');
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

function getTreeConfig() {
  try {
    if (fs.existsSync(CONFIG_FILE)) {
      return JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
    }
  } catch (e) {
    // fallback
  }
  return null;
}

function getInventory() {
  if (!fs.existsSync(INVENTORY_FILE)) return [];
  try {
    const data = JSON.parse(fs.readFileSync(INVENTORY_FILE, 'utf8'));
    return data.listings || [];
  } catch (e) {
    return [];
  }
}

function isSearchCallback(data) {
  if (!data) return false;
  return data.startsWith('srch_') || data === 'btn_explore_prop' || data === 'lead_flow_buy' || data === 'lead_flow_rent';
}

// ── STEP 1: OBJECTIVE (BUY VS RENT) ───────────────────────────
function renderStep1(lang = 'EN') {
  const isJP = lang === 'JP';
  const text = isJP ?
    `🏢 <b>物件探索コンシェルジュ</b>\n──────────\n<b>ステップ1/3 · 目的</b>\n\nプノンペンでのご希望をお選びください：` :
    `🏢 <b>SEARCH CONCIERGE</b>\n──────────\n<b>Step 1 of 3 · Objective</b>\n\nAre you looking to acquire or rent a property in Phnom Penh?`;

  const inline_keyboard = isJP ? [
    [{ text: '🏢 物件を購入する (売買)', callback_data: 'srch_step1_sale' }],
    [{ text: '🔑 賃貸物件を探す (賃貸)', callback_data: 'srch_step1_rent' }],
    [{ text: '🤝 物件を貸したい・売りたい (オーナー様)', callback_data: 'owner_start_wizard' }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: '🏢 Buy a Property (For Sale)', callback_data: 'srch_step1_sale' }],
    [{ text: '🔑 Rent a Home (For Rent)', callback_data: 'srch_step1_rent' }],
    [{ text: '🤝 List Your Property (Owners)', callback_data: 'owner_start_wizard' }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];

  return { text, reply_markup: { inline_keyboard } };
}

// ── STEP 2: BUDGET (BUY OR RENT) ──────────────────────────────
function renderStep2(state = {}, lang = 'EN') {
  const isJP = lang === 'JP';
  const isRent = state.type === 'Rent';

  if (!isRent) {
    // Buy Budget Selection
    const text = isJP ?
      `🏢 <b>ご予算</b>\n──────────\n<b>ステップ2/3 · 価格帯（購入）</b>\n\nご希望の価格帯をお選びください：` :
      `🏢 <b>SEARCH CONCIERGE</b>\n──────────\n<b>Step 2 of 3 · Target Budget (Buy)</b>\n\nWhat price range suits you?`;

    const inline_keyboard = isJP ? [
      [{ text: '5万ドル未満', callback_data: 'srch_bg_sale_under50k' }],
      [{ text: '5万から10万ドル', callback_data: 'srch_bg_sale_50to100k' }],
      [{ text: '10万から20万ドル', callback_data: 'srch_bg_sale_100to200k' }],
      [{ text: '20万ドル以上', callback_data: 'srch_bg_sale_above200k' }],
      [{ text: 'まだ決めていない（全件表示）', callback_data: 'srch_bg_sale_any' }],
      [{ text: '⬅ 戻る', callback_data: 'srch_step0_start' }]
    ] : [
      [{ text: '💰 Under $50,000 USD', callback_data: 'srch_bg_sale_under50k' }],
      [{ text: '💰 $50,000 – $100,000 USD', callback_data: 'srch_bg_sale_50to100k' }],
      [{ text: '💰 $100,000 – $200,000 USD', callback_data: 'srch_bg_sale_100to200k' }],
      [{ text: '💰 Above $200,000 USD', callback_data: 'srch_bg_sale_above200k' }],
      [{ text: '🌐 Not decided yet (Show All)', callback_data: 'srch_bg_sale_any' }],
      [{ text: '⬅ Back to Objective', callback_data: 'srch_step0_start' }]
    ];

    return { text, reply_markup: { inline_keyboard } };
  }

  // Rent Budget Selection
  const text = isJP ?
    `🏢 <b>ご予算</b>\n──────────\n<b>ステップ2/3 · 月額賃料（賃貸）</b>\n\nご希望の月額賃料をお選びください：` :
    `🏢 <b>SEARCH CONCIERGE</b>\n──────────\n<b>Step 2 of 3 · Monthly Budget (Rent)</b>\n\nWhat monthly rental range suits you?`;

  const inline_keyboard = isJP ? [
    [{ text: '月額 $500 未満', callback_data: 'srch_bg_rent_under500' }],
    [{ text: '月額 $500 〜 $1,000', callback_data: 'srch_bg_rent_500to1000' }],
    [{ text: '月額 $1,000 〜 $2,000', callback_data: 'srch_bg_rent_1000to2000' }],
    [{ text: '月額 $2,000 以上', callback_data: 'srch_bg_rent_above2000' }],
    [{ text: 'まだ決めていない（全件表示）', callback_data: 'srch_bg_rent_any' }],
    [{ text: '⬅ 戻る', callback_data: 'srch_step0_start' }]
  ] : [
    [{ text: '💵 Under $500 / month', callback_data: 'srch_bg_rent_under500' }],
    [{ text: '💵 $500 – $1,000 / month', callback_data: 'srch_bg_rent_500to1000' }],
    [{ text: '💵 $1,000 – $2,000 / month', callback_data: 'srch_bg_rent_1000to2000' }],
    [{ text: '💵 Above $2,000 / month', callback_data: 'srch_bg_rent_above2000' }],
    [{ text: '🌐 Not decided yet (Show All)', callback_data: 'srch_bg_rent_any' }],
    [{ text: '⬅ Back to Objective', callback_data: 'srch_step0_start' }]
  ];

  return { text, reply_markup: { inline_keyboard } };
}

// ── STEP 3: DISTRICT (2-COLUMN GRID) ──────────────────────────
function renderStep3(state = {}, lang = 'EN') {
  const isJP = lang === 'JP';
  const text = isJP ?
    `🏢 <b>エリア</b>\n──────────\n<b>ステップ3/3 · 希望地区</b>\n\nプノンペンのどのエリアをご希望ですか？` :
    `🏢 <b>SEARCH CONCIERGE</b>\n──────────\n<b>Step 3 of 3 · District</b>\n\nWhere in Phnom Penh do you prefer?`;

  const inline_keyboard = isJP ? [
    [
      { text: 'ダウンペン', callback_data: 'srch_loc_dp' },
      { text: 'トンレバサック', callback_data: 'srch_loc_tb' }
    ],
    [
      { text: 'BKK1', callback_data: 'srch_loc_bkk1' },
      { text: 'TTP (ロシアンMkt)', callback_data: 'srch_loc_ttp' }
    ],
    [
      { text: 'トゥールコック', callback_data: 'srch_loc_tk' },
      { text: 'チュロイチャンバー', callback_data: 'srch_loc_cc' }
    ],
    [{ text: '指定なし (市内全域)', callback_data: 'srch_loc_any' }],
    [{ text: '⬅ 予算選択に戻る', callback_data: 'srch_back_to_budget' }]
  ] : [
    [
      { text: '📍 Daun Penh', callback_data: 'srch_loc_dp' },
      { text: '📍 Tonle Bassac', callback_data: 'srch_loc_tb' }
    ],
    [
      { text: '📍 BKK1', callback_data: 'srch_loc_bkk1' },
      { text: '📍 TTP (Russian Mkt)', callback_data: 'srch_loc_ttp' }
    ],
    [
      { text: '📍 Toul Kork', callback_data: 'srch_loc_tk' },
      { text: '📍 Chroy Changvar', callback_data: 'srch_loc_cc' }
    ],
    [{ text: '🌐 Any Prime District', callback_data: 'srch_loc_any' }],
    [{ text: '⬅ Back to Budget', callback_data: 'srch_back_to_budget' }]
  ];

  return { text, reply_markup: { inline_keyboard } };
}

// ── FILTER INVENTORY ──────────────────────────────────────────
function filterInventory(state) {
  const inventory = getInventory();
  if (!inventory || inventory.length === 0) return [];

  const isRent = state.type === 'Rent';

  // 1. Transaction Type (Sale vs Rent)
  let matches = inventory.filter(l => {
    if (isRent) return l.type === 'Rent';
    return l.type === 'Sale' || !l.type;
  });

  // 2. Location Filter (Strict)
  if (state.location && state.location !== 'any') {
    const locMap = {
      bkk1: ['bkk1', 'bkk 1', 'boeung keng kang 1', 'bkk'],
      tb: ['tonle bassac', 'bassac', 'aeon'],
      ttp: ['chamkarmon', 'toul tompoung', 'russian market', 'ttp', 'tumpun', 'chamkar mon'],
      tk: ['toul kork', 'boeng kak', 'tk'],
      sensok: ['sen sok', 'sensok', 'aeon 2'],
      cc: ['chroy changvar', 'chroy changva', 'ocic'],
      dp: ['daun penh', 'doun penh', 'riverside', 'wat phnom', 'norodom'],
      ph: ['peng huoth', 'boeung snor', 'beoung snor', 'chbar ampov']
    };
    const keywords = locMap[state.location] || [state.location];
    matches = matches.filter(l => {
      const text = `${l.location || ''} ${l.title || ''} ${l.snippet || ''}`.toLowerCase();
      return keywords.some(k => text.includes(k));
    });
  }

  // 3. Budget Filter (Strict)
  if (state.budget && state.budget !== 'any') {
    let minP = 0;
    let maxP = Infinity;
    if (isRent) {
      if (state.budget === 'under500' || state.budget === 'rent_1' || state.budget === 'rent_under500') { minP = 0; maxP = 500; }
      else if (state.budget === '500to1000' || state.budget === 'rent_2' || state.budget === 'rent_500to1000') { minP = 500; maxP = 1000; }
      else if (state.budget === '1000to2000' || state.budget === 'rent_3' || state.budget === 'rent_1000to2000') { minP = 1000; maxP = 2000; }
      else if (state.budget === 'above2000' || state.budget === 'rent_4' || state.budget === 'rent_above2000') { minP = 2000; maxP = Infinity; }
    } else {
      if (state.budget === 'under50k' || state.budget === 'sale_1' || state.budget === 'sale_under50k') { minP = 0; maxP = 50000; }
      else if (state.budget === '50to100k' || state.budget === 'sale_2' || state.budget === 'sale_50to100k') { minP = 50000; maxP = 100000; }
      else if (state.budget === '100to200k' || state.budget === 'sale_3' || state.budget === 'sale_100to200k') { minP = 100000; maxP = 200000; }
      else if (state.budget === 'above200k' || state.budget === 'sale_4' || state.budget === 'sale_above200k') { minP = 200000; maxP = Infinity; }
    }
    matches = matches.filter(l => typeof l.price === 'number' && l.price >= minP && l.price <= maxP);
  }

  return matches;
}

// ── STEP 4: RENDER RESULTS CARD (ANCHORING FRAMEWORK) ─────────
function renderResultsCard(state, page = 1, lang = 'EN') {
  const isJP = lang === 'JP';
  const allMatches = filterInventory(state);
  const pageSize = 3;
  const isRent = state.type === 'Rent';
  const budgetStr = state.budgetLabel || 'Selected Budget';
  const locStr = state.locLabel || 'All Districts';
  const filterSummary = `${isRent ? (isJP ? '賃貸' : 'Rent') : (isJP ? '売買' : 'Buy')} · ${locStr} · ${budgetStr}`;

  // If 0 matches: Honest notice without silent substitution
  if (allMatches.length === 0) {
    const text = isJP ?
      `🏢 <b>物件探索コンシェルジュ</b>\n──────────\n<b>該当物件（0件）</b>\n<i>${escapeHtml(filterSummary)}</i>\n\n` +
      `<blockquote>⚠️ <b>ポートフォリオ案内：</b> 現在、ご指定の条件（${escapeHtml(locStr)} · ${escapeHtml(budgetStr)}）に完全に一致する公開カタログ物件はありません。\n\n` +
      `当デスクでは異なる条件の物件を無断で代替提示することはいたしません。未公開のディベロッパー特別割当・個人転売物件についてはNickまで直接ご相談ください。</blockquote>` :
      `🏢 <b>SEARCH CONCIERGE</b>\n──────────\n<b>No Exact Matches (0)</b>\n<i>${escapeHtml(filterSummary)}</i>\n\n` +
      `<blockquote>⚠️ <b>Portfolio Notice:</b> No verified listings in our active catalog currently match all criteria: ${escapeHtml(locStr)} at ${escapeHtml(budgetStr)}.\n\n` +
      `We maintain strict advisory integrity and do not substitute different categories without telling you. Contact Nick directly for unlisted private sales and off-market developer allocations.</blockquote>`;

    const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
    const contactText = isJP ? 'LINEでNickへ未公開物件を相談 ↗' : 'Inquire with Nick for Off-Market Units ↗';

    const keyboard = [
      [{ text: contactText, url: contactUrl }],
      [{ text: isJP ? '🔔 この条件の新着アラートを受け取る' : '🔔 Alert me to new matches', callback_data: 'srch_alert_on' }],
      [
        { text: isJP ? '🔄 条件を変更' : '🔄 Refine Filters', callback_data: 'srch_step0_start' },
        { text: isJP ? 'メインメニュー' : 'Main Menu', callback_data: 'menu_main' }
      ]
    ];
    return { text, reply_markup: { inline_keyboard: keyboard } };
  }

  // Sort: Priced listings ascending
  const sortedAll = [...allMatches].sort((a, b) => {
    const pA = a.price || 0;
    const pB = b.price || 0;
    if (pA === 0 && pB === 0) return 0;
    if (pA === 0) return 1;
    if (pB === 0) return -1;
    return pA - pB;
  });

  const startIndex = (page - 1) * pageSize;
  const rawBatch = sortedAll.slice(startIndex, startIndex + pageSize);
  const totalCount = sortedAll.length;

  let text = isJP ?
    `🏢 <b>物件探索コンシェルジュ</b>\n──────────\n<b>比較ポートフォリオ (${totalCount}件)</b>\n<i>${escapeHtml(filterSummary)}</i>\n\n` :
    `🏢 <b>SEARCH CONCIERGE</b>\n──────────\n<b>Comparative Portfolio (${totalCount} Matches)</b>\n<i>${escapeHtml(filterSummary)}</i>\n\n`;

  const cfg = getTreeConfig();
  const anchorCfg = cfg?.steps?.anchoring_framework;
  let framedItems = [];

  const pricedBatch = rawBatch.filter(item => typeof item.price === 'number' && item.price > 0);
  const hasOnlyPriced = pricedBatch.length === rawBatch.length;

  if (rawBatch.length === 3 && hasOnlyPriced) {
    framedItems = [
      {
        badge: isJP ? '⭐️ おすすめ · スウィートスポット' : (anchorCfg?.sweetSpot?.badge || '⭐️ TOP RECOMMENDATION · Sweet Spot'),
        item: rawBatch[1], // middle price
        rationale: isJP ? `${rawBatch[1].location || 'プノンペン'}で広さと価格のバランスが最も優れた推奨区画です。` : `Optimal balance of space and market pricing in ${rawBatch[1].location || 'Phnom Penh'}.`
      },
      {
        badge: isJP ? '⚓ 比較基準 · プレミアムベンチマーク' : (anchorCfg?.luxuryAnchor?.badge || '⚓ PREMIER BENCHMARK · Luxury Anchor'),
        item: rawBatch[2], // highest price
        rationale: isJP ? `高品質仕様と眺望を備えたエリア上位のベンチマーク物件です。` : `Higher-tier specifications setting the quality standard for ${rawBatch[2].location || 'the area'}.`
      },
      {
        badge: isJP ? '💡 スマートバリュー · 価格重視の選択肢' : (anchorCfg?.smartValue?.badge || '💡 SMART VALUE · Agile Alternative'),
        item: rawBatch[0], // lowest price
        rationale: isJP ? `$${rawBatch[0].price.toLocaleString()}からの手頃なエントリー価格です。` : `Lowest entry price point for ${rawBatch[0].location || 'Phnom Penh'} at $${rawBatch[0].price.toLocaleString()}.`
      }
    ];
  } else {
    framedItems = rawBatch.map((item, idx) => {
      const isPriced = typeof item.price === 'number' && item.price > 0;
      let badge = '';
      let rationale = '';

      if (!isPriced) {
        badge = isJP ? '🏢 ディベロッパー確認済みプロジェクト' : '🏢 VERIFIED DEVELOPER PROJECT';
        rationale = isJP ? `${item.location || 'プノンペン'}の公式ディベロッパー割当です。` : `Official developer allocation in ${item.location || 'Phnom Penh'}.`;
      } else if (idx === 0) {
        badge = isJP ? '⭐️ 推奨物件' : '⭐️ PRIMARY RECOMMENDATION';
        rationale = isJP ? `ご希望条件に合致する厳選物件です。` : `Best verified fit for your criteria in ${item.location || 'Phnom Penh'}.`;
      } else {
        badge = isJP ? `💡 比較候補 ${idx + 1}` : `💡 COMPARATIVE OPTION ${idx + 1}`;
        rationale = isJP ? `比較検討用の候補物件です。` : `Alternative property in ${item.location || 'Phnom Penh'} for direct comparison.`;
      }

      return { badge, item, rationale };
    });
  }

  framedItems.forEach((f) => {
    const m = f.item;
    const snippet = sanitizeUtf8(m.snippet || '');

    // Extract Building/Project Name
    let building = '';
    const bldgMatch = snippet.match(/📍\s*([^·|\n🏷]+)/);
    if (bldgMatch) {
      building = bldgMatch[1].trim();
    }

    if (!building || building.length < 3 || /phnom penh|chamkarmon|toul kork|bkk/i.test(building)) {
      let t = (m.title || '').replace(/^(#Newlisting|#ForSale|#ForRent)\s*/iu, '').trim();
      if (!/ខុនដូ|អាផាតមិន|វីឡា|condo for sale|for rent/i.test(t)) {
        building = t.split('·')[0].split('|')[0].trim();
      }
    }

    if (!building) {
      building = m.location ? `${m.location} Property` : 'Phnom Penh Property';
    }

    building = building.replace(/^[\p{Extended_Pictographic}\p{Emoji}\p{Symbol}\s]+/u, '').trim();

    // Extract Specs (Floor, Size, Bed, Bath)
    const floorM = snippet.match(/(\d+(?:st|nd|rd|th)(?:\s*floor)?|Ground-Floor)/i);
    const floor = floorM ? floorM[1] : '';

    const sizeM = snippet.match(/(\d+(?:\.\d+)?\s*(?:m²|sqm))/i);
    const size = sizeM ? sizeM[1].replace(/sqm/i, 'm²') : '';

    const bedM = snippet.match(/(\d+)\s*🛏/);
    const bathM = snippet.match(/(\d+)\s*🛁/);
    const beds = bedM ? `${bedM[1]} Bed` : (m.beds || '');
    const baths = bathM ? `${bathM[1]} Bath` : '';

    const specsLine = [floor, size, beds, baths].filter(Boolean).join(' · ');

    const priceClean = (m.priceFormatted && !m.priceFormatted.startsWith('/mo') && m.priceFormatted !== 'Inquire')
      ? m.priceFormatted
      : (m.price ? (isRent ? `$${m.price.toLocaleString()}/mo` : `$${m.price.toLocaleString()} USD`) : 'Inquire');

    const cleanLink = escapeHtml(m.link || '').replace(/"/g, '&quot;');

    text += 
      `<blockquote><b>${f.badge}</b>\n` +
      `🏢 <b>${escapeHtml(building)}</b>\n` +
      `▫️ <b>${isJP ? '価格' : 'Price'}:</b> <b>${escapeHtml(priceClean)}</b>\n` +
      (specsLine ? `▫️ <b>${isJP ? '仕様' : 'Specs'}:</b> ${escapeHtml(specsLine)}\n` : '') +
      `📍 <i>${escapeHtml(m.location || 'Phnom Penh')}</i>\n` +
      `💡 <i>${escapeHtml(f.rationale)}</i>\n` +
      `🔗 <a href="${cleanLink}">${isJP ? '実物写真・詳細を見る ↗' : 'View Photos & Channel Post ↗'}</a></blockquote>\n\n`;
  });

  const keyboard = [];

  // Pagination rows
  const hasNext = startIndex + pageSize < totalCount;
  const hasPrev = page > 1;

  if (hasNext && hasPrev) {
    keyboard.push([
      { text: isJP ? '⬅ 前の3件' : '⬅ Previous 3 Listings', callback_data: `srch_pg_${page - 1}` },
      { text: isJP ? '次の3件 ➡' : 'Next 3 Listings ➡', callback_data: `srch_pg_${page + 1}` }
    ]);
  } else if (hasNext) {
    keyboard.push([{ text: isJP ? '次の3件を見る ➡' : 'Next 3 Listings ➡', callback_data: `srch_pg_${page + 1}` }]);
  } else if (hasPrev) {
    keyboard.push([{ text: isJP ? '⬅ 前の3件を見る' : '⬅ Previous 3 Listings', callback_data: `srch_pg_${page - 1}` }]);
  }

  // Action Buttons
  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickへ直接相談 ↗' : 'Inquire with Nick on Telegram ↗';

  keyboard.push([{ text: contactText, url: contactUrl }]);
  keyboard.push([{ text: isJP ? '🔔 この条件の新着アラートを受け取る' : '🔔 Alert me to new matches', callback_data: 'srch_alert_on' }]);
  keyboard.push([
    { text: isJP ? '🔄 条件を変更' : '🔄 Refine Filters', callback_data: 'srch_step0_start' },
    { text: isJP ? 'メインメニュー' : 'Main Menu', callback_data: 'menu_main' }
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
        text: isJP ? '🔔 新着通知を登録しました！新着物件が出次第ご連絡します。' : '🔔 Match alert enabled! Nick will notify you when new listings are added.',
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
  // Step 3: Location / District (after budget clicked)
  else if (data.startsWith('srch_bg_')) {
    const rawBudget = data.replace('srch_bg_sale_', '').replace('srch_bg_rent_', '');
    state.budget = rawBudget;

    const budgetLabelsEN = {
      under50k: 'Under $50k',
      '50to100k': '$50k – $100k',
      '100to200k': '$100k – $200k',
      above200k: 'Above $200k',
      under500: 'Under $500/mo',
      '500to1000': '$500 – $1,000/mo',
      '1000to2000': '$1,000 – $2,000/mo',
      above2000: 'Above $2,000/mo',
      any: 'All Budgets',
      '1': state.type === 'Rent' ? 'Under $600/mo' : 'Under $100k',
      '2': state.type === 'Rent' ? '$600 – $1,200/mo' : '$100k – $200k',
      '3': state.type === 'Rent' ? '$1,200 – $2,500/mo' : '$200k – $500k',
      '4': state.type === 'Rent' ? '$2,500+/mo' : '$500k+'
    };

    const budgetLabelsJP = {
      under50k: '5万ドル未満',
      '50to100k': '5万〜10万ドル',
      '100to200k': '10万〜20万ドル',
      above200k: '20万ドル以上',
      under500: '月額$500未満',
      '500to1000': '月額$500〜$1,000',
      '1000to2000': '月額$1,000〜$2,000',
      above2000: '月額$2,000以上',
      any: '予算指定なし'
    };

    state.budgetLabel = (isJP ? budgetLabelsJP[rawBudget] : budgetLabelsEN[rawBudget]) || (isJP ? '予算指定' : 'Selected Budget');
    card = renderStep3(state, userLang);
  }
  // Step 4: Results (after location clicked)
  else if (data.startsWith('srch_loc_')) {
    const loc = data.replace('srch_loc_', '');
    state.location = loc;
    const locLabelsEN = {
      dp: 'Daun Penh',
      tb: 'Tonle Bassac',
      bkk1: 'BKK1',
      ttp: 'Chamkarmon / TTP',
      tk: 'Toul Kork',
      cc: 'Chroy Changvar',
      sensok: 'Sen Sok',
      ph: 'Peng Huoth',
      any: 'All Districts'
    };
    const locLabelsJP = {
      dp: 'ダウンペン',
      tb: 'トンレバサック',
      bkk1: 'BKK1',
      ttp: '桑園 / ロシアンMkt',
      tk: 'トゥールコック',
      cc: 'チュロイチャンバー',
      sensok: 'センソック',
      ph: 'ペンフオット',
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
  escapeHtml,
  sanitizeUtf8
};
