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

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function doGet() { return json_({ ok: true, app: 'home' }); }

function doPost(e) {
  let req;
  try { req = JSON.parse(e.postData.contents); } catch (x) { return json_({ ok: false, error: 'bad request' }); }
  try {
    const want = PropertiesService.getScriptProperties().getProperty('APP_PASSWORD');
    if (!want) return json_({ ok: false, error: 'nopass' });
    if (String(req.pass || '') !== want) { Utilities.sleep(800); return json_({ ok: false, error: 'auth' }); }
    return json_({ ok: true, data: route_(req) });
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
  }
  throw new Error('unknown action');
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
