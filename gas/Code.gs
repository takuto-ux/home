/**
 * 総合アプリ（ホーム）中継スクリプト（Google Apps Script）
 * - データ: Googleドライブの HomeApp フォルダに、種類ごとの JSON（id → レコード）で保存
 *   レコードは u（更新時刻）を持ち、新しい方を残して合わせる（スマホとPCで同時に使っても消えない）
 * - ニュース: NHK などの RSS を取りに行き、10分キャッシュして返す
 * パスワード: 家計簿・スケジュールと同じく、毎回送られる pass を確かめる。
 *   値はコードに書かず、プロジェクトの設定 → スクリプト プロパティ の APP_PASSWORD に入れる。
 * 初回だけ: エディタで setup() を実行して許可を出す。
 */
const ROOT_NAME = 'HomeApp';
const KEYS = ['shop', 'travel', 'words', 'health', 'food'];
const EXTRA_KEYS = ['gym'];   // 筋トレアプリ（/kintore/）用。getAll には含めない
const FEEDS = {
  top: 'https://news.web.nhk/n-data/conf/na/rss/cat0.xml',
  soc: 'https://news.web.nhk/n-data/conf/na/rss/cat1.xml',
  cul: 'https://news.web.nhk/n-data/conf/na/rss/cat2.xml',
  sci: 'https://news.web.nhk/n-data/conf/na/rss/cat3.xml',
  pol: 'https://news.web.nhk/n-data/conf/na/rss/cat4.xml',
  eco: 'https://news.web.nhk/n-data/conf/na/rss/cat5.xml',
  int: 'https://news.web.nhk/n-data/conf/na/rss/cat6.xml',
  spo: 'https://news.web.nhk/n-data/conf/na/rss/cat7.xml',
  it: 'https://rss.itmedia.co.jp/rss/2.0/news_bursts.xml',
};

function setup() {
  const f = root_();
  UrlFetchApp.fetch(FEEDS.top, { muteHttpExceptions: true });
  Logger.log('フォルダ: ' + f.getUrl());
  if (!PropertiesService.getScriptProperties().getProperty('APP_PASSWORD'))
    Logger.log('スクリプト プロパティ APP_PASSWORD を入れてください');
}

