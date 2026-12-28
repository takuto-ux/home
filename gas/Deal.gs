/* Museの専用の入口：特売を入れることだけができる（ページは /muse/）。
   このファイルの DEAL_ の中は tools/dealgs.py が deal.js・app.js から写す。手で直さない。
   ・鍵はパスワードとは別。鍵そのものは残さず、照合用の値（SHA-256）だけをスクリプト プロパティ MUSE_KEY に置く。作る・取り消すのはパスワードでログインした画面だけ。
   ・この鍵でできるのは dealIn だけ。返すのは入った件数と、送られてきた行のうち入らなかった行だけで、ほかの記録は返さない。
   ・書くのは food.json の特売（t:'tk'）と、最後に入った時刻（tkm:last）だけ。 */
const DEAL_ = (() => {
const WD = '日月火水木金土';
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = () => ymd(new Date());
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const norm = s => String(s || '').toLowerCase().replace(/[\s　・\-_]/g, '');
const tkN = s => String(s ?? '').normalize('NFKC').replace(/⁄/g, '/').replace(/[〜～]/g, '~').replace(/[‐‑–—−]/g, '-').trim();
const TK_Y = /^(本体|税込|税抜|税別)?\s*[¥\\]?\s*\d[\d,]*(\.\d+)?\s*(円|$)|\d[\d,]*(\.\d+)?\s*円|¥\s*\d|半額|\d+\s*(%|割)\s*(引|OFF)/i;
function tkPrice(s) {
  const t = tkN(s).replace(/,/g, ''), inn = /税込(?:み|価格)?\s*[^\d]{0,3}(\d+(?:\.\d+)?)/.exec(t), num = /(\d+(?:\.\d+)?)\s*円/.exec(t) || /[¥\\]\s*(\d+(?:\.\d+)?)/.exec(t) || /^\s*(\d+(?:\.\d+)?)\s*(?:\(.*\))?\s*$/.exec(t);
  const ex = /税抜|税別|本体|\+\s*税/.test(t), ic = /税込/.test(t); if (inn && ex) return { pr: +inn[1], tax: 'in' };
  return { pr: num ? +num[1] : null, tax: ex ? 'ex' : ic ? 'in' : '' };
}
function tkDate(s) {
  const t = tkN(s), T = today(); if (!t) return { from: '', until: '' };
  const near = (m, d) => { const y = +T.slice(0, 4), p = v => String(v).padStart(2, '0'), ok = v => { const x = pd(v); return x.getMonth() + 1 === m && x.getDate() === d; }; return [y - 1, y, y + 1].map(v => `${v}-${p(m)}-${p(d)}`).filter(ok).sort((a, b) => Math.abs(pd(a) - pd(T)) - Math.abs(pd(b) - pd(T)))[0] || ''; };
  const L = [], re = /(\d{4})[-\/.年](\d{1,2})[-\/.月](\d{1,2})日?|(\d{1,2})[\/月](\d{1,2})日?/g; let m;
  while ((m = re.exec(t))) L.push(m[1] ? (+m[2] >= 1 && +m[2] <= 12 && +m[3] >= 1 && +m[3] <= 31 ? `${m[1]}-${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}` : '') : near(+m[4], +m[5]));
  const D = L.filter(Boolean); if (D.length) { const r = /[\d日)]\s*~\s*\d/.test(t) && D.length === 1 ? /~\s*(\d{1,2})日?/.exec(t) : null; if (r) { const e = near(+D[0].slice(5, 7), +r[1]); if (e >= D[0]) return { from: D[0], until: e }; } return { from: D.length > 1 && D[0] <= D[D.length - 1] ? D[0] : '', until: D[D.length - 1] }; }
  if (/本日|今日|当日/.test(t)) return { from: '', until: T }; if (/明日/.test(t)) return { from: '', until: addD(T, 1) };
  const w = /([日月火水木金土])曜/.exec(t); if (w) return { from: '', until: addD(T, (WD.indexOf(w[1]) - pd(T).getDay() + 7) % 7) };
  const o = /^~?\s*(\d{1,2})日/.exec(t); if (o) { for (let i = 0; i < 31; i++) if (+addD(T, i).slice(8) === +o[1]) return { from: '', until: addD(T, i) }; }
  return { from: '', until: '' };
}
const tkCell = s => String(s ?? '').trim().slice(0, 60);
function tkParse(text) {
  const ok = [], ng = []; let shop0 = '';
  String(text || '').split(/\r?\n/).forEach(raw => {
    const l = tkN(raw).replace(/^```.*$/, ''); if (!l || /^[|\-:\s=]+$/.test(l)) return;
    const hd = /^【([^】]+)】$/.exec(l); if (hd) { shop0 = tkCell(hd[1]); return; }
    let c = l.replace(/^[・●•*]\s*|^-\s+/, '').split(/\||\t/).map(x => x.trim());
    if (c.length > 5 && !c[0] && !c[c.length - 1]) c = c.slice(1, -1);
    if (c.some(x => x === '品名')) return;   // 見出しの行
    if (c.length === 1) { const m = /^(.+?)\s+((?:本体|税込|税抜)?\s*¥?\s*\d[\d,]*(?:\.\d+)?\s*円?(?:\([^)]*\))?)(?:\s+(.*))?$/.exec(c[0]); if (!m || !/円|¥/.test(m[2])) { ng.push(raw.trim()); return; } c = ['', m[1], m[2], ...(m[3] || '').split(/\s+(?=[~\d]+[\/月])/)]; }
    else if (TK_Y.test(c[1]) && !(c[2] && TK_Y.test(c[2]) && /円|¥/.test(c[2]) && !/円|¥/.test(c[1]))) c.unshift('');   // 店が抜けて「品名｜値段…」になっている
    const [shop, nm, px = '', un = '', dt = '', ...me] = c;
    if (!nm || /^[\d\s円¥,.]+$/.test(nm)) { ng.push(raw.trim()); return; }
    ok.push(tkRec({ shop: shop || shop0, nm, px, un, dt, me: me.filter(Boolean).join(' ') }));
  });
  return { ok, ng };
}
function tkRec(o) {
  const p = tkPrice(o.px || ''), d = tkDate(o.dt || ''); let un = tkCell(o.un), m;
  if (!un && (m = /(\d+\s*(?:個|本|枚|袋|パック|玉|束|丁|切れ|缶))で/.exec(tkN(o.px)))) un = m[1];
  return { t: 'tk', shop: tkCell(o.shop), nm: tkCell(o.nm), px: tkCell(o.px), pr: p.pr, tax: p.tax, un, dt: tkCell(o.dt), from: d.from, until: d.until, me: tkCell(o.me) };
}
const TK_MAX = 120;
const tkId = r => [tkSn(r.shop), norm(r.nm), norm(r.un), r.until || ''].join('|');
const tkSn = s => norm(tkN(s)).replace(/[ヶヵが](?=[^ぁ-ん])/g, 'ケ').replace(/[()（）]/g, '');
function tkMine(nm, L) {
  const a = tkSn(nm); if (!L.length) return nm;
  const s = L.find(x => tkSn(x.nm) === a) || L.find(x => { const b = tkSn(x.nm); return b.length > 2 && a.length > 2 && (a.includes(b) || b.includes(a)); }); if (s) return s.nm;
  return L.some(x => { const b = tkSn(x.nm); let i = 0; while (i < a.length && a[i] === b[i]) i++; return i >= 4; }) ? nm : '';
}
const tkOver = (r, d = today()) => r.gone ? true : r.until ? r.until < d : Date.now() - (r.at || 0) > 7 * 864e5;   // 期限が書いていないものは、入れて7日たったら終わった扱い
function tkMuse(text, io) {
  const T = today(), L = io.shops(), far = addD(T, 60), { ok, ng } = tkParse(text), bad = ng.map(l => [l, '読めない形']), ln = r => [r.shop, r.nm, r.px, r.un, r.dt].join('｜'), xs = []; let n = 0, u = 0, same = 0;
  ok.forEach(r => { const sh = r.shop && tkMine(r.shop, L), w = !r.shop ? '店の名前がない' : !sh ? 'いつもの店にない店' : r.pr == null && !/半額|割|%/.test(tkN(r.px)) ? '値段がない' : r.until && r.until < T ? '期限が過ぎている' : r.until > far ? '期限が先すぎる' : xs.length >= TK_MAX ? `1回に入れられるのは${TK_MAX}件まで` : '';
    if (w) bad.push([ln(r), w]); else xs.push({ ...r, shop: sh }); });
  const all = io.raw(), M = new Map(all.filter(r => !tkOver(r)).map(r => [tkId(r), r])), seen = new Set(xs.map(tkId)), shops = new Set(xs.map(r => tkSn(r.shop)));
  all.forEach(r => { if (r.src === 'muse' && !r.until && !r.gone && shops.has(tkSn(r.shop)) && !seen.has(tkId(r)) && ymd(new Date(r.at || 0)) < T) io.put({ ...r, gone: T }); });
  const free = io.raw().filter(r => r.src === 'muse' && tkOver(r)).map(r => r.id);
  xs.forEach(r => { const k = tkId(r), e = M.get(k); if (e && (e.off || e.fix)) { same++; return; }
    if (e) u++; else n++; M.set(k, io.put(e ? { ...e, ...r, at: Date.now() } : { ...r, src: 'muse', id: free.shift() || uid('tk:'), at: Date.now() })); });
  if (n || u || same) { const o = io.get('tkm:last') || {}; io.put({ id: 'tkm:last', t: 'tkm', d0: o.d0 || T, at: Date.now(), n: n + u }); }   // 朝の見張り用：最後に入った時刻と、始めた日
  return { n, u, same, bad };
}
return { save: tkMuse };
})();
const DEAL_MAX_ = 20000, DEAL_DAY_ = 30;   // 1回の文字数と、1日に入れられる回数
function dealProp_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty('MUSE_KEY') || 'null'); } catch (e) { return null; } }
function dealHash_(s) { return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''), Utilities.Charset.UTF_8).map(b => ((b + 256) % 256).toString(16).padStart(2, '0')).join(''); }
/* パスワードでログインした画面から：鍵の様子・作る・取り消す */
function dealKeyInfo_() { const k = dealProp_(); return k ? { on: true, at: k.at, last: k.last || 0 } : { on: false }; }
function dealKeySet_(req) {
  if (!/^[0-9a-f]{64}$/.test(String(req.h || ''))) throw new Error('鍵の形が違います');
  PropertiesService.getScriptProperties().setProperty('MUSE_KEY', JSON.stringify({ h: String(req.h), at: Date.now() })); return dealKeyInfo_();
}
function dealKeyDel_() { PropertiesService.getScriptProperties().deleteProperty('MUSE_KEY'); return { on: false }; }
/* Museから：{ action:'dealIn', key, text }。doPost がパスワードを見る前にここへ来る */
function dealIn_(req) {
  const k0 = dealProp_(); if (!k0 || dealHash_(req.key) !== k0.h) { Utilities.sleep(800); return { ok: false, error: 'dealkey' }; }
  const text = String(req.text || ''); if (req.check) return { ok: true, data: { ready: true } };
  if (!text.trim()) return { ok: false, error: '特売の文が空です' }; if (text.length > DEAL_MAX_) return { ok: false, error: '文が長すぎます（' + DEAL_MAX_ + '文字まで）' };
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const k = dealProp_(); if (!k || k.h !== k0.h) return { ok: false, error: 'dealkey' };   // 待つ間に取り消された
    const day = Utilities.formatDate(new Date(), 'Asia/Tokyo', 'yyyy-MM-dd'), c = k.day === day ? k.n || 0 : 0; if (c >= DEAL_DAY_) return { ok: false, error: '今日はもう' + DEAL_DAY_ + '回入れました。明日また入れてください' };
    const f = file_('food.json'), cur = f ? JSON.parse(f.getBlob().getDataAsString('UTF-8')) : {};   // 読めないときは、空で上書きしないよう止まる
    const live = () => Object.keys(cur).map(id => cur[id]).filter(r => r && !r.del);
    const s = DEAL_.save(text, { raw: () => live().filter(r => r.t === 'tk'), shops: () => live().filter(r => r.t === 'tks'), get: id => (cur[id] && !cur[id].del ? cur[id] : null),
      put: r => { if (r.t !== 'tk' && r.id !== 'tkm:last') throw new Error('特売のほかは書けません'); r.u = Date.now(); cur[r.id] = r; return r; } });
    if (s.n || s.u || s.same) write_('food', cur);
    PropertiesService.getScriptProperties().setProperty('MUSE_KEY', JSON.stringify(Object.assign({}, k, { last: Date.now(), day: day, n: c + 1 })));
    return { ok: true, data: { n: s.n, u: s.u, same: s.same, bad: s.bad.slice(0, 40).map(x => [String(x[0]).slice(0, 120), x[1]]), nbad: s.bad.length } };
  } finally { lock.releaseLock(); }
}
