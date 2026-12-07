// @Nick_Cambodia_Bot, Phase 1 (clients only). All Telegram calls go through the injected `api`, so tests run offline.
// createBot({ api, store, flow, nickId }) -> { handleUpdate(update) }
const R = require('./engines/render.js');
const L = require('./engines/listings.js');
const { createAgentArea } = require('./engines/agents.js');
const { createOps } = require('./engines/ops.js');
const { compareText } = require('./engines/compare.js');
const { leadFor } = require('./engines/crm.js');
const E = require('./engines/estimate.js');
const { createProjectEngine } = require('./engines/projects.js');

const DISCLAIMER = {
  jp: '※利回り・価格は参考値であり、将来の収益を保証するものではありません。',
  en: 'Yields and prices are for reference only and do not guarantee future income.',
  kh: 'ផលចំណេញ និងតម្លៃគឺសម្រាប់ជាឯកសារយោងប៉ុណ្ណោះ ហើយមិនធានាប្រាក់ចំណូលនាពេលអនាគតទេ។',
};
const MSG = {
  // a unit opened from a channel link: the client did not search, so no "close to your search"
  refHead: { jp: '<b>物件の詳細</b>', en: '<b>Listing details</b>', kh: '<b>ព័ត៌មានលម្អិតអំពីអចលនទ្រព្យ</b>' },
  simHead: { jp: '<b>この物件と、似た条件の物件</b>', en: '<b>This unit and similar ones</b>', kh: '<b>អចលនទ្រព្យនេះ និងអចលនទ្រព្យស្រដៀងគ្នា</b>' },
  simNone: { jp: '似た条件の物件は、今はほかにありません。メインメニューから条件を変えて探せます。', en: 'No similar units right now. Use the main menu to search with other options.', kh: 'ឥឡូវនេះមិនទាន់មានអចលនទ្រព្យស្រដៀងគ្នាទេ។ សូមប្រើម៉ឺនុយមេដើម្បីស្វែងរកតាមជម្រើសផ្សេង។' },
  // the estimate questions (Khmer gets English until Nick has checked a Khmer text)
  calcBadPrice: { jp: '価格を数字で送ってください。\n例：<code>68000</code>', en: 'Please send the price as a number.\nExample: <code>68000</code>' },
  calcBadRent: { jp: '月額家賃を数字で送ってください。\n例：<code>650</code>', en: 'Please send the monthly rent as a number.\nExample: <code>650</code>' },
  calcBadSize: { jp: '広さ（㎡）を数字で送ってください。分からない場合は「分からない」をタップしてください。\n例：<code>35</code>', en: 'Please send the size in sqm as a number, or tap I do not know.\nExample: <code>35</code>' },
  ckGot: { jp: '受け取りました。Nickが内容を確認し、1営業日以内にご返信いたします。', en: 'Received. Nick will check it and reply within 1 business day.' },
  ckAskPrice: { jp: '試算のため、物件の価格を教えてください。\n例：<code>68000</code>', en: 'To work out the yield, what is the price of the unit?\nExample: <code>68000</code>' },
  calcCheck: {
    jp: '※数字をもう一度ご確認ください。',
    en: 'Please double check your numbers.',
    kh: 'សូមពិនិត្យលេខរបស់អ្នកម្តងទៀត។',
  },
  nick: {
    jp: 'ご相談は公式LINEで承ります。Nick本人が1営業日以内にお答えします。',
    en: 'Nick answers on Telegram. He replies within 1 business day.',
    kh: 'Nick ឆ្លើយតបតាម Telegram។ គាត់ឆ្លើយក្នុងរយៈពេល 24 ម៉ោង។',
  },
  guideAsk: {
    jp: '\n▫️ <b>相場：</b>主要エリアの平米単価と家賃\n▫️ <b>実例：</b>5年間の手取り利回り（J Tower 2）\n▫️ <b>税金：</b>移転税4%と賃貸税14%の内訳\n▫️ <b>手順：</b>購入7ステップと権利証の確認点\n\n<blockquote>購入前に市場価格と比較できます。ご質問はLINEでどうぞ。Nick本人が1営業日以内にお答えします。</blockquote>',
    en: '\n▫️ <b>Prices:</b> Sqm and rent map by district\n▫️ <b>Case study:</b> Real 5 year ROI (J Tower 2)\n▫️ <b>Taxes:</b> Transfer, rental and annual fees\n▫️ <b>Checklist:</b> 7 steps and title checks\n\n<blockquote>Benchmark prices and costs before you buy. Questions? Message Nick on Telegram. He replies within 1 business day.</blockquote>',
    kh: '\n▫️ <b>តម្លៃ៖</b> តម្លៃតាមតំបន់ និងថ្លៃជួលសង្កាត់សំខាន់ៗ\n▫️ <b>ករណីសិក្សា៖</b> ផលចំណេញ 5 ឆ្នាំជាក់ស្តែង (J Tower 2)\n▫️ <b>ពន្ធ៖</b> ពន្ធផ្ទេរ 4% និងពន្ធជួល 14%\n▫️ <b>បញ្ជី៖</b> 7 ជំហានទិញ និងការផ្ទៀងផ្ទាត់ប្លង់\n\n<blockquote>ឯកសារនេះជាភាសាអង់គ្លេស។ មានសំណួរ? សូមផ្ញើសារទៅ Nick តាម Telegram។ គាត់ឆ្លើយក្នុងរយៈពេល 24 ម៉ោង។</blockquote>',
  },
  guideCap: {
    jp: '<b>購入前に知っておきたい5つのこと（2026年版）</b>\n\n▫️ <b>相場：</b>主要エリアの平米単価と家賃\n▫️ <b>実例：</b>5年間の手取り利回り（J Tower 2）\n▫️ <b>税金：</b>移転税4%と賃貸税14%の内訳\n▫️ <b>手順：</b>購入7ステップと権利証の確認点\n\n<blockquote>購入前に市場価格と比較できます。ご質問はLINEでどうぞ。Nick本人が1営業日以内にお答えします。</blockquote>',
    en: '<b>5 things to know before you buy (2026)</b>\n\n▫️ <b>Prices:</b> Sqm and rent map by district\n▫️ <b>Case study:</b> Real 5 year ROI (J Tower 2)\n▫️ <b>Taxes:</b> Transfer, rental and annual fees\n▫️ <b>Checklist:</b> 7 steps and title checks\n\n<blockquote>Benchmark prices and costs before you buy. Questions? Message Nick on Telegram. He replies within 1 business day.</blockquote>',
    kh: '<b>រឿង 5 ដែលគួរដឹងមុនពេលទិញ (2026)</b>\n\n▫️ <b>តម្លៃ៖</b> តម្លៃតាមតំបន់ និងថ្លៃជួលសង្កាត់សំខាន់ៗ\n▫️ <b>ករណីសិក្សា៖</b> ផលចំណេញ 5 ឆ្នាំជាក់ស្តែង (J Tower 2)\n▫️ <b>ពន្ធ៖</b> ពន្ធផ្ទេរ 4% និងពន្ធជួល 14%\n▫️ <b>បញ្ជី៖</b> 7 ជំហានទិញ និងការផ្ទៀងផ្ទាត់ប្លង់\n\n<blockquote>ឯកសារនេះជាភាសាអង់គ្លេស។ មានសំណួរ? សូមផ្ញើសារទៅ Nick តាម Telegram។ គាត់ឆ្លើយក្នុងរយៈពេល 24 ម៉ោង។</blockquote>',
  },
  nickBtn: { jp: 'LINEでNickに相談', en: 'Message Nick on Telegram', kh: 'និយាយជាមួយ Nick តាម Telegram' },
  listHead: { jp: '<b>ご希望に近い物件</b>', en: '<b>Close to your search</b>', kh: '<b>ជម្រើសដែលសមនឹងការស្វែងរករបស់អ្នក</b>' },
  ask: { jp: 'この物件について聞く {id}', en: 'Ask about {id}', kh: 'សួរអំពី {id}' },
  askDone: {
    jp: 'Nickに伝えました。詳細は公式LINEでご案内します。',
    en: 'I told Nick. He will share details on Telegram.',
    kh: 'ខ្ញុំបានប្រាប់ Nick ហើយ។ គាត់នឹងផ្តល់ព័ត៌មានលម្អិតតាម Telegram។',
  },
  checkingMsg: { jp: '確認中です。分かり次第お知らせします。', en: 'I am checking this for you. I will tell you as soon as I know.', kh: 'កំពុងពិនិត្យ។ ខ្ញុំនឹងប្រាប់អ្នកភ្លាមៗនៅពេលដឹង។' },
  availableMsg: {
    jp: '確認が取れました。{name}は現在ご案内可能です。詳細と内覧のご相談は公式LINEで承ります。',
    en: 'Confirmed. {name} is available now. Details and viewings are arranged on Telegram.',
    kh: 'បានបញ្ជាក់ហើយ។ {name} នៅទំនេរឥឡូវនេះ។ ព័ត៌មានលម្អិត និងការមើលជាក់ស្តែងតាម Telegram។',
  },
  goneMsg: {
    jp: 'お問い合わせありがとうございます。{name}は成約済みまたは募集終了と確認しました。近い条件の物件をお探ししますので、メインメニューから条件を変えてご覧になるか、LINEでご相談ください。',
    en: 'Thank you for asking. {name} is no longer available. Go to the main menu to look again with other options, or message Nick on Telegram.',
    kh: 'អរគុណសម្រាប់ការសួរ។ {name} លែងមានហើយ។ សូមត្រឡប់ទៅម៉ឺនុយមេដើម្បីស្វែងរកម្តងទៀត ឬផ្ញើសារទៅ Nick តាម Telegram។',
  },
  alertOn: {
    jp: '登録しました。条件に合う新着物件があれば、1日1回までまとめてお知らせします（日本時間の朝9時以降）。停止はいつでも /stop と送信してください。保存する情報は、TelegramのID、言語、検索条件のみです。',
    en: 'Done. When a new listing fits your search, I will tell you at most once a day, during the day (7:00 to 19:00 Phnom Penh time). Send /stop at any time to end alerts. I only keep your Telegram ID, language and search choices.',
    kh: 'រួចរាល់។ នៅពេលមានបញ្ជីថ្មីដែលសមនឹងការស្វែងរករបស់អ្នក ខ្ញុំនឹងប្រាប់យ៉ាងច្រើនមួយដងក្នុងមួយថ្ងៃ (បន្ទាប់ម៉ោង 9:00 ម៉ោងជប៉ុន)។ ផ្ញើ /stop ដើម្បីបញ្ឈប់។ ខ្ញុំរក្សាទុកតែ Telegram ID ភាសា និងជម្រើសស្វែងរកប៉ុណ្ណោះ។',
  },
  alertStopBtn: { jp: '通知を停止する', en: 'Stop alerts', kh: 'បិទការជូនដំណឹង' },
  alertOff: { jp: '通知を停止しました。', en: 'Alerts are off.', kh: 'បានបិទការជូនដំណឹង។' },
  alertNone: { jp: '現在、通知は登録されていません。', en: 'You have no alerts set.', kh: 'អ្នកមិនមានការជូនដំណឹងទេ។' },
  alertHead: { jp: '<b>新着物件のお知らせ</b>', en: '<b>New listing that fits your search</b>', kh: '<b>បញ្ជីថ្មីដែលសមនឹងការស្វែងរករបស់អ្នក</b>' },
  alertKeep: {
    jp: '新着物件のお知らせは、まだご希望ですか？ ご希望の場合は下のボタンを押してください。押されない場合、7日後に自動で停止します。',
    en: 'Do you still want new listing alerts? Tap the button below to keep them. If you do not, they stop by themselves in 7 days.',
    kh: 'តើអ្នកនៅតែចង់បានការជូនដំណឹងទេ? សូមចុចប៊ូតុងខាងក្រោម។ បើមិនចុច វានឹងឈប់ដោយខ្លួនឯងក្នុងរយៈពេល 7 ថ្ងៃ។',
  },
  alertKeepBtn: { jp: '引き続き受け取る', en: 'Keep my alerts', kh: 'បន្តទទួលការជូនដំណឹង' },
  closed: {
    jp: '現在、公開に向けて準備中です。もうしばらくお待ちください。',
    en: 'We are getting ready to open. Please check back soon.',
    kh: 'កំពុងរៀបចំដើម្បីបើក។ សូមត្រឡប់មកវិញក្រោយ។',
  },
  photoBtn: { jp: '写真を見る {id}', en: 'Photos {id}', kh: 'រូបថត {id}' },
  cmpBtn: { jp: '{n}件を比較する', en: 'Compare these {n}', kh: 'ប្រៀបធៀប {n}' },
  dropHead: { jp: '<b>値下げのお知らせ</b>', en: '<b>Price drop</b>', kh: '<b>តម្លៃបានថយចុះ</b>' },
  refGone: {
    jp: 'この物件は現在ご案内できません。条件に近い物件はメインメニューからお探しいただけます。',
    en: 'This unit is not available now. You can look for similar units from the main menu.',
    kh: 'ឯកតានេះមិនមានទៀតទេ។ សូមស្វែងរកឯកតាស្រដៀងគ្នាពីម៉ឺនុយមេ។',
  },
  menuBtn: { jp: 'メインメニュー', en: 'Main menu', kh: 'ម៉ឺនុយមេ' },
  tenanted: { jp: 'テナント入居中', en: 'Tenanted', kh: 'មានអ្នកជួលរួចហើយ' },
  partner: {
    jp: '掲載元：Realestate.com.kh',
    en: 'Listed on Realestate.com.kh',
    kh: 'ប្រភព៖ Realestate.com.kh',
  },
  avail: {
    jp: '※販売・空室状況と価格は、お問い合わせいただいた時点で確認します。',
    en: 'Availability and price are confirmed when you ask.',
    kh: 'ភាពអាចរកបាន និងតម្លៃនឹងត្រូវបញ្ជាក់នៅពេលអ្នកសួរ។',
  },
  myid: { jp: 'あなたのTelegram IDは {id} です。', en: 'Your Telegram ID is {id}.', kh: 'Telegram ID របស់អ្នកគឺ {id}។' },
  tourConflict: {
    jp: '恐れ入りますが、その時間帯はすでに予約が入っています。別の日時をお選びいただくか、公式LINEでご相談ください。',
    en: 'That time slot is already booked on the calendar. Please pick another time or message Nick directly.',
    kh: 'ម៉ោងនោះត្រូវបានកក់រួចហើយ។ សូមជ្រើសរើសម៉ោងផ្សេង ឬសាកសួរ Nick ដោយផ្ទាល់។',
  },
  tourNextSlots: {
    jp: '近い空き候補：',
    en: 'Next open times:',
    kh: 'ម៉ោងទំនេរបន្ទាប់៖',
  },
  tourOpenNote: {
    jp: 'カレンダーで確認できた空き時間帯をご案内します。',
    en: 'Checked against live calendar availability.',
    kh: 'បានពិនិត្យម៉ោងទំនេរតាមប្រតិទិនរួចរាល់។',
  },
  tourChangeBtn: { jp: '別の日時を選ぶ', en: 'Pick another time', kh: 'ជ្រើសរើសម៉ោងផ្សេង' },
};
// Nick's Khmer review (2026-11-01) replaces these Khmer texts; the file also feeds the screens (config/build-flow.cjs)
Object.entries(require('./config/kh-review.cjs').msgs).forEach(([k, v]) => {
  if (!MSG[k]) throw new Error('Khmer review: no message ' + k);
  MSG[k].kh = v;
});
const fmtUsd = (n) => '$' + Math.round(n).toLocaleString('en-US');
// Payment plans (Nick, 7 Dec 2026). Every Time Square project: booking $500 or $1,000, SPA 10% or 20%, 1% a month
// (35 or 45 months), then the remaining balance in the final month. Mekong View: 10% SPA, 24 months, 66% remaining.
// Same maths as the VIP desk, and every schedule adds up to the price exactly.
const PLAN_MONTHS = { ts7: 35, ts8: 35, ts9: 45, ts10: 45, ts11: 35, mvt2: 24, mvt6: 24 };
const isTimeSquare = (slug) => /^ts(7|8|9|10|11)$/.test(slug);
// Every schedule starts on 10% SPA (Nick, 7 Dec 2026); Time Square clients can switch to 20%.
const defaultSpa = () => 10;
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
function fmtMoney(n) {
  const num = Math.round((Number(n) || 0) * 100) / 100;
  const whole = Math.abs(num - Math.round(num)) < 0.005;
  return '$' + num.toLocaleString('en-US', { minimumFractionDigits: whole ? 0 : 2, maximumFractionDigits: whole ? 0 : 2 });
}