function root_() {
  const p = PropertiesService.getScriptProperties();
  const id = p.getProperty('FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) {} }
  const f = DriveApp.createFolder(ROOT_NAME);
  p.setProperty('FOLDER_ID', f.getId());
  return f;
}
function file_(name) {
  const it = root_().getFilesByName(name);
  return it.hasNext() ? it.next() : null;
}
function read_(key) {
  const f = file_(key + '.json');
  if (!f) return {};
  try { return JSON.parse(f.getBlob().getDataAsString('UTF-8')) || {}; } catch (e) { return {}; }
}
function write_(key, obj) {
  const s = JSON.stringify(obj);
  const f = file_(key + '.json');
  if (f) f.setContent(s); else root_().createFile(key + '.json', s, 'application/json');
}
function key_(k) {
  if (KEYS.indexOf(k) < 0 && EXTRA_KEYS.indexOf(k) < 0) throw new Error('bad key');
  return k;
}

/* 一度だけのデータ修正: 2026-12-14 に muse から入った旅行データ7件の位置（ページの版に関係なく、次の通信で当てる） */
const FIX_ID = 'geofix_20261214';
const GEO_FIX = {
  pmxmxemieqfl5: { lat: 35.662987, lng: 139.655258, addr: '東京都世田谷区松原5-57-8' },
  pmxmxemienitc: { lat: 35.657669, lng: 139.693542, addr: '東京都渋谷区神泉町2-9' },
  pmxmxtqmkktev: { lat: 35.710979, lng: 139.706421, addr: '東京都新宿区高田馬場（高田馬場駅・西早稲田駅付近）' },
  pmxmxs461mzmc: { lat: 24.3263, lng: 124.0890 },
  pmxmxs46006jp: { lat: 34.5222, lng: 136.8812 },
  pmxmxs461m1h0: { lat: 34.6723, lng: 134.5293 },
  pmxmxemifzty0: { lat: 35.628769, lng: 139.689529, addr: '東京都目黒区鷹番2-4-7' },
};
function migrate_() {
  const p = PropertiesService.getScriptProperties();
  if (p.getProperty(FIX_ID)) return null;
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    if (p.getProperty(FIX_ID)) return null;
    const cur = read_('travel'), done = [], now = Date.now();
    Object.keys(GEO_FIX).forEach(id => {
      const r = cur[id], f = GEO_FIX[id];
      if (!r || r.del) return;
      r.lat = f.lat; r.lng = f.lng; r.geoQ = 'fixed'; r.geoFix1 = 1; r.u = now;
      if (f.addr && !/\d/.test(r.addr || '')) r.addr = f.addr;
      done.push(id);
    });
    if (done.length) {
      write_('travel', cur);
      p.setProperty(FIX_ID, JSON.stringify({ at: new Date().toISOString(), done }));
    }
    return done;
  } finally { lock.releaseLock(); }
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return json_({ ok: true, app: 'home' }); }

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: 'bad request' }); }
  // Museの専用の入口：パスワードではなく特売だけの鍵を見る。ここから先のほかの処理には進まない（Deal.gs） 20261228n
  if (req && req.action === 'dealIn') { try { return json_(dealIn_(req)); } catch (x) { return json_({ ok: false, error: 'サーバーで止まりました。少し待ってもう一度入れてください' }); } }
  let mig = null;
  try { mig = migrate_(); } catch (x) { }
  const fix = mig ? { migrated: mig.length } : {};
  try {
    const want = PropertiesService.getScriptProperties().getProperty('APP_PASSWORD');
    if (!want) return json_({ ok: false, error: 'nopass', ...fix });
    if (String(req.pass || '') !== want) { Utilities.sleep(800); return json_({ ok: false, error: 'auth', ...fix }); }
    try { autoBackup_(); } catch (x) { }   // 週1回の自動バックアップ（失敗してもふつうの通信は止めない）
    return json_({ ok: true, data: route_(req), ...fix });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function route_(req) {
  switch (req.action) {
    case 'ping': return { t: Date.now(), gv: GAS_VER };
    case 'get': return read_(key_(req.key));
    case 'getAll': { const o = {}; KEYS.forEach(k => o[k] = read_(k)); return o; }
    case 'put': return put_(key_(req.key), req.recs || {});
    case 'news': return news_(String(req.cat || 'top'));
    case 'healthIn': return healthIn_(req);
    case 'traininfo': return traininfo_();
    case 'trainIn': return trainIn_(req);
    case 'diary': return diary_(req);
    case 'diaryPut': return diaryPut_(req);
    case 'diaryPhoto': return diaryPhoto_(req);
    case 'diaryPhotoGet': return diaryPhotoGet_(req);
    case 'backupInfo': return backupInfo_();
    case 'bbs': return bbs_(req);
    case 'bbsPost': return bbsPost_(req);
    case 'grokRep': return grokRep_();
    case 'jpq': return jpq_(req);
    case 'dealKeyInfo': return dealKeyInfo_();
    case 'dealKeySet': return dealKeySet_(req);
    case 'dealKeyDel': return dealKeyDel_();
    case 'locIn': return locIn_(req);
    case 'locGet': return locGet_();
    case 'locClear': PropertiesService.getScriptProperties().deleteProperty('LOC_LOG'); return { ok: true };
    case 'backupNow': { const lk = LockService.getScriptLock(); lk.waitLock(20000); try { backup_('manual'); } finally { lk.releaseLock(); } return backupInfo_(); }
  }
  throw new Error('unknown action');
}

/** いまどこ 20261220a：iPhone のショートカット（駅に着いた／出たのオートメーション）から位置を受け取って残す。
 *  送る項目: lat lng（数値）、ev（arrive／leave、着いた／出た）、place（駅の名前など・任意）、acc（精度m・任意）。
 *  保存はこのスクリプトのプロパティだけ（最新40件）。ほかへは送らない。 */
function locIn_(req) {
  const lat = parseFloat(String(req.lat).replace(/[^0-9.\-]/g, '')), lng = parseFloat(String(req.lng).replace(/[^0-9.\-]/g, ''));
  if (!(lat >= 20 && lat <= 46 && lng >= 122 && lng <= 154)) throw new Error('位置（lat・lng）を読み取れませんでした');
  const e = String(req.ev || ''), ev = /leave|出/.test(e) ? 'leave' : /arrive|着/.test(e) ? 'arrive' : '';
  const r = { at: Date.now(), lat: Math.round(lat * 1e5) / 1e5, lng: Math.round(lng * 1e5) / 1e5, acc: Math.round(parseFloat(req.acc) || 0) || null, ev, place: String(req.place || '').slice(0, 30) };
  const lk = LockService.getScriptLock(); lk.waitLock(10000);
  try { const p = PropertiesService.getScriptProperties(); let xs = []; try { xs = JSON.parse(p.getProperty('LOC_LOG') || '[]'); } catch (x) { }
    xs.unshift(r); xs = xs.slice(0, 40); p.setProperty('LOC_LOG', JSON.stringify(xs)); return { ok: true, n: xs.length, ev, place: r.place };
  } finally { lk.releaseLock(); }
}
function locGet_() { let xs = []; try { xs = JSON.parse(PropertiesService.getScriptProperties().getProperty('LOC_LOG') || '[]'); } catch (x) { } return { xs: xs.slice(0, 20) }; }

/** iPhone のショートカットから、ヘルスケアの1日分を受け取る（健康タブの hk に入れる）
 *  送る項目: date(yyyy-MM-dd, 省略時は今日) steps kcal exercise distance weight workouts sleep  ※数値は "8,123" や "65.2 kg" でも可 */
function num_(v, sum) {
  if (v == null || v === '') return null;
  if (Array.isArray(v)) { const ns = v.map(x => num_(x)).filter(x => x != null); return !ns.length ? null : sum ? ns.reduce((a, b) => a + b, 0) : ns[0]; }   // 一覧で届いたら、歩数などは合計・体重は先頭
  if (typeof v === 'object') { const k = ['value', 'quantity', 'sum', 'amount', '数量', '値'].find(x => v[x] != null); return k ? num_(v[k], sum) : null; }
  const t = String(v).trim(), hm = t.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
  if (hm) return +hm[1] + hm[2] / 60;   // 「7:30」は7.5時間
  const n = parseFloat(t.replace(/[,，\s]/g, '').replace(/[^\d.\-]/g, ''));
  return isFinite(n) ? n : null;
}
/* ショートカットの項目名のちがいを受け止める 20261218j：日本語名・大文字・中に辞書を入れた形でも読む */
const HK_ALIAS_ = { steps: ['steps', 'step', 'stepcount', '歩数'], kcal: ['kcal', 'activeenergy', 'activekcal', 'activecalories', 'calories', 'energy', 'アクティブエネルギー', '消費カロリー', '活動エネルギー', '活動消費kcal', 'カロリー'],
  exercise: ['exercise', 'exerciseminutes', 'exercisemin', 'エクササイズ', 'エクササイズ時間', '運動', '運動時間'], distance: ['distance', 'distancekm', 'km', 'walkingrunningdistance', '距離', '歩行ランニングの距離', '歩行+ランニングの距離'],
  weight: ['weight', 'bodymass', '体重'], sleep: ['sleep', 'sleephours', 'sleeph', '睡眠', '睡眠時間', '睡眠分析'], workouts: ['workouts', 'workout', 'ワークアウト'] };
const hkKey_ = k => String(k).toLowerCase().replace(/[\s_\-＋+（）()・]/g, '').replace(/\+/g, '');
function hkFlat_(req) {
  let o = {};
  ['data', 'hk', 'health', 'healthkit', 'values', 'body', 'fields', 'dict', 'json', '辞書', 'ヘルスケア'].forEach(k => { let v = req[k]; if (typeof v === 'string') { try { v = JSON.parse(v); } catch (x) { v = null; } }
    if (v && typeof v === 'object' && !Array.isArray(v)) o = Object.assign(o, v); });
  o = Object.assign(o, req);   // いちばん外の項目を優先
  const idx = {}; Object.keys(o).forEach(k => { idx[hkKey_(k)] = o[k]; });
  const out = {}; Object.keys(HK_ALIAS_).forEach(f => { const a = HK_ALIAS_[f].map(hkKey_).find(x => idx[x] != null && idx[x] !== ''); if (a) out[f] = idx[a]; });
  out.date = o.date || o['日付'] || ''; out.recv = Object.keys(o).filter(k => !/^(pass|action)$/.test(k)).slice(0, 20);
  return out;
}
function healthIn_(req0) {
  const req = hkFlat_(req0 || {});
  let date = String(req.date || '').trim().replace(/\//g, '-');
  const m = date.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  date = m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  const hk = { at: Date.now() };
  const put = (k, v, d, sum) => { let n = num_(v, sum); if (n == null) return;
    if (k === 'distance' && typeof v === 'string' && /\d\s*m$|メートル/.test(v.trim()) && !/km|キロ/i.test(v)) n = n / 1000;   // 「3200 m」はkmに直す
    if (k === 'sleep' && n > 24) n = n / 60;   // 分で届いたら時間に直す
    hk[k] = d == null ? Math.round(n) : Math.round(n * Math.pow(10, d)) / Math.pow(10, d); };
  put('steps', req.steps, null, 1); put('kcal', req.kcal, null, 1); put('exercise', req.exercise, null, 1);
  put('distance', req.distance, 2, 1); put('weight', req.weight, 1); put('sleep', req.sleep, 1, 1);
  const got = Object.keys(hk).filter(k => k !== 'at');
  if (!got.length) hk.none = req.recv.join(',').slice(0, 200);   // 数値が1つもなかったときは、届いた項目名だけ残す（値は残さない）
  if (req.workouts) hk.workouts = String(Array.isArray(req.workouts) ? req.workouts.join('\n') : req.workouts).slice(0, 500);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const cur = read_('health');
    const rec = cur[date] && !cur[date].del ? cur[date] : { id: date };
    rec.hk = Object.assign({}, rec.hk || {}, hk); if (got.length) delete rec.hk.none; rec.u = Date.now();   // 空で届いた項目は前の値を残す
    cur[date] = rec;
    write_('health', cur);
    return { saved: date, hk: rec.hk, got: got, recv: req.recv, hint: got.length ? '' : '歩数などの数値が1つも届いていません。項目名（steps・kcal・distance・weight・sleep）と、値に変数が入っているかを確かめてください' };
  } finally { lock.releaseLock(); }
}

/** id → レコード を合わせる。u が新しい方を残す（削除は del:1 のレコードとして残る） */
function put_(key, recs) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const cur = read_(key);
    Object.keys(recs).forEach(id => {
      const r = recs[id];
      if (!r || typeof r !== 'object') return;
      if (!cur[id] || (r.u || 0) >= (cur[id].u || 0)) cur[id] = r;
    });
    write_(key, cur);
    return cur;
  } finally { lock.releaseLock(); }
}

