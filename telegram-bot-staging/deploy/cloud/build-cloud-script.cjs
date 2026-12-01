// ═══════════════════════════════════════════════════════════════
// BUILDER: NickReakhBot_Cloud.gs
// Compiles the entire @Nick_REAKH_Bot cloud engine into a single
// standalone Google Apps Script file ready for 24/7 cloud deployment.
// ═══════════════════════════════════════════════════════════════

const fs = require('fs');
const path = require('path');

const INVENTORY_PATH = path.join(__dirname, 'inventory.json');
const OUTPUT_PATH = path.join(__dirname, 'NickReakhBot_Cloud.gs');

const inventory = JSON.parse(fs.readFileSync(INVENTORY_PATH, 'utf8'));

const code = `// ═══════════════════════════════════════════════════════════════
//  @Nick_REAKH_Bot Cloud Engine (Google Apps Script Webhook)
//  24/7 Autonomous Operation · Zero Local Mac Dependency · Sub-300ms
//  Features: 3-Step Concierge (/explore, /tour, /nick, /list),
//            Project Directory (/projects), Instant Guide PDF (/guide),
//            5-Topic FAQ (/faq), Lead Dispatch to Nick (353195979)
// ═══════════════════════════════════════════════════════════════

const NICK_CHAT_ID = '353195979';

const GUIDE_FILE_IDS = {
  en: 'BQACAgUAAxkDAAIC_GsNlbGnAR_055ziN2vlLpPUq05ZAAIUJQAChmRwVFYpBTViBXDPPQQ',
  jp: 'BQACAgUAAxkDAAIC_WsNlcaM_sGKaMWwGVAGX1Kmm9ERAAIVJQAChmRwVLC7zCTC4fNaPQQ'
};

// ── 1. WEBHOOK ENTRY POINTS ───────────────────────────────────

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'online',
    service: '@Nick_REAKH_Bot Cloud Engine',
    timestamp: new Date().toISOString()
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService.createTextOutput('OK');
    }
    const update = JSON.parse(e.postData.contents);
    handleUpdate(update);
  } catch (err) {
    Logger.log('Error handling doPost: ' + err.toString());
  }
  return ContentService.createTextOutput('OK');
}

// ── 2. UPDATE ROUTER ──────────────────────────────────────────

function handleUpdate(update) {
  const token = getBotToken();
  if (!token) {
    Logger.log('TELEGRAM_BOT_TOKEN not configured in Script Properties.');
    return;
  }

  // 1. Text Message / Command
  if (update.message && update.message.text) {
    const msg = update.message;
    const chatId = String(msg.chat.id);
    const text = msg.text.trim();
    const senderName = msg.from ? (msg.from.first_name || 'Client') : 'Client';
    const userLang = getUserLang(chatId);

    handleCommand(chatId, text, senderName, userLang, token);
    return;
  }

  // 2. Button Callback Query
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

    handleCallback(cbId, dataStr, chatId, messageId, user, userLang, token);
    return;
  }
}

// ── 3. COMMAND HANDLER ────────────────────────────────────────

function handleCommand(chatId, text, senderName, userLang, token) {
  const isJP = userLang === 'JP';

  if (text.startsWith('/start') || text.toLowerCase() === 'hi' || text.toLowerCase() === 'hello') {
    const menu = getMainMenu(userLang, senderName);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: menu.text,
      parse_mode: 'HTML',
      reply_markup: menu.reply_markup
    });
    return;
  }

  if (text === '/explore' || text === '/search' || text === '/buy' || text === '/rent') {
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

  if (text === '/projects' || text === '/directory') {
    const card = getProjectsMenu(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (text === '/tour' || text === '/book') {
    const card = getTourStep1(userLang, 'PORTFOLIO');
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (text === '/nick' || text === '/ask') {
    const card = getAskNickStep1(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (text === '/list' || text === '/owner') {
    const card = getOwnerIntakeStep1(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (text === '/guide') {
    sendGuidePdf(chatId, userLang, token);
    return;
  }

  if (text === '/faq') {
    const card = getFaqMenu(userLang);
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
  }

  if (text === '/lang') {
    const card = getLanguageMenu();
    sendTelegram('sendMessage', token, {
      chat_id: chatId,
      text: card.text,
      parse_mode: 'HTML',
      reply_markup: card.reply_markup
    });
    return;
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

  // Acknowledge tap (handle alert toast first so it is not swallowed by a blank ack)
  if (dataStr === 'srch_alert_on') {
    sendTelegram('answerCallbackQuery', token, {
      callback_query_id: cbId,
      text: isJP ? '🔔 登録しました。条件に合う新着物件が出次第ご連絡します。' : '🔔 Match alert enabled! Nick will notify you when new listings are added.',
      show_alert: true
    });
    return;
  }

  sendTelegram('answerCallbackQuery', token, { callback_query_id: cbId });

  // Main menu PDF Guide button
  if (dataStr === 'btn_get_guide') {
    sendGuidePdf(chatId, userLang, token);
    return;
  }

  // 1. Language Toggle
  if (dataStr.startsWith('lang_set_')) {
    const chosenLang = dataStr.replace('lang_set_', '').toUpperCase();
    setUserLang(chatId, chosenLang);
    const menu = getMainMenu(chosenLang, user.first_name || 'Client');
    editTelegram(chatId, messageId, token, menu.text, menu.reply_markup);
    return;
  }

  // 2. Navigation: Main Menu
  if (dataStr === 'menu_main') {
    const menu = getMainMenu(userLang, user.first_name || 'Client');
    editTelegram(chatId, messageId, token, menu.text, menu.reply_markup);
    return;
  }

  // 3. Navigation: Language Switcher
  if (dataStr === 'menu_lang') {
    const card = getLanguageMenu();
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  // 4. /explore: Step 1 (Objective)
  if (dataStr === 'srch_step0_start') {
    setUserSearchState(chatId, { type: 'Sale', page: 1 });
    const card = getSearchStep1(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  // 5. /explore: Step 2 (Budget)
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

  // 6. /explore: Step 3 (District)
  if (dataStr.startsWith('srch_bg_')) {
    const rawBudget = dataStr.replace('srch_bg_sale_', '').replace('srch_bg_rent_', '');
    const state = getUserSearchState(chatId) || { type: 'Sale' };
    state.budget = rawBudget;
    setUserSearchState(chatId, state);
    const card = getSearchStep3(state, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  // 7. /explore: Step 4 (Results)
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

  // 8. /explore: Pagination
  if (dataStr.startsWith('srch_pg_')) {
    const p = parseInt(dataStr.replace('srch_pg_', ''), 10) || 1;
    const state = getUserSearchState(chatId) || { type: 'Sale' };
    state.page = p;
    setUserSearchState(chatId, state);
    const card = renderResultsCard(state, p, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  // 9. /projects: Directory
  if (dataStr === 'proj_dir_menu') {
    const card = getProjectsMenu(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('proj_view_')) {
    const projSlug = dataStr.replace('proj_view_', '');
    const card = getProjectUnitsMenu(projSlug, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  // 11. /tour: Flow
  if (dataStr === 'tour_start_wizard') {
    const card = getTourStep1(userLang, 'PORTFOLIO');
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('tour_fmt_')) {
    const parts = dataStr.replace('tour_fmt_', '').split('_');
    const fmt = parts[0];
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
    const day = parts[0];
    const fmt = parts[1];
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
    const timeCode = parts[0];
    const dayCode = parts[1];
    const fmt = parts[2];
    const unit = parts.slice(3).join('_') || 'PORTFOLIO';

    const timeMap = { '0900': '09:00', '1100': '11:00', '1400': '14:00', '1600': '16:00' };
    const dayMapEN = { today: 'Today', tomorrow: 'Tomorrow', thisweek: 'This week' };
    const dayMapJP = { today: '今日', tomorrow: '明日', thisweek: '今週中' };
    const timeLabel = timeMap[timeCode] || '09:00';
    const dayLabel = (isJP ? dayMapJP[dayCode] : dayMapEN[dayCode]) || 'Today';
    const fmtLabel = fmt === 'video' ? (isJP ? 'ビデオ通話' : 'Video call') : (isJP ? 'プノンペン現地対面内覧' : 'In person in Phnom Penh');

    const confirmText = isJP ?
      '✅ <b>内覧のご希望を受け付けました</b>\\n\\n' +
      '▫️ <b>形式：</b> ' + fmtLabel + '\\n' +
      '▫️ <b>希望枠：</b> ' + dayLabel + ' ' + timeLabel + '（プノンペン時間）\\n' +
      '▫️ <b>対象：</b> ' + unit + '\\n' +
      '▫️ <b>担当：</b> Nick (@Nick_REAKH)\\n\\n' +
      '<blockquote>Nickが日程を確認し、1営業日以内にご連絡いたします。</blockquote>\\n' +
      'お急ぎの場合は、以下のボタンより直接ご連絡いただけます：' :
      '✅ <b>Tour requested</b>\\n\\n' +
      '▫️ <b>Format:</b> ' + fmtLabel + '\\n' +
      '▫️ <b>Requested slot:</b> ' + dayLabel + ' at ' + timeLabel + ' (Phnom Penh time)\\n' +
      '▫️ <b>Property:</b> ' + unit + '\\n' +
      '▫️ <b>Advisor:</b> Nick (@Nick_REAKH)\\n\\n' +
      '<blockquote>Nick confirms the exact time and replies within 1 business day.</blockquote>\\n' +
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

    // Alert Nick (skip if self-test)
    if (String(userId) !== String(NICK_CHAT_ID)) {
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: '🚨 <b>NEW TOUR REQUEST · REALESTATE.COM.KH</b>\\n\\n' +
          '▫️ <b>Client:</b> ' + userName + '\\n' +
          '▫️ <b>Slot:</b> ' + dayLabel + ' at ' + timeLabel + '\\n' +
          '▫️ <b>Format:</b> ' + fmtLabel + '\\n' +
          '▫️ <b>Property:</b> ' + unit + '\\n' +
          '▫️ <b>Status:</b> SLA Active (1 business day)',
        parse_mode: 'HTML'
      });
    }
    return;
  }

  // 12. /nick: Flow
  if (dataStr === 'ask_start_wizard' || dataStr === 'ask_back_goal') {
    const card = getAskNickStep1(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('ask_back_time_')) {
    const goal = dataStr.replace('ask_back_time_', '');
    const card = getAskNickStep2(userLang, goal);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('ask_goal_')) {
    const goal = dataStr.replace('ask_goal_', '');
    const card = getAskNickStep2(userLang, goal);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('ask_time_')) {
    const parts = dataStr.replace('ask_time_', '').split('_');
    const goal = parts[0];
    const time = parts[1];
    const card = getAskNickStep3(userLang, goal, time);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('ask_reply_first_')) {
    const parts = dataStr.replace('ask_reply_first_', '').split('_');
    const goal = parts[0];
    const time = parts[1];

    const goalMap = { live: isJP ? '自分で住む' : 'Live in it', invest: isJP ? '投資する' : 'Invest', rentout: isJP ? '賃貸に出す' : 'Rent it out' };
    const timeMap = { now: isJP ? '今すぐ' : 'Now', months3to6: isJP ? '3〜6ヶ月以内' : 'In 3 to 6 months', later: isJP ? '情報収集・未定' : 'Later / Exploring' };

    const confirmText = isJP ?
      '✅ <b>ご相談内容を承りました</b>\\n\\n' +
      '▫️ <b>目的：</b> ' + (goalMap[goal] || goal) + '\\n' +
      '▫️ <b>検討時期：</b> ' + (timeMap[time] || time) + '\\n' +
      '▫️ <b>担当：</b> Nick (@Nick_REAKH)\\n\\n' +
      '<blockquote>Nick本人が内容を確認し、1営業日以内にご連絡いたします。</blockquote>' :
      '✅ <b>Thank you</b>\\n\\n' +
      '▫️ <b>Goal:</b> ' + (goalMap[goal] || goal) + '\\n' +
      '▫️ <b>Timeline:</b> ' + (timeMap[time] || time) + '\\n' +
      '▫️ <b>Advisor:</b> Nick (@Nick_REAKH)\\n\\n' +
      '<blockquote>Nick will review your request and reply within 1 business day.</blockquote>';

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
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: '🚨 <b>NEW ASK NICK CONSULTATION REQUEST</b>\\n\\n' +
          '▫️ <b>Client:</b> ' + userName + '\\n' +
          '▫️ <b>Goal:</b> ' + (goalMap[goal] || goal) + '\\n' +
          '▫️ <b>Timeline:</b> ' + (timeMap[time] || time) + '\\n' +
          '▫️ <b>Status:</b> SLA Active (1 business day)',
        parse_mode: 'HTML'
      });
    }
    return;
  }

  // 13. /list: Flow
  if (dataStr === 'owner_start_wizard') {
    const card = getOwnerIntakeStep1(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('owner_back_proj_')) {
    const goal = dataStr.replace('owner_back_proj_', '');
    const card = getOwnerIntakeStep2(userLang, goal);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('owner_goal_')) {
    const goal = dataStr.replace('owner_goal_', '');
    const card = getOwnerIntakeStep2(userLang, goal);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('owner_proj_')) {
    const parts = dataStr.replace('owner_proj_', '').split('_');
    const goal = parts[0];
    const proj = parts[1];
    const card = getOwnerIntakeStep3(userLang, goal, proj);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('owner_bed_')) {
    const parts = dataStr.replace('owner_bed_', '').split('_');
    const goal = parts[0];
    const proj = parts[1];
    const bed = parts[2];

    const projNames = { ts: 'Time Square Series', mvt: 'Mekong View Series', bkk: 'BKK1 / Chamkarmon', other: 'Other District' };
    const goalNames = { sell: isJP ? '売却希望' : 'Sell condo', rent: isJP ? '賃貸希望' : 'Rent condo' };
    const bedNames = { studio: 'Studio / 1BR', bed2: '2 Bedrooms', bed3plus: '3+ Bedrooms' };

    const confirmText = isJP ?
      '🤝 <b>物件掲載のご相談を承りました</b>\\n\\n' +
      '▫️ <b>ご希望：</b> ' + (goalNames[goal] || goal) + '\\n' +
      '▫️ <b>建物：</b> ' + (projNames[proj] || proj) + '\\n' +
      '▫️ <b>間取り：</b> ' + (bedNames[bed] || bed) + '\\n\\n' +
      '<blockquote>お部屋の写真や賃料の査定は、以下のボタンよりNickへ直接お送りください。</blockquote>' :
      '🤝 <b>Owner intake submitted</b>\\n\\n' +
      '▫️ <b>Goal:</b> ' + (goalNames[goal] || goal) + '\\n' +
      '▫️ <b>Project:</b> ' + (projNames[proj] || proj) + '\\n' +
      '▫️ <b>Layout:</b> ' + (bedNames[bed] || bed) + '\\n\\n' +
      '<blockquote>Please send room photos and details directly to Nick below.</blockquote>';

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
      sendTelegram('sendMessage', token, {
        chat_id: NICK_CHAT_ID,
        text: '🚨 <b>NEW OWNER LISTING INTAKE</b>\\n\\n' +
          '▫️ <b>Owner:</b> ' + userName + '\\n' +
          '▫️ <b>Goal:</b> ' + (goalNames[goal] || goal) + '\\n' +
          '▫️ <b>Project:</b> ' + (projNames[proj] || proj) + '\\n' +
          '▫️ <b>Layout:</b> ' + (bedNames[bed] || bed) + '\\n' +
          '▫️ <b>Status:</b> SLA Active (1 business day)',
        parse_mode: 'HTML'
      });
    }
    return;
  }

  // 14. /faq Topics
  if (dataStr === 'faq_menu') {
    const card = getFaqMenu(userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }

  if (dataStr.startsWith('faq_')) {
    const card = getFaqTopicCard(dataStr, userLang);
    editTelegram(chatId, messageId, token, card.text, card.reply_markup);
    return;
  }
}

// ── 5. CARD RENDERERS (MATCHING EXACT BOT SPEC) ───────────────

function getMainMenu(lang, firstName) {
  const isJP = lang === 'JP';
  const name = firstName || (isJP ? 'お客様' : 'Client');

  const text = isJP ?
    '🏢 <b>カンボジア不動産コンシェルジュ</b>\\n' +
    'リアルエステート・ドットコム・ケーエイチ\\n\\n' +
    'ようこそ、<b>' + escapeHtml(name) + '</b>様。\\n' +
    'プノンペンの優良物件、開発プロジェクト、ご購入ガイドをご案内します。\\n\\n' +
    '知りたい項目をお選びください：' :
    '🏢 <b>Realestate.com.kh Concierge</b>\\n' +
    'Phnom Penh Property Advisory\\n\\n' +
    'Welcome, <b>' + escapeHtml(name) + '</b>.\\n' +
    'Explore verified condos, developer portfolios, and market pricing in Phnom Penh.\\n\\n' +
    'Select a service below:';

  const inline_keyboard = isJP ? [
    [{ text: '🏙️ 開発プロジェクト一覧', callback_data: 'proj_dir_menu' }],
    [{ text: '🔍 条件で物件を探す (売買・賃貸)', callback_data: 'srch_step0_start' }],
    [
      { text: '📅 内覧を予約する', callback_data: 'tour_start_wizard' },
      { text: '🤝 物件を掲載する', callback_data: 'owner_start_wizard' }
    ],
    [
      { text: '📖 購入ガイド (PDF)', callback_data: 'btn_get_guide' },
      { text: '👤 Nickに相談', callback_data: 'ask_start_wizard' }
    ],
    [
      { text: '📚 よくある質問', callback_data: 'faq_menu' },
      { text: '🌐 言語 / Language', callback_data: 'menu_lang' }
    ]
  ] : [
    [{ text: '🏙️ Developer Projects', callback_data: 'proj_dir_menu' }],
    [{ text: '🔍 Explore Condos (Buy / Rent)', callback_data: 'srch_step0_start' }],
    [
      { text: '📅 Book a Tour', callback_data: 'tour_start_wizard' },
      { text: '🤝 List Your Property', callback_data: 'owner_start_wizard' }
    ],
    [
      { text: '📖 Free Guide (PDF)', callback_data: 'btn_get_guide' },
      { text: '👤 Ask Nick', callback_data: 'ask_start_wizard' }
    ],
    [
      { text: '📚 Common Questions', callback_data: 'faq_menu' },
      { text: '🌐 Language / 言語', callback_data: 'menu_lang' }
    ]
  ];

  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getLanguageMenu() {
  const text = '🌐 <b>Select Language / 言語を選択</b>\\n\\nPlease select your preferred language:';
  const inline_keyboard = [
    [{ text: '🇬🇧 English', callback_data: 'lang_set_en' }],
    [{ text: '🇯🇵 日本語 (Japanese)', callback_data: 'lang_set_jp' }],
    [{ text: '🇰🇭 ភាសាខ្មែរ (Khmer)', callback_data: 'lang_set_kh' }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getSearchStep1(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '<b>ご希望の目的</b>\\n<i>ステップ1/3</i>\\n\\nプノンペンでのご用件をお選びください：' :
    '<b>Your Objective</b>\\n<i>Step 1 of 3</i>\\n\\nWhat are you looking for in Phnom Penh?';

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
      '<b>ご予算</b>\\n<i>ステップ2/3</i>\\n\\nご希望の価格帯をお選びください：' :
      '<b>Your budget</b>\\n<i>Step 2 of 3</i>\\n\\nWhat price range suits you?';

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
      '<b>ご予算</b>\\n<i>ステップ2/3</i>\\n\\nご希望の月額賃料をお選びください：' :
      '<b>Monthly budget</b>\\n<i>Step 2 of 3</i>\\n\\nWhat monthly rent suits you?';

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
    '<b>エリア</b>\\n<i>ステップ3/3</i>\\n\\nプノンペンのどのエリアをご希望ですか？' :
    '<b>Target district</b>\\n<i>Step 3 of 3</i>\\n\\nWhere in Phnom Penh?';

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
      { text: 'チュロイチャンバー', callback_data: 'srch_loc_cc' }
    ],
    [{ text: '市内全域', callback_data: 'srch_loc_any' }],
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
      { text: 'Chroy Changvar', callback_data: 'srch_loc_cc' }
    ],
    [{ text: 'All Districts', callback_data: 'srch_loc_any' }],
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
      '<b>ご希望の条件を承りました</b>\\n<i>' + escapeHtml(filterSummary) + '</i>\\n\\n' +
      '指定の条件に現在空室のある物件をNickが直接確認し、1営業日以内にご連絡いたします。\\n' +
      'お急ぎの場合は、LINEにて直接ご相談いただけます。' :
      '<b>Your search is saved</b>\\n<i>' + escapeHtml(filterSummary) + '</i>\\n\\n' +
      'Nick will check availability and send you options for this search within 1 business day.\\n' +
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

  let text = '<b>' + (isJP ? 'ご希望に近い物件' : 'Close to your search') + '</b>\\n' +
    '<i>' + escapeHtml(filterSummary) + '</i>\\n\\n';

  text += currentSlice.map(function(item) {
    return formatListingBlock(item, isJP);
  }).join('\\n\\n');

  text += '\\n\\n<i>' + (isJP ? '※販売・空室状況と価格は、お問い合わせいただいた時点で確認します。' : 'Availability and price are confirmed when you ask.') + '</i>';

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

  let block = '<blockquote><b>' + escapeHtml(l.name) + '</b> · ' + escapeHtml(l.district) + '\\n';
  block += '▫️ <b>' + (isJP ? '価格' : 'Price') + ':</b> ' + priceFormatted + perSqmText + '\\n';
  if (specsLine) {
    block += '▫️ <b>' + (isJP ? '仕様' : 'Specs') + ':</b> ' + escapeHtml(specsLine) + '\\n';
  }
  block += '🔗 <a href="' + cleanLink + '">' + photoText + '</a></blockquote>';
  return block;
}

// ── 6. PROJECT DIRECTORY HELPERS ──────────────────────────────

function getProjectsMenu(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '🏙️ <b>開発プロジェクト一覧</b>\\n\\nプノンペンの主要な優良コンドミニアム開発です。知りたいプロジェクトをお選びください：' :
    '🏙️ <b>Developer Projects Directory</b>\\n\\nPrime condominium developments in Phnom Penh. Select a project to view pricing and unit layouts:';

  const inline_keyboard = isJP ? [
    [{ text: 'Time Square 7 (トゥールコック) · $81k〜', callback_data: 'proj_view_ts7' }],
    [{ text: 'Time Square 8 (ロシアンマーケット) · $99k〜', callback_data: 'proj_view_ts8' }],
    [{ text: 'Time Square 9 (BKK1近接) · $50k〜', callback_data: 'proj_view_ts9' }],
    [{ text: 'Time Square 10 (トゥールコック) · $125k〜', callback_data: 'proj_view_ts10' }],
    [{ text: 'Time Square 11 (タイムキャッスルXI) · $39k〜', callback_data: 'proj_view_ts11' }],
    [
      { text: 'Mekong View 2', callback_data: 'proj_view_mvt2' },
      { text: 'Mekong View 6', callback_data: 'proj_view_mvt6' }
    ],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: 'Time Square 7 (Toul Kork) · From $81k', callback_data: 'proj_view_ts7' }],
    [{ text: 'Time Square 8 (Toul Tompoung) · From $99k', callback_data: 'proj_view_ts8' }],
    [{ text: 'Time Square 9 (Near BKK1) · From $50k', callback_data: 'proj_view_ts9' }],
    [{ text: 'Time Square 10 (Toul Kork) · From $125k', callback_data: 'proj_view_ts10' }],
    [{ text: 'Time Square 11 (Time Castle XI) · From $39k', callback_data: 'proj_view_ts11' }],
    [
      { text: 'Mekong View 2', callback_data: 'proj_view_mvt2' },
      { text: 'Mekong View 6', callback_data: 'proj_view_mvt6' }
    ],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];

  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getProjectUnitsMenu(slug, lang) {
  const isJP = lang === 'JP';
  const projMap = {
    ts7: { name: 'Time Square 7', dist: 'Toul Kork', min: '$81,315' },
    ts8: { name: 'Time Square 8', dist: 'Toul Tompoung', min: '$99,000' },
    ts9: { name: 'Time Square 9', dist: 'Boeung Trabek', min: '$50,058' },
    ts10: { name: 'Time Square 10', dist: 'Toul Kork', min: '$125,341' },
    ts11: { name: 'Time Square 11 (Time Castle XI)', dist: 'Toul Kork', min: '$39,443' },
    mvt2: { name: 'Mekong View 2', dist: 'Chroy Changvar', min: '$86,962' },
    mvt6: { name: 'Mekong View 6', dist: 'Chroy Changvar', min: '$65,436' }
  };

  const p = projMap[slug] || projMap.ts8;
  const text = isJP ?
    '🏙️ <b>' + p.name + '</b>\\n▫️ <b>エリア：</b> ' + p.dist + '\\n▫️ <b>参考価格：</b> ' + p.min + '〜\\n\\nご希望の代表間取り、または内覧・ご相談をお選びください：' :
    '🏙️ <b>' + p.name + '</b>\\n▫️ <b>District:</b> ' + p.dist + '\\n▫️ <b>Entry Price:</b> ' + p.min + '\\n\\nSelect an action below:';

  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickに問い合わせ ↗' : 'Inquire on Telegram ↗';

  const inline_keyboard = [
    [{ text: isJP ? '📅 この物件の内覧を予約する' : '📅 Book a Tour for this Project', callback_data: 'tour_fmt_inperson_' + slug.toUpperCase() }],
    [{ text: contactText, url: contactUrl }],
    [{ text: isJP ? '⬅ プロジェクト一覧に戻る' : '⬅ Back to Projects', callback_data: 'proj_dir_menu' }],
    [{ text: isJP ? 'メインメニュー' : 'Main Menu', callback_data: 'menu_main' }]
  ];

  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 7. TOUR HELPERS ───────────────────────────────────────────

function getTourStep1(lang, unitRef) {
  const isJP = lang === 'JP';
  const unit = unitRef || 'PORTFOLIO';
  const text = isJP ?
    '📅 <b>内覧予約</b>\\n<i>ステップ1/3 · 形式</i>\\n\\nご希望の内覧形式をお選びください：' :
    '📅 <b>Book a Tour</b>\\n<i>Step 1 of 3 · Format</i>\\n\\nHow would you prefer to view?';

  const inline_keyboard = isJP ? [
    [{ text: '🏢 プノンペン現地対面内覧', callback_data: 'tour_fmt_inperson_' + unit }],
    [{ text: '📱 オンラインビデオ内覧', callback_data: 'tour_fmt_video_' + unit }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: '🏢 In Person (Phnom Penh)', callback_data: 'tour_fmt_inperson_' + unit }],
    [{ text: '📱 Live Video Call', callback_data: 'tour_fmt_video_' + unit }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getTourStep2(lang, fmt, unitRef) {
  const isJP = lang === 'JP';
  const unit = unitRef || 'PORTFOLIO';
  const text = isJP ?
    '📅 <b>日程を選択</b>\\n<i>ステップ2/3</i>\\n\\nご希望の日程をお選びください：' :
    '📅 <b>Pick a day</b>\\n<i>Step 2 of 3</i>\\n\\nWhich day works best for your schedule?';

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
  const text = isJP ?
    '📅 <b>時間を選択</b>\\n<i>ステップ3/3 · プノンペン時間</i>\\n\\nご希望の時間帯をお選びください：' :
    '📅 <b>Pick a time</b>\\n<i>Step 3 of 3 · Phnom Penh time</i>\\n\\nSelect a time window:';

  const inline_keyboard = [
    [
      { text: '09:00', callback_data: 'tour_time_0900_' + day + '_' + fmt + '_' + unit },
      { text: '11:00', callback_data: 'tour_time_1100_' + day + '_' + fmt + '_' + unit }
    ],
    [
      { text: '14:00', callback_data: 'tour_time_1400_' + day + '_' + fmt + '_' + unit },
      { text: '16:00', callback_data: 'tour_time_1600_' + day + '_' + fmt + '_' + unit }
    ],
    [{ text: isJP ? '⬅ 戻る' : '⬅ Back', callback_data: 'tour_back_day_' + fmt + '_' + unit }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 8. ASK NICK HELPERS ───────────────────────────────────────

function getAskNickStep1(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '👤 <b>Nickに相談</b>\\n<i>ステップ1/3</i>\\n\\nご利用の目的をお選びください。' :
    '👤 <b>Ask Nick</b>\\n<i>Step 1 of 3</i>\\n\\nWhat is this for?';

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
  const text = isJP ?
    '👤 <b>Nickに相談</b>\\n<i>ステップ2/3</i>\\n\\nご検討の時期をお選びください。' :
    '👤 <b>Ask Nick</b>\\n<i>Step 2 of 3</i>\\n\\nWhat is your timeline?';

  const inline_keyboard = isJP ? [
    [{ text: '今すぐ', callback_data: 'ask_time_' + goal + '_now' }],
    [{ text: '3〜6ヶ月以内', callback_data: 'ask_time_' + goal + '_months3to6' }],
    [{ text: '情報収集・未定', callback_data: 'ask_time_' + goal + '_later' }],
    [{ text: '⬅ 戻る', callback_data: 'ask_back_goal' }]
  ] : [
    [{ text: 'Now', callback_data: 'ask_time_' + goal + '_now' }],
    [{ text: 'In 3 to 6 months', callback_data: 'ask_time_' + goal + '_months3to6' }],
    [{ text: 'Later / Exploring', callback_data: 'ask_time_' + goal + '_later' }],
    [{ text: '⬅ Back', callback_data: 'ask_back_goal' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getAskNickStep3(lang, goal, time) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '👤 <b>Nickに相談</b>\\n<i>ステップ3/3</i>\\n\\nどちらの方法でご案内しますか？' :
    '👤 <b>Ask Nick</b>\\n<i>Step 3 of 3</i>\\n\\nHow would you like Nick to reply?';

  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickに今すぐ連絡 ↗' : 'Message Nick on Telegram ↗';

  const inline_keyboard = isJP ? [
    [{ text: contactText, url: contactUrl }],
    [{ text: 'Nickからメッセージをもらう', callback_data: 'ask_reply_first_' + goal + '_' + time }],
    [{ text: '⬅ 戻る', callback_data: 'ask_back_time_' + goal }]
  ] : [
    [{ text: contactText, url: contactUrl }],
    [{ text: 'Nick messages me first', callback_data: 'ask_reply_first_' + goal + '_' + time }],
    [{ text: '⬅ Back', callback_data: 'ask_back_time_' + goal }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 9. OWNER INTAKE HELPERS ───────────────────────────────────

function getOwnerIntakeStep1(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '🤝 <b>オーナー様専用窓口</b>\\n<i>ステップ1/3</i>\\n\\n所有物件のご計画をお選びください：' :
    '🤝 <b>List Your Property</b>\\n<i>Step 1 of 3</i>\\n\\nWhat is your goal for this property?';

  const inline_keyboard = isJP ? [
    [{ text: '💰 物件を売却したい (売買)', callback_data: 'owner_goal_sell' }],
    [{ text: '🔑 賃貸で貸し出したい (賃貸)', callback_data: 'owner_goal_rent' }],
    [{ text: 'メインメニュー', callback_data: 'menu_main' }]
  ] : [
    [{ text: '💰 Sell My Condo', callback_data: 'owner_goal_sell' }],
    [{ text: '🔑 Rent My Condo', callback_data: 'owner_goal_rent' }],
    [{ text: 'Main Menu', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getOwnerIntakeStep2(lang, goal) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '🤝 <b>オーナー様専用窓口</b>\\n<i>ステップ2/3</i>\\n\\n所有されている建物をお選びください：' :
    '🤝 <b>List Your Property</b>\\n<i>Step 2 of 3</i>\\n\\nWhich development is your unit in?';

  const inline_keyboard = isJP ? [
    [{ text: 'Time Square シリーズ', callback_data: 'owner_proj_' + goal + '_ts' }],
    [{ text: 'Mekong View シリーズ', callback_data: 'owner_proj_' + goal + '_mvt' }],
    [{ text: 'BKK1 / 桑園エリアの物件', callback_data: 'owner_proj_' + goal + '_bkk' }],
    [{ text: 'その他エリアの物件', callback_data: 'owner_proj_' + goal + '_other' }],
    [{ text: '⬅ 戻る', callback_data: 'owner_start_wizard' }]
  ] : [
    [{ text: 'Time Square Series', callback_data: 'owner_proj_' + goal + '_ts' }],
    [{ text: 'Mekong View Series', callback_data: 'owner_proj_' + goal + '_mvt' }],
    [{ text: 'BKK1 / Chamkarmon', callback_data: 'owner_proj_' + goal + '_bkk' }],
    [{ text: 'Other District', callback_data: 'owner_proj_' + goal + '_other' }],
    [{ text: '⬅ Back', callback_data: 'owner_start_wizard' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getOwnerIntakeStep3(lang, goal, proj) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '🤝 <b>オーナー様専用窓口</b>\\n<i>ステップ3/3</i>\\n\\nお部屋の間取りをお選びください：' :
    '🤝 <b>List Your Property</b>\\n<i>Step 3 of 3</i>\\n\\nWhat is the layout of your unit?';

  const inline_keyboard = isJP ? [
    [{ text: 'スタジオ / 1ベッドルーム', callback_data: 'owner_bed_' + goal + '_' + proj + '_studio' }],
    [{ text: '2ベッドルーム', callback_data: 'owner_bed_' + goal + '_' + proj + '_bed2' }],
    [{ text: '3ベッドルーム以上 / ペントハウス', callback_data: 'owner_bed_' + goal + '_' + proj + '_bed3plus' }],
    [{ text: '⬅ 戻る', callback_data: 'owner_back_proj_' + goal }]
  ] : [
    [{ text: 'Studio / 1-BR', callback_data: 'owner_bed_' + goal + '_' + proj + '_studio' }],
    [{ text: '2-BR', callback_data: 'owner_bed_' + goal + '_' + proj + '_bed2' }],
    [{ text: '3+ BR / Penthouse', callback_data: 'owner_bed_' + goal + '_' + proj + '_bed3plus' }],
    [{ text: '⬅ Back', callback_data: 'owner_back_proj_' + goal }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 10. FAQ HELPERS ───────────────────────────────────────────

function getFaqMenu(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '<b>よくある質問</b>\\n\\n知りたい項目をお選びください。' :
    '<b>Common questions</b>\\n\\nPick a topic:';

  const inline_keyboard = isJP ? [
    [{ text: '外国人の所有', callback_data: 'faq_1' }],
    [{ text: '購入にかかる費用', callback_data: 'faq_2' }],
    [{ text: '賃貸収入の税金', callback_data: 'faq_3' }],
    [{ text: '購入の流れ', callback_data: 'faq_4' }],
    [{ text: '海外から購入', callback_data: 'faq_5' }],
    [{ text: '戻る', callback_data: 'menu_main' }]
  ] : [
    [{ text: 'Foreign ownership', callback_data: 'faq_1' }],
    [{ text: 'Extra costs', callback_data: 'faq_2' }],
    [{ text: 'Rental tax and fees', callback_data: 'faq_3' }],
    [{ text: 'How buying works', callback_data: 'faq_4' }],
    [{ text: 'Buying from abroad', callback_data: 'faq_5' }],
    [{ text: 'Back', callback_data: 'menu_main' }]
  ];
  return { text: text, reply_markup: { inline_keyboard: inline_keyboard } };
}

function getFaqTopicCard(topicId, lang) {
  const isJP = lang === 'JP';
  const topics = {
    faq_1: {
      text: isJP
        ? '<b>外国人も所有できます</b>\\n\\n▫️ <b>階数：</b>地上階より上の部屋\\n▫️ <b>外国人枠：</b>1棟の70%まで\\n▫️ <b>権利証：</b>ストラタタイトルが必要\\n\\n<blockquote>土地は、外国人の名義では所有できません。</blockquote>\\n詳しくはLINEでご相談ください。'
        : '<b>Foreigners can own property</b>\\n\\n▫️ <b>Floor:</b> a unit above the ground floor\\n▫️ <b>Foreign quota:</b> up to 70% of a building\\n▫️ <b>Title:</b> a strata title is required\\n\\n<blockquote>Foreigners cannot own land in their own name.</blockquote>\\nAsk Nick on Telegram for the details.'
    },
    faq_2: {
      text: isJP
        ? '<b>物件価格以外の費用</b>\\n\\n<b>購入時</b>\\n▫️ <b>移転税：</b>4%\\n▫️ <b>名義変更・登記手数料：</b>約$1,000〜\\n\\n<b>保有中（毎月・毎年）</b>\\n▫️ <b>管理費：</b>約$1〜$2 / ㎡\\n▫️ <b>固定資産税：</b>年0.1%（一定評価額以上）'
        : '<b>Costs on top of the price</b>\\n\\n<b>At purchase</b>\\n▫️ <b>Transfer tax:</b> 4%\\n▫️ <b>Title registration:</b> around $1,000+\\n\\n<b>Ongoing</b>\\n▫️ <b>Management fee:</b> about $1 to $2 / sqm\\n▫️ <b>Property tax:</b> 0.1% yearly'
    },
    faq_3: {
      text: isJP
        ? '<b>賃貸収入にかかる税金</b>\\n\\n▫️ <b>非居住者源泉徴収税：</b>14%（賃料収入に対して）\\n▫️ <b>管理委託手数料：</b>賃料の約8〜10%\\n\\n<blockquote>手取り利回り（ネット）で比較することをお勧めします。</blockquote>'
        : '<b>Taxes on rental income</b>\\n\\n▫️ <b>Non-resident withholding tax:</b> 14%\\n▫️ <b>Management commission:</b> about 8% to 10%\\n\\n<blockquote>Always compare properties on net yield.</blockquote>'
    },
    faq_4: {
      text: isJP
        ? '<b>購入の流れ（完成物件）</b>\\n\\n① <b>物件選定：</b>条件に合うお部屋を確認\\n② <b>手付金支払い：</b>予約金（約$1,000〜$2,000）で部屋を確保\\n③ <b>売買契約締結：</b>原本書類に署名\\n④ <b>残金決済・引渡し：</b>名義変更を行い完了'
        : '<b>How buying works</b>\\n\\n① <b>Selection:</b> choose your verified unit\\n② <b>Deposit:</b> reservation deposit ($1,000 to $2,000)\\n③ <b>Contract:</b> sign the original agreements\\n④ <b>Settlement & Handover:</b> transfer title and receive keys'
    },
    faq_5: {
      text: isJP
        ? '<b>海外からでも購入できます</b>\\n\\n① <b>オンライン：</b>物件選び、ご相談、送金まで\\n② <b>契約書：</b>原本に手書きで署名（電子署名は不可）\\n③ <b>国際宅配便：</b>DHLなどで原本を送り、デベロッパーや売主も署名します\\n\\n<blockquote>委任状による購入も可能ですが、手続きが複雑になります。</blockquote>'
        : '<b>You can buy from abroad</b>\\n\\n① <b>Online:</b> choosing the unit, questions and transfers\\n② <b>Contract:</b> signed by hand on the originals (no e-signature)\\n③ <b>Courier:</b> originals go by DHL, and developer or seller signs\\n\\n<blockquote>A power of attorney is possible, but more involved.</blockquote>'
    }
  };

  const item = topics[topicId] || topics.faq_1;
  const contactUrl = isJP ? 'https://line.me/ti/p/@615ueovq' : 'https://t.me/Nick_REAKH';
  const contactText = isJP ? 'LINEでNickに相談 ↗' : 'Message Nick on Telegram ↗';

  const inline_keyboard = [
    [{ text: contactText, url: contactUrl }],
    [{ text: isJP ? 'よくある質問' : 'Common questions', callback_data: 'faq_menu' }],
    [{ text: isJP ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }]
  ];

  return { text: item.text, reply_markup: { inline_keyboard: inline_keyboard } };
}

// ── 11. GUIDE DISPATCH HELPERS ────────────────────────────────

function sendGuidePdf(chatId, lang, token) {
  const isJP = lang === 'JP';
  const cacheKey = isJP ? 'jp' : 'en';
  const fileId = GUIDE_FILE_IDS[cacheKey];

  const caption = isJP
    ? '📖 <b>購入手順・諸費用ガイド（PDF）</b>\\n\\nカンボジア不動産を購入する前に知っておくべき5つの要点（所有権・税金・購入手順など）をまとめた公式ガイドです。'
    : '📖 <b>Buyer Guide (PDF)</b>\\n\\n5 things you need to know before buying in Cambodia (ownership, extra costs, rental tax, buying process, and buying from abroad).';

  const contactBtn = isJP
    ? { text: 'LINEでNickに相談 ↗', url: 'https://line.me/ti/p/@615ueovq' }
    : { text: 'Message Nick on Telegram ↗', url: 'https://t.me/Nick_REAKH' };

  const replyMarkup = {
    inline_keyboard: [
      [contactBtn],
      [{ text: isJP ? 'メインメニュー' : 'Main menu', callback_data: 'menu_main' }]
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

// ── 12. INVENTORY & SEARCH LOGIC ──────────────────────────────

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

// ── 13. USER STATE & SECRETS ──────────────────────────────────

function getBotToken() {
  return PropertiesService.getScriptProperties().getProperty('TELEGRAM_BOT_TOKEN');
}

function getUserLang(chatId) {
  const cache = CacheService.getScriptCache();
  return cache.get('lang_' + chatId) || 'EN';
}

function setUserLang(chatId, lang) {
  const cache = CacheService.getScriptCache();
  cache.put('lang_' + chatId, lang, 21600); // 6 hours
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

// ── 14. TELEGRAM API CLIENT ───────────────────────────────────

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
  return sendTelegram('editMessageText', token, {
    chat_id: chatId,
    message_id: messageId,
    text: text,
    parse_mode: 'HTML',
    disable_web_page_preview: true,
    reply_markup: replyMarkup
  });
}

// ── 15. ONE-TAP SETUP / WEBHOOK MANAGEMENT ────────────────────

function setWebhookUrl() {
  const token = getBotToken();
  const webAppUrl = ScriptApp.getService().getUrl();
  if (!token || !webAppUrl) {
    Logger.log('Missing TELEGRAM_BOT_TOKEN or Web App deployment.');
    return;
  }
  const res = sendTelegram('setWebhook', token, { url: webAppUrl });
  Logger.log('setWebhook Result: ' + JSON.stringify(res));
}

function deleteWebhookUrl() {
  const token = getBotToken();
  const res = sendTelegram('deleteWebhook', token, {});
  Logger.log('deleteWebhook Result: ' + JSON.stringify(res));
}

// ── 16. EMBEDDED VERIFIED INVENTORY ───────────────────────────

const INVENTORY_DATA = ${JSON.stringify(inventory, null, 2)};
`;

fs.writeFileSync(OUTPUT_PATH, code, 'utf8');
console.log('✅ Compiled NickReakhBot_Cloud.gs successfully! Size: ' + (code.length / 1024).toFixed(1) + ' KB');
