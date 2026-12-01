// ═══════════════════════════════════════════════════════════════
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
      '✅ <b>内覧のご希望を受け付けました</b>\n\n' +
      '▫️ <b>形式：</b> ' + fmtLabel + '\n' +
      '▫️ <b>希望枠：</b> ' + dayLabel + ' ' + timeLabel + '（プノンペン時間）\n' +
      '▫️ <b>対象：</b> ' + unit + '\n' +
      '▫️ <b>担当：</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nickが日程を確認し、1営業日以内にご連絡いたします。</blockquote>\n' +
      'お急ぎの場合は、以下のボタンより直接ご連絡いただけます：' :
      '✅ <b>Tour requested</b>\n\n' +
      '▫️ <b>Format:</b> ' + fmtLabel + '\n' +
      '▫️ <b>Requested slot:</b> ' + dayLabel + ' at ' + timeLabel + ' (Phnom Penh time)\n' +
      '▫️ <b>Property:</b> ' + unit + '\n' +
      '▫️ <b>Advisor:</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nick confirms the exact time and replies within 1 business day.</blockquote>\n' +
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
        text: '🚨 <b>NEW TOUR REQUEST · REALESTATE.COM.KH</b>\n\n' +
          '▫️ <b>Client:</b> ' + userName + '\n' +
          '▫️ <b>Slot:</b> ' + dayLabel + ' at ' + timeLabel + '\n' +
          '▫️ <b>Format:</b> ' + fmtLabel + '\n' +
          '▫️ <b>Property:</b> ' + unit + '\n' +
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
      '✅ <b>ご相談内容を承りました</b>\n\n' +
      '▫️ <b>目的：</b> ' + (goalMap[goal] || goal) + '\n' +
      '▫️ <b>検討時期：</b> ' + (timeMap[time] || time) + '\n' +
      '▫️ <b>担当：</b> Nick (@Nick_REAKH)\n\n' +
      '<blockquote>Nick本人が内容を確認し、1営業日以内にご連絡いたします。</blockquote>' :
      '✅ <b>Thank you</b>\n\n' +
      '▫️ <b>Goal:</b> ' + (goalMap[goal] || goal) + '\n' +
      '▫️ <b>Timeline:</b> ' + (timeMap[time] || time) + '\n' +
      '▫️ <b>Advisor:</b> Nick (@Nick_REAKH)\n\n' +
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
        text: '🚨 <b>NEW ASK NICK CONSULTATION REQUEST</b>\n\n' +
          '▫️ <b>Client:</b> ' + userName + '\n' +
          '▫️ <b>Goal:</b> ' + (goalMap[goal] || goal) + '\n' +
          '▫️ <b>Timeline:</b> ' + (timeMap[time] || time) + '\n' +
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
      '🤝 <b>物件掲載のご相談を承りました</b>\n\n' +
      '▫️ <b>ご希望：</b> ' + (goalNames[goal] || goal) + '\n' +
      '▫️ <b>建物：</b> ' + (projNames[proj] || proj) + '\n' +
      '▫️ <b>間取り：</b> ' + (bedNames[bed] || bed) + '\n\n' +
      '<blockquote>お部屋の写真や賃料の査定は、以下のボタンよりNickへ直接お送りください。</blockquote>' :
      '🤝 <b>Owner intake submitted</b>\n\n' +
      '▫️ <b>Goal:</b> ' + (goalNames[goal] || goal) + '\n' +
      '▫️ <b>Project:</b> ' + (projNames[proj] || proj) + '\n' +
      '▫️ <b>Layout:</b> ' + (bedNames[bed] || bed) + '\n\n' +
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
        text: '🚨 <b>NEW OWNER LISTING INTAKE</b>\n\n' +
          '▫️ <b>Owner:</b> ' + userName + '\n' +
          '▫️ <b>Goal:</b> ' + (goalNames[goal] || goal) + '\n' +
          '▫️ <b>Project:</b> ' + (projNames[proj] || proj) + '\n' +
          '▫️ <b>Layout:</b> ' + (bedNames[bed] || bed) + '\n' +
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
    '🏢 <b>カンボジア不動産コンシェルジュ</b>\n' +
    'リアルエステート・ドットコム・ケーエイチ\n\n' +
    'ようこそ、<b>' + escapeHtml(name) + '</b>様。\n' +
    'プノンペンの優良物件、開発プロジェクト、ご購入ガイドをご案内します。\n\n' +
    '知りたい項目をお選びください：' :
    '🏢 <b>Realestate.com.kh Concierge</b>\n' +
    'Phnom Penh Property Advisory\n\n' +
    'Welcome, <b>' + escapeHtml(name) + '</b>.\n' +
    'Explore verified condos, developer portfolios, and market pricing in Phnom Penh.\n\n' +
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
  const text = '🌐 <b>Select Language / 言語を選択</b>\n\nPlease select your preferred language:';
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
    '<b>Target district</b>\n<i>Step 3 of 3</i>\n\nWhere in Phnom Penh?';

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