function news_(cat) {
  const url = FEEDS[cat];
  if (!url) throw new Error('bad cat');
  const cache = CacheService.getScriptCache();
  const hit = cache.get('news_' + cat);
  if (hit) return JSON.parse(hit);
  const res = UrlFetchApp.fetch(url, { muteHttpExceptions: true, followRedirects: true });
  if (res.getResponseCode() !== 200) throw new Error('RSS ' + res.getResponseCode());
  const doc = XmlService.parse(res.getContentText('UTF-8'));
  const ch = doc.getRootElement().getChild('channel');
  const items = ch.getChildren('item').slice(0, 30).map(it => ({
    t: it.getChildText('title') || '',
    l: it.getChildText('link') || '',
    d: (it.getChildText('description') || '').replace(/<[^>]+>/g, '').slice(0, 200),
    p: it.getChildText('pubDate') || '',
  }));
  const out = { at: Date.now(), items };
  try { cache.put('news_' + cat, JSON.stringify(out), 600); } catch (e) {}
  return out;
}

/** 乗り換えアプリ（norikae）用：JR東日本 関東エリアの運行情報。アプリを開いたときだけ読み、3分キャッシュ。保存・公開はしない */
const TRAIN_SRC = 'https://traininfo.jreast.co.jp/train_info/kanto.aspx';
const TRAIN_LINES = {
  utsunomiya: ['宇都宮線'],
  uenotokyo:  ['上野東京ライン'],
  shonan:     ['湘南新宿ライン'],
  chuo:       ['中央線快速電車', '中央線快速'],
  yamanote:   ['山手線'],
  keihin:     ['京浜東北線', '京浜東北・根岸線'],
  sobu:       ['中央・総武各駅停車', '総武線各駅停車', '中央・総武線各駅停車'],
};
const TRAIN_STATUS = ['運転見合わせ', '運転再開', '一部運休', '運休', '直通運転中止', '列車遅延', '遅延', '平常運転', 'お知らせ', 'その他'];

