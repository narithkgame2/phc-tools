// ── PAYMENT REMINDERS (Nick, 9 Dec 2026) ─────────────────────────
// Nick's July design (@PHC_ClientCare_Bot), now for NICK clients and fed by the VIP desk Pipeline.
// 1. The VIP desk posts its deals here (hubAction pay_sync / pay_remove, key PAY_SYNC_KEY).
// 2. One row per deal in the Payments tab of the Master Sheet. Nick only types Language and Group ID.
// 3. From 9:00 Phnom Penh time, once a day: a payment due in 5 days, due today, or overdue
//    (then once a week) sends Nick a review message. Nothing reaches a client until Nick taps.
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
function payBuildMessage_(info, row, lang, daysUntil) {
  var ja = payIsJa_(lang);
  var projName = info.projName || '';
  var client = info.client || (ja ? 'お客様' : 'Valued Client');
  var unitDesc = [info.uid, info.beds, info.size].filter(Boolean).join(' | ');
  var date = payFmtDate(row.date);
  var amount = payUsd(row.amount);
  var kind = row.kind.indexOf('installment-') === 0 ? 'installment' : (row.kind === 'payoff' ? 'spa' : row.kind);
  if (ja) {
    var sigJa = '\n\n**お問い合わせ**\nNICK | カンボジア不動産投資\n公式LINE: https://line.me/ti/p/@615ueovq';
    var statusJa = daysUntil < 0 ? 'お支払い期限を' + Math.abs(daysUntil) + '日過ぎています' : (daysUntil === 0 ? '本日がお支払い期日です' : 'お支払い期限まであと' + daysUntil + '日');
    var t = {
      booking: '**' + projName + ' | ご予約金のご案内**\n\n' + client + ' 様\n\nご予約金のお支払いについてご案内いたします。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + unitDesc + '\n▫️ お支払い額: ' + amount + '\n▫️ お支払い期日: ' + date + '\n▫️ ステータス: ' + statusJa + sigJa,
      spa: '**' + projName + ' | SPAお支払いのご案内**\n\n' + client + ' 様\n\nSPA（売買契約書）お支払いの時期が近づいております。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + info.uid + '\n▫️ お支払い予定額: ' + amount + '\n▫️ お支払い期日: ' + date + '\n▫️ ステータス: ' + statusJa + '\n\n🔎 お手続きや送金方法についてご不明点がございましたら、公式LINEよりお気軽にご連絡ください。' + sigJa,
      installment: '**' + projName + ' | 分割お支払いのご案内**\n\n' + client + ' 様\n\n分割お支払いスケジュールの状況をお知らせいたします。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + info.uid + '\n▫️ お支払い額: ' + amount + '\n▫️ お支払い期日: ' + date + '\n▫️ ステータス: ' + statusJa + '\n\n🔎 お手続き完了後、送金控えを公式LINEにてお送りください。' + sigJa,
      handover: '**' + projName + ' | お引き渡しのご案内**\n\n' + client + ' 様\n\nご購入物件のお引き渡し時期が近づいております。\n\n▫️ 物件名: ' + projName + '\n▫️ 号室: ' + unitDesc + '\n▫️ 残代金: ' + amount + '\n▫️ 予定時期: ' + date + '\n\n🔎 鍵のお引き渡しおよび現地確認の日程調整のため、残代金のご準備をお願いいたします。' + sigJa
    };
    return t[kind] || t.installment;
  }
  var upper = projName.toUpperCase();
  var sigEn = '\n\n**CONTACT**\nNICK | Cambodia Property Investment\nTelegram: https://t.me/Nick_REAKH';
  var status = daysUntil < 0 ? 'Overdue by ' + Math.abs(daysUntil) + ' days' : (daysUntil === 0 ? 'Due today' : 'Due in ' + daysUntil + ' days');
  var e = {
    booking: '**' + upper + ' | BOOKING FEE REMINDER**\n\nDear ' + client + ',\n\nThis is a reminder regarding your booking fee.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + unitDesc + '\n▫️ Amount Due: ' + amount + '\n▫️ Due Date: ' + date + '\n▫️ Status: ' + status + sigEn,
    spa: '**' + upper + ' | SPA PAYMENT REMINDER**\n\nDear ' + client + ',\n\nThis is a reminder regarding your upcoming SPA payment.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + info.uid + '\n▫️ SPA Amount Due: ' + amount + '\n▫️ Due Date: ' + date + '\n▫️ Status: ' + status + '\n\n🔎 Please arrange the payment at your earliest convenience and let us know if you need any assistance.' + sigEn,
    installment: '**' + upper + ' | INSTALLMENT REMINDER**\n\nDear ' + client + ',\n\nPlease find your installment schedule update below.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + info.uid + '\n▫️ Amount Due: ' + amount + '\n▫️ Due Date: ' + date + '\n▫️ Status: ' + status + '\n\n🔎 Kindly arrange payment and share your transfer confirmation once completed.' + sigEn,
    handover: '**' + upper + ' | HANDOVER NOTICE**\n\nDear ' + client + ',\n\nYour unit is approaching handover.\n\n▫️ Project: ' + projName + '\n▫️ Unit: ' + unitDesc + '\n▫️ Handover Balance: ' + amount + '\n▫️ Target Date: ' + date + '\n\n🔎 Please prepare the final payment so we can schedule your key handover and inspection.' + sigEn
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

// Which reminder is due today for this deal, if any: 5 days before, on the day, then weekly while overdue
function payDueReminder_(deal, todayIso, force) {
  var next = payNextRow_(deal.info.rows);
  if (!next || !next.date) return null;
  if (deal.last.indexOf('paid:' + next.kind) >= 0) return null;
  var days = payDaysBetween_(todayIso, next.date);
  var hit = days === 5 || days === 0 || (days < 0 && (-days) % 7 === 0);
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