// ── 6. PROJECT DIRECTORY HELPERS ──────────────────────────────

function getProjectsMenu(lang) {
  const isJP = lang === 'JP';
  const text = isJP ?
    '🏙️ <b>開発プロジェクト一覧</b>\n\nプノンペンの主要な優良コンドミニアム開発です。知りたいプロジェクトをお選びください：' :
    '🏙️ <b>Developer Projects Directory</b>\n\nPrime condominium developments in Phnom Penh. Select a project to view pricing and unit layouts:';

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
    '🏙️ <b>' + p.name + '</b>\n▫️ <b>エリア：</b> ' + p.dist + '\n▫️ <b>参考価格：</b> ' + p.min + '〜\n\nご希望の代表間取り、または内覧・ご相談をお選びください：' :
    '🏙️ <b>' + p.name + '</b>\n▫️ <b>District:</b> ' + p.dist + '\n▫️ <b>Entry Price:</b> ' + p.min + '\n\nSelect an action below:';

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
    '📅 <b>内覧予約</b>\n<i>ステップ1/3 · 形式</i>\n\nご希望の内覧形式をお選びください：' :
    '📅 <b>Book a Tour</b>\n<i>Step 1 of 3 · Format</i>\n\nHow would you prefer to view?';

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
  const text = isJP ?
    '📅 <b>時間を選択</b>\n<i>ステップ3/3 · プノンペン時間</i>\n\nご希望の時間帯をお選びください：' :
    '📅 <b>Pick a time</b>\n<i>Step 3 of 3 · Phnom Penh time</i>\n\nSelect a time window:';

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
  const text = isJP ?
    '👤 <b>Nickに相談</b>\n<i>ステップ2/3</i>\n\nご検討の時期をお選びください。' :
    '👤 <b>Ask Nick</b>\n<i>Step 2 of 3</i>\n\nWhat is your timeline?';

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
    '👤 <b>Nickに相談</b>\n<i>ステップ3/3</i>\n\nどちらの方法でご案内しますか？' :
    '👤 <b>Ask Nick</b>\n<i>Step 3 of 3</i>\n\nHow would you like Nick to reply?';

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
    '🤝 <b>オーナー様専用窓口</b>\n<i>ステップ1/3</i>\n\n所有物件のご計画をお選びください：' :
    '🤝 <b>List Your Property</b>\n<i>Step 1 of 3</i>\n\nWhat is your goal for this property?';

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
    '🤝 <b>オーナー様専用窓口</b>\n<i>ステップ2/3</i>\n\n所有されている建物をお選びください：' :
    '🤝 <b>List Your Property</b>\n<i>Step 2 of 3</i>\n\nWhich development is your unit in?';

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
    '🤝 <b>オーナー様専用窓口</b>\n<i>ステップ3/3</i>\n\nお部屋の間取りをお選びください：' :
    '🤝 <b>List Your Property</b>\n<i>Step 3 of 3</i>\n\nWhat is the layout of your unit?';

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
    '<b>よくある質問</b>\n\n知りたい項目をお選びください。' :
    '<b>Common questions</b>\n\nPick a topic:';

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
        ? '<b>外国人も所有できます</b>\n\n▫️ <b>階数：</b>地上階より上の部屋\n▫️ <b>外国人枠：</b>1棟の70%まで\n▫️ <b>権利証：</b>ストラタタイトルが必要\n\n<blockquote>土地は、外国人の名義では所有できません。</blockquote>\n詳しくはLINEでご相談ください。'
        : '<b>Foreigners can own property</b>\n\n▫️ <b>Floor:</b> a unit above the ground floor\n▫️ <b>Foreign quota:</b> up to 70% of a building\n▫️ <b>Title:</b> a strata title is required\n\n<blockquote>Foreigners cannot own land in their own name.</blockquote>\nAsk Nick on Telegram for the details.'
    },
    faq_2: {
      text: isJP
        ? '<b>物件価格以外の費用</b>\n\n<b>購入時</b>\n▫️ <b>移転税：</b>4%\n▫️ <b>名義変更・登記手数料：</b>約$1,000〜\n\n<b>保有中（毎月・毎年）</b>\n▫️ <b>管理費：</b>約$1〜$2 / ㎡\n▫️ <b>固定資産税：</b>年0.1%（一定評価額以上）'
        : '<b>Costs on top of the price</b>\n\n<b>At purchase</b>\n▫️ <b>Transfer tax:</b> 4%\n▫️ <b>Title registration:</b> around $1,000+\n\n<b>Ongoing</b>\n▫️ <b>Management fee:</b> about $1 to $2 / sqm\n▫️ <b>Property tax:</b> 0.1% yearly'
    },
    faq_3: {
      text: isJP
        ? '<b>賃貸収入にかかる税金</b>\n\n▫️ <b>非居住者源泉徴収税：</b>14%（賃料収入に対して）\n▫️ <b>管理委託手数料：</b>賃料の約8〜10%\n\n<blockquote>手取り利回り（ネット）で比較することをお勧めします。</blockquote>'
        : '<b>Taxes on rental income</b>\n\n▫️ <b>Non-resident withholding tax:</b> 14%\n▫️ <b>Management commission:</b> about 8% to 10%\n\n<blockquote>Always compare properties on net yield.</blockquote>'
    },
    faq_4: {
      text: isJP
        ? '<b>購入の流れ（完成物件）</b>\n\n① <b>物件選定：</b>条件に合うお部屋を確認\n② <b>手付金支払い：</b>予約金（約$1,000〜$2,000）で部屋を確保\n③ <b>売買契約締結：</b>原本書類に署名\n④ <b>残金決済・引渡し：</b>名義変更を行い完了'
        : '<b>How buying works</b>\n\n① <b>Selection:</b> choose your verified unit\n② <b>Deposit:</b> reservation deposit ($1,000 to $2,000)\n③ <b>Contract:</b> sign the original agreements\n④ <b>Settlement & Handover:</b> transfer title and receive keys'
    },
    faq_5: {
      text: isJP
        ? '<b>海外からでも購入できます</b>\n\n① <b>オンライン：</b>物件選び、ご相談、送金まで\n② <b>契約書：</b>原本に手書きで署名（電子署名は不可）\n③ <b>国際宅配便：</b>DHLなどで原本を送り、デベロッパーや売主も署名します\n\n<blockquote>委任状による購入も可能ですが、手続きが複雑になります。</blockquote>'
        : '<b>You can buy from abroad</b>\n\n① <b>Online:</b> choosing the unit, questions and transfers\n② <b>Contract:</b> signed by hand on the originals (no e-signature)\n③ <b>Courier:</b> originals go by DHL, and developer or seller signs\n\n<blockquote>A power of attorney is possible, but more involved.</blockquote>'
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
    ? '📖 <b>購入手順・諸費用ガイド（PDF）</b>\n\nカンボジア不動産を購入する前に知っておくべき5つの要点（所有権・税金・購入手順など）をまとめた公式ガイドです。'
    : '📖 <b>Buyer Guide (PDF)</b>\n\n5 things you need to know before buying in Cambodia (ownership, extra costs, rental tax, buying process, and buying from abroad).';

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