/** 運行情報：JRのサイトは Google からの読み取りを断る（403）ので、こちらからは取りに行かない。
 *  iPhone のショートカットが JR東日本の運行情報ページを開いて中身を送り（action:'trainIn'）、ここで読み取って保存する。
 *  乗り換えアプリは保存した結果を action:'traininfo' で受け取る。 */
function trainIn_(req) {
  const src = String(req.text || req.html || '');
  if (src.length < 50) throw new Error('ページの中身が届いていません');
  const out = trainParse_(src.slice(0, 600000));
  out.ok = Object.keys(out.lines).length > 0;
  if (!out.ok) out.error = '届いたページから運行情報を読み取れませんでした';
  out.at = Date.now();
  const p = PropertiesService.getScriptProperties();
  if (out.ok) p.setProperty('TRAIN_LAST', JSON.stringify(out));
  p.setProperty('TRAIN_DEBUG', JSON.stringify({ at: out.at, len: src.length, ok: out.ok, head: src.replace(/\s+/g, ' ').slice(0, 1500) }));
  try { CacheService.getScriptCache().remove('traininfo'); } catch (e) {}
  return { ok: out.ok, n: Object.keys(out.lines).length, asOf: out.asOf, error: out.error, sample: out.sample };
}
function traininfo_() {
  const raw = PropertiesService.getScriptProperties().getProperty('TRAIN_LAST');
  if (!raw) return { ok: false, error: 'nodata', lines: {} };
  return JSON.parse(raw);
}
// HTML や iPhone のショートカットが取り出した文字を行に分けて、「路線名 → すぐ後の状況語 → 説明文」を拾う
// 路線名の前の記号（路線記号 JY・JU や画像の置き換え文字）は無視し、「遅延 京浜東北線は、…」のように状況語と説明が同じ行でも読む
function trainParse_(html) {
  const text = String(html)
    .replace(/<(script|style|noscript)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<img[^>]*alt="([^"]*)"[^>]*>/gi, ' $1 ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/?(p|div|li|ul|dl|dt|dd|tr|td|th|h\d|section|article|span|a)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (m, n) => String.fromCharCode(+n));
  const tok = text.split(/\r?\n|\u2028|\u2029/).map(s => s.replace(/[\s\u3000\uFFFC]+/g, ' ').trim()).filter(Boolean);
  const bare = s => s.replace(/^[^぀-ヿ一-鿿]+/, '').replace(/[\s（(].*$/, '');
  const statusOf = s => { const t = s.replace(/^[^぀-ヿ一-鿿]+/, '');
    const w = TRAIN_STATUS.find(w => t.indexOf(w) === 0 && (t.length === w.length || /^[\s:：、。]/.test(t.slice(w.length)) || t.length <= 12));
    return w ? { word: w, rest: t.slice(w.length).replace(/^[\s:：]+/, '') } : null; };
  const allNames = [].concat.apply([], Object.keys(TRAIN_LINES).map(k => TRAIN_LINES[k]));
  const lines = {};
  for (const key in TRAIN_LINES) {
    for (let i = 0; i < tok.length && !lines[key]; i++) {
      if (TRAIN_LINES[key].indexOf(bare(tok[i])) < 0) continue;
      const nm = bare(tok[i]), same = tok[i].slice(tok[i].indexOf(nm) + nm.length).trim();   // 「宇都宮線 平常運転」と1行のとき
      for (let j = same ? i : i + 1; j <= i + 3 && j < tok.length; j++) {
        const st = statusOf(j === i ? same : tok[j]);
        if (!st) continue;
        const detail = st.rest && /。/.test(st.rest) ? [st.rest] : [];
        for (let k = j + 1; k < tok.length && k <= j + 6; k++) {
          const t = tok[k];
          if (statusOf(t) || allNames.indexOf(bare(t)) >= 0 || /線$|ライン$|電車$|方面$/.test(t)) break;
          if (/。/.test(t) && t.length >= 10) detail.push(t);
        }
        lines[key] = { name: bare(tok[i]), status: st.word, word: st.word, normal: st.word === '平常運転', detail: detail.join(' ').slice(0, 400) };
        break;
      }
    }
  }
  const m = text.match(/(\d{4})年(\d{1,2})月(\d{1,2})日\s*(\d{1,2})時(\d{1,2})分\s*現在/);
  const out = { lines: lines, asOf: m ? (m[4] + ':' + ('0' + m[5]).slice(-2)) : '' };
  if (!Object.keys(lines).length) {   // 読めなかったときは、宇都宮線の前後を返して原因を見られるようにする
    const i = tok.findIndex(t => t.indexOf('宇都宮') >= 0);
    out.sample = (i < 0 ? tok.slice(0, 20) : tok.slice(Math.max(0, i - 3), i + 6)).map(t => t.slice(0, 60));
  }
  return out;
}

// エディタで実行して確認する用
function testTraininfo() { Logger.log(PropertiesService.getScriptProperties().getProperty('TRAIN_DEBUG')); }