const nk = (x) => String(x || '').toLowerCase().replace(/[^a-z0-9]/g, '');
// Sizes: Nick's Sheet has a Net size and a Gross size column (a post often states both). The card shows what is known, labelled,
// and a price per square metre on the net size first (the figure Japanese buyers compare), else on the gross size, else on an
// old single size only when its basis is known. Projects show a plain "from" size and no price per square metre.
const BASIS = { net: { jp: '（専有）', en: ' net', kh: ' net' }, gross: { jp: '（総面積）', en: ' gross', kh: ' gross' } };
const basisText = (l, lang) => (l.basis ? BASIS[l.basis][lang] || BASIS[l.basis].en : '');
// Japanese sizes carry tsubo too (Nick 2026-10-27): 32㎡（専有・約9.7坪）
const { jpSize, floorJP, floorEN } = require('./engines/sizes.js');
const unitSqm = (n, lang) => n + (lang === 'jp' ? '㎡' : ' sqm');
function sizeText(l, lang) {
  const jp = lang === 'jp';
  if (l.net && l.gross) return jp ? jpSize(l.net, 'net') + ' / ' + l.gross + '㎡' + BASIS.gross.jp : l.net + ' sqm net / ' + l.gross + ' sqm gross'; // one tsubo figure, on the net size
  if (l.net) return jp ? jpSize(l.net, 'net') : l.net + ' sqm net';
  if (l.gross) return jp ? jpSize(l.gross, 'gross') : l.gross + ' sqm gross';
  if (!l.sqm) return '';
  if (jp) return jpSize(l.sqm, l.basis) + (l.from ? 'から' : '');
  return (l.from ? 'from ' : '') + unitSqm(l.sqm, lang) + basisText(l, lang);
}
function perSqm(l, lang) {
  if (l.type !== 'buy' || l.from || !(l.price > 0)) return '';
  const pick = l.net ? ['net', l.net] : l.gross ? ['gross', l.gross] : l.basis && l.sqm ? [l.basis, l.sqm] : null;
  if (!pick) return '';
  return fmtUsd(l.price / pick[1]) + '/' + (lang === 'jp' ? '㎡' + BASIS[pick[0]].jp : 'sqm' + BASIS[pick[0]].en);
}
function areaText(l) {
  if (!l.district || l.district === 'Others') return l.khan || '';
  const n = nk(l.district);
  const agrees = !l.khan || [l.khan, l.sangkat].some((x) => nk(x).includes(n) || (nk(x) && n.includes(nk(x))));
  return agrees ? l.district : l.district + ' (' + l.khan + ')';
}

// Pictures used by screens (config/flow.json "photo"), served from the public repository so any copy of the bot can send them.
const GUIDE = { jp: 'guide-5-things-2026-jp.pdf', en: 'guide-5-things-2026-en.pdf' }; // built by assets/faq/build-guide-pdf.cjs
const MEDIA_BASE = process.env.MEDIA_BASE_URL || 'https://raw.githubusercontent.com/narithkgame2/phc-tools/feat/bot-color-cards-and-guards/telegram-bot-public/assets/';

// the ☰ command menu; Khmer clients get the English list until Nick has checked a Khmer one
const COMMANDS = {
  jp: [['start', 'メインメニュー'], ['projects', '開発プロジェクト'], ['explore', '物件を探す'], ['tour', '内覧を予約する'], ['guide', '無料ガイド（PDF）'], ['faq', 'よくある質問']],
  en: [['start', 'Main menu'], ['projects', 'Developer projects'], ['explore', 'Explore properties'], ['tour', 'Book a tour'], ['guide', 'Free guide (PDF)'], ['faq', 'Common questions']],
};
// the ☰ list a chat has; raise it when COMMANDS changes so every chat gets the new list once (trimmed to 6 core items; /nick, /buy, /rent, /list, /stop still work when typed or tapped)
const MENU_V = 4;
const commandList = (lang) => (COMMANDS[lang] || COMMANDS.en).map(([command, description]) => ({ command, description }));

