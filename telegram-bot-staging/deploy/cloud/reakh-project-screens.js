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