/* ===== ふりかえり日記（スケジュールアプリの日記欄） =====
 * - 自分で書いた分: HomeApp フォルダの diary.json（id = 日付 yyyy-MM-dd → {d, text, u}）
 * - Claude（Claude Duet）が毎晩書く分: ドライブの「ふりかえり日記_Claude_2026-12-15.json」のような1日1ファイル（Claude が作る。こちらは読むだけ）
 *   中身: {"date":"2026-12-15","summary":"…","did":["…"],"withClaude":["…"],"next":["…"]}
 *   同じ日のファイルが複数あれば、いちばん新しく更新されたものを使う
 */
const DIARY_CLAUDE_PREFIX = 'ふりかえり日記_Claude_';
function ymd_(v, fb) {
  const m = String(v || '').trim().replace(/\//g, '-').match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : fb;
}
function diaryClaude_(from, to) {
  const pick = {};
  const it = DriveApp.searchFiles("title contains '" + DIARY_CLAUDE_PREFIX + "' and trashed = false");
  while (it.hasNext()) {
    const f = it.next(), name = f.getName();
    if (name.indexOf(DIARY_CLAUDE_PREFIX) !== 0) continue;
    const d = ymd_(name.slice(DIARY_CLAUDE_PREFIX.length), '');
    if (!d || d < from || d > to) continue;
    if (!pick[d] || f.getLastUpdated() > pick[d].getLastUpdated()) pick[d] = f;
  }
  const days = {}, bad = [];
  Object.keys(pick).forEach(d => {
    try {
      const o = JSON.parse(pick[d].getBlob().getDataAsString('UTF-8').replace(/^\uFEFF/, '')) || {};
      days[d] = { summary: o.summary || '', did: o.did || [], withClaude: o.withClaude || [], next: o.next || [] };
    } catch (e) { bad.push(d); }
  });
  return { days, error: bad.length ? bad.join('・') + ' のClaudeの日記を読めませんでした' : '' };
}
/** from〜to（yyyy-MM-dd）の日記。{days:{日付:{claude, mine}}, claudeError} */
function diary_(req) {
  const today = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  const from = ymd_(req.from, today), to = ymd_(req.to, from);
  const mine = read_('diary'), cl = diaryClaude_(from, to), days = {};
  const inR = d => d >= from && d <= to;
  Object.keys(cl.days).forEach(d => { if (inR(d)) (days[d] = days[d] || {}).claude = cl.days[d]; });
  Object.keys(mine).forEach(d => { const r = mine[d]; if (inR(d) && r && !r.del && (r.text || r.ph)) (days[d] = days[d] || {}).mine = r; });
  return { from, to, days, claudeError: cl.error };
}
/** 自分の一言を保存（空なら消す。写真が付いている日は写真を残す） */
function diaryPut_(req) {
  const d = ymd_(req.date, '');
  if (!d) throw new Error('bad date');
  const text = String(req.text || '').slice(0, 4000);
  const cur = read_('diary')[d] || {};
  const rec = { d, text, u: Date.now() };
  if (cur.ph && !cur.del) { rec.ph = 1; rec.th = cur.th || ''; rec.pu = cur.pu || 0; }
  if (!text.trim() && !rec.ph) rec.del = 1;
  put_('diary', { [d]: rec });
  return rec;
}

/* ===== 写真日記（ふりかえりに写真を1枚）
 * - 写真の本体: HomeApp/diary_photos/diary_photo_yyyy-MM-dd.jpg（スマホ側で長い辺1280pxに縮めたJPEG）
 * - diary.json には小さなサムネイル（th, 長い辺240px）と ph:1 だけを入れる（同期のデータを重くしないため）
 */
const DIARY_PHOTO_MAX = 4 * 1024 * 1024, DIARY_TH_MAX = 60000;
function diaryPhotoFolder_() { const r = root_(), it = r.getFoldersByName('diary_photos'); return it.hasNext() ? it.next() : r.createFolder('diary_photos'); }
function diaryPhotoName_(d) { return 'diary_photo_' + d + '.jpg'; }
function diaryPhotoTrash_(d) { const it = diaryPhotoFolder_().getFilesByName(diaryPhotoName_(d)); while (it.hasNext()) it.next().setTrashed(true); }
function jpegB64_(v, max) {
  const m = String(v || '').match(/^data:image\/jpeg;base64,([A-Za-z0-9+\/=]+)$/);
  if (!m || m[1].length > max) return null;
  return m[1];
}
/** {date, data:'data:image/jpeg;base64,…', th:'data:image/jpeg;base64,…'} で付ける／替える。{date, del:1} で外す */
function diaryPhoto_(req) {
  const d = ymd_(req.date, '');
  if (!d) throw new Error('bad date');
  const cur = read_('diary')[d] || {};
  const text = cur.del ? '' : String(cur.text || '');
  const now = Date.now();
  if (req.del) {
    diaryPhotoTrash_(d);
    const rec = { d, text, u: now };
    if (!text.trim()) rec.del = 1;
    put_('diary', { [d]: rec });
    return rec;
  }
  const b64 = jpegB64_(req.data, Math.ceil(DIARY_PHOTO_MAX * 4 / 3)), th = jpegB64_(req.th, DIARY_TH_MAX);
  if (!b64) throw new Error('写真の形式か大きさが合いません');
  if (!th) throw new Error('サムネイルの形式か大きさが合いません');
  diaryPhotoTrash_(d);
  diaryPhotoFolder_().createFile(Utilities.newBlob(Utilities.base64Decode(b64), 'image/jpeg', diaryPhotoName_(d)));
  const rec = { d, text, ph: 1, th: 'data:image/jpeg;base64,' + th, pu: now, u: now };
  put_('diary', { [d]: rec });
  return rec;
}
/** 写真の本体を返す {data:'data:image/jpeg;base64,…'}（無ければ data:''） */
function diaryPhotoGet_(req) {
  const d = ymd_(req.date, '');
  if (!d) throw new Error('bad date');
  const it = diaryPhotoFolder_().getFilesByName(diaryPhotoName_(d));
  if (!it.hasNext()) return { d, data: '' };
  return { d, data: 'data:image/jpeg;base64,' + Utilities.base64Encode(it.next().getBlob().getBytes()) };
}
function testDiary() { Logger.log(JSON.stringify(diary_({ from: '2026-12-01', to: '2026-12-31' }))); }


/* ===== 週1回の自動バックアップ =====
 * ドライブの HomeApp/backup フォルダに、全部のデータ（shop travel words health food gym diary）を1つの JSON で保存する。
 * 時間のトリガーは使わない: アプリから通信があったとき、前回の成功から7日以上たっていれば取る
 * （データが変わるのは通信のときだけなので、これで「週1回」になる。新しい許可もいらない）。
 * 新しい順に BACKUP_KEEP 個だけ残し、古いものはゴミ箱へ。結果はスクリプト プロパティ BACKUP_LAST に残す。
 * 失敗したら ok:false と理由を残し、6時間たつと次の通信でもう一度試す。
 */
const BACKUP_KEYS = KEYS.concat(EXTRA_KEYS, ['diary']);
const BACKUP_KEEP = 12, BACKUP_EVERY = 7 * 864e5, BACKUP_RETRY = 6 * 36e5;
function bkFolder_() { const r = root_(), it = r.getFoldersByName('backup'); return it.hasNext() ? it.next() : r.createFolder('backup'); }
function bkLast_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('BACKUP_LAST') || 'null'); } catch (e) { return null; } }
function backup_(why) {
  const prev = bkLast_() || {}, now = Date.now();
  const rec = { at: now, why: why, okAt: prev.okAt || 0, file: prev.file || '', n: prev.n || 0, bytes: prev.bytes || 0 };
  try {
    const keys = {}; let n = 0;
    BACKUP_KEYS.forEach(k => { keys[k] = read_(k); n += Object.keys(keys[k]).length; });
    const s = JSON.stringify({ app: 'home', at: new Date(now).toISOString(), keys: keys });
    const name = 'HomeApp_backup_' + Utilities.formatDate(new Date(now), 'Asia/Tokyo', 'yyyy-MM-dd_HHmm') + '.json';
    const f = bkFolder_();
    f.createFile(name, s, 'application/json');
    const all = [], it = f.getFiles();
    while (it.hasNext()) { const x = it.next(); if (/^HomeApp_backup_.*\.json$/.test(x.getName())) all.push(x); }
    all.sort((a, b) => b.getName().localeCompare(a.getName()));
    all.slice(BACKUP_KEEP).forEach(x => { try { x.setTrashed(true); } catch (e) { } });
    Object.assign(rec, { ok: true, okAt: now, file: name, n: n, bytes: s.length, err: '' });
  } catch (e) { Object.assign(rec, { ok: false, err: String(e && e.message || e).slice(0, 300) }); }
  PropertiesService.getScriptProperties().setProperty('BACKUP_LAST', JSON.stringify(rec));
  return rec;
}
function backupDue_() {
  const l = bkLast_();
  if (!l) return true;
  if (l.okAt && Date.now() - l.okAt < BACKUP_EVERY) return false;
  return l.ok !== false || Date.now() - l.at >= BACKUP_RETRY;
}
function autoBackup_() {
  if (!backupDue_()) return;
  const lk = LockService.getScriptLock();
  if (!lk.tryLock(100)) return;   // ほかの保存中なら次の通信で
  try { if (backupDue_()) backup_('auto'); } finally { lk.releaseLock(); }
}
function backupInfo_() {
  let folder = '';
  try { folder = bkFolder_().getUrl(); } catch (e) { }
  return Object.assign({}, bkLast_() || {}, { every: BACKUP_EVERY, keep: BACKUP_KEEP, folder: folder });
}
/** エディタから手で試す用 */
function testBackup() { Logger.log(JSON.stringify(backup_('test'))); }