function createBot({ api, store, flow, nickId, onError, getListings, listingState, alertStore, testerIds, isPrivate, agentData, channels, places, events, botUsername, now, translate, crm, guideStore, later, hub, projects }) {
  const projEngine = projects || createProjectEngine();
  // Phase 2 agent units join the listings the Sheet and the website provide
  const baseListings = getListings || (async () => []);
  let agentArea = null;
  const rawListings = async () => (await baseListings()).concat(agentArea ? agentArea.listings() : []);
  const clock = now || (() => Date.now());
  const DAY = 86400000;
  // What Nick decided about each listing (Available / Not available) and who asked about it. It sits on top of the Sheet and the website:
  // the bot cannot write to either, so its own record decides until the Sheet says something newer.
  const mem = {};
  const state = listingState || { get: (k) => mem[k], set: (k, v) => { mem[k] = v; }, delete: (k) => { delete mem[k]; } };
  const amem = {};
  const alerts = alertStore || { get: (k) => amem[k], set: (k, v) => { amem[k] = v; }, delete: (k) => { delete amem[k]; }, all: () => Object.keys(amem).map((k) => amem[k]) };
  const evlog = [];
  const eventStore = events || { add: (e) => { evlog.push(e); }, since: (t) => evlog.filter((e) => e.t >= t) };
  const isNick = (id) => !!nickId && String(id) === String(nickId);
  const isTester = (id) => (testerIds || []).map(String).includes(String(id)); // Nick's own second accounts: they may see Preview listings
  const seesPreview = (id) => isNick(id) || isTester(id);
  function visible(l, viewerId) {
    if (l.preview && !seesPreview(viewerId)) return false;
    const st = state.get(l.id) || {};
    const sheet = Date.parse(l.checked) || 0;
    if (st.status === 'unavailable' && !(sheet > Date.parse(st.at))) return false; // a newer Last checked in the Sheet means Nick relisted it
    const fresh = Math.max(sheet, st.status === 'available' ? Date.parse(st.at) || 0 : 0);
    if (fresh && (clock() - fresh) / DAY > L.MAX_AGE_DAYS) return false; // not re-checked for too long
    return true;
  }
  const loadListings = async (viewerId) => {
    const list = (await rawListings()).filter((l) => visible(l, viewerId));
    return hub && hub.filterListings ? hub.filterListings(list) : list;
  };
  const ops = createOps({ api, nickId, clock, state, events: eventStore, rawListings, alerts, L, esc: R.esc });
  const botLink = (ref) => 'https://t.me/' + (botUsername || 'Nick_Cambodia_Bot') + (ref ? '?start=' + ref : '');
  const byId = {};
  flow.steps.forEach((s) => { byId[s.id] = s; });
  const LINE = flow.line;
  const contactUrl = (lang) => (lang && lang !== 'jp' && flow.telegram) || LINE; // Japanese clients: LINE; English and Khmer: Nick's Telegram

  const user = (from) => {
    let u = store.get(from.id);
    if (!u) { u = { id: from.id, lang: null, answers: {}, awaiting: null, firstSeen: new Date(clock()).toISOString(), taps: 0 }; }
    const appLang = from.language_code ? String(from.language_code).toLowerCase() : (u.appLang || 'unknown');
    if (appLang && u.appLang !== appLang) u.appLang = appLang;
    u.lastActive = new Date(clock()).toISOString();
    u.taps = (Number(u.taps) || 0) + 1;
    if (from.username && u.username !== from.username.toLowerCase()) { u.username = from.username.toLowerCase(); store.set(u.id, u); } // lets Nick add an agent by @username
    return u;
  };
  const hubTrack = (u, from, actionLabel, startSource) => {
    if (!hub || !hub.trackVisitor || !from || isNick(from.id)) return;
    Promise.resolve(hub.trackVisitor({
      chatId: u.id,
      from: { id: from.id, first_name: from.first_name || '', last_name: from.last_name || '', username: from.username || '', language_code: from.language_code || '' },
      lang: String(u.lang || 'jp').toUpperCase(),
      actionLabel: String(actionLabel || '').slice(0, 60),
      startSource: String(startSource || (u.int && u.int.source) || '').slice(0, 40),
    })).catch(() => {});
  };
  const findUserByUsername = (name) => (store.all ? store.all().find((x) => x.username === String(name).toLowerCase()) : null) || null;
  const save = (u) => store.set(u.id, u);
  const nameOf = (from) => [from.first_name, from.last_name].filter(Boolean).join(' ') || 'Client';

  // What a client showed interest in. Kept across searches (u.answers is cleared at the main menu); shown to Nick on his
  // alerts and sent to the PHC CRM when the client shows real interest (guide, Ask, search request, tour, Ask Nick form).
  const noteInt = (u, k, v) => { if (!v) return; u.int = u.int || {}; u.int[k] = (u.int[k] || []).filter((x) => x !== v).concat([v]).slice(-5); };
  function interestLines(u, esc) {
    const e = esc || R.esc, it = u.int || {}, out = [];
    if (it.from) out.push('Came from: ' + e(it.from));
    if (it.searches && it.searches.length) out.push('Searched: ' + e(it.searches.join(' | ')));
    if (it.faq && it.faq.length) out.push('Read: ' + e(it.faq.join(', ')));
    if (it.asks && it.asks.length) out.push('Asked about: ' + e(it.asks.join(', ')));
    if (it.guide) out.push('Guide sent: ' + e(it.guide));
    return out;
  }
  async function toCrm(u, from, event, extra) {
    if (!crm || isNick(u.id)) return; // Nick testing his own bot never becomes a CRM row
    const lead = Object.assign(leadFor(u, from, { tester: isTester(u.id) }), extra || {});
    await crm.upsert(lead, [event].concat(interestLines(u, (x) => String(x))).join('. '));
  }

  function summaryFor(u, ids) {
    return ids.map((id) => u.answers[id]).filter(Boolean).join(' · ') || '-';
  }
  function varsFor(u, stepId) {
    const a = u.answers;
    if (stepId === 'bres') return { 'search summary': R.esc(summaryFor(u, ['b1', 'b2'])) };
    if (stepId === 'rres') return { 'search summary': R.esc(summaryFor(u, ['rr1', 'rr2'])) };
    if (stepId === 'tourok') return { day: R.esc(a.tourday || '-'), time: R.esc(a.tourtime || '-'), 'in person or video': R.esc(a.tour || '-') };
    if (stepId === 'calc2') return u.calc || {};
    return {};
  }

  const PROJECTS = {
    ts7: { title: 'Time Square 7 · Toul Kork', loc: 'Toul Kork, Phnom Penh', handover: 'Q4 2027', price: 'From $78,500 Net ($1,208 / sqm)', campaign: 'Special 1BR Duplex: 40C2 $78.5k, 41B1 & 41E1 $79.5k · 12% + $3,000 duplex promo · Christmas: Buy 3 +3%, Buy 5 +5%', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 35 Months @ 1%/mo (0% interest)\nRemaining Balance: 55% (or 45% with 20% SPA) in the final month' },
    ts8: { title: 'Time Square 8 · Toul Tompoung', loc: 'Toul Tompoung, Phnom Penh', handover: 'Q4 2028', price: 'From $84,000 Net ($1,400 / sqm)', campaign: '10% + $3k–$5k rebate · Special Units: 37D $84k, 37Q $100k, 46M $103k, 43G $130k · Christmas: Buy 3 +3%, Buy 5 +5%', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 35 Months @ 1%/mo (0% interest)\nRemaining Balance: 55% (or 45% with 20% SPA) in the final month' },
    ts9: { title: 'Time Square 9 · BKK1', loc: 'Street 306, BKK1, Phnom Penh', handover: 'Q4 2027', price: 'From $50,058 Net ($1,726 / sqm)', campaign: '10% to 15% + up to $4,000 rebate · Christmas: Type X (20F+) extra $1,000 off, Buy 3 extra 3% off, Buy 5 extra 5% off', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 45 Months @ 1%/mo (0% interest)\nRemaining Balance: 45% (or 35% with 20% SPA) in the final month' },
    ts10: { title: 'Time Square 10 · Beachfront', loc: 'Otres Beachfront, Sihanoukville', handover: 'Q4 2027', price: 'From $67,738 Net ($1,042 / sqm)', campaign: '14% developer discount · Christmas: Buy 3 extra 3% off, Buy 5 extra 5% off', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 45 Months @ 1%/mo (0% interest)\nRemaining Balance: 45% (or 35% with 20% SPA) in the final month' },
    ts11: { title: 'Time Square 11 · BKK3', loc: 'BKK3 / Toul Tompoung, Phnom Penh', handover: 'Q4 2027', price: 'From $38,965 Net ($1,299 / sqm)', campaign: '10% developer discount · Last Type B/C/S Units: 13S3 $38,965, 24S1 $41,382, 29S3 $43,799, 37C5 $64,746, 32B2 $67,327, 34B2 $68,688 · Christmas: Buy 3 +3%, Buy 5 +5% (excl. S Type)', plan: 'Booking: $500 or $1,000\nSPA: 10% or 20% (less booking), within 14 days\nInstallments: 35 Months @ 1%/mo (0% interest)\nRemaining Balance: 55% (or 45% with 20% SPA) in the final month' },
    mvt2: { title: 'Mekong View 2 · Chroy Changvar', loc: 'Chroy Changvar, Phnom Penh', handover: 'Completed (Ready to Move In)', price: 'From $87,495 Net ($940 / sqm)', campaign: '5% developer discount (or 15% cash discount)', plan: 'Option 1: 10% Down · 24 Months @ 1%/mo · 66% Handover\nOption 2: 100% Cash with 15% Discount' },
    mvt6: { title: 'Mekong View 6 · Chroy Changvar', loc: 'Riverfront Chroy Changvar, Phnom Penh', handover: 'Completed (Ready to Move In)', price: 'From $94,810 Net ($1,243 / sqm)', campaign: '5% developer discount (or 15% cash discount)', plan: 'Option 1: 10% Down · 24 Months @ 1%/mo · 66% Handover\nOption 2: 100% Cash with 15% Discount' },
  };
  const projBtnLabel = (l) => (l === 'jp' ? '開発プロジェクト一覧' : l === 'kh' ? 'គម្រោងអភិវឌ្ឍន៍' : 'Developer projects');
  function buildProjectsMenuCard(lang) {
    const isJP = lang === 'jp';
    const text = isJP
      ? '<b>開発プロジェクト一覧</b>\n\n▫️ <i>デベロッパー直接販売物件（無金利分割プラン対応）</i>\n\n詳細・現在の販売状況を見るプロジェクトをお選びください。'
      : '<b>DEVELOPER PROJECTS</b>\n\n▫️ <i>Official developer inventory and 0% interest payment plans in Phnom Penh and Sihanoukville.</i>\n\nSelect a project below to see live sheet availability and pricing.';
    const inline_keyboard = [
      [{ text: 'Time Square 7 (TK) · From $78.5k', callback_data: 'pj:view:ts7' }],
      [{ text: 'Time Square 8 (TTP) · From $84k', callback_data: 'pj:view:ts8' }],
      [{ text: 'Time Square 9 (BKK1) · From $50k', callback_data: 'pj:view:ts9' }],
      [{ text: 'Time Square 10 (Beachfront) · From $67k', callback_data: 'pj:view:ts10' }],
      [{ text: 'Time Square 11 (BKK3) · From $38k', callback_data: 'pj:view:ts11' }],
      [{ text: 'Mekong View 2 · From $87k', callback_data: 'pj:view:mvt2' }, { text: 'Mekong View 6 · From $94k', callback_data: 'pj:view:mvt6' }],
      [{ text: MSG.menuBtn[lang] || MSG.menuBtn.en, callback_data: 'm:menu' }],
    ];
    return { text, reply_markup: { inline_keyboard } };
  }
  function buildProjectDetailCard(slug, lang, stats) {
    const p = PROJECTS[slug] || PROJECTS.ts9;
    const isJP = lang === 'jp';
    const priceLine = stats && stats.minAvailablePrice
      ? (stats.maxAvailablePrice && stats.maxAvailablePrice > stats.minAvailablePrice
          ? fmtUsd(stats.minAvailablePrice) + ' to ' + fmtUsd(stats.maxAvailablePrice) + ' Net'
          : 'From ' + fmtUsd(stats.minAvailablePrice) + ' Net')
      : p.price;
    let campaignText = p.campaign || '';
    if (stats && (stats.maxDiscount > 0 || stats.maxRebate > 0)) {
      const cParts = [];
      if (stats.maxDiscount > 0) cParts.push(isJP ? '最大' + stats.maxDiscount + '%割引' : 'Up to ' + stats.maxDiscount + '% discount');
      const maxReb = slug === 'ts9' ? Math.max(4000, Number(stats.maxRebate || 0)) : Number(stats.maxRebate || 0);
      if (maxReb > 0) cParts.push(isJP ? '最大' + fmtUsd(maxReb) + 'キャッシュバック' : 'Up to ' + fmtUsd(maxReb) + ' rebate');
      if (slug === 'ts7') cParts.push(isJP ? '特別価格1BR: 40C2 $78.5k / 41B1 $79.5k / 41E1 $79.5k' : 'Special 1BR: 40C2 $78.5k, 41B1 $79.5k, 41E1 $79.5k');
      if (slug === 'ts8') cParts.push(isJP ? '特別価格住戸: 37D $84k / 37Q $100k / 46M $103k / 43G $130k' : 'Special Units: 37D $84k, 37Q $100k, 46M $103k, 43G $130k');
      const xmas = projEngine.getChristmasPromoInfo ? projEngine.getChristmasPromoInfo(slug) : null;
      if (xmas) cParts.push(isJP ? xmas.projJP : xmas.projEN);
      campaignText = cParts.join(' · ');
    }
    const campRow = campaignText
      ? '\n▫️ <b>' + (isJP ? '特典・割引' : 'Campaign') + ':</b> ' + R.esc(campaignText)
      : '';
    const availRow = stats && stats.total > 0
      ? '\n▫️ <b>' + (isJP ? '現在の空室状況' : 'Availability') + ':</b> ' + (isJP ? stats.available + '戸 販売中 / ' + stats.reserved + '戸 商談中 / ' + stats.sold + '戸 成約済み' : stats.available + ' available · ' + stats.reserved + ' reserved · ' + stats.sold + ' sold')
      : '';
    const text = '<b>' + R.esc(p.title) + '</b>\n\n'
      + '▫️ <b>' + (isJP ? '所在地' : 'Location') + ':</b> ' + R.esc(p.loc) + '\n'
      + '▫️ <b>' + (isJP ? '引き渡し' : 'Handover') + ':</b> ' + R.esc(p.handover) + '\n'
      + '▫️ <b>' + (isJP ? '権利形態' : 'Title') + ':</b> Foreign Freehold Strata Title\n'
      + '▫️ <b>' + (isJP ? '販売価格帯' : 'Price Range') + ':</b> ' + R.esc(priceLine) + campRow + availRow + '\n\n'
      + '<blockquote><b>' + (isJP ? '支払いプラン' : 'Developer payment plan') + ':</b>\n' + R.esc(p.plan) + '</blockquote>';
    const vipUrl = 'https://www.nickcambodia.com/vip-desk/?project=' + encodeURIComponent(slug);
    const anchors = projEngine.getAnchorUnits(slug, stats);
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
    return { text, reply_markup: { inline_keyboard }, heroPhoto };
  }

  function buildProjectUnitsBrowserCard(slug, lang, stats) {
    const p = PROJECTS[slug] || PROJECTS.ts9;
    const isJP = lang === 'jp';
    const jsonSpecial = projEngine.listAllUnits(slug).filter((x) => x.specialUnitOffer && /avail/i.test(x.status));
    let units = stats && Array.isArray(stats.topUnits) ? stats.topUnits.slice() : [];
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
        text: '<b>' + R.esc(p.title) + '</b>\n\n' + (isJP ? '販売中の部屋はVIP DeskまたはNickへお問い合わせください。' : 'View full availability on VIP Desk or ask Nick directly.'),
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
    const sampleCode = R.esc(units[0].unitCode);
    const text = isJP
      ? '<b>' + R.esc(p.title) + ' · 販売中ピックアップ（価格順）</b>\n\n部屋をタップすると間取り・<b>PDFお見積書作成</b>ができます。直接番号（例：<code>' + sampleCode + '</code>）を送っても検索できます。'
      : '<b>' + R.esc(p.title) + ' · Available Units (Lowest Net Price)</b>\n\nTap any unit to view floorplan and <b>VIP PDF Quotation</b>, or type any unit code (e.g. <code>' + sampleCode + '</code>).';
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
    const discParts = [discPct > 0 ? discPct + '% Off' : '', uObj.rebate > 0 ? fmtUsd(uObj.rebate) + ' Rebate' : ''].filter(Boolean).join(' + ');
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
      ? '\n\n▫️ <b>' + (isJP ? 'クリスマス特典' : 'Christmas Offer') + ':</b> ' + R.esc(String(isJP ? xmasUnit.noteJP : xmasUnit.noteEN).replace(/^(クリスマス特典[：:]|Christmas Special:)\s*/, ''))
      : '';
    const text = '<b>' + R.esc(projTitle) + ' · UNIT ' + R.esc(uObj.unitCode) + soldBadge + '</b>\n\n'
      + '<b>' + (isJP ? '住戸概要:' : 'Unit Overview:') + '</b>\n'
      + '▫️ <b>' + (isJP ? '間取り' : 'Layout') + ':</b> ' + R.esc(layoutVal) + '\n'
      + (typeCol ? '▫️ <b>' + (isJP ? 'タイプ' : 'Type') + ':</b> ' + R.esc(typeCol) + '\n' : '')
      + '▫️ <b>' + (isJP ? '階数' : 'Floor') + ':</b> ' + R.esc(floorVal) + '\n'
      + '▫️ <b>' + (isJP ? '面積' : 'Size') + ':</b> ' + R.esc(sizeVal) + '\n'
      + '▫️ <b>' + (isJP ? '引き渡し' : 'Handover') + ':</b> ' + R.esc((projMeta && projMeta.handover) || 'Q4 2027') + '\n'
      + '▫️ <b>' + (isJP ? '権利形態' : 'Title') + ':</b> Foreign Freehold Strata Title\n'
      + '▫️ <b>' + (isJP ? '最終価格' : 'Final Price') + ':</b> ' + fmtUsd(calc.netPrice || uObj.netPrice) + ' Net' + ppsqm + discRow + xmasRow + '\n\n'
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
  // Unit card: layout photo with the card as its caption; when the Christmas offer applies, the layout and the
  // Christmas picture go first as one album and the card follows as a message (an album cannot carry buttons).
  async function sendUnitCard(chatId, card) {
    const plainLen = card.text.replace(/<[^>]+>/g, '').length;
    const photos = [card.layoutPhoto, card.promoPhoto].filter(Boolean).filter((x, i, a) => a.indexOf(x) === i);
    if (photos.length >= 2) {
      const al = await api('sendMediaGroup', { chat_id: chatId, media: photos.map((ph) => ({ type: 'photo', media: 'local://' + ph })) });
      if (al && al.ok !== false) return api('sendMessage', { chat_id: chatId, text: card.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: card.reply_markup });
    }
    if (photos.length >= 1 && plainLen <= 1000) {
      const pr = await api('sendPhoto', { chat_id: chatId, photo: 'local://' + photos[0], caption: card.text, parse_mode: 'HTML', reply_markup: card.reply_markup });
      if (pr && pr.ok !== false) return pr;
    }
    return api('sendMessage', { chat_id: chatId, text: card.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: card.reply_markup });
  }
  // Payment Schedule: the dated VIP desk schedule as a PDF; the 20% (or 10%) button sends that version
  async function sendScheduleFile(chatId, unit, lang, spaPick, hubMatch) {
    const isJP = lang === 'jp';
    const slug = unit.slug;
    const spa = spaOptions(slug).includes(Number(spaPick)) ? Number(spaPick) : defaultSpa(slug);
    const otherSpa = spaOptions(slug).find((x) => x !== spa);
    const kb = [
      ...(otherSpa ? [[{ text: isJP ? 'SPA ' + otherSpa + '%のスケジュール' : 'View ' + otherSpa + '% SPA schedule', callback_data: 'qt:' + slug + ':' + unit.unitCode + ':' + otherSpa }]] : []),
      [{ text: (MSG.nickBtn[lang] || MSG.nickBtn.en) + ' ↗', url: contactUrl(lang) }],
      [{ text: isJP ? '« 物件詳細に戻る' : '« Back to unit', callback_data: 'pj:pick:' + slug + ':' + unit.unitCode }],
    ];
    try {
      const gen = await projEngine.generateScheduleFile(slug, unit.unitCode, { lang, spaPct: spa, months: PLAN_MONTHS[slug], hubMatch });
      const sc = gen.schedule;
      const D = (ymd, monthOnly) => (isJP
        ? (monthOnly ? ymd.y + '年' + (ymd.m + 1) + '月' : ymd.y + '年' + (ymd.m + 1) + '月' + ymd.d + '日')
        : (monthOnly ? ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][ymd.m] + ' ' + ymd.y
          : ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][ymd.m] + ' ' + ymd.d + ', ' + ymd.y));
      const first = sc.rows[2] ? sc.rows[2].date : sc.finalDate;
      const head = '<b>' + R.esc(String(gen.projName || slug).toUpperCase()) + ' · UNIT ' + R.esc(unit.unitCode) + '</b>\n';
      const cap = isJP
        ? head + '<b>お支払いスケジュール（SPA ' + sc.spaPct + '%）</b>\n\n'
          + '▫️ 予約金: ' + fmtMoney(sc.booking) + '（' + D(sc.bookingDate) + '）\n'
          + '▫️ SPA（' + sc.spaPct + '%・予約金差引）: ' + fmtMoney(sc.spaNet) + '（' + D(sc.spaDate) + '）\n'
          + '▫️ 分割払い: 月々' + fmtMoney(sc.monthly) + ' × ' + sc.months + 'か月（' + D(first, true) + 'から）\n'
          + '▫️ 最終お支払い（' + sc.remPct + '%）: ' + fmtMoney(sc.finalAmt) + '（' + D(sc.finalDate) + '）\n\n'
          + '<i>合計 ' + fmtMoney(sc.total) + (isTimeSquare(slug) ? '。予約金は$500にもできます（SPAのお支払いが同額増えます）。' : '。') + '</i>'
        : head + '<b>Payment Schedule (' + sc.spaPct + '% SPA)</b>\n\n'
          + '▫️ Booking: ' + fmtMoney(sc.booking) + ' (' + D(sc.bookingDate) + ')\n'
          + '▫️ SPA (' + sc.spaPct + '% - booking): ' + fmtMoney(sc.spaNet) + ' (' + D(sc.spaDate) + ')\n'
          + '▫️ Installments: ' + fmtMoney(sc.monthly) + ' x ' + sc.months + ' Months (from ' + D(first, true) + ')\n'
          + '▫️ Final Payment (' + sc.remPct + '%): ' + fmtMoney(sc.finalAmt) + ' (' + D(sc.finalDate) + ')\n\n'
          + '<i>Total ' + fmtMoney(sc.total) + (isTimeSquare(slug) ? '. Booking can also be $500: the SPA payment is then $500 more.' : '.') + '</i>';
      return api('sendDocument', { chat_id: chatId, document: 'local://' + gen.path, caption: cap, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
    } catch (e) {
      if (onError) onError(e);
      const card = buildUnitQuotationCard(unit, lang, spa);
      return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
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
      + '<b>' + R.esc(projTitle) + ' · ' + (isJP ? '' : 'Unit ') + R.esc(unit.unitCode) + '</b> (' + R.esc(areaStr) + ')\n'
      + '▫️ <b>' + (isJP ? '最終価格' : 'Net Price') + ':</b> ' + fmtUsd(net) + '\n\n'
      + blocks + '\n<i>' + foot + '</i>';
    const kb = [
      ...(otherSpa ? [[{ text: isJP ? 'SPA ' + otherSpa + '%プランを見る' : 'View ' + otherSpa + '% SPA plan', callback_data: 'qt:' + unit.slug + ':' + unit.unitCode + ':' + otherSpa }]] : []),
      [{ text: (MSG.nickBtn[lang] || MSG.nickBtn.en) + ' ↗', url: contactUrl(lang) }],
      [{ text: isJP ? '« 物件詳細に戻る' : '« Back to unit', callback_data: 'pj:pick:' + unit.slug + ':' + unit.unitCode }],
      [{ text: MSG.menuBtn[lang] || MSG.menuBtn.en, callback_data: 'm:menu' }],
    ];
    return { text, reply_markup: { inline_keyboard: kb } };
  }
  function buildExploreCard(lang) {
    const isJP = lang === 'jp';
    const isKH = lang === 'kh';
    const text = isJP
      ? '<b>物件を探す</b>\n\nご希望の探し方をお選びください。'
      : isKH
        ? '<b>ស្វែងរកអចលនទ្រព្យ</b>\n\nតើអ្នកចង់ស្វែងរកតាមវិធីណា?'
        : '<b>Explore Properties</b>\n\nChoose how you would like to explore:';
    const kb = isJP
      ? [
          [{ text: '予算・間取りから空き部屋を探す', callback_data: 'ex:match' }],
          [{ text: 'デベロッパー物件一覧', callback_data: 'pj:menu' }],
          [{ text: '物件を購入する', callback_data: 'ex:buy' }],
          [{ text: '賃貸物件を探す', callback_data: 'ex:rent' }],
          [{ text: '所有物件を掲載する', callback_data: 'ol:start' }],
          [{ text: 'メインメニュー', callback_data: 'm:menu' }],
        ]
      : isKH
        ? [
            [{ text: 'ស្វែងរកបន្ទប់តាមថវិកា និងបន្ទប់គេង', callback_data: 'ex:match' }],
            [{ text: 'គម្រោងអចលនទ្រព្យ', callback_data: 'pj:menu' }],
            [{ text: 'ទិញអចលនទ្រព្យ', callback_data: 'ex:buy' }],
            [{ text: 'រកផ្ទះជួល', callback_data: 'ex:rent' }],
            [{ text: 'ដាក់លក់ ឬដាក់ជួល', callback_data: 'ol:start' }],
            [{ text: 'ម៉ឺនុយមេ', callback_data: 'm:menu' }],
          ]
        : [
            [{ text: 'Match available units by budget', callback_data: 'ex:match' }],
            [{ text: 'Developer projects', callback_data: 'pj:menu' }],
            [{ text: 'Find a property to buy', callback_data: 'ex:buy' }],
            [{ text: 'Find a place to rent', callback_data: 'ex:rent' }],
            [{ text: 'List your property', callback_data: 'ol:start' }],
            [{ text: 'Main menu', callback_data: 'm:menu' }],
          ];
    return { text, reply_markup: { inline_keyboard: kb } };
  }
  function buildExploreBudgetCard(lang) {
    const isJP = lang === 'jp';
    const text = isJP
      ? '<b>ご予算を選択</b>\n<i>ステップ 1 / 2</i>\n\nご希望の価格帯をお選びください。'
      : '<b>Select Your Budget</b>\n<i>Step 1 of 2</i>\n\nChoose a price range to match verified available units:';
    const kb = isJP
      ? [
          [{ text: '5万ドル未満', callback_data: 'ex:bg:u50' }],
          [{ text: '5万から10万ドル', callback_data: 'ex:bg:50_100' }],
          [{ text: '10万から20万ドル', callback_data: 'ex:bg:100_200' }],
          [{ text: '20万ドル以上', callback_data: 'ex:bg:a200' }],
          [{ text: 'すべての価格帯', callback_data: 'ex:bg:any' }],
          [{ text: '戻る', callback_data: 'ex:home' }],
        ]
      : [
          [{ text: 'Under $50,000', callback_data: 'ex:bg:u50' }],
          [{ text: '$50,000 to $100,000', callback_data: 'ex:bg:50_100' }],
          [{ text: '$100,000 to $200,000', callback_data: 'ex:bg:100_200' }],
          [{ text: 'Above $200,000', callback_data: 'ex:bg:a200' }],
          [{ text: 'All budgets', callback_data: 'ex:bg:any' }],
          [{ text: 'Back', callback_data: 'ex:home' }],
        ];
    return { text, reply_markup: { inline_keyboard: kb } };
  }
  function buildExploreBedsCard(lang, bg) {
    const isJP = lang === 'jp';
    const text = isJP
      ? '<b>ご希望の間取り</b>\n<i>ステップ 2 / 2</i>\n\nベッドルーム数をお選びください。'
      : '<b>Preferred Bedrooms</b>\n<i>Step 2 of 2</i>\n\nChoose your preferred layout:';
    const kb = isJP
      ? [
          [{ text: 'スタジオ / 1LDK', callback_data: 'ex:bd:' + bg + ':1' }],
          [{ text: '2LDK', callback_data: 'ex:bd:' + bg + ':2' }],
          [{ text: '3LDK以上', callback_data: 'ex:bd:' + bg + ':3' }],
          [{ text: 'すべて表示', callback_data: 'ex:bd:' + bg + ':any' }],
          [{ text: '戻る', callback_data: 'ex:match' }],
        ]
      : [
          [{ text: 'Studio / 1 Bed', callback_data: 'ex:bd:' + bg + ':1' }],
          [{ text: '2 Bedrooms', callback_data: 'ex:bd:' + bg + ':2' }],
          [{ text: '3+ Bedrooms', callback_data: 'ex:bd:' + bg + ':3' }],
          [{ text: 'Any Layout', callback_data: 'ex:bd:' + bg + ':any' }],
          [{ text: 'Back', callback_data: 'ex:match' }],
        ];
    return { text, reply_markup: { inline_keyboard: kb } };
  }
  function buildExploreResultsCard(lang, bg, beds) {
    const isJP = lang === 'jp';
    const matches = projEngine.filterExploreUnits({ budget: bg, beds });
    if (matches.length === 0) {
      return {
        text: isJP
          ? '<b>一致する空き部屋が見つかりませんでした</b>\n\n予算または間取りの条件を広げてお試しください。'
          : '<b>No exact unit matches for that filter</b>\n\nTry a wider budget or layout range, or ask Nick directly.',
        reply_markup: {
          inline_keyboard: [
            [{ text: isJP ? '条件を選び直す' : 'Change Filters', callback_data: 'ex:match' }],
            [{ text: MSG.nickBtn[lang] || MSG.nickBtn.en, url: contactUrl(lang) }],
          ],
        },
      };
    }
    const top = matches.slice(0, 6);
    const kb = top.map((m) => [{
      text: ((PROJECTS[m.slug] && PROJECTS[m.slug].title.split(' · ')[0]) || m.slug.toUpperCase()) + ' · Unit ' + m.unitCode + ' · ' + m.grossAreaSqm + ' sqm · ' + fmtUsd(m.netPrice),
      callback_data: 'pj:pick:' + m.slug + ':' + m.unitCode,
    }]);
    kb.push([{ text: isJP ? '条件を変える' : 'Change Filters', callback_data: 'ex:match' }, { text: MSG.nickBtn[lang] || MSG.nickBtn.en, url: contactUrl(lang) }]);
    const text = isJP
      ? '<b>条件に合う販売中住戸（' + matches.length + '件中 上位' + top.length + '件）</b>\n\n部屋をタップすると<b>間取り図・VIP PDF見積書</b>を表示します。'
      : '<b>Verified Matching Units (' + top.length + ' of ' + matches.length + ' available)</b>\n\nTap any unit below to view its <b>Floorplan and VIP PDF Quotation</b>.';
    return { text, reply_markup: { inline_keyboard: kb } };
  }

  const listOwnerLabel = (l) => (l === 'jp' ? '物件を貸したい・売りたい' : l === 'kh' ? 'ដាក់លក់ ឬដាក់ជួល' : 'List Your Property');
  function buildOwnerStep1Card(lang) {
    const isJP = lang === 'jp';
    const text = isJP
      ? '<b>物件の掲載・売却・賃貸募集</b>\n<i>ステップ1/3</i>\n\nどのようなご相談ですか？'
      : '<b>List Your Property</b>\n<i>Step 1 of 3</i>\n\nWhat would you like to do with your property?';
    const kb = isJP
      ? [[{ text: '売却を相談する', callback_data: 'ol:goal:sell' }], [{ text: '賃貸募集を相談する', callback_data: 'ol:goal:rent' }], [{ text: 'メインメニュー', callback_data: 'm:menu' }]]
      : [[{ text: 'Sell My Condo', callback_data: 'ol:goal:sell' }], [{ text: 'Rent My Condo', callback_data: 'ol:goal:rent' }], [{ text: 'Main menu', callback_data: 'm:menu' }]];
    return { text, reply_markup: { inline_keyboard: kb } };
  }
  function buildOwnerStep2Card(lang, goal) {
    const isJP = lang === 'jp';
    const g = goal === 'rent' ? 'rent' : 'sell';
    const text = isJP
      ? '<b>物件のエリア・シリーズ</b>\n<i>ステップ2/3</i>\n\nどちらのプロジェクト・エリアですか？'
      : '<b>Select Project or Area</b>\n<i>Step 2 of 3</i>\n\nWhere is your unit located?';
    const kb = isJP
      ? [
          [{ text: 'Time Square シリーズ', callback_data: 'ol:proj:TS:' + g }],
          [{ text: 'Mekong View シリーズ', callback_data: 'ol:proj:MV:' + g }],
          [{ text: 'BKK1 / 桑園エリア', callback_data: 'ol:proj:BKK:' + g }],
          [{ text: 'その他プノンペン市内', callback_data: 'ol:proj:OTHER:' + g }],
          [{ text: '戻る', callback_data: 'ol:start' }],
        ]
      : [
          [{ text: 'Time Square Series', callback_data: 'ol:proj:TS:' + g }],
          [{ text: 'Mekong View Series', callback_data: 'ol:proj:MV:' + g }],
          [{ text: 'BKK1 / Chamkarmon', callback_data: 'ol:proj:BKK:' + g }],
          [{ text: 'Other Phnom Penh', callback_data: 'ol:proj:OTHER:' + g }],
          [{ text: 'Back', callback_data: 'ol:start' }],
        ];
    return { text, reply_markup: { inline_keyboard: kb } };
  }
  function buildOwnerStep3Card(lang, goal, proj) {
    const isJP = lang === 'jp';
    const g = goal === 'rent' ? 'rent' : 'sell';
    const p = proj || 'TS';
    const text = isJP
      ? '<b>間取りの選択</b>\n<i>ステップ3/3</i>\n\nお部屋のタイプをお選びください。'
      : '<b>Select Unit Type</b>\n<i>Step 3 of 3</i>\n\nWhat layout is your condo?';
    const kb = isJP
      ? [
          [{ text: '1LDK / スタジオ (30から50㎡)', callback_data: 'ol:bed:1BR:' + p + ':' + g }],
          [{ text: '2LDK (55から80㎡)', callback_data: 'ol:bed:2BR:' + p + ':' + g }],
          [{ text: '3LDK以上 (90㎡以上)', callback_data: 'ol:bed:3BR:' + p + ':' + g }],
          [{ text: '戻る', callback_data: 'ol:goal:' + g }],
        ]
      : [
          [{ text: 'Studio / 1 Bed (30 to 50 sqm)', callback_data: 'ol:bed:1BR:' + p + ':' + g }],
          [{ text: '2 Bedrooms (55 to 80 sqm)', callback_data: 'ol:bed:2BR:' + p + ':' + g }],
          [{ text: '3+ Bedrooms (90+ sqm)', callback_data: 'ol:bed:3BR:' + p + ':' + g }],
          [{ text: 'Back', callback_data: 'ol:goal:' + g }],
        ];
    return { text, reply_markup: { inline_keyboard: kb } };
  }

  async function send(chatId, u, step, vars, edit) {
    const body = R.render(step, u.lang || 'jp', vars);
    if (step.id === 'more' && hub && hub.getProjectsSummary) {
      const kb = body.reply_markup && body.reply_markup.inline_keyboard ? body.reply_markup.inline_keyboard.slice() : [];
      const projRow = [{ text: projBtnLabel(u.lang || 'jp'), callback_data: 'pj:menu' }];
      const ownerRow = [{ text: listOwnerLabel(u.lang || 'jp'), callback_data: 'ol:start' }];
      if (kb.length > 1) kb.splice(kb.length - 1, 0, projRow, ownerRow); else kb.push(projRow, ownerRow);
      body.reply_markup = { inline_keyboard: kb };
    }
    // a screen with a picture: the picture carries the text as its caption and the buttons (a new message, a text message cannot become a photo)
    const pic = step.photo && step.photo[u.lang || 'jp'];
    if (pic) {
      const photo = MEDIA_BASE + pic, short = body.text.replace(/<[^>]+>/g, '').length <= 1000;
      const r = short
        ? await api('sendPhoto', { chat_id: chatId, photo, caption: body.text, parse_mode: 'HTML', reply_markup: body.reply_markup })
        : await api('sendPhoto', { chat_id: chatId, photo });
      if (r && r.ok !== false) return short ? r : api('sendMessage', Object.assign({ chat_id: chatId }, body));
      // the picture could not be sent: the answer still goes out as text
    }
    if (edit && edit.message_id) {
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: edit.message_id }, body));
      if (r && r.ok) return r;
    }
    return api('sendMessage', Object.assign({ chat_id: chatId }, body));
  }

  async function notifyNick(u, from, step) {
    if (!nickId || !step.notify) return;
    if (isNick(u.id)) return;
    if (step.id === 'leaddone') ops.track('lead'); if (step.id === 'tourok') ops.track('tour'); // Nick testing his own bot does not need an alert about himself
    const lines = ['<b>' + R.esc(step.notify) + '</b>', 'Client: ' + R.esc(nameOf(from)) + (from.username ? ' (@' + R.esc(from.username) + ')' : '') + ' (' + u.id + ')',
      'Language: ' + String(u.lang || '-').toUpperCase()];
    const a = u.answers;
    const det = [];
    const add = (k, label) => { if (a[k]) { lines.push(label + ': ' + R.esc(a[k])); det.push(label.toLowerCase() + ' ' + a[k]); } };
    if (step.id === 'bres') { add('b1', 'Budget'); add('b2', 'District'); }
    if (step.id === 'rres') { add('rr1', 'Monthly budget'); add('rr2', 'District'); }
    if (step.id === 'leaddone') { add('lead1', 'Goal'); add('lead2', 'Timeline'); add('lead3', 'Reply by'); if (a.b1 || a.rr1) lines.push('Last search: ' + R.esc(summaryFor(u, a.rr1 ? ['rr1', 'rr2'] : ['b1', 'b2']))); }
    if (step.id === 'tourok') { add('tour', 'Tour'); add('tourday', 'Day'); add('tourtime', 'Time'); if (u._calNote) lines.push('Calendar: ' + R.esc(u._calNote)); delete u._calNote; }
    lines.push.apply(lines, interestLines(u));
    lines.push('Open chat: tg://user?id=' + u.id);
    await api('sendMessage', { chat_id: nickId, text: lines.join('\n'), parse_mode: 'HTML', disable_web_page_preview: true });
    await toCrm(u, from, step.notify + (det.length ? ' (' + det.join(', ') + ')' : ''));
  }

  function listingText(l, lang) {
    const note = lang === 'jp' ? l.noteJp : l.noteEn;
    const price0 = l.type === 'buy' ? fmtUsd(l.price) : fmtUsd(l.rent) + (lang === 'jp' ? '/月' : lang === 'kh' ? '/ខែ' : '/mo');
    const price = l.from ? (lang === 'jp' ? price0 + 'から' : (lang === 'kh' ? 'ចាប់ពី ' : 'from ') + price0) : price0;
    const facts = [price, sizeText(l, lang), l.beds ? l.beds + (lang === 'jp' ? 'ベッドルーム' : 'BR') : '', l.floor ? (lang === 'jp' ? floorJP(l.floor) : floorEN(l.floor)) : '', perSqm(l, lang)].filter(Boolean).join(' · ');
    // Others is only a search bucket, so show the real khan. Otherwise show the label (Nick's market name, also used by the buttons)
    // and, when the official district differs, the khan beside it: "Tonle Bassac (Chba Ampov)".
    const area = areaText(l);
    const lines = [(l.preview ? '<i>PREVIEW, only you can see this</i>\n' : '') + '<b>' + R.esc(l.name) + '</b>' + (area ? ' · ' + R.esc(area) : '') + ' (' + R.esc(l.id) + ')', R.esc(facts)];
    if (l.netYield) lines.push((lang === 'jp' ? '手取り利回り 約' : lang === 'kh' ? 'ផលចំណេញសុទ្ធ ប្រហែល ' : 'Net yield about ') + l.netYield + '%*');
    if (l.tenanted) lines.push(MSG.tenanted[lang] + (l.tenantNote ? ': ' + R.esc(l.tenantNote) : l.rent ? ': ' + fmtUsd(l.rent) + (lang === 'jp' ? '/月' : '/mo') : ''));
    if (note) lines.push(R.esc(note));
    if (l.photo) lines.push('<a href="' + R.esc(l.photo) + '">' + (lang === 'jp' ? '写真' : lang === 'kh' ? 'រូបថត' : 'Photo') + '</a>');
    return '<blockquote>' + lines.join('\n') + '</blockquote>';
  }
  function composeListings(found, lang, head, stopRow) {
    let text = head + '\n\n' + found.map((l) => listingText(l, lang)).join('\n');
    text += '\n\n<i>' + MSG.avail[lang] + '</i>';
    if (found.some((l) => l.partner)) text += '\n<i>' + MSG.partner[lang] + '</i>';
    if (found.some((l) => l.netYield)) text += '\n\n<i>*' + DISCLAIMER[lang].replace(/^※/, '') + '</i>';
    const kb = [];
    found.forEach((l) => { kb.push([{ text: MSG.ask[lang].replace('{id}', l.id), callback_data: 'q:' + l.id }]); if (l.media && l.media.length) kb.push([{ text: MSG.photoBtn[lang].replace('{id}', l.id), callback_data: 'ph:' + l.id }]); });
    if (found.length >= 2) kb.push([{ text: MSG.cmpBtn[lang].replace('{n}', String(Math.min(found.length, 3))), callback_data: 'cmp:' + found.slice(0, 3).map((l) => l.id).join(',') }]);
    if (stopRow) kb.push([{ text: MSG.alertStopBtn[lang], callback_data: 'al:off' }]);
    return { chat: null, body: { text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } } };
  }
  async function sendListings(chatId, u, kind) {
    const k = u.keys || {};
    const found = L.match(await loadListings(u.id), kind, kind === 'buy' ? { budget: k.b1, district: k.b2 } : { budget: k.rr1, district: k.rr2 });
    if (!isNick(u.id)) ops.track('search', { kind, n: found.length });
    if (!found.length) return 0;
    await api('sendMessage', Object.assign({ chat_id: chatId }, composeListings(found, u.lang || 'jp', MSG.listHead[u.lang || 'jp']).body));
    return found.length;
  }

  // Client alerts: one saved search per client. A message goes out only when a NEW matching listing appears, at most once a day,
  // between 9:00 and 21:00 Japan time. Every listing visible when the alert is set counts as already seen. After 53 days the client is
  // asked once whether to keep it; with no tap it ends after 60 days. /stop ends it at once.
  const ALERT_DAYS = 60, ASK_DAYS = 53;
  async function setAlert(u) {
    const kind = u.lastKind; const k = u.keys || {};
    if (!kind || !(kind === 'buy' ? k.b1 || k.b2 : k.rr1 || k.rr2)) return false;
    const old = alerts.get(u.id);
    const seen = new Set((old && old.seen) || []);
    (await rawListings()).filter((l) => visible(l, u.id)).forEach((l) => seen.add(l.id));
    alerts.set(u.id, { id: u.id, lang: u.lang || 'jp', kind, keys: kind === 'buy' ? { budget: k.b1, district: k.b2 } : { budget: k.rr1, district: k.rr2 },
      createdAt: new Date(clock()).toISOString(), askedAt: '', lastDay: '', seen: Array.from(seen) });
    return true;
  }
  async function runAlerts() {
    const t = clock(), jst = new Date(t + 9 * 3600000), hour = jst.getUTCHours(), day = jst.toISOString().slice(0, 10);
    if (hour < 9 || hour >= 21) return 0;
    const all = await rawListings(); let sent = 0;
    for (const a of alerts.all()) {
      try {
        const ageDays = (t - Date.parse(a.createdAt)) / DAY;
        if (ageDays > ALERT_DAYS) { alerts.delete(a.id); continue; }
        if (a.lastDay === day) continue;
        const lang = a.lang || 'jp';
        let r;
        if (ageDays >= ASK_DAYS && !a.askedAt) {
          r = await api('sendMessage', { chat_id: a.id, text: MSG.alertKeep[lang], reply_markup: { inline_keyboard: [[{ text: MSG.alertKeepBtn[lang], callback_data: 'al:keep' }], [{ text: MSG.alertStopBtn[lang], callback_data: 'al:off' }]] } });
          a.askedAt = new Date(t).toISOString(); a.lastDay = day;
        } else {
          const fresh = all.filter((l) => visible(l, a.id) && !(a.seen || []).includes(l.id));
          const found = L.match(fresh, a.kind, a.keys, 3);
          if (!found.length) continue;
          r = await api('sendMessage', Object.assign({ chat_id: a.id }, composeListings(found, lang, MSG.alertHead[lang], true).body));
          a.seen = (a.seen || []).concat(found.map((l) => l.id)); a.lastDay = day; ops.track('alert_sent', { n: found.length });
        }
        if (r && r.ok === false && r.error_code === 403) { alerts.delete(a.id); continue; } // the client blocked the bot
        alerts.set(a.id, a); sent++;
      } catch (e) { if (onError) onError(e); }
    }
    return sent;
  }

  // the estimate result: Nick's method line by line (engines/estimate.js), with the result screen's buttons
  // the free guide link, t.me/Nick_Cambodia_Bot?start=guide, or with a source tag such as start=guide_reakh (the @NickREAKH post):
  // the tag is kept as where the client came from, so Nick sees which post brought them
  function guideLink(ref) { return /^guide(_[a-z0-9]{1,20})?$/i.test(ref || ''); }
  function openGuide(chatId, from, u, ref) {
    const tag = (String(ref).match(/^guide_([a-z0-9]{1,20})$/i) || [])[1];
    if (!(u.int && u.int.from)) { u.int = u.int || {}; u.int.from = 'guide link' + (tag ? ' (' + tag.toLowerCase() + ')' : ''); }
    save(u); return sendGuide(chatId, from, u);
  }
  async function showEstimate(chatId, from, u) {
    const c = u.calc || {};
    if (!c.price || !c.rent) return goto(chatId, from, u, 'calc1');
    const lang = u.lang || 'jp', tl = lang === 'jp' ? 'jp' : 'en', r = E.longTerm(c);
    let t = E.clientText(r, tl) + '\n\n<i>' + DISCLAIMER[tl] + '</i>';
    if (r.gross > 25 || r.net < 0) t += '\n\n' + MSG.calcCheck[lang];
    noteInt(u, 'searches', 'estimate ' + fmtUsd(c.price) + ', rent ' + fmtUsd(c.rent) + (c.size ? ', ' + c.size + ' sqm' : ''));
    u.awaiting = null; save(u);
    return api('sendMessage', Object.assign({ chat_id: chatId }, R.render(byId.calc2, lang, {}), { text: t }));
  }
  // Nick's card for a client's own calculation: what the bot read, what is missing, and a draft he can send or not
  function ckCard(u, from) {
    const d = u.ck.d, tl = u.lang === 'jp' ? 'jp' : 'en', miss = E.missingOf(d), e = R.esc;
    const read = [d.name, d.price && 'price ' + fmtUsd(d.price), d.rent && 'rent ' + fmtUsd(d.rent) + '/month', d.nightly && 'nightly ' + fmtUsd(d.nightly),
      d.occupancy && 'occupancy ' + Math.round(d.occupancy * 100) + '%', d.bldFee && 'building fee $' + d.bldFee + '/sqm', d.size && d.size + ' sqm'].filter(Boolean).join(' · ');
    const L = ['<b>Estimate to check</b>', 'Client: ' + e(nameOf(from)) + (from.username ? ' (@' + e(from.username) + ')' : '') + ' (' + u.id + ')', 'Language: ' + String(u.lang || '-').toUpperCase()];
    if (u.ck.photo) L.push(read ? 'They sent a picture (above). The bot read only its caption.' : 'They sent a picture (above). The bot cannot read pictures, so please reply yourself.');
    if (read) L.push('Read from their message: ' + e(read));
    const kb = [];
    if (d.short) {
      L.push('Missing from their version: ' + (miss.length ? miss.join(', ') : 'nothing'), '', '<b>Short stay, your sheet model (for you only, not for the client)</b>', e(E.shortText(E.shortStay(d))));
    } else if (d.rent) {
      L.push('Missing from their version: ' + (miss.length ? miss.join(', ') : 'nothing'), '', '<b>Draft reply (not sent yet)</b>', '<blockquote>' + E.clientText(E.longTerm(d), tl) + '</blockquote>');
      kb.push([{ text: 'Send to client', callback_data: 'ek:s:' + u.id }]);
    } else if (read || !u.ck.photo) L.push('No rent or nightly rate found, so there is no draft. Please reply yourself.');
    if (!d.price && (d.rent || d.nightly)) kb.push([{ text: 'Ask for the price', callback_data: 'ek:p:' + u.id }]);
    kb.push([{ text: 'I will reply myself', callback_data: 'ek:x:' + u.id }]);
    L.push('Open chat: tg://user?id=' + u.id);
    return { text: L.join('\n').slice(0, 4000), parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } };
  }
  // Nick's buttons on that card
  async function ckAction(chatId, data) {
    const [, k, id] = data.split(':'), c = store.get(id);
    if (!c || !c.ck) return api('sendMessage', { chat_id: chatId, text: 'This check was already handled.' });
    const lg = c.lang || 'jp', tl = lg === 'jp' ? 'jp' : 'en';
    if (k === 's' && c.ck.d.rent && !c.ck.d.short) {
      await api('sendMessage', { chat_id: c.id, text: E.clientText(E.longTerm(c.ck.d), tl) + '\n\n<i>' + DISCLAIMER[tl] + '</i>', parse_mode: 'HTML',
        reply_markup: { inline_keyboard: [[{ text: MSG.nickBtn[lg], url: contactUrl(lg) }], [{ text: MSG.menuBtn[lg], callback_data: 'm:menu' }]] } });
      delete c.ck; store.set(c.id, c);
      return api('sendMessage', { chat_id: chatId, text: 'Sent to the client.' });
    }
    if (k === 'p') {
      c.awaiting = 'ckprice'; store.set(c.id, c);
      await api('sendMessage', { chat_id: c.id, text: MSG.ckAskPrice[lg] || MSG.ckAskPrice.en, parse_mode: 'HTML' });
      return api('sendMessage', { chat_id: chatId, text: 'Asked the client for the price. Their answer comes back here as a new check.' });
    }
    delete c.ck; store.set(c.id, c);
    return api('sendMessage', { chat_id: chatId, text: 'OK, nothing was sent. Reply to them yourself: tg://user?id=' + c.id });
  }

  async function goto(chatId, from, u, stepId, edit, extraVars) {
    const step = byId[stepId] || byId.error;
    if (stepId === 'menu') { u.answers = {}; u.keys = {}; }
    if (step.id === 'bres') u.lastKind = 'buy'; else if (step.id === 'rres') u.lastKind = 'rent';
    if (step.id === 'bres' || step.id === 'rres') {
      noteInt(u, 'searches', (step.id === 'bres' ? 'buy ' : 'rent ') + summaryFor(u, step.id === 'bres' ? ['b1', 'b2'] : ['rr1', 'rr2']));
      if (step.id === 'bres' && u.keys && u.keys.b1) { u.int.budget = u.keys.b1; } // English label, mapped to the CRM's budget bands
    }
    if (/^faq[1-5]$/.test(step.id) && byId.faq) noteInt(u, 'faq', (byId.faq.buttons.find((b) => b.to === step.id) || {}).l);
    if (step.id === 'leaddone' && u.keys && u.keys.lead2) { u.int = u.int || {}; u.int.timeline = u.keys.lead2; }
    u.awaiting = step.await || null;
    if (step.id === 'tourok' && hub && hub.bookTourHold && !isNick(u.id)) {
      const a = u.answers || {}, k = u.keys || {};
      const cal = await hub.bookTourHold({
        chatId: u.id,
        from,
        lang: String(u.lang || 'jp').toUpperCase(),
        modeLabel: k.tour || a.tour || 'Viewing',
        dayKey: k.tourday || a.tourday || 'Today',
        timeKey: k.tourtime || a.tourtime || 'Any time',
      }).catch(() => null);
      if (cal && cal.conflict) {
        const lg = u.lang || 'jp';
        const nextLine = Array.isArray(cal.nextOpen) && cal.nextOpen.length
          ? '\n\n<b>' + MSG.tourNextSlots[lg] + '</b>\n' + cal.nextOpen.map((x) => '▫️ ' + R.esc(x)).join('\n')
          : '';
        save(u);
        await api('sendMessage', {
          chat_id: chatId,
          text: MSG.tourConflict[lg] + nextLine,
          parse_mode: 'HTML',
          reply_markup: {
            inline_keyboard: [
              [{ text: MSG.tourChangeBtn[lg], callback_data: 'g:tourtime:4' }],
              [{ text: MSG.nickBtn[lg], url: contactUrl(lg) }],
              [{ text: MSG.menuBtn[lg], callback_data: 'm:menu' }],
            ],
          },
        });
        hubTrack(u, from, 'Tour conflict');
        return;
      }
      if (cal && cal.created) u._calNote = '[Tour - Pending] ' + (cal.date || '') + ' ' + (cal.slotLabel || '');
    }
    let stepOut = step;
    if (step.id === 'tourtime' && hub && hub.getTourAvailability) {
      const avail = await hub.getTourAvailability().catch(() => null);
      if (avail && avail.ok && Array.isArray(avail.days) && avail.days.length) {
        const dayKey = String((u.keys && u.keys.tourday) || u.answers.tourday || '').toLowerCase();
        const offset = /tomorrow/.test(dayKey) ? 1 : /today/.test(dayKey) ? 0 : -1;
        const matchDay = offset >= 0 ? avail.days.find((d) => d.offset === offset) : null;
        if (matchDay && Array.isArray(matchDay.openCodes)) {
          const openMap = { 0: '1000', 1: '1400', 2: '1700' };
          const filteredBtns = step.buttons.filter((b, idx) => idx > 2 || matchDay.openCodes.includes(openMap[idx]));
          if (filteredBtns.length >= 2 && filteredBtns.length < step.buttons.length) {
            const trCopy = {};
            Object.keys(step.tr || {}).forEach((lg) => {
              const orig = step.tr[lg];
              trCopy[lg] = {
                t: (orig.t || step.text) + '\n\n<i>' + (MSG.tourOpenNote[lg] || MSG.tourOpenNote.en) + '</i>',
                b: step.buttons.map((b, idx) => ({ idx, label: (orig.b && orig.b[idx]) || b.l })).filter((x) => filteredBtns.includes(step.buttons[x.idx])).map((x) => x.label),
              };
            });
            stepOut = Object.assign({}, step, { text: step.text + '\n\n<i>' + MSG.tourOpenNote.en + '</i>', buttons: filteredBtns, tr: trCopy });
          }
        }
      }
    }
    save(u);
    hubTrack(u, from, step.title || step.id);
    const shown = (step.id === 'bres' || step.id === 'rres') && await sendListings(chatId, u, step.id === 'bres' ? 'buy' : 'rent');
    await send(chatId, u, stepOut, Object.assign(varsFor(u, step.id), extraVars || {}), shown ? null : edit);
    await notifyNick(u, from, step);
    if (step.id === 'forgetdone') { store.delete(u.id); alerts.delete(u.id); if (crm) await crm.forget(u.id); } // the client asked to delete everything, the CRM row included
  }

  // tells every client who asked about a unit in the last 7 days that it is gone (used when an agent marks a unit sold)
  async function tellAskersGone(ref, name) {
    const st = state.get(ref) || {};
    const others = (st.askers || []).filter((x) => (clock() - Date.parse(x.at)) / DAY <= 7);
    for (const x of others) {
      const lg = x.lang || 'jp';
      await api('sendMessage', { chat_id: x.id, text: MSG.goneMsg[lg].replace('{name}', R.esc(name)), parse_mode: 'HTML', reply_markup: { inline_keyboard: [[{ text: MSG.nickBtn[lg], url: contactUrl(lg) }], [{ text: MSG.menuBtn[lg], callback_data: 'm:menu' }]] } });
    }
    return others.length;
  }
  // units already listed that look like the one an agent is adding: same project and floor and bedrooms, or the same net size
  async function findDuplicates(d) {
    const key = nk(d.name); if (!key) return [];
    const beds = String(d.beds === 0 || d.beds === undefined ? '' : d.beds);
    const same = (l) => nk(l.name) === key && ((l.floor && d.floor && String(l.floor) === String(d.floor) && String(l.beds || '') === beds) || (d.net && l.net && Math.abs(d.net - l.net) < 0.5 && String(l.beds || '') === beds));
    return (await rawListings()).filter(same).slice(0, 3).map((l) => ({ id: l.id, name: l.name, floor: l.floor, price: l.type === 'rent' ? l.rent : l.price }));
  }
  // Nick marks any unit (from the Sheet, the website or an agent) as gone with "SOLD REF"
  async function markUnavailable(ref) {
    const l = (await baseListings()).find((x) => x.id.toLowerCase() === String(ref).toLowerCase());
    if (!l) return null;
    const st = state.get(l.id) || {};
    state.set(l.id, Object.assign({}, st, { status: 'unavailable', at: new Date(clock()).toISOString(), prev: { status: st.status, at: st.at } }));
    ops.closeRef(l.id);
    return { name: l.name, told: await tellAskersGone(l.id, l.name) };
  }
  agentArea = createAgentArea({ api, nickId, clock, esc: R.esc, L, places, lineUrl: LINE, findUserByUsername, channels: channels || [],
    data: agentData || (() => { const ag = {}, un = {}; let seq = 0; return { getAgent: (k) => ag[String(k)], setAgent: (k, v) => { ag[String(k)] = v; }, deleteAgent: (k) => { delete ag[String(k)]; }, allAgents: () => Object.keys(ag).map((k) => ag[k]),
      getUnit: (k) => un[k], setUnit: (k, v) => { un[k] = v; }, allUnits: () => Object.keys(un).map((k) => un[k]), nextSeq: () => ++seq }; })(),
    getUser: (from) => user(from), saveUser: (u) => save(u), listingText: (l, lang) => listingText(l, lang), tellAskersGone,
    track: (type, d) => ops.track(type, d), translate: translate || null, later, botLink, availLine: MSG.avail.jp, findDuplicates, markUnavailable,
    reopen: (ref) => { const st = state.get(ref); if (st && st.status === 'unavailable') state.set(ref, Object.assign({}, st, { status: 'available', at: new Date(clock()).toISOString(), prev: { status: st.status, at: st.at } })); } });

  // Nick's buttons on a listing inquiry: v:<a|n|c|u>:<ref>[:<client id>]. Only Nick can use them.
  async function handleVerdict(cb) {
    if (!isNick(cb.from.id)) return;
    const [, act, ref, clientId] = (cb.data || '').split(':');
    const listing = (await rawListings()).find((x) => x.id === ref);
    const name = R.esc(listing ? listing.name : ref);
    const lineKb = (lang) => ({ inline_keyboard: [[{ text: MSG.nickBtn[lang], url: contactUrl(lang) }]] });
    const st = state.get(ref) || {};
    const asker = (st.askers || []).find((x) => String(x.id) === String(clientId));
    const lang = (asker && asker.lang) || (store.get(clientId) || {}).lang || 'jp';
    const tellNick = (text, kb) => api('sendMessage', Object.assign({ chat_id: nickId, text, parse_mode: 'HTML' }, kb ? { reply_markup: kb } : {}));
    const at = new Date(clock()).toISOString();
    if (act === 'c' || act === 'a' || act === 'n') ops.askClosed(ref, clientId);
    if (act === 'c') {
      await api('sendMessage', { chat_id: clientId, text: MSG.checkingMsg[lang] });
      return tellNick('Holding message sent to the client for ' + R.esc(ref) + '.');
    }
    if (act === 'a') {
      state.set(ref, Object.assign({}, st, { status: 'available', at, prev: { status: st.status, at: st.at } }));
      await api('sendMessage', { chat_id: clientId, text: MSG.availableMsg[lang].replace('{name}', name), parse_mode: 'HTML', reply_markup: lineKb(lang) });
      return tellNick('<b>' + R.esc(ref) + '</b> marked Available, checked today. The 30 day clock starts again.');
    }
    if (act === 'n') {
      state.set(ref, Object.assign({}, st, { status: 'unavailable', at, prev: { status: st.status, at: st.at } }));
      const others = (st.askers || []).filter((x) => (clock() - Date.parse(x.at)) / DAY <= 7);
      const kb = (l) => ({ inline_keyboard: [[{ text: MSG.nickBtn[l], url: contactUrl(l) }], [{ text: MSG.menuBtn[l], callback_data: 'm:menu' }]] });
      let told = 0;
      for (const x of others) { await api('sendMessage', { chat_id: x.id, text: MSG.goneMsg[x.lang || 'jp'].replace('{name}', name), parse_mode: 'HTML', reply_markup: kb(x.lang || 'jp') }); if (String(x.id) !== String(clientId)) told++; }
      if (!others.some((x) => String(x.id) === String(clientId))) await api('sendMessage', { chat_id: clientId, text: MSG.goneMsg[lang].replace('{name}', name), parse_mode: 'HTML', reply_markup: kb(lang) });
      const posts = agentArea && agentArea.markGone ? await agentArea.markGone(ref) : null; // a unit this bot posted: its channel posts show 🔴 掲載終了
      return tellNick('<b>' + R.esc(ref) + '</b> is now hidden from every client. ' + told + ' other client(s) who asked in the last 7 days were told.' + (posts !== null ? (posts ? '\n' + posts + ' channel post(s) now show 🔴 no longer available.' : '') : '\nPlease also set it to Sold or Rented in the Sheet or on the website.'), { inline_keyboard: [[{ text: 'Undo', callback_data: 'v:u:' + ref }]] });
    }
    if (act === 'u') {
      const prev = st.prev;
      const next = Object.assign({}, st); delete next.prev;
      if (prev && prev.status) { next.status = prev.status; next.at = prev.at; } else { delete next.status; delete next.at; }
      state.set(ref, next);
      const back = agentArea && agentArea.undoGone ? await agentArea.undoGone(ref) : null;
      return tellNick('<b>' + R.esc(ref) + '</b> is back to how it was before your last tap.' + (back ? ' ' + back + ' channel post(s) restored.' : ''));
    }
  }

  async function sendPriceDrop(clientId, lang, l, old) {
    const now = l.type === 'buy' ? l.price : l.rent, pct = Math.round(((old - now) / old) * 100);
    const head = MSG.dropHead[lang] + '\n<b>' + fmtUsd(old) + ' → ' + fmtUsd(now) + '</b> (-' + pct + '%)';
    return api('sendMessage', Object.assign({ chat_id: clientId }, composeListings([l], lang, head).body));
  }
  // a link such as t.me/Nick_Cambodia_Bot?start=TS5-5008 opens that unit directly (for LINE, Instagram and channel posts)
  function sendMedia(chatId, media) {
    const items = (media || []).slice(0, 10);
    if (!items.length) return Promise.resolve(null);
    if (items.length === 1) return items[0].t === 'video' ? api('sendVideo', { chat_id: chatId, video: items[0].id }) : api('sendPhoto', { chat_id: chatId, photo: items[0].id });
    return api('sendMediaGroup', { chat_id: chatId, media: items.map((x) => ({ type: x.t === 'video' ? 'video' : 'photo', media: x.id })) });
  }
  async function showRef(chatId, from, u, ref) {
    const l = (await loadListings(from.id)).find((x) => x.id.toLowerCase() === ref.toLowerCase());
    if (!isNick(u.id)) ops.track('deeplink', { ref });
    if (!(u.int && u.int.from)) { u.int = u.int || {}; u.int.from = 'unit link ' + ref; save(u); }
    if (!l) return api('sendMessage', { chat_id: chatId, text: MSG.refGone[u.lang], reply_markup: { inline_keyboard: [[{ text: MSG.menuBtn[u.lang], callback_data: 'm:menu' }]] } });
    // a unit opened from a channel link shows its photos first, then the card with the buttons
    if (l.media && l.media.length) { ops.track('photos', { ref: l.id }); await sendMedia(chatId, l.media); }
    const body = composeListings([l], u.lang, MSG.refHead[u.lang]).body;
    body.reply_markup.inline_keyboard = body.reply_markup.inline_keyboard.filter((row) => !row.some((b) => /^ph:/.test(b.callback_data || '')));
    body.reply_markup.inline_keyboard.push([{ text: MSG.menuBtn[u.lang], callback_data: 'm:menu' }]);
    return api('sendMessage', Object.assign({ chat_id: chatId }, body));
  }
  // The free guide (cover, the 5 FAQ pages, contacts) as a PDF in the chat. Japanese clients get the Japanese guide,
  // everyone else the English one (the Khmer FAQ is not approved yet). Nick hears about it once, and the client becomes a CRM row.
  // A guide Nick sent to the bot himself (caption /setguide jp or /setguide en, for example the full Japanese condo report)
  // wins over the small built guide. Telegram keeps the file, so a big PDF is no problem and it is never put on a public website.
  const gmem = {};
  const guides = guideStore || { get: (k) => gmem[k], set: (k, v) => { gmem[k] = v; } };
  const cleanGuideTitle = (t) => String(t || '').replace(/\s*[|·\-–]\s*(Property Hub Cambodia|PHC).*$/gi, '').trim();
  async function sendGuide(chatId, from, u) {
    if (!u.lang) u.lang = 'jp';
    const first = !(u.int && u.int.guide);
    u.int = u.int || {}; u.int.guide = new Date(clock()).toISOString().slice(0, 10); save(u);
    const own = guides.get(u.lang === 'jp' ? 'jp' : 'en');
    const file = own ? own.fileId : MEDIA_BASE + 'faq/' + (u.lang === 'jp' ? GUIDE.jp : GUIDE.en);
    const faqLabel = u.lang === 'jp' ? 'よくある質問' : u.lang === 'kh' ? 'សំណួរញឹកញាប់' : 'Common questions';
    const safeTitle = own ? (cleanGuideTitle(own.title) || (u.lang === 'jp' ? 'カンボジア投資ガイド 2026' : 'Cambodia Condo Guide 2026')) : '';
    const cap = own ? '<b>' + R.esc(safeTitle) + '</b>\n' + MSG.guideAsk[u.lang] : MSG.guideCap[u.lang];
    const kb = { inline_keyboard: [[{ text: MSG.nickBtn[u.lang], url: contactUrl(u.lang) }], [{ text: faqLabel, callback_data: 'g:more:0' }], [{ text: MSG.menuBtn[u.lang], callback_data: 'm:menu' }]] };
    const r = await api('sendDocument', { chat_id: chatId, document: file, caption: cap, parse_mode: 'HTML', reply_markup: kb });
    if (!r || r.ok === false) await api('sendMessage', { chat_id: chatId, text: MSG.guideCap[u.lang] + '\n' + MEDIA_BASE + 'faq/' + (u.lang === 'jp' ? GUIDE.jp : GUIDE.en), parse_mode: 'HTML', reply_markup: kb });
    if (isNick(u.id) || !first) return;
    ops.track('guide', { lang: u.lang });
    if (nickId) {
      await api('sendMessage', { chat_id: nickId, parse_mode: 'HTML', disable_web_page_preview: true, text: ['<b>Guide sent</b>' + (isTester(u.id) ? ' <i>(tester account)</i>' : ''),
        'Client: ' + R.esc(nameOf(from)) + (from.username ? ' (@' + R.esc(from.username) + ')' : '') + ' (' + u.id + ')', 'Language: ' + String(u.lang).toUpperCase()]
        .concat(interestLines(u).filter((x) => !/^Guide sent/.test(x)), ['Open chat: tg://user?id=' + u.id]).join('\n') });
    }
    await toCrm(u, from, 'Guide sent (' + (u.lang === 'jp' ? 'Japanese' : 'English') + ' PDF)');
  }

  // The channel button 似た物件を探す (t.me/...?start=sim_REF): the client has seen the post and its photos, so the bot shows
  // that unit's card and up to 3 similar units (same sale or rent, price within 25%, same area first), no photos again.
  async function showSimilar(chatId, from, u, ref) {
    const all = await loadListings(from.id);
    const l = all.find((x) => x.id.toLowerCase() === ref.toLowerCase());
    if (!isNick(u.id)) ops.track('deeplink', { ref, similar: true });
    if (!(u.int && u.int.from)) { u.int = u.int || {}; u.int.from = 'channel post ' + ref; save(u); }
    if (!l) return api('sendMessage', { chat_id: chatId, text: MSG.refGone[u.lang], reply_markup: { inline_keyboard: [[{ text: MSG.menuBtn[u.lang], callback_data: 'm:menu' }]] } });
    const price = (x) => (x.type === 'rent' ? x.rent : x.price) || 0, p0 = price(l);
    // the same flat listed twice (the Sheet and an agent, for example) is not a "similar" unit
    const same = (x) => nk(x.name) === nk(l.name) && ((x.floor && l.floor && String(x.floor) === String(l.floor) && String(x.beds || '') === String(l.beds || '')) || (x.net && l.net && Math.abs(x.net - l.net) < 0.5));
    const near = all.filter((x) => x.id !== l.id && !same(x) && x.type === l.type && p0 && price(x) && Math.abs(price(x) - p0) / p0 <= 0.25)
      .sort((a, b) => ((a.district === l.district ? 0 : 1) - (b.district === l.district ? 0 : 1)) || (Math.abs(price(a) - p0) - Math.abs(price(b) - p0))).slice(0, 3);
    const body = composeListings([l].concat(near), u.lang, MSG.simHead[u.lang]).body;
    if (!near.length) body.text += '\n\n' + MSG.simNone[u.lang];
    // the unit's own photos are in the channel already; the photo buttons stay for the similar units
    body.reply_markup.inline_keyboard = body.reply_markup.inline_keyboard.filter((row) => !row.some((b) => b.callback_data === 'ph:' + l.id));
    body.reply_markup.inline_keyboard.push([{ text: MSG.menuBtn[u.lang], callback_data: 'm:menu' }]);
    return api('sendMessage', Object.assign({ chat_id: chatId }, body));
  }

  async function runOps() {
    let n = 0;
    n += await ops.runSla(); n += await ops.runDigest(); n += await ops.runPriceDrops(sendPriceDrop);
    return n;
  }

  // Ask about a unit: Nick gets the card with Available / Not available, the client a short answer (late: the client already had it from the backup)
  async function askAbout(chatId, from, u, l, late) {
    noteInt(u, 'asks', l.id);
    save(u);
    const st = state.get(l.id) || {};
    st.askers = (st.askers || []).filter((x) => x.id !== u.id).concat([{ id: u.id, lang: u.lang, at: new Date(clock()).toISOString() }]).slice(-50);
    state.set(l.id, st);
    if (!isNick(u.id)) { ops.track('ask', { ref: l.id }); ops.askOpened(l.id, u.id, l.name, nameOf(from) + (from.username ? ' (@' + from.username + ')' : '')); }
    if (nickId) {
      const rent = l.type === 'rent';
      await api('sendMessage', { chat_id: nickId, text: '<b>Listing interest</b>' + (late ? ' <i>(asked while the Mac was off)</i>' : '') + (isNick(u.id) ? ' <i>(your own test)</i>' : isTester(u.id) ? ' <i>(tester account)</i>' : '') + '\nClient: ' + R.esc(nameOf(from)) + (from.username ? ' (@' + R.esc(from.username) + ')' : '') + ' (' + u.id + ')\nListing: ' + R.esc(l.id + ' ' + l.name) + (areaText(l) ? ', ' + R.esc(areaText(l)) : '') + ', ' + fmtUsd(rent ? l.rent : l.price) + (rent ? '/month' : '') + interestLines(u).map((x) => '\n' + x).join('') + '\nOpen chat: tg://user?id=' + u.id, parse_mode: 'HTML', disable_web_page_preview: true,
        reply_markup: { inline_keyboard: [[{ text: 'Available', callback_data: 'v:a:' + l.id + ':' + u.id }, { text: 'Not available', callback_data: 'v:n:' + l.id + ':' + u.id }], [{ text: 'Checking now', callback_data: 'v:c:' + l.id + ':' + u.id }]] } });
    }
    const done = late ? null : await api('sendMessage', { chat_id: chatId, text: MSG.askDone[u.lang], reply_markup: { inline_keyboard: [[{ text: MSG.nickBtn[u.lang], url: contactUrl(u.lang) }]] } });
    await toCrm(u, from, 'Asked about ' + l.id + ' ' + l.name + ', ' + fmtUsd(l.type === 'rent' ? l.rent : l.price) + (l.type === 'rent' ? '/month' : ''), { interestedIn: l.id + ' ' + l.name });
    return done;
  }
  async function showPhotos(chatId, from, ref) {
    const l = (await loadListings(from.id)).find((x) => x.id === ref);
    if (!l || !l.media || !l.media.length) return;
    ops.track('photos', { ref: l.id });
    const items = l.media.slice(0, 10);
    if (items.length === 1) return items[0].t === 'video' ? api('sendVideo', { chat_id: chatId, video: items[0].id }) : api('sendPhoto', { chat_id: chatId, photo: items[0].id });
    return api('sendMediaGroup', { chat_id: chatId, media: items.map((x) => ({ type: x.t === 'video' ? 'video' : 'photo', media: x.id })) });
  }
  async function showCompare(chatId, from, u, refs) {
    const ids = refs.slice(0, 3), all = await loadListings(from.id);
    const picked = ids.map((id) => all.find((x) => x.id === id)).filter(Boolean);
    if (picked.length < 2) return api('sendMessage', { chat_id: chatId, text: MSG.refGone[u.lang || 'jp'] });
    if (!u.lang) u.lang = 'jp';
    if (!isNick(u.id)) ops.track('compare');
    return api('sendMessage', { chat_id: chatId, text: compareText(picked, u.lang, { fmtUsd, esc: R.esc, areaText }), parse_mode: 'HTML', disable_web_page_preview: true,
      reply_markup: { inline_keyboard: picked.map((l) => [{ text: MSG.ask[u.lang].replace('{id}', l.id), callback_data: 'q:' + l.id }]) } });
  }
  async function handleCallback(cb) {
    const from = cb.from, data = cb.data || '', msg = cb.message;
    if (data.startsWith('hu:')) {
      if (!isNick(from.id)) return api('answerCallbackQuery', { callback_query_id: cb.id, text: 'Admin only', show_alert: true });
      const [, slug, unitCode, nextStatus] = data.split(':');
      const res = hub && hub.setUnitStatus ? await hub.setUnitStatus({ chatId: from.id, slug, unitCode, status: nextStatus }).catch(() => null) : null;
      if (!res || !res.ok || !res.unit) {
        return api('answerCallbackQuery', { callback_query_id: cb.id, text: 'Could not update Google Sheet.', show_alert: true });
      }
      await api('answerCallbackQuery', { callback_query_id: cb.id, text: unitCode + ' set to ' + nextStatus });
      if (msg) {
        const u = user(from);
        const card = buildSheetUnitCard(res.unit, u.lang || 'jp', true);
        if (msg.photo) {
          await api('editMessageCaption', { chat_id: msg.chat.id, message_id: msg.message_id, caption: card.text, parse_mode: 'HTML', reply_markup: card.reply_markup });
        } else {
          await api('editMessageText', { chat_id: msg.chat.id, message_id: msg.message_id, text: card.text, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: card.reply_markup });
        }
      }
      return;
    }
    await api('answerCallbackQuery', { callback_query_id: cb.id });
    if (!msg) return;
    const chatId = msg.chat.id, u = user(from);
    if (data === 'pj:menu') {
      if (!u.lang) u.lang = 'jp';
      save(u);
      const card = buildProjectsMenuCard(u.lang);
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      if (!r || !r.ok) return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return r;
    }
    if (data.startsWith('pj:view:')) {
      const slug = data.slice(8);
      if (!u.lang) u.lang = 'jp';
      save(u);
      const sum = hub && hub.getProjectsSummary ? await hub.getProjectsSummary().catch(() => null) : null;
      const stats = sum && sum.ok && sum.projects ? sum.projects[slug] : null;
      const card = buildProjectDetailCard(slug, u.lang, stats);
      hubTrack(u, from, 'Project: ' + slug);
      const plainLen = card.text.replace(/<[^>]+>/g, '').length;
      if (card.heroPhoto && plainLen <= 1000) {
        const pr = await api('sendPhoto', { chat_id: chatId, photo: 'local://' + card.heroPhoto, caption: card.text, parse_mode: 'HTML', reply_markup: card.reply_markup });
        if (pr && pr.ok !== false) return pr;
      }
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, { text: card.text, reply_markup: card.reply_markup }));
      if (!r || !r.ok) return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, { text: card.text, reply_markup: card.reply_markup }));
      return r;
    }

    if (data.startsWith('pj:sheets:')) {
      const slug = data.slice(10);
      if (!u.lang) u.lang = 'jp';
      const p = PROJECTS[slug] || PROJECTS.ts9;
      const sheets = projEngine.getPriceListPhotos(slug);
      hubTrack(u, from, 'Price Sheets: ' + slug);
      if (sheets.length === 0) {
        const vipUrl = 'https://www.nickcambodia.com/vip-desk/?project=' + encodeURIComponent(slug);
        return api('sendMessage', {
          chat_id: chatId,
          parse_mode: 'HTML',
          text: '<b>' + R.esc(p.title) + '</b>\n\n' + (u.lang === 'jp' ? '最新の価格表はVIP Deskでご覧いただけます。' : 'View the latest developer price sheets on VIP Desk.'),
          reply_markup: { inline_keyboard: [[{ text: u.lang === 'jp' ? 'VIP Deskで開く ↗' : 'Open VIP Desk ↗', url: vipUrl }], [{ text: u.lang === 'jp' ? 'プロジェクト詳細' : '« Back to Project', callback_data: 'pj:view:' + slug }]] },
        });
      }
      let lastRes = null;
      for (let i = 0; i < sheets.length; i++) {
        const isLast = i === sheets.length - 1;
        const cap = projEngine.getSheetCaption
          ? projEngine.getSheetCaption(sheets[i], u.lang, p.title, i, sheets.length)
          : '<b>' + R.esc(p.title.split(' · ')[0]) + ' · ' + (u.lang === 'jp' ? '公式価格表' : 'DEVELOPER PRICE SHEET') + (sheets.length > 1 ? ' (' + (i + 1) + '/' + sheets.length + ')' : '') + '</b>';
        const payload = { chat_id: chatId, photo: 'local://' + sheets[i], caption: cap, parse_mode: 'HTML' };
        if (isLast) {
          payload.reply_markup = { inline_keyboard: [[{ text: u.lang === 'jp' ? 'プロジェクト詳細に戻る' : '« Back to Project', callback_data: 'pj:view:' + slug }], [{ text: u.lang === 'jp' ? 'プロジェクト一覧' : 'All Projects', callback_data: 'pj:menu' }]] };
        }
        lastRes = await api('sendPhoto', payload);
      }
      return lastRes;
    }

    if (data.startsWith('pj:units:')) {
      const slug = data.slice(9);
      if (!u.lang) u.lang = 'jp';
      save(u);
      const sum = hub && hub.getProjectsSummary ? await hub.getProjectsSummary().catch(() => null) : null;
      const stats = sum && sum.ok && sum.projects ? sum.projects[slug] : null;
      const card = buildProjectUnitsBrowserCard(slug, u.lang, stats);
      hubTrack(u, from, 'Project Units: ' + slug);
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      if (!r || !r.ok) return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return r;
    }
    async function resolveUnit(slug, unitCode) {
      const found = hub && hub.lookupUnit ? await hub.lookupUnit(unitCode, slug).catch(() => null) : null;
      const hubMatch = (found && found.ok && found.matches && found.matches[0]) || null;
      const rich = projEngine.findUnit(slug, unitCode, hubMatch);
      return { hubMatch, unit: (rich && rich.unit) || hubMatch };
    }
    if (data.startsWith('pj:pick:')) {
      const [, , slug, unitCode] = data.split(':');
      if (!u.lang) u.lang = 'jp';
      const { unit: picked } = await resolveUnit(slug, unitCode);
      if (picked) {
        const card = buildSheetUnitCard(picked, u.lang, isNick(from.id), true);
        hubTrack(u, from, 'Unit: ' + slug + ' ' + unitCode);
        return sendUnitCard(chatId, card);
      }
      return;
    }
    if (data.startsWith('qtpdf:') || data.startsWith('qtimg:')) {
      const isPdf = data.startsWith('qtpdf:');
      const [, slug, unitCode] = data.split(':');
      if (!u.lang) u.lang = 'jp';
      const { hubMatch, unit: picked } = await resolveUnit(slug, unitCode);
      if (!picked) return;
      const lang = u.lang;
      const isJP = lang === 'jp';
      const clientName = nameOf(from);
      try {
        const gen = isPdf
          ? await projEngine.generateQuotationPdf(slug, unitCode, { clientName, lang, hubMatch })
          : await projEngine.generateQuotationImage(slug, unitCode, { clientName, lang, hubMatch });
        hubTrack(u, from, (isPdf ? 'PDF Quote: ' : 'Img Quote: ') + slug + ' ' + unitCode);
        const projMeta = PROJECTS[slug] || PROJECTS.ts9;
        const projTitle = ((gen.project && gen.project.name) || projMeta.title.split(' · ')[0]).replace(/\s*\(.*\)/, '').toUpperCase();
        const calc = gen.calc || projEngine.calculateSchedule(slug, picked, gen.project);
        const bedLbl = isJP ? (picked.beds || 1) + 'LDK' : (picked.beds || 1) + ' Bed';
        const sizeLbl = picked.gross > 0 ? picked.gross + ' sqm (' + (isJP ? '総面積' : 'Gross') + ')' : 'See floor plan';
        const handoverLbl = (projMeta && projMeta.handover) || 'Q4 2027';
        const discParts = [calc.discountPercent > 0 ? calc.discountPercent + '% Off' : '', picked.rebate > 0 ? fmtUsd(picked.rebate) + ' Rebate' : ''].filter(Boolean).join(' + ');
        const discRow = calc.discountAmount > 0
          ? '▫️ <b>' + (isJP ? '割引・特典' : 'Discount') + ':</b> ' + fmtUsd(calc.discountAmount) + (isJP ? ' 割引' : ' Saved') + (discParts ? ' (' + discParts + ')' : '') + '\n'
          : '';
        const cap = '<b>' + R.esc(projTitle) + ' · UNIT ' + R.esc(picked.unitCode) + '</b>\n\n'
          + '<b>' + (isJP ? '公式お見積書ファイル:' : 'Official Quotation File:') + '</b>\n'
          + '▫️ <b>' + (isJP ? '間取り' : 'Layout') + ':</b> ' + R.esc(bedLbl) + '\n'
          + '▫️ <b>' + (isJP ? '面積' : 'Size') + ':</b> ' + R.esc(sizeLbl) + '\n'
          + '▫️ <b>' + (isJP ? '引き渡し' : 'Handover') + ':</b> ' + R.esc(handoverLbl) + '\n'
          + '▫️ <b>' + (isJP ? '最終価格' : 'Final Price') + ':</b> ' + fmtUsd(calc.netPrice) + ' USD\n'
          + discRow;
        const projDisplay = ((gen.project && gen.project.name) || projMeta.title.split(' · ')[0]).replace(/\s*\(.*\)/, '');
        const kb = [
          [{ text: (MSG.nickBtn[lang] || MSG.nickBtn.en) + ' ↗', url: contactUrl(lang) }],
          [{ text: isJP ? '« ' + projDisplay + 'に戻る' : '« Back to ' + projDisplay, callback_data: 'pj:view:' + slug }],
          [{ text: isJP ? 'お支払いスケジュール' : 'Payment Schedule', callback_data: 'qt:' + slug + ':' + picked.unitCode }],
        ];
        if (isPdf) {
          return api('sendDocument', { chat_id: chatId, document: 'local://' + gen.path, caption: cap, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
        }
        return api('sendPhoto', { chat_id: chatId, photo: 'local://' + gen.path, caption: cap, parse_mode: 'HTML', reply_markup: { inline_keyboard: kb } });
      } catch (e) {
        if (onError) onError(e);
        const fallback = buildUnitQuotationCard(picked, lang);
        return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, fallback));
      }
    }
    if (data.startsWith('qt:')) {
      const [, slug, unitCode, spaPick] = data.split(':');
      if (!u.lang) u.lang = 'jp';
      const { hubMatch, unit: picked } = await resolveUnit(slug, unitCode);
      if (picked) {
        hubTrack(u, from, 'Payment schedule: ' + slug + ' ' + unitCode + (spaPick ? ' ' + spaPick + '%' : ''));
        return sendScheduleFile(chatId, Object.assign({ slug }, picked), u.lang, spaPick, hubMatch);
      }
      return;
    }
    if (data === 'ex:home') {
      if (!u.lang) u.lang = 'jp';
      const card = buildExploreCard(u.lang);
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return (r && r.ok) ? r : api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
    if (data === 'ex:match') {
      if (!u.lang) u.lang = 'jp';
      const card = buildExploreBudgetCard(u.lang);
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return (r && r.ok) ? r : api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
    if (data.startsWith('ex:bg:')) {
      if (!u.lang) u.lang = 'jp';
      const card = buildExploreBedsCard(u.lang, data.slice(6));
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return (r && r.ok) ? r : api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
    if (data.startsWith('ex:bd:')) {
      if (!u.lang) u.lang = 'jp';
      const [, , bg, beds] = data.split(':');
      hubTrack(u, from, 'Explore match: ' + bg + ' ' + beds);
      const card = buildExploreResultsCard(u.lang, bg, beds);
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return (r && r.ok) ? r : api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
    if (data === 'ex:buy') { if (!u.lang) u.lang = 'jp'; return goto(chatId, from, u, 'b1', msg); }
    if (data === 'ex:rent') { if (!u.lang) u.lang = 'jp'; return goto(chatId, from, u, 'rr1', msg); }
    if (data === 'ol:start') {
      if (!u.lang) u.lang = 'jp';
      const card = buildOwnerStep1Card(u.lang);
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return (r && r.ok) ? r : api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
    if (data.startsWith('ol:goal:')) {
      if (!u.lang) u.lang = 'jp';
      const card = buildOwnerStep2Card(u.lang, data.slice(8));
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return (r && r.ok) ? r : api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
    if (data.startsWith('ol:proj:')) {
      if (!u.lang) u.lang = 'jp';
      const [, , proj, goal] = data.split(':');
      const card = buildOwnerStep3Card(u.lang, goal, proj);
      const r = await api('editMessageText', Object.assign({ chat_id: chatId, message_id: msg.message_id, parse_mode: 'HTML', disable_web_page_preview: true }, card));
      return (r && r.ok) ? r : api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
    if (data.startsWith('ol:bed:')) {
      if (!u.lang) u.lang = 'jp';
      const [, , bedCode, projCode, goalCode] = data.split(':');
      const isJP = u.lang === 'jp';
      const projMap = isJP ? { TS: 'Time Square シリーズ', MV: 'Mekong View シリーズ', BKK: 'BKK1 / 桑園エリア', OTHER: 'その他プノンペン市内' } : { TS: 'Time Square Series', MV: 'Mekong View Series', BKK: 'BKK1 / Chamkarmon', OTHER: 'Other Phnom Penh' };
      const goalMap = isJP ? { sell: 'コンドミニアム売却', rent: '賃貸募集' } : { sell: 'Sell My Condo', rent: 'Rent My Condo' };
      const bedMap = isJP ? { '1BR': '1LDK / スタジオ (30から50㎡)', '2BR': '2LDK (55から80㎡)', '3BR': '3LDK以上 (90㎡以上)' } : { '1BR': 'Studio / 1 Bed (30 to 50 sqm)', '2BR': '2 Bedrooms (55 to 80 sqm)', '3BR': '3+ Bedrooms (90+ sqm)' };
      const gLbl = goalMap[goalCode] || goalMap.sell, pLbl = projMap[projCode] || projMap.TS, bLbl = bedMap[bedCode] || bedMap['1BR'];
      const confirm = isJP
        ? '✅ <b>物件掲載のお申し込みを受け付けました</b>\n\n▫️ <b>目的：</b>' + R.esc(gLbl) + '\n▫️ <b>プロジェクト：</b>' + R.esc(pLbl) + '\n▫️ <b>間取り：</b>' + R.esc(bLbl) + '\n\n<blockquote>Nickが近隣相場を確認し、1営業日以内にご連絡いたします。</blockquote>'
        : '✅ <b>Property intake received</b>\n\n▫️ <b>Goal:</b> ' + R.esc(gLbl) + '\n▫️ <b>Project:</b> ' + R.esc(pLbl) + '\n▫️ <b>Layout:</b> ' + R.esc(bLbl) + '\n\n<blockquote>Nick will review market pricing and reply within 1 business day.</blockquote>';
      const kb = [[{ text: MSG.nickBtn[u.lang] || MSG.nickBtn.en, url: contactUrl(u.lang) }], [{ text: MSG.menuBtn[u.lang] || MSG.menuBtn.en, callback_data: 'm:menu' }]];
      await api('editMessageText', { chat_id: chatId, message_id: msg.message_id, text: confirm, parse_mode: 'HTML', disable_web_page_preview: true, reply_markup: { inline_keyboard: kb } });
      if (!isNick(u.id)) {
        ops.track('lead');
        noteInt(u, 'asks', gLbl + ': ' + pLbl);
        if (nickId) {
          await api('sendMessage', { chat_id: nickId, parse_mode: 'HTML', text: '<b>New Owner Listing Intake</b>\nClient: ' + R.esc(nameOf(from)) + ' (' + u.id + ')\nGoal: ' + R.esc(gLbl) + '\nProject: ' + R.esc(pLbl) + '\nLayout: ' + R.esc(bLbl) + '\nOpen chat: tg://user?id=' + u.id });
        }
        await toCrm(u, from, 'Owner listing intake (' + gLbl + ' · ' + pLbl + ' · ' + bLbl + ')');
        hubTrack(u, from, 'Owner intake: ' + projCode + ' ' + goalCode);
      }
      return;
    }
    if (data.startsWith('l:')) {
      const lang = data.slice(2);
      if (R.LANGS.includes(lang)) {
        u.lang = lang;
        // the ☰ menu follows the language picked here, not the language of the client's Telegram app
        const set = await api('setMyCommands', { commands: commandList(lang), scope: { type: 'chat', chat_id: chatId } });
        if (set && set.ok) u.menuV = MENU_V;
        if (u.pendingRef) { const r = u.pendingRef; delete u.pendingRef; save(u); return guideLink(r) ? openGuide(chatId, from, u, r) : /^sim_/i.test(r) ? showSimilar(chatId, from, u, r.slice(4)) : showRef(chatId, from, u, r); }
        return goto(chatId, from, u, 'menu', msg);
      }
      return;
    }
    if (data.startsWith('q:')) {
      const l = (await loadListings(from.id)).find((x) => x.id === data.slice(2));
      if (!l) return;
      if (!u.lang) u.lang = 'jp';
      return askAbout(chatId, from, u, l, false);
    }
    if (data === 'gd:get') return sendGuide(chatId, from, u);
    if (data === 'es:nosize') { if (!u.calc || !u.calc.rent) return goto(chatId, from, u, 'calc1'); u.calc.size = 0; return showEstimate(chatId, from, u); }
    if (/^ek:[spx]:\d+$/.test(data)) { if (isNick(from.id)) return ckAction(chatId, data); return; }
    if (/^(aw|am|ac|ak|ua|ur|uc|uw|pn|pa|pr|wp|wx|rp):/.test(data)) { if (await agentArea.handleCallback(cb, u)) return; }
    if (data.startsWith('ph:')) return showPhotos(chatId, from, data.slice(3));
    if (data.startsWith('cmp:')) return showCompare(chatId, from, u, data.slice(4).split(','));
    if (data === 'al:on') {
      if (!u.lang) u.lang = 'jp';
      save(u);
      if (!(await setAlert(u))) return;
      if (!isNick(u.id)) ops.track('alert_on');
      return api('sendMessage', { chat_id: chatId, text: MSG.alertOn[u.lang], reply_markup: { inline_keyboard: [[{ text: MSG.alertStopBtn[u.lang], callback_data: 'al:off' }]] } });
    }
    if (data === 'al:off') {
      if (!u.lang) u.lang = 'jp';
      const had = !!alerts.get(u.id); alerts.delete(u.id); save(u);
      return api('sendMessage', { chat_id: chatId, text: (had ? MSG.alertOff : MSG.alertNone)[u.lang] });
    }
    if (data === 'al:keep') {
      const a = alerts.get(u.id); if (!a) return;
      alerts.set(u.id, Object.assign({}, a, { createdAt: new Date(clock()).toISOString(), askedAt: '' }));
      return api('sendMessage', { chat_id: chatId, text: MSG.alertOn[a.lang || 'jp'], reply_markup: { inline_keyboard: [[{ text: MSG.alertStopBtn[a.lang || 'jp'], callback_data: 'al:off' }]] } });
    }
    if (data === 'm:menu') { if (!u.lang) u.lang = 'jp'; return goto(chatId, from, u, 'menu', msg); }
    if (data.startsWith('v:')) return handleVerdict(cb);
    if (!data.startsWith('g:')) return;
    const [, fromId, idx] = data.split(':');
    const step = byId[fromId], btn = step && step.buttons[Number(idx)];
    if (!btn || !btn.to) return;
    if (!u.lang) u.lang = 'jp';
    // remember what the client chose, except for Back, Main menu and Cancel; the typed-area screen answers for its parent step
    if (!/^(back|main menu|cancel|language)/i.test(btn.l)) {
      const k = fromId.replace(/other$/, '');
      u.answers[k] = R.labelOf(step, Number(idx), u.lang);
      (u.keys = u.keys || {})[k] = btn.l; // English label, used to match listings whatever the client's language
    }
    return goto(chatId, from, u, btn.to, msg);
  }

  async function handleMessage(m) {
    const from = m.from, chatId = m.chat.id;
    if (m.chat.type !== 'private') return; // the bot only talks in private chats
    const text = (m.text || '').trim();
    const existed = !!store.get(from.id);
    const u = user(from);
    if (!existed && !isNick(u.id)) ops.track('new');
    const cmd = text.startsWith('/') ? text.split(/\s+/)[0].split('@')[0].toLowerCase() : '';
    // Nick sets the guide PDF: send the file to the bot with the caption /setguide jp (or /setguide en)
    if (isNick(from.id) && m.document && /^\/setguide\b/i.test(m.caption || '')) {
      const lg = /^\/setguide\s+en\b/i.test(m.caption) ? 'en' : 'jp';
      // the title clients see: the text after "/setguide jp", else the file name (Telegram may turn its dots and spaces into _)
      const rawTitle = (m.caption.replace(/^\/setguide\s*(jp|en)?\s*/i, '').trim() || String(m.document.file_name || 'Guide').replace(/\.pdf$/i, '')).slice(0, 200);
      const title = cleanGuideTitle(rawTitle) || rawTitle;
      guides.set(lg, { fileId: m.document.file_id, title, size: m.document.file_size || 0, at: new Date(clock()).toISOString() });
      return api('sendMessage', { chat_id: chatId, text: 'Saved. ' + (lg === 'jp' ? 'Japanese clients' : 'English and Khmer clients') + ' who tap the guide button now get:\n' + title + (m.document.file_size ? ' (' + (m.document.file_size / 1048576).toFixed(1) + ' MB)' : '') });
    }

    if (cmd === '/start' || cmd === '/menu') {
      const payload = cmd === '/start' ? (text.split(/\s+/)[1] || '') : '';
      const ref = /^[A-Za-z0-9_-]{3,40}$/.test(payload) ? payload : '';
      if (ref) { u.int = u.int || {}; u.int.source = ref.toLowerCase(); }
      hubTrack(u, from, ref ? 'start:' + ref : cmd, ref);
      if (!u.lang) {
        if (/^ja/i.test(from.language_code || '')) u.lang = 'jp';
        else { if (ref) u.pendingRef = ref; save(u); return goto(chatId, from, u, 'start'); }
      }
      if (guideLink(ref)) return openGuide(chatId, from, u, ref);
      if (/^sim_/i.test(ref)) { save(u); return showSimilar(chatId, from, u, ref.slice(4)); }
      if (ref) { save(u); return showRef(chatId, from, u, ref); }
      return goto(chatId, from, u, 'menu');
    }
    if (await agentArea.handleMessage(m, u, text, cmd)) return; // Phase 2: agent area and Nick's agent commands
    if (!u.lang) u.lang = /^ja/i.test(from.language_code || '') ? 'jp' : 'en';
    if (cmd === '/stats' && isNick(from.id)) {
      const allUsers = store.all ? store.all() : [];
      const sevenDaysMs = clock() - (7 * DAY);
      let totalVis = 0, visJP = 0, visEN = 0, visKH = 0, active7d = 0;
      const appLangs = {}, sources = {};
      allUsers.forEach((x) => {
        if (!x || isNick(x.id)) return;
        totalVis++;
        if (x.lang === 'jp') visJP++; else if (x.lang === 'kh') visKH++; else visEN++;
        const al = String(x.appLang || 'unknown').toLowerCase();
        appLangs[al] = (appLangs[al] || 0) + 1;
        const src = String((x.int && x.int.source) || 'direct').toLowerCase();
        sources[src] = (sources[src] || 0) + 1;
        if (x.lastActive && Date.parse(x.lastActive) >= sevenDaysMs) active7d++;
      });
      const topOf = (m) => Object.keys(m).sort((a, b) => m[b] - m[a]).slice(0, 5).map((k) => R.esc(k) + ' (' + m[k] + ')').join(' · ') || 'None yet';
      const wk = ops.weekCounts();
      const sheetStats = hub && hub.getStats ? await hub.getStats().catch(() => null) : null;
      const lines = [
        '📈 <b>@Nick_Cambodia_Bot · VISITORS &amp; LEADS</b>',
        '',
        '▫️ <b>Local Mac Visitors:</b> ' + totalVis + ' (JP: ' + visJP + ' · EN: ' + visEN + ' · KH: ' + visKH + ')',
        '▫️ <b>Active Last 7 Days:</b> ' + active7d,
        '▫️ <b>App Languages:</b> ' + topOf(appLangs),
        '▫️ <b>Sources:</b> ' + topOf(sources),
        '▫️ <b>Last 7d Events:</b> ' + (wk.asks || 0) + ' asks · ' + (wk.tours || 0) + ' tours · ' + (wk.leads || 0) + ' leads',
      ];
      if (sheetStats && sheetStats.ok) {
        lines.push('▫️ <b>Master Sheet Visitors:</b> ' + (sheetStats.totalVis || 0) + ' (7d active: ' + (sheetStats.active7d || 0) + ')');
        lines.push('▫️ <b>Master Sheet Inquiries:</b> ' + (sheetStats.totalLeads || 0) + ' (Waiting New: ' + (sheetStats.waitingNew || 0) + ')');
      }
      return api('sendMessage', { chat_id: chatId, text: lines.join('\n'), parse_mode: 'HTML' });
    }
    if (cmd === '/explore') {
      save(u);
      return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, buildExploreCard(u.lang || 'jp')));
    }
    if (cmd === '/list') {
      save(u);
      return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, buildOwnerStep1Card(u.lang || 'jp')));
    }
    if (cmd === '/projects') {
      save(u);
      return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, buildProjectsMenuCard(u.lang || 'jp')));
    }
    if (isNick(from.id) && (cmd === '/sold' || cmd === '/reserve' || cmd === '/reserved' || cmd === '/available' || cmd === '/sheetstatus' || cmd === '/sheetsync')) {
      if (!hub || !hub.getProjectsSummary) {
        return api('sendMessage', { chat_id: chatId, text: '⚠️ NICK Hub is not configured on this bot yet.' });
      }
      if (cmd === '/sheetsync') {
        const r = await hub.syncSheets().catch(() => null);
        return api('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: r && r.ok ? '✅ <b>Google Sheet cache refreshed.</b>' : '⚠️ Could not refresh Google Sheet.' });
      }
      if (cmd === '/sheetstatus') {
        const r = await hub.getProjectsSummary().catch(() => null);
        if (!r || !r.ok || !r.projects) return api('sendMessage', { chat_id: chatId, text: '⚠️ Could not load Sheet status.' });
        const lines = ['📊 <b>GOOGLE SHEET LIVE INVENTORY</b>\n'];
        Object.keys(r.projects).forEach((s) => {
          const st = r.projects[s];
          if (st) lines.push('▫️ <b>' + s.toUpperCase() + ':</b> ' + st.available + ' available · ' + st.reserved + ' reserved · ' + st.sold + ' sold');
        });
        return api('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: lines.join('\n') });
      }
      const parts = text.split(/\s+/);
      const slug = (parts[1] || '').toLowerCase();
      const unitCode = (parts[2] || '').toUpperCase().replace(/^[/#]/, '');
      const status = cmd === '/sold' ? 'Sold' : cmd === '/available' ? 'Available' : 'Reserved';
      if (!slug || !unitCode) return api('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: 'Usage: <code>/sold TS9 5X1</code> · <code>/reserve TS9 5X1</code> · <code>/available TS9 5X1</code>' });
      const res = await hub.setUnitStatus({ chatId: from.id, slug, unitCode, status }).catch(() => null);
      if (!res || !res.ok || !res.unit) return api('sendMessage', { chat_id: chatId, text: '⚠️ Unit not found in Sheet: ' + slug.toUpperCase() + ' ' + unitCode });
      const card = buildSheetUnitCard(res.unit, u.lang || 'jp', true);
      return api('sendMessage', Object.assign({ chat_id: chatId, parse_mode: 'HTML', disable_web_page_preview: true }, card));
    }
    if (cmd === '/link' && isNick(from.id)) {
      const ref = (text.split(/\s+/)[1] || '').trim();
      return api('sendMessage', { chat_id: chatId, text: ref ? 'Link for ' + ref + ':\n' + botLink(ref) : 'Bot link:\n' + botLink() + '\n\nFor one unit send /link REF, for example /link TS5-5008', disable_web_page_preview: true });
    }
    if (cmd === '/stop') {
      const had = !!alerts.get(u.id); alerts.delete(u.id); save(u);
      return api('sendMessage', { chat_id: chatId, text: (had ? MSG.alertOff : MSG.alertNone)[u.lang] });
    }
    if (cmd === '/buy') return goto(chatId, from, u, 'b1');
    if (cmd === '/rent') return goto(chatId, from, u, 'rr1');
    if (cmd === '/tour') return goto(chatId, from, u, 'tour');
    if (cmd === '/estimate') return seesPreview(u.id) ? goto(chatId, from, u, 'calc1') : goto(chatId, from, u, 'refused'); // hidden from clients for now
    if (cmd === '/guide') return sendGuide(chatId, from, u);
    if (cmd === '/faq') return goto(chatId, from, u, 'faq');
    if (cmd === '/nick') {
      save(u);
      return api('sendMessage', { chat_id: chatId, text: MSG.nick[u.lang], reply_markup: { inline_keyboard: [[{ text: MSG.nickBtn[u.lang], url: contactUrl(u.lang) }]] } });
    }
    if (cmd === '/myid') { save(u); return api('sendMessage', { chat_id: chatId, text: MSG.myid[u.lang].replace('{id}', String(from.id)) }); }
    if (cmd) return goto(chatId, from, u, 'refused');

    if (u.awaiting && u.awaiting.startsWith('area:')) {
      const [, nextId, stepId] = u.awaiting.split(':');
      const area = text.replace(/\s+/g, ' ').slice(0, 80);
      if (!area) { save(u); return goto(chatId, from, u, { b2: 'b2other', rr2: 'rr2other' }[stepId] || stepId); }
      u.answers[stepId] = area;
      (u.keys = u.keys || {})[stepId] = 'typed:' + area;
      return goto(chatId, from, u, nextId);
    }
    // the estimate, one question at a time: price, rent, size (engines/estimate.js does the maths)
    if (u.awaiting === 'calc_price') {
      const nums = E.allNums(text);
      // a client who still types "68000 650" in one message: price and rent at once
      if (nums.length === 2 && nums[0] > 0 && nums[1] > 0) { u.calc = { price: Math.max(nums[0], nums[1]), rent: Math.min(nums[0], nums[1]) }; return goto(chatId, from, u, 'calcsize'); }
      // or all three at once, "68000, 650, 35": the biggest is the price, then the rent, then the size
      if (nums.length === 3 && nums.every((n) => n > 0) && Math.max.apply(null, nums) >= 1000) {
        const rest = nums.slice(), price = Math.max.apply(null, nums); rest.splice(rest.indexOf(price), 1);
        if (rest[1] < 2000) { u.calc = { price, rent: rest[0], size: rest[1] }; return showEstimate(chatId, from, u); }
      }
      const p = nums.length === 1 ? E.amountOf(text) : 0;
      if (!(p >= 1000)) { save(u); return api('sendMessage', { chat_id: chatId, text: MSG.calcBadPrice[u.lang] || MSG.calcBadPrice.en, parse_mode: 'HTML' }); }
      u.calc = { price: p }; return goto(chatId, from, u, 'calcrent');
    }
    if (u.awaiting === 'calc_rent') {
      const r = E.allNums(text).length === 1 ? E.amountOf(text) : 0;
      if (!(r > 0) || !(u.calc && u.calc.price)) { save(u); return api('sendMessage', { chat_id: chatId, text: MSG.calcBadRent[u.lang] || MSG.calcBadRent.en, parse_mode: 'HTML' }); }
      u.calc.rent = r; return goto(chatId, from, u, 'calcsize');
    }
    if (u.awaiting === 'calc_size') {
      const s = E.allNums(text).length === 1 ? E.amountOf(text) : 0;
      if (!(s > 0 && s < 2000)) { save(u); return api('sendMessage', { chat_id: chatId, text: MSG.calcBadSize[u.lang] || MSG.calcBadSize.en, parse_mode: 'HTML' }); }
      u.calc.size = s; return showEstimate(chatId, from, u);
    }
    // the client's own calculation: forwarded to Nick with a draft check; nothing goes back until Nick taps Send
    if (u.awaiting === 'calcown' || u.awaiting === 'ckprice') {
      const body = (m.text || m.caption || '').trim(), photo = !!(m.photo && m.photo.length);
      if (!body && !photo) { save(u); return; }
      let d = E.readOwn(body);
      if (u.awaiting === 'ckprice' && u.ck && u.ck.d) { const p = E.amountOf(body); d = Object.assign({}, u.ck.d, { price: p >= 1000 ? p : u.ck.d.price }); }
      u.awaiting = null; u.ck = { d, photo, at: new Date(clock()).toISOString() }; noteInt(u, 'asks', 'own estimate'); save(u);
      await api('sendMessage', { chat_id: chatId, text: MSG.ckGot[u.lang] || MSG.ckGot.en, reply_markup: { inline_keyboard: [[{ text: MSG.menuBtn[u.lang] || MSG.menuBtn.en, callback_data: 'm:menu' }]] } });
      if (nickId) {
        await api('forwardMessage', { chat_id: nickId, from_chat_id: chatId, message_id: m.message_id });
        await api('sendMessage', Object.assign({ chat_id: nickId }, ckCard(u, from)));
      }
      if (!isNick(u.id)) { ops.track('own_estimate'); await toCrm(u, from, 'Estimate to check'); }
      return;
    }
    if (u.awaiting === 'check') {
      await api('forwardMessage', { chat_id: nickId, from_chat_id: chatId, message_id: m.message_id });
      return goto(chatId, from, u, 'check2');
    }
    if (text && /^[#/]?[a-z0-9]{2,10}$/i.test(text) && /[a-z]/i.test(text) && /\d/.test(text)) {
      const found = hub && hub.lookupUnit ? await hub.lookupUnit(text).catch(() => null) : null;
      let matches = (found && found.ok && Array.isArray(found.matches)) ? found.matches : [];
      if (matches.length === 0) {
        const cleanCode = text.toUpperCase().replace(/^[/#]/, '');
        Object.keys(projEngine.SLUG_TO_ID).forEach((s) => {
          const hit = projEngine.listAllUnits(s).find((x) => x.unitCode.toUpperCase() === cleanCode);
          if (hit) matches.push(hit);
        });
      }
      if (matches.length > 0) {
        if (!isNick(from.id)) hubTrack(u, from, 'Unit lookup: ' + text.toUpperCase());
        if (matches.length === 1) {
          const card = buildSheetUnitCard(matches[0], u.lang || 'jp', isNick(from.id), true);
          return sendUnitCard(chatId, card);
        }
        const rows = matches.map((x) => [{ text: x.tabName + ' · ' + x.unitCode + ' (' + x.status + ')', callback_data: 'pj:pick:' + x.slug + ':' + x.unitCode }]);
        rows.push([{ text: MSG.menuBtn[u.lang] || MSG.menuBtn.en, callback_data: 'm:menu' }]);
        return api('sendMessage', { chat_id: chatId, parse_mode: 'HTML', text: '<b>Unit ' + R.esc(text.toUpperCase().replace(/^[/#]/, '')) + '</b> found in ' + matches.length + ' projects:', reply_markup: { inline_keyboard: rows } });
      }
    }
    save(u);
    return goto(chatId, from, u, 'unknown');
  }

  // The backup in Google Apps Script (deploy/backup/NickBot_Backup.gs) answered clients while this Mac was off, with the same
  // screens. What it could not do itself comes here when the Mac is back: languages, stopped alerts, deletions, CRM rows, and the
  // listings, unit cards, photos and comparisons the client asked for (those only within 24 hours, older ones would confuse).
  async function replay(it) {
    const id = String((it && it.id) || '');
    if (!/^\d{3,15}$/.test(id)) return;
    const chatId = Number(id), from = Object.assign({}, it.from || {}, { id: chatId });
    if (it.k === 'forget') { store.delete(id); alerts.delete(id); if (crm) await crm.forget(chatId); return; }
    let u = store.get(id);
    if (!u) u = { id: chatId, lang: null, answers: {}, awaiting: null, firstSeen: it.at || new Date(clock()).toISOString() };
    if (it.lang && R.LANGS.includes(it.lang)) u.lang = it.lang;
    if (!u.lang) u.lang = 'jp';
    if (from.username) u.username = String(from.username).toLowerCase();
    if (it.int && typeof it.int === 'object') {
      u.int = u.int || {};
      ['from', 'guide', 'budget', 'timeline'].forEach((k) => { if (it.int[k] && !u.int[k]) u.int[k] = String(it.int[k]); });
      ['searches', 'faq', 'asks'].forEach((k) => { (Array.isArray(it.int[k]) ? it.int[k] : []).forEach((v) => noteInt(u, k, String(v))); });
    }
    const fresh = !it.at || clock() - Date.parse(it.at) < DAY;
    const keysOf = (k) => { const o = {}; Object.keys(k || {}).forEach((x) => { if (/^[a-z0-9]{1,12}$/.test(x)) o[x] = String(k[x]).slice(0, 100); }); return o; };
    if (it.k === 'search' || it.k === 'alert') { u.keys = keysOf(it.keys); u.lastKind = it.kind === 'rent' ? 'rent' : 'buy'; }
    save(u);
    if (it.k === 'stop') return alerts.delete(id);
    if (it.k === 'keep') { const a = alerts.get(id); if (a) alerts.set(id, Object.assign({}, a, { createdAt: new Date(clock()).toISOString(), askedAt: '' })); return; }
    if (it.k === 'alert') return setAlert(u);
    if (it.k === 'crm') return toCrm(u, from, String(it.event || 'Bot activity'));
    if (it.k === 'ask') { const l = (await loadListings(chatId)).find((x) => x.id === it.ref); return l ? askAbout(chatId, from, u, l, true) : toCrm(u, from, 'Asked about ' + String(it.ref || '').slice(0, 40)); }
    if (!fresh) return;
    if (it.k === 'search') return sendListings(chatId, u, u.lastKind);
    if (it.k === 'ref' && /^[A-Za-z0-9_-]{3,40}$/.test(it.ref || '')) return it.sim ? showSimilar(chatId, from, u, it.ref) : showRef(chatId, from, u, it.ref);
    if (it.k === 'photos') return showPhotos(chatId, from, String(it.ref || ''));
    if (it.k === 'cmp' && Array.isArray(it.ids)) return showCompare(chatId, from, u, it.ids.map(String));
  }

  async function handleUpdate(update) {
    try {
      // Private test mode: until Nick opens the bot, only he and his tester accounts can use it. Everyone else gets one polite line.
      if (isPrivate && isPrivate()) {
        const from = update.callback_query ? update.callback_query.from : update.message && update.message.from;
        const chat = update.callback_query ? update.callback_query.message && update.callback_query.message.chat : update.message && update.message.chat;
        if (from && !seesPreview(from.id)) {
          if (update.callback_query) await api('answerCallbackQuery', { callback_query_id: update.callback_query.id });
          if (chat && chat.type === 'private' && (!update.message || update.message.text)) {
            const lang = (store.get(from.id) || {}).lang || (/^ja/i.test(from.language_code || '') ? 'jp' : 'en');
            await api('sendMessage', { chat_id: chat.id, text: MSG.closed[lang] });
          }
          return;
        }
      }
      if (update.channel_post) { agentArea.watchPost(update.channel_post); return; } // a post in Nick's own channel (watch)
      if (update.callback_query) return await handleCallback(update.callback_query);
      if (update.message) return await handleMessage(update.message);
    } catch (e) {
      if (onError) onError(e);
      try {
        const chat = update.callback_query ? update.callback_query.message && update.callback_query.message.chat : update.message && update.message.chat;
        if (chat && chat.type === 'private') {
          const lang = (store.get(chat.id) || {}).lang || 'jp';
          await api('sendMessage', Object.assign({ chat_id: chat.id }, R.render(byId.error, lang, {})));
        }
      } catch (e2) { /* nothing more to do */ }
    }
  }
  return { handleUpdate, replay, byId, runAlerts, runOps, runAgentChecks: () => agentArea.runChecks(), botLink, ops, flushWatch: () => agentArea.flushWatch() };
}

module.exports = { createBot, DISCLAIMER, MSG, commandList, MENU_V, GUIDE, MEDIA_BASE };
