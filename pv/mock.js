/* 見本データ（本物ではない）。?h=時刻&d=日付&t=dark&tab=home&w=390 */
(() => {
  const q = new URLSearchParams((typeof location !== 'undefined' && location.search) || '');
  const D0 = Date, Q = window.__Q || {}, g = (k, d) => Q[k] != null ? Q[k] : q.get(k) != null ? q.get(k) : d;
  const day = g('d', '2026-12-22'), hm = g('h', '08:05');
  const want = new D0(day + 'T' + hm + ':00+09:00').getTime(), off = want - D0.now();
  const JST = 9 * 36e5, loc = -new D0(want).getTimezoneOffset() * 60e3, sh = JST - loc;   // 端末の時差を足して日本時間に見せる
  class FD extends D0 { constructor(...a) { if (!a.length) super(D0.now() + off + sh + (window.__adv || 0)); else super(...a); } static now() { return D0.now() + off + sh + (window.__adv || 0); } }
  window.Date = FD; if (typeof location !== 'undefined' && /pv/.test(location.pathname) && !q.get('live')) document.addEventListener('DOMContentLoaded', () => { document.body.inert = true; });
  const p2 = n => String(n).padStart(2, '0'), ymd = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
  const t = ymd(new FD()), add = n => { const d = new FD(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return ymd(d); };
  const mem = {}; const LS = { getItem: k => k in mem ? mem[k] : null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; }, clear() { }, key: i => Object.keys(mem)[i], get length() { return Object.keys(mem).length; } };
  Object.defineProperty(window, 'localStorage', { value: LS, configurable: true });
  LS.setItem('hm_pass', 'x'); LS.setItem('kk_pass', 'x'); LS.setItem('hm_theme', g('t', 'light')); LS.setItem('hm_htab', g('tab', 'home'));
  if (g('pub', '')) LS.setItem('hm_pub', '1');
  const now = FD.now(), H = {};
  for (let i = 0; i < 9; i++) if (i !== 3 && !(i === 0)) H[add(-i)] = { id: add(-i), u: now - i * 864e5, wa: 4, sl: 6.5, w: 65.2, hk: { steps: 6200 + i * 700, kcal: 380, at: now - i * 864e5 } };
  H[t] = { id: t, u: now, wa: 3, hk: { steps: 1240, kcal: 90, at: now - 36e5 } };
  H['memo:1'] = { id: 'memo:1', t: 'memo', tx: '牛乳を買う', at: now - 7e6, u: now }; H['memo:2'] = { id: 'memo:2', t: 'memo', tx: '発表スライドの図3を差し替える（軸の単位をMPaに）', at: now - 9e6, u: now };
  H['anv:1'] = { id: 'anv:1', t: 'anniv', name: '見本さん', date: '2003-01-04', kind: '誕生日', u: now };
  H['cfg:fun'] = { id: 'cfg:fun', t: 'hmcfg', items: [{ n: 'クリスマスのディナー', d: add(3) }], u: now };
  H['cfg:links'] = { id: 'cfg:links', t: 'hmcfg', items: [{ n: '大学ポータル', u: 'https://example.com/' }, { n: '論文検索', u: 'https://example.org/' }], u: now };
  const wx = k => { const T = [], tt = [], c = [], pr = [], base = pdt => pdt; for (let i = 0; i < 72; i++) { const d = add(Math.floor(i / 24)), h = i % 24; T.push(`${d}T${p2(h)}:00`); tt.push(4 + 6 * Math.sin((h - 8) / 24 * 6.28)); c.push(i < 30 ? 1 : i < 48 ? 61 : 3); pr.push(i < 30 ? 5 : i < 48 ? 80 : 20); }
    return { current: { temperature_2m: 5.4, weather_code: 1, apparent_temperature: 2, relative_humidity_2m: 40, wind_speed_10m: 3 }, daily: { time: [add(0), add(1), add(2)], weather_code: [2, 61, 3], temperature_2m_max: [10.2, 7.8, 9], temperature_2m_min: [-1.4, 3.1, 2], precipitation_probability_max: [5, 80, 20], sunrise: [0, 1, 2].map(i => add(i) + 'T06:47'), sunset: [0, 1, 2].map(i => add(i) + 'T16:32') }, hourly: { time: T, temperature_2m: tt, weather_code: c, precipitation_probability: pr } }; };
  const EV = [{ id: 'e0', title: '国際シンポジウム（見本）', start: add(-1), end: add(2), allDay: true, location: '' }, { id: 'e1', title: '研究室ゼミ', start: t + 'T13:30', end: t + 'T15:00', location: '' }, { id: 'e2', title: '進捗報告（オンライン）', start: t + 'T17:00', end: t + 'T18:00', location: 'Zoom' }, { id: 'e3', title: 'バイト', start: add(5) + 'T17:00', end: add(5) + 'T22:00' }, { id: 'e4', title: '夜勤の見本', start: add(-1) + 'T22:00', end: t + 'T01:00' }, { id: 'e5', title: '忘年会', start: add(4) + 'T18:30', end: add(4) + 'T21:00' }];
  const TD = [{ id: 't1', title: '見本のやること（図を直す）', due: t, priority: 'high' }, { id: 't2', title: '輪講の資料を印刷する', due: add(1), priority: 'mid' }, { id: 't3', title: '見本の書類を出す', due: add(-3), priority: 'mid' }, { id: 't4', title: '見本の原稿 本提出', due: add(20), priority: 'high' }, { id: 't5', title: '部屋の掃除', due: '', priority: 'low' }, { id: 't6', title: 'レポート', due: t, done: true }];
  const news = c => ({ at: now - 12 * 60e3, items: [1, 2, 3, 4, 5].map(i => ({ t: `見本のニュース見出し${i}：長めの見出しが2行に折り返すときの見え方を確かめる文章です`, d: '見本の本文です。', l: 'https://example.com/' + c + i, p: new FD(now - i * 47 * 60e3).toISOString() })) });
  const API = { ping: () => ({}), getAll: () => ({ shop: {}, travel: {}, words: {}, health: H, food: {} }), put: b => b.recs || {}, news: b => news(b.cat), traininfo: () => ({ ok: 1, at: now - 20 * 60e3, asOf: '', lines: { utsunomiya: { normal: true }, uenotokyo: { normal: g('late', '') ? false : true, word: '遅延' }, chuo: { normal: true } } }),
    diary: () => ({ days: { [add(-7)]: { claude: { summary: '論文の再投稿を終えた日。', did: ['論文を再投稿', '掃除'] }, mine: { text: 'つかれたけど終わってよかった。' } } } }), backupInfo: () => ({ ok: 1, last: now - 2 * 864e5, at: now - 2 * 864e5 }), bbs: () => ({ topics: [{ id: 'a', name: '見本の議題' }], posts: [{ n: 'ChatGPT', t: '見本の書き込み', at: now }] }), get: () => ({}), grokRep: () => ({ items: [] }), jpq: () => ({}), locGet: () => ({}) };
  const R = o => ({ ok: true, status: 200, json: async () => o, text: async () => JSON.stringify(o) }), F0 = window.fetch ? window.fetch.bind(window) : null;
  window.__calls = [];
  window.fetch = async (u, o) => { u = String(u && u.url || u); await new Promise(r => setTimeout(r, 30)); window.__calls.push(u);
    if (/open-meteo/.test(u)) { if (g('wxerr', '')) throw new Error('x'); return R(wx()); }
    if (/script\.google\.com/.test(u)) { const b = JSON.parse(o.body); if (b.action === 'range') { window.__range = (window.__range || 0) + 1; return R({ ok: true, data: { todos: TD, events: EV, holidays: {} } }); }
      if (b.action === 'list') return R({ ok: true, records: [{ id: '1', type: 'expense', date: t.slice(0, 7) + '-03', amount: 42000, myShare: 42000, category: '家賃' }, { id: '2', type: 'expense', date: t, amount: 980, myShare: 980, category: '食費' }] });
      if (API[b.action]) return R({ ok: true, data: API[b.action](b) }); return R({ ok: true, data: {} }); }
    if (/version\.txt/.test(u)) return { ok: true, text: async () => (window.__ver || (0, eval)('APP_VER')), json: async () => ({}) };
    if (/^https?:/.test(u) && !u.startsWith(location.origin)) throw new Error('blocked'); return F0 ? F0(u, o) : R({}); };
})();

;(()=>{const q=new URLSearchParams(location.search),a=+q.get('adv');if(!a)return;document.addEventListener('DOMContentLoaded',()=>{document.body.inert=false});setTimeout(()=>{const m=document.querySelector('#wremIn');if(q.get('typ')&&m){m.value='65.2';m.focus({preventScroll:true})}},3000);setTimeout(()=>{window.__adv=70e3},a)})();