/* ===== AI掲示板（Gmail の件名「AI掲示板」のスレッドを読み書きする） =====
 *  読む: 各メールの本文から引用（「On ... wrote:」以降や「>」の行）を除き、行頭の【名前】で発言者を分ける。
 *        【名前】がない部分は「たく」とする。返すのは名前・本文・時刻だけ（アドレスは返さない）。
 *  議題: 件名「AI掲示板」「AI掲示板：議題名」のスレッドを議題として一覧にし、選んだ議題（スレッドのid）を読み書きする。
 *  書く: 本文の先頭に【たく】を付けて、そのスレッドの最後のメールに全員返信する。
 *        宛先が最初のメールの差出人・宛先・CC の範囲を超えるときは送らない。
 *  初めて使う前に、エディタで authorizeBbs を1回実行して Gmail の許可を出す。 */
const BBS_SUBJECT = 'AI掲示板';
const GAS_VER = '20261220a';   // ページ側で、デプロイが新しい版になっているかを見分けるため
/* 議題ごとにスレッドを分ける：件名「AI掲示板」または「AI掲示板：議題名」（半角の : でも可）を最初のメールに持つスレッド */
function bbsTopicName_(subj) {
  subj = String(subj || '').trim().replace(/^((re|fwd?|fw|転送)\s*[:：]\s*)+/i, '');   // 「Re: AI掲示板：…」で始まった別スレッドも同じ議題に 20261219o
  const m = /^AI掲示板\s*(?:[：:]\s*(.*))?$/.exec(String(subj || '').trim());
  return m ? (m[1] || '').trim() || 'はじめの掲示板' : null;
}
function bbsTopics_() {
  const ts = GmailApp.search('subject:"' + BBS_SUBJECT + '"', 0, 60), out = [];
  ts.forEach(t => { const n = bbsTopicName_(t.getFirstMessageSubject()); if (n) out.push({ id: t.getId(), name: n, at: t.getLastMessageDate().getTime(), n: t.getMessageCount(), th: t }); });
  out.sort((a, b) => b.at - a.at);
  // 同じ名前の議題（返信が別スレッドに分かれたもの）は1つにまとめる。id は一番新しいスレッド、ths に全部 20261219o
  const by = {}, res = [];
  out.forEach(x => { const o = by[x.name]; if (o) { o.ths.push(x.th); o.n += x.n; } else { by[x.name] = { ...x, ths: [x.th] }; res.push(by[x.name]); } });
  return res;
}
function bbsThread_(id) {
  if (id) {
    let t = null;
    try { t = GmailApp.getThreadById(String(id)); } catch (e) { }
    if (t && bbsTopicName_(t.getFirstMessageSubject())) return t;
    throw new Error('その議題のスレッドが見つかりません');
  }
  const ts = bbsTopics_();
  return ts.length ? ts[0].th : null;
}
function bbsStrip_(body) {
  const ls = String(body || '').replace(/\r\n?/g, '\n').split('\n'), out = [];
  for (let i = 0; i < ls.length; i++) {
    const l = ls[i], w1 = l + ' ' + (ls[i + 1] || ''), w2 = w1 + ' ' + (ls[i + 2] || '');
    if (/^\s*On\s.*\d/.test(l) && [l, w1, w2].some(x => /wrote:\s*$/.test(x))) break;   // On Thu, Dec 17, 2026 ... wrote:（2〜3行に折り返すこともある）
    if (/^\s*\d{4}年\d{1,2}月\d{1,2}日.*[:：]\s*$/.test(l)) break;                         // 2026年12月17日(木) 9:05 名前 <...>:
    if (/^\s*-{2,}\s*(Original Message|元のメッセージ|Forwarded message|転送されたメッセージ)/i.test(l)) break;
    if (/^\s*[>＞]/.test(l)) {   // 引用の「>」の行。中に【ChatGPT】などの名前があれば、貼りつけた書き込みとして「>」を外して残す 20261218i
      let j = i; const run = [];
      while (j < ls.length && /^\s*[>＞]/.test(ls[j])) { run.push(ls[j].replace(/^(\s*[>＞]\s?)+/, '')); j++; }
      if (run.some(x => { const m = x.match(/^[ \t\u3000]*【([^】\n]{1,16})】/); return m && BBS_NAMES_.test(m[1].trim()); })) run.forEach(x => out.push(x));
      i = j - 1; continue;
    }
    if (/^-- ?$/.test(l)) break;                                                          // 署名
    out.push(l);
  }
  return out.join('\n').trim();
}
const BBS_NAMES_ = /^(たく|タク|拓翼|taku|シロ|しろ|muse|Duet|duet|Claude|claude|Gemini|gemini|ChatGPT|chatgpt|GPT|gpt|Grok|grok|GROK|クロ|Grokクロ|grokクロ)([（(].*)?$/;
function bbsSplit_(text, def) {
  // 冒頭が「投稿者：シロ」のときは、その名前で始める 20261219m
  // 行頭の「投稿者：Grok」は本文のどこでも名前の区切りに、本文の先頭の「Gemini：」も名前に 20261219o
  text = text.replace(/^[ \t\u3000]*投稿者\s*[：:]\s*([^\n]{1,16}?)[ \t\u3000]*$/gm, (m0, n) => BBS_NAMES_.test(n.trim()) ? '【' + n.trim() + '】' : m0);
  const h = /^[ \t\u3000]*(Gemini|ChatGPT|GPT|Grok(?:\s*クロ)?|クロ|シロ|Duet)\s*[：:]\s*/i.exec(text);
  if (h) text = '【' + h[1].replace(/\s+/g, '') + '】' + text.slice(h[0].length);
  const re = /^[ \t\u3000]*【([^】\n]{1,16})】/gm, parts = [];
  let m, last = 0, who = def || 'たく';
  while ((m = re.exec(text))) {
    if (!BBS_NAMES_.test(m[1].trim())) continue;   // 本文の見出し（【P0：最優先】など）では分けない 20261217zm
    const seg = text.slice(last, m.index).trim();
    if (seg) parts.push({ n: who, t: seg });
    who = m[1].trim(); last = m.index + m[0].length;
  }
  const rest = text.slice(last).trim();
  if (rest) parts.push({ n: who, t: rest });
  return parts;
}
function bbs_(req) {
  const tops = bbsTopics_(), topics = tops.map(t => ({ id: t.id, name: t.name, at: t.at, n: t.n }));
  const th = req && req.topic ? bbsThread_(req.topic) : (tops[0] && tops[0].th);
  if (!th) return { found: false, posts: [], topics: topics, gv: GAS_VER };
  const nm = bbsTopicName_(th.getFirstMessageSubject()), grp = tops.find(x => x.name === nm), tid = grp ? grp.id : th.getId();
  const ms = (grp ? grp.ths : [th]).reduce((a, x) => a.concat(x.getMessages()), []).sort((a, b) => a.getDate() - b.getDate()), posts = [];
  // 名前（【たく】など）がない書き込み：【たく】で書いたことのある差出人なら「たく」、それ以外は「名前なし」（AIの投稿をたくと取り違えない） 20261219m
  const me = {}, adr = m => (String(m.getFrom()).toLowerCase().match(/[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/) || [''])[0];
  ms.forEach(m => { if (!m.isInTrash() && /^\s*【\s*(たく|タク|拓翼|taku)\s*[】（(]/i.test(bbsStrip_(m.getPlainBody()))) me[adr(m)] = 1; });
  ms.forEach((m, i) => {
    if (m.isInTrash()) return;
    const at = m.getDate().getTime();
    bbsSplit_(bbsStrip_(m.getPlainBody()), me[adr(m)] ? 'たく' : '名前なし').forEach((p, k) => posts.push({ id: i + ':' + k, n: p.n, t: p.t.slice(0, 4000), at: at }));
  });
  return { found: true, topic: tid, name: nm, posts: posts.slice(-300), n: ms.length, at: Date.now(), topics: topics, gv: GAS_VER };
}
function bbsAddrs_(m) {
  return [m.getFrom(), m.getTo(), m.getCc()].join(',').toLowerCase().match(/[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}/g) || [];
}
function bbsPost_(req) {
  const text = String(req.text || '').trim();
  if (!text) throw new Error('本文が空です');
  if (text.length > 2000) throw new Error('長すぎます（2000字まで）');
  const lk = LockService.getScriptLock(); lk.waitLock(20000);
  try {
    const th = bbsThread_(req.topic);
    if (!th) throw new Error('件名「' + BBS_SUBJECT + '」のスレッドが見つかりません');
    const ms = th.getMessages(), ok = {};
    bbsAddrs_(ms[0]).forEach(a => ok[a] = 1);
    const last = ms[ms.length - 1], to = bbsAddrs_(last);
    if (!to.length || to.some(a => !ok[a])) throw new Error('最後のメールの宛先が最初のメールと違うため送りませんでした');
    const hd = /^[ \t\u3000]*【([^】\n]{1,16})】/.exec(text);   // 先頭に【Gemini】などがあれば、その名前のまま（AIの文を貼って送るとき） 20261219q
    last.replyAll(hd && BBS_NAMES_.test(hd[1].trim()) ? text : '【たく】\n' + text);
  } finally { lk.releaseLock(); }
  return bbs_({ topic: req.topic });
}
/* ===== Grok朝レポート（件名「Grok朝レポート」のメールを読むだけ。送らない） 20261217zv =====
 *  Grok（クロ）が毎朝送るレポートを、ホームの「Grok朝レポート」タブで読むため。返すのは本文・件名・時刻だけ（アドレスは返さない）。 */
const GROK_SUBJECT = 'Grok朝レポート';
/* 日本株の日足（トレーディングデスクの本物の値動き用）。Yahoo!ファイナンスの公開チャートを読むだけで、注文などはしない。20261217zy */
function jpq_(req) {
  const code = String(req.code || '').trim().toUpperCase();
  if (!/^[0-9][0-9A-Z]{3}$/.test(code)) throw new Error('bad code');
  const res = UrlFetchApp.fetch('https://query1.finance.yahoo.com/v8/finance/chart/' + code + '.T?range=6mo&interval=1d', { muteHttpExceptions: true, headers: { 'User-Agent': 'Mozilla/5.0' } });
  if (res.getResponseCode() !== 200) throw new Error('yahoo ' + res.getResponseCode());
  const j = JSON.parse(res.getContentText()), r = j && j.chart && j.chart.result && j.chart.result[0];
  if (!r || !r.timestamp) throw new Error('no data');
  const q = r.indicators.quote[0], xs = [];
  r.timestamp.forEach((t, i) => { if (q.close[i] == null) return; xs.push({ d: Utilities.formatDate(new Date(t * 1000), 'Asia/Tokyo', 'yyyy-MM-dd'), c: q.close[i], v: q.volume[i] || 0 }); });
  return { code, nm: r.meta.shortName || '', xs, at: (r.meta.regularMarketTime || 0) * 1000, price: r.meta.regularMarketPrice, cur: r.meta.currency || 'JPY', gv: GAS_VER };
}

function grokRep_() {
  const ts = GmailApp.search('subject:"' + GROK_SUBJECT + '"', 0, 30), out = [];
  ts.forEach(t => t.getMessages().forEach(m => {
    if (m.isInTrash() || String(m.getSubject() || '').indexOf(GROK_SUBJECT) < 0) return;
    const t1 = bbsStrip_(m.getPlainBody());
    if (t1) out.push({ id: m.getId(), s: String(m.getSubject() || '').slice(0, 120), t: t1.slice(0, 8000), at: m.getDate().getTime() });
  }));
  out.sort((a, b) => b.at - a.at);
  return { reps: out.slice(0, 30), at: Date.now(), gv: GAS_VER };
}
/** エディタから1回実行して、Gmail を読む・送る許可を出す */
function authorizeBbs() {
  const ts = bbsTopics_();
  Logger.log('このスクリプトのコード版: ' + GAS_VER);
  Logger.log(ts.length ? 'AI掲示板が見つかりました（議題 ' + ts.length + '件：' + ts.map(t => t.name).join('、') + '）' : '件名「' + BBS_SUBJECT + '」のスレッドが見つかりません');
}
