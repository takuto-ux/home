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
  if (KEYS.indexOf(k) < 0) throw new Error('bad key');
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
  let mig = null;
  try { mig = migrate_(); } catch (x) { }
  const fix = mig ? { migrated: mig.length } : {};
  try {
    const want = PropertiesService.getScriptProperties().getProperty('APP_PASSWORD');
    if (!want) return json_({ ok: false, error: 'nopass', ...fix });
    if (String(req.pass || '') !== want) { Utilities.sleep(800); return json_({ ok: false, error: 'auth', ...fix }); }
    return json_({ ok: true, data: route_(req), ...fix });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message || err) });
  }
}

function route_(req) {
  switch (req.action) {
    case 'ping': return { t: Date.now() };
    case 'get': return read_(key_(req.key));
    case 'getAll': { const o = {}; KEYS.forEach(k => o[k] = read_(k)); return o; }
    case 'put': return put_(key_(req.key), req.recs || {});
    case 'news': return news_(String(req.cat || 'top'));
    case 'healthIn': return healthIn_(req);
  }
  throw new Error('unknown action');
}

/** iPhone のショートカットから、ヘルスケアの1日分を受け取る（健康タブの hk に入れる）
 *  送る項目: date(yyyy-MM-dd, 省略時は今日) steps kcal exercise distance weight workouts sleep  ※数値は "8,123" や "65.2 kg" でも可 */
function num_(v) {
  if (v == null || v === '') return null;
  if (Array.isArray(v)) v = v[0];
  const n = parseFloat(String(v).replace(/[,，\s]/g, '').replace(/[^\d.\-]/g, ''));
  return isFinite(n) ? n : null;
}
function healthIn_(req) {
  let date = String(req.date || '').trim().replace(/\//g, '-');
  const m = date.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  date = m ? m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2) : Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd');
  const hk = { at: Date.now() };
  const put = (k, v, d) => { const n = num_(v); if (n != null) hk[k] = d == null ? Math.round(n) : Math.round(n * Math.pow(10, d)) / Math.pow(10, d); };
  put('steps', req.steps); put('kcal', req.kcal); put('exercise', req.exercise);
  put('distance', req.distance, 2); put('weight', req.weight, 1); put('sleep', req.sleep, 1);
  if (req.workouts) hk.workouts = String(Array.isArray(req.workouts) ? req.workouts.join('\n') : req.workouts).slice(0, 500);
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const cur = read_('health');
    const rec = cur[date] && !cur[date].del ? cur[date] : { id: date };
    rec.hk = Object.assign({}, rec.hk || {}, hk); rec.u = Date.now();   // 空で届いた項目は前の値を残す
    cur[date] = rec;
    write_('health', cur);
    return { saved: date, hk: rec.hk };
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
