'use strict';
/* ===== 設定 ===== */
const APP_VER = '20261228p';   // version.txt と同じ値にする（違えば新しい版を読み直す）
const API_URL = 'https://script.google.com/macros/s/AKfycbyneO0PTbsJxVkxkdGW8Rm7K_ppM93TPqB5yoaD7_VilyhSKEBJ0QmsvtY3ZFvdqSdD/exec';
const SCHEDULE_URL = 'https://takuto-ux.github.io/schedule/';
const LOC = { name: '栃木県小山市', lat: 36.3147, lon: 139.8003 };
const KEYS = ['shop', 'travel', 'words', 'health', 'food'];
const WD = '日月火水木金土';
const LAB = '大人男子ラボ（@otona.danshi_labo）';

/* ===== 小物 ===== */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const pd = s => { const [y, m, d] = s.slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ymd(d); };
const today = () => ymd(new Date());
const md = s => { const d = pd(s); return `${d.getMonth() + 1}/${d.getDate()}(${WD[d.getDay()]})`; };
const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const hashStr = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '';
const norm = s => String(s || '').toLowerCase().replace(/[\s　・\-_]/g, '');

/* ===== エラーの記録（設定で見られる・最新10件） ===== */
const errGet = () => { try { return JSON.parse(localStorage.getItem('hm_errs') || '[]'); } catch (e) { return []; } };
function errLog(src, msg) {
  try {
    const xs = errGet(), m = String(msg || '').replace(/https?:\/\/[^\s?#]+[?#]\S*/g, u => u.split(/[?#]/)[0]).slice(0, 200), h = location.hash.slice(1) || 'home';
    const l = xs[0]; if (l && l.s === src && l.m === m && Date.now() - l.t < 60e3) { l.n = (l.n || 1) + 1; l.t = Date.now(); }
    else xs.unshift({ t: Date.now(), s: String(src).slice(0, 40), m, p: h.slice(0, 20) });
    localStorage.setItem('hm_errs', JSON.stringify(xs.slice(0, 10)));
  } catch (e) { }
}
window.addEventListener('error', e => {
  const t = e.target;
  if (t && t !== window && (t.src || t.href)) errLog('読み込み', (t.tagName || '').toLowerCase() + ' ' + (t.src || t.href));
  else errLog('スクリプト', (e.message || 'エラー') + (e.filename ? ' @' + e.filename.split('/').pop() + ':' + e.lineno : ''));
}, true);
window.addEventListener('unhandledrejection', e => { const r = e.reason; errLog('非同期', r && r.message ? r.message : String(r)); });

/* ===== アイコン ===== */
const P = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const IC = {
  back: P('<path d="M15 5l-7 7 7 7"/>'),
  chat2: P('<path d="M4 5h11a2 2 0 012 2v6a2 2 0 01-2 2H9l-4 3v-3H4a2 2 0 01-2-2V7a2 2 0 012-2z"/><path d="M19 9h1a2 2 0 012 2v6a2 2 0 01-2 2h-1v3l-4-3h-3"/>'),
  pal: P('<path d="M12 3a9 9 0 100 18c1.2 0 1.8-.9 1.4-2-.4-1.2.4-2 1.6-2H17a4 4 0 004-4c0-5.5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.2"/><circle cx="10" cy="7" r="1.2"/><circle cx="15" cy="7.5" r="1.2"/>'),
  gem: P('<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 4l3 16 3-16"/>'),
  globe: P('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>'),
  pillar: P('<path d="M3 9l9-5 9 5M4 9h16M6 9v8M10 9v8M14 9v8M18 9v8M4 20h16M3 17h18"/>'),
  ext: P('<path d="M14 4h6v6M20 4l-9 9M18 14v6H4V6h6"/>'),
  right: P('<path d="M9 5l7 7-7 7"/>'),
  chart: P('<path d="M4 20V4M4 20h16"/><path d="M7 16l4-5 3 3 5-7"/>'),
  tvset: P('<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 3l4 4 4-4"/>'),
  anime: P('<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/><path d="M10.2 11v1.2M13.8 11v1.2"/>'),
  film: P('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>'),
  link: P('<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>'),
  pulse: P('<path d="M3 12h4l2-6 4 12 2-6h6"/>'),
  cal: P('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4M8 14h3"/>'),
  bag: P('<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 016 0v2"/>'),
  chef: P('<path d="M7 14a4 4 0 01-.5-7.9A5 5 0 0117.5 6.1 4 4 0 0117 14"/><path d="M7 14v6h10v-6M7 17h10"/>'),
  heart: P('<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/><path d="M6.5 12h3l1.5-2.5 2 5 1.5-2.5h3"/>'),
  news: P('<rect x="3" y="4" width="15" height="16" rx="2"/><path d="M18 8h3v10a2 2 0 01-2 2M7 8h7M7 12h7M7 16h4"/>'),
  plane: P('<path d="M10.5 13.5L3 11l1.5-1.5 8 .5 4-4a2 2 0 013 3l-4 4 .5 8L14.5 22 12 14.5"/>'),
  book: P('<path d="M4 5a2 2 0 012-2h13v15H6a2 2 0 00-2 2z"/><path d="M4 20a2 2 0 002 2h13v-4M9 8h6"/>'),
  code: P('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 4l-3 16"/>'),
  mic: P('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M8 21h8"/>'),
  flag: P('<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'),
  train: P('<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 17l-2 4M15 17l2 4M8.5 14h.01M15.5 14h.01"/>'),
  wallet: P('<path d="M4 7a2 2 0 012-2h11v4"/><rect x="4" y="7" width="17" height="13" rx="2"/><path d="M16 13.5h2"/>'),
  inbox: P('<path d="M3 13l3-8h12l3 8v6H3z"/><path d="M3 13h5l1 2h6l1-2h5"/>'),
  gear: P('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 01-4 0v-.1A1.6 1.6 0 009 19.4a1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.6 1.6 0 003 14.2H3a2 2 0 010-4h.1A1.6 1.6 0 004.6 9a1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1A1.6 1.6 0 009 4.6h.1A1.6 1.6 0 0010 3.1V3a2 2 0 014 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V9a1.6 1.6 0 001.5 1H21a2 2 0 010 4h-.1a1.6 1.6 0 00-1.5 1z"/>'),
  plus: P('<path d="M12 5v14M5 12h14"/>'),
  search: P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  star: P('<path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/>'),
  pin: P('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>'),
  camera: P('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>'),
  leaf: P('<path d="M5 19c0-9 5-14 15-14 0 10-5 15-14 15"/><path d="M5 19l8-8"/>'),
  bed: P('<path d="M3 18V6M3 14h18v4M21 14v-2a3 3 0 00-3-3h-7v5"/><circle cx="7" cy="11" r="2"/>'),
  spa: P('<path d="M4 20h16M6 16c0 2 2.7 4 6 4s6-2 6-4H6z"/><path d="M9 12c-1-1.5 1-2.5 0-4M12 12c-1-1.5 1-2.5 0-4M15 12c-1-1.5 1-2.5 0-4"/>'),
  party: P('<path d="M4 20l5-14 9 9z"/><path d="M14 4v2M18 6l-1.5 1.5M20 10h-2M12 8l1-1"/>'),
  food: P('<path d="M7 3v8a2 2 0 002 2v8M5 3v5a2 2 0 002 2M9 3v5a2 2 0 01-2 2M17 21V3c-2 1-3 4-3 8h3"/>'),
  bread: P('<path d="M6 20v-8.6A4 4 0 018 4h8a4 4 0 012 7.4V20z"/><path d="M10 9v3M14 9v3"/>'),
  cake: P('<path d="M6.5 12h11L16 20H8z"/><path d="M5.5 12a3 3 0 01.8-4.8 4 4 0 017.2-2.4 4 4 0 015.7 5A3 3 0 0118.5 12"/><path d="M10.5 12l.4 8M13.5 12l-.4 8"/>'),
  cup: P('<path d="M4 10h13v4a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M17 11.5h1.5a2.5 2.5 0 010 5H16"/><path d="M8.5 3.5c-.8 1.2.8 1.8 0 3.5M12.5 3.5c-.8 1.2.8 1.8 0 3.5"/>'),
  ramen: P('<path d="M3 11h18a9 9 0 01-18 0z"/><path d="M8.5 20.5h7"/><path d="M8 3c-.9 1.4.9 2.4 0 4.5M12 3c-.9 1.4.9 2.4 0 4.5M16 3c-.9 1.4.9 2.4 0 4.5"/>'),
  beer: P('<path d="M5 7h10v12a1.5 1.5 0 01-1.5 1.5h-7A1.5 1.5 0 015 19z"/><path d="M15 9.5h2a2 2 0 012 2v3a2 2 0 01-2 2h-2"/><path d="M8 11v6M12 11v6"/><path d="M5 7a2.5 2.5 0 014-2 2.5 2.5 0 016 2"/>'),
  rice: P('<path d="M3.5 12h17a8.5 8.5 0 01-17 0z"/><path d="M9 20.5h6"/><path d="M7 12a5 5 0 0110 0"/><path d="M14 8l7-5M16 9l6-3"/>'),
  sushi: P('<rect x="3.5" y="11" width="17" height="7.5" rx="3.75"/><path d="M4.5 11.5C6.5 7.5 17.5 7.5 19.5 11.5"/><path d="M9 8.6l1.6 2.6M13.4 8.4l1.6 2.6"/>'),
  grill: P('<path d="M12 3c2.2 3 5 5 5 9a5 5 0 01-10 0c0-2 1-3.2 2-4 0 2 1 3 2 3 0-3-1.2-5 1-8z"/><path d="M4 21h16"/>'),
  pizza: P('<path d="M3.5 6.5c5.5-3.3 11.5-3.3 17 0L12 21z"/><path d="M5.5 9.5c4-2 9-2 13 0"/><circle cx="10" cy="12" r="1"/><circle cx="13.5" cy="15" r="1"/>'),
  torii: P('<path d="M3 5c6 1.2 12 1.2 18 0M5 9h14M7 6v15M17 6v15"/>'),
  castle: P('<path d="M4 21V11h3V8h3V5h4v3h3v3h3v10z"/><path d="M10 21v-4a2 2 0 014 0v4M4 11V9M20 11V9M10 5V3M14 5V3"/>'),
  flower: P('<circle cx="12" cy="8" r="2.2"/><path d="M12 5.8c0-2.5 3.5-2.5 2.8.3 2.4-1 3.6 2.4 1 3 2.2 1.6-.2 4.3-2 2.4-.5 2.6-4 2.6-3.6 0-1.8 1.9-4.2-.8-2-2.4-2.6-.6-1.4-4 1-3-.7-2.8 2.8-2.8 2.8-.3z"/><path d="M12 13.5V21M12 18c-2-2.5-5-2.5-6-1.5M12 17c1.5-2 4-2 5-1"/>'),
  island: P('<path d="M2 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/><path d="M6 16c2-3 10-3 12 0"/><path d="M12 15V7M12 7c-1.5-2-4.5-2-6 0M12 7c1.5-2 4.5-2 6 0M12 7c-2.5-.2-4 1.2-4.5 3M12 7c2.5-.2 4 1.2 4.5 3"/>'),
  town: P('<path d="M3 21V11l4-3 4 3v10M11 21V8l5-4 5 4v13M3 21h18"/><path d="M6 14h2M6 17h2M14 11h4M14 14h4M14 17h4"/>'),
  sparkle: P('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7zM5 16l.5 1.4 1.4.5-1.4.5L5 19.8l-.5-1.4-1.4-.5 1.4-.5z"/>'),
  museum: P('<path d="M3 9l9-5 9 5M4 9h16M5 9v9M9 9v9M15 9v9M19 9v9M3 21h18M4 18h16"/>'),
  fish: P('<path d="M3 12c3-5 10-6 14-2l4-3v10l-4-3c-4 4-11 3-14-2z"/><circle cx="8" cy="11" r=".9"/>'),
  wheel: P('<circle cx="12" cy="10" r="7"/><circle cx="12" cy="10" r="1.5"/><path d="M12 3v14M5 10h14M7 5l10 10M17 5L7 15M8 21l4-9 4 9M6 21h12"/>'),
  tower: P('<path d="M12 2v4M10 6h4l1 5h-6zM9 11l-3 10M15 11l3 10M7.5 16h9M6 21h12"/>'),
  waterfall: P('<path d="M4 4h16M7 4v10M11 4v13M15 4v10M19 4v7"/><path d="M3 19c2-1.5 4-1.5 6 0s4 1.5 6 0 4-1.5 6 0"/>'),
  mountain: P('<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M7.4 10.8L9 12.5l1.5-1.6"/>'),
  wave: P('<path d="M2 12c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5 0"/><path d="M2 17c2.5-3 5-3 7.5 0s5 3 7.5 0 3.5-2 5 0"/><path d="M15 3l2 4h-4z"/>'),
  lake: P('<path d="M3 15c3-2 6-2 9 0s6 2 9 0"/><path d="M3 19c3-2 6-2 9 0s6 2 9 0"/><path d="M4 11l4-6 3 4 2-2 4 4"/>'),
  tree: P('<path d="M12 21v-5M12 3l6 8h-3l4 5H5l4-5H6z"/>'),
  sauna: P('<path d="M4 21V9l8-5 8 5v12z"/><path d="M8 21v-6h8v6"/><path d="M10 8c-.8 1 .8 1.5 0 3M14 8c-.8 1 .8 1.5 0 3"/>'),
  bath: P('<path d="M3 12h18v3a5 5 0 01-5 5H8a5 5 0 01-5-5z"/><path d="M6 12V6a2 2 0 014 0M7 20l-1 2M17 20l1 2"/>'),
  house: P('<path d="M2 11l10-7 10 7"/><path d="M4 10v10h16V10"/><path d="M9 20v-6h6v6M1 11h22"/>'),
  tent: P('<path d="M12 4L3 20h18z"/><path d="M12 4l-3 16M12 4l3 16M2 20h20"/>'),
  lantern: P('<path d="M12 2v2M9 4h6M9 20h6M12 20v2"/><path d="M8 5h8c2 3 2 11 0 15H8c-2-4-2-12 0-15z"/><path d="M7 9h10M7 15h10"/>'),
  firework: P('<path d="M12 12v9"/><path d="M12 3v3M12 12l-5-5M12 12l5-5M12 12H5M12 12h7M7 4l1.5 2M17 4l-1.5 2"/><circle cx="12" cy="12" r="1"/>'),
  music: P('<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  gift: P('<rect x="3" y="8" width="18" height="5"/><path d="M5 13v8h14v-8M12 8v13M12 8c-2-4-6-4-6-1.5S10 8 12 8zM12 8c2-4 6-4 6-1.5S14 8 12 8z"/>'),
  chili: P('<path d="M6 10c0 6 6 10 13 10-4-3-5-7-5-10a4 4 0 00-8 0z"/><path d="M10 6c0-2 1-3 3-3"/>'),
  dots: P('<circle cx="6" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="18" cy="12" r="1.4"/>'),
  house: P('<path d="M4 11l8-7 8 7"/><path d="M6 9.5V20h12V9.5M10 20v-5h4v5"/>'),
  grid: P('<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'),
  list: P('<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>'),
  map: P('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>'),
  jp: P('<path d="M17 3l2 2-1 3 2 1-3 3-2-1-2 3-3 1-2 3-4 2 1-3 3-2 1-3 3-2 2-3z"/>'),
  nav: P('<path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
  trash: P('<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>'),
  edit: P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'),
  sound: P('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>'),
  check: P('<path d="M5 12l5 5 9-10"/>'),
  x: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  ref: P('<path d="M20 11a8 8 0 10-2.3 5.7"/><path d="M20 4v7h-7"/>'),
  drop: P('<path d="M12 3s6 6.5 6 11a6 6 0 01-12 0c0-4.5 6-11 6-11z"/>'),
  moon: P('<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>'),
  walk: P('<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M8 12l2-4 4 1 2 4M12 8l-1 5"/>'),
  scale: P('<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 9a5 5 0 018 0l-3 3"/>'),
  smile: P('<circle cx="12" cy="12" r="9"/><path d="M8.5 14.5a4.5 4.5 0 007 0M9 9.5h.01M15 9.5h.01"/>'),
  fire: P('<path d="M12 21a7 7 0 01-7-7c0-4 3-6 4-10 2 2 3 4 3 6 1-1 2-2 2-4 3 2 5 5 5 8a7 7 0 01-7 7z"/>'),
  cart: P('<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.5 12h11L21 7H6.2"/>'),
  ig: P('<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17.5 6.5h.01"/>'),
};
const WXI = {
  sun: P('<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6L6 6M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>'),
  partly: P('<path d="M8.5 5.2V3.6M3.6 8.5H2M4.9 4.9L3.8 3.8M12.6 4.9l1-1"/><path d="M5.6 11.3a3.6 3.6 0 016.4-3"/><path d="M9 20h8.5a3.5 3.5 0 00.5-6.96A5 5 0 008.4 12.3 3.9 3.9 0 009 20z"/>'),
  cloud: P('<path d="M7 18h10.5a4 4 0 00.6-7.95A6 6 0 006.6 9.2 4.4 4.4 0 007 18z"/>'),
  rain: P('<path d="M7 15h10.5a3.6 3.6 0 00.5-7.15A5.5 5.5 0 007.4 7 4 4 0 007 15z"/><path d="M8 18l-1 2.5M12 18l-1 2.5M16 18l-1 2.5"/>'),
  snow: P('<path d="M7 15h10.5a3.6 3.6 0 00.5-7.15A5.5 5.5 0 007.4 7 4 4 0 007 15z"/><path d="M8 18.5h.01M12 18.5h.01M16 18.5h.01M10 21h.01M14 21h.01"/>'),
  thunder: P('<path d="M7 15h10.5a3.6 3.6 0 00.5-7.15A5.5 5.5 0 007.4 7 4 4 0 007 15z"/><path d="M12.5 15.5L10.5 19h3l-2 3"/>'),
  fog: P('<path d="M4 9h16M6 13h12M4 17h16"/>'),
};
const WMO = c => c == null ? ['cloud', '—'] : c === 0 ? ['sun', '快晴'] : c === 1 ? ['sun', '晴れ'] : c === 2 ? ['partly', '晴れ時々くもり'] : c === 3 ? ['cloud', 'くもり']
  : c <= 48 ? ['fog', '霧'] : c <= 57 ? ['rain', '霧雨'] : c <= 63 ? ['rain', '雨'] : c <= 67 ? ['rain', '強い雨'] : c <= 77 ? ['snow', '雪']
  : c <= 82 ? ['rain', 'にわか雨'] : c <= 86 ? ['snow', 'にわか雪'] : ['thunder', '雷雨'];

// 20261222c 3Dの天気アイコン（晴れ・晴れ時々くもり・くもり・雨・夜）。雪・雷・霧は線の絵のまま
const WX3 = { sun: 1, partly: 1, cloud: 1, rain: 1, moon: 1 };
const wx3 = (ic, night) => { const k = night && (ic === 'sun' || ic === 'partly') ? 'moon' : ic; return WX3[k] ? `<img class="w3" src="img/wx/${k}.webp" alt="" decoding="async">` : `<span class="w3s">${WXI[k] || WXI.cloud}</span>`; };

/* ===== テーマ ===== */
let theme = localStorage.getItem('hm_theme') === 'dark' ? 'dark' : 'light';
function applyTheme() {
  document.documentElement.dataset.theme = theme; document.documentElement.dataset.look = lookOn() ? 'bloom' : 'card';
  document.querySelector('meta[name=theme-color]').content = theme === 'dark' ? '#0d2a1f' : '#004d36';
  $$('[data-theme-set]').forEach(b => b.classList.toggle('on', b.dataset.themeSet === theme));
}
applyTheme();
const themeSeg = () => `<div class="tseg" role="group" aria-label="表示テーマ"><button data-theme-set="light" class="${theme === 'light' ? 'on' : ''}">ライト</button><button data-theme-set="dark" class="${theme === 'dark' ? 'on' : ''}">ダーク</button></div>`;

/* ===== トースト・シート ===== */
let toastT;
function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2400); }
function openSheet(html) { $('#sheetBody').innerHTML = html; $('#sheet').classList.remove('hidden'); }
function closeSheet() { $('#sheet').classList.add('hidden'); $('#sheetBody').innerHTML = ''; }

/* ===== 通信 ===== */
let pass = localStorage.getItem('hm_pass') || '';
let localOnly = localStorage.getItem('hm_local') === '1';
let busy = 0;
const API_TO = 45e3;
async function api(action, data = {}, pw = pass) {
  busy++; $('#bar').classList.add('on');
  try {
    let r;
    try {
      // 応答がないまま待ち続けない（45秒で打ち切り、次の同期でやり直す） 20261222c
      const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, tmo = ac && setTimeout(() => ac.abort(), API_TO);
      try { r = await fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, pass: pw, ...data }), ...(ac ? { signal: ac.signal } : {}) }); }
      finally { if (tmo) clearTimeout(tmo); }
    } catch (e) { throw Object.assign(new Error(e && e.name === 'AbortError' ? `${API_TO / 1000}秒たっても応答がありませんでした` : '通信できませんでした'), { code: 'net' }); }
    const txt = await r.text();
    let j;
    try { j = JSON.parse(txt); } catch (e) { throw Object.assign(new Error('Apps Script の初回の許可がまだです'), { code: 'setup' }); }
    if (!j.ok) {
      if (j.error === 'auth') throw Object.assign(new Error('パスワードが違います'), { code: 'auth' });
      if (j.error === 'nopass') throw Object.assign(new Error('Apps Script にパスワード（APP_PASSWORD）が未設定です'), { code: 'nopass' });
      throw new Error(j.error);
    }
    return j.data;
  } finally { if (--busy === 0) $('#bar').classList.remove('on'); }
}

/* ===== データ（端末に保存し、Apps Script と同期） =====
   種類ごとに id → レコード。レコードは u（更新時刻）を持ち、新しい方が勝つ。削除は del:1 */
const DB = {}, PEND = {};
KEYS.forEach(k => {
  try { DB[k] = JSON.parse(localStorage.getItem('hm_d_' + k) || '{}'); } catch (e) { DB[k] = {}; }
  try { PEND[k] = JSON.parse(localStorage.getItem('hm_p_' + k) || '{}'); } catch (e) { PEND[k] = {}; }
});
const persist = k => { localStorage.setItem('hm_d_' + k, JSON.stringify(DB[k])); localStorage.setItem('hm_p_' + k, JSON.stringify(PEND[k])); };
const recs = k => Object.values(DB[k]).filter(r => r && !r.del);
const get = (k, id) => { const r = DB[k][id]; return r && !r.del ? r : null; };
function put(k, rec) {
  rec.u = Date.now();
  DB[k][rec.id] = rec; PEND[k][rec.id] = rec; persist(k);
  schedulePush();
  return rec;
}
const del = (k, id) => put(k, { id, del: 1 });
function merge(k, server) {
  let changed = false;
  Object.keys(server || {}).forEach(id => {
    const s = server[id], l = DB[k][id];
    if (!l || (s.u || 0) > (l.u || 0)) { DB[k][id] = s; changed = true; }
    if (PEND[k][id] && (s.u || 0) >= (PEND[k][id].u || 0)) delete PEND[k][id];
  });
  persist(k);
  return changed;
}
/* 位置の修正（2026-12-14、muse から入った7件。次の同期のあとに一度だけ当てる） */
const GEO_FIX = {
  pmxmxemieqfl5: { lat: 35.662987, lng: 139.655258, addr: '東京都世田谷区松原5-57-8' },
  pmxmxemienitc: { lat: 35.657669, lng: 139.693542, addr: '東京都渋谷区神泉町2-9' },
  pmxmxtqmkktev: { lat: 35.710979, lng: 139.706421, addr: '東京都新宿区高田馬場（高田馬場駅・西早稲田駅付近）' },
  pmxmxs461mzmc: { lat: 24.3263, lng: 124.0890 },
  pmxmxs46006jp: { lat: 34.5222, lng: 136.8812 },
  pmxmxs461m1h0: { lat: 34.6723, lng: 134.5293 },
  pmxmxemifzty0: { lat: 35.628769, lng: 139.689529, addr: '東京都目黒区鷹番2-4-7' },
};
function applyGeoFix() {
  let n = 0;
  Object.entries(GEO_FIX).forEach(([id, f]) => {
    const r = get('travel', id); if (!r || r.geoFix1) return;
    const rec = { ...r, lat: f.lat, lng: f.lng, geoQ: 'fixed', geoFix1: 1 };
    if (f.addr && !(r.addr || '').match(/\d/)) rec.addr = f.addr;
    put('travel', rec); n++;
  });
  return n;
}
const pendingCount = () => KEYS.reduce((n, k) => n + Object.keys(PEND[k]).length, 0);
let syncState = 'idle', pushT, syncing = null, syncedOnce = false;
// 未送信の中身：何が残っているかを見て、送り直すか、送らずに消すかを選べる 20261222c
const PEND_N = { shop: '買い物', travel: '旅行', words: '英単語・漢検', health: '記録', food: '料理' };
function pendSheet() {
  const L = []; KEYS.forEach(k => Object.values(PEND[k] || {}).forEach(r => L.push([k, r])));
  const lab = (k, r) => r.del ? '消した記録' : r.t ? ({ gpr: '予測の記録', gjr: '答え合わせ', grk: 'Grok朝レポート', bbsn: '掲示板の投稿者', co: '会社', dep: '出発時刻', cfg: '設定' }[r.t] || 'そのほかの記録') : /^\d{4}-\d\d-\d\d$/.test(r.id) ? md(r.id) + 'の記録' : (r.name || r.nm || r.title || r.w || r.id);
  openSheet(`<h2>未送信 ${L.length}件<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
    <p class="muted" style="margin:0 0 10px">${esc(syncLabel())}。下の変更がまだサーバーに届いていません。</p>
    ${L.slice(0, 30).map(([k, r]) => `<div class="pendr"><span><b>${esc(PEND_N[k] || k)}</b>・${esc(String(lab(k, r)).slice(0, 40))}<small class="muted">${r.u ? ' ' + upAt(r.u) + 'の変更' : ''}</small></span><button class="lnk" data-act="pendDrop" data-k="${k}" data-id="${esc(r.id)}">送らずに消す</button></div>`).join('')}
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="pendRetry">もう一度送る</button></div>
    <p class="muted" style="margin-top:8px;font-size:12px">「送らずに消す」は、この端末の変更をやめて、サーバーにある内容に戻します。この端末だけで作った記録は消えます。</p>`);
}
function setSync(s) { syncState = s; if (s === 'ok') localStorage.setItem('hm_synced', Date.now()); badgeRe(); }
const syncLabel = () => localOnly || !pass ? 'この端末だけに保存中' : syncState === 'ok' ? '同期済み' : syncState === 'wait' ? '同期待ち' : syncState === 'off' ? '同期できません（あとで再送）' : syncState === 'slow' ? '同期に時間がかかっています。前回の内容を表示中で、5分ごとにやり直します' : '同期中';
function schedulePush() { if (!pass) return; setSync('wait'); clearTimeout(pushT); pushT = setTimeout(sync, 1200); }
async function sync() {
  if (!pass) return false;
  if (syncing) return syncing;
  // 10秒たっても終わらなければ「同期中…」のままにせず、前回の同期時刻を出す 20261222c
  const slowT = setTimeout(() => { if (syncing && syncState !== 'off') setSync('slow'); }, SRC_TO);
  S.syncT0 = Date.now();
  syncing = (async () => {
    let changed = false;
    try {
      for (const k of KEYS) {
        if (Object.keys(PEND[k]).length) changed = merge(k, await api('put', { key: k, recs: PEND[k] })) || changed;
      }
      const all = await api('getAll');
      KEYS.forEach(k => { changed = merge(k, all[k]) || changed; });
      if (fixLinks()) changed = true;
      if (applyGeoFix()) { changed = true; for (const k of ['travel']) if (Object.keys(PEND[k]).length) merge(k, await api('put', { key: k, recs: PEND[k] })); }
      syncedOnce = true;
      if (syncBuyExp()) changed = true;
      kkSoon(2000);
      setSync(pendingCount() ? 'wait' : 'ok');
      if (changed) bgRender();
      // 同期の途中で増えた変更は、次の5分を待たずにすぐ送る（同じ物を送り続けないよう、この同期の開始後に増えた分だけ） 20261222d
      if (KEYS.some(k => Object.values(PEND[k]).some(r => r && (r.u || 0) >= S.syncT0))) { clearTimeout(pushT); pushT = setTimeout(sync, 800); }
      return true;
    } catch (e) {
      setSync('off'); if (navigator.onLine !== false) errLog('同期', e.code === 'auth' ? 'パスワード違い' : (e.message || String(e)));
      if (e.code === 'auth') { logout(); toast('パスワードを入れ直してください'); }
      return false;
    } finally { syncing = null; clearTimeout(slowT); }
  })();
  return syncing;
}
/* 入力中は描き直さない */
function softRender() {
  const a = document.activeElement;
  if (route() === 'muse') { renderMuseRecent(); return; }
  if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#app').contains(a)) return;
  if (!$('#sheet').classList.contains('hidden')) return;
  render();
}

/* ===== ログイン ===== */
function showLogin(msg = '') {
  $('#login').classList.remove('hidden'); $('#loginErr').textContent = msg;
  const lc = $('#loginClose'); if (lc) { lc.hidden = $('#app').classList.contains('hidden'); lc.onclick = () => $('#login').classList.add('hidden'); }   // アプリを使っている途中で開いたときは閉じられる 20261222c
  setTimeout(() => $('#pwIn').focus(), 50);
}
async function doLogin() {
  const pw = $('#pwIn').value.trim();
  if (!pw) return;
  $('#loginErr').textContent = '確認中…';
  try {
    await api('ping', {}, pw);
    pass = pw; localOnly = false;
    localStorage.setItem('hm_pass', pw); localStorage.removeItem('hm_local');
    // この端末で先に入れていたデータも送る
    KEYS.forEach(k => { Object.values(DB[k]).forEach(r => { if (r && r.id) PEND[k][r.id] = r; }); persist(k); });
    $('#login').classList.add('hidden'); $('#pwIn').value = '';
    start(); sync();
  } catch (e) {
    const hint = e.code === 'setup' || e.code === 'net' ? '（Apps Script の初回の許可がまだの場合もこうなります。エディタで setup を一度実行して許可を出してください）'
      : e.code === 'nopass' ? '（Apps Script の「スクリプト プロパティ」に APP_PASSWORD を入れてください）' : '';
    $('#loginErr').textContent = e.message + hint;
  }
}
function useLocal() {
  localOnly = true; localStorage.setItem('hm_local', '1');
  $('#login').classList.add('hidden'); start();
}
function logout() { pass = ''; localStorage.removeItem('hm_pass'); setSync('idle'); showLogin(); }

/* ===== 画面の切り替え ===== */
const S = {
  wx: null, news: {}, newsCat: 'top', newsErr: '', htab: (() => { try { const v = localStorage.getItem('hm_htab'); return ['home', 'apps', 'feed'].includes(v) ? v : 'home'; } catch (x) { return 'home'; } })(),
  shopF: 'all', shopCat: '', shopQ: '', shopFor: (() => { try { return localStorage.getItem('hm_shopfor') === 'w' ? 'w' : 'm'; } catch (x) { return 'm'; } })(),
  foodCat: '', foodQ: '', foodFav: false,
  tv: { list: 'all', view: 'card', q: '', cat: '', genre: '', tag: '', pref: '', near: null },
  wtab: 'today', fc: null, wset: '',
  cl: '', ctab: 'today', cshow: null, cfq: null,
  hday: null, gq: '', srAll: '', then: null,
};
const route = () => (location.hash.slice(1).split('?')[0] || 'home');
const VIEWS = {};
let after = null;
// 20261222c PCの広い画面（3列）のときだけ、出発時刻・今日のまとめ・クイックアクションを中央の列（時計・天気の下）へ移す。スマホの並びは変えない
const DASH_MQ = typeof matchMedia === 'function' ? matchMedia('(min-width:980px)') : null;
function dashMove() { if (!DASH_MQ || !DASH_MQ.matches) return; const core = document.querySelector('#home .core'); if (!core) return; [...document.querySelectorAll('#depBox,#todBox,#quickBox')].forEach(e => { if (e.parentNode !== core && !e.closest('#hmore')) { e.classList.add('incore'); core.appendChild(e); } }); }
try { DASH_MQ && DASH_MQ.addEventListener && DASH_MQ.addEventListener('change', () => { if (route() === 'home') render(); }); } catch (e) { }
function render() {
  const r = route();
  const v = VIEWS[r] || VIEWS.home;
  after = null;
  if (r !== 'room' && typeof rmBgmStop === 'function') rmBgmStop();
  $('#app').innerHTML = v();
  if (r === 'home') dashMove();
  applyTheme(); setSync(syncState); kkHideApply();
  if (after) after();
  if (S.then) { const f = S.then; S.then = null; f(); }
}
// 20261222c 画面を移るときは先頭から。ホームに戻ったときだけ、前にいた位置へ（ブラウザの自動復元は使わない）
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual'; } catch (e) { }
let PREV_R = route(), HOME_Y = 0;
window.addEventListener('hashchange', () => { if (PREV_R === 'home') HOME_Y = window.scrollY || 0; closeSheet(); render(); const r = route(), y = r === 'home' ? HOME_Y : 0; PREV_R = r;
  window.scrollTo(0, y); requestAnimationFrame(() => window.scrollTo(0, y)); });
const go = r => { location.hash = r === 'home' ? '' : r; };
function hd(title, extra = '') {
  return `<header class="hd"><button class="icb" data-go="home" aria-label="ホームへ戻る">${IC.back}</button><h1>${esc(title)}</h1>${extra}<span class="sync" aria-hidden="true"></span>${themeSeg()}</header>`;
}

/* ===== 天気（Open-Meteo・キー不要）: 日曜・月曜は小山市、火曜〜土曜は御茶ノ水 ===== */
const WX_LOC = { oya: { n: '小山', full: '栃木県小山市', lat: 36.3127, lon: 139.8063 }, och: { n: '御茶ノ水', full: '東京都千代田区（御茶ノ水）', lat: 35.6995, lon: 139.765 } };
const wxLoc = s => { const w = pd(s).getDay(); return w === 0 || w === 1 ? 'oya' : 'och'; };
const locN = k => pass ? WX_LOC[k].n : '';   // 地名はログインしたときだけ出す 20261222c
const locF = k => pass ? WX_LOC[k].full : 'ログインすると地名を表示します';
const WX_URL = k => `https://api.open-meteo.com/v1/forecast?latitude=${WX_LOC[k].lat}&longitude=${WX_LOC[k].lon}`
  + '&current=temperature_2m,apparent_temperature,weather_code,relative_humidity_2m,wind_speed_10m'
  + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=Asia%2FTokyo&forecast_days=3'
  + '&hourly=temperature_2m,weather_code,precipitation_probability';
try { S.wx = JSON.parse(localStorage.getItem('hm_wx2') || 'null'); } catch (e) { }
let wxBusy = false;
async function loadWx(force) {
  if (wxBusy || (!force && S.wx && Date.now() - S.wx.at < 30 * 60e3 && S.wx.day === today())) return;
  wxBusy = true; if (route() === 'home') { const c = $('#wxAt'); if (c) c.innerHTML = wxAtHtml(); }
  try {
    const get1 = async k => { const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), 8000);
      try { const r = await fetch(WX_URL(k), ac ? { signal: ac.signal } : undefined); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { if (tm) clearTimeout(tm); } };
    const [oya, och] = await Promise.all([get1('oya'), get1('och')]);
    S.wx = { at: Date.now(), day: today(), d: { oya, och } }; localStorage.setItem('hm_wx2', JSON.stringify(S.wx)); S.wxErr = '';
  } catch (e) { S.wxErr = '天気を取得できませんでした'; errLog('天気', e && e.name === 'AbortError' ? '8秒で応答なし' : String(e && e.message || e)); }
  wxBusy = false;
  if (route() === 'home') updWx();
  badgeRe();
}
const wxOld = () => !S.wx || Date.now() - S.wx.at > 30 * 60e3 || S.wx.day !== today();
function wxAtHtml() {
  if (wxBusy && !S.wx) return '<span class="wxst">読み込み中…</span>';
  if (!S.wx) return S.wxErr ? `<button class="wxst bad" data-act="wxRetry">${IC.ref}取得失敗・再試行</button>` : '';
  const hm = new Date(S.wx.at).toTimeString().slice(0, 5) + upAgo(S.wx.at);
  if (wxBusy) return `<span class="wxst">更新中…（前回 ${hm} の値を表示中）</span>`;   // 更新中も空にせず前回の値を出す 20261222c
  if (S.wxErr && wxOld()) return `<button class="wxst bad" data-act="wxRetry">${IC.ref}取得失敗（最終取得 ${hm}）・再試行</button>`;
  if (!wxFresh()) return `<button class="wxst old" data-act="wxRetry">${IC.ref}古いデータ表示中（最終取得 ${hm}）</button>`;
  const nx = S.wx.at + 30 * 60e3;   // 正常なときは次に取り直す目安を出す 20261222c
  return `<span class="nw">更新 ${hhmm(S.wx.at)}</span>・<span class="nw">${nx > Date.now() ? `次の更新 ${hhmm(nx)}ごろ` : 'まもなく更新'}</span>`;   // 20261222c 途中で1文字だけ改行しない
}
const rnd = v => v == null ? '-' : Math.round(v);
function wxHtml() {
  if (!S.wx) return `<div class="wx2"><div class="wxc" style="grid-column:1/-1;justify-content:center">${S.wxErr || '天気を読み込み中…'}</div></div>`;
  const card = (i, l) => {
    const day = addD(today(), i), L = wxLoc(day), dl = (S.wx.d[L] || {}).daily || {};
    const j = (dl.time || []).indexOf(day);   // 前回の取得にその日がなければ、別の日の値を出さない 20261222c
    if (j < 0) return `<div class="wxc"><div><div class="l">${l}${pass ? ' · ' + locN(L) : ''}</div><div class="p muted">${wxBusy ? '更新中…' : 'この日の予報はまだ届いていません'}</div></div></div>`;
    const [ic, tx] = WMO((dl.weather_code || [])[j]);
    return `<div class="wxc"><div class="wi" title="${esc(tx)}">${wx3(ic)}</div><div><div class="l">${l}${pass ? ' · ' + locN(L) : ''}</div>
      <div class="t num"><span class="hi">${rnd((dl.temperature_2m_max || [])[j])}°</span> <span class="lo">${rnd((dl.temperature_2m_min || [])[j])}°</span></div>
      <div class="p">雨 ${rnd((dl.precipitation_probability_max || [])[j])}%<span class="wtx">・${esc(tx)}</span></div></div></div>`;
  };
  return `<div class="wx2">${card(0, '今日')}${card(1, '明日')}</div>${wxNews()}`;
}
// 20261222c NHKニュースに雪・大雨などの見出しがあれば、天気の下に1行だけ出す（関東・東日本・全国など、こちらに関わりそうなもの）
const WXN_RE = /大雪|雪|大雨|台風|暴風|寒波|警報|雷雨|線状降水帯|猛暑|熱中症/, WXN_AREA = /関東|東日本|首都圏|栃木|東京|全国|各地|太平洋側|本州/;
function wxNewsItem() {
  const xs = ['top', 'soc'].flatMap(c => ((S.news[c] || {}).items || [])).filter(it => it && it.t && WXN_RE.test(it.t) && WXN_AREA.test(it.t) && (!it.p || Date.now() - new Date(it.p) < 30 * 36e5));
  return xs[0] || null;
}
const wxNews = () => { const it = wxNewsItem(); return it ? `<a class="wxn" href="${esc(safeUrl(it.l))}" target="_blank" rel="noopener">${IC.news}<span>${esc(it.t)}</span><small class="muted">NHK${it.p ? ' · ' + ago(it.p) : ''}</small></a>` : ''; };
/* 天気は1か所（S.wx の今日の予報）から出す。時計・天気カード・今日のまとめ・ひとことで同じ天気になる。
   「いま○°」は取ってから90分以内のときだけ（古い「現在の天気」が予報と食い違って見えないように） */
const wxFresh = () => !!(S.wx && Date.now() - S.wx.at < 90 * 60e3);
function wxDay(d = today()) {
  if (!S.wx || !S.wx.d) return null;
  const dl = (S.wx.d[wxLoc(d)] || {}).daily || {}, j = (dl.time || []).indexOf(d); if (j < 0) return null;
  const [ic, tx] = WMO((dl.weather_code || [])[j]), c = (S.wx.d[wxLoc(d)] || {}).current || {};
  return { ic, tx, hi: (dl.temperature_2m_max || [])[j], lo: (dl.temperature_2m_min || [])[j], pr: (dl.precipitation_probability_max || [])[j], now: d === today() && wxFresh() && c.temperature_2m != null ? c.temperature_2m : null };
}
function nowWx() {
  const w = wxDay(); if (!w) return '';
  const h = new Date().getHours() + new Date().getMinutes() / 60, [r, st] = sunT();
  return `${wx3(w.ic, h < r || h >= st)}<b class="num">${w.now != null ? `${rnd(w.now)}°` : `${rnd(w.hi)}°/${rnd(w.lo)}°`}</b><span>${esc(w.tx)}</span>`;
}
/* 3時間ごとの天気（これからの18時間）。時計カードは「詳しく」の役 */
function wxHrHtml() {
  const L = wxLoc(today()), hr = S.wx && S.wx.d && (S.wx.d[L] || {}).hourly; if (!hr || !hr.time) return '';
  const n = new Date(), k = `${ymd(n)}T${String(n.getHours()).padStart(2, '0')}:00`, i0 = hr.time.indexOf(k); if (i0 < 0) return '';
  const xs = []; for (let i = i0; i < hr.time.length && xs.length < 6; i += 3) xs.push(i);
  // 20261222c 気温の曲線（6本の柱の真ん中を通る）。高い・低いの差が小さくても形が見えるように、その中で上下をつける
  const T = xs.map(i => +((hr.temperature_2m || [])[i])), ok = T.every(v => isFinite(v));
  const lo = Math.min(...T), hi = Math.max(...T), sp = Math.max(4, hi - lo), W = 600, Y = v => 64 - (v - lo) / sp * 36;
  const pt = T.map((v, j) => [W / 12 + j * W / 6, ok ? Y(v) : 50]), all = [[0, pt[0][1] + 3], ...pt, [W, pt[pt.length - 1][1] + 3]];
  let d = 'M' + all[0].join(' '); for (let j = 1; j < all.length; j++) { const m = (all[j - 1][0] + all[j][0]) / 2; d += `C${m} ${all[j - 1][1].toFixed(1)} ${m} ${all[j][1].toFixed(1)} ${all[j][0]} ${all[j][1].toFixed(1)}`; }
  const sv = ok && xs.length > 1 ? `<svg class="wxc2" viewBox="0 0 ${W} 80" preserveAspectRatio="none" aria-hidden="true"><path d="${d}L${W} 80L0 80Z" fill="#c5d800" fill-opacity=".13" stroke="none"/><path d="${d}" fill="none" stroke="#c5d800" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linecap="round"/></svg>` : '';
  const day = ymd(n), [r, st] = sunT(day);
  return `<div class="wxh" aria-label="3時間ごとの天気">${sv}${xs.map((i, j) => { const [ic] = WMO((hr.weather_code || [])[i]), hh = +hr.time[i].slice(11, 13), nt = hr.time[i].slice(0, 10) !== day ? (hh < sunT(hr.time[i].slice(0, 10))[0] || hh >= sunT(hr.time[i].slice(0, 10))[1]) : (hh < r || hh >= st);
    return `<div><b class="num" style="--y:${ok ? pt[j][1].toFixed(1) : 50}">${rnd((hr.temperature_2m || [])[i])}°</b>${wx3(ic, nt)}<small class="num">${hh}時</small><small class="num pr">${rnd((hr.precipitation_probability || [])[i])}%</small></div>`; }).join('')}</div>`;
}
// 今の時刻から今日の終わりまでの降水確率の最大（1時間ごとの予報から）20261222c
function wxRest(L) {
  try { const hr = S.wx && S.wx.d && (S.wx.d[L] || {}).hourly; if (!hr || !hr.time) return null; const n = new Date(), t = ymd(n), h0 = n.getHours(); let m = null;
    hr.time.forEach((x, i) => { if (x.slice(0, 10) === t && +x.slice(11, 13) >= h0) { const v = (hr.precipitation_probability || [])[i]; if (v != null) m = Math.max(m == null ? 0 : m, v); } }); return m; } catch (e) { return null; }
}
function wxRuleHtml() {
  const t = today(), tm = addD(t, 1), a = wxLoc(t), b = wxLoc(tm), L = [];
  if (pass && a !== b) L.push(`明日は${locN(b)}の予報です`);
  const d0 = wxDay(t), d1 = wxDay(tm);
  if (d0 && d1 && d0.hi != null && d1.hi != null) { const df = Math.round(d1.hi - d0.hi); if (Math.abs(df) >= 5) L.push(`明日の最高${rnd(d1.hi)}℃（今日より${df < 0 ? '−' : '+'}${Math.abs(df)}℃）${d1.lo != null ? `・朝は${rnd(d1.lo)}℃` : ''}・${df > 0 ? '昼は今日より軽めの服で' : '今日より一枚多めに'}`); }
  if (d1 && d1.pr != null && d1.pr >= 50 && (new Date().getHours() >= 15 || !(d0 && d0.pr >= 50))) L.push(d1.ic === 'snow' ? `明日は雪の予報（${Math.round(d1.pr)}%）・傘と滑りにくい靴を` : `明日は雨の予報（${Math.round(d1.pr)}%）・傘を忘れずに`);   // 20261222c
  return L.length ? `<div class="loc wxrule"><span>${L.join('・')}</span></div>` : '';
}
function updWx() {
  const a = $('#wxBox'); if (a) a.innerHTML = wxHtml() + wxHrHtml();
  const rl = $('#wxRule'); if (rl) rl.innerHTML = wxRuleHtml();
  const b = $('#nowWx'); if (b) { const h = nowWx(); b.innerHTML = h; b.classList.toggle('hidden', !h); }
  const c = $('#wxAt'); if (c) c.innerHTML = wxAtHtml();
  const l = $('#wxLoc'); if (l) l.textContent = pass ? locN(wxLoc(today())) : locF(wxLoc(today()));   // 20261222c カードの下は短い地名
  const hq = $('#hq'); if (hq) hq.outerHTML = hqHtml();
  if (typeof todHtml === 'function') hxFill($('#todBox'), todHtml());
}

/* ===== ニュース（NHK などの RSS を Apps Script 経由で） ===== */
const NEWS_CATS = [['top', '主要'], ['soc', '社会'], ['pol', '政治'], ['eco', '経済'], ['int', '国際'], ['sci', '科学・医療'], ['cul', '文化'], ['spo', 'スポーツ'], ['it', 'IT']];
try { S.news = JSON.parse(localStorage.getItem('hm_news') || '{}'); } catch (e) { }
async function loadNews(cat, force) {
  const c = S.news[cat];
  S.newsE = S.newsE || {};
  if (!pass) { S.newsErr = localOnly ? 'ニュースはログインすると表示されます（Apps Script 経由で取得するため）' : ''; return; }
  if (!force && c && Date.now() - c.at < 10 * 60e3) return;
  S.newsTry = S.newsTry || {}; S.newsBusy = S.newsBusy || {}; S.newsSlow = S.newsSlow || {};
  // 10秒で打ち切りの表示になったあとの「再試行」は、前の通信を待たずにやり直せる
  if ((S.newsBusy[cat] && !(force && S.newsSlow[cat])) || (!force && Date.now() - (S.newsTry[cat] || 0) < 60e3)) return;
  const tok = S.newsTry[cat] = Date.now(); S.newsBusy[cat] = tok; S.newsSlow[cat] = 0;
  const slow = setTimeout(() => { if (S.newsBusy[cat] === tok) { S.newsSlow[cat] = 1; badgeRe(); if (route() === 'news' || route() === 'home') bgRender(); } }, SRC_TO);
  let ok = false;
  try {
    const r = await Promise.race([api('news', { cat }), new Promise((_, no) => setTimeout(() => no(new Error('時間内に返事がありませんでした')), 45e3))]);
    if (!r || !Array.isArray(r.items)) throw new Error('ニュースの形式が違います');
    S.news[cat] = r; S.newsE[cat] = ''; S.newsErr = ''; S.newsSlow[cat] = 0; ok = true;
    localStorage.setItem('hm_news', JSON.stringify(S.news));
  } catch (e) { if (!S.newsBusy[cat] || S.newsBusy[cat] === tok) { const m = String(e && e.message || e); S.newsE[cat] = /bad cat|unknown action/.test(m) ? 'Apps Script が古い版のため読めません（PCで更新が必要）' : 'ニュースを取得できませんでした（' + m + '）'; errLog('ニュース（' + cat + '）', m); } }
  finally { clearTimeout(slow); if (S.newsBusy[cat] === tok) { delete S.newsBusy[cat]; S.newsSlow[cat] = 0; } }
  badgeRe();
  if (route() === 'news' || route() === 'home') bgRender();
  return ok ? 'ok' : 'fail';
}
/* 読み込み中・失敗・空のときの表示（カテゴリごと。失敗したら「もう一度」） */
// 見出しの横：いつ読んだか・読めなかったか（記事が残っているときも分かるように）
// 3つの状態：正常（○:○○ 更新）・古いデータ表示中（最終取得）・取得失敗（最終取得・再試行）。記事が0件で読めたときは「確認済み」
const newsFail = cat => (S.newsE || {})[cat] || ((S.newsSlow || {})[cat] ? '時間内に返事がありませんでした' : '');
const newsSt = cat => { const c = S.news[cat], e = newsFail(cat), rb = `<button class="lnk" data-act="newsRetry" data-v="${cat}">再試行</button>`;
  if (!c || !c.items || !c.items.length) return '<span class="nwst"></span>';
  if (e) return `<span class="nwst bad">取得失敗（最終取得 ${upAtA(c.at)}） ${rb}</span>`;
  if (!(S.newsBusy || {})[cat] && Date.now() - c.at > 30 * 60e3) return `<span class="nwst old">古いデータ表示中（最終取得 ${upAtA(c.at)}） ${rb}</span>`;
  return `<span class="nwst muted num">${upAt(c.at)} 更新</span>`; };
function newsEmpty(cat, label) {
  const e = newsFail(cat);
  if (!pass) return `<div class="empty">${esc(S.newsErr || 'ニュースはログインすると表示されます')}</div>`;
  if (e) return `<div class="empty"><b class="bad">取得失敗</b>：${esc(e)} <button class="lnk" data-act="newsRetry" data-v="${cat}">再試行</button></div>`;
  if (S.news[cat] && Array.isArray(S.news[cat].items) && !S.news[cat].items.length) return `<div class="empty">確認済み・いまは記事がありません（${upAt(S.news[cat].at)}） <button class="lnk" data-act="newsRetry" data-v="${cat}">読み込み直す</button></div>`;
  return `<div class="empty">${esc(label)}を読み込み中…</div>`;
}
const ago = p => {
  const t = Date.parse(p); if (!t) return '';
  const m = Math.round((Date.now() - t) / 60e3);
  return m < 60 ? `${Math.max(1, m)}分前` : m < 1440 ? `${Math.round(m / 60)}時間前` : `${Math.round(m / 1440)}日前`;
};
const newsRow = it => `<a class="nl" href="${esc(safeUrl(it.l))}" target="_blank" rel="noopener"><div class="nt">${esc(it.t)}<div class="nd">${esc(it.d)}</div></div><div class="nm">${ago(it.p)}</div></a>`;

/* ===== ホーム ===== */
/* 挨拶：時間帯ごとに何通りか用意して、日によって変える（同じ日・同じ時間帯なら同じ言葉） */
const GREET = [[0, 4, ['こんばんは', 'おつかれさまです', '夜ふかしですね']], [4, 7, ['おはようございます', '早起きですね', 'いい一日になりますように']], [7, 11, ['おはようございます', 'いい朝ですね', '今日もよろしくお願いします']],
  [11, 14, ['こんにちは', 'お昼の時間ですね', 'ひと休みしましょう']], [14, 17, ['こんにちは', '午後もいい調子で', 'ひと息つきませんか']], [17, 19, ['こんばんは', 'おつかれさまです', '夕方になりました']], [19, 24, ['こんばんは', '今日もおつかれさま', 'ゆっくりしましょう']]];
const dayNo = (d = today()) => Math.round(pd(d) / 864e5);
// 開いたままでも、時間帯が変わったら挨拶を書きかえる（14時台に「おはようございます」が残らないように） 20261222c
setInterval(() => { if (document.visibilityState === 'hidden') return; const b = document.querySelector('.hello b'); if (b) { const g = greet(); if (b.textContent !== g) b.textContent = g; } }, 60e3);
document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'hidden') { const b = document.querySelector('.hello b'); if (b) b.textContent = greet(); } });
function greet(n = new Date()) { const h = n.getHours(), g = GREET.find(([a, b]) => h >= a && h < b) || GREET[0]; return g[2][(dayNo(ymd(n)) + h) % g[2].length]; }
/* 今日のひとこと：天気が目立つ日（雨・雪・暑い・寒い）は天気に合わせた一言、それ以外はことわざ・名言（日ごとに変わる） */
const HQ = [['千里の道も一歩から', '老子'], ['継続は力なり', 'ことわざ'], ['急がば回れ', 'ことわざ'], ['塵も積もれば山となる', 'ことわざ'], ['七転び八起き', 'ことわざ'], ['為せば成る、為さねば成らぬ何事も', '上杉鷹山'],
  ['初心忘るべからず', '世阿弥'], ['好きこそものの上手なれ', 'ことわざ'], ['案ずるより産むが易し', 'ことわざ'], ['笑う門には福来たる', 'ことわざ'], ['善は急げ', 'ことわざ'], ['失敗は成功のもと', 'ことわざ'],
  ['備えあれば憂いなし', 'ことわざ'], ['習うより慣れよ', 'ことわざ'], ['石の上にも三年', 'ことわざ'], ['明日は明日の風が吹く', 'ことわざ'], ['一期一会', '茶道の言葉'], ['知るを知るとなし、知らざるを知らずとなす。これ知るなり', '論語'],
  ['学びて時にこれを習う、また説ばしからずや', '論語'], ['過ちて改めざる、これを過ちという', '論語'], ['天才とは1%のひらめきと99%の努力である', 'エジソン'], ['今日できることを明日に延ばすな', 'フランクリン'],
  ['時は金なり', 'フランクリン'], ['思い立ったが吉日', 'ことわざ'], ['雨垂れ石を穿つ', 'ことわざ'], ['井の中の蛙大海を知らず', 'ことわざ'], ['人事を尽くして天命を待つ', 'ことわざ'], ['十人十色', 'ことわざ'],
  ['早起きは三文の徳', 'ことわざ'], ['急いては事を仕損じる', 'ことわざ'], ['実るほど頭を垂れる稲穂かな', 'ことわざ'], ['転ばぬ先の杖', 'ことわざ']];
// 傘の目安は降水確率だけで決める（予報の絵が「雨」でも13%なら出さない）。3＝傘、2＝折りたたみ、1＝任意 20261222h
const umbLv = w => !w ? 0 : w.pr == null ? (w.ic === 'rain' || w.ic === 'thunder' ? 3 : 0) : w.pr >= 50 ? 3 : w.pr >= 30 ? 2 : w.pr >= 20 ? 1 : 0;
function wxToday() {
  return wxDay(today());   // 時計・天気カード・今日のまとめと同じ元（S.wx の今日の予報）
}
/* 今日の予定・天気・締切・習慣から、今の1手を1つだけ（例「傘を持って8:10に家を出る」）。右のボタンと1対1 20261222c */
let HQ_GO = null;   // ひとことに合わせた「始める」ボタン [文字, 行き先]
const EAT_OUT = /懇親会|飲み会|食事会|会食|忘年会|新年会|送別会|歓迎会|打ち上げ|外食|ディナー|デート|同窓会|クラス会|女子会|誕生日会|パーティ/;
const eatOutFun = t => { try { const f = hxCfg('fun', []).find(x => x.d === t && EAT_OUT.test(x.n || '')); return f ? { d: t, t: f.n, tm: '', fun: 1 } : null; } catch (e) { return null; } };   // 20261222c ご褒美・楽しみな予定のデートなども夜の予定として扱う
const eatOut = (t = today()) => eatOutFun(t) || (DL ? (DL.ev || []).find(e => e.d === t && !e.cont && EAT_OUT.test(e.t) && (!e.tm || e.tm >= '16:00')) || null : null);   // 20261222c 今日以外の日（30日先まで）も   // 20261222c 夜に外で食べる予定
const HQ_BIG = /発表|セミナー|面接|試験|学会|審査|報告会|説明会|公聴会|講演/;
function hqAct(n = new Date()) {
  const t = ymd(n), h = n.getHours(), now = h * 60 + n.getMinutes(), A = [], G = [], w = wxToday();
  const Y = [], go = (x, l, u, y = '') => { A.push(x); G.push(l ? [l, u] : null); Y.push(y); };
  const rain = umbLv(w) === 3, fold = umbLv(w) === 2, snow = !!w && w.ic === 'snow';
  let p = null; try { p = depTarget(n); } catch (e) { }
  const nowHm = minTm(now), big = h >= 5 && h < 19 && DL && DL.day === t ? (DL.ev || []).filter(e => e.d === t && e.tm && e.tm > nowHm && HQ_BIG.test(e.t)) : [];   // 20261222c
  if (big.length) go(`今日は${big.slice(0, 2).map(e => `${tmJp(e.tm)}「${String(e.t).slice(0, 16)}」${evRemote(e) ? '（リモート）' : ''}`).join('・')}${big.length > 2 ? 'など' : ''}。始まる前に資料を見直しておく`, '予定を見る', SCHEDULE_URL, '今日は大事な予定があるため');
  if (h < 19 && h >= 5) {
    if (p && p.d === t && p.tr && tmMin(p.leave) > now) { const lt = depDelay(p) ? minTm(tmMin(p.leave) - 10) : p.leave; go(`${rain ? '傘を持って' : snow ? '雪に気をつけて' : fold ? '折りたたみ傘を持って' : ''}${tmJp(lt)}に家を出る${lt !== p.leave ? '（電車に遅れが出ています）' : ''}`, '出発時刻を見る', '@' + p.d, '今日の出発がいちばん近いため'); }
    else if ((rain || snow) && h < 17) go(rain ? '出かけるときは傘を持つ' : '出かけるときは足もとに気をつける', '', '', '今日の天気予報から');
    const dl = DL && DL.up ? DL.up.filter(x => x.d === t) : [];
    if (dl.length) go(`今日が締切の「${String(dl[0].t).slice(0, 18)}」${dl.length > 1 ? `ほか${dl.length - 1}件` : ''}を片づける`, '締切を開く', SCHEDULE_URL, '今日が締切のため');
    if (h >= 12 && /iPhone/.test(navigator.userAgent || '')) { const hh = get('health', t) || {}; if (!hh.hk && recs('health').some(r => r.hk && r.id >= addD(t, -7))) go('iPhoneの健康データを今日の分に更新する', 'ショートカットで更新', hkRun(), '今日の歩数などがまだ届いていないため'); }   // 20261222c
    if (h < 11) { const hh = get('health', t) || {}; if (hv(hh).sl == null) go('昨夜の就寝・起床を入れる', '睡眠を記録', '#health', '今日の睡眠がまだ空欄のため'); }   // 20261222c
    if (w && w.lo != null && w.lo <= 3 && h < 12) go('一枚多めに着ていく', '', '', '最低気温が3℃以下の予報のため');
    if (w && w.hi >= 30) go('こまめに水を飲む', '', '', '最高気温が30℃以上の予報のため');
  } else if (p && p.tr && (p.d === addD(t, 1) || (h < 5 && p.d === t))) {   // 出発時刻は今日のまとめと出発時刻カードにあるので、ここでは今夜できることを 20261222c
    let bl = 0; try { const I = wearInfo(n); if (I.d === p.d) bl = I.items.length - bringChk(I.d).filter(x => I.items.includes(x)).length; } catch (e) { }
    if (bl > 0) { if (!niteOn(n)) go(`寝る前に${h < 5 ? '' : '明日の'}持ち物を確認する（あと${bl}つ）`, '持ち物を見る', '!bring:' + p.d, `${h < 5 ? '今日' : '明日'}は朝から出かけるため`); }   // 夜は「おやすみ前の時間」に持ち物チェックがあるのでくり返さない 20261222c
    else if (h >= 22 || h < 5) go(`${h < 5 ? '今日' : '明日'}にそなえて早めに寝る`, '', '', `${h < 5 ? '今日' : '明日'}の持ち物はチェック済みのため`);
  }
  if (h >= 19 || h < 5) { try { const d1 = wxDay(h < 5 ? t : addD(t, 1)); if (d1 && d1.pr >= 50) go(`${h < 5 ? '今日' : '明日'}は${d1.ic === 'snow' ? '雪' : '雨'}の予報（${Math.round(d1.pr)}%）。傘を玄関に出しておく`, '', '', `${h < 5 ? '今日' : '明日'}の天気予報から`); } catch (e) { } }   // 夜は明日の準備を先に 20261222c
  try { const f = hxCfg('fun', []).find(x => x.d === addD(t, 1)); if (f && h >= 12 && h < 23) go(`明日は「${String(f.n).slice(0, 20)}」。予約・待ち合わせ・持ち物を確認する`, '予定を見る', SCHEDULE_URL, '明日が楽しみな予定の日のため'); } catch (e) { }   // 20261222c
  try { const a = annivList().find(x => x.n >= 1 && x.n <= 14); if (a) go(`${String(a.name)}の${a.kind || '記念日'}${a.n === 1 ? 'が明日' : `まであと${a.n}日`}。${a.n <= 7 ? 'そろそろ' : ''}プレゼントを考える`, 'プレゼント候補', '!shopw', `${a.n <= 7 ? '1週間' : '2週間'}を切ったため`); } catch (e) { }   // 20261222c
  try { const ws = wordStats(), left = ws.todayTotal - ws.todayDone; if (left > 0 && h >= 6 && !habOk('a_words', t)) go(big.length ? '英単語はスキマ時間に1問だけでOK' : h >= 21 ? '寝る前に英単語を1問だけ（続けるのが大事）' : `英単語があと${left}個`, '英単語を始める', '#words', big.length ? '大事な予定の日なので量を減らしています' : '今日の英単語がまだのため'); } catch (e) { }
  if (h >= 17 && !habOk('a_steps', t)) { const st = hv(get('health', t) || {}).st; if (st > 0 && st < 8000) go(`あと${(8000 - st).toLocaleString()}歩で8,000歩`, '', '', '17時を過ぎて歩数が目標に届いていないため'); }
  if ((h >= 20 || h < 5) && !habOk('a_diary', lifeDay(n)) && !habOk('a_diary', t)) go('ふりかえりを書く', 'ふりかえりを書く', SCHEDULE_URL, '20時を過ぎてふりかえりがまだのため');
  // ボタンを付けられる1手を先に（なければ最初の1つ。そのときボタンは出さない）
  const k = Math.max(0, G.findIndex(Boolean));
  HQ_GO = G[k] || null; HQ_WHY = Y[k] || '';
  return A[k] || '';
}
function quoteOfDay(n = new Date()) {
  const act = hqAct(n); if (act) return { t: act, k: '', act: 1 };
  const w = wxToday(), h = n.getHours(), dn = dayNo(ymd(n));
  if (w) {
    const out = h < 19; // 夜は「出かける」話をしない
    if (w.ic === 'snow') return { t: out ? '雪の予報です。足もとに気をつけて、あたたかくして出かけましょう。' : '雪の夜です。あたたかくして早めに休みましょう。', k: '天気' };
    if (w.ic === 'thunder') return { t: '雷の予報です。急な雨と雷に気をつけて、空もようを見ながら動きましょう。', k: '天気' };
    if (umbLv(w) === 3) return { t: out ? `雨の確率は${Math.round(w.pr)}%。傘を持っていきましょう。家で片づけを進めるのにもいい日です。` : '雨の夜です。今日はゆっくり過ごしましょう。', k: '天気' };
    if (w.hi >= 30) return { t: `最高気温は${Math.round(w.hi)}℃の予想。こまめに水を飲んで、暑さに気をつけましょう。`, k: '天気' };
    if (w.lo != null && w.lo <= 3 && h < 12) return { t: `けさの最低気温は${Math.round(w.lo)}℃の予想。一枚多めに着ていきましょう。`, k: '天気' };
    if (w.ic === 'sun' && dn % 3 === 0 && out) return { t: '晴れの一日です。少し外を歩くと、気分が切りかわります。', k: '天気' };
  }
  const q = HQ[dn % HQ.length]; return { t: q[0], k: q[1] };
}
let HQ_WHY = '';
const hqGoBtn = ([l, u]) => u === '!shopw' ? `<button class="hqv hqgo" data-act="shopW">${IC.gift || IC.bag}<span>${esc(l)}</span></button>` : u.startsWith('!bring:') ? `<button class="hqv hqgo" data-act="bringGo" data-v="${esc(u.slice(7))}">${IC.check}<span>${esc(l)}</span></button>` : u[0] === '@' ? `<button class="hqv hqgo" data-act="depOpen" data-v="${u.slice(1)}">${IC.clock}<span>${esc(l)}</span></button>` : `<a class="hqv hqgo" href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${IC.right}<span>${esc(l)}</span></a>`;
/* ひとことがやることのときは、右のボタンをそのやることに直結させる（動画は今日のまとめの天気の行へ） */
const hqHtml = () => { const q = quoteOfDay(), g = q.act ? HQ_GO : null; return `<div class="hq${q.act ? ' act' : ''}" id="hq" data-ht="home"><span class="hqk">今日のひとこと</span><span class="hqt">${esc(q.t)}</span>${q.act && HQ_WHY ? `<small class="muted hqw">${esc(HQ_WHY)}</small>` : q.k ? `<small class="muted">${esc(q.k === '天気' ? '今日の天気予報から' : q.k)}</small>` : ''}${g ? hqGoBtn(g) : q.act ? '' : typeof hqVidBtn === 'function' ? hqVidBtn() : ''}</div>`; };
/* 20261222c 新デザインの時計：24時間の文字盤（真上が12時・真下が0時）。日の出〜日の入りを黄緑の弧、いまの時刻を点で。
   まわりの光の帯は WebGL（haloMount）。描けない端末や「動きを減らす」設定では、帯を止める／前のリングを出す */
const DIAL_R = 134, dialAt = (h, r) => { const a = (h - 12) / 24 * 2 * Math.PI; return [+(Math.sin(a) * r).toFixed(1), +(-Math.cos(a) * r).toFixed(1)]; };
const dialArc = (a, b, r = DIAL_R) => { const p = []; for (let i = 0; i <= 48; i++) p.push(dialAt(a + (b - a) * i / 48, r).join(' ')); return 'M' + p.join('L'); };
// 日の出・日の入り（時、小数）。天気の取得にまだ入っていないときは目安
function sunT(d = today()) {
  const dl = S.wx && S.wx.d && ((S.wx.d[wxLoc(d)] || {}).daily || {}), j = dl && dl.time ? dl.time.indexOf(d) : -1;
  const h = t => { const m = /T(\d\d):(\d\d)/.exec(t || ''); return m ? +m[1] + m[2] / 60 : null; };
  const r = j >= 0 ? h((dl.sunrise || [])[j]) : null, st = j >= 0 ? h((dl.sunset || [])[j]) : null;
  return r != null && st != null && st > r ? [r, st] : [6.5, 17];
}
function orbSvg() {
  let ticks = '';
  for (let i = 0; i < 96; i++) { const L = i % 24 === 0 ? 8 : i % 4 === 0 ? 4 : 0; ticks += 'M' + dialAt(i / 4, 126 - L).join(' ') + 'L' + dialAt(i / 4, 127).join(' '); }
  return `<svg class="rings" viewBox="-150 -150 300 300" aria-hidden="true">
  <g class="fb"><circle r="104" fill="none" stroke="rgba(197,216,0,.35)" stroke-width="1.2" stroke-dasharray="1.5 7" class="spin"/><circle r="96" fill="none" stroke="rgba(255,255,255,.18)" stroke-width="2" stroke-dasharray="60 150 18 90" class="spin r"/></g>
  <path d="${ticks}" stroke="#fff" stroke-opacity=".28" stroke-width="1.2" fill="none"/>
  <path id="nightArc" stroke="#fff" stroke-opacity=".16" stroke-width="3" fill="none" stroke-linecap="round"/>
  <path id="dayArc" stroke="#c5d800" stroke-width="3" fill="none" stroke-linecap="round"/>
  <circle id="nowRing" r="10" fill="none" stroke="#c5d800" stroke-opacity=".55" stroke-width="1.5"/><circle id="nowDot" r="6" fill="#f3ffa0"/>
  </svg>`;
}
const WDJ = '日月火水木金土';
let dialKey = '', tickMin = '';
function tick() {
  const n = new Date();
  const t = $('#clk'); if (!t) return;
  const hm = `${n.getHours()}:${pad(n.getMinutes())}`;
  if (t.textContent !== hm) { t.textContent = hm; t.setAttribute('aria-label', `${n.getHours()}時${n.getMinutes()}分`); }
  const dt = $('#odt'), ds = `${n.getMonth() + 1}月${n.getDate()}日 ${WDJ[n.getDay()]}曜日`;
  if (dt && dt.textContent !== ds) dt.textContent = ds;
  if (!$('#dayArc')) { blmDay(); if (tickMin !== hm) { const first = !tickMin; tickMin = hm; if (!first && $('#sheet').classList.contains('hidden')) depPaint(); } return; }   // 光の花のホームは、文字盤のかわりに一日の線
  const [r, st] = sunT(), k = `${hm}|${r}|${st}`;
  if (k !== dialKey || !$('#dayArc').getAttribute('d')) {
    dialKey = k;
    $('#dayArc').setAttribute('d', dialArc(r, st)); $('#nightArc').setAttribute('d', dialArc(st + .35, r + 24 - .35));
    const [x, y] = dialAt(n.getHours() + n.getMinutes() / 60, DIAL_R);
    ['#nowDot', '#nowRing'].forEach(q => { const c = $(q); c.setAttribute('cx', x); c.setAttribute('cy', y); });
  }
  if (tickMin !== hm) { const first = !tickMin; tickMin = hm; if (!first && $('#sheet').classList.contains('hidden')) depPaint(); }   // 出発時刻の「あと何分」を、分が変わったときに（0秒ちょうどを逃しても止まらない） 20261222d
}
/* 光の帯（WebGL）。キャンバスは1つだけ作り、ホームを描き直すたびに新しい時計へ移す（GLを何度も作らない） */
const HALO = { cv: null, draw: null, raf: 0, ok: null, last: 0, lost: 0 };
function haloMake() {
  if (typeof WebGLRenderingContext === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.className = 'halo'; cv.setAttribute('aria-hidden', 'true');
  let gl = null; try { gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true }); } catch (e) { }
  if (!gl) return null;
  const S_ = 220, L = 40, d = [];
  for (let s = 0; s < 3; s++) for (let j = 0; j < L; j++) for (let i = 0; i < S_; i++) for (const k of [i, i + 1]) d.push(k / S_ * 6.2831853, -1 + 2 * j / (L - 1), s);
  const vs = `attribute vec3 a;uniform float t,sec;varying vec3 c;
  void main(){float u=a.x,v=a.y,s=a.z;
  float th=u*(2.+s)+s*2.1+t*(.24+.06*s)+.8*sin(u*3.-t*.21+s);
  float o=v*cos(th)*(1.-.15*s)+.35*sin(u*4.+t*.33+s*1.9)+.08*sin(u*11.-t*.7+v*2.+s);
  float r=106.+o*14.;
  vec2 p=vec2(sin(u),cos(u))*r;
  gl_Position=vec4(p.x/150.,p.y/150.,0.,1.);
  float back=mod(sec-u,6.2831853);
  float sweep=exp(-back*1.5)+.6*exp(-(6.2831853-back)*14.);
  vec3 k=mix(vec3(.02,.62,.40),vec3(.45,.95,.68),smoothstep(-.6,1.,sin(th+v+s)));k=mix(k,vec3(.80,.90,.08),clamp(sweep*1.25+.45*smoothstep(.4,1.,sin(u*2.-t*.13+s*2.)),0.,1.));
  c=k*(.30+.18*v*sin(th))*(1.+3.6*sweep);}`;
  const fs = 'precision mediump float;varying vec3 c;void main(){gl_FragColor=vec4(c*.62,0.);}';
  const P_ = gl.createProgram();
  for (const [y, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(y); gl.shaderSource(h, src); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) return null; gl.attachShader(P_, h); }
  gl.linkProgram(P_); if (!gl.getProgramParameter(P_, gl.LINK_STATUS)) return null;
  gl.useProgram(P_); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(d), gl.STATIC_DRAW);
  const A = gl.getAttribLocation(P_, 'a'), T = gl.getUniformLocation(P_, 't'), Z = gl.getUniformLocation(P_, 'sec');
  gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 3, gl.FLOAT, false, 0, 0); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE); gl.clearColor(0, 0, 0, 0);
  HALO.cv = cv;
  // スマホがしばらく裏に回ると描画の仕組みが取り上げられ、帯が消えたままになる。次に見たときに作り直す 20261222d
  cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(HALO.raf); HALO.raf = 0; cv.remove(); HALO.cv = HALO.draw = null; HALO.ok = null; if (++HALO.lost > 5) HALO.ok = false; setTimeout(haloMount, 600); });
  return (t, sec) => { gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT); gl.uniform1f(T, t); gl.uniform1f(Z, sec); gl.drawArrays(gl.LINES, 0, d.length / 3); };
}
const HALO_MQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, haloStill = () => !!(HALO_MQ && HALO_MQ.matches);
try { HALO_MQ.addEventListener('change', () => haloMount()); } catch (e) { }
// 時計が画面に出ていないとき（下へスクロール・アプリやニュースのタブ）は描かない。電池のため 20261222d
let haloSeen = true, haloIO = null;
function haloWatch(o) {
  if (typeof IntersectionObserver === 'undefined') return;
  if (haloIO) haloIO.disconnect();
  haloIO = new IntersectionObserver(es => { haloSeen = es[es.length - 1].isIntersecting; if (haloSeen) haloMount(); });
  haloIO.observe(o);
}
function haloFrame(x) {
  HALO.raf = 0;
  const o = HALO.cv && HALO.cv.parentNode; if (!o || !o.isConnected || document.hidden || !haloSeen || route() !== 'home') return;
  if (x - HALO.last > 30) {   // だいたい30コマ/秒（電池のため）
    HALO.last = x; const n = new Date(), sec = (n.getSeconds() + n.getMilliseconds() / 1000) / 60 * 6.2831853;
    try { HALO.draw(haloStill() ? 8 : 8 + x / 1000, sec); } catch (e) { }
  }
  if (!haloStill()) HALO.raf = requestAnimationFrame(haloFrame);
}
function haloMount() {
  const o = $('#home .orb'); if (!o) return;
  if (HALO.ok === null) { try { HALO.draw = haloMake(); } catch (e) { HALO.draw = null; } HALO.ok = !!HALO.draw; }
  o.classList.toggle('nogl', !HALO.ok); if (!HALO.ok) return;
  if (HALO.cv.parentNode !== o) { o.prepend(HALO.cv); haloSeen = true; haloWatch(o); }
  if (!o.clientWidth) return;   // ほかのタブを見ている間（大きさ0）は用意だけ
  const k = Math.min(3, Math.max(2, window.devicePixelRatio || 1)), w = Math.round(o.clientWidth * k);   // 線が細く見えるよう、2〜3倍で描く
  if (HALO.cv.width !== w) { HALO.cv.width = w; HALO.cv.height = w; }
  if (haloStill()) { cancelAnimationFrame(HALO.raf); HALO.last = -99; haloFrame(performance.now()); return; }
  if (!HALO.raf) HALO.raf = requestAnimationFrame(haloFrame);
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) haloMount(); });
setInterval(tick, 1000);

function tile(o) {
  const attrs = o.href ? (o.same ? `href="${o.href}"` : `href="${o.href}" target="_blank" rel="noopener"`) : `href="#${o.r}"`;
  return `<a class="tile ${o.cls || ''}" data-r="${o.r}" ${attrs} style="--tc:${o.tc || 'rgba(197,216,0,.3)'}" aria-label="${esc(o.n)}">
    <div class="th"><div class="ti">${o.i}</div><div><div class="te${String(o.e).length > 14 ? ' tel' : ''}">${o.e}</div><div class="tn">${esc(o.n).replace(/・/g, '・<wbr>').replace(/と(?=[ドア])/g, 'と<wbr>').replace('トレーディング', 'トレーディング<wbr>')}</div></div></div>
    <div class="tb">${o.b}</div>
    <div class="tf"><span>${o.f || ''}</span>${o.href ? IC.ext : IC.right}</div></a>`;
}
/* ホームのカードの並び順（健康の 'cfg:order' に保存して同期する。新しいカードは最後に足す） */
const TILE_N = { sched: '予定・メモ・タスク', shop: '買い物', food: '料理', kakei: '家計簿', health: '健康', room: '箱庭', speaker: '話者メモ', bbs: 'AI掲示板', news: 'ニュース', travel: '旅行', words: '英単語', code: 'コード学習', kyoyo: '教養', media: '本と映画とドラマとアニメ', co: '会社図鑑', desk: 'トレーディングデスク', ai: 'AI管制室', music: 'music', navi: '地図' };
const TILE_DEF = Object.keys(TILE_N);
IC.up = IC.up || P('<path d="M6 15l6-6 6 6"/>'); IC.down = IC.down || P('<path d="M6 9l6 6 6-6"/>');
const tileOrder = () => { const r = get('health', 'cfg:order'), xs = r && Array.isArray(r.ids) ? r.ids.map(k => k === 'aitalk' ? 'bbs' : k).filter(k => TILE_N[k]) : []; return [...new Set([...xs, ...TILE_DEF])]; };
/* よく使う順：アプリを開いた回数を、この端末の hm_use にだけ日ごとに数える（同期しない。30日より前は消す）。
   並びは端末の hm_ordby（'own'＝自分の並び）で選び、cfg:order は書き換えない。回数が同じときは自分の並びの順。
   見ている間に動かないよう、並びを決め直すのは、開いたとき・日が変わったとき・10分以上離れて戻ったとき・並びの画面を開いたときだけ */
const USE_DAYS = 30;
const useGet = () => { try { const u = JSON.parse(localStorage.getItem('hm_use') || '{}'); return u && typeof u.d === 'object' && u.d ? u : { d: {} }; } catch (e) { return { d: {} }; } };
function useHit(k) {
  if (!Object.prototype.hasOwnProperty.call(TILE_N, k)) return;
  const u = useGet(), t = today(), old = addD(t, -USE_DAYS), day = u.d[t] || (u.d[t] = {});
  day[k] = (+day[k] || 0) + 1; u.last = { k, at: Date.now() };
  Object.keys(u.d).forEach(d => { if (d <= old) delete u.d[d]; });
  try { localStorage.setItem('hm_use', JSON.stringify(u)); } catch (e) { }
}
function useSum() { const u = useGet(), old = addD(today(), -USE_DAYS), n = {}; Object.entries(u.d).forEach(([d, x]) => { if (d > old) Object.entries(x || {}).forEach(([k, v]) => { if (TILE_N[k]) n[k] = (n[k] || 0) + (+v || 0); }); }); return n; }
const useOn = () => localStorage.getItem('hm_ordby') !== 'own';
let USE_O = null;
function useOrder(fix) {
  const base = tileOrder(), key = today() + '|' + base.join();
  if (fix || !USE_O || USE_O.key !== key) { const n = useSum(); USE_O = { key, ids: base.map((k, i) => [k, n[k] || 0, i]).sort((a, b) => b[1] - a[1] || a[2] - b[2]).map(x => x[0]) }; }
  return USE_O.ids;
}
{
  let pr = route(), hid = 0;
  window.addEventListener('hashchange', () => { const r = route(); if (r !== pr) useHit(r); pr = r; });
  // ウィジェットやリンクから直接開いたときも1回。読み直し（版の更新など）は数えない
  const nv = typeof performance !== 'undefined' && performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null, l = useGet().last;
  if (!(nv && nv.type === 'reload') && !(l && l.k === pr && Date.now() - l.at < 30 * 60e3)) setTimeout(() => useHit(pr), 0);
  // 別のアプリ（スケジュール・話者メモ）は、リンクを押したときに
  document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[href]'); if (!a) return; if (a.href.startsWith(SCHEDULE_URL)) useHit('sched'); else if (a.href.startsWith(SPEAKER_URL)) useHit('speaker'); }, true);
  document.addEventListener('visibilitychange', () => { if (document.hidden) { hid = Date.now(); return; } if (hid && Date.now() - hid > 10 * 60e3 && useOn()) { useOrder(1); if (route() === 'home' && $('#sheet').classList.contains('hidden')) softRender(); } hid = 0; });
}
function orderSheet() {
  const use = useOn(), ids = use ? useOrder(1) : tileOrder(), n = ids.length, c = use ? useSum() : {}, any = Object.keys(c).length;
  openSheet(`<h2>カードの並び<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="seg" style="margin:0 0 10px" role="group" aria-label="カードの並び方">${[['use', 'よく使う順'], ['own', '自分の並び']].map(([v, l]) => `<button data-act="ordBy" data-v="${v}" class="${use === (v === 'use') ? 'on' : ''}" aria-pressed="${use === (v === 'use')}">${l}</button>`).join('')}</div>
  <p class="muted" style="margin:0 0 10px;line-height:1.6">${use ? `${any ? `ここ${USE_DAYS}日で開いた回数が多い順です。` : '数えはじめたところです。アプリを開くと、よく使う物から順に上へ来ます。'}回数はこの端末の中だけで数えます。「自分の並び」はそのまま残っていて、いつでも戻せます。` : '矢印で順番を入れかえます。この並び順はほかの端末にも反映されます。'}</p>
  <div class="card ordl" style="margin:0">${ids.map((k, i) => `<div class="ordr"><span class="ordn num">${i + 1}</span><b>${esc(TILE_N[k])}</b>
    ${use ? `<span class="muted num ordc">${c[k] ? c[k] + '回' : '—'}</span>` : `<button class="icb" data-act="ordMv" data-k="${k}" data-d="-1" aria-label="${esc(TILE_N[k])}を上へ" ${i ? '' : 'disabled'}>${IC.up}</button>
    <button class="icb" data-act="ordMv" data-k="${k}" data-d="1" aria-label="${esc(TILE_N[k])}を下へ" ${i < n - 1 ? '' : 'disabled'}>${IC.down}</button>`}</div>`).join('')}</div>
  <div class="row" style="margin-top:12px">${use ? (any ? '<button class="btn" data-act="useClr">回数を消して数え直す</button>' : '') : '<button class="btn" data-act="ordReset">はじめの並びにもどす</button>'}</div>`);
}
const HTABS = [['home', 'ホーム', 'house'], ['apps', 'アプリ', 'grid'], ['feed', 'ニュース', 'news']];
// ホームのタブのカード（どれも押すまで中身を作らない）
const homeW = () => {
  const W = {
    dep: () => { const h = depHtml(); return `<div class="dlbox${h.startsWith('<!--hx0-->') ? ' hx0' : ''}" id="depBox" data-ht="home">${h}</div>`; },
    quick: () => `<div data-ht="home" id="quickBox">${quickHtml()}</div>`,
    hq: () => hqHtml(),
    search: () => `<a class="hsrch" data-ht="home" href="#search">${IC.search}<span>ホーム全体を検索</span><small>買い物・旅行・レシピ・ふりかえり・予定</small></a>`,
    review: () => (pd(today()).getDay() === 0 ? `<a class="rvs" data-ht="home" href="#review">${IC.chart || IC.list}<span><b>今週のまとめ</b><span class="muted">献立決めと買い出しの前に見返す</span></span>${IC.right}</a>` : '') + tkMonHtml() + tkHome(),   // 土日は「今週の特売」の入口も（deal.js）
    bk: () => `<div id="bkWarn" data-ht="home">${bkWarnHtml()}</div>`,
    wrem: () => `<div data-ht="home">${wremHtml()}</div>`,
    dl: () => { const h = dlHtml(); return `<div class="dlbox${h.startsWith('<!--hx0-->') ? ' hx0' : ''}" id="dlBox" data-ht="home">${h}</div>`; },
    anniv: () => `<div data-ht="home">${annivHtml()}</div>`,
    dia: () => `<div class="dlbox" id="diaBox" data-ht="home">${diaInner()}</div>`,
    ...HX_W, ...HX2_W,
  };
  return W;
};
VIEWS.home = () => {
  loadWx(); loadNews('top'); loadNews('it'); loadDl(); loadTi(); loadDia(); rmLoadDiary(); syncBuyExp(); loadBk();
  if (pass && Date.now() - (BBS.got || 0) > 10 * 60e3) setTimeout(() => loadBbs(), 0);   // AI掲示板カードも10分ごとに読み直す
  const wt = wordStats(), tv = recs('travel');
  const top = shopItems().filter(i => i.for === S.shopFor)[0];
  const rcp = todayRecipe();
  const h = get('health', today()) || {};
  const news = (S.news.top || {}).items || [];
  const lab = shopItems().filter(isLab).length;
  const T0 = [
    tile({ r: 'sched', href: SCHEDULE_URL, i: IC.cal, e: 'SCHEDULE', n: '予定・メモ・タスク', b: 'スケジュールアプリを開いて、予定やタスクを確認', f: '別のアプリで開く', tc: 'rgba(43,108,212,.25)' }),
    tile({ r: 'shop', i: IC.bag, e: 'SHOPPING', n: '買い物', b: top ? `1位 ${esc(top.name)}` : 'おすすめランキング', f: `${S.shopFor === 'w' ? 'プレゼント候補（24歳女性向けランキング）' : SHOP_FOR[S.shopFor].l} ${shopItems().filter(i => i.for === S.shopFor).length}品${S.shopFor === 'm' ? ` · ラボ ${lab}` : ''}`, tc: 'rgba(255,190,60,.3)' }),
    tile({ r: 'food', i: IC.chef, e: 'COOKING', n: '料理', b: todayMeals().length ? `<small class="muted">献立（${mdS(today())}）</small><br>` + todayMeals().map(m => `${m.t}：${esc(m.dish[0])}${eatOut() && /夜|夕/.test(m.t) ? '<small class="muted">（今夜は外食の予定）</small>' : ''}`).join('<br>') : `今日のおすすめ：${esc(rcp.name)}`, f: eatOut() ? `今夜は「${esc(String(eatOut().t).slice(0, 14))}」の予定・献立を見直す` : pd(today()).getDay() === 0 ? '今日は買い出しの日' : '1週間の献立', tc: 'rgba(232,89,12,.22)' }),
    (() => { const K = kkPass() ? kkMonth(ym(today())) : null; return '<div class="tilew">' + (kkPass() ? tile({ r: 'kakei', i: IC.wallet, e: 'MONEY', n: '家計簿', b: `${pd(today()).getMonth() + 1}月の支出 <b class="num">${K ? ky(K.sum) : '…'}</b>`, f: K ? `${K.n}件 · ${upAt(K.at) || '家計簿アプリから'}` : '家計簿アプリから読み込み中', tc: 'rgba(0,112,79,.25)' })
      : tile({ r: 'kakei', i: IC.wallet, e: 'MONEY', n: '家計簿', b: `<span class="muted">まだつないでいません</span>`, f: '接続設定へ', cls: 'tmin', tc: 'rgba(0,112,79,.25)' })) + (K ? kkEye('t') : '') + '</div>'; })(),
    tile({ r: 'health', i: IC.heart, e: 'HEALTH', n: '健康', b: (() => { const v = hv(h), x = [h.wa ? `水 ${h.wa}/${WA_GOAL}杯` : '', v.st != null ? `${Number(v.st).toLocaleString()}歩` : v.stBad ? `歩数 要確認<small class="muted">（iPhoneの値 ${v.stBad.toLocaleString()}歩）</small>` : '', (h.hk || {}).kcal != null ? `活動消費 ${h.hk.kcal}kcal${hkLow(h.hk, v.st) ? '（通常より低い・要確認）' : ''}${h.hk.at && ymd(new Date(h.hk.at)) !== today() ? `（${md(ymd(new Date(h.hk.at)))}の値）` : ''}` : '', v.w ? `${v.w}kg` : ''].filter(Boolean);
      let gw = 0; try { const ws0 = weekStart(); hxGym().forEach(d => { if (d >= ws0 && d <= today()) gw++; }); } catch (e) { }
      return `今週の筋トレ <b class="num">${gw}/2回</b> · 睡眠 ${v.sl ? `<b class="num">${v.sl}h</b>` : '未記録'}` + (x.length ? '<br>' + x.join(' · ') : '');   // 20261222c 数字を先に
    })(), f: '今日の記録', tc: 'rgba(224,90,122,.25)' }),
    (() => { rmTick(); const g = rmGoal(), b = rmBal(), tp = rmTodayPt(); const sp = tp > b ? rmB().reduce((s, r) => s + (+r.p || 0), 0) : 0; return tile({ r: 'room', i: IC.house, e: 'HAKONIWA', n: '箱庭', b: `${esc(rmWho())}のポイント いま <b class="num">${b}pt</b>${tp ? `<small class="muted">（今日もらった +${tp}pt${sp ? `・交換で使った −${sp}pt` : ''}）${rmTodayWhy() ? `<br>内訳：${esc(rmTodayWhy())}` : ''}</small>` : ''}`, f: g ? rmNextTx(g, b) : 'タスクでポイントをためる', tc: 'rgba(255,170,120,.3)' }); })(),
    tile({ r: 'speaker', href: SPEAKER_URL, i: IC.mic, e: 'SPEAKER MEMO', n: '話者メモ', b: '録音して、話した人ごとに分けて文字起こし', f: '別のアプリで開く', tc: 'rgba(224,90,122,.22)' }),
    bbsTile(),
    tile({ r: 'news', i: IC.news, e: 'NEWS', n: 'ニュース', b: news[0] ? esc(news[0].t) : (!pass ? 'ログインすると表示' : newsFail('top') ? '取得できませんでした' : 'NHKニュースを読み込み中…'), f: news[0] ? 'NHK · ' + ago(news[0].p) : 'NHK など', tc: 'rgba(120,140,255,.25)' }),
    tile({ r: 'travel', i: IC.plane, e: 'TRAVEL', n: '旅行', b: tv.length ? `行きたい ${tv.filter(p => p.list === 'want').length} · 行きつけ ${tv.filter(p => p.list === 'reg').length}` : '行きたい場所・行きつけのお店を保存', f: `${new Set(tv.map(p => p.pref).filter(Boolean)).size} 都道府県`, tc: 'rgba(47,158,68,.3)' }),
    tile({ r: 'words', i: IC.book, e: 'ENGLISH', n: '英単語', b: `${WSETS[wSet()].s} 今日 ${wt.todayDone}/${wt.todayTotal}${wU(wSet())} · 復習 ${wt.due}${wU(wSet())}`, f: `${IC.fire.replace('<svg', '<svg style="width:12px;height:12px;vertical-align:-1px;color:#e86a1a"')} ${wt.streak ? `${wt.streak}日連続` : '今日1問で1日目'} · 定着 ${wt.mastered}`, tc: 'rgba(197,216,0,.35)' }),
    (() => { const L = cLang(), cs = codeStats(L), n = (CODE_LANGS.find(l => l.k === L) || CODE_LANGS[0]).n; return tile({ r: 'code', i: IC.code, e: 'CODING', n: 'コード学習', b: `${esc(n)} 今日 ${cs.todayDone}/${cs.todayTotal}問 · 復習 ${cs.due}問`, f: `Python · C · C++ · ITパス · 定着 ${codeStats().mastered}`, tc: 'rgba(43,108,212,.28)' }); })(),
    (() => { const ko = kyKo(today()), w = kyDay(today())[0]; return tile({ r: 'kyoyo', i: IC.pillar, e: 'CULTURE', n: '教養', b: `${esc(ko.n)}（${esc(ko.y)}）<br><span class="muted">${esc(w.t.split(' ').slice(0, 2).join(' '))}…</span>`, f: '名画・鉱物・世界の街かど・花・ことば', tc: 'rgba(150,120,80,.25)' }); })(),
    (() => { const b = mdAll('book'), m = mdAll('movie'), bw = b.filter(r => r.st !== 'done').length, mw = m.filter(r => r.st !== 'done').length, dn = recs('health').filter(r => r.t === 'drm').length, an = recs('health').filter(r => r.t === 'anm').length;
      return tile({ r: 'media', i: IC.film, e: 'BOOKS & TV', n: '本と映画とドラマとアニメ', b: bw || mw ? `読みたい ${bw}冊 · 観たい ${mw}本` : (t => `おすすめ：${esc(t.length > 24 ? t.slice(0, 24).replace(/[…\s]+$/, "") + "…" : t)}`)(MD_REC.book.xs[0][1]), f: dn || an ? `ドラマ ${dn}作品 · アニメ ${an}作品` : `読んだ ${b.length - bw}冊 · 観た ${m.length - mw}本`, tc: 'rgba(150,110,220,.25)' }); })(),
    (() => { const cs = coAll(), h = cs.filter(c => c.hold).length; return tile({ r: 'co', i: IC.bldg, e: 'COMPANIES', n: '会社図鑑', b: cs.length ? `${cs.length}社${h ? ` · 保有中 <b class="num">${h}</b>社` : ''}` : '気になる会社を1社1枚のカードに', f: '検索・業種・保有中・メモ', tc: 'rgba(43,108,212,.2)' }); })(),
    (() => { const c = coAll().find(x => !coUnl(x)), jq = c && c.code && JPQ[String(c.code).trim()], real = jq && jq.st === 'ok' && jq.d && (jq.d.xs || []).length >= 30;   // デスクと同じ元：本物の日足が読めていればその値、なければ架空値 20261222c
      const e = dkEval(real ? dkInd(jq.d.xs.map(x => ({ d: x.d, c: +x.c, v: +x.v || 0 }))) : dkSim(c ? (c.code || c.nm) : 'demo'));
      return tile({ r: 'desk', i: IC.pulse, e: 'TRADING DESK', n: 'トレーディングデスク', b: `${esc(c ? c.nm : 'サンプル銘柄')} 学習用スコア <b class="num">${e.sc}</b><small class="muted">（${mdS(e.last.d)}${real ? '終値' : ''}時点）</small>`, f: real ? `本物の日足（${mdS(e.last.d)}の終値${jpOpen() === '休場' ? '・東証は休み' : ''}）・memecoinは実データ` : '日本株は架空値の練習・memecoinは実データ', tc: 'rgba(217,162,27,.22)' }); })(),
    aicTile(),   // AI管制室（aictl.js）
    musTile(),   // music（music.js）
    naviTile(),   // 地図（navi.js）
  ];
  // 自分で決めた並び順にして、前半を左の列・後半を右の列に置く
  const byId = {}; T0.forEach(h => { const m = /data-r="([a-z]+)"/.exec(h); if (m) byId[m[1]] = h; });
  const ord = (useOn() ? useOrder() : tileOrder()).filter(k => byId[k]), half = Math.ceil(ord.length / 2), zig = useOn() && DASH_MQ && DASH_MQ.matches;   // よく使う順のPC（左右2列）は、左右の上から交互に置く
  const L = ord.filter((k, i) => zig ? i % 2 === 0 : i < half).map(k => byId[k]), R = ord.filter((k, i) => zig ? i % 2 : i >= half).map(k => byId[k]);
  // タイルが奇数のときは、最後の1枚を横いっぱいにしてすき間を作らない（スマホ幅のみ効く）
  if ((L.length + R.length) % 2) R[R.length - 1] = R[R.length - 1].replace('class="tile ', 'class="tile wide ');
  const DASH_HTML = `  <div class="hord" data-ht="apps"><button class="lnk" data-act="ordOpen">${IC.list || ''}${useOn() ? '並び：よく使う順' : 'カードの並び替え'}</button></div>
  <div class="dash">
    <div class="col" data-ht="apps">${L.join('')}</div>
    <div class="core" data-ht="home"><div class="orbwrap">
      ${lookOn() ? '' : `<div class="orb">${orbSvg()}<div class="mid"><div class="tm num" id="clk"></div><div class="dt num" id="odt"></div><div class="nowx hidden" id="nowWx"></div></div></div>`}
      <div id="wxBox">${wxHtml()}${wxHrHtml()}</div>
      ${trHtml()}
      <div class="loc"><span>${IC.pin.replace('<svg', '<svg style="width:12px;height:12px;vertical-align:-2px"')} <span id="wxLoc">${esc(pass ? locN(wxLoc(today())) : locF(wxLoc(today())))}</span></span><span id="wxAt">${wxAtHtml()}</span><button class="wxref" data-act="wxRetry" aria-label="天気を更新">${IC.ref}</button></div>
      <div id="wxRule">${wxRuleHtml()}</div>
    </div></div>
    <div class="col" data-ht="apps">${R.join('')}</div>
  </div>`;
  after = () => { tick(); updWx(); dlFix(); lookOn() ? blmMount() : haloMount(); S.hIn = 1; hmCount(); };   // hin：開いた最初の1回だけ、カードがふわっと出る 20261222c
  const nite = niteOn();
  return `<section id="home" data-tab="${S.htab}" class="${nite ? 'nite' : ''}${S.hIn || lookOn() ? '' : ' hin'}"><div class="hbg"></div>${lookOn() ? '<div class="blm-stage" aria-hidden="true"></div>' : ''}
  <div class="htop"><div class="hello"><b>${greet()}</b><span>MY HOME${pass ? ' · ' + esc(locN(wxLoc(today()))) : ''}</span></div>
    ${syncBadge()}${pubBtn()}${lookOn() ? `<button class="icb" data-act="blmLock" aria-label="ロック画面にする">${IC.lock || P('<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V7.5a4 4 0 0 1 8 0V11"/>')}</button>` : themeSeg()}<button class="icb" data-act="settings" aria-label="設定">${IC.gear}</button></div>
  ${lookOn() ? '<div class="blm-hero"><div class="blm-clk"><div class="dt num" id="odt"></div><div class="tm num" id="clk"></div><div class="nowx hidden" id="nowWx"></div><div id="blmDay" role="img"><i></i><p><small></small><small></small></p></div></div><button class="blm-hit" data-act="blmTap" aria-label="光を広げる"></button>' + gsHtml() + '</div>' : `<div class="gswrap" data-ht="home">${gsHtml()}</div>`}
  ${pass ? gasBanner() : ''}
  ${(() => {
    const W = homeW(), c = widCfg();
    if (hmOn()) return hmHtml(W, c, nite, DASH_HTML);   // 時間帯に合うカードだけ上に。残りは「もっと見る」 20261228a
    // 夜（21時〜5時）は、明日の準備・日記に関係しないものを1行にたたむ。押すと開く（並びは変えない） 20261222c
    const NF = ['wkend', 'ppl', 'anniv', 'places', 'log', 'fun', 'fixed', 'links', 'memo', 'wk', 'shift', 'focus', 'review', 'habit'];   // 夜は「まだ」の一覧で急かさない 20261222h
    if (nite) NF.forEach(k => { const f = W[k]; if (!f || (S.nfOpen || {})[k]) return; W[k] = () => { const h = f(); return h && !/class="hidden"/.test(h.slice(0, 80)) ? `<div class="dlbox hx0" data-ht="home"><button class="hx0l" data-act="nfOpen" data-v="${k}">${IC.moon || ''}<b>${esc((typeof WID_N !== 'undefined' && WID_N[k]) || HX_N[k] || '')}</b><span>夜はたたんでいます</span>${IC.right || ''}</button></div>` : h; }; });
    const at = c.ids.indexOf('clock'), on = k => !c.hide.includes(k) && W[k];
    // 20261222c 中身がまだない（1行にたたんだ）カードは、まとめて隠す。データも並びも変えない。下のボタンで出せる
    let ufN = 0; const UF = ['ppl', 'places', 'anniv', 'fun', 'fixed', 'links', 'memo', 'log', 'focus'];
    if (!nite && !S.ufOpen) UF.forEach(k => { const f = W[k]; if (!f) return; W[k] = () => { const h = f(); if (h && /^<div class="dlbox[^"]*\bhx0\b/.test(h)) { ufN++; return h.replace('class="dlbox', 'class="dlbox ufold'); } return h; }; });
    const pre = c.ids.slice(0, at).filter(on).map(k => W[k]()).join(''), post = c.ids.slice(at + 1).filter(on).map(k => W[k]()).join('');
    const uf = ufN || S.ufOpen ? `<div class="hord hwid" data-ht="home"><button class="lnk" data-act="ufTog">${S.ufOpen ? 'まだ使っていないカードをたたむ' : `まだ使っていないカード ${ufN}つを表示`}</button></div>` : '';
    return (nite ? niteHtml() : '') + pre + DASH_HTML + post + uf + `<div class="hord hwid" data-ht="home"><button class="lnk" data-act="widOpen">${IC.list || ''}ホームの並び替え・表示</button></div>`;
  })()}
  <a class="mstrip" data-ht="apps" href="#muse"><span class="ms-i">${IC.inbox}</span><span class="ms-t"><b>muse 受け取り</b><span>museが読み取った商品・場所・お店を、買い物・旅行へ</span></span><span class="ms-c">保存済み：ラボの商品 ${lab}品 · 旅行の場所 ${tv.length}件</span>${IC.right}</a>
  <a class="mstrip" data-ht="apps" href="#grok"><span class="ms-i">${IC.pulse}</span><span class="ms-t"><b>Grok 朝レポート</b><span>Grokのクロが毎朝8時に送るmemecoin分析と話題の会社5社</span></span><span class="ms-c">${(() => { const r = grkAll()[0]; return r ? '最新：' + new Date(r.at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'まだ届いていません'; })()}</span>${IC.right}</a>
  ${nite ? `<details class="ntnews" data-ht="feed"><summary>${IC.news}夜のニュースをみる（NHK ${Math.min(news.length, 3)}件・IT ${Math.min(((S.news.it || {}).items || []).length, 3)}件）</summary>` : ''}
  <div class="ticker" data-ht="feed"><div class="sec" style="margin:4px 2px 10px"><h3>HEADLINES</h3>${newsSt('top')}<a class="lnk" href="#news">もっと見る${news.length > 3 ? `（ほか${Math.min(news.length, 30) - 3}件）` : ''}</a></div>
    <div class="card">${news.length ? news.slice(0, 3).map(newsRow).join('') : newsEmpty('top', 'ニュース')}</div></div>
  ${(() => { const it = (S.news.it || {}).items || []; return `<div class="ticker hfeed" data-ht="feed"><div class="sec" style="margin:4px 2px 10px"><h3>IT · テクノロジー</h3>${newsSt('it')}<button class="lnk" data-act="newsGo" data-v="it">もっと見る</button></div>
    <div class="card">${it.length ? it.slice(0, 3).map(newsRow).join('') : newsEmpty('it', 'ITmedia のニュース')}</div></div>`; })()}${nite ? '</details>' : ''}
  <div class="foot" data-ht="feed">天気: Open-Meteo ／ ニュース: NHK ONE・ITmedia（RSS）</div>
  <div class="hver" data-ht="home">MY HOME 版 ${APP_VER}</div>
  <nav class="htabs" aria-label="ホームの切り替え">${HTABS.map(([k, l, ic]) => `<button data-act="htab" data-v="${k}" class="${S.htab === k ? 'on' : ''}" aria-label="${l}">${IC[ic] || ''}<span>${l}</span></button>`).join('')}</nav>
  </section>`;
};

/* ===== ホームからGoogle検索（検索結果のページを普通のリンクで開く。入れた言葉は保存しない） =====
   ホームの中を探すのは #search（ホーム全体を検索）のまま */
const gsUrl = q => 'https://www.google.com/search?' + new URLSearchParams({ q });
const gsHtml = () => `<form class="gs" id="gsForm" role="search" action="#">${IC.search}<input id="gsQ" type="search" placeholder="Googleで検索" aria-label="Googleで検索する言葉" enterkeyhint="search" autocomplete="off" maxlength="500"><a class="gsgo" id="gsGo" href="https://www.google.com/" target="_blank" rel="noopener noreferrer">検索</a></form>`;
document.addEventListener('click', e => {
  const a = e.target && e.target.closest && e.target.closest('#gsGo'); if (!a) return;
  const i = $('#gsQ'), q = i.value.trim();
  if (!q) { e.preventDefault(); i.focus(); return; }
  if (navigator.onLine === false) { e.preventDefault(); toast('インターネットにつながっていません'); return; }   // 言葉は残す
  a.href = gsUrl(q); i.blur(); setTimeout(() => { if (i.value.trim() === q) i.value = ''; }, 400);
});
// 変換を確定するEnterでは検索しない
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'gsQ' && (e.isComposing || e.keyCode === 229)) e.preventDefault(); });

/* ===== 直近の締切（スケジュールアプリの Apps Script から、やることの期限と「締切・期限・提出」の予定を読む） ===== */
const SCH_API = 'https://script.google.com/macros/s/AKfycbyGuSNbMsxw1zoEoODkCMI7ML_lWTB3yb60f4FX5W83Kl5wMeU__QJs53daxe7KorNa/exec';
const DL_RE = /締切|締め切り|〆切|しめきり|期限|提出/;
// 楽しみな予定（ライブ・旅行など）は締切に混ぜず「ご褒美・楽しみな予定」へ。「ご褒美・楽しみな予定」に入れた名前も同じ扱い 20261222c
const DL_TASK = /課題|宿題|レポート|論文|原稿|資料|準備|申込|申し込|予約|支払|振込|手続|返信|連絡|卒論|修論|発表|試験|勉強|買う|購入/;
const dlIsFun = t => { t = String(t || ''); if (DL_RE.test(t)) return false; const n = norm(t); return hxCfg('fun', []).some(f => f && f.n && norm(f.n) === n) || (FUN_RE.test(t) && !DL_TASK.test(t)); };
let DL = null; try { DL = JSON.parse(localStorage.getItem('hm_dl') || 'null'); } catch (e) { }
let dlBusy = false, dlErr = '', dlAuth = false;
/* スケジュールのパスワード：ここで入れたもの → 同じブラウザのスケジュールアプリのもの → ホームのもの の順に試す */
const schPw = () => localStorage.getItem('hm_sch_pw') || localStorage.getItem('sch_pw') || pass;
const hhmm = t => new Date(t).toTimeString().slice(0, 5);
async function loadDl(force) {
  if ((dlBusy && !(force && S.dlSlow)) || (dlAuth && !force) || (!force && DL && DL.open && DL.v === 6 && DL.day === today() && Date.now() - DL.at < 10 * 60e3)) return;
  const pw = schPw();
  if (!pw) { dlErr = 'ログインすると表示します'; return; }
  dlBusy = true; S.dlSlow = 0;
  // 10秒たっても返事がなければ、今日のまとめと右上を「取得失敗」に（締切カードの表示はそのまま）
  const slow = setTimeout(() => { if (dlBusy) { S.dlSlow = 1; if (typeof todHtml === 'function') hxFill($('#todBox'), todHtml()); badgeRe(); } }, SRC_TO);
  try {
    const t = today();
    let r;
    try { r = await fetch(SCH_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'range', payload: { from: t, to: addD(t, 120), holTo: addD(t, 120) }, password: pw }) }); }
    catch (e) { throw new Error('通信できませんでした'); }
    let j; try { j = await r.json(); } catch (e) { throw new Error('スケジュールの Apps Script から返事がありません'); }
    if (!j.ok) { if (j.error === 'auth') { dlAuth = true; throw new Error('スケジュールのパスワードが違います'); } throw new Error(j.error); }
    const d = j.data || {}, open = (d.todos || []).filter(x => x && !x.done && x.due);
    const up = open.filter(x => x.due >= t).map(x => ({ d: x.due.slice(0, 10), t: x.title || '(無題)', k: 'todo', p: x.priority || 'mid', key: 'todo|' + (x.id || norm(x.title || '') + '|' + String(x.due).slice(0, 10)) }));
    (d.events || []).filter(e => e && DL_RE.test(e.title || '') && String(e.start).slice(0, 10) >= t)
      .forEach(e => up.push({ d: String(e.start).slice(0, 10), t: e.title, k: 'ev', tm: e.allDay ? '' : String(e.start).slice(11, 16), key: 'ev|' + String(e.start).slice(0, 10) + '|' + norm(e.title || '') }));
    const prev = DL, done = (d.todos || []).filter(x => x && x.done && x.due && String(x.due).slice(0, 10) >= addD(t, -14))
      .map(x => ({ k: 'todo|' + (x.id || norm(x.title || '') + '|' + String(x.due).slice(0, 10)), t: x.title || '(無題)', d: String(x.due).slice(0, 10) }));
    if (prev && prev.up) prev.up.filter(x => x.k === 'ev' && x.d < t && x.d >= addD(t, -3)).forEach(x => done.push({ k: 'ev|' + x.d + '|' + norm(x.t), t: x.t, d: x.d, ev: 1 }));
    const seen = new Set();
    const list0 = up.sort((a, b) => a.d.localeCompare(b.d) || (a.k === 'ev' ? -1 : 1)).filter(x => { const k = x.d + '|' + norm(x.t); if (seen.has(k)) return false; seen.add(k); return true; });
    const fun = list0.filter(x => dlIsFun(x.t)), list = list0.filter(x => !dlIsFun(x.t));
    const tkey = x => 'todo|' + (x.id || norm(x.title || '') + '|' + String(x.due || '').slice(0, 10));
    const allOpen = (d.todos || []).filter(x => x && !x.done).map(x => ({ k: tkey(x), t: x.title || '(無題)', d: x.due ? String(x.due).slice(0, 10) : '', p: x.priority || 'mid' }));
    const ws = weekStart(t), we = addD(ws, 6), cnt = (a, b) => { const xs = (d.todos || []).filter(x => x && x.due && String(x.due).slice(0, 10) >= a && String(x.due).slice(0, 10) <= b && !dlIsFun(x.title)); return [xs.filter(x => x.done).length, xs.length]; };
    // 何日か続く予定（学会・旅行など）は、始まりの日だけでなく続いている日にも出す。終日の終わりは「翌日」で届く。夜中に終わる予定は翌日に出さない 20261222d
    const evDays = e => { const s = String(e.start).slice(0, 10), en = String(e.end || ''), l0 = en.slice(0, 10), last = !/^\d{4}-\d\d-\d\d/.test(en) ? s : e.allDay ? addD(l0, -1) : en.slice(11, 16) <= '05:00' ? addD(l0, -1) : l0, out = [];
      for (let x = s < t ? t : s; x <= addD(t, 30) && x <= (last > s ? last : s) && out.length < 31; x = addD(x, 1)) out.push(x); return out.map(x => [x, x !== s, last > s ? last : '']); };
    const ev = (d.events || []).filter(e => e && e.start).flatMap(e => evDays(e).map(([dd, cont, last]) => ({ d: dd, t: String(e.title || '(無題)').slice(0, 60) + (last ? `（${mdS(last)}まで）` : ''), tm: e.allDay || cont ? '' : String(e.start).slice(11, 16), loc: String(e.location || '').slice(0, 40), ...(cont ? { cont: 1 } : {}) }))).sort((a, b) => (a.d + a.tm).localeCompare(b.d + b.tm)).slice(0, 120);
    DL = { v: 6, ev, at: Date.now(), day: t, up: list.slice(0, 40), fun: fun.slice(0, 20), hol: d.holidays && typeof d.holidays === 'object' ? d.holidays : {}, over: open.filter(x => x.due < t).length, todos: (d.todos || []).filter(x => x && !x.done).length, done: done.slice(0, 40),
      open: allOpen.slice(0, 200), prog: { td: cnt(t, t), wk: cnt(ws, we) } };
    localStorage.setItem('hm_dl', JSON.stringify(DL)); dlErr = ''; dlAuth = false;
    dlCele();
  } catch (e) { dlErr = e.message; errLog('締切', e.message); }
  finally { clearTimeout(slow); S.dlSlow = 0; dlBusy = false; dlPaint(); badgeRe(); }
}
/* 締切が終わったらお祝い：締切つきのやることを完了にした・締切の予定の日が過ぎた。
   見たものは健康の 'rm:seen:dl' に残して同期する（はじめて使うときは、今あるものを見た扱いにして一度にたくさん出さない） */
function dlCele() {
  if (!pass || !DL || !DL.done) return;
  const r = get('health', 'rm:seen:dl');
  if (!r) { put('health', { id: 'rm:seen:dl', t: 'rmseen', k: 'dl', keys: DL.done.map(x => x.k).slice(-300), at: Date.now() }); return; }
  const seen = new Set(r.keys || []), nw = DL.done.filter(x => !seen.has(x.k));
  if (!nw.length) return;
  put('health', { ...r, keys: [...(r.keys || []), ...nw.map(x => x.k)].slice(-300), at: Date.now() });
  rmCeleQ('dl', { items: nw });
}
function dlHtml() {
  const t = today();
  const head = st => `<div class="dlh"><b>${IC.flag}直近の締切</b><span class="muted">${st}</span><a class="lnk" href="${SCHEDULE_URL}" target="_blank" rel="noopener">スケジュール ›</a></div>`;
  if (dlAuth) return head('') + `<div class="dlpw"><div class="muted">締切はスケジュールアプリから読みます。スケジュールアプリのパスワードを一度入れてください（この端末に保存します）。</div>
    <div class="row"><input type="password" id="schPwIn" placeholder="スケジュールのパスワード" autocomplete="current-password"><button class="btn sm pri" data-act="schPw">保存</button></div></div>`;
  if (!DL) return head(dlBusy ? '読み込み中…' : '') + `<div class="empty" style="padding:10px">${esc(dlErr || '読み込み中…')}${dlErr ? (dlErr === 'ログインすると表示します' ? ` <button class="lnk" data-act="toLogin">ログイン</button>` : ` <button class="lnk" data-act="dlRef">もう一度</button>`) : ''}</div>`;
  const old = DL.day !== t, st = dlErr ? `前回 ${hhmm(DL.at)}・読み込めませんでした` : `${hhmm(DL.at)} 時点`;
  // 4か月先まで締切が1件もない日は、カードを1行に畳む（空いた枠を出さない）
  if (!dlErr && !DL.up.some(x => x.d >= t) && !(DL.over && !old)) return `<!--hx0--><a class="hx0l" href="${SCHEDULE_URL}" target="_blank" rel="noopener">${IC.flag}<b>直近の締切</b><span>4か月先まで締切はありません（${hhmm(DL.at)} 時点）</span>${IC.right}</a>`;
  // 今日・今週（日〜土）・来週以降の締切を、横にスライドして切り替える。★を付けたやることを先に出す
  const we = addD(weekStart(t), 6), pr = DL.prog || {}, on = x => !!x.key && priOn({ k: x.key });
  const sortP = xs => xs.slice().sort((a, b) => (on(b) - on(a)) || a.d.localeCompare(b.d));
  const P = [['今日', DL.up.filter(x => x.d === t), pr.td, 6], ['今週', DL.up.filter(x => x.d >= t && x.d <= we), pr.wk, 8], ['来週以降', DL.up.filter(x => x.d > we), null, 10]];
  const row = x => { const n = Math.round((pd(x.d) - pd(t)) / 864e5), st = on(x);
    return `<div class="dlr ${st ? 'on' : ''}">${x.key ? `<button class="icb star" data-act="priTog" data-k="${esc(x.key)}" aria-pressed="${st}" aria-label="${esc(x.t)}に印を${st ? '外す' : '付ける'}">${IC.star}</button>` : `<span class="icb star nostar" aria-hidden="true">${IC.star}</span>`}<a href="${SCHEDULE_URL}" target="_blank" rel="noopener"><span class="dd num">${md(x.d)}${x.tm ? ' ' + x.tm : ''}</span><span class="dt">${esc(x.t)}</span><span class="dn ${n <= 1 ? 'r' : n <= 3 ? 'o' : ''}">${n === 0 ? '今日' : n === 1 ? '明日' : `あと${n}日`}</span></a></div>`; };
  const pane = ([l, xs, g, max], i) => `<div class="dlp" data-i="${i}" aria-label="${l}の締切">${g ? (g[1] ? progBar(`${l}が期限のやること（終わった数／全部）`, g[0] || 0, g[1] || 0, '件') : '') : `<div class="muted dlm">${xs.length ? `${md(addD(we, 1))}から・4か月先まで` : ''}</div>`}
    ${xs.length ? sortP(xs).slice(0, max).map(row).join('') + (xs.length > max ? `<div class="muted dlm">ほか ${xs.length - max}件</div>` : '')
      : `<div class="dle">${g && g[1] && g[0] >= g[1] ? `${l}が期限のやること${g[1]}件はすべて完了${(() => { const xs = i ? [] : ((DL.done || []).filter(x => x.d === t && !x.ev).map(x => x.t)); return xs.length ? `（${esc(xs.slice(0, 2).join('・'))}${xs.length > 2 ? 'など' : ''}）` : ''; })()}` : `${l}の締切はありません`}${(() => { const nx = i < 2 && DL.up.find(x => x.d > (i ? we : t)); return nx ? `<span class="muted">次は ${md(nx.d)} ${esc(nx.t)}</span>` : ''; })()}</div>`}</div>`;
  const ti = S.dlTab | 0;
  return head(st) + `<div class="dltb" role="tablist">${P.map(([l, xs], i) => `<button role="tab" class="${i === ti ? 'on' : ''}" aria-selected="${i === ti}" data-act="dlTab" data-v="${i}">${l}<b class="num">${xs.length}</b></button>`).join('')}</div>
    <div class="dlsl">${P.map(pane).join('')}</div>`
    + (DL.over && !old ? `<a class="dlo" href="${SCHEDULE_URL}" target="_blank" rel="noopener">期限切れのやることが ${DL.over}件あります ›</a>` : '')
    + (dlErr ? `<div class="muted" style="padding:2px 14px 10px">${esc(dlErr)} <button class="lnk" data-act="dlRef">もう一度</button></div>` : '');
}
/* 締切カードを描き直して、見ていた面（今日／今週）にスライド位置をもどす */
function dlPaint() { const b = $('#dlBox'); if (b) { const h = dlHtml(); b.innerHTML = h; b.classList.toggle('hx0', h.startsWith('<!--hx0-->')); } dlFix(); if (typeof hxPaint === 'function') hxPaint(); }
function dlFix() { const s = $('.dlsl'); if (s) { s.style.scrollBehavior = 'auto'; s.scrollLeft = (S.dlTab | 0) * s.clientWidth; s.style.scrollBehavior = ''; dlH(S.dlTab | 0); } }
// 横に並んだ面のうち、見ている面の高さにそろえる（締切が少ない面の下に空白を残さない）
addEventListener('resize', () => dlH(S.dlTab | 0));
function dlH(i) { const s = $('.dlsl'), p = s && s.children[i]; if (p && p.offsetHeight) s.style.height = p.offsetHeight + 'px'; }
function dlMark(i) { document.querySelectorAll('.dltb button').forEach(b => { const on = +b.dataset.v === i; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); }); dlH(i); }
document.addEventListener('scroll', e => { const s = e.target; if (!s || !s.classList || !s.classList.contains('dlsl') || !s.clientWidth) return; const i = Math.max(0, Math.min(2, Math.round(s.scrollLeft / s.clientWidth))); if (i !== (S.dlTab | 0)) { S.dlTab = i; dlMark(i); } }, true);

/* ===== 運行情報（小山⇔御茶ノ水）。iPhone のショートカット「運行情報を送る」が届けた分を Apps Script から読む ===== */
const NORIKAE_URL = 'https://takuto-ux.github.io/norikae/';
const TI_SC = 'shortcuts://run-shortcut?name=' + encodeURIComponent('運行情報を送る');
const TR_KEYS = [['utsunomiya', '宇都宮線'], ['uenotokyo', '上野東京ライン'], ['shonan', '湘南新宿ライン'], ['chuo', '中央線快速'], ['yamanote', '山手線'], ['keihin', '京浜東北線'], ['sobu', '総武各停']];
let TI = null; try { TI = JSON.parse(localStorage.getItem('hm_ti') || 'null'); } catch (e) { }
let tiBusy = false, tiWait = 0, tiTok = 0;
async function loadTi(force) {
  if (!pass || (tiBusy && !(force && TI && TI.slow)) || (!force && TI && Date.now() - TI.got < 3 * 60e3)) return;
  tiBusy = true; const tok = ++tiTok;
  const slow = setTimeout(() => { if (tiBusy && tok === tiTok) { TI = { ...(TI || {}), slow: 1 }; tiPaint(); } }, SRC_TO);   // 10秒で失敗の表示に
  try { const d = await api('traininfo'); TI = { got: Date.now(), ok: Date.now(), data: d }; }
  catch (e) { if (tok === tiTok) TI = { ...(TI || {}), got: Date.now(), err: e.message, slow: 0 }; }
  finally { clearTimeout(slow); if (tok === tiTok) tiBusy = false; localStorage.setItem('hm_ti', JSON.stringify(TI)); tiPaint(); }
}
// 出発時刻カードを描き直す（1行の形とふつうの形の枠も合わせる） 20261222d
function depPaint() { const b = $('#depBox'); if (!b) return; const h = depHtml(); b.innerHTML = h; b.classList.toggle('hx0', h.startsWith('<!--hx0-->')); }
function tiPaint() { const b = $('#trl'); if (b) b.outerHTML = trHtml(); depPaint(); if (typeof todHtml === 'function') hxFill($('#todBox'), todHtml()); badgeRe(); }
// 運行情報が届いた時刻（表示はどこでも同じ時刻に）と、いま要るか（今日これから乗る電車があるか） 20261222h
const tiAt = () => { const d = TI && TI.data; if (!d || !d.at) return ''; const y = ymd(new Date(d.at)); return (y === today() ? '' : `${+y.slice(5, 7)}/${+y.slice(8)} `) + (d.asOf && !/^\d{4}-\d\d-\d\dT/.test(d.asOf) ? d.asOf : hhmm(d.at)); };
const tiNeed = () => { try { const p = depTarget(); return new Date().getHours() >= 5 && p.d === today() && !!p.tr; } catch (e) { return false; } };
function trSum() {
  const d = TI && TI.data;
  let tx, cls = '', tm = '';
  if (!d) tx = TI && (TI.err || TI.slow) ? '運行情報：取得失敗' : '運行情報を読み込み中…';
  else if (!d.ok || !d.lines || !Object.keys(d.lines).length) tx = '運行情報はまだ届いていません';
  else {
    const bad = TR_KEYS.filter(([k]) => d.lines[k] && !d.lines[k].normal).map(([k, n]) => `${n} ${d.lines[k].word || d.lines[k].status}`);
    const old = d.at && Date.now() - d.at > 60 * 60e3;
    tx = bad.length ? bad.join('・') : '小山⇔御茶ノ水 平常運転';
    const stale = d.at && Date.now() - d.at > 3 * 36e5;   // 3時間より前は「いまの状態」として出さない（灰色・時刻つき） 20261222c
    const a = d.asOf && !/^\d{4}-\d\d-\d\dT/.test(d.asOf) ? d.asOf : d.at ? hhmm(d.at) : '';
    const dY = d.at ? ymd(new Date(d.at)) : '', pre = !dY || dY === today() ? '' : dY === addD(today(), -1) ? '前日' : `${+dY.slice(5, 7)}/${+dY.slice(8)} `, hN = new Date().getHours();   // 2日以上前は日付 20261222c
    const agM = d.at ? Math.floor((Date.now() - d.at) / 60e3) : 0, agT = agM >= 60 ? `約${Math.floor(agM / 60)}時間前の情報・` : '';   // 1時間以上前は「約N時間前の情報」 20261222c
    tm = old && a ? `${agT}${pre}${a}にショートカットで送った情報（${TI.ok ? hhmm(TI.ok) + 'に確認' : '確認待ち'}）${hN >= 1 && hN < 5 ? '・いまは運行時間外、朝の電車の前に再確認' : hN >= 5 && hN < 21 ? '・出かける前に「更新」で最新に' : ''}` : a;   // 20261222c
    cls = old ? 'old' : bad.length ? 'bad' : 'ok';
    if (stale && !(TI.err || TI.slow)) { tx = `${pre}${a}時点：${tx}（いまの状態は分かりません）`; }
    if (d.at && Date.now() - d.at > 12 * 36e5 && !(TI.err || TI.slow)) { const need = tiNeed(); tx = need ? '運行情報は未確認' : '運行情報は電車に乗る日の朝に確認'; tm = `最後に届いたのは${tiAt()}${need ? `（${agT.replace('・', '')}）・「更新」で取り直せます` : ''}`; cls = 'old'; }   // 20261222c 12時間より前の中身は出さない
    if (TI.err || TI.slow) { tx = `前回${a ? ' ' + a : ''}の情報：${tx}`; tm = `取得失敗（最終取得 ${TI.ok ? upAt(TI.ok) : '-'}）・再試行できます`; if (!bad.length) cls = 'old'; }
  }
  return { tx, cls, tm };
}
function trHtml() {
  if (!pass) return '<div id="trl" class="hidden"></div>';
  const upd = `<a class="trb" href="${TI_SC}" data-act="tiRun">更新</a>`, { tx, cls, tm } = trSum();
  return `<div id="trl" class="trl ${cls}"><a class="trm" href="${NORIKAE_URL}" target="_blank" rel="noopener">${IC.train}<span>${esc(tx)}</span>${tm ? `<small class="num">${esc(tm)}</small>` : ''}</a><span class="trdup muted">${IC.train}運行情報は「今日のまとめ」にあります</span>${upd}</div>`;   // 今日のまとめがあるときは同じ情報を2回出さない 20261222c
}

/* ===== 体重の記録リマインド（19時を過ぎて今日の体重がないとき、ホームの上に出す） ===== */
const WREM_H = 19;
const needWeight = () => new Date().getHours() >= WREM_H && hv(get('health', today()) || {}).w == null && localStorage.getItem('hm_wrem') !== today();
function wremHtml() {
  if (!needWeight()) return '';
  return `<div class="wrem" id="wrem"><div class="wr1">${IC.scale}<b>今日の体重がまだです</b><button class="lnk" data-act="wremSkip">今日はなし</button></div>
    <div class="row"><input type="number" id="wremIn" step="0.1" min="20" max="200" inputmode="decimal" placeholder="例 65.0" aria-label="今日の体重(kg)"><span class="muted">kg</span><button class="btn sm pri" data-act="wremSave">記録</button></div>
    <div class="row wr2"><a class="btn sm" href="${hkRun()}" data-act="hkRun">iPhoneから送る</a><a class="btn sm" href="#muse?type=weight">museで記録</a><a class="lnk" href="#health">健康を開く ›</a></div></div>`;
}
function saveWeight(date, w, src) {
  const n = Number(String(w).replace(/[^\d.]/g, ''));
  if (!(n >= 20 && n <= 200)) return false;
  const h = { ...(get('health', date) || {}), id: date, w: Math.round(n * 10) / 10 };
  if (src) h.wsrc = String(src).slice(0, 100);
  put('health', h);
  return true;
}

/* ===== 同期の表示（ホーム上部のバッジ） ===== */
const lastSyncAt = () => +localStorage.getItem('hm_synced') || 0;
function syncShort() {
  const n = pendingCount();
  if (localOnly || !pass) return 'この端末だけ';
  if (syncState === 'off') return n ? `未送信 ${n}件・つながりません` : 'つながりません';
  if (n) return `未送信 ${n}件`;
  if (syncState === 'ok') return srcBadTx() || `同期済み ${lastSyncAt() ? upAt(lastSyncAt()) : ''}`.trim();
  if (syncState === 'slow') return lastSyncAt() ? `同期が長引いています・最後に成功 ${upAt(lastSyncAt())}` : '同期が長引いています・再試行します';
  if (lastSyncAt() && Date.now() - lastSyncAt() > 3 * 60e3 && !syncing) return `同期できていません・最後に成功 ${upAt(lastSyncAt())}`;   // 20261222c 止まったまま「同期中」に見せない
  return S.syncT0 && syncing ? `同期中…（${hhmm(S.syncT0)}開始）` : lastSyncAt() ? `同期中…（最後に成功 ${upAt(lastSyncAt())}）` : '同期中…';
}
const syncBadge = () => `<button class="sbadge" data-act="syncBadge" aria-label="同期の状態"><span class="sync ${syncCls()}" aria-hidden="true"></span><span class="sbt">${esc(syncShort())}</span></button>`;
/* 取得状態の共通ルール 20261222c：天気・電車・予定・ニュース・AI掲示板・家計簿の状態を「正常・古いデータ表示中・取得失敗」の3つにそろえる。
   右上は、未更新・失敗のカードが1つでもあれば「同期済み」と出さず、失敗したもの・いちばん古いものを出す */
const SRC_TO = 10e3;   // 10秒で「読み込み中」をやめて失敗の表示に（通信は続け、あとで届いたら差し替える）
const srcSt = (at, fail, busy, max) => fail ? 'fail' : !at ? (busy ? 'busy' : '') : !busy && max && Date.now() - at > max ? 'old' : 'ok';
function srcList() {
  const L = [], add = (n, at, fail, busy, max) => L.push({ n, at: at || 0, st: srcSt(at, fail, busy, max) });
  try {
    if (S.wx || S.wxErr) add('天気', S.wx && S.wx.at, !!S.wxErr && wxOld(), wxBusy, 90 * 60e3);
    if (!pass) return L;
    if (TI) add('電車', TI.ok || (TI.err ? 0 : TI.got), !!(TI.err || TI.slow), tiBusy, 0);   // 運行情報そのものの古さ（ショートカットで送った時刻）は数えない
    if (DL || dlErr || S.dlSlow) add('予定', DL && DL.at, !!((dlErr && dlErr !== 'ログインすると表示します') || S.dlSlow), dlBusy, 30 * 60e3);
    const NE = S.newsE || {}, NS = S.newsSlow || {}, NB = S.newsBusy || {};
    [['top', 'ニュース'], ['it', 'ITニュース']].forEach(([c, n]) => { if ((S.newsTry || {})[c]) add(n, S.news[c] && S.news[c].at, !!(NE[c] || NS[c]), !!NB[c], 30 * 60e3); });
    if (BBS.got || S.bbsErr || S.bbsSlow) add('AI掲示板', BBS.got, !!(S.bbsErr || BBS.old || S.bbsSlow), bbsBusy, 30 * 60e3);
    if (kkPass() && KKL.err) add('家計簿', (KKR.m[ym(today())] || {}).at, true, false, 0);
  } catch (e) { }
  return L;
}
/* 情報源ごとの鮮度 20261222c：件数より先に状態（最新・やや古い・失効・取得失敗・未接続・確認中）を決める。
   最新でないときは「ありません」「なし」と言い切らない。時間は [やや古い, 失効] */
const SRC_TTL = { cal: [2, 6], ti: [0.5, 2], sync: [2, 6] };
const FRESH_TX = { fresh: '最新', stale: 'やや古い', expired: '失効', error: '取得失敗', unconfigured: '未接続', syncing: '確認中', local: 'この端末だけ' };
function fresh(k) {
  const H = 36e5, [a, b] = SRC_TTL[k] || [2, 6];
  try {
    if (k === 'cal') {
      if (!pass) return { st: 'unconfigured' }; if (dlAuth) return { st: 'unconfigured' };
      const f = !!((dlErr && dlErr !== 'ログインすると表示します') || S.dlSlow);
      if (!DL) return { st: f ? 'error' : 'syncing' };
      const age = Date.now() - (DL.at || 0);
      return { st: f ? 'error' : DL.day !== today() || age > b * H ? 'expired' : age > a * H ? 'stale' : 'fresh', at: DL.at, busy: dlBusy };
    }
    if (k === 'ti') {
      if (!pass) return { st: 'unconfigured' }; const d = TI && TI.data;
      if (!d || !d.at) return { st: TI && (TI.err || TI.slow) ? 'error' : 'syncing' };
      const age = Date.now() - d.at; return { st: TI.err || TI.slow ? 'error' : age > b * H ? 'expired' : age > a * H ? 'stale' : 'fresh', at: d.at };
    }
    if (k === 'sync') {
      if (localOnly || !pass) return { st: 'local' }; const at = lastSyncAt(), age = Date.now() - at;
      return { st: syncState === 'off' ? 'error' : !at ? 'syncing' : age > b * H ? 'expired' : age > a * H ? 'stale' : 'fresh', at };
    }
  } catch (e) { }
  return { st: 'fresh' };
}
const isSure = f => f && f.st === 'fresh';
const ageTx = at => { if (!at) return ''; const m = Math.max(0, Math.round((Date.now() - at) / 60e3)); return m < 60 ? `${m}分前` : m < 48 * 60 ? `${Math.round(m / 60)}時間前` : `${Math.round(m / 1440)}日前`; };
/* 同期の詳細（バッジを押すと開く）。全体の同期と、情報源ごとの最終取得を分けて出す 20261222c */
function syncSheet() {
  const fs = fresh('sync'), xs = srcList(), st = s => ({ ok: '最新', old: '古い', fail: '取得失敗', busy: '確認中', '': '未取得' })[s] || s;
  const rows = [[`ホームのデータ（同期）`, FRESH_TX[fs.st], fs.at ? `最後に成功 ${upAt(fs.at)}（${ageTx(fs.at)}）` : '', fs.st === 'local' ? '' : '<button class="btn sm" data-act="syncGo">今すぐ同期</button>']];
  xs.forEach(x => rows.push([x.n, st(x.st), x.at ? `最終取得 ${upAt(x.at)}（${ageTx(x.at)}）` : '', x.n === '予定' ? '<button class="btn sm" data-act="dlRef">再取得</button>' : x.n === '電車' ? '<button class="btn sm" data-act="tiRef">再取得</button>' : x.n === '天気' ? '<button class="btn sm" data-act="wxRetry">再取得</button>' : '']));
  try { const f = fresh('ti'); if (pass && TI && TI.data && TI.data.at) rows.push(['運行情報（ショートカット）', FRESH_TX[f.st], `届いたのは ${upAt(TI.data.at)}（${ageTx(TI.data.at)}）`, '']); } catch (e) { }
  const busyTx = syncing && S.syncT0 ? `<p class="muted">いま同期中です（${hhmm(S.syncT0)} 開始・${Math.round((Date.now() - S.syncT0) / 1000)}秒）</p>` : '';
  openSheet(`<h3 style="margin:0 0 6px">同期と取得の状態</h3><p class="muted" style="margin:0 0 10px">いまの状態です。下の「エラーの記録」は過去の記録なので、すでに直っているものもあります。</p>${busyTx}
    <div class="sysl">${rows.map(([n, s, t, b]) => `<div class="sysr"><b>${esc(n)}</b><span class="syst s-${esc(s)}">${esc(s)}</span><small class="muted">${esc(t)}</small>${b}</div>`).join('')}</div>
    <div id="errBox" style="margin-top:14px">${errInner()}</div><div class="row" style="margin-top:12px"><button class="btn" data-close>閉じる</button></div>`);
}
const srcBad = () => srcList().filter(x => x.st === 'fail' || x.st === 'old').sort((a, b) => (a.st === 'fail' ? 0 : 1) - (b.st === 'fail' ? 0 : 1) || a.at - b.at);
function srcBadTx() { try { const B = srcBad(); if (!B.length) return ''; const w = B[0]; return `一部未更新（${w.n} ${w.at ? upAt(w.at) : '取得失敗'}${B.length > 1 ? ` ほか${B.length - 1}` : ''}）`; } catch (e) { return ''; } }
const syncCls = () => syncState === 'ok' && !pendingCount() && srcBadTx() ? 'part' : syncState;
function badgeRe() { const t = syncShort(), c = syncCls(); $$('.sync').forEach(e => { e.className = 'sync ' + c; const l = syncLabel(); e.title = l && !t.startsWith(l.replace(/…$/, '')) ? l : ''; }); $$('.sbt').forEach(e => { e.textContent = t; }); }
setInterval(() => { if (!document.hidden) badgeRe(); }, 60e3);   // 時間がたって「古いデータ」になったら右上も変える
function srcRetry() { const B = srcBad().map(x => x.n); if (B.includes('天気')) loadWx(true); if (B.includes('電車')) loadTi(true); if (B.includes('予定')) { dlAuth = false; loadDl(true); } if (B.includes('ニュース')) loadNews('top', true); if (B.includes('ITニュース')) loadNews('it', true); if (B.includes('AI掲示板')) loadBbs(true); if (B.includes('家計簿')) kkLoadMonth(ym(today()), true); return B; }

/* ===== ふりかえりを見返す（スケジュールアプリで書いた日記。ホームの Apps Script の action 'diary' で読む） ===== */
const DIARY_START = '2026-12-15';   // 書き始めた日
const monthAgo = t => { const d = pd(t), m = new Date(d.getFullYear(), d.getMonth() - 1, 1), last = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate(); m.setDate(Math.min(d.getDate(), last)); return ymd(m); };
let DIA = null; try { DIA = JSON.parse(localStorage.getItem('hm_dia') || 'null'); } catch (e) { }
let diaBusy = false, diaErr = '';
async function loadDia(force) {
  const t = today();
  if (!pass || diaBusy || (!force && DIA && DIA.day === t && Date.now() - DIA.at < 60 * 60e3)) return;
  const w = addD(t, -7), m = monthAgo(t);
  if (w < DIARY_START) { DIA = { day: t, at: Date.now(), days: {} }; return; }
  diaBusy = true;
  try { const r = await api('diary', { from: m < DIARY_START ? DIARY_START : m, to: w }); DIA = { day: t, at: Date.now(), days: r.days || {} }; diaErr = ''; localStorage.setItem('hm_dia', JSON.stringify(DIA)); }
  catch (e) { diaErr = /unknown action/.test(e.message) ? 'ホームの Apps Script の更新待ちです' : e.message; }
  finally { diaBusy = false; const b = $('#diaBox'); if (b) b.innerHTML = diaInner(); }
}
function diaOne(label, d) {
  const x = DIA && DIA.day === today() ? (DIA.days || {})[d] : null, c = x && x.claude, mi = x && x.mine;
  const list = v => (Array.isArray(v) ? v : String(v || '').split('\n')).map(s => String(s).trim()).filter(Boolean);
  let body;
  if (d < DIARY_START) body = `<div class="muted">${md(label === '1週間前' ? addD(DIARY_START, 7) : (() => { const x = pd(DIARY_START); return ymd(new Date(x.getFullYear(), x.getMonth() + 1, x.getDate())); })())}から出ます（${md(DIARY_START)}に書き始めたため）</div>`;
  else if (!pass) body = '<div class="muted">ログインすると表示します</div>';   // 20261222c この端末だけのときは読み込まない
  else if (!DIA || DIA.day !== today()) body = `<div class="muted">${esc(diaErr || '読み込み中…')}</div>`;
  else if (!c && !mi) body = '<div class="muted">この日のふりかえりはありません</div>';
  else body = `${c && c.summary ? `<div class="dsm">${esc(c.summary)}</div>` : ''}${c && list(c.did).length ? `<div class="muted">やったこと：${esc(list(c.did).slice(0, 3).join('／'))}</div>` : ''}${mi && mi.th ? `<button class="dph" data-act="diaPhoto" data-v="${d}" aria-label="写真を大きく見る"><img src="${esc(mi.th)}" alt=""></button>` : ''}${mi && mi.text ? `<div class="dmi">${esc(String(mi.text).slice(0, 160))}</div>` : ''}`;
  return `<div class="dia1"><div class="dl"><b>${label}</b><span class="num">${md(d)}</span></div>${body}${typeof kyDiaLine === 'function' ? kyDiaLine(d) : ''}</div>`;
}
const diaInner = () => { const t = today(); return `<div class="dlh"><b>${IC.book}ふりかえりを見返す</b><span></span><a class="lnk" href="${SCHEDULE_URL}" target="_blank" rel="noopener">日記を書く ›</a></div>
  <div class="dia2">${diaOne('1週間前', addD(t, -7))}${diaOne('1か月前', monthAgo(t))}</div>`; };

/* ===== 家計簿（買い物ランキングで「買った」にした物＋手入力の支出。データは shop の中に t:'exp' で保存） ===== */
const KAKEIBO_URL = 'https://takuto-ux.github.io/kakeibo/';
const SPEAKER_URL = 'https://takuto-ux.github.io/speaker-memo/';
const EXP_CATS = ['食費', '日用品', '交通費', '趣味', '服・美容', '交際費', '本・学習', 'ガジェット', 'その他'];
/* 支出の分類は追加・名前の変更・並べ替えができる（買い物のデータに 'cfg:expcats' として保存）。「その他」は必ず残す */
const expCats = () => { const r = get('shop', 'cfg:expcats'), xs = r && Array.isArray(r.cats) && r.cats.length ? r.cats.filter(Boolean) : EXP_CATS.slice(0, -1); return [...new Set([...xs.filter(c => c !== 'その他'), 'その他'])]; };
const PIE_COL = ['#0b7a52', '#e8a33a', '#2b6cd4', '#e05a7a', '#8a5cd6', '#1aa7b8', '#c5a000', '#e86a1a', '#6b8e23', '#b0558f', '#4f6d7a', '#9aa5a0'];
function pieSvg(rows, total, hid) {
  if (!total) return '';
  let a = -Math.PI / 2; const R = 54, r = 32, cx = 64, cy = 64;
  const pt = (ang, rad) => `${(cx + rad * Math.cos(ang)).toFixed(2)} ${(cy + rad * Math.sin(ang)).toFixed(2)}`;
  const segs = rows.map(([, v], i) => {
    const f = v / total, b = a + f * Math.PI * 2, big = f > .5 ? 1 : 0, col = PIE_COL[i % PIE_COL.length];
    const d = f >= .9999 ? `M ${pt(-Math.PI / 2, R)} A ${R} ${R} 0 1 1 ${pt(Math.PI * 1.5 - .0001, R)} L ${pt(Math.PI * 1.5 - .0001, r)} A ${r} ${r} 0 1 0 ${pt(-Math.PI / 2, r)} Z`
      : `M ${pt(a, R)} A ${R} ${R} 0 ${big} 1 ${pt(b, R)} L ${pt(b, r)} A ${r} ${r} 0 ${big} 0 ${pt(a, r)} Z`;
    a = b; return `<path d="${d}" fill="${col}" stroke="var(--card)" stroke-width="1.5"/>`;
  }).join('');
  return `<svg viewBox="0 0 128 128" class="pie" role="img" aria-label="カテゴリ別の割合">${hid != null ? '<defs><filter id="kkb" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="3"/></filter></defs>' : ''}${segs}<text x="64" y="61" text-anchor="middle" class="pt1">合計</text><text x="64" y="76" text-anchor="middle" class="pt2${hid != null ? ' kkp' : ''}"${hid ? ' filter="url(#kkb)"' : ''}>${yen(total)}</text></svg>`;
}
function pieCard(byCat, total) {
  if (!byCat.length) return '';
  return `<div class="sec"><h3>カテゴリ別</h3><button class="lnk" data-act="catEdit">カテゴリを編集</button></div>
  <div class="card piec">${pieSvg(byCat, total)}<div class="pil">${byCat.map(([c, v], i) => `<div><i style="background:${PIE_COL[i % PIE_COL.length]}"></i><span>${esc(c)}</span><b class="num">${yen(v)}</b><small class="num">${Math.round(v / total * 100)}%</small></div>`).join('')}</div></div>`;
}
function catSheet() {
  const cs = expCats(), used = c => exps().filter(e => e.cat === c).length;
  openSheet(`<h2>支出のカテゴリ<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="card" style="margin:0">${cs.map((c, i) => `<div class="catr"><input data-cat-old="${esc(c)}" value="${esc(c)}" ${c === 'その他' ? 'disabled' : ''} aria-label="カテゴリ名"><span class="muted num">${used(c)}件</span>
    ${c === 'その他' ? '' : `<button class="icb" data-act="catMove" data-i="${i}" data-v="-1" aria-label="上へ"${i ? '' : ' disabled style="opacity:.3"'}>↑</button><button class="icb" data-act="catDel" data-v="${esc(c)}" aria-label="削除">${IC.trash}</button>`}</div>`).join('')}</div>
  <div class="row" style="margin-top:10px"><input id="catNew" placeholder="新しいカテゴリ（例 買い物）" style="flex:1;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--card2);font-size:16px"><button class="btn pri" data-act="catAdd">${IC.plus}追加</button></div>
  <p class="muted" style="margin-top:10px;font-size:12px;line-height:1.6">名前を変えると、そのカテゴリの今までの支出もいっしょに変わります。削除したカテゴリの支出は「その他」になります。</p>`);
}
function setCats(cats) { put('shop', { id: 'cfg:expcats', cats: [...new Set(cats.map(c => String(c).trim().slice(0, 20)).filter(c => c && c !== 'その他'))] }); }
function renameCat(a, b) {
  b = String(b || '').trim().slice(0, 20);
  if (!b || a === b || a === 'その他') return;
  const cs = expCats(); if (cs.includes(b)) { toast('同じ名前のカテゴリがあります'); return; }
  setCats(cs.map(c => c === a ? b : c));
  exps().filter(e => e.cat === a).forEach(e => put('shop', { ...e, cat: b }));
}
const yen = n => n == null || isNaN(n) ? '—' : '¥' + Math.round(n).toLocaleString();
/* 家計簿の金額を隠す（目のアイコン）。隠したかどうかはこの端末にだけ覚える hm_kk_hide（同期には載せない） */
const kkHid = () => localStorage.getItem('hm_kk_hide') === '1' || pubOn();   // 人前モード中は家計簿の金額もまとめて隠す 20261222c
const EYE_OPEN = '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const EYE_SHUT = '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.6 6.6C3.7 8.4 2 12 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
const ky = n => `<span class="kkamt">${yen(n)}</span>`;
const kkEye = c => { const h = kkHid(); return `<button class="kkeye${c ? ' ' + c : ''}" data-act="kkHide" aria-pressed="${h}" aria-label="${h ? '金額を表示' : '金額を隠す'}">${h ? EYE_SHUT : EYE_OPEN}</button>`; };
/* 人前モード：予定名・締切・健康や支出の数値などを、ワンタップでぼかす（この端末だけ） 20261222c */
const pubOn = () => localStorage.getItem('hm_pub') === '1';
const pubBtn = () => `<button class="icb pubb${pubOn() ? ' on' : ''}" data-act="pubTog" aria-pressed="${pubOn()}" aria-label="${pubOn() ? '人前モードを解除する' : '人前モード（予定名や数値を伏せる）'}">${pubOn() ? IC.eyeoff + '<span class="pubt">人前モード</span>' : IC.eye}</button>`;
function pubApply() { document.documentElement.classList.toggle('pubm', pubOn()); }
pubApply();
function kkHideSync() { const h = kkHid(); kkHideApply(); document.querySelectorAll('.kkp').forEach(t => h ? t.setAttribute('filter', 'url(#kkb)') : t.removeAttribute('filter')); document.querySelectorAll('.kkeye').forEach(b => { b.innerHTML = h ? EYE_SHUT : EYE_OPEN; b.setAttribute('aria-pressed', h); b.setAttribute('aria-label', h ? '金額を表示' : '金額を隠す'); }); }
function kkHideApply() { document.body.classList.toggle('hideAmt', kkHid()); }
const parseYen = v => { const s = String(v ?? '').replace(/[，,\s]/g, ''); let m = s.match(/([\d.]+)万/); if (m) return Math.round(parseFloat(m[1]) * 10000); m = s.match(/([\d.]+)千/); if (m) return Math.round(parseFloat(m[1]) * 1000); m = s.match(/\d+/); return m ? +m[0] : null; };
const exps = () => recs('shop').filter(r => r.t === 'exp');
const ym = d => d.slice(0, 7);
/* 「買った」にした物を支出に入れる（もう入っている／消した物は入れ直さない）。「戻す」で消す */
function buyExpId(id) { return 'exp:buy:' + id; }
function syncBuyExp() {
  if (pass && !syncedOnce) return 0;   // 同期の前は作らない（別の端末で直した金額を古い値で上書きしないため）
  let n = 0;
  shopItems().filter(i => i.bought).forEach(i => {
    const id = buyExpId(i.id); if (DB.shop[id]) return;
    const m = get('shop', 'm:' + i.id) || {};
    put('shop', { id, t: 'exp', d: m.u ? ymd(new Date(m.u)) : today(), name: i.name + (i.brand ? `（${i.brand}）` : ''), amt: parseYen(i.price), cat: expCats().includes(i.cat) ? i.cat : 'その他', from: 'shop', ref: i.id, est: /約|〜|~/.test(i.price || '') ? 1 : 0 });
    n++;
  });
  return n;
}
/* ===== 家計簿アプリへ送る（「買った」にした物だけ。家計簿アプリと同じ Apps Script に、同じやり方で保存する）
   ・パスワードは家計簿アプリと同じ kk_pass（この端末だけ。ホームの同期には載せない）
   ・送った記録の対応は shop の 'kk:<支出id>'（t:'kkmap'）に持つ。kid＝家計簿側の id、s＝最後に送った値
   ・直すときは家計簿側の今の記録を読み、家計簿で手を入れていない項目だけ直す（支払い方法などは家計簿のまま）
   ・家計簿アプリで消した記録は作り直さない。「戻す」で家計簿側も消す */
const KK_API = 'https://script.google.com/macros/s/AKfycbxun63HIuJEJAHTD-oKqFPUeA3V8JOKW_i60QUrsazt00p09N9lTzRxSiqHvYXJLqgDGA/exec';
const KK_CATS = ['食費','外食','日用品','交通費','宿泊費','懇親会','交際費','娯楽','趣味','衣服・美容','医療','通信費','光熱費','家賃','サブスク','教育・書籍','旅行','プレゼント','その他'];
const KK_CATMAP = { '服・美容': '衣服・美容', '本・学習': '教育・書籍', 'ガジェット': '趣味', 'ファッション': '衣服・美容', '服': '衣服・美容', '美容': '衣服・美容', '本': '教育・書籍' };
const kkPass = () => localStorage.getItem('kk_pass') || '';
const kkCfg = () => get('shop', 'kk:cfg');
const kkOn = () => !!(kkPass() && kkCfg() && kkCfg().on);
const kkCat = c => KK_CATS.includes(c) ? c : KK_CATMAP[c] || 'その他';
const kkTag = id => { let h = 0; for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return '#h' + h.toString(36); };
const kkMemo = e => 'ホームの「買った」から' + (e.est ? '・金額は目安' : '') + ' ' + kkTag(e.id);
const kkWant = e => ({ date: e.d, amount: +e.amt, category: kkCat(e.cat), store: String(e.name || '').slice(0, 200), memo: kkMemo(e) });
const kkSendable = e => e && !e.del && e.from === 'shop' && /^\d{4}-\d{2}-\d{2}$/.test(e.d || '') && +e.amt > 0 && (kkCfg()?.all || e.d >= (kkCfg()?.since || '9999') || !!get('shop', 'kk:' + e.id)?.kid);
let kkState = { busy: false, err: '', at: 0 }, kkT;
async function kkApi(action, data = {}, pw) {
  let res;
  try {
    res = await fetch(KK_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, pass: pw || kkPass(), ...data }) });
  } catch (e) { throw new Error('通信できませんでした'); }
  let j; try { j = await res.json(); } catch (e) { throw new Error('家計簿アプリの返事を読めませんでした（' + res.status + '）'); }
  if (!j.ok) { const er = new Error(j.error || '失敗しました'); if (String(j.error).includes('パスワード')) er.code = 'auth'; throw er; }
  return j;
}
function kkSoon(ms = 1500) { if (!kkOn()) return; clearTimeout(kkT); kkT = setTimeout(kkSync, ms); }
async function kkSync() {
  if (!kkOn() || kkState.busy || !navigator.onLine) return;
  if (pass && !syncedOnce) { kkSoon(4000); return; }   // ホームの同期が済むまで待つ（別の端末で送った分と重ならないように）
  kkState.busy = true; let n = 0;
  const months = {};   // 月ごとの家計簿の記録（読むのは1回だけ）
  const list = async m => months[m] || (months[m] = (await kkApi('list', { month: m })).records || []);
  try {
    const xs = exps().filter(kkSendable);
    for (const e of xs) {
      const mid = 'kk:' + e.id, mp = get('shop', mid), w = kkWant(e);
      if (mp && (mp.gone || mp.dup)) continue;
      if (mp && mp.kid) {
        const s = mp.s || {};
        if (['date', 'amount', 'category', 'store', 'memo'].every(k => s[k] === w[k])) continue;
        const cur = (await list(s.date.slice(0, 7))).find(r => r.id === mp.kid);
        if (!cur) { put('shop', { ...mp, gone: 1 }); continue; }   // 家計簿アプリで消した → 作り直さない
        const rec = JSON.parse(JSON.stringify(cur));
        const same = (a, b) => String(a ?? '') === String(b ?? '');
        if (same(rec.date, s.date)) rec.date = w.date;
        if (+rec.amount === +s.amount && !rec.split) { rec.amount = w.amount; if (+rec.myShare === +s.amount) rec.myShare = w.amount; }
        if (same(rec.category, s.category)) rec.category = w.category;
        if (same(rec.store, s.store)) rec.store = w.store;
        if (same(rec.memo, s.memo)) rec.memo = w.memo;
        await kkApi('save', { record: rec });
        delete months[String(rec.date).slice(0, 7)];
        put('shop', { ...mp, s: w }); n++;
        continue;
      }
      // まだ送っていない：同じ印の記録がもうあれば（別の端末が送った）それを使う
      const tag = kkTag(e.id), mon = w.date.slice(0, 7);
      let hit = (await list(mon)).find(r => String(r.memo || '').includes(tag));
      if (!hit && kkCfg()?.all && e.d < (kkCfg()?.since || '')) {
        // 連携より前の分：同じ日・同じ金額の支出が家計簿にあれば、手で付けた物とみて送らない
        if ((await list(mon)).some(r => r.type === 'expense' && r.date === w.date && +r.amount === w.amount)) { put('shop', { id: mid, t: 'kkmap', dup: 1 }); continue; }
      }
      if (!hit) {
        const j = await kkApi('save', { record: { date: w.date, type: 'expense', amount: w.amount, myShare: w.amount, method: 'その他', wallet: '', category: w.category, store: w.store, memo: w.memo, items: null, split: null } });
        delete months[mon];
        const jid = j.id || (j.record && j.record.id);
        hit = jid ? { id: jid } : (await list(mon)).find(r => String(r.memo || '').includes(tag));
        n++;
      }
      if (hit && hit.id) put('shop', { id: mid, t: 'kkmap', kid: hit.id, s: w });
    }
    // 「戻す」や削除で無くなった支出 → 家計簿側も消す
    for (const mp of recs('shop').filter(r => r.t === 'kkmap' && r.kid && !r.gone)) {
      const e = get('shop', mp.id.slice(3));
      if (e && e.from === 'shop' && +e.amt > 0) continue;
      const cur = mp.s ? (await list(mp.s.date.slice(0, 7))).find(r => r.id === mp.kid) : null;
      if (cur) { await kkApi('delete', { id: mp.kid }); delete months[mp.s.date.slice(0, 7)]; n++; }
      del('shop', mp.id);
    }
    recs('shop').filter(r => r.t === 'kkmap' && (r.gone || r.dup) && !exps().some(e => 'kk:' + e.id === r.id)).forEach(r => del('shop', r.id));
    kkState.err = ''; kkState.at = Date.now();
  } catch (er) {
    kkState.err = er.code === 'auth' ? '家計簿アプリのパスワードが変わったようです。入れ直してください' : er.message;
    if (er.code === 'auth') localStorage.removeItem('kk_pass');
  } finally { kkState.busy = false; }
  if (n) { Object.values(KKR.m).forEach(c => { c.at = 0; }); Object.values(KKR.s).forEach(c => { c.at = 0; }); }
  if (n && ['kakei', 'home'].includes(route())) bgRender();
  return n;
}
/* ===== 家計簿アプリのデータを読む（読むだけ。この端末にだけ控えを置く hm_kk_c。ホームの同期には載せない） ===== */
const KKR = (() => { try { return JSON.parse(localStorage.getItem('hm_kk_c') || '{}'); } catch (e) { return {}; } })();
KKR.m = KKR.m || {}; KKR.s = KKR.s || {};
const KKL = { m: {}, s: {}, err: '' };   // 読み込み中の印
const kkSave = () => { try { localStorage.setItem('hm_kk_c', JSON.stringify(KKR)); } catch (e) {} };
const kkCharge = r => r && r.type === 'expense' && r.method === 'カード' && r.memo === 'ICチャージ' && !Number(r.myShare);
function kkLoadMonth(m, force) {
  if (!kkPass() || KKL.m[m]) return;
  const c = KKR.m[m]; if (!force && c && Date.now() - c.at < 60e3) return;
  KKL.m[m] = 1;
  kkApi('list', { month: m }).then(j => { KKR.m[m] = { at: Date.now(), recs: j.records || [] }; KKL.err = ''; kkSave(); })
    .catch(e => { KKL.err = e.code === 'auth' ? '家計簿アプリのパスワードが変わったようです。入れ直してください' : '家計簿アプリから読めませんでした（' + e.message + '）'; if (e.code === 'auth') localStorage.removeItem('kk_pass'); })
    .finally(() => { delete KKL.m[m]; if (['kakei', 'home', 'review', 'room'].includes(route())) bgRender(); });
}
function kkLoadSum(m) {
  if (!kkPass() || KKL.s[m]) return;
  const c = KKR.s[m]; if (c && Date.now() - c.at < 300e3) return;
  KKL.s[m] = 1;
  kkApi('summary', { month: m, n: 6 }).then(j => { KKR.s[m] = { at: Date.now(), months: j.months || [] }; kkSave(); }).catch(() => {})
    .finally(() => { delete KKL.s[m]; if (route() === 'kakei') softRender(); });
}
/* その月の支出（家計簿アプリと同じ数え方：自分の負担 myShare。クレカでのICチャージは支出に入れない） */
function kkMonth(m) {
  kkLoadMonth(m);
  const c = KKR.m[m]; if (!c) return null;
  const all = c.recs.filter(r => r && r.date && String(r.date).startsWith(m));
  const ex = all.filter(r => r.type === 'expense' && !kkCharge(r));
  const sum = ex.reduce((a, r) => a + (Number(r.myShare) || 0), 0), inc = all.filter(r => r.type === 'income').reduce((a, r) => a + (Number(r.amount) || 0), 0);
  const by = {}; ex.forEach(r => { const k = r.category || 'その他'; by[k] = (by[k] || 0) + (Number(r.myShare) || 0); });
  return { ex, sum, inc, n: ex.length, byCat: Object.entries(by).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), at: c.at };
}
function kkCount() { const ms = recs('shop').filter(r => r.t === 'kkmap'); return { sent: ms.filter(r => r.kid && !r.gone).length, wait: exps().filter(e => kkSendable(e) && !get('shop', 'kk:' + e.id)).length }; }
function kkCard() {
  const c = kkCfg(), on = kkOn();
  if (!on && kkPass()) return `<div class="card kkc"><b>「買った」を家計簿アプリに送る：オフ</b><p class="muted">オンにすると、買い物ランキングで「買った」にした物を家計簿アプリにも支出として入れます。</p><button class="btn pri" data-act="kkResume">送るのを再開する</button></div>`;
  if (!on) {
    const why = kkState.err ? `<span style="color:var(--bad,#c33)">${esc(kkState.err)}</span><br>` : c && c.on && !kkPass() ? 'この端末ではまだ家計簿アプリにつながっていません。' : '';
    return `<div class="card kkc"><b>家計簿アプリに送る</b><p class="muted">${why}買い物ランキングで「買った」にした物を、家計簿アプリにも支出として入れます。家計簿アプリのパスワードで一度つなぐと使えます。</p><button class="btn pri" data-act="kkLink">家計簿アプリとつなぐ</button></div>`;
  }
  const k = kkCount(), old = exps().filter(e => e.from === 'shop' && +e.amt > 0 && e.d < (c.since || '') && !c.all).length;
  return `<div class="card kkc"><b>「買った」を家計簿アプリに送る：オン</b><p class="muted">送った ${k.sent}件${k.wait ? `・送信待ち ${k.wait}件` : ''}${kkState.err ? `<br><span style="color:var(--bad,#c33)">${esc(kkState.err)}</span>` : ''}</p>
  <div class="row" style="gap:8px">${kkState.err ? '<button class="btn" data-act="kkNow">もう一度送る</button>' : ''}${old ? `<button class="btn" data-act="kkAll">つなぐ前の${old}件も送る</button>` : ''}<button class="btn" data-act="kkOff">送るのをやめる</button></div></div>`;
}
function kkSheet() {
  openSheet(`<h2>家計簿アプリとつなぐ<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <form id="kkForm" class="box" autocomplete="off">
    <label for="kkPw">家計簿アプリのパスワード</label><input id="kkPw" name="pw" type="password" autocomplete="current-password" required>
    <p class="muted" style="margin-top:8px;line-height:1.6">パスワードはこの端末にだけ置きます。つないだ日から「買った」にした物を、支払い方法「その他」で家計簿アプリに入れます。支払い方法は家計簿アプリで直せます。</p>
    <p class="muted" id="kkErr" style="color:var(--bad,#c33)"></p>
    <div class="row" style="margin-top:12px"><button class="btn pri" type="submit">つなぐ</button></div>
  </form>`);
  setTimeout(() => $('#kkPw') && $('#kkPw').focus(), 50);
}
async function kkLinkSubmit(f) {
  const pw = f.elements.pw.value.trim(); if (!pw) return;
  $('#kkErr').textContent = '確認中…';
  try { await kkApi('ping', {}, pw); } catch (e) { $('#kkErr').textContent = e.code === 'auth' ? 'パスワードが違うようです' : e.message; return; }
  localStorage.setItem('kk_pass', pw);
  const c = kkCfg(); put('shop', { ...(c || {}), id: 'kk:cfg', t: 'kkcfg', on: 1, since: c && c.since ? c.since : today() });
  kkState.err = ''; KKL.err = ''; closeSheet(); render(); toast('家計簿アプリとつなぎました'); kkSoon(300);
}
function monthTotal(m) { const xs = exps().filter(e => ym(e.d || '') === m); return { sum: xs.reduce((a, e) => a + (+e.amt || 0), 0), n: xs.length, noAmt: xs.filter(e => e.amt == null).length }; }
function expSheet(id) {
  const e = id ? get('shop', id) : null;
  openSheet(`<h2>${e ? '支出を直す' : '支出を追加'}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <form id="expForm" data-id="${esc(id || '')}" class="box" autocomplete="off">
    <label for="expD">日付</label><input id="expD" name="d" type="date" value="${esc(e ? e.d : today())}">
    <label for="expN">内容</label><input id="expN" name="name" required value="${esc(e ? e.name : '')}" placeholder="例：昼ごはん">
    <label for="expA">金額（円）</label><input id="expA" name="amt" inputmode="numeric" value="${e && e.amt != null ? e.amt : ''}" placeholder="例：850">
    <label for="expC">分類</label><select id="expC" name="cat">${[...expCats(), ...(e && e.cat && !expCats().includes(e.cat) ? [e.cat] : [])].map(c => `<option ${c === (e ? e.cat : expCats()[0]) ? 'selected' : ''}>${c}</option>`).join('')}</select>
    <label for="expM">メモ</label><input id="expM" name="memo" value="${esc(e ? e.memo || '' : '')}">
    ${e && e.from === 'shop' ? `<p class="muted" style="margin-top:8px">買い物ランキングで「買った」にした物から入りました${e.est ? '（金額はランキングの目安なので、実際の金額に直せます）' : ''}。</p>` : ''}
    <div class="row" style="margin-top:12px"><button class="btn pri" type="submit">保存</button>${e ? `<button class="btn" type="button" data-act="expDel" data-id="${esc(id)}">削除</button>` : ''}</div>
  </form>`);
}
VIEWS.kakei = () => {
  syncBuyExp(); kkSoon();
  const cur = ym(today()), m = S.km || cur;
  const prev = ymd(new Date(pd(m + '-01').getFullYear(), pd(m + '-01').getMonth() - 1, 1)).slice(0, 7);
  const next = ymd(new Date(pd(m + '-01').getFullYear(), pd(m + '-01').getMonth() + 1, 1)).slice(0, 7);
  const [y, mo] = m.split('-').map(Number);
  const nav = `<div class="card hnav"><button class="icb" data-act="km" data-v="${prev}" aria-label="前の月">‹</button><div class="hd8"><b>${y}年${mo}月</b><span class="muted">${m === cur ? '今月' : ''}</span></div><button class="icb" data-act="km" data-v="${next}" aria-label="次の月"${m >= cur ? ' disabled style="opacity:.3"' : ''}>›</button></div>`;
  const open = `<div class="row" style="margin:12px 16px 0;gap:8px"><a class="btn" href="${KAKEIBO_URL}" target="_blank" rel="noopener">${IC.ext}家計簿アプリを開く</a>${kkPass() ? '<button class="btn" data-act="kkReload">読み直す</button>' : ''}</div>`;
  if (!kkPass()) return hd('家計簿') + `<div class="page">${nav}${shiftKk()}
  <div class="card kkc"><b>家計簿アプリのデータを表示します</b><p class="muted">${KKL.err ? `<span style="color:var(--bad,#c33)">${esc(KKL.err)}</span><br>` : ''}この画面には、家計簿アプリに付けた支出をそのまま出します。家計簿アプリのパスワードで一度つなぐと読めるようになります（パスワードはこの端末にだけ置きます）。</p><button class="btn pri" data-act="kkLink">家計簿アプリとつなぐ</button></div>${open}</div>`;
  const K = kkMonth(m); kkLoadSum(m);
  const sm = ((KKR.s[m] || {}).months || []).filter(x => x.month <= m).slice().reverse();
  const nb = exps().filter(e => e.from === 'shop' && !(+e.amt > 0) && ym(e.d || '') === m);
  const bought = r => /ホームの「買った」から/.test(r.memo || '');
  const rows = K ? K.ex.slice().sort((a, b) => String(b.date).localeCompare(String(a.date))) : [];
  return hd('家計簿') + `<div class="page">${nav}${shiftKk()}
  <div class="hero2"><div class="l">TOTAL · ${y}/${mo}</div><h2 class="num">${K ? ky(K.sum) : '…'}</h2>${kkEye()}<div class="row">${K ? `<span class="tag">${K.n}件</span>${K.inc ? `<span class="tag">収入 ${ky(K.inc)}</span>` : ''}${K.byCat.slice(0, 3).map(([c, v]) => `<span class="tag">${esc(c)} ${ky(v)}</span>`).join('')}` : '<span class="tag">家計簿アプリから読み込み中</span>'}</div></div>
  ${KKL.err ? `<p class="muted" style="margin:10px 16px 0;color:var(--bad,#c33)">${esc(KKL.err)}</p>` : ''}
  ${open}
  ${K && K.byCat.length ? `<div class="sec"><h3>カテゴリ別</h3></div><div class="card piec">${pieSvg(K.byCat, K.sum, kkHid())}<div class="pil">${K.byCat.map(([c, v], i) => `<div><i style="background:${PIE_COL[i % PIE_COL.length]}"></i><span>${esc(c)}</span><b class="num">${ky(v)}</b><small class="num">${Math.round(v / K.sum * 100)}%</small></div>`).join('')}</div></div>` : ''}
  <div class="sec"><h3>この月の支出</h3><span class="muted">タップで家計簿アプリを開く</span></div>
  <div class="card">${!K ? '<div class="empty">家計簿アプリから読み込み中…</div>' : rows.length ? rows.map(r => `<a class="hrow" href="${KAKEIBO_URL}" target="_blank" rel="noopener"><b class="num">${md(String(r.date).slice(0, 10))}</b><span>${esc(r.store || r.category || '支出')}${bought(r) ? ' <span class="tag">買った</span>' : ''} <span class="muted">${esc([r.category, r.method].filter(Boolean).join(' · '))}</span></span><i class="num" style="font-style:normal;font-weight:700">${ky(Number(r.myShare) || 0)}</i></a>`).join('') : '<div class="empty">この月の支出は家計簿アプリにまだありません</div>'}</div>
  ${nb.length ? `<div class="sec"><h3>金額が入っていない「買った」</h3><span class="muted">金額を入れると家計簿アプリに入ります</span></div><div class="card">${nb.map(e => `<button class="hrow" data-act="expEdit" data-id="${esc(e.id)}"><b class="num">${md(e.d)}</b><span>${esc(e.name)}</span><i class="num" style="font-style:normal">金額を入れる</i></button>`).join('')}</div>` : ''}
  ${sm.length > 1 ? `<div class="sec"><h3>月ごとの支出</h3></div><div class="card">${sm.map(x => `<button class="hrow${x.month === m ? ' on' : ''}" data-act="km" data-v="${x.month}"><b class="num">${x.month.replace('-', '/')}</b><span class="muted">${x.inc ? '収入 ' + ky(x.inc) : ''}</span><i class="num" style="font-style:normal;font-weight:700">${ky(x.exp || 0)}</i></button>`).join('')}</div>` : ''}
  ${kkCard()}
  <p class="muted" style="margin:12px 16px 0;line-height:1.7">この画面は家計簿アプリのデータを読んで出しています（ここでは直せません。直すときは家計簿アプリで）。買い物ランキングで「買った」にした物は家計簿アプリに支出として入り（支払い方法は「その他」）、「戻す」で家計簿アプリからも消えます。</p></div>`;
};

/* ===== 献立の栄養（1人分の推定値。食品成分表の一般的な値から、材料と分量でざっくり出したもの） ===== */
/* [kcal, たんぱく質g, 主食入り(1)] */
const NUT = {
  oyako: [810, 42, 1], shoga: [490, 28], miso: [75, 6], sake: [200, 19], ohitashi: [25, 3], hamburg: [840, 44], yasai: [380, 21], tamago: [95, 7], mabo: [450, 26], curry: [450, 22], udon: [450, 16, 1], pasta: [690, 21, 1],
  chahan: [540, 14, 1], teriyaki: [390, 26], sabamiso: [300, 21], tonjiru: [125, 6], tamagoyaki: [200, 12], hoikoro: [410, 21], nikujaga: [370, 13], yakisoba: [600, 21, 1], kamatama: [310, 12, 1], stew: [400, 17],
  gyudon: [680, 23, 1], saute: [530, 42], mille: [590, 24], buri: [320, 18], chinjao: [410, 21], butadaikon: [540, 16], meatsauce: [765, 31, 1], doria: [880, 31, 1], tebamoto: [365, 28],
  omurice: [770, 23, 1], karaage: [655, 42], muniere: [250, 19], butakimchi: [455, 19], takikomi: [360, 11, 1], sukini: [515, 27], gyoza: [520, 26], napolitan: [720, 22, 1], okonomi: [630, 19, 1],
};
const RICE = [234, 4];   // ごはん150g（主食のない食事に足す）
function mealNut(m) {
  const ks = (m.rs || []).filter(k => NUT[k]); if (!ks.length) return null;
  const v = ks.reduce((a, k) => [a[0] + NUT[k][0], a[1] + NUT[k][1]], [0, 0]), rice = !ks.some(k => NUT[k][2]);
  return { kcal: v[0] + (rice ? RICE[0] : 0), p: v[1] + (rice ? RICE[1] : 0), rice };
}
function weekNut(ws) {
  const plan = planOf(ws), rows = plan.meals.map((m, i) => ({ m, i, n: mealNut(m), done: mealDone(ws, i) })).filter(r => r.n);
  const sum = xs => xs.reduce((a, r) => [a[0] + r.n.kcal, a[1] + r.n.p], [0, 0]);
  return { rows, all: sum(rows), done: sum(rows.filter(r => r.done)), nDone: rows.filter(r => r.done).length, extra: planAdds(ws).length };
}
function nutCard() {
  const ws = weekStart(), w = weekNut(ws), n = w.rows.length, wt = (() => { const r = recs('health').filter(h => hv(h).w != null).sort((a, b) => b.id.localeCompare(a.id))[0]; return r ? hv(r).w : null; })();
  return `<div class="sec"><h3>今週の献立の栄養</h3><span class="tag est">推定</span></div>
  <div class="card"><div class="pad">
    <div class="hk"><div><b class="num">${n ? '約' + (Math.round(w.all[0] / 100) * 100).toLocaleString() : '-'}</b><span>kcal（${n}食）</span></div>
      <div><b class="num">約${Math.round(w.all[1] / 5) * 5}</b><span>たんぱく質 g</span></div>
      <div><b class="num">約${Math.round(w.all[1] / n || 0)}</b><span>g / 1食</span></div></div>
    <div class="muted" style="margin-top:8px;line-height:1.7">作った ${w.nDone}食：約${Math.round(w.done[0] / 10) * 10}kcal・たんぱく質 約${Math.round(w.done[1])}g。${wt ? `体重 ${wt}kg なら、たんぱく質の目安は1日 ${Math.round(wt)}〜${Math.round(wt * 1.6)}g（体重×1.0〜1.6g）。` : ''}</div>
    <details class="nd"><summary>食事ごとの推定値</summary>${w.rows.map(r => `<div class="ndr ${r.done ? 'on' : ''}"><span>${WD[r.m.d]}${r.m.t === '昼' ? '昼' : '夜'}</span><span>${esc(r.m.dish[0])}${r.n.rice ? '＋ごはん150g' : ''}</span><span class="num">${r.n.kcal}kcal · ${r.n.p}g</span></div>`).join('')}</details>
    <p class="muted" style="margin-top:8px;font-size:12px;line-height:1.6">推定値です。献立の1人分の材料と分量から、食品成分表の一般的な値でざっくり出しています（調味料・油の量や部位で±2〜3割ずれます）。主食のない食事にはごはん150gを足しています。献立にない朝ごはん・間食・外食は入っていません${w.extra ? `。ストックから入れた料理（${w.extra}品）は栄養が分からないので入っていません` : ''}。</p>
  </div></div>`;
}
/* ===== 設定シート ===== */
function errInner() {
  const xs = errGet(), tm = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${d.toTimeString().slice(0, 5)}`; };
  const ok = lastSyncAt();   // 20261222c いまの状態（上）と、過去の記録（下）を分ける。記録のあとに同期が成功していれば「その後は成功」と添える
  const now = `<div class="errnow"><b>いまの同期</b><span>${esc(syncShort())}</span></div>`;
  return now + `<div class="row" style="align-items:center"><b style="flex:1">エラーの記録（過去）</b>${xs.length ? `<button class="btn sm" data-act="errClear">消す</button>` : ''}</div>
    ${xs.length ? `<div class="errl">${xs.map(x => { const fixed = ok && ok > x.t; return `<div class="${fixed ? 'errfix' : ''}"><span class="num muted">${tm(x.t)}${x.n > 1 ? ` ×${x.n}` : ''}</span><b>${esc(x.s)}</b><span>${esc(x.m)}</span><small class="muted">${esc(x.p)}${fixed ? `・その後 ${upAt(ok)} に同期は成功` : '・まだ解決していない可能性があります'}</small></div>`; }).join('')}</div>
    <p class="muted" style="margin:8px 0 0;font-size:12px">うまく動かないときは、この内容を教えてもらえると原因を探せます（最新10件・この端末だけに保存）。</p>` : '<div class="muted" style="margin-top:4px">最近のエラーはありません。</div>'}`;
}
function settingsSheet() {
  setTimeout(async () => { const v = await swVer(), b = $('#swSt'); if (b) b.textContent = v ? `端末に保存した版 ${v} から` : 'ネットから（保存の用意ができると、次から速く開きます）'; }, 0);
  const n = pendingCount();
  loadBk(Date.now() - bkAt > 60e3);
  openSheet(`<h2>設定<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="card" style="margin:0"><div class="pad">
    <div style="font-weight:700">保存と同期</div>
    <div class="muted" style="margin:4px 0 12px">${pass ? `ログイン中：スマホとPCで同じデータを使えます。${n ? `（未送信 ${n}件）` : ''}` : 'この端末だけに保存しています。ログインするとスマホとPCで共有できます。'}</div>
    <div class="row">${pass ? `<button class="btn pri" data-act="syncNow">${IC.ref}今すぐ同期</button><button class="btn" data-act="logout">ログアウト</button>` : `<button class="btn pri" data-act="toLogin">ログインする</button>`}</div>
  </div></div>
  <div class="card" style="margin:12px 0 0"><div class="pad"><div style="font-weight:700">バックアップ（週1回・自動）</div>
    <div id="bkBox" style="margin:4px 0 10px;line-height:1.7">${bkInner()}</div>
    ${pass ? `<div class="row"><button class="btn" data-act="bkNow">${IC.ref}今すぐバックアップ</button>${BK && safeUrl(BK.folder) ? `<a class="btn" href="${esc(BK.folder)}" target="_blank" rel="noopener">${IC.ext}ドライブのフォルダ</a>` : ''}</div>` : ''}
    <p class="muted" style="margin-top:8px;font-size:12px;line-height:1.6">ドライブの HomeApp/backup に、全部のデータ（買い物・旅行・英単語・健康・料理・筋トレ・ふりかえりの一言）を1つのファイルで保存します。アプリを使ったときに、前回から7日たっていれば取ります。</p></div></div>
  <div class="card" style="margin:12px 0 0"><div class="pad"><div style="font-weight:700;margin-bottom:8px">表示</div><div class="muted">ホームの見た目</div><div class="blm-set" role="group" aria-label="ホームの見た目">${[['bloom', '光の花'], ['card', '時計のカード（前の見た目）']].map(([k, l]) => `<button data-act="blmLook" data-v="${k}" class="${(lookOn() ? 'bloom' : 'card') === k ? 'on' : ''}">${l}</button>`).join('')}</div>${lookOn() ? `<div class="muted">ロック画面を出すとき</div><div class="blm-set" role="group" aria-label="ロック画面を出すとき">${[['open', '開くたび'], ['day', '朝の最初だけ'], ['off', '出さない']].map(([k, l]) => `<button data-act="blmMode" data-v="${k}" class="${mlMode() === k ? 'on' : ''}">${l}</button>`).join('')}</div>` : ''}${afxSet()}<div class="muted">明るさ</div><div style="height:6px"></div>${themeSeg().replace('tseg', 'tseg" style="background:var(--soft);display:inline-flex')}</div></div>
  <div class="card" style="margin:12px 0 0"><div class="pad" id="gasBox">${gasInner()}</div></div>
  <div class="card" style="margin:12px 0 0"><div class="pad" id="errBox">${errInner()}</div></div>
  <div class="card" style="margin:12px 0 0"><div class="pad"><div style="font-weight:700">アプリの版</div>
    <div class="muted" style="margin:4px 0 12px">この画面の版：<b class="num">${APP_VER}</b><br>開き方：<span id="swSt">確認中…</span><br>新しい機能が出てこないときは、下のボタンで最新の版を読み込み直せます（データは消えません）。</div>
    <button class="btn" data-act="forceUpdate">${IC.ref}最新の版に更新</button></div></div>
  <p class="muted" style="margin-top:14px;line-height:1.7">${pass ? '天気は日曜・月曜が小山市、火曜〜土曜が御茶ノ水の予報（Open-Meteo）。' : '天気は Open-Meteo の予報です（地名はログインすると表示します）。'}ニュースは NHK ONE と ITmedia の RSS を Apps Script 経由で読み込みます。</p>`);
}

/* ===== 買い物 ===== */
const isLab = it => /大人男子ラボ|otona\.?danshi/i.test(it.src || '');
const amzUrl = it => safeUrl(it.amz) && /amazon\.|amzn\./i.test(it.amz) ? it.amz : 'https://www.amazon.co.jp/s?k=' + encodeURIComponent(it.q || [it.brand, it.name].filter(Boolean).join(' '));
/* ===== 買い物ランキングの価格の見張り（'pr:'+商品id に { t:'price', base, h:[{d,p}] }。基準は登録時の価格） ===== */
const priceRec = it => get('shop', 'pr:' + it.id);
const priceBase = it => { const r = priceRec(it); return r && r.base != null ? r.base : parseYen(it.price); };
const priceHist = it => ((priceRec(it) || {}).h || []).slice().sort((a, b) => a.d.localeCompare(b.d) || (a.at || 0) - (b.at || 0));
const priceNow = it => { const h = priceHist(it); return h.length ? h[h.length - 1].p : null; };
const priceDrop = it => { const b = priceBase(it), n = priceNow(it); return b != null && n != null && n < b ? Math.round((b - n) / b * 100) : 0; };
/* セール終了日（自分で確かめた日だけ入れる。'pr:'+商品id の sale に { end, note }）。過ぎたら表示しない */
const saleOf = it => { const r = priceRec(it), x = r && r.sale; return x && /^\d{4}-\d{2}-\d{2}$/.test(x.end || '') && x.end >= today() ? x : null; };
const saleTag = it => { const x = saleOf(it); if (!x) return ''; const n = Math.round((pd(x.end) - pd(today())) / 864e5);
  return `<span class="tag sale${n <= 1 ? ' r' : ''}">セール ${md(x.end)}まで（${n === 0 ? '今日まで' : n === 1 ? 'あと1日' : `あと${n}日`}）</span>`; };
function saveSale(id, end, note) {
  const it = shopItems().find(x => x.id === id); if (!it) return false;
  const r = priceRec(it) || { id: 'pr:' + id, t: 'price', base: parseYen(it.price), h: [] }, o = { ...r };
  if (end) o.sale = { end, note: String(note || '').trim().slice(0, 60), at: Date.now() }; else delete o.sale;
  put('shop', o); return true;
}
const prodUrl = it => safeUrl(it.amz) || safeUrl(it.url) || amzUrl(it);
function priceLine(it) {
  const b = priceBase(it), n = priceNow(it), dr = priceDrop(it);
  if (n == null) return '';
  return `<div class="prl ${dr ? 'down' : n > b ? 'up' : ''}">今 <b class="num">${yen(n)}</b>${b != null ? `（基準 ${yen(b)}${dr ? ` から ${dr}%安い` : n > b ? ` より ${yen(n - b)}高い` : ' と同じ'}）` : ''}<span class="muted"> ${md(priceHist(it).slice(-1)[0].d)}時点</span></div>`;
}
function priceSheet(id) {
  const it = shopItems().find(x => x.id === id); if (!it) return;
  const h = priceHist(it), b = priceBase(it);
  openSheet(`<h2>価格の見張り<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="pad"><b>${esc(it.name)}</b>${it.brand ? `<div class="muted">${esc(it.brand)}</div>` : ''}
    <div class="row" style="margin-top:10px"><a class="btn sm amz" href="${esc(prodUrl(it))}" target="_blank" rel="noopener">${IC.cart}${safeUrl(it.amz) || safeUrl(it.url) ? '商品ページで値段を見る' : 'Amazonで値段を見る'}</a></div>
    <div class="muted" style="margin-top:10px">基準（登録したときの価格）：<b>${b != null ? yen(b) : 'なし'}</b>${it.price ? `（${esc(it.price)}）` : ''}</div>
    <form id="priceForm" data-id="${esc(id)}" class="box" autocomplete="off" style="margin-top:10px">
      <div class="row"><input name="p" inputmode="numeric" placeholder="今の価格（例 11800）" aria-label="今の価格" required style="flex:1"><input name="d" type="date" value="${today()}" aria-label="日付" style="max-width:150px"><button class="btn pri" type="submit">記録</button></div>
      ${b == null ? '<div class="muted" style="margin-top:6px">基準がないので、最初に記録した価格を基準にします。</div>' : ''}
    </form>
    <form id="saleForm" data-id="${esc(id)}" class="box" autocomplete="off" style="margin-top:10px">
      <div style="font-weight:700;margin-bottom:6px">セール終了日</div>
      <div class="row"><input name="end" type="date" min="${today()}" value="${esc(((priceRec(it) || {}).sale || {}).end || '')}" aria-label="セールの終了日" style="max-width:170px"><input name="note" placeholder="メモ（例 Amazonのタイムセール）" value="${esc(((priceRec(it) || {}).sale || {}).note || '')}" maxlength="60" aria-label="セールのメモ" style="flex:1"><button class="btn" type="submit">保存</button></div>
      <div class="muted" style="margin-top:6px;line-height:1.6">お店のページで終了日を確かめたときだけ入れてください。終了日を過ぎると表示は消えます。空にして保存すると消せます。</div>
    </form>
    <div class="sec" style="padding:14px 0 6px"><h3>これまでの価格</h3></div>
    ${h.length ? h.slice().reverse().map((x, i) => `<div class="prh"><span class="num">${md(x.d)}</span><b class="num">${yen(x.p)}</b>${b != null && x.p < b ? `<span class="tag down">−${Math.round((b - x.p) / b * 100)}%</span>` : ''}<button class="lnk" data-act="priceDel" data-id="${esc(id)}" data-i="${h.length - 1 - i}">消す</button></div>`).join('') : '<div class="muted">まだ記録はありません</div>'}
  </div>`);
}
function savePrice(id, p, d) {
  const it = shopItems().find(x => x.id === id); if (!it) return false;
  const r = priceRec(it) || { id: 'pr:' + id, t: 'price', base: parseYen(it.price), h: [] };
  if (r.base == null) r.base = p;
  put('shop', { ...r, h: [...(r.h || []), { d, p, at: Date.now() }].slice(-60) });
  return true;
}
// 20261222c 似たカテゴリをまとめて表示する（保存してある値は変えない）
const SHOP_CAT = { '美容': '美容・ケア', 'フレグランス': '香り', 'プレゼント': 'ギフト', 'ファッション小物': 'ファッション' };
function shopItems() {
  const base = [...GIFTS.map(g => ({ ...g, for: 'm', kind: 'base', src: '定番' })), ...(typeof GIFTS_W !== 'undefined' ? GIFTS_W : []).map(g => ({ ...g, for: 'w', kind: 'base', src: '定番' }))];
  const mine = recs('shop').filter(r => r.t === 'item').map(r => ({ ...r, for: r.for === 'w' ? 'w' : 'm', kind: 'mine' }));
  return [...base, ...mine].map(it => {
    const m = get('shop', 'm:' + it.id) || {};
    const score = (it.kind === 'base' ? it.pts : 82 + (isLab(it) ? 8 : 0)) + (m.rate || 0) * 5 - (m.bought ? 50 : 0);
    return { ...it, cat: SHOP_CAT[it.cat] || it.cat, rate: m.rate || 0, bought: !!m.bought, score };
  }).sort((a, b) => b.score - a.score || (b.at || 0) - (a.at || 0));
}
/* ===== 買い物の予算上限（月ごと・だれ向けごと。上限は shop の 'cfg:budget' に保存して同期する）
   今月「買った」にした物の金額（家計簿に入った額。直した額があればそれ）を上限と比べる */
const shopBud = () => get('shop', 'cfg:budget') || { id: 'cfg:budget' };
function shopSpent(seg) {
  const m = ym(today()), byId = {}; shopItems().forEach(i => { byId[i.id] = i; });
  let sum = 0, n = 0, nb = 0;
  exps().filter(e => e.from === 'shop' && ym(e.d || '') === m && byId[e.ref] && byId[e.ref].for === seg).forEach(e => { n++; if (+e.amt > 0) sum += +e.amt; else nb++; });
  return { sum, n, nb };
}
function budInfo(seg) { const lim = +shopBud()[seg] || 0; if (!lim) return null; const sp = shopSpent(seg); return { lim, ...sp, left: lim - sp.sum }; }
function budCard(seg) {
  const B = budInfo(seg), mo = pd(today()).getMonth() + 1;
  if (!B) return `<div class="card bud"><div class="bh"><b>${mo}月の予算上限</b><button class="btn sm" data-act="budSet">${IC.yen || ''}上限を決める</button></div><p class="muted">上限を決めると、今月「買った」にした物の金額と比べて、残りの予算を出します。</p></div>`;
  const pc = Math.min(100, Math.round(B.sum / B.lim * 100)), over = B.left < 0;
  return `<div class="card bud${over ? ' over' : B.left < B.lim * .2 ? ' near' : ''}"><div class="bh"><b>${mo}月の予算上限 <span class="num">${yen(B.lim)}</span></b><button class="btn sm" data-act="budSet" aria-label="予算の上限を変える">${IC.edit}変える</button></div>
    <div class="bv"><span>買った <b class="num">${yen(B.sum)}</b><small class="muted">（${B.n}品）</small></span><span class="bl num">${over ? `${yen(-B.left)} オーバー` : `残り ${yen(B.left)}`}</span></div>
    <div class="bbar" role="progressbar" aria-label="予算の使った割合" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pc}"><i style="width:${pc}%"></i></div>
    ${B.nb ? `<p class="muted">金額が入っていない「買った」${B.nb}品は数えていません（家計簿の画面で金額を入れられます）。</p>` : ''}</div>`;
}
function budSheet() {
  const seg = S.shopFor === 'w' ? 'w' : 'm', v = +shopBud()[seg] || '';
  openSheet(`<h2>予算の上限（${SHOP_FOR[seg].l}）<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <form id="budForm" data-seg="${seg}" class="box" autocomplete="off">
    <label for="budV">1か月の上限（円）</label><input id="budV" name="v" inputmode="numeric" value="${v}" placeholder="例：30000">
    <p class="muted" style="margin-top:8px;line-height:1.6">毎月この額を上限にして、その月に「買った」にした物の金額と比べます。空にして保存すると上限をなくします。</p>
    <div class="row" style="margin-top:12px"><button class="btn pri" type="submit">保存</button></div>
  </form>`);
}
const SHOP_FOR = { m: { l: '25歳男性', en: 'FOR 25 Y/O MEN', h: '25歳男性へのおすすめ・プレゼント' }, w: { l: '24歳女性', en: 'FOR 24 Y/O WOMEN', h: '24歳女性へのプレゼント' } };
VIEWS.shop = () => {
  if (S.shopFor === 'w' && S.shopF === 'lab') S.shopF = 'all';
  const SF = SHOP_FOR[S.shopFor] || SHOP_FOR.m;
  const all = shopItems().filter(i => i.for === S.shopFor);
  const cats = [...new Set(all.map(i => i.cat).filter(Boolean))];
  const q = norm(S.shopQ);
  const list = all.filter(i => (S.shopF === 'all' || (S.shopF === 'drop' && priceDrop(i)) || (S.shopF === 'sale' && !i.bought && saleOf(i)) || (S.shopF === 'base' && i.kind === 'base') || (S.shopF === 'lab' && isLab(i)) || (S.shopF === 'mine' && i.kind === 'mine'))
    && (!S.shopCat || i.cat === S.shopCat) && (!q || norm([i.name, i.brand, i.memo, i.why, i.cat].join(' ')).includes(q)));
  const B = budInfo(S.shopFor);
  const row = (i, n) => `<div class="rk n${n} ${i.bought ? 'bought' : ''}"><div class="no num">${n}</div><div class="m">
    <div class="row" style="gap:6px">${isLab(i) ? '<span class="src">大人男子ラボ</span>' : i.kind === 'mine' ? `<span class="tag">${esc(i.src || '追加')}</span>` : ''}${i.cat ? `<span class="tag">${esc(i.cat)}</span>` : ''}${i.bought ? '<span class="tag">購入済み</span>' : ''}${priceDrop(i) ? `<span class="tag down">値下がり −${priceDrop(i)}%</span>` : ''}${i.bought ? '' : saleTag(i)}${!i.bought && B && parseYen(i.price) > B.left ? '<span class="tag over">予算オーバー</span>' : ''}</div>
    <div class="nm" style="margin-top:4px">${esc(i.name)}</div>
    <div class="br">${esc(i.brand || '')}${i.price ? ` · ${esc(i.price)}` : ''}</div>
    ${priceLine(i)}
    ${i.why || i.memo ? `<div class="why">${esc(i.why || i.memo)}</div>` : ''}
    <div class="act"><a class="btn sm amz" href="${esc(amzUrl(i))}" target="_blank" rel="noopener">${IC.cart}Amazonで見る</a>
      ${safeUrl(i.post) ? `<a class="btn sm" href="${esc(i.post)}" target="_blank" rel="noopener">${IC.ig}投稿</a>` : ''}
      <span class="stars" aria-label="評価">${[1, 2, 3, 4, 5].map(s => `<button data-act="rate" data-id="${esc(i.id)}" data-v="${s}" class="${s <= i.rate ? 'on' : ''}" aria-label="★${s}">${IC.star}</button>`).join('')}</span>
      <button class="btn sm" data-act="priceOpen" data-id="${esc(i.id)}">${IC.yen || ''}価格</button>
      <button class="btn sm" data-act="bought" data-id="${esc(i.id)}">${i.bought ? '戻す' : '買った'}</button>
      ${i.kind === 'mine' ? `<button class="btn sm" data-act="editItem" data-id="${esc(i.id)}" aria-label="編集">${IC.edit}</button>` : ''}
    </div></div></div>`;
  return hd('買い物', `<button class="icb" data-act="editItem" aria-label="追加">${IC.plus}</button>`) + `<div class="page">
  <div class="seg">${Object.entries(SHOP_FOR).map(([k, o]) => `<button data-act="shopFor" data-v="${k}" class="${S.shopFor === k ? 'on' : ''}">${o.l}</button>`).join('')}</div>
  <div class="hero2"><div class="l">RANKING · ${SF.en}</div><h2>${SF.h}</h2>
    <div class="row"><span class="tag">定番 ${all.filter(i => i.kind === 'base').length}品</span>${S.shopFor === 'm' ? `<span class="tag">大人男子ラボ ${all.filter(isLab).length}品</span>` : ''}<a class="btn sm lime" href="#muse">${IC.inbox}muse 受け取り</a>${(() => { const n = all.filter(priceDrop).length; return n ? `<button class="btn sm" data-act="shopF" data-v="drop">値下がり ${n}品</button>` : ''; })()}${(() => { const n = all.filter(i => !i.bought && saleOf(i)).length; return n ? `<button class="btn sm" data-act="shopF" data-v="sale">セール中 ${n}品</button>` : ''; })()}</div></div>
  ${budCard(S.shopFor)}
  <div class="seg">${[['all', 'すべて'], ['base', '定番'], ...(S.shopFor === 'm' ? [['lab', '大人男子ラボ']] : []), ['mine', '追加した物']].map(([k, l]) => `<button data-act="shopF" data-v="${k}" class="${S.shopF === k ? 'on' : ''}">${l}</button>`).join('')}</div>
  <div class="search">${IC.search}<input data-on="shopQ" value="${esc(S.shopQ)}" placeholder="商品名・ブランドで探す" aria-label="検索"></div>
  <div class="chips sm"><button class="chip ${!S.shopCat ? 'on' : ''}" data-act="shopCat" data-v="">全カテゴリ</button>${cats.map(c => `<button class="chip ${S.shopCat === c ? 'on' : ''}" data-act="shopCat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  <div class="sec"><h3>ランキング（${list.length}）</h3><span class="muted">★をつけると順位が上がります</span></div>
  <div class="card" id="shopList">${list.length ? list.slice(0, q ? list.length : (S.shopN || 10)).map((i, n) => row(i, n + 1)).join('') + (!q && list.length > (S.shopN || 10) ? `<button class="more" data-act="shopMore">もっと見る（残り${list.length - (S.shopN || 10)}品）</button>` : '') : `<div class="empty">${S.shopF === 'lab' ? 'まだありません。museの受け取り画面か、右上の＋から追加できます。' : '見つかりません'}</div>`}</div>
  <p class="muted" style="margin:14px 18px;line-height:1.7">Amazonのボタンは商品名で Amazon を検索します（Amazonの商品URLを登録した物はその商品ページを開きます）。価格は目安です。「価格」から今の値段を記録すると、登録したときの価格より安いときに「値下がり」が付きます。</p>
  </div>`;
};
function itemSheet(id) {
  const it = id ? get('shop', id) : null;
  const v = k => esc(it ? it[k] || '' : '');
  openSheet(`<h2>${it ? '編集' : 'おすすめを追加'}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <form id="itemForm" data-id="${esc(id || '')}">
  <label class="f"><span>商品名（必須）</span><input name="name" value="${v('name')}" required></label>
  <label class="f"><span>だれ向け</span><select name="for">${Object.entries(SHOP_FOR).map(([k, o]) => `<option value="${k}" ${(it ? (it.for === 'w' ? 'w' : 'm') : S.shopFor) === k ? 'selected' : ''}>${o.l}</option>`).join('')}</select></label>
  <div class="f2"><label class="f"><span>ブランド</span><input name="brand" value="${v('brand')}"></label><label class="f"><span>価格</span><input name="price" value="${v('price')}" placeholder="例 1.2万円"></label></div>
  <div class="f2"><label class="f"><span>カテゴリ</span><input name="cat" value="${v('cat')}" list="catList"></label><label class="f"><span>出典</span><input name="src" value="${it ? v('src') : S.shopFor === 'w' ? '自分で見つけた' : esc(LAB)}" list="srcList"></label></div>
  <datalist id="catList">${[...new Set([...GIFTS, ...(typeof GIFTS_W !== 'undefined' ? GIFTS_W : [])].map(g => g.cat))].map(c => `<option value="${esc(c)}">`).join('')}</datalist>
  <datalist id="srcList"><option value="${esc(LAB)}"><option value="自分で見つけた"><option value="友だちのおすすめ"></datalist>
  <label class="f"><span>投稿のURL（Instagramなど）</span><input name="post" value="${v('post')}" inputmode="url"></label>
  <label class="f"><span>Amazonの商品URL（任意）</span><input name="amz" value="${v('amz')}" inputmode="url"></label>
  <label class="f"><span>ひとことメモ</span><textarea name="memo" rows="3">${v('memo')}</textarea></label>
  <div class="row"><button class="btn pri" type="submit">${IC.check}保存</button>${it ? `<button class="btn del" type="button" data-act="delItem" data-id="${esc(id)}">${IC.trash}削除</button>` : ''}</div>
  </form>`);
}
function saveItem(o, id) {
  const ex = id ? get('shop', id) : findSame(o);
  const rec = { ...(ex || {}), ...o, id: ex ? ex.id : uid('s'), t: 'item', at: ex ? ex.at : Date.now() };
  put('shop', rec);
  return !!ex;
}
function findSame(o) { const k = norm(o.name) + '|' + norm(o.brand); return recs('shop').find(r => r.t === 'item' && norm(r.name) + '|' + norm(r.brand) === k) || null; }
const clean = o => { const r = {}; ['name', 'brand', 'price', 'cat', 'src', 'post', 'amz', 'memo'].forEach(k => { r[k] = String(o[k] ?? '').trim().slice(0, 500); }); if (o.for === 'w') r.for = 'w'; else if (o.for === 'm') r.for = 'm'; return r; };

/* ===== muse 受け取り（機械が操作しやすい、ラベルのはっきりした画面） =====
   種類: shop（買い物ランキングへ）/ travel（旅行の「行きたい」へ）/ food（飲食店として旅行の「行きたい」へ） */
const MUSE_TYPES = [['shop', '買い物（おすすめ品）'], ['travel', '旅行（行きたい場所）'], ['food', '飲食（お店）'], ['recipe', '料理（レシピ・それうま等）'], ['weight', '体重（健康）'], ['deal', '特売（今週の特売）']];
const museType = () => { const m = location.hash.match(/type=(shop|travel|food|recipe|weight|deal)/); return m ? m[1] : S.museType || 'shop'; };
/* ===== 提案受け箱（SNSなどで見た案を「投稿URL・気づき・MY HOMEの追加先候補」で1件にまとめる）20261222c
   状態は 未確認・採用・保留・見送り。同じURLを入れると前の提案を開いてメモを足す。
   「採用」は試したい案に印を付けるだけ。メールも掲示板への投稿も送らない ===== */
const PROP_ST = [['new', '未確認'], ['yes', '採用'], ['hold', '保留'], ['no', '見送り'], ['impl', '実装済み']];   // 実装済みは、入った版の番号も残す 20261222c
const PROP_WHO = ['たく', 'Dot', 'Grok', 'シロ', 'Gemini', 'Antigravity', 'muse', 'Duet'];
const propSt = r => (r && r.st) || 'new';
const propAll = () => recs('health').filter(r => r.t === 'prop').sort((a, b) => (b.upd || b.at || 0) - (a.upd || a.at || 0));
const propNew = () => propAll().filter(r => propSt(r) === 'new').length;
function propUrlKey(u) {
  try {
    const x = new URL(String(u || '').trim()); if (!/^https?:$/.test(x.protocol)) return '';
    const h = x.hostname.replace(/^www\./, '').toLowerCase(); x.hash = '';
    // SNSは投稿IDで同じ投稿とみなす（共有のしかたでURLが違っても重ならない） 20261222c
    let m;
    if (/(^|\.)instagram\.com$/.test(h) && (m = x.pathname.match(/\/(?:p|reel|reels|tv)\/([\w-]+)/))) return 'instagram:' + m[1];
    if (/(^|\.)threads\.(net|com)$/.test(h) && (m = x.pathname.match(/\/post\/([\w-]+)/))) return 'threads:' + m[1];
    if (/(^|\.)(x|twitter)\.com$/.test(h) && (m = x.pathname.match(/\/status\/(\d+)/))) return 'x:' + m[1];
    if (/(^|\.)tiktok\.com$/.test(h) && (m = x.pathname.match(/\/video\/(\d+)/))) return 'tiktok:' + m[1];
    if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h) && (m = (h === 'youtu.be' ? x.pathname.match(/^\/([\w-]{6,})/) : x.pathname.match(/\/shorts\/([\w-]+)/)) || (x.searchParams.get('v') ? [0, x.searchParams.get('v')] : null))) return 'youtube:' + m[1];
    if (/(^|\.)(instagram\.com|threads\.net|threads\.com|x\.com|twitter\.com|tiktok\.com)$/.test(h)) x.search = '';
    else [...x.searchParams.keys()].filter(k => /^utm_|^(igsh|igshid|si|fbclid|gclid)$/.test(k)).forEach(k => x.searchParams.delete(k));
    return h + x.pathname.replace(/\/+$/, '') + (x.search || '');
  } catch (e) { return ''; }
}
const propUrlOk = u => /^https?:\/\//i.test(String(u || '').trim());
function propCard(r) {
  const st = propSt(r), open = S.propOpen === r.id, u = String(r.url || ''), k = r.key || '';
  const pub = pubOn(), notes = pub ? '' : (r.notes || []).map(x => `<li><span class="num muted">${esc(md(ymd(new Date(x.at))))}</span>${x.who ? `<b class="prw">${esc(x.who)}</b>` : ''} ${esc(x.tx)}</li>`).join('');
  return `<div class="prc${open ? ' on' : ''}" id="pr-${esc(r.id)}">
    <div class="prh">${u && propUrlOk(u) ? (pub ? `<span class="pru">${esc((() => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'URL'; } })())}</span>` : `<a href="${esc(u)}" target="_blank" rel="noopener" class="pru">${esc(u.replace(/^https?:\/\/(www\.)?/, '').split(/[?#]/)[0]).slice(0, 60)}</a>`) : '<span class="muted">URLなし</span>'}<span class="prs s-${st}">${PROP_ST.find(x => x[0] === st)[1]}</span></div>
    ${r.dest ? `<div class="prd"><small class="muted">追加先候補</small> ${esc(r.dest)}</div>` : ''}
    <div class="prd muted" style="font-size:12px">${r.at ? `登録 ${md(ymd(new Date(r.at)))}` : ''}${r.who ? `・提案 ${esc(r.who)}` : ''}${r.ver ? `・実装 ${esc(r.ver)}` : ''}${pub && (r.notes || []).length ? `・メモ ${(r.notes || []).length}件（人前モード中は隠しています）` : ''}</div>
    ${notes ? `<ul class="prn">${notes}</ul>` : ''}
    <div class="chips sm prb">${PROP_ST.map(([v, l]) => `<button class="chip${st === v ? ' on' : ''}" data-act="propSet" data-id="${esc(r.id)}" data-v="${v}" aria-pressed="${st === v}">${l}</button>`).join('')}</div>
    <div class="pra"><input id="pa-${esc(r.id)}" placeholder="メモを追記" aria-label="メモを追記"><button class="btn sm" data-act="propAdd" data-id="${esc(r.id)}">追記</button></div>
  </div>`;
}
function propBoxHtml() {
  const all = propAll(), f = S.propF || '', xs = f ? all.filter(r => propSt(r) === f) : all, cnt = v => all.filter(r => propSt(r) === v).length;
  return `<section id="propBox" class="box prbox" aria-labelledby="prop-title">
    <h2 id="prop-title">提案受け箱</h2>
    <p class="note">SNSなどで見た案を、投稿URL・気づき・MY HOMEのどこに足すかの3つで1件にまとめます。同じURLを入れると、前の提案にメモを足します。「採用」は試したい案に印を付けるだけで、メールも掲示板への投稿も送りません。未確認の提案は、<a href="#mado" style="color:var(--acc);font-weight:700">窓口</a>で締切の近い順に見られます。</p>
    <p class="muted prst">${(() => { const fs = fresh('sync'), last = all[0]; return `${fs.st === 'local' ? 'この端末だけに保存' : isSure(fs) ? `同期済み ${hhmm(fs.at)}` : `最終同期 ${fs.at ? upAt(fs.at) : '-'}（いまの内容は未確認）`}・最後に入れた日 ${last ? md(ymd(new Date(last.upd || last.at))) : 'まだなし'}・未確認 ${cnt('new')}件`; })()}</p>
    <form id="propForm" autocomplete="off">
      <label for="prop-url">投稿URL</label><input id="prop-url" name="url" type="url" placeholder="https://www.threads.com/...">
      <label for="prop-note">気づき</label><textarea id="prop-note" name="note" rows="2" placeholder="例：常時マイクより、出発直前の読み上げが便利そう"></textarea>
      <label for="prop-dest">MY HOMEの追加先候補</label><input id="prop-dest" name="dest" placeholder="例：出発カード">
      <label for="prop-who">提案した人（任意）</label><select id="prop-who" name="who"><option value="">選ばない</option>${PROP_WHO.map(w => `<option>${w}</option>`).join('')}</select>
      <button type="submit">受け箱に入れる</button>
    </form>
    ${all.length ? `<div class="chips sm" style="margin:12px 0 6px"><button class="chip${!f ? ' on' : ''}" data-act="propF" data-v="">すべて ${all.length}</button>${PROP_ST.map(([v, l]) => `<button class="chip${f === v ? ' on' : ''}" data-act="propF" data-v="${v}">${l} ${cnt(v)}</button>`).join('')}</div>
    ${xs.length ? xs.map(propCard).join('') : '<p class="muted">この状態の提案はありません</p>'}` : '<p class="muted" style="margin-top:10px">まだ提案はありません。空のときも、上の欄から入れられます。</p>'}
  </section>`;
}
function propSave(url, note, dest, who) {
  who = PROP_WHO.includes(who) ? who : '';
  url = String(url || '').trim(); note = String(note || '').trim().slice(0, 500); dest = String(dest || '').trim().slice(0, 60);
  if (!url && !note) { toast('投稿URLか気づきを入れてください'); return null; }
  if (url && !propUrlOk(url)) { toast('URLは https:// から入れてください'); return null; }
  const key = url ? propUrlKey(url) : '', now = Date.now(), old = key ? propAll().find(r => r.key === key || (r.url && propUrlKey(r.url) === key)) : null;
  if (old) {
    const notes = [...(old.notes || [])]; if (note) notes.push({ at: now, tx: note, ...(who ? { who } : {}) });
    if (dest && old.dest && dest !== old.dest) notes.push({ at: now, tx: '追加先候補：' + dest });
    put('health', { ...old, notes, dest: old.dest || dest, upd: now }); S.propOpen = S.propJump = old.id;
    toast(note || dest ? '同じURLの提案があったので、そこにメモを足しました' : '同じURLの提案を開きました'); return old.id;
  }
  const id = key ? 'prop:' + hashStr(key).toString(36) : uid('prop:');
  put('health', { id, t: 'prop', url: url.slice(0, 500), key, notes: note ? [{ at: now, tx: note, ...(who ? { who } : {}) }] : [], dest, st: 'new', at: now, upd: now, ...(who ? { who } : {}) }); S.propOpen = S.propJump = id;
  toast('受け箱に入れました（未確認）'); return id;
}
VIEWS.muse = () => {
  after = () => { renderMuseRecent(); const j = S.propJump; S.propJump = ''; const g = S.propGo; S.propGo = 0; const b = j ? document.getElementById('pr-' + j) : g ? $('#propBox') : null; if (b && b.scrollIntoView) b.scrollIntoView({ block: j ? 'nearest' : 'start' }); };
  const ty = S.museType = museType();
  const radios = `<fieldset id="muse-type" class="box" style="border:1px solid var(--line)"><legend style="font-weight:700;font-size:13px;padding:0 6px">保存先の種類（最初に選ぶ）</legend>
    ${MUSE_TYPES.map(([k, l]) => `<label for="muse-type-${k}" style="display:flex;align-items:center;gap:8px;margin:8px 0;font-weight:600"><input type="radio" name="muse-type" id="muse-type-${k}" value="${k}" ${ty === k ? 'checked' : ''} style="width:auto">${l}</label>`).join('')}
  </fieldset>`;
  const shop = `<p class="note">保存すると <a href="#shop" style="color:var(--acc);font-weight:700">買い物ランキング</a> に入ります。同じ商品名＋ブランドは上書き更新されます。</p>
  <h2 id="muse-single-title">1件ずつ登録する（買い物）</h2>
  <form id="muse-form" class="box" aria-labelledby="muse-single-title" autocomplete="off" data-type="shop">
    <label for="muse-name">商品名（必須）</label><input id="muse-name" name="name" required placeholder="例：レザーキーケース">
    <label for="muse-brand">ブランド</label><input id="muse-brand" name="brand" placeholder="例：PORTER">
    <label for="muse-price">価格</label><input id="muse-price" name="price" placeholder="例：13,200円">
    <label for="muse-category">カテゴリ</label><input id="muse-category" name="cat" placeholder="例：ファッション小物">
    <label for="muse-post-url">投稿のURL</label><input id="muse-post-url" name="post" type="url" placeholder="https://www.instagram.com/p/...">
    <label for="muse-product-url">商品のURL（Amazonなど・任意）</label><input id="muse-product-url" name="amz" type="url" placeholder="https://www.amazon.co.jp/dp/...">
    <label for="muse-note">ひとことメモ</label><textarea id="muse-note" name="memo" placeholder="おすすめの理由など"></textarea>
    <label for="muse-source">出典</label><input id="muse-source" name="src" value="${esc(LAB)}">
    <button type="submit" id="muse-save">保存する</button>
  </form>
  <h2 id="muse-bulk-title">まとめて貼り付けて登録する（買い物）</h2>
  <form id="muse-bulk-form" class="box" aria-labelledby="muse-bulk-title" data-type="shop">
    <label for="muse-bulk">まとめて貼る欄（1行に1件）</label>
    <p class="note" id="muse-bulk-help">区切りは「 | 」かタブ。順番は <code>商品名 | ブランド | 価格 | 投稿のURL | メモ</code>。URLはどの位置でも自動で見分けます。JSON（<code>[{"name":"","brand":"","price":"","post_url":"","product_url":"","category":"","note":""}]</code>）も貼れます。</p>
    <textarea id="muse-bulk" name="bulk" aria-describedby="muse-bulk-help" placeholder="レザーキーケース | PORTER | 13,200円 | https://www.instagram.com/p/xxxx | 長く使える定番&#10;ミニ財布 | abrAsus | 15,000円 | https://www.instagram.com/p/yyyy | 薄くて軽い"></textarea>
    <label for="muse-bulk-source">出典（まとめて登録する分）</label><input id="muse-bulk-source" name="src" value="${esc(LAB)}">
    <button type="submit" id="muse-bulk-save">まとめて保存する</button>
  </form>`;
  const isFood = ty === 'food', defCat = isFood ? '飲食' : '観光', word = isFood ? 'お店' : '場所';
  const place = `<p class="note">保存すると <a href="#travel" style="color:var(--acc);font-weight:700">旅行</a> の「行きたい」リストに入ります（${isFood ? 'カテゴリは「飲食」' : 'カテゴリは選べます'}）。住所・エリアと名前から位置を自動で探し、地図・都道府県の地図・Googleマップで開くボタンに反映します。同じ名前＋住所は上書き更新されます。</p>
  <h2 id="muse-place-title">1件ずつ登録する（${isFood ? '飲食' : '旅行'}）</h2>
  <form id="muse-place-form" class="box" aria-labelledby="muse-place-title" autocomplete="off" data-type="${ty}">
    <label for="muse-place-name">${word}の名前（必須）</label><input id="muse-place-name" name="name" required placeholder="${isFood ? '例：〇〇食堂' : '例：日光東照宮'}">
    <label for="muse-place-address">住所・エリア</label><input id="muse-place-address" name="addr" placeholder="${isFood ? '例：東京都渋谷区神南1-2-3 / 渋谷' : '例：栃木県日光市山内2301'}">
    <label for="muse-place-category">カテゴリ</label><select id="muse-place-category" name="cat">${TCATS.map(c => `<option value="${esc(c.k)}" ${c.k === defCat ? 'selected' : ''}>${esc(c.k)}</option>`).join('')}</select>
    <label for="muse-place-tags">タグ（読点・カンマ・空白で区切る）</label><input id="muse-place-tags" name="tags" placeholder="${isFood ? '例：ラーメン、デート、深夜営業' : '例：紅葉、日帰り'}">
    <label for="muse-place-post-url">投稿のURL</label><input id="muse-place-post-url" name="post" type="url" placeholder="https://www.instagram.com/p/...">
    <label for="muse-place-url">${word}のURL（公式サイト・食べログなど・任意）</label><input id="muse-place-url" name="url" type="url">
    <label for="muse-place-gmap">GoogleマップのURL（任意）</label><input id="muse-place-gmap" name="gmap" type="url" placeholder="https://maps.app.goo.gl/...">
    <label for="muse-place-note">ひとことメモ</label><textarea id="muse-place-note" name="memo" placeholder="${isFood ? 'おすすめメニュー・雰囲気など' : '見どころ・行きたい理由など'}"></textarea>
    <label for="muse-place-list">リスト</label><select id="muse-place-list" name="list"><option value="want" selected>行きたい</option><option value="reg">行きつけ</option></select>
    <label for="muse-place-source">出典</label><input id="muse-place-source" name="src" placeholder="例：Instagram @xxxx">
    <button type="submit" id="muse-place-save">保存する</button>
  </form>
  <h2 id="muse-place-bulk-title">まとめて貼り付けて登録する（${isFood ? '飲食' : '旅行'}）</h2>
  <form id="muse-place-bulk-form" class="box" aria-labelledby="muse-place-bulk-title" data-type="${ty}">
    <label for="muse-place-bulk">まとめて貼る欄（1行に1件）</label>
    <p class="note" id="muse-place-bulk-help">区切りは「 | 」かタブ。順番は <code>名前 | 住所・エリア | カテゴリ | タグ | メモ</code>。カテゴリ・タグ・メモは省略可。タグは <code>#ラーメン #デート</code> の形でも可。URLはどの位置でも自動で見分けます（Instagram等＝投稿、Googleマップ＝地図、その他＝お店のURL）。JSON（<code>[{"name":"","address":"","category":"","tags":[],"post_url":"","url":"","gmap_url":"","note":""}]</code>）も貼れます。</p>
    <textarea id="muse-place-bulk" name="bulk" aria-describedby="muse-place-bulk-help" placeholder="${isFood ? '〇〇食堂 | 東京都渋谷区神南1-2-3 | 飲食 | #定食 #ランチ | https://www.instagram.com/p/xxxx | 唐揚げ定食が名物' : '日光東照宮 | 栃木県日光市山内2301 | 観光 | #世界遺産 | https://www.instagram.com/p/xxxx | 秋の紅葉'}"></textarea>
    <label for="muse-place-bulk-source">出典（まとめて登録する分）</label><input id="muse-place-bulk-source" name="src">
    <button type="submit" id="muse-place-bulk-save">まとめて保存する</button>
  </form>`;
  const SO_SRC = 'Instagram @sore_uma（それでも、美味いもん。）';
  const recipe = `<p class="note">保存すると <a href="#food" style="color:var(--acc);font-weight:700">料理</a> の献立の下の「レシピのストック」にたまり、「＋献立」で好きな日に入れられます（材料は買い物リストへ）。献立にある料理と同じものは、その料理の「作り方」の中にも出ます（どの料理か選ぶか、料理名から自動で見分けます）。高たんぱく・時短は材料・時間・タグから自動で付きます。同じ投稿のURLは上書き更新されます。</p>
  <h2 id="muse-recipe-title">1件ずつ登録する（料理レシピ）</h2>
  <form id="muse-recipe-form" class="box" aria-labelledby="muse-recipe-title" autocomplete="off" data-type="recipe">
    <label for="muse-recipe-name">料理名（必須）</label><input id="muse-recipe-name" name="name" required placeholder="例：塩親子丼">
    <label for="muse-recipe-meal">どの献立の料理に付けるか</label><select id="muse-recipe-meal" name="meal"><option value="" selected>自動（料理名から見分ける）</option>${Object.entries(MEAL_RECIPES).map(([k, r]) => `<option value="${k}">${esc(r.name)}</option>`).join('')}</select>
    <label for="muse-recipe-post-url">投稿のURL（Instagram）</label><input id="muse-recipe-post-url" name="post" type="url" placeholder="https://www.instagram.com/p/...">
    <label for="muse-recipe-video-url">動画のURL（YouTube・任意）</label><input id="muse-recipe-video-url" name="video" type="url" placeholder="https://www.youtube.com/shorts/...">
    <label for="muse-recipe-page-url">レシピのページのURL（任意）</label><input id="muse-recipe-page-url" name="page" type="url">
    <label for="muse-recipe-tags">タグ（任意・例：高たんぱく、時短）</label><input id="muse-recipe-tags" name="tags" placeholder="例：高たんぱく、時短、レンジ">
    <label for="muse-recipe-time">かかる時間（任意）</label><input id="muse-recipe-time" name="min" placeholder="例：15分">
    <label for="muse-recipe-ingredients">材料（1行に1つ・任意）</label><textarea id="muse-recipe-ingredients" name="ing" placeholder="例：鶏もも肉 150g&#10;卵 2個"></textarea>
    <label for="muse-recipe-steps">作り方（1行に1手順・任意）</label><textarea id="muse-recipe-steps" name="steps" placeholder="例：1. 鶏肉を一口大に切る&#10;2. ..."></textarea>
    <label for="muse-recipe-note">ひとことメモ</label><textarea id="muse-recipe-note" name="memo" placeholder="おいしそうな理由・ポイントなど"></textarea>
    <label for="muse-recipe-source">出典</label><input id="muse-recipe-source" name="src" value="${esc(SO_SRC)}">
    <button type="submit" id="muse-recipe-save">保存する</button>
  </form>
  <h2 id="muse-recipe-bulk-title">まとめて貼り付けて登録する（料理レシピ）</h2>
  <form id="muse-recipe-bulk-form" class="box" aria-labelledby="muse-recipe-bulk-title" data-type="recipe">
    <label for="muse-recipe-bulk">まとめて貼る欄（1行に1件）</label>
    <p class="note" id="muse-recipe-bulk-help">区切りは「 | 」かタブ。順番は <code>料理名 | かかる時間 | メモ</code>。URLはどの位置でも自動で見分けます（Instagram等＝投稿、YouTube＝動画、その他＝レシピのページ）。材料や作り方も入れるときはJSON（<code>[{"name":"","meal":"","post_url":"","video_url":"","page_url":"","time":"","tags":"高たんぱく、時短","ingredients":"","steps":"","note":""}]</code>）で貼れます。材料を入れておくと、献立に入れたときに買い物リストに入ります。meal は ${Object.keys(MEAL_RECIPES).map(k => `<code>${k}</code>`).join(' ')} のどれか（空なら自動）。</p>
    <textarea id="muse-recipe-bulk" name="bulk" aria-describedby="muse-recipe-bulk-help" placeholder="塩親子丼 | 15分 | https://www.instagram.com/p/xxxx | しょうゆなしでさっぱり"></textarea>
    <label for="muse-recipe-bulk-source">出典（まとめて登録する分）</label><input id="muse-recipe-bulk-source" name="src" value="${esc(SO_SRC)}">
    <button type="submit" id="muse-recipe-bulk-save">まとめて保存する</button>
  </form>`;
  const weight = `<p class="note">保存すると <a href="#health" style="color:var(--acc);font-weight:700">健康</a> のその日の体重に入ります（手入力と同じ扱い。グラフにも出ます）。同じ日にもう一度送ると上書きします。</p>
  <h2 id="muse-weight-title">体重を記録する</h2>
  <form id="muse-weight-form" class="box" aria-labelledby="muse-weight-title" autocomplete="off" data-type="weight">
    <label for="muse-weight-date">日付</label><input id="muse-weight-date" name="date" type="date" value="${today()}" max="${today()}">
    <label for="muse-weight-kg">体重（kg・必須）</label><input id="muse-weight-kg" name="weight" required inputmode="decimal" placeholder="例：65.2">
    <label for="muse-weight-source">出典（任意）</label><input id="muse-weight-source" name="src" placeholder="例：体重計の写真から">
    <button type="submit" id="muse-weight-save">保存する</button>
  </form>
  <h2 id="muse-weight-bulk-title">まとめて貼り付けて登録する（体重）</h2>
  <form id="muse-weight-bulk-form" class="box" aria-labelledby="muse-weight-bulk-title" data-type="weight">
    <label for="muse-weight-bulk">まとめて貼る欄（1行に1件）</label>
    <p class="note" id="muse-weight-bulk-help">順番は <code>日付 | 体重</code>（日付は 2026-12-15 か 12/15）。JSON（<code>[{"date":"2026-12-15","weight":65.2}]</code>）も貼れます。</p>
    <textarea id="muse-weight-bulk" name="bulk" aria-describedby="muse-weight-bulk-help" placeholder="2026-12-15 | 65.2&#10;12/16 | 65.0"></textarea>
    <button type="submit" id="muse-weight-bulk-save">まとめて保存する</button>
  </form>`;
  return hd('muse 受け取り') + `<div class="page" style="padding-bottom:0;max-width:720px">${heroX('MUSE', '受け取り', 'museが読み取ったおすすめや体重を、ここから保存します')}</div><main class="muse" id="muse" data-page="muse-inbox" data-type="${ty}">
  <p class="note">museが読み取ったおすすめ（大人男子ラボの商品、行きたい場所、飲食店、「それでも、美味いもん。」などのレシピ）や体重、スーパーの特売をここで受け取ります。保存先は他のデータと同じ（スマホとPCで共有）。</p>
  ${propBoxHtml()}
  ${radios}${ty === 'shop' ? shop : ty === 'recipe' ? recipe : ty === 'weight' ? weight : ty === 'deal' ? tkMuseHtml() : place}
  <div id="muse-result" role="status" aria-live="polite"></div>
  <h2>最近受け取ったもの</h2>
  <ol id="muse-recent" class="box" aria-label="最近受け取ったもの"></ol>
  </main>`;
};
const cleanRecipe = o => {
  const g = (...ks) => { for (const k of ks) if (o[k] != null && String(o[k]).trim()) return Array.isArray(o[k]) ? o[k].join('\n') : String(o[k]); return ''; };
  const r = { name: g('name', 'title', '料理名'), meal: g('meal', '献立'), post: g('post', 'post_url', 'postUrl', 'instagram', '投稿のURL'), video: g('video', 'video_url', 'youtube', '動画のURL'),
    page: g('page', 'page_url', 'recipe_url', 'url', 'レシピのURL'), tags: g('tags', 'タグ'), min: g('min', 'time', '時間'), ing: g('ing', 'ingredients', '材料'), steps: g('steps', 'how', '作り方'), memo: g('memo', 'note', 'comment', 'メモ'), src: g('src', 'source', '出典') };
  Object.keys(r).forEach(k => { r[k] = r[k].trim().slice(0, k === 'ing' || k === 'steps' ? 3000 : 500); });
  ['post', 'video', 'page'].forEach(k => { r[k] = okUrl(r[k]); });
  if (!MEAL_RECIPES[r.meal]) r.meal = '';
  return r;
};
function saveRecipe(o) {
  const ex = recs('food').find(r => r.t === 'recipe' && (o.post ? r.post === o.post : norm(r.name) + '|' + norm(r.src) === norm(o.name) + '|' + norm(o.src)));
  const rec = { ...(ex || {}), ...o, id: ex ? ex.id : uid('rcp'), t: 'recipe', at: ex ? ex.at : Date.now() };
  put('food', rec);
  return !!ex;
}
function parseRecipeBulk(text) {
  text = text.trim(); if (!text) return [];
  if (/^[\[{]/.test(text)) { let j = JSON.parse(text); if (!Array.isArray(j)) j = j.items || [j]; return j; }
  return text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^料理名\s*[|｜\t]/.test(l)).map(l => {
    const o = {}, rest = [];
    l.split(/\s*[|｜\t]\s*/).map(x => x.trim()).filter(Boolean).forEach(p => {
      if (/^https?:\/\//i.test(p)) { if (/youtube\.com|youtu\.be/i.test(p)) o.video = p; else if (/instagram\.com|instagr\.am|threads\.net|tiktok\.com|x\.com|twitter\.com/i.test(p)) o.post = p; else o.page = p; }
      else if (!o.min && rest.length >= 1 && /^約?\s*\d+\s*(分|min)/.test(p)) o.min = p;
      else rest.push(p);
    });
    o.name = rest[0]; if (rest.length > 1) o.memo = rest.slice(1).join(' / ');
    return o;
  });
}
/* 体重のまとめ貼り：「2026-12-15 | 65.2」「12/15 65.2」や JSON */
function parseWeightBulk(text) {
  text = text.trim(); if (!text) return [];
  const toD = v => { v = String(v || '').trim(); let m = v.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/); if (m) return `${m[1]}-${pad(+m[2])}-${pad(+m[3])}`;
    m = v.match(/^(\d{1,2})[/月](\d{1,2})/); if (m) { const y = new Date().getFullYear(), d = `${y}-${pad(+m[1])}-${pad(+m[2])}`; return d > today() ? `${y - 1}-${pad(+m[1])}-${pad(+m[2])}` : d; } return v ? '' : today(); };
  if (/^[\[{]/.test(text)) { let j = JSON.parse(text); if (!Array.isArray(j)) j = j.items || [j]; return j.map(o => ({ d: toD(o.date || o.日付), w: o.weight ?? o.kg ?? o.体重, src: o.src || o.source || '' })); }
  return text.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(l => { const p = l.split(/\s*[|｜\t,，]\s*|\s+/).filter(Boolean); return p.length > 1 ? { d: toD(p[0]), w: p[1] } : { d: today(), w: p[0] }; });
}
function renderMuseRecent() {
  const el = $('#muse-recent'); if (!el) return;
  const tm = r => new Date(r.at || r.u).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  const deal = museType() === 'deal';   // 特売は数が多いので、特売の画面だけに出す
  const items = (deal ? tkAll().filter(r => r.src === 'muse' && !tkOver(r)).map(r => ({ ...r, name: r.nm, _t: 'deal' })) : [...recs('shop').filter(r => r.t === 'item').map(r => ({ ...r, _t: 'shop' })), ...recs('travel').map(r => ({ ...r, _t: r.cat === '飲食' ? 'food' : 'travel' })), ...recs('food').filter(r => r.t === 'recipe').map(r => ({ ...r, _t: 'recipe' })), ...recs('health').filter(r => r.w != null && /^\d{4}-/.test(r.id)).map(r => ({ ...r, name: `${md(r.id)} ${r.w}kg`, _t: 'weight' }))])
    .sort((a, b) => (b.u || 0) - (a.u || 0)).slice(0, deal ? 60 : 15);
  const lab = { shop: '買い物', travel: '旅行', food: '飲食', recipe: '料理', weight: '体重', deal: '特売' };
  el.innerHTML = items.length ? items.map(r => `<li data-type="${r._t}" data-name="${esc(r.name)}"><span class="tag">${lab[r._t]}</span> <b>${esc(r.name)}</b>${r._t === 'weight' ? '' : r._t === 'deal' ? ` / ${esc(r.shop)} / ${esc(tkPx(r))}${r.un ? ` / ${esc(r.un)}` : ''} / ${esc(tkTill(r))}` : r._t === 'recipe' ? (museKey(r) ? ` / ${esc(MEAL_RECIPES[museKey(r)].name)}に付けた` : ' / 献立にない料理') : r._t === 'shop' ? (r.brand ? ` / ${esc(r.brand)}` : '') + (r.price ? ` / ${esc(r.price)}` : '') : (r.pref ? ` / ${PREF_NAMES[r.pref]}` : r.addr ? ` / ${esc(r.addr)}` : '') + (r.lat != null ? ' 📍' : '')} <span class="muted">${tm(r)}</span></li>`).join('')
    : '<li class="muted">まだありません</li>';
}
function parseBulk(text) {
  text = text.trim(); if (!text) return [];
  if (/^[\[{]/.test(text)) {
    let j = JSON.parse(text); if (!Array.isArray(j)) j = j.items || [j];
    return j.map(o => ({
      name: o.name || o.title || o['商品名'], brand: o.brand || o['ブランド'], price: o.price || o['価格'], cat: o.category || o.cat || o['カテゴリ'],
      post: o.post_url || o.postUrl || o.post || o.instagram || o['投稿のURL'] || o['投稿URL'], amz: o.product_url || o.productUrl || o.amazon || o.url || o['商品のURL'] || o['商品URL'],
      memo: o.note || o.memo || o.comment || o['メモ'] || o['ひとことメモ'], src: o.source || o.src || o['出典'],
    }));
  }
  return text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^商品名\s*[|｜\t]/.test(l)).map(l => {
    const parts = l.split(/\s*[|｜\t]\s*/).map(s => s.trim()).filter(Boolean);
    const o = {}; const rest = [];
    parts.forEach(p => {
      if (/^https?:\/\//i.test(p)) { if (/instagram\.com|instagr\.am|threads\.net|x\.com|twitter\.com|tiktok\.com/i.test(p)) o.post = p; else if (!o.amz) o.amz = p; else o.post = o.post || p; }
      else if (!o.price && /^[¥￥]?\s?[\d,，.]+\s*(円|万円|千円)?(前後|〜|～)?$|^約?[\d,.]+\s*(円|万円|千円)/.test(p) && rest.length >= 1) o.price = p;
      else rest.push(p);
    });
    [o.name, o.brand] = rest; if (rest.length > 2) o.memo = rest.slice(2).join(' / ');
    if (rest[1] && !o.price && /^[¥￥]?[\d,]+円?$/.test(rest[1])) { o.price = rest[1]; o.brand = ''; }
    return o;
  });
}
/* 旅行・飲食 */
const CAT_ALIAS = [[/温泉|サウナ|銭湯|スパ/, '温泉&サウナ'], [/ホテル|旅館|宿|ゲストハウス/, 'ホテル'], [/イベント|祭|フェス|ライブ/, 'イベント'], [/自然|山|海|湖|滝|公園|キャンプ|絶景/, '自然'], [/飲食|カフェ|レストラン|食堂|居酒屋|ラーメン|バー|グルメ|ごはん|ランチ|ディナー|スイーツ|パン/, '飲食'], [/観光|名所|寺|神社|城|美術館|博物館/, '観光']];
const toCat = s => { s = String(s || '').trim(); if (!s) return ''; const e = TCATS.find(c => c.k === s); if (e) return e.k; const a = CAT_ALIAS.find(([re]) => re.test(s)); return a ? a[1] : ''; };
const toTags = v => (Array.isArray(v) ? v : String(v || '').split(/[、,，\s#]+/)).map(s => String(s).replace(/^#/, '').trim()).filter(Boolean).slice(0, 20);
const sortUrl = (u, o) => { if (/instagram\.com|instagr\.am|threads\.net|x\.com|twitter\.com|tiktok\.com|youtube\.com|youtu\.be/i.test(u)) o.post = o.post || u; else if (/google\.[a-z.]+\/maps|maps\.app\.goo\.gl|goo\.gl\/maps|maps\.google/i.test(u)) o.gmap = o.gmap || u; else o.url = o.url || u; };
function parsePlaceBulk(text) {
  text = text.trim(); if (!text) return [];
  if (/^[\[{]/.test(text)) {
    let j = JSON.parse(text); if (!Array.isArray(j)) j = j.items || j.places || [j];
    return j.map(o => ({
      name: o.name || o.title || o['名前'] || o['店名'], addr: o.address || o.addr || o.area || o['住所'] || o['エリア'], cat: o.category || o.cat || o['カテゴリ'],
      tags: o.tags || o['タグ'], post: o.post_url || o.postUrl || o.post || o.instagram || o['投稿のURL'], url: o.url || o.website || o.shop_url || o['お店のURL'],
      gmap: o.gmap_url || o.gmap || o.google_maps || o.map_url, memo: o.note || o.memo || o.comment || o['メモ'], src: o.source || o.src || o['出典'], list: o.list,
    }));
  }
  return text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !/^名前\s*[|｜\t]/.test(l)).map(l => {
    const o = {}, rest = [];
    l.split(/\s*[|｜\t]\s*/).map(s => s.trim()).filter(Boolean).forEach(p => /^https?:\/\//i.test(p) ? sortUrl(p, o) : rest.push(p));
    o.name = rest.shift(); o.addr = rest.shift() || '';
    const memo = [];
    rest.forEach(p => { if (!o.cat && toCat(p) && p.length <= 8) o.cat = toCat(p); else if (!o.tags && (/^#/.test(p))) o.tags = p; else memo.push(p); });
    if (memo.length && !o.tags && memo.length > 1 && memo[0].length <= 30 && /[、,，]/.test(memo[0])) o.tags = memo.shift();
    o.memo = memo.join(' / ');
    return o;
  });
}
/* メモの中に入ったURLを、投稿・公式サイト・地図の欄へ移す（muse がメモにURLを入れることがあるため） */
function pullUrls(r) {
  const urls = String(r.memo || '').match(/https?:\/\/[^\s　、，,)）」]+/g);
  if (!urls) return false;
  const o = { post: r.post, url: r.url, gmap: r.gmap };
  urls.forEach(u => sortUrl(u, o));
  let memo = String(r.memo);
  urls.forEach(u => { memo = memo.split(u).join(''); });
  memo = memo.replace(/(投稿|URL|url|リンク|link|出典)\s*[:：]?\s*(?=$|\n|\/|｜|\|)/g, '').replace(/[\s　]*[\/｜|]\s*$/g, '').replace(/^[\s　\/｜|]+/, '').replace(/[ \t　]{2,}/g, ' ').trim();
  Object.assign(r, { post: o.post || '', url: o.url || '', gmap: o.gmap || '', memo });
  return true;
}
function fixLinks() {
  let n = 0;
  recs('travel').forEach(r => { const c = { ...r }; if (pullUrls(c) && (c.post !== r.post || c.url !== r.url || c.gmap !== r.gmap || c.memo !== r.memo)) { put('travel', c); n++; } });
  recs('shop').filter(r => r.t === 'item' && !r.post).forEach(r => { const c = { ...r }; const urls = String(r.memo || '').match(/https?:\/\/[^\s　、，,)）」]+/g); if (!urls) return; const ig = urls.find(u => /instagram|instagr\.am|threads|tiktok|x\.com|twitter/i.test(u)); if (!ig) return; c.post = ig; c.memo = String(r.memo).split(ig).join('').trim(); put('shop', c); n++; });
  return n;
}
/* 公式サイトを Wikidata で探す（名前が合い、位置が20km以内のものだけ。1件ずつ間隔を空ける） */
let wdBusy = false;
const WD_TRIED = (() => { try { return JSON.parse(localStorage.getItem('hm_wd') || '{}'); } catch (e) { return {}; } })();
async function wdOfficial(p) {
  const q = String(p.name).replace(/[（(].*?[）)]/g, '').trim();
  const s = await (await fetch('https://www.wikidata.org/w/api.php?action=wbsearchentities&search=' + encodeURIComponent(q) + '&language=ja&uselang=ja&type=item&limit=5&format=json&origin=*')).json();
  const ids = (s.search || []).map(x => x.id); if (!ids.length) return '';
  await wait(1200);
  const e = (await (await fetch('https://www.wikidata.org/w/api.php?action=wbgetentities&ids=' + ids.join('|') + '&props=claims|labels|aliases&languages=ja&format=json&origin=*')).json()).entities || {};
  for (const id of ids) {
    const x = e[id] || {}, c = x.claims || {};
    const names = [(x.labels && x.labels.ja || {}).value, ...((x.aliases && x.aliases.ja) || []).map(a => a.value)].filter(Boolean).map(norm);
    if (!names.some(n => n === norm(q) || (n.length >= 3 && norm(q).includes(n)))) continue;
    const co = (((c.P625 || [])[0] || {}).mainsnak || {}).datavalue;
    if (p.lat != null && (!co || km(p, { lat: co.value.latitude, lng: co.value.longitude }) > 20)) continue;
    const u = (((c.P856 || [])[0] || {}).mainsnak || {}).datavalue;
    if (u && safeUrl(u.value)) return u.value;
  }
  return '';
}
async function findOfficial() {
  if (wdBusy) return; wdBusy = true;
  try {
    for (const p of recs('travel').filter(r => !r.url && !WD_TRIED[r.id])) {
      let u = '';
      try { u = await wdOfficial(p); } catch (e) { break; }
      WD_TRIED[p.id] = 1; localStorage.setItem('hm_wd', JSON.stringify(WD_TRIED));
      if (u) { const r = get('travel', p.id); if (r && !r.url) { put('travel', { ...r, url: u, urlAuto: 1 }); if (route() === 'travel') softRender(); } }
      await wait(1500);
    }
  } finally { wdBusy = false; }
}

function cleanPlace(o, ty) {
  const s = k => String(o[k] ?? '').trim().slice(0, 500);
  const gm = safeUrl(s('gmap'));
  const pos = gm ? parseGmap(gm) : null;
  const r = {
    name: s('name'), addr: s('addr'), cat: ty === 'food' ? '飲食' : toCat(o.cat) || '観光', tags: toTags(o.tags), post: safeUrl(s('post')), url: safeUrl(s('url')), gmap: gm,
    memo: s('memo'), src: s('src'), list: o.list === 'reg' ? 'reg' : 'want', lat: pos ? pos.lat : null, lng: pos ? pos.lng : null,
  };
  { const g = gIn(r.cat, s('cat')); if (g.length === 1) r.genre = g[0]; }
  pullUrls(r);
  if (r.gmap && r.lat == null) { const g = parseGmap(r.gmap); if (g) { r.lat = g.lat; r.lng = g.lng; } }
  return r;
}
function savePlace(o) {
  const k = norm(o.name) + '|' + norm(o.addr);
  const ex = recs('travel').find(r => norm(r.name) + '|' + norm(r.addr) === k || (!o.addr && norm(r.name) === norm(o.name)));
  const rec = { ...(ex || {}), ...o, id: ex ? ex.id : uid('p'), at: ex ? ex.at : Date.now(), tags: [...new Set([...(ex && ex.tags || []), ...o.tags])] };
  if (o.lat == null && ex) { rec.lat = ex.lat; rec.lng = ex.lng; }
  rec.pref = PREF_NAMES.findIndex((n, i) => i && rec.addr.includes(n)) > 0 ? PREF_NAMES.findIndex((n, i) => i && rec.addr.includes(n)) : (ex && ex.pref) || 0;
  put('travel', rec);
  return { rec, upd: !!ex };
}
const wait = ms => new Promise(r => setTimeout(r, ms));
let nomiAt = 0;
async function nominatim(q, ex = '', n = 5) {
  const w = 1100 - (Date.now() - nomiAt); if (w > 0) await wait(w);
  nomiAt = Date.now();
  const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&countrycodes=jp&limit=' + n + '&accept-language=ja&q=' + encodeURIComponent(q) + ex);
  return (await r.json()).map(x => ({ lat: +x.lat, lng: +x.lon, dn: x.display_name || '', nm: x.name || '', ty: x.type || '' }));
}
/* 位置を探す（間違った場所に打たないことを優先）
   - 住所に市区町村まであれば、国土地理院で住所の位置を出して基準にする（番地付きは3km、市区町村まで15km以内の候補だけ使う）
   - 住所が県名だけなら、候補がその県の中にあるかで確かめる（県庁の位置で代用はしない）
   - 名前で見つからなければ、基準の位置（市区町村以上の細かさのときだけ）を使う。どれもだめなら位置なし */
const prefIn = a => { const i = PREF_NAMES.findIndex((n, j) => j && (a || '').includes(n)); return i > 0 ? i : 0; };
const cityPart = a => (String(a || '').replace(/^(東京都|北海道|京都府|大阪府|.{2,3}県)/, '').match(/^.*?[市区町村]/) || [''])[0];
async function gsi(q, must) {
  const r = await fetch('https://msearch.gsi.go.jp/address-search/AddressSearch?q=' + encodeURIComponent(q));
  const j = (await r.json()).find(x => !must || (x.properties.title || '').includes(must));
  return j ? { lat: j.geometry.coordinates[1], lng: j.geometry.coordinates[0], dn: j.properties.title } : null;
}
async function geocode(name, addr) {
  addr = String(addr || '').trim();
  const P = prefIn(addr), city = cityPart(addr), fine = /\d/.test(addr);
  const area = !P && !city ? addr : '';   // 「渋谷」のようなエリア名だけ
  const pre = (addr.match(/^(東京都|北海道|京都府|大阪府|.{2,3}県)/) || [''])[0];
  let base = null;
  try {
    if (city) {
      const tries = [addr.replace(/[\s　]+/g, ''), addr.split(/[\s　,，]/)[0], addr.replace(/(\d+(?:[-－‐ー丁目番地号の]+\d+)*).*$/, '$1'), pre + city];
      for (const t of [...new Set(tries)]) { if (t && (base = await gsi(t, city))) break; }
    }
    const ok = async c => {
      if (!c) return false;
      if (city && c.dn && !c.dn.includes(city)) return false;
      if (base) return km(base, c) < (fine ? 2 : 6);
      if (P) return (await prefOf(c.lat, c.lng, '')) === P;
      if (area) return (c.dn || '').includes(area);
      return !addr; // 住所なしのときだけ名前の結果をそのまま使う
    };
    if (name) {
      for (const t of [addr ? name + ' ' + addr : '', city ? name + ' ' + city : '', name]) {
        if (!t) continue;
        for (const c of await nominatim(t)) if (await ok(c)) return { lat: c.lat, lng: c.lng, q: 'name' };
      }
      const g = await gsi(name, PREF_NAMES[P] || '');   // 地名（島・温泉地など）は国土地理院でも探す
      if (await ok(g)) return { lat: g.lat, lng: g.lng, q: 'name' };
    }
  } catch (e) { }
  return base ? { lat: base.lat, lng: base.lng, q: 'addr' } : null;
}
async function locatePlaces(ids) {
  let found = 0;
  for (const id of ids) {
    const r = get('travel', id); if (!r) continue;
    if (r.lat == null) { const p = await geocode(r.name, r.addr); if (p) { r.lat = p.lat; r.lng = p.lng; r.geoQ = p.q; } }
    if (r.lat != null) { found++; if (!r.pref) r.pref = await prefOf(r.lat, r.lng, r.addr); put('travel', { ...r }); }
  }
  return found;
}
async function museSaved(n, upd, ids, more = '') {
  const r = $('#muse-result');
  const head = `保存しました：${n}件（新規${n - upd}・更新${upd}）。${more}`;
  r.dataset.status = 'ok'; r.dataset.count = n; r.dataset.done = 'no';
  renderMuseRecent();
  let loc = '';
  if (ids) {
    r.textContent = head + '位置を確認中…';
    const f = await locatePlaces(ids);
    loc = `位置がわかった ${f}/${ids.length}件。` + (f < ids.length ? '（わからない分は旅行の画面で編集して位置を入れられます）' : '');
    renderMuseRecent();
  }
  r.textContent = head + loc + '同期中…';
  const ok = await sync();
  r.textContent = head + loc + (ok ? 'スマホとPCで共有済み。' : pass ? '端末に保存済み（通信できしだい自動で送ります）。' : 'この端末に保存済み（ログインすると共有されます）。');
  r.dataset.synced = ok ? 'yes' : 'no'; r.dataset.done = 'yes';
}

/* ===== 料理 ===== */
const todayRecipe = () => RECIPES[hashStr(today()) % RECIPES.length];
const tipOfDay = () => HEALTH_TIPS[hashStr('t' + today()) % HEALTH_TIPS.length];
/* 1週間の献立（日曜はじまり。チェックは週ごとに保存） */
const weekStart = () => addD(today(), -pd(today()).getDay());
/* 献立は4週で入れ替わる（WEEK_PLANS は data.js）。2026/12/13（日）の週を第1週として数える */
const PLAN_EPOCH = '2026-12-13';
const planNo = ws => { const n = WEEK_PLANS.length, k = Math.round((pd(ws) - pd(PLAN_EPOCH)) / 864e5 / 7); return ((k % n) + n) % n; };
const planOf = ws => tkPlan(ws, WEEK_PLANS[planNo(ws)]);   // 本人が特売から入れ替えた料理を重ねる（deal.js）
const viewWs = () => addD(weekStart(), (S.foodWk || 0) * 7);   // 今週／来週の切り替え
const todayMeals = () => planOf(weekStart()).meals.filter(m => m.d === pd(today()).getDay());
const mealDone = (ws, i) => !!(get('food', `meal:${ws}:${i}`) || {}).on;
// 20261222c 夜に「今日の献立は？」（作った／外で食べた／作らなかった）。料理のデータに cook:日付 で保存
const cookAns = d => (get('food', `cook:${d}`) || {}).v || '';
const dinnerOf = d => { const ws = addD(d, -pd(d).getDay()), pl = planOf(ws); const i = pl.meals.findIndex(m => m.d === pd(d).getDay() && /夜|夕/.test(m.t)); return i < 0 ? null : { ws, i, m: pl.meals[i] }; };
function cookAskHtml() {
  const d = lifeDay(), x = dinnerOf(d); if (!x || mealDone(x.ws, x.i) || cookAns(d)) return '';
  return `<div class="ntp ntcook"><div class="ntk">${d === today() ? '今日の献立は？' : `${mdS(d)}（${WD_JP[pd(d).getDay()]}）の夕食は？`}</div><div class="ntr na">${IC.chef}<span>予定は「${esc(String(x.m.dish[0] || ''))}」</span></div>
    <div class="row hxbtn">${[['made', '作った'], ['out', '外で食べた'], ['none', '作らなかった']].map(([v, l]) => `<button class="btn sm${v === 'made' ? ' pri' : ''}" data-act="cookAns" data-v="${v}">${l}</button>`).join('')}</div></div>`;
}
/* ===== インスタ（muse）で受け取ったレシピのストック → 献立に入れる ===== */
const HP_RE = /鶏むね|むね肉|胸肉|ささみ|ササミ|卵|たまご|玉子|豆腐|納豆|ツナ|鮭|サーモン|さば|サバ|鯖|高たんぱく|高タンパク|たんぱく質|タンパク質|プロテイン|オートミール|ヨーグルト|ヒレ|赤身|えび|エビ|海老|いか|イカ|たこ|タコ|厚揚げ|油揚げ|大豆|チーズ|ブロッコリー/;
const QK_RE = /時短|レンジ|爆速|簡単|ズボラ|洗い物|1分|3分|5分|10分|ワンパン|フライパン1つ/;
const rcpMin = r => { const m = String(r.min || '').match(/\d+/); return m ? +m[0] : null; };
const rcpTags = r => {
  const own = toTags(r.tags || ''), s = [r.name, r.ing, r.memo, r.tags].join(' '), t = [];
  if (own.some(x => /たんぱく|タンパク|プロテイン/.test(x)) || HP_RE.test(s)) t.push('高たんぱく');
  const mn = rcpMin(r); if (own.some(x => /時短|簡単/.test(x)) || (mn != null && mn <= 15) || QK_RE.test(s)) t.push('時短');
  return t;
};
const planAdds = ws => recs('food').filter(r => r.t === 'plan' && r.ws === ws && get('food', r.rid));
const ingLines = r => String(r.ing || '').split(/\r?\n|、|,/).map(s => s.replace(/^[\s・\-*●○◯]+/, '').trim()).filter(Boolean).slice(0, 20);
function stockHtml(ws) {
  const all = museRecipes(), f = S.stF || '';
  const inWk = new Set(planAdds(ws).map(a => a.rid));
  const list = all.filter(r => !f || rcpTags(r).includes(f));
  const chip = (v, l) => `<button class="chip ${f === v ? 'on' : ''}" data-act="stF" data-v="${v}">${l}</button>`;
  return `<div class="sec"><h3>レシピのストック（${all.length}）</h3><a class="lnk" href="#muse?type=recipe">museで追加 ›</a></div>
  ${all.length ? `<div class="chips sm" style="margin-top:0">${chip('', 'すべて')}${chip('高たんぱく', '高たんぱく')}${chip('時短', '時短')}</div>
  <div class="card">${list.length ? list.slice(0, 30).map(r => `<button class="stk" data-act="stockOpen" data-id="${esc(r.id)}"><span class="m"><b>${esc(r.name)}</b><span class="muted">${[r.min ? '約' + esc(r.min) : '', ...rcpTags(r), museKey(r) ? `「${esc(MEAL_RECIPES[museKey(r)].name)}」の作り方にも` : ''].filter(Boolean).join(' · ')}</span></span>${inWk.has(r.id) ? '<span class="tag">この週に入れた</span>' : '<span class="tag pl">＋献立</span>'}</button>`).join('') : '<div class="empty">この条件のレシピはまだありません</div>'}</div>`
  : `<div class="card"><div class="empty" style="line-height:1.7">インスタで見つけたレシピ（それうま など）を muse で「料理（レシピ）」として送ると、ここにたまります。<br>「＋献立」でこの週の好きな日に入れられ、材料は買い物リストに入ります。</div></div>`}`;
}
function stockSheet(id) {
  const r = get('food', id); if (!r) return;
  const ws = viewWs(), adds = planAdds(ws).filter(a => a.rid === id);
  const tg = rcpTags(r);
  openSheet(`<h2>${esc(r.name)}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  ${tg.length ? `<div class="row" style="gap:6px;margin-bottom:6px">${tg.map(t => `<span class="tag">${t}</span>`).join('')}</div>` : ''}
  <div class="card" style="margin:0 0 12px"><div class="pad"><div style="font-weight:700;margin-bottom:6px">${S.foodWk ? '来週' : '今週'}の献立に入れる（${md(ws)}〜）</div>
    ${adds.length ? `<div class="muted" style="margin-bottom:6px">入れた日：${adds.map(a => `${WD[a.d]}曜${a.tm === '昼' ? '昼' : '夜'}`).join('・')}</div>` : ''}
    <div class="row"><select id="stDay" aria-label="曜日">${[0, 1, 2, 3, 4, 5, 6].map(d => `<option value="${d}" ${d === (S.foodWk ? 0 : pd(today()).getDay()) ? 'selected' : ''}>${WD[d]}曜 ${md(addD(ws, d))}</option>`).join('')}</select>
    <select id="stTm" aria-label="昼か夜"><option value="夜" selected>夜</option><option value="昼">昼</option></select>
    <button class="btn sm pri" data-act="stockAdd" data-id="${esc(id)}">入れる</button></div>
    ${ingLines(r).length ? '<div class="muted" style="margin-top:6px">材料はこの週の買い物リストに入ります。</div>' : '<div class="muted" style="margin-top:6px">材料が登録されていないので、買い物リストには入りません。</div>'}</div></div>
  ${museRecipeHtml(r)}`);
}
/* ===== 日曜の買い出しリスト：献立の材料＋ストックのレシピの材料をまとめ、同じ材料は数量を合計する ===== */
const SEAS_RE = /^(しょうゆ|醤油|うすくちしょうゆ|みりん|砂糖|塩|こしょう|胡椒|塩こしょう|塩コショウ|酒|料理酒|サラダ油|油|ごま油|オリーブオイル|オリーブ油|味噌|みそ|片栗粉|小麦粉|薄力粉|だし|顆粒だし|和風だし|ほんだし|鶏がら.*|コンソメ.*|めんつゆ.*|白だし|水|お湯|湯|ケチャップ|ソース|中濃ソース|ウスターソース|マヨネーズ|酢|ポン酢|豆板醤|甜麺醤|オイスターソース|はちみつ|レモン汁|おろし生姜|おろししょうが|生姜チューブ|おろしにんにく|にんにくチューブ|チューブ.*|白ごま|いりごま|ごま|かつお節|粉チーズ|カレー粉|一味|七味|ラー油|ごはん|ご飯|米|白米)$/;
const ING_ALIAS = { '鶏もも肉': '鶏もも', 'とりもも': '鶏もも', 'とりもも肉': '鶏もも', '鶏むね肉': '鶏むね', '鶏胸肉': '鶏むね', 'むね肉': '鶏むね', '鶏むね': '鶏むね', '豚こま肉': '豚こま', '豚こま切れ肉': '豚こま', '豚こま切れ': '豚こま', '豚小間': '豚こま',
  'ひき肉': '合いびき肉', '合挽き肉': '合いびき肉', '合びき肉': '合いびき肉', '合い挽き肉': '合いびき肉', '生鮭': '鮭', '生さけ': '鮭', 'さけ': '鮭', 'サーモン': '鮭',
  'たまねぎ': '玉ねぎ', 'タマネギ': '玉ねぎ', '玉葱': '玉ねぎ', '人参': 'にんじん', 'ニンジン': 'にんじん', 'ねぎ': '長ねぎ', '長葱': '長ねぎ', 'ネギ': '長ねぎ', 'たまご': '卵', '玉子': '卵', '溶き卵': '卵',
  '豆腐': '絹豆腐', '絹ごし豆腐': '絹豆腐', 'ジャガイモ': 'じゃがいも', 'じゃが芋': 'じゃがいも', '馬鈴薯': 'じゃがいも', 'きゃべつ': 'キャベツ', 'しめじ': 'しめじ', 'ぶなしめじ': 'しめじ', 'ほうれんそう': 'ほうれん草',
  'トマト水煮缶': 'トマト缶', 'カットトマト缶': 'トマト缶', 'ホールトマト缶': 'トマト缶', '冷凍うどん': '冷凍うどん', 'うどん': '冷凍うどん', 'スパゲッティ': 'パスタ', 'スパゲティ': 'パスタ', '生姜': 'しょうが', 'ショウガ': 'しょうが' };
const kHira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
const ingName = s => { const n = String(s || '').replace(/[（(][^）)]*[）)]/g, '').replace(/[\s　]+/g, '').replace(/^(お好みで|あれば|好みの)/, '').trim(); return ING_ALIAS[n] || n; };
const ingKey = s => kHira(ingName(s));
const U_NORM = { 'グラム': 'g', 'kg': 'kg', 'cc': 'ml', 'mL': 'ml', '切': '切れ', '個分': '個', '玉分': '玉' };
const COUNT_U = /^(個|本|枚|束|パック|玉|丁|切れ|袋|缶|片|株|尾|房|かけ|)$/;
const ING_Q = /^(.*?)[\s　]*(?:約)?(\d+(?:\.\d+)?(?:\/\d+)?|半)\s*(g|グラム|kg|ml|mL|cc|個分|個|本|枚|束|パック|玉分|玉|丁|切れ|切|袋|缶|片|株|尾|房|かけ)?$/;
const numOf = s => s === '半' ? .5 : s.includes('/') ? s.split('/').reduce((a, b) => +a / +b) : +s;
/* 「鶏むね肉1枚」「玉ねぎ 1/2個」「豚こま200g（約）」→ { name, n, u }。量がなければ n=null */
function ingParse(line) {
  let s = String(line || '').replace(/[（(][^）)]*[）)]\s*$/, '').trim();
  if (/大さじ|小さじ|少々|適量|適宜|ひとつまみ|お好み/.test(s)) return { name: s.replace(/[\s　]*各?[\s　]*(大さじ|小さじ|少々|適量|適宜|ひとつまみ|お好みで?).*$/, ''), seas: true };
  const m = s.match(ING_Q);
  if (!m || !m[1].trim()) return { name: s, n: null, u: '' };
  let u = U_NORM[m[3]] || m[3] || '', n = numOf(m[2]);
  if (u === 'kg') { u = 'g'; n *= 1000; }
  return { name: m[1].replace(/[\s　]*各$/, '').trim(), n, u };
}
const fracStr = x => { const w = Math.floor(x + 1e-9), f = x - w; if (f < 1e-6) return String(w);
  for (const d of [2, 3, 4]) { const k = Math.round(f * d); if (Math.abs(f - k / d) < 0.02) return (w ? w + 'と' : '') + `${k}/${d}`; } return (Math.round(x * 10) / 10).toString(); };
const ING_CAT = [['肉・魚', /肉|鶏|豚|牛|ひき|鮭|さけ|さば|サバ|鯖|ツナ|えび|エビ|海老|ベーコン|ハム|ソーセージ|ウインナー|魚|たら|タラ|いか|イカ|たこ|タコ|あさり|しらす|ちくわ/],
  ['野菜', /キャベツ|玉ねぎ|にんじん|じゃがいも|もやし|ほうれん草|小松菜|しめじ|えのき|まいたけ|しいたけ|エリンギ|きのこ|ねぎ|トマト$|ミニトマト|ブロッコリー|ピーマン|なす|ナス|大根|白菜|レタス|きゅうり|かぼちゃ|さつまいも|ごぼう|れんこん|ニラ|にら|水菜|アボカド|しょうが|にんにく|大葉|豆苗|オクラ|パプリカ|ズッキーニ|レモン/]];
const ingCat = n => (ING_CAT.find(([, re]) => re.test(n)) || ['その他'])[0];
/* 週の買い物リストを作る：献立の買い物リスト（すでに1週間分をまとめた量）を土台に、ストックから入れたレシピの材料を足す */
// 20261222c 夜に予定（外食など）がある日の夕食と、その材料
const busyDin = (ws, plan) => plan.meals.filter(m => /夜|夕/.test(m.t)).map(m => ({ m, d: m.d, o: (eatOut(addD(ws, m.d)) || {}).t })).filter(x => x.o);
function busyIng(ws, plan, name) {
  const core = String(name || '').replace(/^生/, '').replace(/の切り?身$/, '').replace(/[（(].*$/, '').trim(); if (core.length < 2) return '';
  const tx = m => [...(m.dish || []), m.q || '', m.note || ''].join(' ');
  const B = busyDin(ws, plan).filter(b => tx(b.m).includes(core)); if (!B.length) return '';
  const other = plan.meals.some(m => !B.some(b => b.m === m) && tx(m).includes(core));
  return `${B.map(b => WD[b.d]).join('・')}の夜は予定あり${other ? '（ほかの日にも使う）' : '：この日の分だけなら要らないかも'}`;
}
function weekShop(ws, plan, adds) {
  const map = new Map(), order = [], seas = new Map();
  plan.shop.forEach(([g, xs], gi) => xs.forEach((x0, i) => {   // x0 は文字、または入れ替えで変わった { x, n, k }（deal.js）
    const x = x0.x || x0, p = ingParse(x), k = ingKey(p.name);
    const it = { k, g, name: p.name, base: x, sw: x0.n || '', id: x0.k ? `buy:${ws}:s:${x0.k}` : `buy:${ws}:${gi}-${i}`, q: {}, nq: p.n == null, from: [] };
    if (p.n != null) it.q[p.u] = p.n;
    map.set(k, it); order.push(it);
  }));
  adds.forEach(a => { const r = get('food', a.rid); if (!r) return;
    const who = `${WD[a.d]}${a.tm === '昼' ? '昼' : '夜'}：${r.name}`;
    ingLines(r).forEach(line => {
      const p = ingParse(line);
      if (p.seas || SEAS_RE.test(ingName(p.name))) { p.name.split('・').map(ingName).filter(Boolean).forEach(n => seas.set(kHira(n), n)); return; }
      const k = ingKey(p.name); if (!k) return;
      let it = map.get(k);
      if (!it) { it = { k, g: ingCat(ingName(p.name)), name: ingName(p.name), base: '', id: `buy:${ws}:n:${k}`, q: {}, nq: false, from: [], add: true }; map.set(k, it); order.push(it); }
      if (p.n != null) it.q[p.u] = (it.q[p.u] || 0) + p.n; else if (!it.base) it.nq = true;
      it.from.push(who + (p.n != null ? ` ${fracStr(p.n)}${p.u}` : ''));
    });
  });
  order.forEach(it => {
    if (!it.from.length) { it.text = it.base; it.note = it.sw || ''; return; }
    const parts = Object.entries(it.q).map(([u, n]) => COUNT_U.test(u) && n % 1 > 1e-6 ? `${Math.ceil(n - 1e-9)}${u}` : `${fracStr(n)}${u}`);
    const exact = Object.entries(it.q).filter(([u, n]) => COUNT_U.test(u) && n % 1 > 1e-6).map(([u, n]) => `使うのは${fracStr(n)}${u}`);
    it.text = it.nq && it.base ? `${it.base}${parts.length ? '＋' + parts.join('＋') : ''}` : `${it.name} ${parts.join('＋')}`.trim();
    it.note = [it.base ? `献立の分（${it.base.replace(it.name, '').trim() || '量の指定なし'}）` : '', ...it.from].filter(Boolean).join('＋') + (exact.length ? `。${exact.join('・')}` : '');
  });
  const groups = [];
  ['肉・魚', '野菜', 'その他'].concat([...new Set(order.map(it => it.g))]).forEach(g => { if (groups.some(x => x.g === g)) return; const xs = order.filter(it => it.g === g); if (xs.length) groups.push({ g, xs }); });
  return { groups, items: order, seas: [...seas.values()].filter(n => n && !order.some(it => it.k === ingKey(n))) };
}
/* チェックした時の量（q）と今の量が違えば、増えた分を買っていないのでチェックを外して見せる */
const buyOn = it => { const r = get('food', it.id) || {}; return !!r.on && (!r.q || r.q === it.text); };
const buyChanged = it => { const r = get('food', it.id) || {}; return !!r.on && r.q && r.q !== it.text ? r.q : ''; };
/* 献立の日ごとの栄養（推定）と、主菜の続き。警告は 'cfg:nutwarn' がオンのときだけ（初めはオフ） */
const PROT = [['鶏', /鶏|ささみ|手羽/], ['豚', /豚/], ['牛', /牛/], ['ひき肉', /ひき肉|合いびき/], ['魚', /鮭|さけ|さば|サバ|鯖|ぶり|ブリ|たら|白身魚|魚|ツナ|えび|エビ/], ['卵', /^卵|たまご|玉子/], ['豆腐', /豆腐/]];
const protOf = m => {
  const r = MEAL_RECIPES[(m.rs || [])[0]], names = r ? r.ing.map(x => x[0]) : [];
  for (const n of [...names, m.dish[0]]) { const h = PROT.find(([, re]) => re.test(n)); if (h) return h[0]; }
  return '';
};
const nutWarn = () => !!(get('food', 'cfg:nutwarn') || {}).on;
function dayNutInfo(plan) {
  const D = [0, 1, 2, 3, 4, 5, 6].map(d => {
    const ms = plan.meals.map((m, i) => ({ m, i })).filter(x => x.m.d === d), ns = ms.map(x => mealNut(x.m)).filter(Boolean);
    return { d, n: ms.length, kcal: ns.reduce((a, x) => a + x.kcal, 0), p: ns.reduce((a, x) => a + x.p, 0), prot: [...new Set(ms.map(x => protOf(x.m)).filter(Boolean))], ms };
  });
  D.forEach((x, k) => { const pv = D[k - 1]; x.rep = pv ? x.prot.filter(c => pv.prot.includes(c)) : []; });
  const seq = plan.meals.map((m, i) => ({ m, i })).sort((a, b) => a.m.d - b.m.d || (a.m.t === '昼' ? -1 : 1));
  const same = new Set(); seq.forEach((x, k) => { const pv = seq[k - 1]; if (pv && (x.m.rs || [])[0] && (x.m.rs || [])[0] === (pv.m.rs || [])[0]) same.add(x.i); });
  return { D, same };
}
function weekView() {
  const now = !S.foodWk, ws = viewWs(), plan = planOf(ws), td = now ? pd(today()).getDay() : -1;
  const adds = planAdds(ws);
  const SH = weekShop(ws, plan, adds), items = SH.items;
  const got = items.filter(buyOn).length;
  const tm = todayMeals();
  const recipe = m => m.r ? RECIPES.find(r => r.id === m.r) : null;
  const meal = (m, i) => {
    const done = mealDone(ws, i), rc = recipe(m);
    return `<div class="ml ${done ? 'done' : ''}"><span class="mt ${m.t === '昼' ? 'lu' : 'di'}">${m.t}</span><div class="m">
      ${m.dish.map((d, k) => `<div class="dn">${esc(d)}${!k && NI.same.has(i) ? ' <i class="pt rep">前の食事と同じ料理</i>' : ''}</div>`).join('')}${m.note ? `<div class="muted">※ ${esc(m.note)}</div>` : ''}
      <div class="row" style="margin-top:6px;gap:6px">${m.rs ? `<button class="btn sm pri" data-act="openMeal" data-i="${i}">${IC.chef}作り方${mealSo(m) ? '<span class="so">それうま</span>' : ''}${museFor(m).length ? `<span class="so">インスタ${museFor(m).length}</span>` : ''}</button>` : rc ? `<button class="btn sm" data-act="openRecipe" data-id="${rc.id}">${IC.chef}作り方</button>` : m.rid ? `<button class="btn sm pri" data-act="stockOpen" data-id="${esc(m.rid)}">${IC.chef}作り方</button>` : ''}
      <a class="btn sm" href="https://www.kurashiru.com/search?query=${encodeURIComponent(m.q || m.dish[0])}" target="_blank" rel="noopener">${IC.search}レシピを探す</a>
      ${now ? `<label class="btn sm ${done ? 'pri' : ''}" style="cursor:pointer"><input type="checkbox" data-meal="${i}" ${done ? 'checked' : ''} style="width:auto;margin:0">作った</label>` : ''}${m.sw && !done ? `<button class="btn sm" data-act="tkUndo" data-ws="${ws}" data-i="${i}">元の献立に戻す</button>` : ''}</div></div></div>`;
  };
  const addMeal = a => { const r = get('food', a.rid), done = !!a.on;
    return `<div class="ml ${done ? 'done' : ''}"><span class="mt ${a.tm === '昼' ? 'lu' : 'di'}">${a.tm === '昼' ? '昼' : '夜'}</span><div class="m"><div class="dn">${esc(r.name)} <span class="tag">ストック</span></div>
      <div class="row" style="margin-top:6px;gap:6px"><button class="btn sm pri" data-act="stockOpen" data-id="${esc(r.id)}">${IC.chef}作り方</button>
      ${now ? `<label class="btn sm ${done ? 'pri' : ''}" style="cursor:pointer"><input type="checkbox" data-padd="${esc(a.id)}" ${done ? 'checked' : ''} style="width:auto;margin:0">作った</label>` : ''}
      <button class="btn sm" data-act="stockDel" data-id="${esc(a.id)}">外す</button></div></div></div>`; };
  const NI = dayNutInfo(plan), warn = nutWarn();
  const days = [0, 1, 2, 3, 4, 5, 6].map(d => {
    const ms = plan.meals.map((m, i) => [m, i]).filter(([m]) => m.d === d), x = NI.D[d];
    const low = warn && x.n && x.p / x.n < 20, rep = x.rep.length;
    return `<div class="dy ${d === td ? 'today' : ''}" id="day-${d}"><div class="dh"><b>${WD[d]}</b><span>${md(addD(ws, d))}</span>${d === td ? '<em>今日</em>' : ''}${d === 0 ? '<em class="buy">買い出し</em>' : ''}${(() => { const o = eatOut(addD(ws, d)); return o ? `<em class="eout">夜は予定あり：${esc(o.t.slice(0, 14))}${o.tm ? ' ' + o.tm : ''}</em>` : ''; })()}</div>
      ${x.n ? `<div class="dnut"><span class="num">約${(Math.round(x.kcal / 10) * 10).toLocaleString()}kcal</span><span class="num ${low ? 'warn' : ''}">たんぱく質 約${Math.round(x.p)}g</span><span class="muted">${x.n === 1 ? '夜' : '昼・夜'}の${x.n}食</span>${x.prot.map(c => `<i class="pt ${x.rep.includes(c) ? 'rep' : ''} ${warn && x.rep.includes(c) ? 'warn' : ''}">${c}${x.rep.includes(c) ? '<b>続</b>' : ''}</i>`).join('')}</div>` : ''}
      ${ms.map(([m, i]) => meal(m, i)).join('')}${adds.filter(a => a.d === d).sort((a, b) => a.tm.localeCompare(b.tm)).map(addMeal).join('')}</div>`;
  }).join('');
  const buyRow = (it, sale) => {
    const on = buyOn(it), ch = buyChanged(it), bz = busyIng(ws, plan, it.name);
    return `<label class="ck ${on ? 'on' : ''}"><input type="checkbox" data-buy="${esc(it.id)}" data-q="${esc(it.text)}" ${on ? 'checked' : ''}><span>${esc(it.text)}${it.add ? ' <i class="tag pl">ストック</i>' : ''}${it.note ? `<small class="bn">${esc(it.note)}</small>` : ''}${sale}${bz ? `<small class="bn beo">${esc(bz)}</small>` : ''}${ch ? `<small class="bn ch">チェックの後に量が変わりました（前：${esc(ch)}）</small>` : ''}</span></label>`;
  };
  const BL = tkBuyList(SH, ws, buyRow);   // 店ごと／種類ごと（deal.js）
  const wkSeg = `<div class="seg" style="margin-top:12px">${[[0, '今週'], [1, '来週']].map(([k, l]) => `<button data-act="foodWk" data-v="${k}" class="${(S.foodWk || 0) === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  return wkSeg + `<div class="hero2"><div class="l">${now ? 'THIS WEEK' : 'NEXT WEEK'} · ${md(ws)}〜${md(addD(ws, 6))} · 第${planNo(ws) + 1}週の献立</div>
    <h2>${now ? (tm.length ? tm.map(m => `${m.t === '昼' ? '昼' : '夜'}：${esc(m.dish[0])}`).join('<br>') : '今日の献立はありません') : `来週の日曜に買い出し<br>${esc(plan.meals[0].dish[0])}から`}</h2>
    <div class="row"><span class="tag">平日は夜・土日は昼と夜</span><span class="tag">日曜に買い出し</span><span class="tag">1人分</span><span class="tag">4週で入れ替わり</span></div></div>
  <p class="muted" style="margin:8px 16px 0">献立は4週間で入れ替わります（同じ料理は4週に1回）。作り方とリンクは、それでも、美味いもん。・クラシル・デリッシュキッチンから。</p>
  ${tkEntry(ws)}
  <div class="sec" id="buyHd"><h3>買い物リスト ${got}/${items.length}</h3>${got ? '<button class="lnk" data-act="buyReset">チェックを外す</button>' : ''}</div>
  <div class="prog" id="buyPb" style="margin-top:0;margin-bottom:10px"><i style="width:${got / items.length * 100}%"></i></div>
  ${(() => { const B = busyDin(ws, plan); return B.length ? `<p class="muted beo0" style="margin:0 16px 8px">${B.map(b => `${WD[b.d]}の夜は予定あり（${esc(b.o.slice(0, 12))}）`).join('・')}。その日の夕食の材料に印を付けました。買う量を減らすかどうか決められます。</p>` : ''; })()}
  ${BL.seg}<div class="card" id="buyList">${BL.html}${SH.seas.length ? `<div class="bg2">調味料など（家にあるか確認）</div><div class="bseas">${SH.seas.map(esc).join('・')}</div>` : ''}</div>
  <p class="muted" style="margin:8px 16px 0">今週の献立と、ストックから入れたレシピの材料をまとめています。同じ材料は数量を合計し、個・本などは切り上げて表示します。</p>
  ${plan.tip ? `<p class="muted" style="margin:8px 16px 0">冷凍のメモ：${esc(plan.tip)}</p>` : ''}
  <div class="sec"><h3>献立</h3><a class="lnk" href="#review">週のまとめ ›</a></div>
  <p class="muted" style="margin:0 16px 8px;font-size:12px;line-height:1.6">日ごとの kcal・たんぱく質は献立の分だけの推定です（朝ごはん・間食は入りません。主食のない食事はごはん150gを足しています）。「続」は前の日と同じ主な食材、「前の食事と同じ料理」は続けて同じ料理の印です。</p>
  <div class="card">${days}</div>
  <label class="nwsw"><input type="checkbox" data-nutwarn ${warn ? 'checked' : ''}><span><b>栄養の警告を表示する</b><span class="muted">今はオフ。オンにすると、たんぱく質が1食20g未満の日と、続いている食材を色で知らせます（一人暮らしを始めたら）。</span></span></label>
  ${stockHtml(ws)}`;
}
/* 献立の料理ごとの、はじめてでも作れる作り方（MEAL_RECIPES は data.js）＋ muse が受け取ったレシピ */
const okUrl = u => /^https?:\/\/[^\s"'<>]+$/i.test(String(u || '').trim()) ? String(u).trim() : '';
const mealSo = m => (m.rs || []).some(k => (MEAL_RECIPES[k].links || []).some(l => l.so));
const museRecipes = () => recs('food').filter(r => r.t === 'recipe').sort((a, b) => (b.at || 0) - (a.at || 0));
/* 受け取ったレシピがどの料理の分か：「どの料理に付けるか」が選ばれていればそれ、なければ料理名と料理のキーワードで判断 */
const museKey = r => {
  if (r.meal && MEAL_RECIPES[r.meal]) return r.meal;
  const n = norm(r.name);
  if (!n) return '';
  let best = '', len = 0;   // いちばん長く一致したキーワードの料理（「カレーうどん」は「カレー」より優先）
  Object.entries(MEAL_RECIPES).forEach(([k, mr]) => mr.kw.forEach(w => { const x = norm(w); if ((n.includes(x) || x.includes(n)) && x.length > len) { best = k; len = x.length; } }));
  return best;
};
const museFor = m => { const ks = m.rs || []; return museRecipes().filter(r => ks.includes(museKey(r))); };
const linkRow = l => { const u = okUrl(l.u); return u ? `<a class="lk1" href="${esc(u)}" target="_blank" rel="noopener"><b>${l.k === 'yt' ? '動画' : l.k === 'ig' ? 'インスタ' : 'ページ'}</b>${l.so ? '<span class="so">それうま</span>' : ''}<span>${esc(l.t)}</span>${IC.ext}</a>` : ''; };
const museRecipeHtml = r => {
  const ls = [r.post && { k: 'ig', so: /sore_uma|それでも/.test(r.src + r.post), t: '投稿を開く', u: r.post }, r.video && { k: 'yt', so: /sore_uma|それでも/.test(r.src + r.video), t: '動画を開く', u: r.video }, r.page && { k: 'page', t: 'レシピのページを開く', u: r.page }].filter(Boolean);
  return `<div class="mu"><div class="mut"><b>${esc(r.name)}</b>${r.min ? `<span class="muted">約${esc(r.min)}</span>` : ''}</div>
    ${r.src ? `<div class="muted">出典：${esc(r.src)}</div>` : ''}
    ${r.ing ? `<div class="mh">材料</div><div class="pre">${esc(r.ing)}</div>${rbuyHtml('u:' + r.id, ingLines(r), r.name)}` : ''}
    ${r.steps ? `<div class="mh">作り方</div><div class="pre">${esc(r.steps)}</div>` : ''}
    ${r.memo ? `<div class="muted" style="margin-top:6px">${esc(r.memo)}</div>` : ''}
    <div class="lks">${ls.map(linkRow).join('')}</div>
    <button class="lnk" data-act="delMuseRecipe" data-id="${esc(r.id)}" style="margin-top:6px;color:var(--sub)">このレシピを消す</button></div>`;
};
/* ===== 料理カードの買い物リスト：材料から自動で作る。調味料は「家にあるか確認」に分ける。
   チェック（買った・家にある）は料理の 'rbuy:'+カードのキー に保存して同期する */
const RB_PANTRY = /^(マヨ|青のり|からし|わさび|練りわさび|粒マスタード|マスタード|ゆずこしょう|黒こしょう|粗びきこしょう|ブラックペッパー|ドライパセリ|刻みのり|一味唐辛子|七味唐辛子|ナンプラー|バルサミコ酢)$/;
function rbuyItems(lines) {
  const out = [], seas = [], seen = new Set();
  lines.forEach(L => {
    const [line, nm0, qty0] = Array.isArray(L) ? [L[0] + (L[1] || ''), L[0], L[1] || ''] : [L, null, null];
    const p = ingParse(nm0 ? nm0 + ' ' + (/大さじ|小さじ|少々|適量|適宜|ひとつまみ|お好み/.test(qty0) ? qty0 : '1') : line);
    const nm = ingName(nm0 || p.name);
    if (!nm || /^(水|お湯|湯)$/.test(nm)) return;
    const isS = x => SEAS_RE.test(x) || RB_PANTRY.test(x), addS = x => { if (!seas.includes(x)) seas.push(x); };
    if (p.seas || isS(nm)) { nm.split('・').map(ingName).filter(Boolean).forEach(addS); return; }
    const parts = p.n == null && nm.includes('・') ? nm.split('・').map(ingName).filter(Boolean) : [nm];
    parts.forEach(x => { if (parts.length > 1 && isS(x)) return addS(x); const k = ingKey(x); if (seen.has(k)) return; seen.add(k);
      out.push({ k, t: parts.length > 1 ? x : nm0 ? `${nm0} ${qty0}`.trim() : line, g: ingCat(x) }); });
  });
  const G = ['肉・魚', '野菜', 'その他'];
  return { items: out.sort((a, b) => G.indexOf(a.g) - G.indexOf(b.g)), seas };
}
const rbuyOn = key => (get('food', 'rbuy:' + key) || {}).on || {};
function rbuyHtml(key, lines, name) {
  const { items, seas } = rbuyItems(lines); if (!items.length && !seas.length) return '';
  const on = rbuyOn(key), left = items.filter(x => !on[x.k]).length;
  return `<div class="rbuy" data-key="${esc(key)}" data-name="${esc(name || '')}"><div class="rbh"><b>${IC.cart}買い物リスト</b><span class="muted rbn">${items.length ? `買うもの ${left}/${items.length}` : ''}</span></div>
    ${items.map(x => `<button type="button" class="rbi${on[x.k] ? ' on' : ''}" data-act="rbuy" data-k="${esc(x.k)}" aria-pressed="${!!on[x.k]}"><span class="rck">${IC.check}</span><span>${esc(x.t)}</span><small class="muted">${esc(x.g)}</small></button>`).join('')}
    ${seas.length ? `<div class="rbs"><span class="muted">家にあるか確認：</span>${seas.map(esc).join('・')}</div>` : ''}
    <div class="row rba">${items.length ? `<button type="button" class="btn sm" data-act="rbuyCopy">${IC.list || ''}買うものをコピー</button>` : ''}<button type="button" class="lnk" data-act="rbuyClr">チェックを外す</button></div>
    <p class="muted rbp">チェックは「買った・家にある」の印です。ほかの端末にも反映されます。</p></div>`;
}
const mealRecipeHtml = (k, mus) => {
  const r = MEAL_RECIPES[k];
  return `<section class="mr" id="mr-${k}"><h3>${esc(r.name)}</h3><div class="row" style="gap:6px;margin:4px 0 8px"><span class="tag">約${r.min}分</span><span class="tag">1人分</span></div>
  ${r.note ? `<p class="muted">${esc(r.note)}</p>` : ''}
  <div class="mh">材料</div><table class="mi">${r.ing.map(([a, b]) => `<tr><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</table>
  ${rbuyHtml('m:' + k, r.ing, r.name)}
  <div class="mh">下ごしらえ</div><ul class="mp">${r.prep.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  <div class="mh">作り方</div><ol class="ms">${r.steps.map(([t, f]) => `<li><span>${esc(t)}</span>${f ? `<em>${esc(f)}</em>` : ''}</li>`).join('')}</ol>
  <div class="mok"><b>できあがりの目安</b>${esc(r.done)}</div>
  <div class="mh">よくある失敗</div><ul class="mp">${r.fail.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
  ${r.keep ? `<div class="mok"><b>残りの保存</b>${esc(r.keep)}</div>` : ''}
  <div class="mh">動画・レシピのページ</div><div class="lks">${r.links.map(linkRow).join('')}</div>
  ${mus.length ? `<div class="mh">インスタから受け取ったレシピ</div>${mus.map(museRecipeHtml).join('')}` : ''}</section>`;
};
function mealSheet(i) {
  const m = planOf(viewWs()).meals[i]; if (!m || !m.rs) return;
  const mus = museFor(m);
  openSheet(`<h2>${WD[m.d]}曜の${m.t === '昼' ? '昼' : '夜'}ごはん<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="msheet"><p class="note">はじめてでも迷わないように、下ごしらえから順番に書いています。<b>火加減と時間</b>は右側の目安を見てください。しょうゆ・みりん・砂糖・塩・こしょう・油・味噌・片栗粉などの調味料は買い物リストに入っていません。ないものは最初に一度そろえると、毎週使えます。</p>
  ${m.rs.length > 1 ? `<div class="row" style="gap:6px;margin-bottom:6px">${m.rs.map(k => `<a class="chip" href="#" data-act="jumpMr" data-k="${k}">${esc(MEAL_RECIPES[k].name)}</a>`).join('')}</div>` : ''}
  ${m.rs.map(k => mealRecipeHtml(k, mus.filter(r => museKey(r) === k))).join('')}
  <div class="mh">「${SO}」</div><div class="lks">${linkRow({ k: 'yt', so: true, t: 'YouTubeチャンネル（ショート動画）', u: SO_CH })}${linkRow({ k: 'ig', so: true, t: 'Instagram @sore_uma', u: SO_IG })}</div>
  <p class="muted" style="margin-top:8px">インスタで見つけたレシピは <a href="#muse?type=recipe" data-close style="color:var(--acc);font-weight:700">muse 受け取り（料理レシピ）</a> から入れると、この画面のその料理の下に出ます。</p></div>`);
}
let FOOD_J = 0; window.addEventListener('hashchange', () => { if (location.hash !== '#food') FOOD_J = 0; });
VIEWS.food = () => {
  const tabs = `<div class="seg">${[['week', '1週間の献立'], ['deal', '今週の特売'], ['recipe', 'レシピ']].map(([k, l]) => `<button data-act="foodTab" data-v="${k}" class="${(S.foodTab || 'week') === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  if ((S.foodTab || 'week') === 'week') {
    if (!FOOD_J && !S.foodWk && pd(today()).getDay() !== 0) { FOOD_J = 1; setTimeout(() => { const e = $('#day-' + pd(today()).getDay()); if (e && e.scrollIntoView && route() === 'food') e.scrollIntoView({ block: 'start' }); }, 80); }   // 20261222c 開いたら今日の献立へ（日曜は買い物リストから）
    return hd('料理') + `<div class="page">${tabs}${weekView()}</div>`;
  }
  if (S.foodTab === 'deal') return hd('料理') + `<div class="page">${tabs}${tkView()}</div>`;   // 今週の特売（deal.js）
  const r0 = todayRecipe();
  const cats = [...new Set(RECIPES.map(r => r.cat))];
  const q = norm(S.foodQ);
  const isFav = id => !!(get('food', 'fav:' + id) || {}).on;
  const list = RECIPES.filter(r => (!S.foodCat || r.cat === S.foodCat) && (!S.foodFav || isFav(r.id)) && (!q || norm(r.name + r.ing + r.tags.join('')).includes(q)));
  const card = r => `<details class="rc"><summary><div class="rm"><div class="rn">${esc(r.name)}</div><div class="rt">${r.min}分 · ${esc(r.cat)} · ${r.tags.map(esc).join(' / ')}</div></div>
    <button class="icb fav ${isFav(r.id) ? 'on' : ''}" data-act="fav" data-id="${r.id}" aria-label="お気に入り">${IC.heart.replace(/<path d="M6.5[^>]+>/, '')}</button></summary>
    <div class="rb"><div class="muted" style="font-weight:700">材料（1人分）</div><div>${esc(r.ing)}</div>
    ${rbuyHtml('r:' + r.id, String(r.ing).split('、'), r.name)}
    <div class="muted" style="font-weight:700;margin-top:10px">作り方</div><ol>${r.steps.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <div class="row" style="margin-top:10px"><a class="btn sm" href="https://www.kurashiru.com/search?query=${encodeURIComponent(r.name)}" target="_blank" rel="noopener">${IC.search}似たレシピを探す</a></div></div></details>`;
  return hd('料理') + `<div class="page">${tabs}
  <div class="hero2"><div class="l">TODAY'S PICK · ${md(today())}</div><h2>${esc(r0.name)}</h2>
    <div class="row"><span class="tag">${r0.min}分</span>${r0.tags.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div></div>
  <div class="card" style="margin-top:12px">${card(r0).replace('<details class="rc">', '<details class="rc" open>')}</div>
  <div class="search">${IC.search}<input data-on="foodQ" value="${esc(S.foodQ)}" placeholder="料理名・材料で探す（例：鶏むね）" aria-label="検索"></div>
  <div class="chips sm"><button class="chip ${!S.foodCat && !S.foodFav ? 'on' : ''}" data-act="foodCat" data-v="">すべて</button><button class="chip ${S.foodFav ? 'on' : ''}" data-act="foodFav">♥ お気に入り</button>${cats.map(c => `<button class="chip ${S.foodCat === c ? 'on' : ''}" data-act="foodCat" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>
  ${(() => { const mr = museRecipes(); return mr.length ? `<div class="sec"><h3>インスタから受け取ったレシピ（${mr.length}）</h3><a class="lnk" href="#muse?type=recipe">追加する</a></div>
  <div class="card">${mr.map(r => `<details class="rc"><summary><div class="rm"><div class="rn">${esc(r.name)}</div><div class="rt">${museKey(r) ? `献立「${esc(MEAL_RECIPES[museKey(r)].name)}」に付けた` : '献立にない料理'}${r.min ? ' · ' + esc(r.min) : ''}</div></div></summary><div class="rb">${museRecipeHtml(r)}</div></details>`).join('')}</div>` : ''; })()}
  <div class="sec"><h3>レシピ（${list.length}）</h3></div>
  <div class="card" id="recipeList">${list.length ? list.map(card).join('') : '<div class="empty">見つかりません</div>'}</div></div>`;
};

/* ===== 健康 ===== */
const MOODS = ['😣', '😕', '😐', '🙂', '😄'];
/* 健康: 手入力の値を優先し、なければ iPhone ヘルスケア（ショートカットから届く hk）の値を使う */
/* 身長（健康の 'cfg:body' に保存。未設定なら Taku さんの 174.1cm）と BMI */
const HEIGHT_DEF = 174.1;
const heightCm = () => { const r = get('health', 'cfg:body'); return r && +r.h > 0 ? +r.h : HEIGHT_DEF; };
const bmiOf = w => { const h = heightCm() / 100; return w > 0 && h > 0 ? Math.round(w / (h * h) * 10) / 10 : null; };
const bmiLab = b => b == null ? '' : b < 18.5 ? '低体重' : b < 25 ? '普通体重' : b < 30 ? '肥満（1度）' : '肥満（2度以上）';
const lastWeight = upTo => { const r = recs('health').filter(x => /^\d{4}-\d{2}-\d{2}$/.test(x.id) && x.id <= upTo && hv(x).w != null).sort((a, b) => b.id.localeCompare(a.id))[0]; return r ? { d: r.id, w: +hv(r).w } : null; };
function bmiCard(d) {
  const lw = lastWeight(d), b = lw ? bmiOf(lw.w) : null, h = heightCm();
  return `<div class="card bmic"><div class="pad"><div class="bmr"><div><div class="muted" style="font-weight:700">BMI</div><div class="v num">${b != null ? b.toFixed(1) : "-"}</div></div>
    <div class="bmm">${b != null ? `<b>${bmiLab(b)}</b><span class="muted">${md(lw.d)}の体重 ${lw.w}kg ÷ 身長${h}cm の2乗</span>` : '<span class="muted">体重を記録すると出ます</span>'}<span class="muted">普通体重は 18.5〜25 未満${b != null ? `（身長${h}cmなら ${Math.round(18.5 * (h / 100) ** 2 * 10) / 10}〜${Math.round(25 * (h / 100) ** 2 * 10) / 10}kg）` : ''}</span></div></div>
    <div class="row" style="margin-top:10px"><span class="muted">身長</span><input type="number" id="htIn" step="0.1" min="100" max="230" inputmode="decimal" value="${h}" aria-label="身長(cm)" style="max-width:110px"><span class="muted">cm</span><button class="btn sm" data-act="htSave">身長を保存</button></div></div></div>`;
}
const WA_GOAL = 8;   // 水の1日の目安（杯） 20261222c
// 20261222c 歩数と距離が合わない日は要確認（ポイント・8,000歩の判定に使わない）
const hkBadSt = k => !!k && k.steps != null && (+k.steps > 50000 || (+k.distance > 0 && +k.steps / +k.distance > 2500));
const hv = h => { const k = h.hk || {}, bad = h.st == null && hkBadSt(k); return { w: h.w ?? k.weight, st: bad ? null : (h.st ?? k.steps), stBad: bad ? +k.steps : null, sl: h.sl ?? k.sleep, fw: h.w == null && k.weight != null, fst: !bad && h.st == null && k.steps != null, fsl: h.sl == null && k.sleep != null }; };
const fromIp = '<span class="ip">iPhone</span>';
/* 健康タブで見ている日（null＝今日）。前の日の記録もここで切り替えて見る・直す */
const hDay = () => (S.hday && S.hday < today() ? S.hday : today());
/* 「更新」ボタンで動かすショートカットの名前（iPhoneで付けた名前と同じにする） */
const HK_SC_DEF = 'ホームに健康を送る';
const hkSc = () => localStorage.getItem('hm_hk_sc') || HK_SC_DEF;
const hkRun = () => `shortcuts://run-shortcut?name=${encodeURIComponent(hkSc())}`;
// 歩数に比べて活動消費が極端に少ないとき（取得の期間や項目のずれ） 20261222c
const hkLow = (k, st) => !!k && !hkBadSt(k) && k.kcal != null && st != null && +st >= 3000 && +k.kcal < +st * 0.012;
const hSum = h => { const v = hv(h), k = h.hk || {}; return [v.st != null ? `${Number(v.st).toLocaleString()}歩` : v.stBad ? '歩数 要確認' : '', k.kcal != null ? `活動消費${k.kcal.toLocaleString()}kcal` : '', v.sl ? `睡眠${v.sl}h` : '', v.w ? `${v.w}kg` : '', h.wa ? `水${h.wa}/${WA_GOAL}杯` : '', h.md ? MOODS[h.md - 1] : ''].filter(Boolean); };
/* ===== 睡眠：「就寝」「起床」ボタンで時刻を記録（起きた日の記録に bed・wake・sl を入れる。寝ている間は 'cfg:sleep' に就寝時刻） ===== */
const hm2m = s => { const m = String(s || '').match(/^(\d{1,2}):(\d{2})/); return m ? +m[1] * 60 + +m[2] : null; };
const m2hm = m => `${Math.floor(m / 60) % 24}:${pad(m % 60)}`;
const slHours = (bed, wake) => { const b = hm2m(bed), w = hm2m(wake); if (b == null || w == null) return null; let d = w - b; if (d <= 0) d += 1440; return Math.round(d / 6) / 10; };
const hmNow = () => { const d = new Date(); return `${d.getHours()}:${pad(d.getMinutes())}`; };
const sleepPend = () => { const r = get('health', 'cfg:sleep'); return r && r.bedAt && Date.now() - r.bedAt < 20 * 3600e3 ? r.bedAt : null; };
const hLen = h => h == null ? '-' : h < 1 ? `${Math.round(h * 60)}分` : `${Math.floor(h)}時間${Math.round((h % 1) * 60) ? Math.round((h % 1) * 60) + '分' : ''}`;
/* 就寝・起床の平均は、0時をまたぐので正午を区切りにして平均する */
const avgClock = ms => { if (!ms.length) return null; const v = ms.map(m => m < 720 ? m + 1440 : m); return Math.round(v.reduce((a, b) => a + b, 0) / v.length) % 1440; };
function sleepWeek(end) {
  const days = Array.from({ length: 7 }, (_, i) => addD(end, i - 6)).map(d => { const r = get('health', d) || {}; return { d, sl: hv(r).sl != null ? +hv(r).sl : null, bed: r.bed, wake: r.wake }; });
  const got = days.filter(x => x.sl);
  return { days, n: got.length, avg: got.length ? Math.round(got.reduce((a, x) => a + x.sl, 0) / got.length * 10) / 10 : null,
    bed: avgClock(days.map(x => hm2m(x.bed)).filter(x => x != null)), wake: avgClock(days.map(x => hm2m(x.wake)).filter(x => x != null)) };
}
function sleepCard(t, isT) {
  const r = get('health', t) || {}, pend = isT ? sleepPend() : null, W = sleepWeek(t);
  const btns = isT ? (pend
    ? `<div class="slnow"><div><b>${IC.moon}就寝中</b><span class="muted">${hhmm(pend)}から ・ ${hLen(Math.round((Date.now() - pend) / 360e3) / 10)}</span></div><button class="btn pri" data-act="slWake">${WXI.sun}起床</button></div><button class="lnk" data-act="slUndo" style="margin-top:6px">就寝の記録を取り消す</button>`
    : `<div class="slnow"><div>${r.wake ? `<b>${WXI.sun}${esc(r.wake)} に起床</b><span class="muted">${r.bed ? `${esc(r.bed)} 就寝 ・ ` : ''}睡眠 ${hLen(hv(r).sl)}</span>` : '<b>寝るときに押してください</b><span class="muted">押した時刻を就寝時刻にします</span>'}</div><button class="btn pri" data-act="slBed">${IC.moon}就寝</button>${r.wake ? '' : `<button class="btn" data-act="slWake">${WXI.sun}起床</button>`}</div>`) : '';
  const H = 120, bw = 40, w0 = 30, mx = 12, yb = H - 20, sc = h => Math.min(mx, h) / mx * (yb - 10);
  const bars = W.days.map((x, i) => { const cx = w0 + i * bw + bw / 2, h = x.sl ? sc(x.sl) : 0;
    return `${x.sl ? `<rect x="${cx - 12}" y="${yb - h}" width="24" height="${h}" rx="4" fill="${x.sl < 6 ? 'rgba(224,90,122,.75)' : 'rgba(43,108,212,.7)'}"/><text x="${cx}" y="${yb - h - 3}" text-anchor="middle" font-size="9" fill="var(--sub)">${x.sl}</text>` : ''}<text x="${cx}" y="${H - 6}" text-anchor="middle" font-size="9" fill="${x.d === t ? 'var(--acc)' : 'var(--sub)'}">${pd(x.d).getDate()}(${WD[pd(x.d).getDay()]})</text>`; }).join('');
  const avgL = W.avg ? `<line x1="${w0}" x2="${w0 + 7 * bw}" y1="${yb - sc(W.avg)}" y2="${yb - sc(W.avg)}" stroke="#c59a00" stroke-width="1.2" stroke-dasharray="4 3"/><text x="${w0 - 3}" y="${yb - sc(W.avg) + 3}" text-anchor="end" font-size="9" fill="#c59a00">平均</text>` : '';
  return `<div class="sec"><h3>睡眠</h3><span class="muted">直近1週間</span></div>
  <div class="card"><div class="pad">${btns}
    <div class="slst"><div><span class="muted">平均の睡眠</span><b class="num">${W.avg != null ? hLen(W.avg) : '-'}</b><small class="muted">${W.n}日分</small></div><div><span class="muted">平均の就寝</span><b class="num">${W.bed != null ? m2hm(W.bed) : '-'}</b>${W.bed == null && W.n ? '<small class="muted">時刻の記録なし</small>' : ''}</div><div><span class="muted">平均の起床</span><b class="num">${W.wake != null ? m2hm(W.wake) : '-'}</b>${W.wake == null && W.n ? '<small class="muted">時刻の記録なし</small>' : ''}</div></div>
    <svg class="slch" viewBox="0 0 ${w0 + 7 * bw + 4} ${H}">${avgL}${bars}<line x1="${w0}" x2="${w0 + 7 * bw}" y1="${yb}" y2="${yb}" stroke="var(--line)"/></svg>
    <div class="sled"><span class="muted">${isT ? '今日' : md(t)}の記録を直す</span><label>就寝<input type="time" data-sl="bed" value="${esc(r.bed ? (r.bed.length === 4 ? '0' + r.bed : r.bed) : '')}"></label><label>起床<input type="time" data-sl="wake" value="${esc(r.wake ? (r.wake.length === 4 ? '0' + r.wake : r.wake) : '')}"></label></div>
    <div class="muted" style="font-size:11px;margin-top:4px">睡眠は起きた日の記録に入ります。就寝と起床の両方があると睡眠時間を自動で計算します（上の「睡眠」に時間を直接入れることもできます）。</div>
  </div></div>`;
}
function setSleep(d, k, v) {
  const h = { ...(get('health', d) || {}), id: d };
  if (v) h[k] = v.replace(/^0(\d):/, '$1:'); else delete h[k];
  const s = slHours(h.bed, h.wake); if (s != null) h.sl = s;
  put('health', h);
}
VIEWS.health = () => {
  loadGym();
  const t = hDay(), isT = t === today(), h = get('health', t) || {}, v = hv(h);
  const wa = h.wa || 0;
  const k = h.hk, last = recs('health').filter(r => r.hk).sort((a, b) => b.id.localeCompare(a.id))[0];
  after = drawHealthChart;
  const hist = recs('health').filter(r => r.id < today() && /^\d{4}-\d{2}-\d{2}$/.test(r.id) && hSum(r).length).sort((a, b) => b.id.localeCompare(a.id)).slice(0, 30);
  const nav = `<div class="card hnav"><button class="icb" data-act="hDay" data-v="-1" aria-label="前の日">‹</button>
    <label class="hd8"><b>${md(t)}</b><span class="muted">${isT ? '今日' : t === addD(today(), -1) ? '昨日' : (Math.round((pd(today()) - pd(t)) / 864e5)) + '日前'}</span><input type="date" data-act-date="hDay" value="${t}" max="${today()}" aria-label="日付を選ぶ"></label>
    <button class="icb" data-act="hDay" data-v="1" aria-label="次の日"${isT ? ' disabled style="opacity:.3"' : ''}>›</button>
    ${isT ? '' : '<button class="btn sm" data-act="hDay" data-v="0">今日へ</button>'}</div>`;
  const hkCard = `<div class="card" style="margin-top:10px"><div class="pad">
    <div class="row" style="justify-content:space-between"><div style="font-weight:700">${IC.heart.replace('<svg', '<svg style="width:18px;height:18px;vertical-align:-3px;color:#e05a7a"')} iPhone ヘルスケア（自動）</div><button class="btn sm" data-act="hkGuide">${k || last ? '連携の設定' : 'iPhoneと連携する'}</button></div>
    ${isT ? `<div class="hka"><a class="btn sm pri" href="${hkRun()}" data-act="hkRun">ショートカットで更新</a><button class="lk" data-act="hkName">名前：${esc(hkSc())}</button></div>` : ''}
    ${k ? `<div class="hk">
      <div><b class="num">${k.steps != null ? k.steps.toLocaleString() : '-'}</b><span>歩数</span></div>
      <div><b class="num">${k.kcal != null ? k.kcal.toLocaleString() : '-'}</b><span>活動消費kcal</span></div>
      <div><b class="num">${k.distance ?? '-'}</b><span>距離(km)</span></div></div>
      ${hkLow(k, k.steps) ? `<div class="dkwarn" style="margin:8px 0 0">歩数 ${Number(k.steps).toLocaleString()}歩に対して、活動消費 ${k.kcal}kcal は通常より低い値です（1万歩で300kcal前後が目安）。本当に${k.kcal}kcalだったのか、取得に失敗したのか、一部だけ同期されたのかは、ここからは分かりません。ショートカットの「ヘルスケアサンプルを検索」で、アクティブエネルギーの期間が「今日」・まとめ方が「合計」になっているか確かめてください。</div>` : ''}
      ${k.workouts ? `<div class="muted" style="margin-top:8px;white-space:pre-line">ワークアウト：${esc(k.workouts)}</div>` : ''}
      ${hkBadSt(k) ? `<div class="dkwarn" style="margin:8px 0 0">歩数 ${Number(k.steps).toLocaleString()}歩は${+k.distance > 0 ? `距離 ${k.distance}km と合いません（${k.distance}kmなら1万歩前後が目安）` : '1日の歩数としては多すぎます'}。重複して足された可能性があるので、この日の歩数はポイントと「8,000歩」の判定に使いません。正しい歩数が分かるときは、下の「歩数」に入れると、そちらを使います。ショートカットで歩数を「合計」していると、iPhoneとApple Watchの両方の記録が足されて多くなることがあります。その場合は、歩数の「情報源」を1つに絞ると直ります。<button class="lk" data-act="hkGuide">連携の設定を見る</button></div>` : ''}
      ${k.steps == null && k.kcal == null && k.distance == null && k.weight == null && k.sleep == null ? `<div class="dkwarn" style="margin:8px 0 0">iPhoneから届きましたが、数値が1つも入っていませんでした。${k.none ? `届いた項目名：${esc(k.none)}。` : ''}ショートカットの「URLの内容を取得」で、項目名を steps・kcal・distance・weight（半角小文字）にして、値にそれぞれの変数を入れてください。</div>` : ''}
      <div class="muted" style="margin-top:8px">受け取り ${new Date(k.at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}${k.weight != null ? ` · 体重 ${k.weight}kg` : ''}</div>`
      : `<div class="muted" style="margin-top:8px;line-height:1.7">${!isT ? 'この日はiPhoneから届いていません。' : last ? `今日の分はまだ届いていません（最後に届いたのは ${md(last.id)}）。毎晩の自動実行で届きます。今すぐなら「ショートカットで更新」。` : 'iPhoneの「ショートカット」アプリで毎晩、歩数・消費カロリー・距離（・体重）をここへ送れます。右上のボタンから設定方法を見られます。'}</div>`}
  </div></div>`;
  return hd('健康') + `<div class="page">
  <div class="hero2"><div class="l">TODAY'S TIP</div><h2 style="font-size:16px;font-weight:600">${esc(tipOfDay())}</h2></div>
  <a class="card" href="kintore/" style="display:flex;align-items:center;gap:12px;padding:14px 16px;margin-top:10px"><span style="width:40px;height:40px;border-radius:12px;background:linear-gradient(160deg,#14825c,#00301f);display:grid;place-items:center;color:#c5d800;flex:none"><svg viewBox="0 0 24 24" style="width:22px;height:22px"><path d="M2 12h3M19 12h3M5 8v8M19 8v8M8 6v12M16 6v12M8 12h8"/></svg></span><span style="flex:1"><b>筋トレ</b><span class="muted" style="display:block">記録・BIG3・グラフ・動画メニュー</span></span><span class="muted">開く ›</span></a>
  <div class="sec"><h3>次の筋トレ</h3><span class="tag est">目安</span></div>
  <div class="card gym" id="gymBox">${gymInner()}</div>
  <div class="sec"><h3>${isT ? '今日の記録' : 'この日の記録'}</h3></div>
  ${nav}
  ${hkCard}
  <div class="hgrid">
    <div class="hbox"><div class="l">${IC.drop}水分</div><div class="v num">${wa}<small>/${WA_GOAL}杯</small></div>
      <div class="step"><button data-act="water" data-v="-1" aria-label="1杯減らす">−</button><button data-act="water" data-v="1" aria-label="1杯増やす">＋</button></div>
      <div class="cups">${Array.from({ length: 8 }, (_, i) => `<i class="${i < wa ? 'on' : ''}"></i>`).join('')}</div></div>
    <div class="hbox"><div class="l">${IC.moon}睡眠${v.fsl ? fromIp : ''}</div><div class="v num">${v.sl ?? '-'}<small>時間</small></div><input type="number" step="0.5" min="0" max="16" inputmode="decimal" data-h="sl" value="${h.sl ?? ''}" placeholder="${v.fsl ? v.sl : '例 7'}" aria-label="睡眠時間"></div>
    <div class="hbox"><div class="l">${IC.scale}体重${v.fw ? fromIp : ''}</div><div class="v num">${v.w ?? '-'}<small>kg</small></div><input type="number" step="0.1" min="20" max="200" inputmode="decimal" data-h="w" value="${h.w ?? ''}" placeholder="${v.fw ? v.w : '例 65.0'}" aria-label="体重"></div>
    <div class="hbox"><div class="l">${IC.walk}歩数${v.fst ? fromIp : ''}</div><div class="v num">${v.st != null ? Number(v.st).toLocaleString() : v.stBad ? '要確認' : '-'}<small>${v.stBad && v.st == null ? '' : '歩'}</small></div><input type="number" step="100" min="0" inputmode="numeric" data-h="st" value="${h.st ?? ''}" placeholder="${v.fst ? v.st : '例 8000'}" aria-label="歩数"></div>
  </div>
  <div class="card" style="margin-top:10px"><div class="pad"><div class="muted" style="font-weight:700;margin-bottom:6px">${isT ? '今日' : 'この日'}の気分</div>
    <div class="row" style="justify-content:space-between">${MOODS.map((m, i) => `<button data-act="mood" data-v="${i + 1}" style="font-size:28px;padding:4px 8px;border-radius:12px;${h.md === i + 1 ? 'background:var(--soft);outline:2px solid var(--g2)' : 'opacity:.6'}" aria-label="気分${i + 1}">${m}</button>`).join('')}</div></div></div>
  ${sleepCard(t, isT)}
  ${bmiCard(t)}
  ${nutCard()}
  <div class="sec"><h3>この2週間</h3><span class="muted">棒＝睡眠　線＝体重</span></div>
  <div class="card"><div class="chart" id="hChart"></div></div>
  <div class="sec"><h3>歩数・消費カロリー</h3><span class="muted">棒＝歩数　線＝kcal</span></div>
  <div class="card"><div class="chart" id="sChart"></div></div>
  <div class="sec"><h3>これまでの記録</h3><span class="muted">タップでその日を開く</span></div>
  <div class="card">${hist.length ? hist.map(r => `<button class="hrow${r.id === t ? ' on' : ''}" data-act="hDay" data-d="${r.id}"><b>${md(r.id)}</b><span>${hSum(r).join(' · ')}</span><i>›</i></button>`).join('') : '<div class="empty">前の日の記録はまだありません</div>'}</div>
  </div>`;
};
function drawHealthChart() {
  const el = $('#hChart'); if (!el) return;
  const end = hDay() < addD(today(), -13) ? hDay() : today();
  const days = Array.from({ length: 14 }, (_, i) => addD(end, i - 13));
  const rows = days.map(d => hv(get('health', d) || {}));
  const W = 340, H = 150, x0 = 26, x1 = W - 26, y0 = 12, y1 = H - 22;
  const bw = (x1 - x0) / 14;
  const lab = (s, i) => i % 2 === 1 ? `<text x="${x0 + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="9" fill="var(--sub)">${pd(days[i]).getDate()}</text>` : '';
  const line = (vals, color, unit) => {
    const ps = vals.map((v, i) => [i, Number(v)]).filter(p => p[1]);
    if (!ps.length) return '';
    const mn = Math.min(...ps.map(p => p[1])), mx = Math.max(...ps.map(p => p[1])), pad = Math.max(1, (mx - mn) * .15);
    const lo = mn - pad, hi = mx + pad;
    const pts = ps.map(([i, w]) => [x0 + i * bw + bw / 2, y1 - (w - lo) / (hi - lo) * (y1 - y0)]);
    return `<polyline points="${pts.map(p => p.join(',')).join(' ')}" fill="none" stroke="${color}" stroke-width="2"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3" fill="${color}"/>`).join('')
      + `<text x="${W - 2}" y="${y0 + 4}" text-anchor="end" font-size="9" fill="var(--sub)">${hi.toFixed(0)}${unit}</text><text x="${W - 2}" y="${y1}" text-anchor="end" font-size="9" fill="var(--sub)">${lo.toFixed(0)}${unit}</text>`;
  };
  let s = '';
  rows.forEach((r, i) => { if (r.sl) { const h = Math.min(12, r.sl) / 12 * (y1 - y0); s += `<rect x="${x0 + i * bw + bw * .18}" y="${y1 - h}" width="${bw * .64}" height="${h}" rx="3" fill="rgba(0,112,79,.35)"/>`; } s += lab('', i); });
  s += line(rows.map(r => r.w), '#c59a00', 'kg') + `<text x="2" y="${y0 + 4}" font-size="9" fill="var(--sub)">12h</text><text x="2" y="${y1}" font-size="9" fill="var(--sub)">0</text>`;
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s}</svg>` + (rows.some(r => r.sl || r.w) ? '' : '<div class="empty" style="padding:6px">記録するとここにグラフが出ます</div>');
  const e2 = $('#sChart'); if (!e2) return;
  const raw = days.map(d => get('health', d) || {});
  const st = rows.map(r => Number(r.st) || 0), kc = raw.map(r => (r.hk || {}).kcal);
  const smax = Math.max(10000, ...st);
  let s2 = '';
  st.forEach((v, i) => { if (v) { const h = v / smax * (y1 - y0); s2 += `<rect x="${x0 + i * bw + bw * .18}" y="${y1 - h}" width="${bw * .64}" height="${h}" rx="3" fill="${v >= 8000 ? 'rgba(197,216,0,.75)' : 'rgba(0,112,79,.35)'}"/>`; } s2 += lab('', i); });
  s2 += `<line x1="${x0}" x2="${x1}" y1="${y1 - 8000 / smax * (y1 - y0)}" y2="${y1 - 8000 / smax * (y1 - y0)}" stroke="var(--sub)" stroke-width=".6" stroke-dasharray="3 3"/><text x="2" y="${y1 - 8000 / smax * (y1 - y0) + 3}" font-size="9" fill="var(--sub)">8千</text>`;
  s2 += line(kc, '#e05a7a', '');
  e2.innerHTML = `<svg viewBox="0 0 ${W} ${H}">${s2}</svg>` + (st.some(Boolean) ? '' : '<div class="empty" style="padding:6px">iPhoneから届くか、歩数を入れるとグラフが出ます</div>');
}
/* iPhone ショートカットの作り方 */
function hkGuide() {
  const step = (n, t, d) => `<li><b>${t}</b>${d ? `<div class="muted" style="margin-top:3px;line-height:1.7">${d}</div>` : ''}</li>`;
  const sample = (kind, v) => step('', `「ヘルスケアのサンプルを検索」→ 種類「${kind}」`, `条件「開始日」「今日である」。続けて「統計を計算」（合計）を置き、「変数を設定」で名前を <code>${v}</code> にする。`);
  openSheet(`<h2>iPhone ヘルスケアと連携<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="guide">
  <p>iPhoneの「ショートカット」アプリが毎晩、ヘルスケアの数値をホームの保存先に送ります。最初に一度だけ、下の手順でショートカットを作って自動実行をオンにしてください。</p>
  <h3>送り先（コピーして使う）</h3>
  <div class="cp"><input id="hkUrl" readonly value="${esc(API_URL)}"><button class="btn sm pri" data-act="copyUrl">コピー</button></div>
  <h3>1. ショートカットを作る</h3>
  <p class="muted" style="line-height:1.7">ショートカット App →「ショートカット」タブ → 右上の「＋」。名前は <code>${esc(hkSc())}</code> にする（健康タブの「ショートカットで更新」はこの名前のショートカットを動かします。別の名前で作ってあるなら、ボタン横の「名前」で合わせられます）。</p>
  <ol>
  ${sample('歩数', 'steps')}
  ${sample('アクティブエネルギー', 'kcal')}
  ${sample('歩行＋ランニングの距離', 'distance')}
  ${step('', '「ヘルスケアのサンプルを検索」→ 種類「体重」', '条件「開始日」「過去7日間」、並び順「最新が先」、「制限」をオンにして 1件。「変数を設定」で名前を <code>weight</code> にする。')}
  ${step('', '「日付を書式設定」', '日付は「現在の日付」、日付フォーマット「カスタム」で <code>yyyy-MM-dd</code>、時刻フォーマット「なし」。「変数を設定」で名前を <code>date</code> にする。')}
  ${step('', '「URLの内容を取得」', 'URLに上の送り先を貼る。「表示を増やす」→ 方法「POST」、本文を要求「JSON」。フィールドを追加（すべて「テキスト」）：<br><code>action</code> = <code>healthIn</code><br><code>pass</code> = ホームのパスワード<br><code>date</code> = 変数 date<br><code>steps</code> / <code>kcal</code> / <code>distance</code>（km）/ <code>weight</code>（任意）= それぞれの変数')}
  ${step('', '（任意）「通知を表示」', '本文に「URLの内容」を入れると、送れたかがわかります（<code>"ok":true</code> なら成功）。')}
  </ol>
  <h3>2. 一度手で実行する</h3>
  <p class="muted" style="line-height:1.7">健康タブの「ショートカットで更新」を押す（または作ったショートカットをタップして実行）。ヘルスケアの読み取りと送信の確認が出たら「許可」（送信は「常に許可」）。この画面を開き直して「iPhone ヘルスケア」に数値が出れば成功です。</p>
  <h3>3. 毎晩の自動実行をオンにする</h3>
  <p class="muted" style="line-height:1.7">ショートカット App →「オートメーション」タブ → 右上「＋」→「時刻」→ 時刻 <b>23:45</b>、「毎日」、<b>「すぐに実行」</b>を選ぶ → 次へ → 作ったショートカットを選ぶ。<br>その日の分を何度送っても上書きされるだけなので、日中に手で実行してもかまいません。</p>
  <p class="muted" style="line-height:1.7">メモ：手で入れた体重・歩数があればそちらを優先して表示します。パスワードはショートカットの中に保存されるので、ショートカットを人に共有しないでください。</p>
  </div>`);
}
function setHealth(k, v) {
  const t = hDay(), h = { ...(get('health', t) || {}), id: t };
  if (v === '' || v == null || isNaN(v)) delete h[k]; else h[k] = v;
  put('health', h);
}

/* ===== ニュース ===== */
const heroX = (l, t, sub = '') => `<div class="hero2 hx3"><div class="l">${l}</div><h2>${t}</h2>${sub ? `<div class="hx3s">${sub}</div>` : ''}</div>`;
VIEWS.news = () => {
  after = () => { const c = document.querySelector('.page .chips .chip.on'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'nearest', inline: 'center' }); };   // 選んだジャンルが画面の外に隠れないように 20261222c
  loadNews(S.newsCat);
  const c = S.news[S.newsCat];
  return hd('ニュース', `<button class="icb" data-act="newsRef" aria-label="更新">${IC.ref}</button>`) + `<div class="page">${heroX('NEWS · NHK / ITmedia', 'いまのニュースを、ジャンルごとに', c && c.at ? `${(c.items || []).length}件・${new Date(c.at).toTimeString().slice(0, 5)} 更新` : '')}
  <div class="chips">${NEWS_CATS.map(([k, l]) => `<button class="chip ${S.newsCat === k ? 'on' : ''}" data-act="newsCat" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="sec"><h3>${S.newsCat === 'it' ? 'ITmedia NEWS' : 'NHK ONE ニュース'}</h3><span class="muted">${c ? '更新 ' + new Date(c.at).toTimeString().slice(0, 5) : ''}</span></div>
  <div class="card">${c && c.items && c.items.length ? c.items.map(newsRow).join('') : newsEmpty(S.newsCat, 'ニュース')}</div></div>`;
};

/* ===== 旅行 ===== */
const TCATS = [
  { k: '観光', c: '#2b6cd4', i: 'camera' }, { k: '自然', c: '#2f9e44', i: 'leaf' }, { k: 'ホテル', c: '#7b5cd6', i: 'bed' },
  { k: '温泉&サウナ', c: '#e8590c', i: 'spa' }, { k: 'イベント', c: '#d6336c', i: 'party' }, { k: '飲食', c: '#c99400', i: 'food' }, { k: 'その他', c: '#607068', i: 'pin' },
];
const tcat = k => TCATS.find(c => c.k === k) || TCATS[6];
/* 飲食の種類（パン屋・スイーツ・ラーメン…）。編集画面で選んだ「種類」があればそれ、なければタグ→店名→メモの順で言葉から見分ける */
const FGENRES = [
  { k: 'パン屋', i: 'bread', re: /パン屋|ベーカリー|ブーランジェ|ベーグル|クロワッサン|食パン|bakery|boulanger|(^|[^ァ-ヶー])パン(?!ケーキ|ナコッタ|ダ|ツ|チ|ク)/i },
  { k: 'スイーツ', i: 'cake', re: /スイーツ|パティスリー|ケーキ|ミルフィーユ|ミルクレープ|タルト|プリン|パフェ|ジェラート|アイス|かき氷|ドーナツ|和菓子|洋菓子|チョコ|クレープ|マカロン|シュークリーム|あんみつ|デザート|甘味|sweets|p[aâ]tisserie|dessert|gelato/i },
  { k: 'カフェ', i: 'cup', re: /カフェ|喫茶|珈琲|コーヒー|ティーサロン|caf[eé]|coffee/i },
  { k: 'ラーメン', i: 'ramen', re: /ラーメン|らーめん|拉麺|麺屋|家系|中華そば|つけ麺|担々麺|坦々麺|まぜそば|油そば/ },
  { k: '居酒屋・バー', i: 'beer', re: /居酒屋|酒場|立ち飲み|立呑|ワイン|ビール|リカー|日本酒|(^|[^ァ-ヶー])バー(?!ガー|ベキュー|グ|ジョン)|\bbar\b|\bpub\b/i },
  { k: '和食', i: 'rice', re: /和食|定食|蕎麦|(^|[^華])そば|うどん|天ぷら|天丼|うなぎ|鰻|丼|割烹|料亭|食堂|おでん|とんかつ|お好み焼|もんじゃ/ },
  { k: '寿司・海鮮', i: 'sushi', re: /寿司|鮨|すし|スシ|海鮮|魚介|刺身|牡蠣|かき小屋/ },
  { k: '焼肉・肉', i: 'grill', re: /焼肉|焼き肉|ホルモン|ステーキ|ジンギスカン|焼鳥|焼き鳥|しゃぶしゃぶ|すき焼|肉料理/ },
  { k: '洋食・イタリアン', i: 'pizza', re: /洋食|イタリアン|パスタ|ピザ|ピッツァ|フレンチ|ビストロ|ハンバーグ|オムライス|バーガー|レストラン|trattoria|bistro/i },
  { k: '中華・アジア', i: 'chili', re: /中華(?!そば)|餃子|小籠包|カレー|タイ料理|韓国|ベトナム|エスニック|インド|スパイス|台湾/ },
];
/* 飲食以外のカテゴリの種類。同じく、編集画面で選んだ「種類」があればそれ、なければタグ→（名前＋メモ）の順で言葉から見分ける */
const SUBS = {
  '飲食': FGENRES,
  '観光': [
    { k: '寺・神社', i: 'torii', re: /寺|神社|神宮|大社|稲荷|大仏|八幡|東照宮|仏閣|参拝|御朱印|鳥居|五重塔|霊場|お遍路/ },
    { k: '城・史跡', i: 'castle', re: /城|史跡|遺跡|古墳|武家屋敷|古戦場|天守|世界遺産|歴史/ },
    { k: '花・庭園', i: 'flower', re: /花(?!火)|フラワー|庭園|ガーデン|桜|梅林|紅葉|藤|ネモフィラ|ひまわり|コスモス|ラベンダー|あじさい|紫陽花|チューリップ|バラ|植物園|芝桜/ },
    { k: '島', i: 'island', re: /島/ },
    { k: '温泉街・街並み', i: 'town', re: /温泉|湯畑|街並|町並|古い町|商店街|横丁|小京都|街歩き|蔵の街|宿場|レトロ|港町|ストリート/ },
    { k: 'イルミ・夜景', i: 'sparkle', re: /イルミ|夜景|ライトアップ|光の|ナイト|プロジェクション|夜の部/ },
    { k: '博物館・美術館', i: 'museum', re: /博物館|美術館|ミュージアム|museum|記念館|資料館|科学館|ギャラリー|アート/i },
    { k: '水族館・動物園', i: 'fish', re: /水族館|動物園|サファリ|アクアリウム|ふれあい/ },
    { k: 'テーマパーク・体験', i: 'wheel', re: /テーマパーク|遊園地|ディズニー|ユニバーサル|USJ|ランド|ワールド|(^|[^ー])パーク|体験|アスレチック|牧場|工場見学/ },
    { k: '展望・タワー', i: 'tower', re: /展望|タワー|スカイ|ロープウェイ|ゴンドラ|絶景/ },
  ],
  '自然': [
    { k: '滝', i: 'waterfall', re: /滝/ },
    { k: '山・高原', i: 'mountain', re: /山|岳|高原|峠|登山|ハイキング|トレッキング|尾瀬|雪原/ },
    { k: '海・海岸', i: 'wave', re: /海|ビーチ|浜|岬|岩|磯|断崖|灯台|サンゴ|珊瑚/ },
    { k: '湖・川・渓谷', i: 'lake', re: /湖|池|川|渓|峡|沼|清流|カヌー|ダム|湿原/ },
    { k: '島', i: 'island', re: /島/ },
    { k: '花・紅葉', i: 'flower', re: /花(?!火)|桜|紅葉|梅|ネモフィラ|ひまわり|コスモス|ラベンダー|芝桜|菜の花|つつじ/ },
    { k: '公園・森', i: 'tree', re: /公園|森|樹|林|キャンプ|巨木|苔/ },
    { k: '星空・洞窟', i: 'sparkle', re: /星空|天の川|洞窟|鍾乳洞|洞/ },
  ],
  'ホテル': [
    { k: '旅館', i: 'house', re: /旅館|宿|民宿|ペンション|湯治|おやど|離れ/ },
    { k: 'ホテル・リゾート', i: 'bed', re: /ホテル|リゾート|hotel|resort/i },
    { k: 'グランピング・キャンプ', i: 'tent', re: /グランピング|キャンプ|コテージ|ロッジ|バンガロー|トレーラー/ },
    { k: 'ゲストハウス', i: 'bed', re: /ゲストハウス|ホステル|カプセル|ドミトリー/ },
  ],
  '温泉&サウナ': [
    { k: '温泉街', i: 'town', re: /温泉街|湯畑|湯の街|湯めぐり|外湯|街並|ガス灯/ },
    { k: '温泉', i: 'spa', re: /温泉|湯|地獄|秘湯|露天|源泉/ },
    { k: 'サウナ', i: 'sauna', re: /サウナ|ととの|ロウリュ|外気浴/ },
    { k: '銭湯・スパ', i: 'bath', re: /銭湯|スパ|健康ランド|スーパー銭湯|岩盤浴/ },
  ],
  'イベント': [
    { k: 'イルミネーション', i: 'sparkle', re: /イルミ|ライトアップ|光の|夜景/ },
    { k: '祭り', i: 'lantern', re: /祭|まつり|縁日|神輿|山車/ },
    { k: '花火', i: 'firework', re: /花火/ },
    { k: 'ライブ・フェス', i: 'music', re: /ライブ|フェス|コンサート|音楽|ショー/ },
    { k: '季節の催し・市', i: 'gift', re: /クリスマス|マーケット|マルシェ|朝市|蚤の市|フェア|雪まつり|花見|紅葉狩り/ },
  ],
};
const G_OTHER = { k: 'その他', i: 'pin' };
const FG_OTHER = { k: 'その他', i: 'food' };
const subsOf = cat => SUBS[cat] || null;
const subOf = (cat, k) => (subsOf(cat) || []).find(g => g.k === k) || (cat === '飲食' ? FG_OTHER : { ...G_OTHER, i: tcat(cat).i });
const fgOf = k => subOf('飲食', k);
/* 県名・決まった言い回しで誤って当たらないように、見分ける前に消しておく言葉 */
const GNORM = /宮城|茨城|城崎|広島|鹿児島|福島|徳島|島根|島県|山形|山梨|山口|富山|岡山|和歌山|山県|神奈川|香川|石川|岩手|国立公園|国定公園|クリスマスツリー|https?:\/\/\S+/g;
const gIn = (cat, t) => (subsOf(cat) || []).filter(g => g.re.test(t)).map(g => g.k);
const genresIn = t => gIn('飲食', t);
function placeGenres(p) {
  const L = subsOf(p.cat);
  if (!L) return [];
  if (p.genre && L.some(g => g.k === p.genre)) return [p.genre];
  const clean = t => String(t || '').replace(GNORM, ' ');
  const tg = gIn(p.cat, clean((p.tags || []).join(' ')));
  if (tg.length) return tg;
  if (p.cat === '飲食') {
    const nm = gIn(p.cat, clean(p.name));
    if (nm.length) return nm;
    const mm = gIn(p.cat, clean(p.memo));
    return mm.length ? mm : ['その他'];
  }
  const nm = gIn(p.cat, clean(p.name + ' ' + p.memo));
  return nm.length ? nm : ['その他'];
}
const foodGenres = p => p.cat === '飲食' ? placeGenres(p) : [];
const plabel = p => subsOf(p.cat) ? subOf(p.cat, placeGenres(p)[0]) : tcat(p.cat);
const glabel = p => { const g = placeGenres(p); return !g.length || (g.length === 1 && g[0] === 'その他') ? tcat(p.cat).k : g.slice(0, 2).join('・'); };
let PREF = null;
async function loadPref() { if (!PREF) { const r = await fetch('pref.json'); PREF = await r.json(); } return PREF; }
const PREF_NAMES = ['', '北海道', '青森県', '岩手県', '宮城県', '秋田県', '山形県', '福島県', '茨城県', '栃木県', '群馬県', '埼玉県', '千葉県', '東京都', '神奈川県', '新潟県', '富山県', '石川県', '福井県', '山梨県', '長野県', '岐阜県', '静岡県', '愛知県', '三重県', '滋賀県', '京都府', '大阪府', '兵庫県', '奈良県', '和歌山県', '鳥取県', '島根県', '岡山県', '広島県', '山口県', '徳島県', '香川県', '愛媛県', '高知県', '福岡県', '佐賀県', '長崎県', '熊本県', '大分県', '宮崎県', '鹿児島県', '沖縄県'];
function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { if ((r[i][1] > y) !== (r[j][1] > y) && x < (r[j][0] - r[i][0]) * (y - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; } return c; }
async function prefOf(lat, lng, addr) {
  const m = PREF_NAMES.findIndex((n, i) => i && addr && addr.includes(n)); if (m > 0) return m;
  if (lat == null) return 0;
  const pr = await loadPref();
  const hit = pr.find(p => p.p.some(r => inRing(lng, lat, r)));
  if (hit) return hit.c;
  // 海岸線を省略しているので、いちばん近い県にする
  let best = 0, bd = 1e9;
  pr.forEach(p => p.p.forEach(r => r.forEach(([x, y]) => { const d = (x - lng) ** 2 + (y - lat) ** 2; if (d < bd) { bd = d; best = p.c; } })));
  return bd < 0.05 ? best : 0;
}
const km = (a, b) => { const R = 6371, t = Math.PI / 180, dl = (b.lat - a.lat) * t, dn = (b.lng - a.lng) * t; const h = Math.sin(dl / 2) ** 2 + Math.cos(a.lat * t) * Math.cos(b.lat * t) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
const gmap = p => safeUrl(p.gmap) || (p.name ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent([p.name, p.addr].filter(Boolean).join(' ')) : p.lat != null ? `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}` : '');
function travelList() {
  const T = S.tv, q = norm(T.q);
  let ps = recs('travel').filter(p => (T.list === 'all' || p.list === T.list) && (!T.cat || p.cat === T.cat) && (!T.genre || placeGenres(p).includes(T.genre)) && (!T.tag || (p.tags || []).includes(T.tag)) && (!T.pref || p.pref === +T.pref)
    && (!q || norm([p.name, p.addr, p.memo, (p.tags || []).join(' '), PREF_NAMES[p.pref] || ''].join(' ')).includes(q)));
  if (T.near) {
    ps.forEach(p => { p._d = p.lat != null ? km(T.near, p) : null; });
    ps.sort((a, b) => (a._d ?? 1e9) - (b._d ?? 1e9));
  } else ps.sort((a, b) => (b.u || 0) - (a.u || 0));
  if (!T.cat && tvRainy()) { const ins = p => TV_IN.includes(p.cat) ? 0 : 1; ps.sort((a, b) => ins(a) - ins(b)); }   // 20261222c 雨の日は屋内（飲食・温泉&サウナ・ホテル）を先に
  return ps;
}
const TV_IN = ['飲食', '温泉&サウナ', 'ホテル'];
const tvRainy = () => { try { const w = wxToday(); return !!w && (w.ic === 'rain' || w.ic === 'thunder' || w.ic === 'snow' || w.pr >= 60); } catch (e) { return false; } };
const dist = p => p._d == null ? '' : `<span class="dist">${p._d < 1 ? Math.round(p._d * 1000) + 'm' : p._d < 10 ? p._d.toFixed(1) + 'km' : Math.round(p._d) + 'km'}</span>`;
const lstBadge = p => (p.list === 'reg' ? '<span class="lst reg">行きつけ</span>' : '<span class="lst want">行きたい</span>') + (p.went ? '<span class="lst went">行った</span>' : '');
const postOf = p => safeUrl(p.post) || ((String(p.memo || '').match(/https?:\/\/(?:www\.)?(?:instagram\.com|instagr\.am|threads\.net|tiktok\.com|x\.com|twitter\.com)[^\s　、，,)）」]*/) || [])[0] || '');
const postBtn = p => postOf(p) ? `<a class="btn sm ig" href="${esc(postOf(p))}" target="_blank" rel="noopener">${IC.ig}投稿を見る</a>` : '';
const siteBtn = p => safeUrl(p.url) ? `<a class="btn sm" href="${esc(p.url)}" target="_blank" rel="noopener">${IC.ext}${p.cat === '飲食' ? 'お店のサイト' : '公式サイト'}</a>`
  : `<a class="btn sm" href="https://www.google.com/search?q=${encodeURIComponent(p.name + ' 公式')}" target="_blank" rel="noopener">${IC.search}公式サイトを探す</a>`;
const memoText = p => String(p.memo || '').replace(/https?:\/\/[^\s　、，,)）」]+/g, '').replace(/[\s　]*[\/｜|]\s*$/g, '').trim();
function genreTiles(all) {
  const T = S.tv, L = subsOf(T.cat); if (!L) return '';
  const base = all.filter(p => p.cat === T.cat && (T.list === 'all' || p.list === T.list)), cnt = {};
  base.forEach(p => placeGenres(p).forEach(k => cnt[k] = (cnt[k] || 0) + 1));
  const other = subOf(T.cat, 'その他'), gs = [...L, ...(cnt['その他'] ? [other] : [])];
  const tile = (k, i, l, n) => `<button class="gt ${T.genre === k ? 'on' : ''} ${n ? '' : 'zero'}" data-act="tvGenre" data-v="${esc(k)}" aria-pressed="${T.genre === k}">${IC[i]}<b>${esc(l)}</b><small class="num">${n}件</small></button>`;
  const g = T.genre ? subOf(T.cat, T.genre) : null;
  return `<div class="gtiles" role="group" aria-label="${esc(T.cat)}の種類">${tile('', tcat(T.cat).i, 'すべて', base.length)}${gs.map(x => tile(x.k, x.i, x.k, cnt[x.k] || 0)).join('')}</div>
  ${g ? `<div class="gsec"><span class="gi">${IC[g.i]}</span><b>${esc(g.k)}</b><span class="tag num">${cnt[g.k] || 0}件</span></div>` : ''}`;
}
VIEWS.travel = () => {
  setTimeout(findOfficial, 800);
  const T = S.tv, all = recs('travel'), ps = travelList(), rainNote = !T.cat && tvRainy() && ps.length ? `<p class="muted" style="margin:8px 16px 0">今日は雨の予報なので、屋内（飲食・温泉&サウナ・ホテル）を先に並べています。</p>` : '';
  const tags = [...new Set(all.flatMap(p => p.tags || []))].sort();
  const card = p => { const c = tcat(p.cat), g = plabel(p); return `<div class="pc" style="--cc:${c.c}"><div class="ph"><span class="ci">${IC[g.i] || IC[c.i]}</span><b>${esc(glabel(p))}</b></div>
    <div class="pb"><div class="row" style="gap:6px">${lstBadge(p)}${p.pref ? `<span class="tag">${PREF_NAMES[p.pref]}</span>` : ''}${dist(p)}</div>
    <div class="pn">${esc(p.name)}</div>${p.addr ? `<div class="pm">${IC.pin.replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px"')} ${esc(p.addr)}</div>` : ''}
    ${memoText(p) ? `<div class="pm">${esc(memoText(p))}</div>` : ''}
    ${(p.tags || []).length ? `<div class="row" style="gap:4px">${p.tags.map(t => `<span class="tag">#${esc(t)}</span>`).join('')}</div>` : ''}
    <div class="pa"><a class="btn sm pri" ${gmLink(p)}>${IC.map}Googleマップで開く</a><a class="btn sm" href="#navi?to=${encodeURIComponent(p.id)}">${IC.nav}行き方</a>${p.went ? `<button class="btn sm" data-act="tvUnwent" data-id="${esc(p.id)}">行ったを取り消す</button>` : `<button class="btn sm" data-act="tvWent" data-id="${esc(p.id)}">${IC.check}行った</button>`}${postBtn(p)}${siteBtn(p)}<button class="btn sm" data-act="editPlace" data-id="${esc(p.id)}">${IC.edit}編集</button></div></div></div>`; };
  const line = p => { const c = tcat(p.cat), g = plabel(p); return `<div class="pl" style="--cc:${c.c}"><div class="cd">${IC[g.i] || IC[c.i]}</div><div class="m" data-act="editPlace" data-id="${esc(p.id)}" style="cursor:pointer"><div class="pn">${esc(p.name)}</div>
    <div class="row" style="gap:6px;margin-top:2px">${lstBadge(p)}<span class="muted">${esc(glabel(p) === c.k ? c.k : c.k + '・' + glabel(p))}${p.pref ? ' · ' + PREF_NAMES[p.pref] : ''}</span>${dist(p)}</div></div>
    ${postOf(p) ? `<a class="icb" style="color:#d6336c" href="${esc(postOf(p))}" target="_blank" rel="noopener" aria-label="投稿を見る">${IC.ig}</a>` : ''}
    ${safeUrl(p.url) ? `<a class="icb" style="color:var(--acc)" href="${esc(p.url)}" target="_blank" rel="noopener" aria-label="公式サイト">${IC.ext}</a>` : ''}
    <a class="icb" style="color:var(--acc)" ${gmLink(p)} aria-label="Googleマップで開く">${IC.map}</a></div>`; };
  let body = '';
  if (T.view === 'map') { after = drawMap; const np = ps.filter(p => p.lat == null).length;
    body = `<div class="mapn muted">${ps.length - np}か所をピンで表示${np ? `（位置が未登録の${np}か所は下の一覧だけ）` : ''}。行きたい場所は番号つきのピンで、下の一覧の番号と同じです。ピンや一覧をタップすると名前と種類が出ます。</div><div id="map"></div>`
      + (() => { const W = ps.filter(p => p.list === 'want'), R = ps.filter(p => p.list !== 'want'), N = wantNums(ps);
        const sort = T.near ? '' : '<button class="lnk" data-act="near">近い順に並べる</button>';
        const pin = p => { const c = tcat(p.cat), n = N[p.id]; return `<div class="pl wp" style="--cc:${c.c}"><div class="wpn${n ? '' : ' no'}" aria-hidden="true">${n || '—'}</div><button class="m" data-act="pinGo" data-id="${esc(p.id)}" aria-label="${esc(p.name)}${n ? `（ピン${n}）を地図で見る` : 'の位置を登録する'}"><div class="pn">${esc(p.name)}</div>
          <div class="row" style="gap:6px;margin-top:2px"><span class="muted">${esc(glabel(p) === c.k ? c.k : c.k + '・' + glabel(p))}${p.pref ? ' · ' + PREF_NAMES[p.pref] : ''}${n ? '' : ' · 位置が未登録'}</span>${dist(p)}</div></button>
          <a class="icb" style="color:var(--acc)" ${gmLink(p)} aria-label="Googleマップで開く">${IC.map}</a></div>`; };
        return (W.length ? `<div class="sec"><h3>行きたい場所のピン（${W.length}）</h3>${sort}</div><div class="card">${W.map(pin).join('')}</div>` : (T.list !== 'reg' ? `<div class="sec"><h3>行きたい場所のピン</h3></div><div class="card"><div class="empty">${T.list === 'all' && !all.some(p => p.list === 'want') ? '行きたい場所を追加すると、番号つきのピンで出ます' : '条件に合う行きたい場所がありません'}</div></div>` : ''))
          + (R.length ? `<div class="sec"><h3>行きつけ（${R.length}）</h3>${W.length ? '' : sort}</div><div class="card">${R.map(line).join('')}</div>` : ''); })(); }
  else if (T.view === 'jp') { after = drawJapan; body = `<div class="card jp"><div id="jpMap" class="empty">地図を読み込み中…</div><div class="lg"><span><i style="background:#0b7a52"></i>行きつけあり</span><span><i style="background:#c5d800"></i>行きたいだけ</span><span><i style="background:var(--line)"></i>まだなし</span><span>濃いほど件数が多い</span></div></div>`; }
  const psN = T.q ? ps : ps.slice(0, S.trN || 10), trMore = ps.length > psN.length ? `<button class="more" data-act="travelMore">もっと見る（残り${ps.length - psN.length}件）</button>` : '';   // 20261222c 10件ずつ
  if (T.view !== 'map') body += ps.length ? (T.view === 'card' ? `<div class="pgrid">${psN.map(card).join('')}</div>${trMore}` : `<div class="card" style="margin-top:14px">${psN.map(line).join('')}${trMore}</div>`)
    : `<div class="card" style="margin-top:14px"><div class="empty">${all.length ? '条件に合う場所がありません' : '右下の＋から、行きたい場所や行きつけのお店を追加しましょう'}</div></div>`;
  return hd('旅行・行きたい場所') + `<div class="page" style="padding-bottom:100px">${heroX('TRAVEL · PLACES', '行きたい場所と、行きつけの場所', `行きたい ${all.filter(p => p.list === 'want').length}か所・行きつけ ${all.filter(p => p.list === 'reg').length}か所`)}
  <div class="seg">${[['all', 'すべて', all.length], ['want', '行きたい', all.filter(p => p.list === 'want').length], ['reg', '行きつけ', all.filter(p => p.list === 'reg').length]].map(([k, l, n]) => `<button data-act="tvList" data-v="${k}" class="${T.list === k ? 'on' : ''}">${l} <span class="num" style="opacity:.6">${n}</span></button>`).join('')}</div>
  <div class="search">${IC.search}<input data-on="tvQ" value="${esc(T.q)}" placeholder="名前・地名・タグ・メモで探す" aria-label="検索"></div>
  <div class="chips sm"><button class="chip ${!T.cat ? 'on' : ''}" data-act="tvCat" data-v="">全カテゴリ</button>${TCATS.map(c => `<button class="chip ${T.cat === c.k ? 'on' : ''}" data-act="tvCat" data-v="${esc(c.k)}">${esc(c.k)}</button>`).join('')}</div>
  ${genreTiles(all)}
  ${tags.length ? `<div class="chips sm" style="padding-top:6px">${tags.map(t => `<button class="chip ${T.tag === t ? 'on' : ''}" data-act="tvTag" data-v="${esc(t)}">#${esc(t)}</button>`).join('')}</div>` : ''}
  <div class="seg">${[['card', 'カード', 'grid'], ['list', 'リスト', 'list'], ['map', '地図', 'map'], ['jp', '日本地図', 'jp']].map(([k, l, i]) => `<button data-act="tvView" data-v="${k}" class="${T.view === k ? 'on' : ''}">${IC[i]}${l}</button>`).join('')}</div>
  <div class="row" style="margin:12px 16px 0"><button class="btn sm" data-act="tvWantMap">${IC.map}行きたい場所を全部地図で</button><button class="btn sm ${T.near ? 'pri' : ''}" data-act="near">${IC.nav}${T.near ? '現在地の周辺（近い順）' : '現在地の周辺'}</button>
    ${T.pref ? `<button class="btn sm" data-act="tvPref" data-v="">${PREF_NAMES[T.pref]} ✕</button>` : ''}${T.near ? '<button class="btn sm" data-act="nearOff">解除</button>' : ''}</div>
  ${rainNote}${body}</div><button class="fab" data-act="editPlace" aria-label="場所を追加">${IC.plus}</button>`;
};
let LMAP = null, LMK = {};
/* 行きたい場所のピン番号（今の並び順で、位置が登録された物に 1,2,3…） */
function wantNums(ps) { const N = {}; let n = 0; ps.forEach(p => { if (p.list === 'want' && p.lat != null) N[p.id] = ++n; }); return N; }
let LFP = null;   // 読み込みの途中でもう一度呼ばれても、1回だけ読む（2つ入ると、地図の印を描くところで止まる）
function loadLeaflet() {
  if (window.L) return Promise.resolve();
  return LFP || (LFP = new Promise((ok, ng) => {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css'; document.head.appendChild(l);
    const s = document.createElement('script'); s.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js'; s.onload = ok; s.onerror = e => { LFP = null; l.remove(); s.remove(); ng(e); }; document.head.appendChild(s);
  }));
}
/* 地図の絵（旅行と地図で同じもの）。出典はリンクつきで出す決まり */
const osmTiles = () => L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>' });
async function drawMap() {
  try { await loadLeaflet(); } catch (e) { $('#map').innerHTML = '<div class="empty">地図を読み込めませんでした</div>'; return; }
  const el = $('#map'); if (!el) return;
  const ps = travelList().filter(p => p.lat != null);
  LMAP = L.map(el, { zoomControl: true }).setView([LOC.lat, LOC.lon], 9);
  osmTiles().addTo(LMAP);
  const pts = [], N = wantNums(ps); LMK = {};
  ps.forEach(p => {
    const c = tcat(p.cat), n = N[p.id];
    const mk = n ? L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'wpinw', html: `<div class="wpin" style="--cc:${c.c}"><span>${n}</span></div>`, iconSize: [30, 38], iconAnchor: [15, 36], popupAnchor: [0, -32] }), title: `${n}. ${p.name}`, zIndexOffset: 500 })
      : L.circleMarker([p.lat, p.lng], { radius: 9, color: '#fff', weight: 2, fillColor: c.c, fillOpacity: .95 });
    LMK[p.id] = mk;
    mk.addTo(LMAP)
      .bindPopup(`${n ? `<b class="num">${n}.</b> ` : ''}<b>${esc(p.name)}</b><br>${esc(glabel(p) === c.k ? c.k : c.k + '・' + glabel(p))} · ${p.list === 'reg' ? '行きつけ' : '行きたい'}<br><button class="mpd" data-pid="${esc(p.id)}">詳細を見る</button> ・ <a ${gmLink(p)}>Googleマップで開く</a>${postOf(p) ? ` ・ <a href="${esc(postOf(p))}" target="_blank" rel="noopener">投稿</a>` : ''}${safeUrl(p.url) ? ` ・ <a href="${esc(p.url)}" target="_blank" rel="noopener">公式サイト</a>` : ''}`);
    pts.push([p.lat, p.lng]);
  });
  LMAP.on('popupopen', ev => { const b = ev.popup.getElement() && ev.popup.getElement().querySelector('.mpd'); if (b) b.onclick = () => placeSheet(b.dataset.pid); });
  if (S.tv.near) { L.circleMarker([S.tv.near.lat, S.tv.near.lng], { radius: 8, color: '#fff', weight: 3, fillColor: '#2b6cd4', fillOpacity: 1 }).addTo(LMAP).bindPopup('現在地'); pts.push([S.tv.near.lat, S.tv.near.lng]); }
  if (pts.length > 1) LMAP.fitBounds(pts, { padding: [30, 30], maxZoom: 14 }); else if (pts.length) LMAP.setView(pts[0], 13);
  if (!ps.length) toast('位置が登録された場所がまだありません');
}
async function drawJapan() {
  const el = $('#jpMap'); if (!el) return;
  let pr; try { pr = await loadPref(); } catch (e) { el.innerHTML = '日本地図のデータを読めませんでした <button class="lnk" data-act="tvView" data-v="jp">もう一度</button>'; return; }   // 20261222c 読み込み中のまま残さない
  const all = recs('travel');
  const cnt = {}; all.forEach(p => { if (!p.pref) return; const c = cnt[p.pref] || (cnt[p.pref] = { w: 0, r: 0 }); p.list === 'reg' ? c.r++ : c.w++; });
  const mx = Math.max(1, ...Object.values(cnt).map(c => c.w + c.r));
  const k = Math.cos(37 * Math.PI / 180);
  // 沖縄は左上の枠に寄せて描く
  const tf = (c, [x, y]) => c === 47 ? [130.3 + (x - 126) * 1.5, 39.2 + (y - 25.6) * 1.5] : [x, y];
  let minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
  pr.forEach(p => p.p.forEach(r => r.forEach(pt => { const [x, y] = tf(p.c, pt); minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); })));
  const X = x => ((x - minX) * k).toFixed(2), Y = y => (maxY - y).toFixed(2);
  const W = ((maxX - minX) * k), H = maxY - minY;
  const fill = c => { const v = cnt[c]; if (!v) return 'var(--line)'; const a = .35 + .65 * (v.w + v.r) / mx; return v.r ? `rgba(11,122,82,${a})` : `rgba(197,216,0,${a})`; };
  const paths = pr.map(p => `<path data-act="tvPref" data-v="${p.c}" class="${+S.tv.pref === p.c ? 'sel' : ''}" fill="${fill(p.c)}" d="${p.p.map(r => 'M' + r.map(pt => { const [x, y] = tf(p.c, pt); return X(x) + ',' + Y(y); }).join('L') + 'Z').join('')}"><title>${esc(p.n)}${cnt[p.c] ? ` 行きたい${cnt[p.c].w}・行きつけ${cnt[p.c].r}` : ''}</title></path>`).join('');
  let ox0 = 1e9, ox1 = -1e9, oy0 = 1e9, oy1 = -1e9;
  (pr.find(p => p.c === 47) || { p: [] }).p.forEach(r => r.forEach(pt => { const [x, y] = tf(47, pt); ox0 = Math.min(ox0, x); ox1 = Math.max(ox1, x); oy0 = Math.min(oy0, y); oy1 = Math.max(oy1, y); }));
  const box = ox0 < 1e9 ? `<rect x="${X(ox0 - .3)}" y="${Y(oy1 + .3)}" width="${((ox1 - ox0 + .6) * k).toFixed(2)}" height="${(oy1 - oy0 + .6).toFixed(2)}" fill="none" stroke="var(--sub)" stroke-width=".04" stroke-dasharray=".15 .1"/>` : '';
  el.className = '';
  el.innerHTML = `<svg viewBox="-0.3 -0.3 ${(W + .6).toFixed(2)} ${(H + .6).toFixed(2)}" role="img" aria-label="都道府県ごとの日本地図">${paths}${box}</svg>`
    + `<div class="lg" style="justify-content:center">${Object.keys(cnt).length ? Object.entries(cnt).sort((a, b) => (b[1].w + b[1].r) - (a[1].w + a[1].r)).map(([c, v]) => `<button class="tag" data-act="tvPref" data-v="${c}">${PREF_NAMES[c]} ${v.w + v.r}</button>`).join(' ') : '場所を追加すると、都道府県ごとに色がつきます'}</div>`;
}
function genreOpts(cat, cur) {
  const L = subsOf(cat);
  if (!L) return '<option value="">（このカテゴリは種類なし）</option>';
  return `<option value="">自動（タグ・名前・メモから）</option>${L.map(g => `<option ${cur === g.k ? 'selected' : ''}>${esc(g.k)}</option>`).join('')}`;
}
function placeSheet(id) {
  const p = id ? get('travel', id) : null;
  const v = k => esc(p ? p[k] ?? '' : '');
  S.edit = p ? { lat: p.lat, lng: p.lng } : { lat: null, lng: null };
  openSheet(`<h2>${p ? '場所を編集' : '場所を追加'}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <form id="placeForm" data-id="${esc(id || '')}">
  <label class="f"><span>名前（必須）</span><input name="name" value="${v('name')}" required placeholder="例：〇〇温泉 / いつものラーメン屋"></label>
  <div class="f2"><label class="f"><span>リスト</span><select name="list"><option value="want" ${!p || p.list === 'want' ? 'selected' : ''}>行きたい</option><option value="reg" ${p && p.list === 'reg' ? 'selected' : ''}>行きつけ</option></select></label>
  <label class="f"><span>カテゴリ</span><select name="cat">${TCATS.map(c => `<option ${p && p.cat === c.k ? 'selected' : ''}>${esc(c.k)}</option>`).join('')}</select></label></div>
  <label class="f"><span>種類</span><select name="genre" id="placeGenre">${genreOpts(p ? p.cat : '観光', p && p.genre)}</select></label>
  <label class="f"><span>タグ（読点・カンマ・空白で区切る）</span><input name="tags" value="${esc(p ? (p.tags || []).join('、') : '')}" placeholder="例：デート、一人旅、冬"></label>
  <label class="f"><span>住所・場所</span><input name="addr" value="${v('addr')}" placeholder="例：栃木県日光市山内2301"></label>
  <div class="row" style="margin:-4px 0 10px"><button type="button" class="btn sm" data-act="geoSearch">${IC.search}住所・名前から位置を探す</button><button type="button" class="btn sm" data-act="geoHere">${IC.nav}現在地にする</button></div>
  <div class="cands" id="cands"></div>
  <label class="f"><span>Googleマップのリンク（任意・貼ると位置も読み取ります）</span><input name="gmap" value="${v('gmap')}" inputmode="url" data-on="gmapPaste" placeholder="https://maps.app.goo.gl/... など"></label>
  <div class="muted" id="posInfo" style="margin:-4px 0 12px"></div>
  <label class="f"><span>メモ</span><textarea name="memo" rows="3" placeholder="おすすめ・行きたい理由・注文するもの など">${v('memo')}</textarea></label>
  <label class="f"><span>サイトURL（任意）</span><input name="url" value="${v('url')}" inputmode="url"></label>
  <div class="row"><button class="btn pri" type="submit">${IC.check}保存</button>${p ? `<button class="btn del" type="button" data-act="delPlace" data-id="${esc(id)}">${IC.trash}削除</button>` : ''}</div>
  </form>`);
  posInfo();
}
function posInfo() {
  const e = $('#posInfo'); if (!e) return;
  e.innerHTML = S.edit.lat != null ? `${IC.pin.replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px"')} 位置: ${S.edit.lat.toFixed(5)}, ${S.edit.lng.toFixed(5)}（地図・周辺検索に使います）` : '位置は未設定（なくても保存できます）';
}
function parseGmap(u) {
  let m = u.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) || u.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || u.match(/[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
  return m ? { lat: +m[1], lng: +m[2] } : null;
}
async function geoSearch() {
  const f = $('#placeForm'); const addr = f.addr.value.trim(), name = f.name.value.trim();
  const box = $('#cands'); box.innerHTML = '<div class="muted">探しています…</div>';
  const cands = [];
  try {
    if (addr) {
      const r = await fetch('https://msearch.gsi.go.jp/address-search/AddressSearch?q=' + encodeURIComponent(addr));
      (await r.json()).slice(0, 4).forEach(x => cands.push({ t: x.properties.title, lat: x.geometry.coordinates[1], lng: x.geometry.coordinates[0] }));
    }
    const q = name && addr ? name + ' ' + addr : name || addr;
    if (q) {
      const r = await fetch('https://nominatim.openstreetmap.org/search?format=json&countrycodes=jp&limit=5&accept-language=ja&q=' + encodeURIComponent(q));
      (await r.json()).forEach(x => cands.push({ t: x.display_name, lat: +x.lat, lng: +x.lon }));
      if (!cands.length && name && addr) {
        const r2 = await fetch('https://nominatim.openstreetmap.org/search?format=json&countrycodes=jp&limit=5&accept-language=ja&q=' + encodeURIComponent(name));
        (await r2.json()).forEach(x => cands.push({ t: x.display_name, lat: +x.lat, lng: +x.lon }));
      }
    }
  } catch (e) { }
  S.cands = cands;
  box.innerHTML = cands.length ? '<div class="muted">候補をタップ:</div>' + cands.map((c, i) => `<button type="button" data-act="pickCand" data-i="${i}">${esc(c.t)}</button>`).join('')
    : '<div class="muted">見つかりませんでした。住所を変えるか、Googleマップのリンクを貼ってください。</div>';
}

/* ===== 英単語（毎日30語・間隔反復） ===== */
// 2種類: 日常会話（w:単語 / day:日付）と TOEIC（wt:単語 / tday:日付）
const WSETS = {
  d: { n: '日常会話', s: '日常', raw: WORDS_RAW, p: 'w:', day: 'day:', l: 'AMERICAN ENGLISH', h: '日常会話で使える英語を、毎日30語' },
  t: { n: 'TOEIC', s: 'TOEIC', raw: typeof TOEIC_RAW !== 'undefined' ? TOEIC_RAW : [], p: 'wt:', day: 'tday:', l: 'TOEIC 600 → 730', h: 'TOEICによく出るビジネス英語を、毎日30語' },
  // 漢検（20261222c）：英単語と同じしくみ（毎日30字・1→3→7→14→30→60日後に復習）。記録は words ストアに kk3: などで入る
  // 3級・準2級・2級をまとめ、毎日ランダムに30字（20261222c）。各字の級は pos に残す
  kk: { n: '漢検 3級〜2級', s: '漢検', kj: '3級〜2級', rnd: 1, raw: typeof KANKEN_RAW !== 'undefined' ? [['k3', '3級'], ['kp2', '準2級'], ['k2', '2級']].flatMap(([k, g]) => (KANKEN_RAW[k] || []).map(a => [a[0], '漢検' + g + ' · ' + a[3] + '画', [a[1] && '音 ' + a[1], a[2] && '訓 ' + a[2]].filter(Boolean).join(' ／ '), a[1], a[2], a[3], a[4] || '', g])) : [], p: 'kk:', day: 'kkday:', l: 'KANKEN 3級〜2級', h: '漢検3級・準2級・2級から、毎日ランダムに30字' },
};
const wKj = set => !!(WSETS[set] && WSETS[set].kj), wU = set => wKj(set) ? '字' : '語';
const WORDS = Object.entries(WSETS).flatMap(([k, s]) => s.raw.map(a => ({ id: s.p + a[0], set: k, w: a[0], pos: a[1], ja: a[2], def: a[3], core: a[4], diff: a[5], ex: a[6], exj: a[7] })));
const WMAP = Object.fromEntries(WORDS.map(w => [w.id, w]));
const DAILY = 30, INT = [0, 1, 3, 7, 14, 30, 60];
const wSet = () => { const v = S.wset || localStorage.getItem('hm_wset') || 'd'; return WSETS[v] ? v : (/^k/.test(v) ? 'kk' : 'd'); };
const wOf = set => WORDS.filter(w => w.set === set);
const isW = (id, set) => !!WMAP[id] && WMAP[id].set === set;
// まだ覚えていない語から、今日の30語。漢検は日付で決まる順にまぜる（同じ日なら何度開いても同じ30字）
function wPick(set) {
  const xs = wOf(set).filter(w => !get('words', w.id)); if (!WSETS[set].rnd) return xs.slice(0, DAILY).map(w => w.id);
  let h = 2166136261; for (const c of set + today()) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const rnd = () => { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; return h / 4294967296; }, a = xs.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a.slice(0, DAILY).map(w => w.id);
}
// 復習が30以上たまっている日は、今日の新しい語を10にする（「30にもどす」で元に戻せる） 20261222c
const W_LIGHT = 10, wDue = set => recs('words').filter(r => isW(r.id, set) && r.due <= today()).length;
function todaySet(set = wSet()) {
  const id = WSETS[set].day + today();
  let d = get('words', id);
  if (!d) { const L = wPick(set), light = wDue(set) >= 30; d = put('words', { id, list: light ? L.slice(0, W_LIGHT) : L, light: light ? 1 : 0 }); }
  else if (!d.light && !d.full && wDue(set) >= 30 && d.list.length > W_LIGHT && !d.list.some(x => get('words', x))) d = put('words', { ...d, list: d.list.slice(0, W_LIGHT), light: 1 });
  return d;
}
function wordStats(set = wSet()) {
  const t = today(), d = get('words', WSETS[set].day + t);
  const list = d ? d.list : (L0 => wDue(set) >= 30 ? L0.slice(0, W_LIGHT) : L0)(wPick(set));   // 20261222c まだ今日の分を作っていない日も、復習が多ければ10語で数える
  const ws = recs('words').filter(r => isW(r.id, set));
  const actOn = s => Object.values(WSETS).some(x => (get('words', x.day + s) || {}).act);
  let streak = 0, day = actOn(t) ? t : addD(t, -1);
  while (actOn(day)) { streak++; day = addD(day, -1); }
  return {
    todayTotal: list.length, todayDone: list.filter(id => get('words', id)).length,
    due: ws.filter(r => r.due <= t).length, mastered: ws.filter(r => r.lv >= 4).length, learned: ws.length, streak, left: wOf(set).length - ws.length,
  };
}
// 20261222c 英単語・漢字・コードを合わせた連続日数
function learnStreak() {
  const on = s => Object.values(WSETS).some(x => (get('words', x.day + s) || {}).act) || CODE_LANGS.some(L => (get('words', `cday:${L.k}:${s}`) || {}).act);
  const t = today(); let n = 0, d = on(t) ? t : addD(t, -1); while (on(d) && n < 3650) { n++; d = addD(d, -1); } return { n, today: on(t) };
}
const learnLine = () => { const L = learnStreak(); return `<p class="lstk">${IC.fire ? IC.fire.replace('<svg', '<svg style="width:13px;height:13px;vertical-align:-2px;color:#e86a1a"') : ''}英単語・漢字・コードのどれかを続けた日：<b class="num">${L.n}日連続</b>${L.today ? '' : '<small class="muted">（今日1問で続きます）</small>'}</p>`; };
// 20261222c これから7日の復習の見通し（単語・漢字ごと）
function wFcHtml(set) {
  const t = today(), rs = recs('words').filter(r => isW(r.id, set) && r.due), U = WSETS[set] && /漢字|kan/i.test(set + (WSETS[set].n || '')) ? '字' : '語';
  const ds = Array.from({ length: 7 }, (_, i) => addD(t, i)), n = ds.map((d, i) => rs.filter(r => i ? r.due === d : r.due <= d).length), mx = Math.max(1, ...n);
  if (!rs.length) return '';
  return `<div class="wfc"><div class="muted" style="font-size:12px;margin:0 0 4px">これから7日の復習（定着 ${rs.filter(r => r.lv >= 4).length}/${rs.length}）</div><div class="wfcg">${ds.map((d, i) => `<span><i style="height:${Math.round(n[i] / mx * 36) + 2}px"></i><b class="num">${n[i]}</b><small>${i ? WD[pd(d).getDay()] : '今日'}</small></span>`).join('')}</div></div>`;
}
function markAct(set) { const d = todaySet(set); if (!d.act) put('words', { ...d, act: 1 }); }
function learn(id, ok) {
  const t = today(), r = get('words', id);
  put('words', { ...(r || {}), id, lv: ok ? Math.max(1, r ? r.lv : 1) : 0, due: ok ? addD(t, 1) : t, first: r ? r.first : t });
  markAct(WMAP[id].set);
}
function review(id, ok) {
  const t = today(), r = get('words', id) || { id, lv: 0, first: t };
  const lv = ok ? Math.min(6, (r.lv || 0) + 1) : 0;
  put('words', { ...r, lv, due: ok ? addD(t, INT[lv]) : t, last: t });
  markAct(WMAP[id].set);
}
let VOICE = null, VOICE_JA = null;
function pickVoice() {
  const all = speechSynthesis.getVoices(), vs = all.filter(v => /en[-_]US/i.test(v.lang)), ja = all.filter(v => /^ja/i.test(v.lang));
  VOICE = vs.find(v => /Samantha|Aria|Jenny|Google US English|Ava|Allison/i.test(v.name)) || vs[0] || null;
  VOICE_JA = ja.find(v => /Kyoko|Otoya|Nanami|Google 日本語|O-ren|Haruka/i.test(v.name)) || ja[0] || null;   // 漢検の読み 20261222c
}
if ('speechSynthesis' in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }
function say(text, lang) {
  if (!('speechSynthesis' in window)) return toast('この端末は読み上げに対応していません');
  speechSynthesis.cancel();
  const ja = lang === 'ja', u = new SpeechSynthesisUtterance(text); u.lang = ja ? 'ja-JP' : 'en-US'; u.rate = ja ? .9 : .92; const v = ja ? VOICE_JA : VOICE; if (v) u.voice = v;
  speechSynthesis.speak(u);
}
const sayBtn = (t, ja) => `<button class="say" data-act="say" data-t="${esc(t)}"${ja ? ' data-lang="ja"' : ''} aria-label="${ja ? '読みを聞く' : '発音を聞く'}">${IC.sound}</button>`;
// 漢検の読みを声にする：「くわだ（てる）」→「くわだてる」、読みと読みの間は「、」で区切る
const kjSpeak = (...xs) => xs.filter(Boolean).join('・').replace(/[（）]/g, '').split('・').filter(Boolean).join('、');
const kjDetail = w => `<div class="wd kjd"><div><div class="k">音読み</div><span class="kjr">${esc(w.def || '—')}${w.def ? sayBtn(kjSpeak(w.def), 1) : ''}</span></div><div><div class="k">訓読み</div><span class="kjr">${esc(w.core || '—')}${w.core ? sayBtn(kjSpeak(w.core), 1) : ''}</span></div>
  <div><div class="k">画数・級</div>${esc(w.diff)}画 · 漢検${esc(w.exj || WSETS[w.set].kj)}${w.ex ? ` · 「${esc(w.ex)}」でも正解` : ''}</div>
  ${kjEx(w)}
  <div class="muted" style="font-size:12px">字の級は日本漢字能力検定協会の級別漢字表（2020年度の変更後）。読み・画数はKANJIDIC2、例のことばと読みはJMdict（どちらもEDRDG・CC BY-SA 4.0）で、音訓には常用漢字表にない読みも含みます。</div></div>`;
// 例：その字を使うことば（最大2語）と読み。音声は読み（ひらがな）を日本語の声で読む 20261222c
const kjEx = w => { const xs = (typeof KANKEN_EX !== 'undefined' && (KANKEN_EX[w.w] || (w.ex && KANKEN_EX[w.ex]))) || []; return xs.length ? `<div class="ex kjex"><div class="k">例</div>${xs.map(([t, r]) => `<div class="kjexr"><b>${esc(t)}</b><span class="muted">${esc(r)}</span>${sayBtn(r, 1)}</div>`).join('')}</div>` : ''; };
const wDetail = w => wKj(w.set) ? kjDetail(w) : `<div class="wd"><div><div class="k">MEANING</div>${esc(w.ja)}</div><div><div class="k">DEFINITION</div><i>${esc(w.def)}</i></div>
  <div><div class="k">CORE IMAGE</div>${esc(w.core)}</div><div><div class="k">類義語との違い</div>${esc(w.diff)}</div>
  <div class="ex"><div class="en"><span>${esc(w.ex)}</span>${sayBtn(w.ex)}</div><div class="muted" style="font-size:13px;margin-top:3px">${esc(w.exj)}</div></div></div>`;
function wordCard(w, mode) {
  const r = get('words', w.id);
  const st = r ? (r.lv >= 1 ? `<span class="st ok">${r.lv >= 4 ? '定着' : 'Lv' + r.lv}</span>` : '<span class="st re">あやしい</span>') : '';
  return `<details class="wc${wKj(w.set) ? ' kj' : ''}" ${S.openW === w.id ? 'open' : ''}><summary>${wKj(w.set) ? sayBtn(kjSpeak(w.def, w.core), 1) : sayBtn(w.w)}<div class="m"><span class="ww">${esc(w.w)}</span><span class="wp">${esc(w.pos)}</span><div class="wj">${esc(w.ja)}</div></div>${st}</summary>${wDetail(w)}
    ${mode === 'learn' ? `<div class="row" style="padding:0 14px 14px"><button class="btn sm pri" data-act="learn" data-id="${esc(w.id)}" data-v="1">${IC.check}覚えた</button><button class="btn sm" data-act="learn" data-id="${esc(w.id)}" data-v="0">あやしい（今日もう一度）</button></div>` : ''}</details>`;
}
VIEWS.words = () => {
  const set = wSet(), W = WSETS[set], st = wordStats(set);
  const sb = ks => `<div class="seg">${ks.map(([k, s]) => `<button data-act="wset" data-v="${k}" class="${k === set ? 'on' : ''}">${s.n}</button>`).join('')}</div>`, E = Object.entries(WSETS), kj = wKj(set), U = wU(set);
  const sseg = sb([...E.filter(([, s]) => !s.kj), ...E.filter(([, s]) => s.kj)]);   // 20261222c 3つを同じ幅で1列に
  const tabs = `<div class="seg">${[['today', `今日の${todaySet(set).list.length}${U}`], ['review', `復習 ${st.due}`], ['all', kj ? '覚えた漢字' : '覚えた単語']].map(([k, l]) => `<button data-act="wtab" data-v="${k}" class="${S.wtab === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (S.wtab === 'today') {
    const d = todaySet(set);
    const ws = d.list.map(id => WMAP[id]).filter(Boolean);
    const done = ws.filter(w => get('words', w.id)).length;
    body = `<div class="prog"><i style="width:${ws.length ? done / ws.length * 100 : 0}%"></i></div>
    ${d.light ? `<div class="wlight">復習が${wDue(set)}${U}たまっているので、今日の新しい${kj ? '漢字' : '単語'}は${W_LIGHT}${U}にしました。復習を先に。<button class="lnk" data-act="wFull">30${U}にもどす</button></div>` : ''}
    <div class="sec"><h3>今日の${kj ? '漢字' : '単語'} ${done}/${ws.length}</h3><span class="muted">${kj ? 'タップで読み・画数' : 'タップで詳しく・🔊で発音'}</span></div>
    <div class="card">${ws.length ? ws.map(w => wordCard(w, 'learn')).join('') : `<div class="empty">新しい${kj ? '漢字' : '単語'}はすべて学習済みです。${kj ? '' : '追加の単語を準備中です。'}復習を続けましょう。</div>`}</div>`;
  } else if (S.wtab === 'review') {
    const t = today();
    if (!S.fc || !S.fc.q.length || S.fc.set !== set) S.fc = { set, q: recs('words').filter(r => isW(r.id, set) && r.due <= t).sort((a, b) => a.lv - b.lv).map(r => r.id), show: false, n: 0 };
    const id = S.fc.q[0], w = WMAP[id];
    body = w ? `<div class="flash${kj ? ' kj' : ''}"><div class="muted">残り ${S.fc.q.length}${U} · ${kj ? 'この漢字の読みは？' : 'この単語の意味は？'}</div>
      <div class="big">${esc(w.w)}</div><div class="row" style="margin-top:0">${kj ? '' : sayBtn(w.w)}<span class="muted">${esc(w.pos)}</span></div>
      ${S.fc.show ? wDetail(w) + `<div class="row"><button class="btn" data-act="fc" data-v="0">${IC.x}忘れた</button><button class="btn pri" data-act="fc" data-v="1">${IC.check}覚えてた</button></div>`
        : `<div class="row"><button class="btn lime" data-act="fcShow">答えを見る</button></div>`}</div>`
      : `<div class="flash"><div class="big" style="font-size:22px">復習待ちはありません 🎉</div><div class="muted">覚えた${kj ? '漢字' : '単語'}は 1→3→7→14→30→60日後 に復習に出てきます。</div></div>`;
  } else {
    const ws = recs('words').filter(r => isW(r.id, set)).sort((a, b) => (b.lv - a.lv) || a.id.localeCompare(b.id));
    body = `<div class="sec"><h3>学習した${kj ? '漢字' : '単語'} ${ws.length}</h3><span class="muted">全${wOf(set).length}${U}中</span></div>
    <div class="card">${ws.length ? ws.map(r => wordCard(WMAP[r.id], 'view')).join('') : '<div class="empty">まだありません</div>'}</div>`;
  }
  return hd(kj ? '漢検' : '英単語') + `<div class="page">
  <div class="hero2"><div class="l">${esc(W.l)} · DAILY ${DAILY}</div><h2>${esc(W.h)}</h2></div>
  ${sseg}
  ${learnLine()}${wFcHtml(set)}<div class="stat3"><div class="fire"><b class="num">${st.streak}</b><span>連続日数</span></div><div><b class="num">${st.mastered}</b><span>定着</span></div><div><b class="num">${st.due}</b><span>復習待ち</span></div><div><b class="num">${st.learned}</b><span>学習済み</span></div></div>
  ${tabs}${body}</div>`;
};

/* ===== コード学習（Python / C / C++ / ITパスポート・毎日10問・間隔反復）
   記録は英単語と同じ words ストアに入れる（問題 c:<言語>:<番号>、日ごと cday:<言語>:<日付>）。 ===== */
const CDAILY = 10;
const CODE_Q = {};
for (const L of CODE_LANGS) (CODE_RAW[L.k] || []).forEach((a, i) => { const id = `c:${L.k}:${i + 1}`; CODE_Q[id] = { id, lang: L.k, cat: a[0], q: a[1], code: a[2], ans: a[3], wrong: a[4], exp: a[5] }; });
const cLang = () => S.cl || localStorage.getItem('hm_cl') || 'py';
const cOf = lang => Object.values(CODE_Q).filter(q => q.lang === lang);
// 20261222c 復習が10問以上たまっている日は、新しい問題を5問にする
const cDueN = lang => recs('words').filter(r => CODE_Q[r.id] && CODE_Q[r.id].lang === lang && r.due <= today()).length;
const cWeak = lang => { const m = {}; recs('words').forEach(r => { const q = CODE_Q[r.id]; if (!q || q.lang !== lang) return; const o = (m[q.cat] = m[q.cat] || [0, 0]); o[0] += r.ok || 0; o[1] += (r.ok || 0) + (r.ng || 0); }); return Object.entries(m).filter(([, v]) => v[1]).map(([c, v]) => ({ c, r: v[0] / v[1], n: v[1] })).sort((a, b) => a.r - b.r); };
const cLim = lang => cDueN(lang) >= 10 ? 5 : CDAILY;
const cNew = lang => cOf(lang).filter(q => !get('words', q.id)).slice(0, cLim(lang)).map(q => q.id);
function cDay(lang, make) {
  const id = `cday:${lang}:${today()}`;
  let d = get('words', id);
  if (!d && make) d = put('words', { id, list: cNew(lang), res: {} });
  return d;
}
function codeStats(lang) {
  const t = today();
  const rs = recs('words').filter(r => CODE_Q[r.id] && (!lang || CODE_Q[r.id].lang === lang));
  const actOn = s => CODE_LANGS.some(L => (get('words', `cday:${L.k}:${s}`) || {}).act);
  let streak = 0, day = actOn(t) ? t : addD(t, -1);
  while (actOn(day)) { streak++; day = addD(day, -1); }
  const d = lang ? cDay(lang) : null;
  const ok = rs.reduce((n, r) => n + (r.ok || 0), 0), ng = rs.reduce((n, r) => n + (r.ng || 0), 0);
  return {
    streak, due: rs.filter(r => r.due <= t).length, mastered: rs.filter(r => r.lv >= 4).length, learned: rs.length,
    total: lang ? cOf(lang).length : Object.keys(CODE_Q).length,
    todayTotal: d ? d.list.length : lang ? cNew(lang).length : 0, todayDone: d ? Object.keys(d.res || {}).length : 0,
    rate: ok + ng ? Math.round(ok / (ok + ng) * 100) : null,
  };
}
function cAnswer(id, ok, mode) {
  const t = today(), r = get('words', id) || { id, lv: 0, first: t };
  const lv = mode === 'today' ? (ok ? Math.max(1, r.lv || 0) : 0) : (ok ? Math.min(6, (r.lv || 0) + 1) : 0);
  const due = ok ? addD(t, mode === 'today' ? 1 : INT[lv]) : t;
  put('words', { ...r, lv, due, last: t, ok: (r.ok || 0) + (ok ? 1 : 0), ng: (r.ng || 0) + (ok ? 0 : 1) });
  const d = cDay(CODE_Q[id].lang, true);
  put('words', { ...d, act: 1, res: mode === 'today' ? { ...(d.res || {}), [id]: ok ? 1 : 0 } : (d.res || {}) });
}
function hsh(s) { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }
function cChoices(q) {
  const a = [q.ans, ...q.wrong]; let h = hsh(q.id);
  for (let i = a.length - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const KW = {
  py: 'def return if elif else for while in not and or is import from class try except finally with as lambda True False None break continue pass yield global',
  c: 'int char double float void long short unsigned signed return if else for while do switch case default break continue struct static const sizeof enum typedef #include #define',
  ip: '',
  cpp: 'int char double float void long unsigned bool auto return if else for while do switch case default break continue struct class public private protected virtual override const static template typename namespace using new delete try catch throw true false nullptr operator',
};
const KWS = Object.fromEntries(Object.entries(KW).map(([k, v]) => [k, new Set(v.split(' '))]));
function hl(code, lang) {
  const re = lang === 'py' ? /(#.*$)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_]\w*\b)/gm
    : /(\/\/.*$|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(\b\d+(?:\.\d+)?\b)|(#\s*[a-z]+|\b[A-Za-z_]\w*\b)/gm;
  let out = '', last = 0;
  code.replace(re, (m, c, s, n, w, off) => {
    out += esc(code.slice(last, off)); last = off + m.length;
    const cls = c ? 'tk-c' : s ? 'tk-s' : n ? 'tk-n' : KWS[lang].has(m) ? 'tk-k' : '';
    out += cls ? `<span class="${cls}">${esc(m)}</span>` : esc(m);
    return m;
  });
  return out + esc(code.slice(last));
}
const JP = /[ぁ-んァ-ヶ一-龠]/;
const cTxt = s => JP.test(s) ? `<span>${esc(s)}</span>` : `<code>${esc(s)}</code>`;
// 20261222c ヒント＝解説の最初の一文（答えそのものは伏せる）
const cHint = q => { let h = String(q.exp || '').split(/(?<=。)/)[0] || ''; const a = String(q.ans || '').trim(); if (a.length >= 1) h = h.split(a).join('〇〇'); return h.length > 90 ? h.slice(0, 88) + '…' : h; };
const cPre = q => q.code ? `<pre class="code">${hl(q.code, q.lang)}</pre>` : '';
function cQuiz(q, pick, label) {
  const ch = cChoices(q), done = pick != null, ok = done && ch[pick] === q.ans;
  return `<div class="cq" id="cq"><div class="cqh"><span class="ccat">${esc(q.cat)}</span><span class="muted">${label}</span></div>
    <div class="cqq">${esc(q.q)}</div>${cPre(q)}
    ${!done && q.exp ? `<details class="chint"><summary>ヒントを見る</summary>${esc(cHint(q))}</details>` : ''}
    <div class="cch">${ch.map((c, i) => `<button class="cc ${done ? (c === q.ans ? 'ok' : i === pick ? 'ng' : 'dim') : ''}" data-act="cpick" data-id="${esc(q.id)}" data-i="${i}" ${done ? 'disabled' : ''}><b>${'ABCD'[i]}</b>${cTxt(c)}</button>`).join('')}</div>
    ${done ? `<div class="cres ${ok ? 'ok' : 'ng'}"><b>${ok ? '正解！' : '不正解'}</b>${ok ? '' : ` 正解は ${cTxt(q.ans)}`}</div>
    <div class="cexp"><div class="k">解説</div>${esc(q.exp)}</div>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn pri" data-act="cnext">次へ${IC.right}</button></div>` : ''}</div>`;
}
function cItem(q) {
  const r = get('words', q.id);
  const st = r ? (r.lv >= 4 ? '<span class="st ok">定着</span>' : r.lv >= 1 ? `<span class="st ok">Lv${r.lv}</span>` : '<span class="st re">要復習</span>') : '';
  const first = q.code ? q.code.split('\n').find(s => s.trim()) : '';
  return `<details class="wc"><summary><div class="m"><span class="ccat">${esc(q.cat)}</span> <span class="cqs">${esc(q.q)}</span>${first ? `<div class="cqs"><code>${esc(first.length > 44 ? first.slice(0, 44) + '…' : first)}</code></div>` : ''}</div>${st}</summary>
    <div class="wd">${cPre(q)}<div><div class="k">答え</div>${cTxt(q.ans)}</div><div><div class="k">解説</div>${esc(q.exp)}</div>${r ? `<div class="muted" style="font-size:12px">正解 ${r.ok || 0}回 · 不正解 ${r.ng || 0}回</div>` : ''}</div></details>`;
}
VIEWS.code = () => {
  const L = cLang(), Lo = CODE_LANGS.find(l => l.k === L) || CODE_LANGS[0], st = codeStats(L), all = codeStats();
  const tab = S.ctab || 'today', t = today();
  const lseg = `<div class="seg">${CODE_LANGS.map(l => `<button data-act="clang" data-v="${l.k}" class="${l.k === L ? 'on' : ''}">${l.s || l.n}</button>`).join('')}</div>`;
  const tabs = `<div class="seg">${[['today', `今日の${st.todayTotal || CDAILY}問`], ['review', `復習 ${st.due}`], ['all', '解いた問題']].map(([k, l]) => `<button data-act="ctab" data-v="${k}" class="${tab === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
  const cur = S.cshow && CODE_Q[S.cshow.id] && CODE_Q[S.cshow.id].lang === L && S.cshow.mode === tab ? S.cshow : null;
  let body = '';
  if (tab === 'today') {
    const d = cDay(L, true), ids = d.list.filter(id => CODE_Q[id]), res = d.res || {};
    const done = Object.keys(res).length, next = ids.find(id => !(id in res));
    const prog = `<div class="prog"><i style="width:${ids.length ? done / ids.length * 100 : 0}%"></i></div>`;
    const few = ids.length && ids.length <= 5 && ids.length < CDAILY && st.due >= 10 ? `<p class="muted" style="margin:6px 2px">復習が${st.due}問たまっているので、今日の新しい問題は${ids.length}問にしています。</p>` : '';   // 20261222c
    if (cur) body = few + prog + cQuiz(CODE_Q[cur.id], cur.pick, `今日 ${ids.indexOf(cur.id) + 1}/${ids.length}`);
    else if (next) body = few + prog + cQuiz(CODE_Q[next], null, `今日 ${ids.indexOf(next) + 1}/${ids.length}`);
    else if (!ids.length) body = `<div class="flash"><div class="big" style="font-size:22px">${esc(Lo.n)}の問題はすべて解きました 🎉</div><div class="muted">新しい問題は準備中です。復習を続けましょう。</div></div>`;
    else {
      const okN = ids.filter(id => res[id]).length;
      body = prog + `<div class="flash"><div class="muted">今日の${esc(Lo.n)}</div><div class="big">${okN} / ${ids.length} 正解</div>
        <div class="muted">${okN === ids.length ? '全問正解！' : '間違えた問題は「復習」に入っています。'}${CODE_LANGS.filter(l => l.k !== L).map(l => l.s || l.n).join('・')}もどうぞ。</div></div>
        <div class="sec"><h3>今日の問題</h3><span class="muted">タップで解説</span></div><div class="card">${ids.map(id => cItem(CODE_Q[id])).join('')}</div>`;
    }
  } else if (tab === 'review') {
    const wk = cWeak(L), wr = c => { const x = wk.find(y => y.c === c); return x ? x.r : 1; };   // 20261222c 間違えやすい分野から先に
    if (!S.cfq || S.cfq.lang !== L) S.cfq = { lang: L, q: recs('words').filter(r => CODE_Q[r.id] && CODE_Q[r.id].lang === L && r.due <= t).sort((a, b) => wr(CODE_Q[a.id].cat) - wr(CODE_Q[b.id].cat) || a.lv - b.lv).map(r => r.id) };
    const id = cur ? cur.id : S.cfq.q[0], wl = wk.filter(x => x.n >= 3 && x.r < 0.6).slice(0, 3);
    body = (wl.length && id ? `<p class="muted cweak">間違えやすい分野：${wl.map(x => `${esc(x.c)} ${Math.round(x.r * 100)}%`).join('・')}。この分野の復習から先に出しています。</p>` : '') + (id ? cQuiz(CODE_Q[id], cur ? cur.pick : null, `残り ${S.cfq.q.length}問`)
      : `<div class="flash"><div class="big" style="font-size:22px">復習待ちはありません 🎉</div><div class="muted">正解した問題は 1→3→7→14→30→60日後 に、間違えた問題はその日のうちに復習に出てきます。</div></div>`);
  } else {
    const rs = cOf(L).filter(q => get('words', q.id));
    body = `<div class="sec"><h3>解いた問題 ${rs.length}</h3><span class="muted">全${cOf(L).length}問中</span></div>
    <div class="card">${rs.length ? rs.map(cItem).join('') : '<div class="empty">まだありません</div>'}</div>`;
  }
  return hd('コード学習') + `<div class="page">
  <div class="hero2"><div class="l">${esc(Lo.e)} · DAILY ${CDAILY}</div><h2>${esc(Lo.n)}を、毎日${CDAILY}問ずつ</h2><div class="row">${(Lo.tags || ['構文', '関数', '出力を当てる', '間違い探し']).map(s => `<span class="tag">${esc(s)}</span>`).join('')}</div></div>
  ${lseg}
  ${learnLine()}<div class="stat3"><div class="fire"><b class="num">${all.streak}</b><span>連続日数</span></div><div><b class="num">${st.rate == null ? '-' : st.rate + '%'}</b><span>正解率</span></div><div><b class="num">${st.due}</b><span>復習待ち</span></div><div><b class="num">${st.mastered}</b><span>定着</span></div></div>
  ${tabs}${Lo.note ? `<div class="muted cnote">${esc(Lo.note)}</div>` : ''}${body}</div>`;
};

/* ===== 操作 ===== */
/* ===== 記念日カウントダウン（健康のデータに t:'anniv' で保存。同期のしくみはそのまま） ===== */
const annivs = () => recs('health').filter(r => r.t === 'anniv' && /^\d{2}-\d{2}$/.test(r.md || ''));
function annivNext(a, t = today()) {
  const [mm, dd] = a.md.split('-').map(Number), ty = pd(t).getFullYear();
  const mk = y => ymd(new Date(y, mm - 1, Math.min(dd, new Date(y, mm, 0).getDate())));   // 2/29 はうるう年以外 2/28
  let d = mk(ty); if (d < t) d = mk(ty + 1);
  return { d, n: Math.round((pd(d) - pd(t)) / 864e5), yrs: a.y ? pd(d).getFullYear() - a.y : null };
}
const annivList = () => annivs().map(a => ({ ...a, ...annivNext(a) })).sort((a, b) => a.n - b.n || String(a.name).localeCompare(String(b.name), 'ja'));
const annivWhat = a => a.yrs > 0 ? (a.kind === '誕生日' ? `${a.yrs}歳` : `${a.yrs}周年`) : '';
const annivLeft = n => n === 0 ? '今日' : n === 1 ? '明日' : `あと${n}日`;
function annivHtml() {
  const L = annivList();
  if (!L.length) return `<button class="anv anv0" data-act="annivOpen">${IC.gift}<span>誕生日や記念日を登録すると、ここに「あと○日」が出ます</span>${IC.plus}</button>`;
  return `<div class="dlbox anvbox"><div class="dlh"><b>${IC.gift}記念日</b><span></span><button class="lnk" data-act="annivOpen">${L.length > 3 ? `すべて（${L.length}） ›` : '編集 ›'}</button></div>
  ${L.slice(0, 3).map(a => `<button class="anvl ${a.n <= 30 ? 'near' : ''}" data-act="annivOpen"><span class="ai">${a.kind === '誕生日' ? IC.cake : IC.gift}</span><span class="am"><b>${esc(a.name)}</b><span class="muted">${md(a.d)}${annivWhat(a) ? ` · ${annivWhat(a)}` : ''}</span></span><span class="an num">${annivLeft(a.n)}</span></button>`).join('')}</div>`;
}
function annivSheet(id) {
  const L = annivList(), e = id ? get('health', id) : null;
  openSheet(`<h2>記念日<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  ${L.length ? `<div class="card" style="margin:0 0 12px">${L.map(a => `<div class="anvr ${a.n <= 30 ? 'near' : ''}"><div><b>${esc(a.name)}</b><span class="muted">${esc(a.kind || '記念日')} · ${+a.md.slice(0, 2)}/${+a.md.slice(3)}${a.y ? `（${a.y}年）` : ''}${annivWhat(a) ? ` · 次で${annivWhat(a)}` : ''}</span></div><b class="num">${annivLeft(a.n)}</b><button class="icb" data-act="annivOpen" data-id="${esc(a.id)}" aria-label="編集">${IC.edit}</button></div>`).join('')}</div>` : ''}
  <div class="card" style="margin:0"><div class="pad"><div style="font-weight:700;margin-bottom:8px">${e ? '編集' : '追加'}</div>
    <label class="f"><span>名前</span><input id="anName" value="${esc(e ? e.name : '')}" placeholder="例 母の誕生日"></label>
    <div class="f2"><label class="f"><span>日付</span><input id="anDate" type="date" value="${e ? (e.y ? e.y : '2000') + '-' + e.md : ''}"></label>
      <label class="f"><span>種類</span><select id="anKind">${['誕生日', '記念日'].map(k => `<option ${e && e.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select></label></div>
    <label class="ck2"><input type="checkbox" id="anYear" ${!e || e.y ? 'checked' : ''}> 年も使う（何歳・何周年を出す）</label>
    <div class="row" style="margin-top:10px"><button class="btn pri" data-act="annivSave" data-id="${esc(e ? e.id : '')}">${IC.check}保存</button>${e ? `<button class="btn del" data-act="annivDel" data-id="${esc(e.id)}">${IC.trash}削除</button>` : ''}</div>
    <p class="muted" style="margin-top:8px;font-size:12px">毎年くり返します。30日以内になると、ホームで目立つ色になります。</p></div></div>`);
}

/* ===== 筋トレの次のメニュー提案（筋トレアプリ /kintore/ の記録を読むだけ。書き換えない） ===== */
const GYM_PARTS = ['胸', '背中', '脚', '肩', '腕'];
const GYM_U = { e_dips: 'bw', e_pushup: 'bw', e_chin: 'bw', e_crunch: 'bw', e_plank: 'sec', e_roller: 'bw' };
const GYM_START = { 胸: [['e_bench', 'ベンチプレス'], ['e_incdb', 'インクラインダンベルプレス']], 背中: [['e_latpd', 'ラットプルダウン'], ['e_srow', 'シーテッドロウ']], 脚: [['e_squat', 'スクワット'], ['e_legpress', 'レッグプレス']], 肩: [['e_sp', 'ショルダープレス'], ['e_side', 'サイドレイズ']], 腕: [['e_curl', 'アームカール'], ['e_tri', 'トライセプスエクステンション']] };
const kg = v => String(Math.round(v * 100) / 100);
function gymDB() {
  let a = {}, b = {};
  try { a = JSON.parse(localStorage.getItem('km_d') || '{}') || {}; } catch (e) { }   // 同じ端末の筋トレアプリの記録
  try { b = JSON.parse(localStorage.getItem('hm_gym') || '{}') || {}; } catch (e) { }   // Apps Script から読んだ記録
  const o = { ...b };
  Object.entries(a).forEach(([id, r]) => { if (r && (!o[id] || (r.u || 0) >= (o[id].u || 0))) o[id] = r; });
  return o;
}
let gymBusy = false, gymAt = 0;
async function loadGym() {
  if (!pass || gymBusy || Date.now() - gymAt < 5 * 60e3) return;
  gymBusy = true; gymAt = Date.now();
  try { const d = await api('get', { key: 'gym' }); if (d && typeof d === 'object') { localStorage.setItem('hm_gym', JSON.stringify(d)); const b = $('#gymBox'); if (b) b.innerHTML = gymInner(); if (route() === 'review') render(); } }
  catch (e) { } finally { gymBusy = false; }
}
function gymInfo() {
  const D = gymDB(), live = r => r && !r.del;
  const ex = id => live(D[id]) && D[id].t === 'ex' ? D[id] : null;
  const wos = Object.values(D).filter(r => live(r) && r.t === 'wo' && r.date && (r.items || []).length).sort((a, b) => b.date.localeCompare(a.date) || (b.c || 0) - (a.c || 0));
  const partOf = it => (ex(it.ex) || {}).part || it.p || 'その他', nameOf = it => (ex(it.ex) || {}).name || it.n || '';
  const last = {};
  wos.forEach(w => w.items.forEach(it => { const p = partOf(it); if (!last[p] || w.date > last[p]) last[p] = w.date; }));
  const recent = new Set(wos.length ? wos[0].items.map(partOf) : []);
  const order = GYM_PARTS.slice().sort((a, b) => (last[a] || '').localeCompare(last[b] || '') || GYM_PARTS.indexOf(a) - GYM_PARTS.indexOf(b));
  return { wos, last, partOf, nameOf, next: order.find(p => !recent.has(p)) || order[0] };
}
function gymSuggest(G, p) {
  const seen = new Map();
  G.wos.forEach(w => w.items.forEach(it => { if (G.partOf(it) === p && it.ex && !seen.has(it.ex) && (it.sets || []).some(s => +s.r)) seen.set(it.ex, { date: w.date, it }); }));
  const out = [...seen.entries()].slice(0, 3).map(([id, { date, it }]) => {
    const sets = it.sets.filter(s => +s.r), u = GYM_U[id] || '', wt = Math.max(...sets.map(s => +s.w || 0)), n = Math.max(2, sets.length);
    const prev = u === 'sec' ? sets.map(s => s.r).join('・') + '秒' : (wt ? `${kg(wt)}kg × ` : '') + sets.map(s => s.r).join('・') + '回';
    let w = wt, r, why;
    if (u === 'sec') { w = 0; r = Math.max(...sets.map(s => +s.r)) + 5; why = '5秒のばす'; }
    else if (wt > 0 && sets.length >= 2 && sets.every(s => +s.w === wt && +s.r >= 10)) { w = wt + 2.5; r = 8; why = '全セット10回できたので +2.5kg（8回から。10回できたらまた +2.5kg）'; }
    else if (wt > 0) { r = Math.min(10, Math.min(...sets.map(s => +s.r)) + 1); why = '同じ重さで、少ないセットを1回ずつ増やす（10回を目指す）'; }
    else { w = 0; r = Math.min(...sets.map(s => +s.r)) + 1; why = '1回ずつ増やす'; }
    return { id, name: G.nameOf(it), w, r, s: n, u, prev: `前回 ${md(date)}：${prev}`, why };
  });
  (GYM_START[p] || []).forEach(([id, name]) => { if (out.length < 2 && !out.some(x => x.id === id)) out.push({ id, name, w: null, r: 10, s: 3, u: GYM_U[id] || '', prev: 'まだ記録がありません', why: '10回がぎりぎりできる軽めの重さで3セット' }); });
  return out;
}
function gymInner() {
  const G = gymInfo(), cfg = get('health', 'cfg:gym') || {}, t = today();
  const p = cfg.d === t && GYM_PARTS.includes(cfg.part) ? cfg.part : G.next;
  const ed = cfg.d === t && cfg.part === p ? cfg.items || {} : {};
  const L = gymSuggest(G, p).map(x => ({ ...x, ...(ed[x.id] || {}) }));
  const ago = d => { const n = Math.round((pd(t) - pd(d)) / 864e5); return n === 0 ? '今日' : n === 1 ? '昨日' : `${n}日前`; };
  return `<div class="gyh"><div>${IC.fire}<b>次は「${p}」</b>${p === G.next ? '<span class="tag est">提案</span>' : '<span class="tag">変更中</span>'}</div><a class="lnk" href="kintore/">筋トレで記録 ›</a></div>
  <div class="chips sm" style="margin:6px 0 4px">${GYM_PARTS.map(x => `<button class="chip ${x === p ? 'on' : ''}" data-act="gymPart" data-v="${x}">${x}${G.last[x] ? `<small>${ago(G.last[x])}</small>` : ''}</button>`).join('')}</div>
  ${L.map(x => `<div class="gyr"><div class="gyn"><b>${esc(x.name)}</b><span class="muted">${esc(x.prev)}</span></div>
    <div class="gyi">${x.u ? '' : `<label><input type="number" step="2.5" min="0" inputmode="decimal" data-gym="${esc(x.id)}" data-f="w" value="${x.w == null ? '' : kg(x.w)}" placeholder="軽め"><span>kg</span></label>`}<label><input type="number" min="1" inputmode="numeric" data-gym="${esc(x.id)}" data-f="r" value="${x.r}"><span>${x.u === 'sec' ? '秒' : '回'}</span></label><label><input type="number" min="1" max="10" inputmode="numeric" data-gym="${esc(x.id)}" data-f="s" value="${x.s}"><span>セット</span></label></div>
    <div class="muted gyw">${esc(x.why)}</div></div>`).join('')}
  <p class="muted" style="margin-top:8px;font-size:12px;line-height:1.6">${G.wos.length ? `筋トレアプリの記録 ${G.wos.length}回分から、いちばん間があいた部位（直近と同じ部位は避ける）と、前回の重さ・回数を出しています。` : 'まだ筋トレアプリの記録がないので、はじめの目安です。'}あくまで目安なので、部位も数字も変えられます（今日のあいだ残ります）。体調や痛みがあるときは無理をしないでください。</p>`;
}
function gymSet(id, f, v) {
  const t = today(), c = get('health', 'cfg:gym') || {}, G = gymInfo();
  const part = c.d === t && GYM_PARTS.includes(c.part) ? c.part : G.next;
  const items = c.d === t && c.part === part ? { ...(c.items || {}) } : {};
  const n = parseFloat(v); items[id] = { ...(items[id] || {}), [f]: isFinite(n) && n >= 0 ? n : null };
  put('health', { id: 'cfg:gym', d: t, part, items });
}

/* ===== 週1回の自動バックアップ（取るのは Apps Script。ここでは結果を見せるだけ） ===== */
let BK = null; try { BK = JSON.parse(localStorage.getItem('hm_bk') || 'null'); } catch (e) { }
let bkErr = '', bkBusy = false, bkAt = 0;
async function loadBk(force, now) {
  if (!pass || bkBusy || (!force && Date.now() - bkAt < 30 * 60e3)) return;
  bkBusy = true; bkAt = Date.now(); updBk();
  try { BK = await api(now ? 'backupNow' : 'backupInfo'); localStorage.setItem('hm_bk', JSON.stringify(BK)); bkErr = ''; if (now) toast(BK && BK.ok ? 'バックアップを取りました' : 'バックアップに失敗しました'); }
  catch (e) { bkErr = /unknown action/.test(e.message) ? 'old' : e.code === 'net' ? 'net' : e.message; if (now) toast(bkErr === 'old' ? 'Apps Script の更新待ちです' : 'バックアップできませんでした'); }
  finally { bkBusy = false; updBk(); }
}
const dtStr = t => { const d = new Date(t); return `${md(ymd(d))} ${d.getHours()}:${pad(d.getMinutes())}`; };
const bkBad = () => !!(pass && BK && ((BK.ok === false) || (BK.okAt && Date.now() - BK.okAt > 8 * 864e5)));
function bkWarnHtml() {
  if (!bkBad()) return '';
  const why = BK.ok === false ? `${dtStr(BK.at)} の自動バックアップに失敗しました` : `最後のバックアップが ${dtStr(BK.okAt)} から止まっています`;
  return `<button class="bkw" data-act="settings">${IC.flag}<span><b>${why}</b><span class="muted">設定で確かめられます</span></span>${IC.right}</button>`;
}
function bkInner() {
  if (!pass) return `<div class="muted">ログインすると、週1回 自動でドライブにバックアップします。</div>`;
  if (bkErr === 'old') return `<div class="muted">ホームの Apps Script の更新待ちです（PC で gas\\deploy.ps1 を実行すると始まります）。</div>`;
  if (!BK) return `<div class="muted">${bkBusy ? '確認中…' : esc(bkErr ? '状態を読めませんでした（' + (bkErr === 'net' ? '通信できませんでした' : bkErr) + '）' : '確認中…')}</div>`;
  const ok = BK.okAt ? `<div>最終バックアップ：<b class="num">${dtStr(BK.okAt)}</b></div><div class="muted">${(BK.n || 0).toLocaleString()}件 · ドライブの HomeApp/backup に新しい順に${BK.keep || 12}回分</div>` : '<div class="muted">まだ1回も取れていません。</div>';
  const bad = BK.ok === false ? `<div class="bkerr">${dtStr(BK.at)} に失敗しました：${esc(BK.err || '不明なエラー')}（6時間たつと次の通信でもう一度試します）</div>` : bkBad() ? `<div class="bkerr">8日以上バックアップが取れていません。</div>` : '';
  return ok + bad;
}
function updBk() {
  const a = $('#bkBox'); if (a) a.innerHTML = bkInner();
  const w = $('#bkWarn'); if (w) w.innerHTML = bkWarnHtml();
}

/* ===== 横断検索（買い物・旅行・飲食・料理レシピ・ふりかえり・予定・やること） ===== */
const SRCH = { dia: null, diaAt: 0, diaErr: '', sch: null, schAt: 0, schErr: '', busy: 0 };
async function loadSrch() {
  const t = today(), tasks = [];
  if (pass && (!SRCH.dia || Date.now() - SRCH.diaAt > 10 * 60e3)) tasks.push((async () => {
    try { const d = await api('diary', { from: DIARY_START, to: t }); SRCH.dia = (d && d.days) || {}; SRCH.diaErr = ''; }
    catch (e) { SRCH.diaErr = /unknown action/.test(e.message) ? 'ホームの Apps Script の更新待ちです' : e.message; }
    SRCH.diaAt = Date.now();
  })());
  const pw = schPw();
  if (!pw) SRCH.schErr = 'スケジュールのパスワードが未保存です（ホームの「直近の締切」から入れられます）';
  else if (!SRCH.sch || Date.now() - SRCH.schAt > 10 * 60e3) tasks.push((async () => {
    try {
      const r = await fetchT(SCH_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'range', payload: { from: addD(t, -365), to: addD(t, 365), holTo: t }, password: pw }) });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error === 'auth' ? 'スケジュールのパスワードが違います' : j.error);
      SRCH.sch = { events: (j.data || {}).events || [], todos: (j.data || {}).todos || [] }; SRCH.schErr = '';
    } catch (e) { SRCH.schErr = e.message === 'Failed to fetch' ? '通信できませんでした' : toMsg(e); }
    SRCH.schAt = Date.now();
  })());
  if (!tasks.length) return;
  SRCH.busy++; updSrch();
  try { await Promise.all(tasks); } finally { SRCH.busy--; updSrch(); }
}
const snip = (txt, q) => { const s = String(txt || '').replace(/\s+/g, ' '), i = s.toLowerCase().indexOf(String(q).toLowerCase().trim()); return i < 0 ? s.slice(0, 50) : (i > 18 ? '…' : '') + s.slice(Math.max(0, i - 18), i + 40); };
const SR_T = [['shop', '買い物', 'bag'], ['travel', '旅行', 'plane'], ['eat', '飲食', 'food'], ['recipe', '料理レシピ', 'chef'], ['music', '音楽', 'music'], ['media', '本・映画・ドラマ・アニメ', 'film'], ['diary', 'ふりかえり', 'book'], ['ev', '予定', 'cal'], ['todo', 'やること', 'check']];
function srchAll(q) {
  const k = norm(q); if (!k) return null;
  const txt = (...xs) => xs.flat(3).filter(x => x != null && x !== '').join(' ');
  const hit = (...xs) => norm(txt(...xs)).includes(k);
  const R = Object.fromEntries(SR_T.map(([x]) => [x, []]));
  shopItems().forEach(i => { if (hit(i.name, i.brand, i.cat, i.memo, i.why, i.src)) R.shop.push({ t: i.name, s: [i.brand, i.cat, i.price].filter(Boolean).join(' · '), act: 'srShop', id: i.name }); });
  recs('travel').forEach(p => { if (hit(p.name, p.cat, p.addr, p.memo, p.pref, p.tags, p.genre, p.sub)) (p.cat === '飲食' ? R.eat : R.travel).push({ t: p.name, s: [(plabel(p) || {}).k, p.list === 'reg' ? '行きつけ' : '行きたい', p.addr].filter(Boolean).join(' · '), act: 'srPlace', id: p.id }); });
  Object.entries(MEAL_RECIPES).forEach(([key, r]) => { if (hit(r.name, r.kw, r.ing.map(x => x[0]))) R.recipe.push({ t: r.name, s: `献立のレシピ · 約${r.min}分`, act: 'srMeal', id: key }); });
  museRecipes().forEach(r => { if (hit(r.name, r.ing, r.src, r.memo)) R.recipe.push({ t: r.name, s: 'museで受け取ったレシピ' + (r.src ? ' · ' + r.src : ''), act: 'srMuse', id: r.id }); });
  RECIPES.forEach(r => { if (hit(r.name, r.cat, r.tags, r.ing)) R.recipe.push({ t: r.name, s: `今日のおすすめ · ${r.cat || ''} · 約${r.min}分`, act: 'srRcp', id: r.id }); });
  R.music.push(...musSearch(hit));
  recs('health').forEach(r => { if ((r.t === 'drm' || r.t === 'anm') && hit(r.ti, r.orig, r.cast, r.ch, r.stu)) R.media.push({ t: r.ti, s: drMeta(r), act: 'srMed', id: r.id }); else if (r.t === 'md' && hit(r.ti, r.by, r.memo)) R.media.push({ t: r.ti, s: `${r.k === 'book' ? '本' : '映画'} · ${MD_L[r.k][r.st === 'done' ? 2 : 1]}`, act: 'srMed', id: r.id }); });
  Object.entries(SRCH.dia || {}).sort((a, b) => b[0].localeCompare(a[0])).forEach(([d, v]) => {
    const c = v.claude || {}, all = txt(c.summary, c.did, c.withClaude, c.next, v.mine && v.mine.text);
    if (norm(all).includes(k)) R.diary.push({ t: md(d), s: snip(all, q), act: 'srDia', id: d, th: v.mine && v.mine.th });
  });
  const t = today(), near = (a, b) => (a.d >= t) !== (b.d >= t) ? (a.d >= t ? -1 : 1) : a.d >= t ? a.d.localeCompare(b.d) : b.d.localeCompare(a.d);
  const sch = SRCH.sch || { events: [], todos: [] }, seen = new Set();
  sch.events.forEach(e => { if (!e || !hit(e.title, e.location, e.memo)) return; const d = String(e.start).slice(0, 10), key = d + '|' + e.title; if (seen.has(key)) return; seen.add(key); R.ev.push({ d, t: e.title || '(無題)', s: `${md(d)}${e.allDay ? '' : ' ' + String(e.start).slice(11, 16)}${e.location ? ' · ' + e.location : ''}`, href: SCHEDULE_URL }); });
  sch.todos.forEach(x => { if (!x || !hit(x.title, x.memo, x.category)) return; R.todo.push({ d: x.due ? String(x.due).slice(0, 10) : '9999', t: x.title || '(無題)', s: (x.due ? `期限 ${md(String(x.due).slice(0, 10))}` : '期限なし') + (x.done ? ' · 完了' : '') + (x.category ? ' · ' + x.category : ''), href: SCHEDULE_URL }); });
  R.ev.sort(near); R.todo.sort((a, b) => a.d.localeCompare(b.d));
  return R;
}
function srchHtml() {
  const q = S.gq || '', R = srchAll(q);
  const st = [SRCH.busy ? 'ふりかえり・予定を読み込み中…' : '', SRCH.diaErr ? 'ふりかえり：' + SRCH.diaErr : '', SRCH.schErr ? '予定・やること：' + SRCH.schErr : ''].filter(Boolean);
  const stHtml = st.length ? `<div class="muted srst">${st.map(esc).join('<br>')}</div>` : '';
  if (!R) return stHtml + `<div class="empty">買い物ランキング・旅行・飲食・料理レシピ・自分のプレイリスト・本や映画、ドラマ、アニメ・ふりかえり・スケジュールの予定とやることを、まとめて探せます。</div>`;
  const n = SR_T.reduce((a, [x]) => a + R[x].length, 0);
  if (!n) return stHtml + `<div class="empty">「${esc(q)}」は見つかりませんでした。</div>`;
  return stHtml + SR_T.filter(([x]) => R[x].length).map(([x, l, ic]) => {
    const xs = R[x], more = S.srAll === x ? xs : xs.slice(0, 6);
    return `<div class="sec"><h3>${IC[ic] || ''}${l}<span class="muted" style="font-weight:500;margin-left:6px">${xs.length}件</span></h3>${x === 'ev' || x === 'todo' ? '<span class="muted">スケジュールで開きます</span>' : ''}</div>
    <div class="card">${more.map(it => it.href ? `<a class="srr" href="${it.href}" target="_blank" rel="noopener"><b>${esc(it.t)}</b><span class="muted">${esc(it.s)}</span>${IC.ext}</a>` : `<button class="srr" data-act="${it.act}" data-id="${esc(it.id)}">${it.th && /^data:image\/jpeg;base64,/.test(it.th) ? `<img class="srth" src="${esc(it.th)}" alt="">` : ''}<b>${esc(it.t)}</b><span class="muted">${esc(it.s)}</span>${IC.right}</button>`).join('')}
    ${xs.length > more.length ? `<button class="lnk srm" data-act="srAll" data-v="${x}">ほか${xs.length - more.length}件を表示</button>` : ''}</div>`;
  }).join('');
}
function updSrch() { const b = $('#srchRes'); if (b) b.innerHTML = srchHtml(); if (typeof updMem === 'function') updMem(); }
VIEWS.search = () => {
  loadSrch();
  after = () => { const i = $('#gq'); if (i && !S.gq) i.focus(); };
  return hd('ホーム全体を検索') + `<div class="page">${heroX('SEARCH', 'ホーム全体を検索', '商品・場所・お店・レシピ・日記・予定から探せます')}
  <div class="search">${IC.search}<input id="gq" data-on="gq" type="search" value="${esc(S.gq || '')}" placeholder="商品・場所・お店・レシピ・日記・予定" aria-label="ホーム全体を検索" enterkeyhint="search" autocomplete="off"></div>
  <div id="srchRes">${srchHtml()}</div></div>`;
};
async function loadDiaPhoto(d) {
  try { const r = await api('diaryPhotoGet', { date: d });
    const i = $('#dpFull'), n = $('#dpNote');
    if (r && r.data && /^data:image\/jpeg;base64,/.test(r.data)) { if (i) i.src = r.data; if (n) n.remove(); } else if (n) n.textContent = '大きい写真は見つかりませんでした'; }
  catch (e) { const n = $('#dpNote'); if (n) n.textContent = /unknown action/.test(e.message) ? 'ホームの Apps Script の更新待ちです' : e.message; }
}
function diaDaySheet(d, src) {
  const v = (src || SRCH.dia || {})[d] || {}, c = v.claude || {}, li = xs => (xs || []).length ? `<ul class="mp">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : '';
  openSheet(`<h2>${md(d)} のふりかえり<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  ${c.summary ? `<p style="line-height:1.7">${esc(c.summary)}</p>` : ''}
  ${(c.did || []).length ? `<div class="mh">やったこと</div>${li(c.did)}` : ''}${(c.withClaude || []).length ? `<div class="mh">Claude と</div>${li(c.withClaude)}` : ''}${(c.next || []).length ? `<div class="mh">次にやること</div>${li(c.next)}` : ''}
  ${v.mine && v.mine.th ? `<div class="mh">写真</div><img class="dpf" id="dpFull" src="${esc(v.mine.th)}" alt=""><div class="muted" id="dpNote">大きい写真を読み込み中…</div>` : ''}
  ${v.mine && v.mine.text ? `<div class="mh">自分のひとこと</div><div class="pre">${esc(v.mine.text)}</div>` : ''}
  <a class="btn" href="${SCHEDULE_URL}" target="_blank" rel="noopener" style="margin-top:12px">${IC.ext}スケジュールで開く</a>`);
  if (v.mine && v.mine.th) loadDiaPhoto(d);
}

/* ===== 週次レビュー（日〜土の1週間。日曜は終わったばかりの週を出す） ===== */
const revDefault = () => pd(today()).getDay() === 0 ? addD(weekStart(), -7) : weekStart();
const REV = { dia: {}, err: '', busy: 0 };
async function loadRevDia(ws) {
  if (!pass || REV.dia[ws] || REV.busy) return;
  REV.busy++;
  try { const d = await api('diary', { from: ws, to: addD(ws, 6) }); REV.dia[ws] = (d && d.days) || {}; REV.err = ''; }
  catch (e) { REV.err = /unknown action/.test(e.message) ? 'ホームの Apps Script の更新待ちです' : e.message; }
  finally { REV.busy--; if (route() === 'review') render(); }
}
function weekReview(ws) {
  const we = addD(ws, 6), t = today(), inW = d => d >= ws && d <= we, past = Math.min(7, Math.max(0, Math.round((pd(t) - pd(ws)) / 864e5) + 1));
  const dia = REV.dia[ws], diaDays = dia ? Object.keys(dia).filter(inW).filter(d => { const v = dia[d] || {}; return (v.mine && (v.mine.text || v.mine.th)) || v.claude; }).length : null;
  const sw = sleepWeek(we);
  const G = gymInfo(), gw = G.wos.filter(w => inW(w.date)), gDays = new Set(gw.map(w => w.date)).size, gParts = [...new Set(gw.flatMap(w => w.items.map(G.partOf)))];
  const kxs = [...new Set([ws.slice(0, 7), we.slice(0, 7)])].map(kkMonth);
  const xs = kxs.some(k => !k) ? [] : kxs.flatMap(k => k.ex).filter(r => inW(String(r.date).slice(0, 10))).map(r => ({ d: String(r.date).slice(0, 10), amt: Number(r.myShare) || 0, cat: r.category || 'その他' })), spend = xs.reduce((a, e) => a + (+e.amt || 0), 0);
  const byCat = [...new Set(xs.map(e => e.cat || 'その他'))].map(c => [c, xs.filter(e => (e.cat || 'その他') === c).reduce((a, e) => a + (+e.amt || 0), 0)]).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const plan = planOf(ws), adds = planAdds(ws), outI = plan.meals.map((m, i) => i).filter(i => !mealDone(ws, i) && /夜|夕/.test(plan.meals[i].t) && cookAns(addD(ws, plan.meals[i].d)) === 'out');   // 外で食べた日は数に入れない 20261222c
  const mTot = plan.meals.length + adds.length - outI.length, mDone = plan.meals.filter((m, i) => mealDone(ws, i)).length + adds.filter(a => a.on).length;
  const due = ws <= weekStart() ? (ws === weekStart() ? plan.meals.filter((m, i) => addD(ws, m.d) <= t && !outI.includes(i)).length + adds.filter(a => addD(ws, a.d) <= t).length : mTot) : 0;
  return { ws, we, past, diaDays, sw, gDays, gN: gw.length, gParts, spend, nExp: xs.length, byCat, mTot, mDone, due, outN: outI.length };
}
VIEWS.review = () => {
  const ws = S.revWs || revDefault(), R = weekReview(ws), cur = ws === weekStart();
  loadRevDia(ws); loadGym();
  const box = (ic, l, v, sub) => `<div class="rvb"><div class="l">${ic}${l}</div><div class="v num">${v}</div><div class="muted">${sub}</div></div>`;
  const rate = R.mTot ? Math.round(R.mDone / R.mTot * 100) : null;
  return hd('週のまとめ') + `<div class="page">${heroX('WEEKLY', '週のまとめ', `${md(ws)}〜${md(R.we)}${cur ? '（今週・途中）' : ''}`)}
  <div class="card hnav"><button class="icb" data-act="revWk" data-v="${addD(ws, -7)}" aria-label="前の週">‹</button><div class="hd8"><b>${md(ws)}〜${md(R.we)}</b><span class="muted">${cur ? '今週（途中）' : ws === addD(weekStart(), -7) ? '先週' : ''}</span></div><button class="icb" data-act="revWk" data-v="${addD(ws, 7)}" aria-label="次の週"${ws >= weekStart() ? ' disabled style="opacity:.3"' : ''}>›</button></div>
  <div class="rvg">
    ${box(IC.book, 'ふりかえり', R.diaDays == null ? '-' : `${R.diaDays}<small>/${R.past}日</small>`, R.diaDays == null ? esc(REV.err || (pass ? '読み込み中…' : 'ログインすると出ます')) : '日記を書いた日')}
    ${box(IC.moon, '睡眠の平均', R.sw.avg == null ? '-' : `${hLen(R.sw.avg)}`, R.sw.n ? `${R.sw.n}日分${R.sw.bed != null ? ` · 就寝 ${m2hm(R.sw.bed)}` : ''}${R.sw.wake != null ? ` · 起床 ${m2hm(R.sw.wake)}` : ''}` : '記録なし')}
    ${box(IC.fire, '筋トレ', `${R.gDays}<small>回</small>`, R.gDays ? esc(R.gParts.join('・')) : '筋トレアプリの記録なし')}
    ${box(IC.wallet, '支出の合計', yen(R.spend), R.nExp ? esc(R.byCat.slice(0, 3).map(([c, v]) => `${c} ${yen(v)}`).join(' · ')) : '記録なし')}
    ${box(IC.chef, '献立の実施率', rate == null ? '-' : `${rate}<small>%</small>`, `${R.mDone}/${R.mTot}食 作った${cur && R.due < R.mTot ? `（今日までの予定 ${R.due}食）` : ''}${R.outN ? `・外食 ${R.outN}回は除く` : ''}`)}
  </div>
  <div class="row" style="margin:14px 16px 0;gap:8px"><button class="btn pri" data-act="revNext">${IC.chef}来週の献立と買い出し</button><button class="btn" data-act="revFood">今週の献立</button></div>
  <p class="muted" style="margin:12px 16px 0;font-size:12px;line-height:1.7">日曜〜土曜の1週間です。日曜は終わったばかりの週を出します。支出はこのホームの家計簿に入れた分、筋トレは筋トレアプリの記録、睡眠は健康タブの記録から数えています。</p>
  </div>`;
};

const ACT = {
  propSet: a => { const r = get('health', a.dataset.id); if (!r) return; const v = a.dataset.v; put('health', { ...r, st: v, upd: Date.now(), ...(v === 'impl' ? { ver: APP_VER } : {}) }); S.propOpen = S.propJump = r.id; render(); toast(v === 'yes' ? '採用の印を付けました（送信はしていません）' : `「${(PROP_ST.find(x => x[0] === v) || [])[1]}」にしました`); },
  propAdd: a => { const r = get('health', a.dataset.id), i = document.getElementById('pa-' + a.dataset.id); const tx = i ? i.value.trim().slice(0, 500) : ''; if (!r || !tx) return; put('health', { ...r, notes: [...(r.notes || []), { at: Date.now(), tx }], upd: Date.now() }); S.propOpen = S.propJump = r.id; render(); toast('メモを足しました'); },
  m3Done: a => { if (!isSure(fresh('cal'))) { toast('予定を取り直してから操作してください'); return; } m3Queue({ kind: 'done', id: a.dataset.id, t: a.dataset.t || '' }); render(); },
  m3Post: a => m3PostSheet(a.dataset.id, a.dataset.t || ''),
  m3PostGo: a => { const v = a.dataset.v || (($('#m3Date') || {}).value || ''); if (!/^\d{4}-\d\d-\d\d$/.test(v) || v <= today()) { toast('明日以降の日を選んでください'); return; } closeSheet(); m3Queue({ kind: 'post', id: a.dataset.id, t: a.dataset.t || '', due: v }); render(); },
  m3Undo: () => { if (!M3P) return; clearTimeout(M3P.tm); M3P = null; m3Bar(''); toast('取り消しました（何も書き込んでいません）'); render(); },
  propF: a => { S.propF = a.dataset.v || ''; render(); },
  propGo: () => { S.propGo = 1; S.propF = 'new'; if (route() === 'muse') render(); else location.hash = '#muse'; },
  clang: el => { S.cl = el.dataset.v; localStorage.setItem('hm_cl', S.cl); S.cshow = null; S.cfq = null; render(); },
  ctab: el => { S.ctab = el.dataset.v; S.cshow = null; S.cfq = null; render(); },
  cpick: el => {
    const q = CODE_Q[el.dataset.id]; if (!q) return;
    const i = +el.dataset.i, ok = cChoices(q)[i] === q.ans, mode = S.ctab === 'review' ? 'review' : 'today';
    cAnswer(q.id, ok, mode); S.cshow = { id: q.id, pick: i, ok, mode }; render();
  },
  cnext: () => {
    const c = S.cshow; S.cshow = null;
    if (c && c.mode === 'review' && S.cfq) { const i = S.cfq.q.indexOf(c.id); if (i >= 0) S.cfq.q.splice(i, 1); if (!c.ok) S.cfq.q.push(c.id); }
    render(); const el = $('#cq') || $('.flash'); if (el) el.scrollIntoView({ block: 'start', behavior: 'smooth' });
  },
  settings: settingsSheet,
  blmLock: () => blmLock(), blmTap: () => blmTap(),
  afxSet: el => { try { localStorage.setItem('hm_appfx', el.dataset.v); } catch (e) { } afxApply(); render(); settingsSheet(); },
  blmLook: el => { try { localStorage.setItem('hm_look', el.dataset.v); } catch (e) { } applyTheme(); render(); settingsSheet(); },
  blmMode: el => { try { localStorage.setItem('hm_lock', el.dataset.v); } catch (e) { } settingsSheet(); },
  syncNow: async () => { toast((await sync()) ? '同期しました' : '同期できませんでした'); closeSheet(); render(); },
  logout: () => { closeSheet(); logout(); },
  toLogin: () => { closeSheet(); showLogin(); },
  wxRetry: () => loadWx(true),
  errClear: () => { localStorage.removeItem('hm_errs'); const b = $('#errBox'); if (b) b.innerHTML = errInner(); },
  shopF: el => { S.shopF = el.dataset.v; render(); },
  shopCat: el => { S.shopCat = el.dataset.v; render(); },
  rate: el => { const id = 'm:' + el.dataset.id, m = get('shop', id) || { id }; const v = +el.dataset.v; put('shop', { ...m, id, rate: m.rate === v ? 0 : v }); render(); },
  bought: el => {
    const id = 'm:' + el.dataset.id, m = get('shop', id) || { id }, on = !m.bought, eid = buyExpId(el.dataset.id);
    put('shop', { ...m, id, bought: on });
    if (on && !get('shop', eid)) { const it = shopItems().find(i => i.id === el.dataset.id) || {}; put('shop', { id: eid, t: 'exp', d: today(), name: (it.name || '') + (it.brand ? `（${it.brand}）` : ''), amt: parseYen(it.price), cat: expCats().includes(it.cat) ? it.cat : 'その他', from: 'shop', ref: el.dataset.id, est: /約|〜|~/.test(it.price || '') ? 1 : 0 }); toast('家計簿に支出として入れました'); }
    if (!on && get('shop', eid)) { del('shop', eid); toast('家計簿から外しました'); }
    kkSoon(); render();
  },
  km: el => { S.km = el.dataset.v; render(); },
  expAdd: () => expSheet(),
  expEdit: el => expSheet(el.dataset.id),
  expDel: el => { if (!confirm('この支出を消しますか？')) return; del('shop', el.dataset.id); closeSheet(); render(); toast('消しました'); kkSoon(); },
  kkLink: () => kkSheet(),
  kkResume: () => { const c = kkCfg(); put('shop', { ...(c || {}), id: 'kk:cfg', t: 'kkcfg', on: 1, since: c && c.since ? c.since : today() }); render(); kkSoon(300); },
  kkHide: () => { if (pubOn() && kkHid()) { toast('人前モード中は金額を隠しています（人前モードを解除すると表示できます）'); return; } const h = !kkHid(); localStorage.setItem('hm_kk_hide', h ? '1' : ''); kkHideSync(); },
  _kkHideOld: () => { const h = kkHid(); kkHideApply(); document.querySelectorAll('.kkp').forEach(t => h ? t.setAttribute('filter', 'url(#kkb)') : t.removeAttribute('filter')); document.querySelectorAll('.kkeye').forEach(b => { b.innerHTML = h ? EYE_SHUT : EYE_OPEN; b.setAttribute('aria-pressed', h); b.setAttribute('aria-label', h ? '金額を表示' : '金額を隠す'); }); },
  budSet: () => budSheet(),
  pinGo: el => { const m = LMK[el.dataset.id]; if (!m || !LMAP) { placeSheet(el.dataset.id); return; }
    const mp = $('#map'); if (mp) mp.scrollIntoView({ behavior: rmCalm() ? 'auto' : 'smooth', block: 'center' });
    LMAP.setView(m.getLatLng(), Math.max(LMAP.getZoom(), 14), { animate: !rmCalm() }); m.openPopup(); },
  kkReload: () => { const m = S.km || ym(today()); KKL.err = ''; kkLoadMonth(m, true); delete KKR.s[m]; kkLoadSum(m); toast('家計簿アプリから読み直します'); },
  kkNow: () => { kkState.err = ''; render(); kkSync().then(() => render()); },
  kkAll: () => { put('shop', { ...kkCfg(), all: 1 }); render(); toast('つなぐ前の分も送ります'); kkSoon(300); },
  kkOff: () => { if (!confirm('家計簿アプリに送るのをやめますか？（もう送った記録は家計簿アプリに残ります）')) return; put('shop', { ...kkCfg(), on: 0 }); render(); toast('送るのをやめました'); },
  editItem: el => itemSheet(el.dataset.id),
  delItem: el => { if (!confirm('削除しますか？')) return; del('shop', el.dataset.id); closeSheet(); render(); toast('削除しました'); },
  fav: (el, ev) => { ev.preventDefault(); const id = 'fav:' + el.dataset.id, f = get('food', id); put('food', { id, on: !(f && f.on) }); render(); },
  hkGuide,
  copyUrl: async () => { const i = $('#hkUrl'); try { await navigator.clipboard.writeText(i.value); toast('コピーしました'); } catch (e) { i.select(); document.execCommand('copy'); toast('コピーしました'); } },
  foodTab: el => { S.foodTab = el.dataset.v; render(); },
  foodWk: el => { S.foodWk = +el.dataset.v; render(); },
  buyReset: () => { if (!confirm((S.foodWk ? '来週' : '今週') + 'の買い物リストのチェックを全部外しますか？')) return; recs('food').filter(r => r.id.startsWith('buy:' + viewWs() + ':') && r.on).forEach(r => put('food', { ...r, on: false })); render(); },
  openMeal: el => mealSheet(+el.dataset.i),
  jumpMr: (el, ev) => { ev && ev.preventDefault(); const t = $('#mr-' + el.dataset.k); if (t) t.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
  delMuseRecipe: el => { if (!confirm('このレシピを消しますか？')) return; del('food', el.dataset.id); closeSheet(); render(); toast('消しました'); },
  openRecipe: el => { const r = RECIPES.find(x => x.id === el.dataset.id); S.foodTab = 'recipe'; S.foodQ = r ? r.name : ''; S.foodCat = ''; S.foodFav = false; render(); const d = $('#recipeList details.rc'); if (d) { d.open = true; d.scrollIntoView({ block: 'start', behavior: 'smooth' }); } },
  foodCat: el => { S.foodCat = el.dataset.v; S.foodFav = false; render(); },
  foodFav: () => { S.foodFav = !S.foodFav; S.foodCat = ''; render(); },
  slBed: () => { put('health', { id: 'cfg:sleep', bedAt: Date.now() }); toast(`${hmNow()} を就寝時刻にしました。おやすみなさい`); render(); },
  slWake: () => { const pend = sleepPend(), d = today(), now = Date.now();
    const h = { ...(get('health', d) || {}), id: d, wake: hmNow() };
    if (pend) { h.bed = hhmm(pend).replace(/^0(\d)/, '$1'); h.sl = Math.round((now - pend) / 360e3) / 10; put('health', { id: 'cfg:sleep', bedAt: null }); }
    else { const s2 = slHours(h.bed, h.wake); if (s2 != null) h.sl = s2; }
    put('health', h); toast(pend ? `おはようございます。睡眠 ${hLen(h.sl)}` : '起床時刻を記録しました。就寝時刻は下で入れられます'); render(); },
  slUndo: () => { put('health', { id: 'cfg:sleep', bedAt: null }); toast('就寝の記録を取り消しました'); render(); },
  priceOpen: el => priceSheet(el.dataset.id),
  priceDel: el => { const it = shopItems().find(x => x.id === el.dataset.id); const r = it && priceRec(it); if (!r || !confirm('この価格の記録を消しますか？')) return; const h = priceHist(it); h.splice(+el.dataset.i, 1); put('shop', { ...r, h }); priceSheet(it.id); render(); },
  htSave: () => { const v = parseFloat(($('#htIn') || {}).value); if (!(v >= 100 && v <= 230)) { toast('身長は cm で入れてください（例 174.1）'); return; } put('health', { ...(get('health', 'cfg:body') || {}), id: 'cfg:body', h: Math.round(v * 10) / 10 }); toast('身長を保存しました'); render(); },
  water: el => { const h = get('health', hDay()) || {}; setHealth('wa', Math.max(0, (h.wa || 0) + +el.dataset.v)); render(); },
  mood: el => { setHealth('md', +el.dataset.v); render(); },
  hDay: el => { const d = el.dataset.d || (el.dataset.v === '0' ? null : addD(hDay(), +el.dataset.v)); S.hday = d && d < today() ? d : null; render(); if (el.dataset.d) window.scrollTo({ top: 0, behavior: 'smooth' }); },
  hkRun: () => { hkWait = Date.now(); },
  tiRun: () => { tiWait = Date.now(); },
  dlRef: () => { dlAuth = false; loadDl(true); },
  schPw: () => { const v = ($('#schPwIn') || {}).value; if (!v || !v.trim()) return; localStorage.setItem('hm_sch_pw', v.trim()); dlAuth = false; dlErr = ''; const b = $('#dlBox'); if (b) b.innerHTML = dlHtml(); loadDl(true); },
  pendRetry: async () => { closeSheet(); const ok = await sync(); toast(ok ? '送りました' : 'まだ送れませんでした（あとで自動で送り直します）'); },
  pendDrop: async a => { const k = a.dataset.k, id = a.dataset.id; if (!PEND[k] || !PEND[k][id] || !confirm('この変更を送らずに消して、サーバーの内容に戻しますか？')) return; delete PEND[k][id]; delete DB[k][id]; persist(k); badgeRe(); closeSheet(); toast('送らずに消しました。サーバーの内容を読み直します'); await sync(); render(); },
  syncBadge: () => { if (!pass) { showLogin(); return; } if (pendingCount()) { pendSheet(); return; } syncSheet(); },   // 押すと同期の詳細を開く（そこから今すぐ同期・再取得） 20261222c
  syncGo: async () => { if (!pass) { showLogin(); return; } const B = srcRetry(); toast((await sync()) ? (B.length ? `同期しました。${B.join('・')}を読み直しています` : '同期しました') : '同期できませんでした（あとで自動で送り直します）'); if (!B.includes('予定')) loadDl(true); if (!$('#sheet').classList.contains('hidden') && $('.sysl')) syncSheet(); },
  wremSave: () => { const v = ($('#wremIn') || {}).value; if (!saveWeight(today(), v)) return toast('体重を数字で入れてください（例 65.0）'); toast('今日の体重を記録しました'); render(); },
  wremSkip: () => { localStorage.setItem('hm_wrem', today()); render(); },
  stF: el => { S.stF = el.dataset.v; render(); },
  stockOpen: el => stockSheet(el.dataset.id),
  stockAdd: el => { const ws = viewWs(), d = +$('#stDay').value, tm = $('#stTm').value; put('food', { id: uid('add'), t: 'plan', ws, d, tm, rid: el.dataset.id }); closeSheet(); render(); toast(`${WD[d]}曜の${tm}に入れました`); },
  stockDel: el => { if (!confirm('この料理を献立から外しますか？（レシピはストックに残ります）')) return; del('food', el.dataset.id); render(); },
  hkName: () => { const n = prompt('iPhoneで付けたショートカットの名前（このボタンはこの名前のショートカットを動かします）', hkSc()); if (n == null) return; const v = n.trim(); if (!v || v === HK_SC_DEF) localStorage.removeItem('hm_hk_sc'); else localStorage.setItem('hm_hk_sc', v); render(); toast('名前を変えました'); },
  newsCat: el => { S.newsCat = el.dataset.v; render(); },
  newsRef: () => { loadNews(S.newsCat, true); toast('更新しています'); },
  tvList: el => { S.tv.list = el.dataset.v; render(); },
  tvCat: el => { S.tv.cat = el.dataset.v; S.tv.genre = ''; render(); },
  tvGenre: el => { S.tv.genre = S.tv.genre === el.dataset.v ? '' : el.dataset.v; render(); },
  tvTag: el => { S.tv.tag = S.tv.tag === el.dataset.v ? '' : el.dataset.v; render(); },
  tvView: el => { S.tv.view = el.dataset.v; render(); },
  tvWantMap: () => { Object.assign(S.tv, { list: 'want', cat: '', genre: '', tag: '', pref: '', q: '', view: 'map' }); render(); },
  tvPref: el => { S.tv.pref = S.tv.pref === el.dataset.v ? '' : el.dataset.v; if (S.tv.pref && S.tv.view === 'map') S.tv.view = 'list'; render(); },
  near: () => {
    if (!navigator.geolocation) return toast('位置情報が使えません');
    toast('現在地を確認しています…');
    navigator.geolocation.getCurrentPosition(p => { S.tv.near = { lat: p.coords.latitude, lng: p.coords.longitude }; render(); }, () => toast('現在地を取得できませんでした'), { enableHighAccuracy: true, timeout: 12000 });
  },
  nearOff: () => { S.tv.near = null; render(); },
  editPlace: el => placeSheet(el.dataset.id),
  delPlace: el => { if (!confirm('削除しますか？')) return; del('travel', el.dataset.id); closeSheet(); render(); toast('削除しました'); },
  geoSearch,
  geoHere: () => navigator.geolocation && navigator.geolocation.getCurrentPosition(p => { S.edit = { lat: p.coords.latitude, lng: p.coords.longitude }; posInfo(); toast('現在地を位置にしました'); }, () => toast('現在地を取得できませんでした'), { enableHighAccuracy: true, timeout: 12000 }),
  pickCand: el => { const c = S.cands[+el.dataset.i]; S.edit = { lat: c.lat, lng: c.lng }; const f = $('#placeForm'); if (!f.addr.value) f.addr.value = c.t.split(',').slice(0, 3).join(' '); $('#cands').innerHTML = ''; posInfo(); },
  wtab: el => { S.wtab = el.dataset.v; S.fc = null; render(); },
  forceUpdate: () => forceUpdate(),
  wset: el => { S.wset = el.dataset.v; localStorage.setItem('hm_wset', S.wset); S.fc = null; S.openW = ''; render(); },
  say: (el, ev) => { ev.preventDefault(); ev.stopPropagation(); say(el.dataset.t, el.dataset.lang); },
  learn: el => {
    learn(el.dataset.id, el.dataset.v === '1');
    const list = todaySet(WMAP[el.dataset.id].set).list, i = list.indexOf(el.dataset.id);
    S.openW = list.slice(i + 1).concat(list.slice(0, i)).find(id => !get('words', id)) || '';
    render();
    const o = $('details.wc[open]'); if (o) o.scrollIntoView({ block: 'center', behavior: 'smooth' });
  },
  fcShow: () => { S.fc.show = true; render(); },
  fc: el => { const id = S.fc.q.shift(); const ok = el.dataset.v === '1'; review(id, ok); if (!ok) S.fc.q.push(id); S.fc.show = false; render(); },
};
document.addEventListener('click', e => {
  const th = e.target.closest('[data-theme-set]');
  if (th) { theme = th.dataset.themeSet; localStorage.setItem('hm_theme', theme); applyTheme(); return; }
  if (e.target.closest('[data-close]')) { closeSheet(); return; }
  const g = e.target.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const a = e.target.closest('[data-act]');
  if (a && ACT[a.dataset.act]) ACT[a.dataset.act](a, e);
});
// おへやの家具をドラッグで動かす（「家具を動かす」のときだけ）
document.addEventListener('pointerdown', e => {
  if (!S.rmLay || !e.target.closest) return;
  const g = e.target.closest('.rmsvg [data-f]'); if (!g) return;
  e.preventDefault();
  const svg = g.ownerSVGElement, r = svg.getBoundingClientRect(), k = 360 / (r.width || 360), id = g.dataset.f, [dx0, dy0] = rmOff(id), x0 = e.clientX, y0 = e.clientY;
  let dx = dx0, dy = dy0;
  g.classList.add('drag'); try { g.setPointerCapture(e.pointerId); } catch (_) { }
  const mv = ev => { [dx, dy] = rmClamp(id, dx0 + (ev.clientX - x0) * k, dy0 + (ev.clientY - y0) * k); g.setAttribute('transform', `translate(${dx.toFixed(1)} ${dy.toFixed(1)})`); };
  const up = () => { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); g.classList.remove('drag');
    if (Math.abs(dx - dx0) > .3 || Math.abs(dy - dy0) > .3) { put('health', { id: 'rm:lay', t: 'rmlay', o: { ...rmLay(), [id]: [Math.round(dx * 10) / 10, Math.round(dy * 10) / 10] } }); render(); } };
  g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
});
Object.assign(ACT, {
  annivOpen: el => annivSheet(el.dataset.id || ''),
  annivSave: el => {
    const name = ($('#anName').value || '').trim(), dv = $('#anDate').value, useY = $('#anYear').checked;
    if (!name) { toast('名前を入れてください'); return; }
    const m = dv.match(/^(\d{4})-(\d{2})-(\d{2})$/); if (!m) { toast('日付を選んでください'); return; }
    const ex = el.dataset.id ? get('health', el.dataset.id) : null;
    put('health', { ...(ex || {}), id: ex ? ex.id : uid('anv:'), t: 'anniv', name: name.slice(0, 60), md: `${m[2]}-${m[3]}`, y: useY ? +m[1] : null, kind: $('#anKind').value });
    toast('保存しました'); annivSheet(''); if (route() === 'home') softRender();
  },
  annivDel: el => { if (!confirm('この記念日を消しますか？')) return; del('health', el.dataset.id); annivSheet(''); if (route() === 'home') softRender(); },
  gymPart: el => { put('health', { id: 'cfg:gym', d: today(), part: el.dataset.v, items: {} }); const b = $('#gymBox'); if (b) b.innerHTML = gymInner(); },
  bkNow: () => loadBk(true, true),
  srShop: el => { S.shopQ = el.dataset.id; S.shopF = 'all'; S.shopCat = ''; const it = shopItems().find(i => i.name === el.dataset.id); if (it) S.shopFor = it.for; go('shop'); },
  cookAns: el => { const d = lifeDay(), v = el.dataset.v, x = dinnerOf(d); put('food', { id: `cook:${d}`, v }); if (v === 'made' && x) put('food', { id: `meal:${x.ws}:${x.i}`, on: true }); toast(v === 'made' ? '作ったに入れました' : v === 'out' ? '外食として記録しました（実施率の数に入れません）' : '記録しました'); render(); },
  bbsMk: el => { const id = 'bbsm:' + el.dataset.k, cur = (get('health', id) || {}).v, v = el.dataset.v; if (cur === v) del('health', id); else put('health', { id, t: 'bbsm', v, at: Date.now() }); render(); },
  bbsLatTog: (el, ev) => { ev && ev.preventDefault(); S.bbsLat = !S.bbsLat; render(); },
  kyImgRetry: a => { const en = a.dataset.v; delete KYI[en]; kyImgLoad(en); document.querySelectorAll('[data-kyimg]').forEach(x => { if (x.dataset.kyimg === en) x.outerHTML = kyImgHtml(en); }); },
  shRetry: () => { shErr = ''; shPaint(); loadShift(true); },
  memRetry: () => { SRCH.diaAt = 0; SRCH.schAt = 0; SRCH.diaErr = ''; SRCH.schErr = ''; loadSrch(); render(); },
  ufTog: () => { S.ufOpen = !S.ufOpen; render(); },
  shopMore: () => { S.shopN = (S.shopN || 10) + 10; render(); },
  travelMore: () => { S.trN = (S.trN || 10) + 10; render(); },
  shopW: () => { S.shopFor = 'w'; S.shopCat = ''; try { localStorage.setItem('hm_shopfor', 'w'); } catch (x) { } go('shop'); },
  shopFor: el => { S.shopFor = el.dataset.v === 'w' ? 'w' : 'm'; S.shopCat = ''; try { localStorage.setItem('hm_shopfor', S.shopFor); } catch (x) { } render(); },
  srPlace: el => { const p = get('travel', el.dataset.id); if (!p) return; S.tv = { ...S.tv, list: 'all', view: 'card', q: p.name, cat: '', genre: '', tag: '', pref: '' }; go('travel'); },
  srMeal: el => { const k = el.dataset.id; S.then = () => openSheet(`<h2>${esc(MEAL_RECIPES[k].name)}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="msheet">${mealRecipeHtml(k, museRecipes().filter(r => museKey(r) === k))}</div>`); go('food'); },
  srMuse: el => { const r = get('food', el.dataset.id); if (!r) return; S.then = () => openSheet(`<h2>レシピ<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="msheet">${museRecipeHtml(r)}</div>`); go('food'); },
  srRcp: el => { const r = RECIPES.find(x => x.id === el.dataset.id); if (!r) return; S.then = () => openSheet(`<h2>${esc(r.name)}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="msheet"><div class="row" style="gap:6px;margin-bottom:8px"><span class="tag">${esc(r.cat || '')}</span><span class="tag">約${r.min}分</span></div><div class="mh">材料</div><div class="pre">${esc(r.ing)}</div><div class="mh">作り方</div><ol class="ms">${(r.steps || []).map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol></div>`); go('food'); },
  htab: el => { const v = ['home', 'apps', 'feed'].includes(el.dataset.v) ? el.dataset.v : 'home'; const same = S.htab === v; S.htab = v; try { localStorage.setItem('hm_htab', v); } catch (x) { } if (same) { window.scrollTo(0, 0); return; } render(); window.scrollTo(0, 0); },
  newsGo: el => { S.newsCat = el.dataset.v; go('news'); },
  diaPhoto: el => diaDaySheet(el.dataset.v, (DIA && DIA.days) || {}),
  srDia: el => diaDaySheet(el.dataset.id),
  srAll: el => { S.srAll = el.dataset.v; updSrch(); },
  catEdit: () => catSheet(),
  revWk: el => { S.revWs = el.dataset.v > weekStart() ? weekStart() : el.dataset.v; render(); },
  revNext: () => { S.foodTab = 'week'; S.foodWk = pd(today()).getDay() === 0 ? 0 : 1; go('food'); },
  revFood: () => { S.foodTab = 'week'; S.foodWk = 0; go('food'); },
  catAdd: () => { const v = ($('#catNew').value || '').trim(); if (!v) return; if (expCats().includes(v)) { toast('同じ名前のカテゴリがあります'); return; } setCats([...expCats(), v]); catSheet(); if (route() === 'kakei') render(); },
  catDel: el => { const c = el.dataset.v, n = exps().filter(e => e.cat === c).length; if (!confirm(`「${c}」を消しますか？${n ? `（${n}件の支出は「その他」になります）` : ''}`)) return; setCats(expCats().filter(x => x !== c)); exps().filter(e => e.cat === c).forEach(e => put('shop', { ...e, cat: 'その他' })); catSheet(); if (route() === 'kakei') render(); },
  catMove: el => { const cs = expCats(), i = +el.dataset.i, j = i + +el.dataset.v; if (j < 0 || j >= cs.length - 1) return; [cs[i], cs[j]] = [cs[j], cs[i]]; setCats(cs); catSheet(); },
});
/* ===== おへや（ポイントで部屋が育つ）: 記録は health キーに rm: で始まるIDで入れる（日付IDではないので他の画面には出ない） ===== */
const RM_AUTO = [
  { id: 'a_gym', name: '筋トレをした', pts: 30, ok: () => Object.values(gymDB()).some(r => r && !r.del && r.t === 'wo' && r.date === today() && (r.items || []).length) },
  { id: 'a_sleep', name: '7時間以上寝た', pts: 20, ok: () => { const v = hv(get('health', today()) || {}); return v.sl != null && +v.sl >= 7; } },
  { id: 'a_weight', name: '体重を記録した', pts: 10, ok: () => hv(get('health', today()) || {}).w != null },
  { id: 'a_steps', name: '8,000歩以上歩いた', pts: 20, ok: () => +(hv(get('health', today()) || {}).st || 0) >= 8000 },
  { id: 'a_words', name: '英単語の今日の分', pts: 15, ok: () => { const w = wordStats(); return w.todayTotal > 0 && w.todayDone >= w.todayTotal; } },
  { id: 'a_diary', name: 'ふりかえりを書いた', pts: 20, ok: () => !!(RMD.day === today() && RMD.ok) },
  { id: 'a_spend', name: '昨日の支出が1,500円以下', pts: 15, ok: () => rmSpendOk() },
  { id: 'a_wkend', name: '週末のイベントに参加', pts: 10, ok: () => !!rmWkEvent() },
];
const RM_TASKS = [['m1', '15分の読書', 20], ['m2', '30分の散歩', 20], ['m3', 'お酒をひかえる', 10], ['m4', '部屋を5分かたづけ', 10], ['m5', '23時までに寝る', 20]].map(([id, name, pts]) => ({ id, name, pts }));
// 部屋に置けるもの（オリジナル）。家具は1回ずつ、ごちそう・おでかけは何度でも（1日1回）
const RM_SHOP = [
  { id: 'rug', cat: '家具', name: 'まるいラグ', p: 150 }, { id: 'plant', cat: '家具', name: '観葉植物', p: 120 }, { id: 'curtain', cat: '家具', name: 'カーテン', p: 180 },
  { id: 'lamp', cat: '家具', name: 'フロアランプ', p: 200 }, { id: 'clock', cat: '家具', name: 'かべ時計', p: 200 }, { id: 'table', cat: '家具', name: 'ローテーブル', p: 250 },
  { id: 'pic', cat: '家具', name: '絵', p: 250 }, { id: 'shelf', cat: '家具', name: '本棚', p: 300 }, { id: 'desk', cat: '家具', name: 'モダンな机', p: 400 }, { id: 'bed', cat: '家具', name: 'ふかふかベッド', p: 600 },
  { id: 'pudding', cat: 'ごちそう', name: 'プリン', p: 40 }, { id: 'ramen', cat: 'ごちそう', name: 'ラーメン', p: 60 }, { id: 'cake', cat: 'ごちそう', name: 'ケーキ', p: 80 },
  { id: 'tiger', cat: 'なかま', name: 'トラの赤ちゃんを迎える', p: 1000 },
  { id: 'sea', cat: 'おでかけ', name: '海へ日帰り', p: 800 }, { id: 'onsen', cat: 'おでかけ', name: '温泉旅行', p: 1200 },
  { id: 'w_mint', cat: 'もようがえ', name: 'ミントの壁', p: 300 }, { id: 'w_sakura', cat: 'もようがえ', name: 'さくら色の壁', p: 300 }, { id: 'w_cream', cat: 'もようがえ', name: 'クリーム色の壁', p: 250 }, { id: 'w_navy', cat: 'もようがえ', name: 'ネイビーの壁', p: 400 },
  { id: 'f_walnut', cat: 'もようがえ', name: 'ウォールナットの床', p: 350 }, { id: 'f_white', cat: 'もようがえ', name: '白い床', p: 300 }, { id: 'f_gray', cat: 'もようがえ', name: 'グレーの床', p: 300 },
  { id: 'c_warm', cat: 'いろ', name: 'あたたかい色の家具', p: 200 }, { id: 'c_cool', cat: 'いろ', name: 'すずしい色の家具', p: 200 }, { id: 'c_mono', cat: 'いろ', name: 'モノトーンの家具', p: 250 },
];
const rmOnce = cat => cat === '家具' || cat === 'なかま' || cat === 'もようがえ' || cat === 'いろ';
const RM_PH = h => h >= 5 && h < 11 ? 'am' : h >= 11 && h < 17 ? 'day' : h >= 17 && h < 20 ? 'eve' : h >= 20 && h < 23 ? 'night' : 'sleep';
const RM_PHN = { am: '朝', day: '昼', eve: '夕方', night: '夜', sleep: '就寝' };
let RMD = { day: '', ok: false, at: 0 }; try { RMD = JSON.parse(localStorage.getItem('hm_rmd') || 'null') || RMD; } catch (e) { }
let rmdBusy = false;
// この1週間に自分で書いたふりかえり（文か写真）がある日。自動で入ったまとめは数えない
let RMW = { day: '', at: 0, ok: {} }; try { RMW = JSON.parse(localStorage.getItem('hm_rmw') || 'null') || RMW; } catch (e) { }
async function rmLoadDiary() {
  const t = today();
  if (!pass || rmdBusy || (RMW.day === t && RMD.day === t && (RMD.ok || Date.now() - RMD.at < 20 * 60e3))) return;
  rmdBusy = true;
  try {
    const f0 = addD(t, -6), r = await api('diary', { from: f0 < DIARY_START ? DIARY_START : f0, to: t }), ds = r.days || {}, ok = {};
    Object.keys(ds).forEach(d => { const m = (ds[d] || {}).mine; if (m && (m.text || m.ph)) ok[d] = true; });
    const was = RMD.day === t && RMD.ok;
    RMD = { day: t, ok: !!ok[t], at: Date.now() }; RMW = { day: t, at: Date.now(), ok };
    localStorage.setItem('hm_rmd', JSON.stringify(RMD)); localStorage.setItem('hm_rmw', JSON.stringify(RMW));
    const rt = route();
    if (rt === 'room') { if (RMD.ok && !was) render(); }
    else if (rt === 'home') { if (RMD.ok) rmTick(); habRe(); }
  }
  catch (e) { } finally { rmdBusy = false; }
}
const rmCfg = () => { const c = get('health', 'rm:cfg'); return { name: 'リュウ', name2: 'タイガ', auto: true, tasks: RM_TASKS, ...(c || {}) }; };
// 20261222c 歩数が要確認の日の自動の「8,000歩」は数えない（記録は消さない）
const rmXbad = r => r.tid === 'a_steps' && r.auto && hv(get('health', r.d) || {}).stBad != null;
const rmX = () => recs('health').filter(r => r.t === 'rmx' && !rmXbad(r));
// 毎日の「+○pt」は箱庭のポイントにたまり、たまると次の家具やおでかけが届く（自動で交換しない設定なら交換できる） 20261222c
const rmTodayPt = (t = today()) => rmX().filter(r => r.d === t).reduce((s, r) => s + (+r.p || 0), 0);
const rmTodayWhy = (t = today()) => rmX().filter(r => r.d === t && r.name).map(r => `${r.name} +${+r.p || 0}`).join('・');   // 20261222c 内訳
const rmNextTx = (g = rmGoal(), b = rmBal()) => !g ? '' : g.p > b ? `あと${g.p - b}ptで「${g.name}」が${rmCfg().auto ? '箱庭に届きます' : '交換できます'}` : `「${g.name}」と交換できます`;
const rmB = () => recs('health').filter(r => r.t === 'rmb');
const rmBal = () => rmX().reduce((s, r) => s + (+r.p || 0), 0) - rmB().reduce((s, r) => s + (+r.p || 0), 0);
const rmOwn = id => !!get('health', 'rm:b:' + id);
const rmWho = () => { const c = rmCfg(); return rmOwn('tiger') ? `${c.name}と${c.name2}` : c.name; };
const RM_ORDER = ['rug', 'plant', 'curtain', 'lamp', 'clock', 'tiger', 'table', 'pic', 'shelf', 'desk', 'bed'];
const rmGoal = () => RM_ORDER.map(id => RM_SHOP.find(i => i.id === id)).find(i => !rmOwn(i.id)) || RM_SHOP.filter(i => i.cat === 'おでかけ')[rmB().filter(b => b.cat === 'おでかけ').length % 2];
function rmBuy(it, auto) {
  const t = today(), id = 'rm:b:' + it.id + (rmOnce(it.cat) ? '' : ':' + t);
  if (get('health', id) || rmBal() < it.p) return false;
  put('health', { id, t: 'rmb', item: it.id, name: it.name, cat: it.cat, p: it.p, d: t, at: Date.now(), ...(auto ? { auto: 1 } : {}) });
  return true;
}
// 今日の自動の記録を拾い、おまかせなら目標に届いたら買う（IDが日付つきで決まるので、2台で開いても二重にならない）
function rmTick() {
  const t = today(), got = [];
  RM_AUTO.forEach(a => { const id = `rm:x:${t}:${a.id}`; if (!get('health', id) && a.ok()) { put('health', { id, t: 'rmx', d: t, tid: a.id, name: a.name, p: a.pts, at: Date.now(), auto: 1 }); got.push(a); } });
  let bought = null;
  if (rmCfg().auto) { for (let i = 0; i < 20; i++) { const g = rmGoal(); if (!g || !rmBuy(g, 1)) break; bought = g; } }
  return { got, bought };
}
/* 住人の絵（オリジナル）。1匹目＝赤いドラゴン（たまご→あかちゃん→こども→わかもの）、2匹目＝ホワイトタイガー（あかちゃん→こども→わかもの）。
   成長は「これまでに貯めたポイントの合計」で進む（使っても減らない）。足元が (0,0)、上が −y。 */
let rmQ = 'r0', rmAid = 0;
const RM_DST = [{ n: 'たまご', p: 0 }, { n: 'あかちゃん', p: 100 }, { n: 'こども', p: 1000 }, { n: 'わかもの', p: 3000 }];
const RM_TST = [{ n: 'あかちゃん', p: 0 }, { n: 'こども', p: 1000 }, { n: 'わかもの', p: 3000 }];
const rmEarn = (since = 0) => rmX().filter(r => !since || (r.at || 0) >= since).reduce((s, r) => s + (+r.p || 0), 0);
const rmStg = (pts, st) => { let i = 0; st.forEach((s, k) => { if (pts >= s.p) i = k; }); const nx = st[i + 1]; return { i, n: st[i].n, pts, nx, need: nx ? nx.p - pts : 0, pr: nx ? (pts - st[i].p) / (nx.p - st[i].p) : 1 }; };
const rmDStage = () => rmStg(rmEarn(), RM_DST);
const rmTStage = () => { const b = get('health', 'rm:b:tiger'); return b ? rmStg(rmEarn(b.at || 1), RM_TST) : null; };
const RMG = { 1: { hs: 1, bs: 1, horn: .55, wing: .62, crest: 3, eye: 1.14, tail: .8 }, 2: { hs: .93, bs: 1.13, horn: 1, wing: .9, crest: 5, eye: 1, tail: 1 }, 3: { hs: .84, bs: 1.3, horn: 1.5, wing: 1.28, crest: 7, eye: .86, tail: 1.22 } };
const rmMir = s => `${s}<g transform="scale(-1 1)">${s}</g>`;
// ぼかし・うろこ・毛並みなど、絵ごとに必要な定義（idは描くたびに変える）
function rmDefs(p, kind) {
  const D = kind === 'd';
  return `<defs>
  <filter id="${p}b1" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.4"/></filter>
  <filter id="${p}b3" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="3.2"/></filter>
  ${D ? `<radialGradient id="${p}sk" cx=".36" cy=".28" r=".85"><stop offset="0" stop-color="#ff9a62"/><stop offset=".45" stop-color="#ec5530"/><stop offset=".85" stop-color="#b8301f"/><stop offset="1" stop-color="#8e2016"/></radialGradient>
  <radialGradient id="${p}sk2" cx=".4" cy=".25" r=".9"><stop offset="0" stop-color="#ff8a55"/><stop offset=".6" stop-color="#d9442a"/><stop offset="1" stop-color="#9a2418"/></radialGradient>
  <linearGradient id="${p}bl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff4dc"/><stop offset=".55" stop-color="#ffd9a0"/><stop offset="1" stop-color="#e8a868"/></linearGradient>
  <linearGradient id="${p}bl2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#c47a3e" stop-opacity=".55"/><stop offset=".22" stop-color="#c47a3e" stop-opacity="0"/><stop offset=".78" stop-color="#c47a3e" stop-opacity="0"/><stop offset="1" stop-color="#c47a3e" stop-opacity=".55"/></linearGradient>
  <linearGradient id="${p}mz" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff8452"/><stop offset="1" stop-color="#ffb486"/></linearGradient>
  <linearGradient id="${p}hn" x1="0" y1="1" x2=".4" y2="0"><stop offset="0" stop-color="#d9a45a"/><stop offset=".55" stop-color="#f7e2b0"/><stop offset="1" stop-color="#fff8e4"/></linearGradient>
  <linearGradient id="${p}fr" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#e8762c"/><stop offset=".6" stop-color="#ffb23e"/><stop offset="1" stop-color="#ffd877"/></linearGradient>
  <linearGradient id="${p}wg" x1="0" y1="1" x2=".6" y2="0"><stop offset="0" stop-color="#d84a2a"/><stop offset=".55" stop-color="#ff8a52"/><stop offset="1" stop-color="#ffc08a"/></linearGradient>
  <radialGradient id="${p}ir" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#ffe27a"/><stop offset=".45" stop-color="#ff9a24"/><stop offset=".85" stop-color="#b8420e"/><stop offset="1" stop-color="#5a1a06"/></radialGradient>
  <pattern id="${p}sc" width="5" height="4.2" patternUnits="userSpaceOnUse"><path d="M0 4.2a2.5 2.5 0 015 0M-2.5 2.1a2.5 2.5 0 015 0M2.5 2.1a2.5 2.5 0 015 0" fill="none" stroke="#6e130c" stroke-width=".55"/><path d="M1 3.6a1.6 1.6 0 013 0" fill="none" stroke="#ffb98a" stroke-width=".45" opacity=".7"/></pattern>
  <linearGradient id="${p}fd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".7" stop-color="#fff" stop-opacity=".5"/><stop offset="1" stop-color="#fff" stop-opacity=".15"/></linearGradient>
  <radialGradient id="${p}eg" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fffaf0"/><stop offset=".6" stop-color="#f6e6c8"/><stop offset="1" stop-color="#d9b98a"/></radialGradient>
  <radialGradient id="${p}cu" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="#c8503e"/><stop offset="1" stop-color="#6e1f1a"/></radialGradient>
  <radialGradient id="${p}gl"><stop offset="0" stop-color="#ffd27a" stop-opacity=".75"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient>`
  : `<radialGradient id="${p}fu" cx=".36" cy=".26" r=".9"><stop offset="0" stop-color="#fffdf8"/><stop offset=".55" stop-color="#f3ece1"/><stop offset=".85" stop-color="#d9cbb8"/><stop offset="1" stop-color="#b4a48f"/></radialGradient>
  <radialGradient id="${p}fu2" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="#fffdf8"/><stop offset=".7" stop-color="#ece3d6"/><stop offset="1" stop-color="#c4b6a2"/></radialGradient>
  <linearGradient id="${p}tn" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f5ead9"/><stop offset="1" stop-color="#c9a985"/></linearGradient>
  <radialGradient id="${p}ir" cx=".5" cy=".6" r=".6"><stop offset="0" stop-color="#d8f2ff"/><stop offset=".4" stop-color="#5cb8f2"/><stop offset=".85" stop-color="#1f5eb0"/><stop offset="1" stop-color="#0e2c5e"/></radialGradient>
  <linearGradient id="${p}ns" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f6b49a"/><stop offset="1" stop-color="#d6806a"/></linearGradient>
  <pattern id="${p}hr" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(18)"><path d="M1 .5v2.6M3 2v1.8" stroke="#8c95ab" stroke-width=".45" stroke-linecap="round"/></pattern>`}
  </defs>`;
}
const rmShadow = (p, w = 34) => `<ellipse cx="0" cy="1" rx="${w}" ry="${w * .2}" fill="#000" opacity=".32" filter="url(#${p}b3)"/>`;
// —— ドラゴン ——
function dgEyeF(p, x, y, e, mode) {
  if (mode === 'sleep') return `<path d="M${x - 6 * e} ${y}q${6 * e} ${4.6 * e} ${12 * e} 0" fill="none" stroke="#4a120a" stroke-width="1.7" stroke-linecap="round"/><path d="M${x + 5 * e} ${y + 1.2}l2 1.6" stroke="#4a120a" stroke-width="1.2" stroke-linecap="round"/>`;
  if (mode === 'happy') return `<path d="M${x - 6 * e} ${y + 1.5}q${6 * e} ${-7 * e} ${12 * e} 0" fill="none" stroke="#4a120a" stroke-width="2" stroke-linecap="round"/>`;
  const rx = 8.2 * e, ry = 9.4 * e;
  return `<ellipse cx="${x}" cy="${y + .6}" rx="${rx + 1.3}" ry="${ry + 1.3}" fill="#7a1a10" opacity=".55"/>
  <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fffaf4"/>
  <circle cx="${x + .4 * e}" cy="${y + 1 * e}" r="${7 * e}" fill="url(#${p}ir)"/>
  <ellipse cx="${x + .5 * e}" cy="${y + 1.3 * e}" rx="${3.1 * e}" ry="${4.6 * e}" fill="#1a0804"/>
  <path d="M${x - rx} ${y - 1}q${rx} ${-ry * 1.25} ${rx * 2} 0" fill="none" stroke="#2a0a05" stroke-width="${1.8 * e}" stroke-linecap="round"/>
  <ellipse cx="${x}" cy="${y + ry * .55}" rx="${rx * .8}" ry="${ry * .32}" fill="#ffcf8a" opacity=".35"/>
  <ellipse cx="${x - 2.6 * e}" cy="${y - 2.8 * e}" rx="${2.7 * e}" ry="${3.2 * e}" fill="#fff"/><circle cx="${x + 2.9 * e}" cy="${y + 3.4 * e}" r="${1.25 * e}" fill="#fff"/><circle cx="${x + 1.2 * e}" cy="${y - 4.2 * e}" r="${.7 * e}" fill="#fff" opacity=".85"/>`;
}
function dgHead(p, G, mode) {
  const hn = G.horn, e = G.eye, tx = 13 + 13 * hn, ty = -24 - 20 * hn;
  const horn = `<path d="M8 -20Q${12 + 5 * hn} ${-30 - 9 * hn} ${tx} ${ty}Q${17 + 6 * hn} ${-23 - 7 * hn} 19 -15Z" fill="url(#${p}hn)"/><path d="M${10 + 2 * hn} ${-24 - 3 * hn}q4 -1 6.5 1.6M${11 + 4 * hn} ${-29 - 6 * hn}q3.4 -.6 5.4 1.6" stroke="#b9853f" stroke-width=".8" fill="none" opacity=".8"/><path d="M8.6 -20.5Q${12 + 4 * hn} ${-29 - 9 * hn} ${tx - .6} ${ty + 1}" stroke="#fff" stroke-width=".9" fill="none" opacity=".7"/>`;
  const frill = `<path d="M25 -9L${40 + 4 * hn} -17L35 -7.6L${44 + 4 * hn} -2L34 .4L${40 + 3 * hn} 8L25 6Z" fill="url(#${p}fr)"/><path d="M27 -5L${38 + 4 * hn} -14M28 -1L${41 + 4 * hn} -2M27 3L${37 + 3 * hn} 7" stroke="#c4501c" stroke-width=".8" opacity=".8"/>`;
  const crest = Array.from({ length: G.crest }, (_, i) => { const a = (i - (G.crest - 1) / 2) * 13, r = 27.5, x = Math.sin(a * Math.PI / 180) * r, y = -Math.cos(a * Math.PI / 180) * r * .95 - 1, h = 6 + (G.crest - Math.abs(i - (G.crest - 1) / 2) * 2) * .9; return `<path d="M${x - 3.4} ${y + 1.5}L${x + Math.sin(a * Math.PI / 180) * h} ${y - h}L${x + 3.4} ${y + 1.5}Z" fill="url(#${p}fr)" stroke="#c4501c" stroke-width=".6"/>`; }).join('');
  const shape = 'M0 -28C20 -28 31 -16 31 -2C31 9 26 17 18 21Q9 24.5 0 24.5Q-9 24.5 -18 21C-26 17 -31 9 -31 -2C-31 -16 -20 -28 0 -28Z';
  const look = mode === 'sleep' || mode === 'happy' ? mode : '';
  return `${rmMir(horn)}${crest}${rmMir(frill)}
  <path d="${shape}" fill="#ffc68a" transform="translate(1.4 -1.2)" opacity=".85"/>
  <path d="${shape}" fill="url(#${p}sk)"/>
  <path d="${shape}" fill="url(#${p}sc)" opacity=".26" mask="url(#${p}hm)"/>
  <mask id="${p}hm"><rect x="-40" y="-40" width="80" height="80" fill="url(#${p}fd)"/></mask>
  <ellipse cx="-10" cy="-17" rx="13" ry="6.4" fill="#fff" opacity=".32" filter="url(#${p}b1)" transform="rotate(-18 -10 -17)"/>
  ${rmMir('<path d="M7 -13q5 -3.4 11 -1.6" stroke="#ffb07c" stroke-width="2.2" fill="none" stroke-linecap="round" opacity=".7"/>')}
  <path d="M-13 12C-13 6 -7 4.4 0 4.4S13 6 13 12C13 18 7 21.4 0 21.4S-13 18 -13 12Z" fill="url(#${p}mz)" opacity=".75"/>
  <path d="M-12 15Q0 21 12 15" stroke="#e98a5a" stroke-width="1" fill="none" opacity=".6"/>
  ${rmMir('<ellipse cx="4" cy="9.6" rx="1.2" ry=".8" fill="#6e1a0e" transform="rotate(20 4 9.6)"/>')}
  ${mode === 'happy' ? '<path d="M-6 14.5Q0 21 6 14.5Q0 16.6 -6 14.5Z" fill="#7a1e14"/><path d="M-3 16.4Q0 19 3 16.4" fill="#ff8a8a"/>' : `<path d="M-8 14.6Q0 19.6 8 14.6" stroke="#7a1e14" stroke-width="1.4" fill="none" stroke-linecap="round"/>${mode === 'sleep' ? '' : '<path d="M4.4 16.4l1.3 2.6 1.3 -3.2z" fill="#fff"/>'}`}
  ${rmMir('<ellipse cx="19.5" cy="9.5" rx="5.5" ry="3.2" fill="#ff5a5a" opacity=".35" filter="url(#' + p + 'b1)"/>')}
  ${dgEyeF(p, -12.5, -2, e, look)}${dgEyeF(p, 12.5, -2, e, look)}`;
}
function dgWing(p, sc, rot) {
  return `<g transform="rotate(${rot}) scale(${sc})"><path d="M0 0C6 -10 16 -26 26 -40C27 -32 30 -26 37 -22C31 -20 28 -15 28 -9C24 -11 19 -9 16 -4C12 -6 7 -4 4 2Z" fill="url(#${p}wg)" stroke="#a42a18" stroke-width=".8"/>
  <path d="M22 -33L37 -22M18 -26L28 -9M12 -17L16 -4" stroke="#b8361e" stroke-width="1" opacity=".75"/>
  <path d="M0 0C6 -10 16 -26 26 -40" stroke="#9e2a1a" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M1 -1C7 -11 16 -26 25.4 -39" stroke="#ff9a6a" stroke-width="1" fill="none" opacity=".8"/>
  <path d="M26 -40l2.6 -3.4 -.4 4.2z" fill="#f7e2b0"/></g>`;
}
function dgTail(p, G, lie) {
  const sp = Array.from({ length: 6 }, (_, i) => { const t = i / 6, x = 16 + 36 * t + (t > .6 ? -8 * (t - .6) * 2 : 0), y = -16 - 34 * t * t - 4; return `<path d="M${x - 2.6} ${y + 2}l${2.6 + t} ${-6 - 2 * (1 - t)} ${2.6} ${3.4}z" fill="url(#${p}fr)"/>`; }).join('');
  return `<g transform="${lie ? 'translate(18 0) rotate(28) ' : ''}scale(${G.tail})"><path d="M12 -18C42 -14 56 -24 54 -42C53 -50 48 -56 42 -58L40 -55C44 -50 46 -44 45 -38C44 -24 34 -7 12 -4Z" fill="url(#${p}sk2)"/>
  <path d="M12 -18C42 -14 56 -24 54 -42C53 -50 48 -56 42 -58L40 -55C44 -50 46 -44 45 -38C44 -24 34 -7 12 -4Z" fill="url(#${p}sc)" opacity=".3"/>
  <path d="M14 -6C34 -8 43 -22 44 -36" stroke="url(#${p}bl)" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".9"/>${sp}
  <path d="M41 -57C36 -64 38 -70 44 -73C46 -68 50 -66 52 -62C48 -60 45 -58 41 -57Z" fill="url(#${p}fr)" stroke="#c4501c" stroke-width=".6"/></g>`;
}
// pose: sit / stretch（翼を広げて朝ののび）/ lie（ねそべり）/ sleep
function rmDragonArt(stage, pose, o = {}) {
  const p = 'g' + rmQ + 'd' + (++rmAid), G = RMG[stage] || RMG[1];
  if (!stage) return rmEggArt(p, o);
  const lie = pose === 'lie' || pose === 'sleep', bs = G.bs, by = lie ? .62 : bs;
  const wsc = G.wing * (pose === 'stretch' ? 1.32 : lie ? .8 : 1), wr = pose === 'stretch' ? -24 : lie ? 18 : 0;
  const leg = rmMir(`<ellipse cx="20" cy="-13" rx="14" ry="14.5" fill="url(#${p}sk)"/><ellipse cx="20" cy="-13" rx="14" ry="14.5" fill="url(#${p}sc)" opacity=".3"/><path d="M9 -22q8 -6 17 -2" stroke="#ffb07c" stroke-width="1.6" fill="none" opacity=".6"/>
    <ellipse cx="21" cy="-2.6" rx="11.4" ry="5.4" fill="url(#${p}sk2)"/>${[14, 20.5, 27].map(x => `<path d="M${x - 2.2} -1.4q2.2 -3.2 4.4 0l-.6 2.6h-3.2z" fill="url(#${p}hn)"/>`).join('')}`);
  const torso = 'M-20 -54C-32 -44 -34 -16 -22 -2H22C34 -16 32 -44 20 -54Q0 -60 -20 -54Z', belly = 'M-12 -50C-20 -38 -21 -14 -13 -3H13C21 -14 20 -38 12 -50Q0 -53 -12 -50Z';
  const plates = [-44, -37, -30, -23, -16, -9].map(y => { const w = 10 + 6 * Math.sin((y + 52) / 50 * Math.PI); return `<path d="M${-w} ${y}Q0 ${y + 2.8} ${w} ${y}" stroke="#d99a5a" stroke-width=".9" fill="none" opacity=".75"/>`; }).join('');
  const arm = rmMir(`<path d="M24 -49C29 -40 23 -31 15 -29.5C9 -28.6 7 -32.6 10 -35.4C14 -37.6 15.6 -42 13.6 -48Z" fill="url(#${p}sk2)"/><ellipse cx="11.5" cy="-31.6" rx="5" ry="3.8" fill="url(#${p}sk)"/>${[8.5, 11.5, 14.5].map(x => `<path d="M${x - 1.3} -29.6l1.3 2.6 1.3 -2.6z" fill="#fff4dc"/>`).join('')}`);
  const sx = bs * .96, wings = rmMir(`<g transform="translate(${lie ? 12 : 16 * sx} ${lie ? -24 : -46 * by})">${dgWing(p, wsc, wr)}</g>`);
  const spk = Array.from({ length: 5 }, (_, i) => { const x = -4 + i * 9, y = -27.6 + Math.pow((x - 10) / 32, 2) * 13; return `<path d="M${x - 3} ${y + 2}l3 -6.4 3 6.4z" fill="url(#${p}fr)" stroke="#c4501c" stroke-width=".5"/>`; }).join('');
  const body = lie ? `${spk}<ellipse cx="10" cy="-14" rx="32" ry="14" fill="#ffc68a" transform="translate(1.2 -1)"/><ellipse cx="10" cy="-14" rx="32" ry="14" fill="url(#${p}sk)"/><ellipse cx="10" cy="-14" rx="32" ry="14" fill="url(#${p}sc)" opacity=".34"/>
    <path d="M-16 -6Q10 2 38 -6Q12 -1 -16 -6Z" fill="url(#${p}bl)" opacity=".9"/><ellipse cx="29" cy="-11" rx="11.4" ry="10.4" fill="url(#${p}sk)"/><ellipse cx="29" cy="-11" rx="11.4" ry="10.4" fill="url(#${p}sc)" opacity=".3"/><ellipse cx="2" cy="-22" rx="12" ry="3.6" fill="#fff" opacity=".28" filter="url(#${p}b1)"/>`
    : `<g transform="scale(${sx} ${by})">${leg}
    <path d="${torso}" fill="#ffc68a" transform="translate(1.4 -1)" opacity=".8"/><path d="${torso}" fill="url(#${p}sk)"/><path d="${torso}" fill="url(#${p}sc)" opacity=".34"/>
    <path d="${belly}" fill="url(#${p}bl)"/><path d="${belly}" fill="url(#${p}bl2)"/>${plates}
    <ellipse cx="-4" cy="-40" rx="5" ry="9" fill="#fff" opacity=".35" filter="url(#${p}b1)"/>${arm}</g>`;
  const neckY = lie ? -30 : -52 * by, hy = neckY - (lie ? 12 : 17) * G.hs;
  const paws = lie ? rmMir(`<ellipse cx="13" cy="-3.4" rx="9" ry="5.2" fill="url(#${p}sk2)"/>${[8, 12.5, 17].map(x => `<path d="M${x - 1.6} -1.2q1.6 -2.6 3.2 0l-.5 2h-2.2z" fill="url(#${p}hn)"/>`).join('')}`) : '';
  const head = `<g transform="translate(0 ${hy}) scale(${G.hs})${pose === 'sleep' ? ' rotate(-6)' : ''}">${dgHead(p, G, pose === 'sleep' ? 'sleep' : pose === 'stretch' ? 'happy' : '')}</g>`;
  const glow = o.glow ? `<circle cx="0" cy="${hy}" r="48" fill="url(#${p}gl)" opacity=".5"/>` : '';
  const book = o.book && !lie ? `<g transform="translate(0 -26)"><path d="M-14 -2l14 3 14 -3v12l-14 3 -14 -3z" fill="#3b5f9a"/><path d="M-12 -1l12 2.6 12 -2.6v10l-12 2.6 -12 -2.6z" fill="#f7f2e6"/><path d="M0 1.6v12" stroke="#c9bfa8" stroke-width=".8"/></g>` : '';
  const ao = `<ellipse cx="0" cy="${neckY + 3}" rx="${18 * G.hs}" ry="4.6" fill="#5a0e08" opacity=".38" filter="url(#${p}b1)"/>`;
  return `<g>${rmDefs(p, 'd')}${glow}${rmShadow(p, lie ? 46 : 32 * bs)}${dgTail(p, G, lie)}${wings}${body}${lie ? '' : ao}${paws}${head}${book}</g>`;
}
// たまごのゆれ：数秒おきに、根元を支点にコトコト。ふ化（ポイント100）が近いほど大きく、回数も増える
let rmEggT0 = -(Math.random() * 3).toFixed(1);
function rmEggWob(pr) {
  if (rmCalm()) return '';
  const a = 3 + pr * 6, b = pr > .75;
  const K = [[0, 0], [.16, 0], [.19, -a * .6], [.22, a * .6], [.25, 0], [.52, 0], [.55, -a], [.59, a], [.63, -a * .55], [.67, a * .3], [.7, 0]];
  if (b) K.push([.84, 0], [.86, a * .8], [.89, -a * .8], [.92, a * .4], [.95, 0]);
  K.push([1, 0]);
  return `<animateTransform attributeName="transform" type="rotate" values="${K.map(k => `${+k[1].toFixed(2)} 0 2`).join(';')}" keyTimes="${K.map(k => k[0]).join(';')}" calcMode="spline" keySplines="${Array(K.length - 1).fill('.42 0 .58 1').join(';')}" dur="${b ? 5.3 : 6.7}s" begin="${rmEggT0}s" repeatCount="indefinite"/>`;
}
function rmEggArt(p, o) {
  const pr = o.pr || 0, crack = pr > .45, spots = [[-8, -30, 4.6, 3], [7, -36, 3.4, 2.4], [10, -20, 4.8, 3.4], [-12, -14, 3.6, 2.6], [1, -9, 3, 2], [-3, -40, 2.4, 1.8]];
  const egg = 'M0 -46C15 -46 23 -26 23 -15C23 -3 13 2 0 2C-13 2 -23 -3 -23 -15C-23 -26 -15 -46 0 -46Z';
  return `<g>${rmDefs(p, 'd')}${crack ? `<circle cx="0" cy="-22" r="40" fill="url(#${p}gl)" opacity="${.3 + pr * .5}"/>` : ''}${rmShadow(p, 30)}
  <ellipse cx="0" cy="-2" rx="30" ry="9" fill="url(#${p}cu)"/><path d="M-30 -2Q0 10 30 -2" stroke="#e8b04a" stroke-width="1.4" fill="none"/><circle cx="-29" cy="1" r="2.2" fill="#e8b04a"/><circle cx="29" cy="1" r="2.2" fill="#e8b04a"/>
  <g>${rmEggWob(pr)}<path d="${egg}" fill="url(#${p}eg)"/>${spots.map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#e2552e" opacity=".85" transform="rotate(${x * 2} ${x} ${y})"/>`).join('')}
  <path d="${egg}" fill="url(#${p}sc)" opacity=".12"/><ellipse cx="-8" cy="-32" rx="5" ry="9" fill="#fff" opacity=".6" filter="url(#${p}b1)" transform="rotate(20 -8 -32)"/>
  ${crack ? `<path d="M-6 -44l3 6 -4 5 5 4 -3 6" stroke="#6e3a1c" stroke-width="1.1" fill="none" stroke-linejoin="round"/>${pr > .75 ? '<path d="M8 -30l-4 4 5 3 -3 5" stroke="#6e3a1c" stroke-width="1" fill="none"/>' : ''}` : ''}</g></g>`;
}
// —— ホワイトタイガー ——
const tgS = (d, w = 2) => `<path d="${d}" fill="none" stroke="#7a4b2c" stroke-width="${w}" stroke-linecap="round" opacity=".9"/>`;
function tgEyeF(p, x, y, e, mode) {
  if (mode === 'sleep') return `<path d="M${x - 5.6 * e} ${y}q${5.6 * e} ${4.2 * e} ${11.2 * e} 0" fill="none" stroke="#3a2a22" stroke-width="1.6" stroke-linecap="round"/>`;
  const rx = 7.4 * e, ry = 8 * e;
  return `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff"/>
  <circle cx="${x + .3 * e}" cy="${y + .8 * e}" r="${6.2 * e}" fill="url(#${p}ir)"/><circle cx="${x + .4 * e}" cy="${y + 1 * e}" r="${3.3 * e}" fill="#0a1426"/>
  <path d="M${x - rx - .6} ${y - .5}q${rx + .6} ${-ry * 1.3} ${rx * 2 + 1.2} 0" fill="none" stroke="#2a1e1a" stroke-width="${1.3 * e}" stroke-linecap="round"/>
  <path d="M${x + (x > 0 ? rx : -rx)} ${y - 2.4}l${x > 0 ? 2.4 : -2.4} -2" stroke="#2a1e1a" stroke-width="1.1" stroke-linecap="round"/>
  <ellipse cx="${x}" cy="${y + ry * .5}" rx="${rx * .7}" ry="${ry * .3}" fill="#bfe8ff" opacity=".4"/>
  <ellipse cx="${x - 2.4 * e}" cy="${y - 2.4 * e}" rx="${2.4 * e}" ry="${2.8 * e}" fill="#fff"/><circle cx="${x + 2.6 * e}" cy="${y + 3 * e}" r="${1.1 * e}" fill="#fff"/>`;
}
function tgHeadF(p, G, mode) {
  const e = G.eye * 1.08, shape = 'M0 -25C17 -25 27 -14 27 -1C27 12 17 21 0 21C-17 21 -27 12 -27 -1C-27 -14 -17 -25 0 -25Z';
  const ear = `<circle cx="17" cy="-19" r="8.6" fill="#6b4a36"/><circle cx="17.2" cy="-18.4" r="7.4" fill="url(#${p}fu2)"/><ellipse cx="17" cy="-17.6" rx="4.4" ry="4.8" fill="#f2c4bf"/><path d="M14 -16l1 -4M17 -15.6v-4.6M20 -16l-1 -4" stroke="#fff" stroke-width="1.1" stroke-linecap="round"/>`;
  const cheek = `<path d="M18 -9L33 -5L27.4 -.6L35.6 4L27.6 7L32.6 12.4L22.6 11.4L25.4 17L14 12.6Z" fill="url(#${p}tn)"/><path d="M19 -5L29 -2.6L25 .6L30.6 4.4L24.6 6.4L28 10.4L21 9.4" fill="#fff" opacity=".7"/>`;
  return `${rmMir(ear)}${rmMir(cheek)}
  <path d="${shape}" fill="#e6dccd" transform="translate(1.2 -1)"/><path d="${shape}" fill="url(#${p}fu)"/><path d="${shape}" fill="url(#${p}hr)" opacity=".16"/>
  <path d="M-8 -24.6l2 -4.6 2.4 4 2 -5.4 2 5.2 2.6 -4.4 1.6 4.8" fill="url(#${p}fu2)"/>
  ${tgS('M0 -24v7', 2.2)}${tgS('M-5 -23q2.4 2.6 1.4 6M5 -23q-2.4 2.6 -1.4 6', 1.8)}${tgS('M-11 -20q3 1.6 3.6 4.4M11 -20q-3 1.6 -3.6 4.4', 1.6)}
  ${rmMir(tgS('M27 -4q-5 .4 -8 3.4M27.2 1q-5 .2 -7.4 2.6', 1.8))}${rmMir(tgS('M23 -13q-3.6 1.4 -5.4 4', 1.4))}
  <ellipse cx="-9" cy="-14" rx="11" ry="5.4" fill="#fff" opacity=".7" filter="url(#${p}b1)" transform="rotate(-14 -9 -14)"/>
  ${tgEyeF(p, -9.6, -2.4, e, mode)}${tgEyeF(p, 9.6, -2.4, e, mode)}
  ${rmMir('<ellipse cx="5.4" cy="9.6" rx="6.6" ry="5.2" fill="#fff"/>')}<ellipse cx="0" cy="14" rx="5" ry="3.6" fill="#f7f1e8"/>
  ${rmMir('<circle cx="4" cy="9" r=".55" fill="#8a7a74"/><circle cx="6.4" cy="10.6" r=".55" fill="#8a7a74"/><circle cx="4.4" cy="11.8" r=".55" fill="#8a7a74"/>')}
  <path d="M-4.6 3.6Q0 1.6 4.6 3.6Q2.2 8 0 8.6Q-2.2 8 -4.6 3.6Z" fill="url(#${p}ns)"/><ellipse cx="-1.4" cy="4" rx="1.4" ry=".8" fill="#fff" opacity=".6"/>
  <path d="M0 8.6v2.6M-4.6 11.6Q-2.2 14 0 11.2Q2.2 14 4.6 11.6" stroke="#6b4a40" stroke-width="1.1" fill="none" stroke-linecap="round"/>
  ${rmMir('<path d="M11 9.6Q20 8 30 9M11 11.6Q20 12.4 29 15" stroke="#b0a290" stroke-width=".6" fill="none" opacity=".8"/>')}
  ${rmMir('<ellipse cx="16" cy="6" rx="4" ry="2.4" fill="#ffb3b3" opacity=".3" filter="url(#' + p + 'b1)"/>')}`;
}
function rmTigerArt(stage, pose, o = {}) {
  const p = 'g' + rmQ + 't' + (++rmAid), G = RMG[(stage || 0) + 1] || RMG[1];
  const lie = pose === 'lie' || pose === 'sleep', bs = G.bs;
  const tail = lie ? `<path d="M26 -8C44 -6 50 -16 44 -26" stroke="url(#${p}fu2)" stroke-width="6.4" fill="none" stroke-linecap="round"/><path d="M26 -8C44 -6 50 -16 44 -26" stroke="#5e3a24" stroke-width="6.6" fill="none" stroke-dasharray="2.4 5" stroke-dashoffset="-2"/>`
    : `<path d="M16 -6C36 -4 42 -18 34 -30" stroke="url(#${p}fu2)" stroke-width="6.4" fill="none" stroke-linecap="round"/><path d="M16 -6C36 -4 42 -18 34 -30" stroke="#5e3a24" stroke-width="6.6" fill="none" stroke-dasharray="2.4 5" stroke-dashoffset="-2"/>`;
  const paw = x => `<ellipse cx="${x}" cy="-3.6" rx="8.4" ry="5.6" fill="url(#${p}fu2)"/><path d="M${x - 3} -1.4v-2.6M${x} -1v-3M${x + 3} -1.4v-2.6" stroke="#b8a894" stroke-width=".8" stroke-linecap="round"/>`;
  let body;
  if (lie) body = `<ellipse cx="10" cy="-14" rx="31" ry="14" fill="url(#${p}fu)"/><ellipse cx="10" cy="-14" rx="31" ry="14" fill="url(#${p}hr)" opacity=".16"/><ellipse cx="27" cy="-11" rx="11" ry="10" fill="url(#${p}fu)"/>
    ${tgS('M14 -27q2 6 0 11M21 -26q2 6 .4 11M28 -22q2 4 1 8M33 -16q-2 3 -4 4', 2)}${paw(-9)}${paw(9)}`;
  else body = `<g transform="scale(${bs * .96} ${bs})">${rmMir(`<ellipse cx="18" cy="-11" rx="12" ry="12" fill="url(#${p}fu)"/>${tgS('M24 -20q2 4 1 8M27 -14q-1 3 -3 4', 1.8)}`)}
    <path d="M-18 -46C-28 -36 -30 -12 -22 0H22C30 -12 28 -36 18 -46Q0 -52 -18 -46Z" fill="url(#${p}fu)"/><path d="M-18 -46C-28 -36 -30 -12 -22 0H22C30 -12 28 -36 18 -46Q0 -52 -18 -46Z" fill="url(#${p}hr)" opacity=".16"/>
    <path d="M-12 -46C-17 -38 -13 -30 -9 -28L-6 -31 -3 -27 0 -31 3 -27 6 -31 9 -28C13 -30 17 -38 12 -46Z" fill="#fff" opacity=".9"/>
    ${rmMir(tgS('M24 -38q-5 2 -6 6M26 -30q-5 1.4 -7 5M26 -20q-4 1 -6 4', 1.8))}
    ${rmMir(`<path d="M-15 -28C-17 -18 -16 -9 -15 -4Q-9.5 -1 -4 -4C-3 -12 -3 -21 -5.4 -28Q-10 -31 -15 -28Z" fill="url(#${p}fu2)" transform="scale(-1 1)"/>${tgS('M10 -16h4M10.6 -11h3.6', 1.4)}`)}${paw(-9.4)}${paw(9.4)}</g>`;
  const th = G.hs * 1.32, ny = lie ? -26 : -48 * bs, hy = ny - (lie ? 9 : 17) * th;
  const head = `<g transform="translate(0 ${hy}) scale(${th})${pose === 'sleep' ? ' rotate(5)' : ''}">${tgHeadF(p, G, pose === 'sleep' ? 'sleep' : '')}</g>`;
  return `<g>${rmDefs(p, 't')}${rmShadow(p, lie ? 44 : 30 * bs)}${tail}${body}<ellipse cx="0" cy="${ny + 3}" rx="${16 * G.hs}" ry="4" fill="#5a6278" opacity=".3" filter="url(#${p}b1)"/>${head}</g>`;
}
// 部屋に置く：translate(x y) scale(k) の形で返す（Zの並べ替えで y を読むため）
function rmPut(art, x, y, k, cls) { return `<g transform="translate(${x} ${y}) scale(${k})"><g class="${cls}">${art}</g></g>`; }
// Blenderなどで作った画像があれば絵の代わりに使う（img/room/ に .webp か .png。ないものは描いた絵のまま）
let RMI = {}; try { RMI = JSON.parse(localStorage.getItem('hm_rmimg') || '{}'); } catch (e) { }
if (RMI.v !== APP_VER) RMI = { v: APP_VER };
const rmImgBusy = {};
const rmImgName = (who, st, pose) => who === 'd' ? (st.i ? `dragon_${RM_DN[st.i]}_${pose}` : st.pr > .45 ? 'dragon_egg_crack' : 'dragon_egg') : `tiger_${RM_TN[st.i]}_${pose}`;
const RM_DN = ['egg', 'baby', 'child', 'young'], RM_TN = ['baby', 'child', 'young'];
function rmImg(name) {
  const r = RMI[name];
  if (r && (r.u || Date.now() - r.at < 10 * 60e3)) return r.u || null;
  if (rmImgBusy[name] || typeof Image === 'undefined') return null;
  rmImgBusy[name] = 1;
  const one = ex => new Promise(ok => { const im = new Image(); im.onload = () => ok(`img/room/${name}.${ex}?v=${APP_VER}`); im.onerror = () => ok(null); im.src = `img/room/${name}.${ex}?v=${APP_VER}`; });
  one('webp').then(u => u || one('png')).then(u => {
    RMI[name] = { u, at: Date.now() }; delete rmImgBusy[name];
    try { localStorage.setItem('hm_rmimg', JSON.stringify(RMI)); } catch (e) { }
    if (u && route() === 'room') render();
  });
  return null;
}
// 画像に付ける動き（まばたき・しっぽ・腕・羽、寝姿は羽や耳がときどきぴくっ）。座標は560pxの画像の上。
// 部品は img/room/anim/ にある。同じ名前の画像を作り直したら、その行を消すか位置を合わせ直すこと
const RM_ANIM = {"dragon_baby_sit":{"e":[[223,121,98,82],[375,83,66,94]],"p":[["wl",44,210,205,148,232,255,5,3.4,0],["wr",417,209,99,112,432,245,-5,3.4,0],["tail",57,364,167,196,200,465,2.5,4.8,0.3],["al",224,272,97,177,255,300,2,4.0,0.15],["ar",404,312,57,124,430,328,-2,4.0,0.55]]},"dragon_child_sit":{"e":[[90,110,82,82],[217,141,92,90]],"p":[["wr",317,222,204,153,338,262,-5,3.4,0],["tail",377,390,127,144,395,450,3,4.8,0.3],["al",288,387,111,167,345,545,1.2,4.2,0.1],["ar",180,447,91,113,225,555,-1.2,4.2,0.6]]},"dragon_young_sit":{"e":[[227,127,82,86],[358,90,68,82]],"p":[["wl",46,197,201,163,228,245,5,3.4,0],["wr",387,187,127,144,402,235,-5,3.4,0],["tail",52,347,169,197,195,445,2.5,4.8,0.3],["al",217,302,98,149,248,322,2,4.0,0.15],["ar",395,310,49,123,418,322,-2,4.0,0.55]]},"tiger_baby_sit":{"e":[[134,124,40,32],[217,146,40,32]],"p":[["tail",402,357,103,87,415,405,6,4.6,0.2],["al",55,367,114,184,100,545,1,5.2,0.1],["ar",187,397,119,161,245,550,-1,5.2,0.6]]},"tiger_child_sit":{"e":[[284,146,46,34],[382,126,40,34]],"p":[["tail",56,219,108,107,150,255,-6,4.6,0.2],["al",251,377,110,178,310,550,1,5.2,0.1],["ar",394,362,109,198,450,550,-1,5.2,0.6]]},"tiger_young_sit":{"e":[[134,123,38,32],[217,145,38,30]],"p":[["tail",407,379,93,80,420,420,6,4.6,0.2],["al",59,387,107,171,110,550,1,5.2,0.1],["ar",190,402,123,158,250,552,-1,5.2,0.6]]},"dragon_baby_sleep":{"e":[],"p":[["wing",27,95,224,222,236,200,2.2,9.0,0.1,1]]},"tiger_baby_sleep":{"e":[],"p":[["ear",244,182,97,85,296,252,7,7.0,0.5,1]]}};
const rmAKey = n => n.replace(/^(dragon|tiger)_(child|young)_sleep$/, '$1_baby_sleep');
const rmCalm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
function rmAnimImg(name, u, who) {
  const plain = `<image href="${u}" x="-75" y="-146" width="150" height="150" preserveAspectRatio="xMidYMax meet"/>`;
  const key = rmAKey(name), A = RM_ANIM[key];
  if (!A || rmCalm() || u.indexOf(`img/room/${name}.png`) !== 0) return plain;
  const id = 'ra' + rmQ + (++rmAid), f = x => `img/room/anim/${key}_${x}.webp?v=${APP_VER}`, sp = n => Array(n).fill('.45 0 .55 1').join(';');
  let s = `<g transform="translate(-75 -146) scale(${(150 / 560).toFixed(5)})"><image href="${f('base')}" width="560" height="560"/>`;
  A.p.forEach(([n, x, y, w, h, px, py, a, d, ph, tw]) => {
    const v = tw ? [0, 0, a, a * .3, 0, 0] : [0, a, 0, -a * .6, 0], kt = tw ? '0;.8;.83;.86;.9;1' : '0;.25;.5;.75;1';
    s += `<g><animateTransform attributeName="transform" type="rotate" values="${v.map(r => `${+r.toFixed(2)} ${px} ${py}`).join(';')}" keyTimes="${kt}" calcMode="spline" keySplines="${sp(v.length - 1)}" dur="${d}s" begin="${-(ph * d).toFixed(2)}s" repeatCount="indefinite"/><image href="${f(n)}" x="${x}" y="${y}" width="${w}" height="${h}"/></g>`;
  });
  // まばたき：目を閉じた絵（まわりの肌で埋めた小さな画像）を、上から一瞬だけかぶせる
  const D = who === 'd' ? 6.4 : 7.3, b0 = who === 'd' ? '-1.1s' : '-4.2s';
  A.e.forEach(([x, y, w, h], i) => {
    s += `<clipPath id="${id}c${i}"><rect x="${x}" y="${y}" width="${w}" height="0"><animate attributeName="height" values="0;0;${h};0;0;${h};0;0" keyTimes="0;.4;.416;.44;.86;.876;.9;1" dur="${D}s" begin="${b0}" repeatCount="indefinite"/></rect></clipPath><image href="${f('e' + i)}" x="${x}" y="${y}" width="${w}" height="${h}" clip-path="url(#${id}c${i})"/>`;
  });
  return s + '</g>';
}
// 寝ているときの「z z Z」（ふわっと浮かんで消える）
const rmZzz = (x, y, k = 1) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})" class="rmzs"><text class="rmz rmzf" x="0" y="0">z</text><text class="rmz rmzf" x="7" y="-10" style="font-size:16px;animation-delay:1.3s">z</text><text class="rmz rmzf" x="15" y="-22" style="font-size:19px;animation-delay:2.6s">Z</text></g>`;
// 成長に合わせた画像の大きさ（おへや／育てるカード）
const rmIK = (who, st, card) => card ? (who === 'd' ? [.8, .8, .9, 1] : [.8, .9, 1])[st.i] : (who === 'd' ? [.46, .44, .52, .6] : [.42, .5, .58])[st.i];
// 住人1匹を置く。画像があれば画像（足元を下中央に合わせ、段階ごとに大きく）、なければ描いた絵
function rmRes(who, st, pose, x, y, k, cls, o = {}) {
  const p = pose === 'egg' ? 'sit' : pose;
  // その姿勢の画像がなければ、同じ段階のおすわり画像で代用（寝ている絵だけは描いた絵のまま）
  let nm = rmImgName(who, st, p), u = rmImg(nm), crk = '';
  if (!u && who === 'd' && !st.i) { u = rmImg('dragon_egg'); if (u) { nm = 'dragon_egg'; if ((st.pr || 0) > .45) crk = '<path d="M-1 -108l5 11 -7 9 8 8 -5 10" stroke="#5a2a12" stroke-width="2" fill="none" stroke-linejoin="round"/><path d="M18 -80l-7 5 8 5 -5 7" stroke="#5a2a12" stroke-width="1.8" fill="none" stroke-linejoin="round"/>'; } }
  if (!u && p !== 'sit' && p !== 'sleep' && (who === 't' || st.i)) { nm = rmImgName(who, st, 'sit'); u = rmImg(nm); }
  // 季節の服：その季節の画像（例 dragon_baby_sit_winter）があれば使い、なければ描いた帽子などを頭にのせる
  let wear = '';
  if (u && /_sit$/.test(nm) && (who === 't' || st.i) && !o.noWear && rmCfg().wear !== false) { const sea = rmWearSea(), gn = `${who === 'd' ? 'dragon' : 'tiger'}_sit_${sea}`, g2 = sea === 'santa' ? null : rmImg(gn), u2 = g2 || rmImg(`${nm}_${sea}`); if (u2) { nm = g2 ? gn : `${nm}_${sea}`; u = u2; } else wear = rmWear(nm, who, sea); }
  if (u) return rmPut(`<ellipse cx="0" cy="1" rx="46" ry="7" fill="#000" opacity=".14"/><ellipse cx="0" cy="1" rx="30" ry="4" fill="#000" opacity=".12"/>${who === 'd' && !st.i ? `<g>${rmEggWob(st.pr || 0)}${rmAnimImg(nm, u, who)}${crk}</g>` : rmAnimImg(nm, u, who)}${wear}`, x, y, o.ik || rmIK(who, st, o.card), cls);
  return rmPut(who === 'd' ? rmDragonArt(st.i, pose, { ...o, pr: st.pr }) : rmTigerArt(st.i, pose, o), x, y, k, cls);
}

/* ===== 季節の服（仮の絵）。春＝花かんむり・夏＝麦わら帽子・秋＝ベレー帽・冬＝ニット帽・12/1〜25＝サンタの帽子。
   頭の位置は、まばたき用に測った目の位置（RM_ANIM）から決める。画像は 560px 四方 ===== */
function rmWearSea(d = today()) { const m = +d.slice(5, 7), md = d.slice(5); return md >= '12-01' && md <= '12-25' ? 'santa' : m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; }
const RM_WEARN = { spring: '花かんむり', summer: '麦わら帽子', autumn: 'ベレー帽', winter: 'ニット帽', santa: 'サンタの帽子' };
const RM_WEAR = {
  spring: () => { let f = ''; for (let i = 0; i < 7; i++) { const x = -.46 + i * .153, y = -.02 + .2 * Math.pow(x * 2, 2), c = ['#f6a8c8', '#fff4f8', '#ffd76a', '#f6a8c8', '#c9b6ff', '#fff4f8', '#f6a8c8'][i];
      f += `<g transform="translate(${x.toFixed(3)} ${y.toFixed(3)})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-.045" rx=".034" ry=".05" fill="${c}" stroke="rgba(150,70,100,.35)" stroke-width=".006" transform="rotate(${a})"/>`).join('')}<circle r=".024" fill="#ffc94a"/></g>`; }
    return `<path d="M-.5 .02Q0 -.1 .5 .02" stroke="#6fa35a" stroke-width=".03" fill="none"/>${f}`; },
  summer: () => `<ellipse cx="0" cy="0" rx=".78" ry=".17" fill="#e6c071" stroke="#b98d43" stroke-width=".012"/><path d="M-.4 .01C-.42 -.3 -.3 -.5 0 -.5C.3 -.5 .42 -.3 .4 .01Z" fill="#f0d38b" stroke="#b98d43" stroke-width=".012"/>
    <path d="M-.41 -.13C-.2 -.08 .2 -.08 .41 -.13L.4 -.03C.2 .02 -.2 .02 -.4 -.03Z" fill="#d9473a"/><path d="M-.3 -.32Q0 -.38 .3 -.32M-.6 .06Q0 .14 .6 .06" stroke="#c9a157" stroke-width=".01" fill="none" opacity=".7"/>`,
  autumn: () => `<g transform="rotate(-10)"><ellipse cx=".05" cy="-.1" rx=".56" ry=".2" fill="#7c2a2a"/><ellipse cx=".02" cy="-.16" rx=".46" ry=".2" fill="#94353a"/><path d="M-.5 -.06Q.05 .06 .58 -.07" stroke="#5e1f22" stroke-width=".03" fill="none"/><path d="M.02 -.35v-.08" stroke="#5e1f22" stroke-width=".04" stroke-linecap="round"/></g>`,
  winter: () => `<path d="M-.48 .02C-.5 -.4 -.25 -.6 0 -.6C.25 -.6 .5 -.4 .48 .02Z" fill="#3c5a99"/><path d="M-.47 -.22Q0 -.3 .47 -.22" stroke="#e8e2d6" stroke-width=".06" fill="none"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${(-.4 + i * .1).toFixed(2)} -.02v-.12" stroke="#30497f" stroke-width=".014"/>`).join('')}
    <rect x="-.52" y="-.06" width="1.04" height=".18" rx=".07" fill="#e8e2d6"/>${Array.from({ length: 11 }, (_, i) => `<path d="M${(-.45 + i * .09).toFixed(2)} -.04v.14" stroke="#cfc6b5" stroke-width=".014"/>`).join('')}<circle cx="0" cy="-.64" r=".13" fill="#f4efe6"/>`,
  santa: () => `<path d="M-.48 .02C-.42 -.38 -.1 -.66 .3 -.62C.52 -.6 .6 -.42 .56 -.28C.5 -.36 .44 -.4 .36 -.38C.46 -.2 .5 -.08 .5 .02Z" fill="#d93a3a"/><rect x="-.54" y="-.06" width="1.08" height=".18" rx=".09" fill="#fbf7f0"/><circle cx=".57" cy="-.27" r=".11" fill="#fbf7f0"/>`,
};
function rmWear(nm, who, sea) {
  const A = RM_ANIM[nm], E = A && A.e; if (!E || E.length < 2 || !RM_WEAR[sea]) return '';
  const c = E.slice(0, 2).map(([x, y, w, h]) => [x + w / 2, y + h / 2]).sort((a, b) => a[0] - b[0]);
  const d = Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]), ang = Math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]) * 180 / Math.PI;
  const [up, wk] = who === 'd' ? [.78, 1.8] : [1.08, 2.25], mx = (c[0][0] + c[1][0]) / 2, my = (c[0][1] + c[1][1]) / 2;
  const a = ang * Math.PI / 180, hx = mx + Math.sin(a) * up * d, hy = my - Math.cos(a) * up * d, W = wk * d;
  return `<g transform="translate(-75 -146) scale(${(150 / 560).toFixed(5)})"><g transform="translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${W.toFixed(1)})">${RM_WEAR[sea]()}</g></g>`;
}
// 天気の小物（描いた絵）
function rmTeru(x, y, wet) {
  const sw = rmCalm() ? '' : `<animateTransform attributeName="transform" type="rotate" values="-5 ${x} ${y};6 ${x} ${y};-5 ${x} ${y}" keyTimes="0;.5;1" calcMode="spline" keySplines=".45 0 .55 1;.45 0 .55 1" dur="3.6s" repeatCount="indefinite"/>`;
  const hy = y + 13.5;
  return `<g>${sw}<path d="M${x} ${y}V${hy - 4.4}" stroke="#8a8075" stroke-width=".45"/><path d="M${x - 2.8} ${hy + 2.6}C${x - 4.2} ${hy + 7} ${x - 7.6} ${hy + 11.5} ${x - 7.4} ${hy + 13}Q${x - 3.6} ${hy + 11.6} ${x} ${hy + 13.4}Q${x + 3.6} ${hy + 11.6} ${x + 7.4} ${hy + 13}C${x + 7.6} ${hy + 11.5} ${x + 4.2} ${hy + 7} ${x + 2.8} ${hy + 2.6}Z" fill="#f4f1ea"/><path d="M${x - 1} ${hy + 6}l-.9 6.6M${x + 2.4} ${hy + 6}l1.6 6.4" stroke="#d9d3c6" stroke-width=".4"/>
  <circle cx="${x}" cy="${hy}" r="4.5" fill="#fbf9f4"/><circle cx="${x - 1.6}" cy="${hy - .3}" r=".5" fill="#3a3330"/><circle cx="${x + 1.6}" cy="${hy - .3}" r=".5" fill="#3a3330"/><path d="M${x - 1.2} ${hy + 1.3}q1.2 ${wet ? .4 : 1.1} 2.4 0" stroke="#3a3330" stroke-width=".45" fill="none"/><circle cx="${x - 2.8}" cy="${hy + 1}" r=".75" fill="#f6a8a0" opacity=".7"/><circle cx="${x + 2.8}" cy="${hy + 1}" r=".75" fill="#f6a8a0" opacity=".7"/>
  <path d="M${x - 2.9} ${hy + 3.4}Q${x} ${hy + 4.6} ${x + 2.9} ${hy + 3.4}" stroke="#d9473a" stroke-width="1" fill="none"/><path d="M${x + 1.6} ${hy + 4}l1.4 2.6M${x + 1.6} ${hy + 4}l-.4 2.8" stroke="#d9473a" stroke-width=".7"/></g>`;
}
const rmShades = (x, y) => `<g><path d="M${x - 8.6} ${y - 1.8}L${x - 11} ${y - 3.6}M${x + 8.6} ${y - 1.8}L${x + 11} ${y - 3.6}" stroke="#222" stroke-width=".6"/><ellipse cx="${x}" cy="${y + .3}" rx="9" ry=".7" fill="rgba(0,0,0,.18)"/>
  <path d="M${x - 8.6} ${y - 2.4}h7.2q-.2 3.4 -3.6 3.6q-3.4 -.2 -3.6 -3.6z" fill="#1e2530"/><path d="M${x + 1.4} ${y - 2.4}h7.2q-.2 3.4 -3.6 3.6q-3.4 -.2 -3.6 -3.6z" fill="#1e2530"/><path d="M${x - 1.4} ${y - 2.1}q1.4 -.8 2.8 0" stroke="#1e2530" stroke-width=".6" fill="none"/>
  <path d="M${x - 7.4} ${y - 1.8}l2 0M${x + 2.6} ${y - 1.8}l2 0" stroke="#9fb6d8" stroke-width=".5" opacity=".8"/></g>`;
const rmSnowman = (x, y) => `<g><ellipse cx="${x}" cy="${y - .4}" rx="8" ry="1.6" fill="#f4f7fb"/><circle cx="${x}" cy="${y - 4.6}" r="4.8" fill="#fbfdff"/><circle cx="${x}" cy="${y - 11.6}" r="3.4" fill="#fbfdff"/><path d="M${x - 2.6} ${y - 14}h5.2l-.7 -3.3h-3.8z" fill="#3a5a8c"/>
  <path d="M${x - 3.2} ${y - 8.9}q3.2 1.4 6.4 0" stroke="#d9473a" stroke-width="1.2" fill="none"/><path d="M${x + 2.2} ${y - 8.6}l1 3" stroke="#d9473a" stroke-width="1.1"/><circle cx="${x - 1.1}" cy="${y - 12.2}" r=".45" fill="#2a2a2a"/><circle cx="${x + 1.1}" cy="${y - 12.2}" r=".45" fill="#2a2a2a"/><path d="M${x} ${y - 11.4}l2.4 .6 -2.4 .5z" fill="#f08a3a"/>
  <circle cx="${x}" cy="${y - 5.6}" r=".45" fill="#2a2a2a"/><circle cx="${x}" cy="${y - 3.4}" r=".45" fill="#2a2a2a"/><path d="M${x - 4.4} ${y - 6.4}l-3.4 -2.6M${x + 4.4} ${y - 6.4}l3.4 -2.6" stroke="#6b4a32" stroke-width=".55"/></g>`;
// 閉じた傘。(x,y)は持ち手の上、r は傾き、floor なら先にしずく
function rmUmb(x, y, r, k, floor) {
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k})">${floor ? '<ellipse cx="0" cy="38.6" rx="5.2" ry="1.1" fill="#9cc7e8" opacity=".55"/>' : ''}
  <path d="M-2.6 2.4C-2.6 -1 2.2 -1 2.2 2.4V5.6" stroke="#5a3a24" stroke-width="1.5" fill="none"/>
  <path d="M0 5.4C3.6 9 4.6 20 3.1 33L-3.1 33C-4.6 20 -3.6 9 0 5.4Z" fill="#2f6f8f"/><path d="M0 6C1.2 14 1.4 24 .9 33M0 6C-1 14 -1.6 24 -1.2 33" stroke="#24566f" stroke-width=".5" fill="none"/><path d="M-3.6 17.6Q0 18.8 3.7 17.6L3.6 19.6Q0 20.8 -3.7 19.6Z" fill="#e8c35a"/>
  <path d="M-.5 33h1l-.2 5.4h-.6z" fill="#3b2a20"/>${floor ? '<path d="M3.4 30q.9 1.6 0 2.4q-.9 -.8 0 -2.4z" fill="#bfe0f6"/><path d="M-3 25q.7 1.3 0 1.9q-.7 -.6 0 -1.9z" fill="#bfe0f6"/>' : ''}</g>`;
}
// おへや（画像版）：背景は Taku さんの部屋の絵。窓ガラスは透明で、うしろにアプリの空と天気を描く
const RM_BGI = true;
const RMI_IT = 'img/room/item/';
/* ===== 箱庭とほかのデータのつながり（教養・旅行・英単語・料理・健康・記念日・家計簿） =====
   どれも読むだけ。元のデータは変えない */
const RM_SPEND = 1500;
// 昨日の支出（家計簿アプリの自分の負担分）が少なければポイント。家計簿アプリとつないだ端末で、ここ7日に記録があるときだけ数える（付け忘れでもらえないように）
function rmSpendOk(t = today()) {
  try {
    if (!kkPass()) return false;
    const y = addD(t, -1), lo = addD(t, -7), M = [...new Set([y.slice(0, 7), lo.slice(0, 7), t.slice(0, 7)])].map(m => kkMonth(m));
    if (M.some(m => !m)) return false;
    const ex = M.flatMap(m => m.ex), dt = r => String(r.date).slice(0, 10);
    if (!ex.some(r => dt(r) >= lo && dt(r) <= t)) return false;
    return ex.filter(r => dt(r) === y).reduce((a, r) => a + (Number(r.myShare) || 0), 0) <= RM_SPEND;
  } catch (e) { return false; }
}
// 週末のイベント（土日。週ごとに入れ替わる）
const RM_WKE = [
  { id: 'picnic', name: 'おうちピクニック', tx: 'ラグの上でおうちピクニックをしている' },
  { id: 'movie', name: '映画の夜', tx: 'ポップコーンを用意して映画を見る準備をしている' },
  { id: 'pancake', name: 'パンケーキの日', tx: 'パンケーキを焼いてごきげん' },
  { id: 'game', name: 'ボードゲーム大会', tx: 'ボードゲーム大会を開いている' },
];
function rmWkEvent(t = today()) { const w = pd(t).getDay(); if (w !== 0 && w !== 6) return null; const n = Math.floor((pd(t) - pd('2026-01-03')) / 864e5 / 7); return RM_WKE[(((n * 2 + (w === 0 ? 1 : 0)) % 4) + 4) % 4]; }
function rmWkSvg(ev, x, y) {
  const g = b => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="1" rx="12" ry="2" fill="rgba(0,0,0,.18)"/>${b}</g>`;
  if (ev.id === 'picnic') return g(`<path d="M-15 1L-9 -5H15L9 1Z" fill="#f4f0e6"/>${[0, 1, 2, 3].map(i => `<path d="M${-13.5 + i * 6} 0L${-9.5 + i * 6} -4H${-6.5 + i * 6}L${-10.5 + i * 6} 0Z" fill="#e05a4e" opacity=".85"/>`).join('')}<path d="M2 -4h8l-1 -5h-6z" fill="#c8954f"/><path d="M3 -9q3 -5 6 0" stroke="#8a5a2a" stroke-width=".8" fill="none"/><circle cx="-4" cy="-3.2" r="1.6" fill="#e8442e"/><circle cx="-1.2" cy="-2.6" r="1.3" fill="#7fbf4a"/>`);
  if (ev.id === 'movie') return g(`<path d="M-5 0L-6.5 -11H6.5L5 0Z" fill="#fff"/>${[-4.5, -1.5, 1.5, 4.5].map(a => `<path d="M${a - .8} 0L${a * 1.3 - 1} -11H${a * 1.3 + 1}L${a + .8} 0Z" fill="#e04848"/>`).join('')}${[[-5, -12], [-2, -13.4], [1.5, -12.8], [4.6, -12], [-.5, -11.6], [3, -14]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.9" fill="#fff6d6"/>`).join('')}<rect x="8" y="-5" width="6" height="5" rx=".6" fill="#2f2f3a"/><circle cx="11" cy="-2.5" r="1.2" fill="#8fb7ff"/>`);
  if (ev.id === 'pancake') return g(`<ellipse cx="0" cy="-1" rx="11" ry="3" fill="#fbfbf7"/><ellipse cx="0" cy="-1.4" rx="8.4" ry="2.2" fill="#e9eee9"/>${[0, 1, 2].map(i => `<ellipse cx="0" cy="${-2.6 - i * 2.2}" rx="7" ry="1.9" fill="${i % 2 ? '#e7b46a' : '#d79a4c'}"/>`).join('')}<path d="M-6 -8.2q6 -2.2 12 0q-1 2 -2.2 4.6q-1 -2.6 -3 -2.4q-1.6 2 -2.4 .2q-2 1.6 -4.4 -2.4z" fill="#a8582a" opacity=".85"/><rect x="-2.2" y="-10.4" width="4.4" height="2" rx=".4" fill="#fff4c4"/><circle cx="4" cy="-9.4" r="1.4" fill="#e23b45"/>`);
  return g(`<path d="M-12 0L-8 -6H12L8 0Z" fill="#c99c62"/>${Array.from({ length: 16 }, (_, i) => { const c = i % 4, r = Math.floor(i / 4); return (c + r) % 2 ? '' : `<path d="M${-11 + c * 4.8 + r * 1} ${-r * 1.5}L${-10 + c * 4.8 + r * 1} ${-(r + 1) * 1.5}H${-7.6 + c * 4.8 + r * 1}L${-8.6 + c * 4.8 + r * 1} ${-r * 1.5}Z" fill="#6b4a2c" opacity=".7"/>`; }).join('')}<circle cx="-3" cy="-2.8" r="1.3" fill="#e2453c"/><circle cx="3" cy="-3.6" r="1.3" fill="#3d7bd6"/><rect x="10" y="-5" width="3.6" height="3.6" rx=".6" fill="#fff" stroke="#999" stroke-width=".3"/><circle cx="11.8" cy="-3.2" r=".5" fill="#333"/>`);
}
// 料理：今日の献立で「作った」にしたもの（献立に入れたレシピも）。u は作ったにした時刻
function rmMeals(t = today()) {
  try {
    const ws = addD(t, -pd(t).getDay()), dw = pd(t).getDay(), out = [];
    planOf(ws).meals.forEach((m, i) => { const r = get('food', `meal:${ws}:${i}`); if (m.d === dw && r && r.on) out.push({ n: String((m.dish || [])[0] || m.q || '料理').replace(/（.*?）/g, ''), u: r.u || 0 }); });
    planAdds(ws).forEach(a => { if (a.on && +a.d === dw) { const rc = get('food', a.rid) || {}; out.push({ n: rc.name || '料理', u: a.u || 0 }); } });
    return out;
  } catch (e) { return []; }
}
// まとめて読む
function rmLinks(t = today()) {
  const favs = recs('health').filter(r => /^ky:fav:/.test(r.id) && !r.del && r.it).sort((a, b) => (b.at || b.u || 0) - (a.at || a.u || 0)).map(r => r.it);
  let art = null; try { const fa = favs.find(x => /^a:/.test(x.k || '')), d = kyDay(t)[1]; art = fa ? { en: fa.k.slice(2), t: fa.t, sub: fa.sub, fav: 1 } : { en: d.en, t: d.t, sub: d.sub }; if (art.en) kyImgLoad(art.en); } catch (e) { }
  const tv = recs('travel'), pins = tv.filter(p => p.list === 'want' && p.lat != null && p.lng != null), cards = tv.filter(p => p.list === 'reg').sort((a, b) => (b.u || 0) - (a.u || 0)).slice(0, 2);
  let words = 0; try { words = wordStats().learned; } catch (e) { }
  let av = []; try { av = annivList().filter(a => a.n === 0); } catch (e) { }
  const st = +(hv(get('health', t) || {}).st || 0);
  return { favs, art, pins, cards, words, books: Math.min(12, Math.floor(words / 30)), meals: rmMeals(t), st, steps: Math.min(10, Math.floor(st / 1000)), av, wk: rmWkEvent(t) };
}
// 左の壁：日本地図（行きたい場所のピン）・はがき（行きつけ）・教養のお気に入りのカード・額の絵（教養の名画）。壁の向きに合わせて少し傾ける
const RM_JP = [
  [[140.0, 41.4], [141.2, 41.8], [141.7, 42.6], [143.3, 42.0], [145.6, 43.3], [145.3, 44.3], [142.0, 45.5], [141.6, 45.3], [141.3, 43.3], [140.4, 43.2], [139.9, 42.6]],
  [[141.4, 41.4], [141.6, 40.4], [142.0, 39.5], [141.0, 38.3], [140.9, 37.0], [140.6, 36.2], [140.8, 35.7], [139.8, 35.0], [139.2, 35.2], [138.8, 34.6], [137.6, 34.6], [136.8, 34.4], [136.9, 33.9], [135.8, 33.5], [135.1, 34.3], [134.2, 34.6], [133.0, 34.4], [132.2, 33.9], [131.0, 34.0], [130.9, 34.3], [131.5, 34.6], [132.5, 35.4], [133.4, 35.5], [134.5, 35.6], [135.8, 35.5], [136.0, 35.9], [136.7, 36.4], [137.0, 37.0], [137.3, 36.75], [138.4, 37.3], [139.4, 38.2], [139.9, 39.0], [140.0, 40.0], [139.9, 40.6], [140.4, 41.2]],
  [[132.5, 33.3], [133.0, 32.7], [134.0, 33.4], [134.7, 33.8], [134.6, 34.2], [133.6, 34.4], [132.7, 33.9]],
  [[129.8, 33.4], [130.4, 33.9], [131.0, 33.9], [131.6, 33.3], [131.9, 32.6], [131.4, 31.4], [130.7, 31.0], [130.2, 31.3], [130.3, 32.1], [129.8, 32.7]],
];
const rmJP = (lng, lat) => [(lng - 123) * 30 / 23.5, (46 - lat) * 28 / 22];
const rmWT = (cx, cy, sx = .62) => { const a = Math.atan((110 - cy) / (233 - cx)) * 180 / Math.PI; return `translate(${cx} ${cy}) skewY(${a.toFixed(1)}) scale(${sx} 1)`; };
function rmWall(L) {
  if (!L) return '';
  let s = '';
  // 額の絵（もとからある左の壁の額の中を、教養の名画に入れかえる。画像が読めたときだけ）
  const A = L.art, c = A && KYI[A.en];
  if (c && c.u) s += `<g transform="matrix(.5627 .1333 0 .9924 40.75 61.25)"><rect x="-.4" y="-.5" width="15.8" height="26" fill="#efe9dc"/><image href="${esc(c.u)}" x=".8" y="1.2" width="13.4" height="22.6" preserveAspectRatio="xMidYMid meet"/><title>${esc(A.t)}</title></g>`;
  // 日本地図とピン
  if (L.pins.length) {
    s += `<g transform="${rmWT(18, 37)} translate(-15 -14)"><rect x=".6" y=".8" width="30" height="28" fill="rgba(0,0,0,.16)"/><rect width="30" height="28" fill="#f7f2e6"/><rect x="1" y="1" width="28" height="26" fill="#cfe4ee"/>`
      + RM_JP.map(p => `<path d="M${p.map(q => rmJP(...q).map(v => v.toFixed(1)).join(' ')).join('L')}Z" fill="#e9dfc4" stroke="#b9a886" stroke-width=".25"/>`).join('')
      + `<ellipse cx="${rmJP(127.8, 26.4)[0].toFixed(1)}" cy="${rmJP(127.8, 26.4)[1].toFixed(1)}" rx=".9" ry=".5" fill="#e9dfc4"/>`
      + L.pins.slice(0, 40).map(p => { const [x, y] = rmJP(+p.lng, +p.lat); return x < 1 || x > 29 || y < 1 || y > 27 ? '' : `<path d="M${x.toFixed(1)} ${y.toFixed(1)}v-1.6" stroke="#555" stroke-width=".3"/><circle cx="${x.toFixed(1)}" cy="${(y - 1.8).toFixed(1)}" r=".85" fill="#e5493a" stroke="#fff" stroke-width=".2"/>`; }).join('')
      + `<circle cx="15" cy="-.2" r=".8" fill="#c43"/></g>`;
  }
  // はがき（行きつけの場所。写真の代わりに、名前から決まる景色の絵）
  L.cards.forEach((p, i) => { const h = hashStr(p.name || p.id || ''), sea = h % 2, col = ['#ffcf8a', '#9fd3f0', '#f6b4c4', '#b8e0a8'][h % 4], [cx, cy, r] = [[14, 78, -5], [25, 87, 6]][i];
    s += `<g transform="${rmWT(cx, cy)} rotate(${r})"><title>${esc(p.name || '')}</title><rect x="-7" y="-5" width="14" height="10" fill="rgba(0,0,0,.2)" transform="translate(.6 .6)"/><rect x="-7" y="-5" width="14" height="10" fill="#fbf8f2"/><rect x="-6" y="-4" width="12" height="6.4" fill="${col}"/>`
      + (sea ? `<rect x="-6" y="-.4" width="12" height="2.8" fill="#4f9ad0"/><circle cx="3" cy="-2" r="1.2" fill="#fff4c8"/>` : `<path d="M-6 2.4L-2.6 -1.6L-.4 .6L2.4 -2.4L6 2.4Z" fill="#5f8f5a"/><path d="M1.6 -1.6L2.4 -2.4L3.2 -1.6Z" fill="#fff"/>`)
      + `<path d="M-6 3.6h7M-6 4.3h5" stroke="#9a8f80" stroke-width=".35"/></g>`; });
  // 教養のお気に入り（カードを糸に留める。新しいもの4つまで）
  const F = L.favs.slice(0, 4);
  if (F.length) {
    s += `<path d="M5 101Q${8 + F.length * 6} 104 ${10 + F.length * 12} 101.6" stroke="#8a7a66" stroke-width=".35" fill="none"/>`;
    F.forEach((it, i) => { const cx = 10 + i * 11.6, cy = 108, ic = it.cat, k = KYI[(it.k || '').slice(2)];
      const body = ic === 'art' && k && k.u ? `<image href="${esc(k.u)}" x="-4" y="-3.4" width="8" height="7.6" preserveAspectRatio="xMidYMid slice"/>`
        : ic === 'stone' ? '<path d="M0 -3.4L3 -1L1.8 3H-1.8L-3 -1Z" fill="#8fb7e8" stroke="#5f86b8" stroke-width=".3"/>'
        : ic === 'flower' ? [0, 72, 144, 216, 288].map(a => `<circle cx="${(1.8 * Math.sin(a * Math.PI / 180)).toFixed(2)}" cy="${(-1.8 * Math.cos(a * Math.PI / 180)).toFixed(2)}" r="1.3" fill="#f6a8c0"/>`).join('') + '<circle r=".9" fill="#ffd76a"/>'
        : ic === 'town' ? '<path d="M-3 3V-.6L0 -3.2L3 -.6V3Z" fill="#e8a26a"/><rect x="-.8" y=".6" width="1.6" height="2.4" fill="#7a4a2e"/>'
        : ic === 'ko' ? '<path d="M-2.6 2.6Q-3 -2.6 2.8 -3Q3 2.4 -2.6 2.6Z" fill="#7cbf6a"/><path d="M-2.6 2.6L1.6 -1.6" stroke="#4f8a44" stroke-width=".3"/>'
        : '<path d="M-3 -2.4h6M-3 -.8h6M-3 .8h6M-3 2.4h4" stroke="#8a7a66" stroke-width=".4"/>';
      s += `<g transform="${rmWT(cx, cy, .7)} rotate(${i % 2 ? 4 : -4} 0 -5.4)"><title>${esc(it.t || '')}</title><rect x="-4.4" y="-4.6" width="9.4" height="10.6" fill="rgba(0,0,0,.18)" transform="translate(.5 .6)"/><rect x="-4.7" y="-4.8" width="9.4" height="10.6" fill="#fffdf6"/>${body}<path d="M-2 4.5h4" stroke="#b9ad98" stroke-width=".35"/><circle cx="0" cy="-5.4" r=".7" fill="#d9534f"/></g>`; });
  }
  return s;
}
// 本（英単語を30語おぼえるごとに1冊。12冊まで）
const rmBooks = (n, x, y) => { let s = `<ellipse cx="${x}" cy="${y + .6}" rx="10" ry="1.6" fill="rgba(0,0,0,.2)"/>`; for (let i = 0; i < n; i++) { const w = 15 - (i * 7 % 5), dx = ((i * 5) % 3) - 1, yy = y - (i + 1) * 1.9; s += `<rect x="${(x - w / 2 + dx).toFixed(1)}" y="${yy.toFixed(1)}" width="${w}" height="1.9" rx=".3" fill="${['#c9553f', '#4d7fbf', '#d9b25b', '#6aa06a', '#8a5fb0', '#e08a4e'][i % 6]}"/><rect x="${(x - w / 2 + dx + .6).toFixed(1)}" y="${(yy + .5).toFixed(1)}" width="${w - 1.6}" height=".5" fill="#fff" opacity=".55"/>`; } return s; };
// 足あと（1,000歩ごとに1つ。10まで）
const rmSteps = n => Array.from({ length: n }, (_, i) => { const x = 150 + i * 17, y = 226 - 7 * Math.sin(i / 9 * Math.PI) + (i % 2 ? -2 : 1.4); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(-8)" fill="#6b4a33" opacity=".32"><ellipse rx="1.5" ry="1.1"/><circle cx="-1.5" cy="-1.6" r=".55"/><circle cx="0" cy="-2.1" r=".55"/><circle cx="1.5" cy="-1.6" r=".55"/></g>`; }).join('');
// 作ってくれた料理のおわん（食べ終わったら空のおわん）
const rmBowl = (x, y, full) => `<g transform="translate(${x} ${y})"><ellipse cx="0" cy="1.4" rx="7" ry="1.6" fill="rgba(0,0,0,.2)"/>${full ? '<ellipse cx="0" cy="-3.4" rx="5.6" ry="2.6" fill="#fff8ea"/><circle cx="-1.6" cy="-4.4" r="1" fill="#e8854a"/><circle cx="1.6" cy="-4" r=".9" fill="#7fbf4a"/>' : '<ellipse cx="0" cy="-3.2" rx="5.4" ry="1.5" fill="#e9e2d6"/>'}<path d="M-6 -3.4h12a6 4.6 0 0 1 -12 0z" fill="#3d5a80"/><path d="M-6 -3.4h12" stroke="#2b4466" stroke-width=".4"/><path d="M-2.4 .6h4.8" stroke="#2b4466" stroke-width=".6"/>${full ? '<path d="M-2 -7c-1.4 -2 1.4 -3 0 -5M2 -7c-1.4 -2 1.4 -3 0 -5" stroke="#fff" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".5"/>' : ''}</g>`;
// 家具の色（ポイントで買う）と、季節で家具の色を入れかえる（ラグ・カーテン・ふとん）
const RM_FCOL = { c_warm: '1.08 .08 0 0 .03  .02 .95 0 0 0  0 0 .76 0 0  0 0 0 1 0', c_cool: '.8 0 .06 0 0  0 .95 .08 0 .01  .04 .1 1.12 0 .04  0 0 0 1 0' };
const RM_FSEA = { spring: '1.04 .08 .06 0 .04  0 .88 .06 0 .01  .02 .04 .94 0 .04  0 0 0 1 0', summer: '.84 .04 0 0 0  .03 .97 .06 0 .02  .04 .1 1.04 0 .06  0 0 0 1 0', autumn: '1.06 .12 0 0 .04  .04 .88 0 0 .01  0 0 .7 0 0  0 0 0 1 0', winter: '1.02 .06 .04 0 .03  0 .86 .02 0 0  0 .02 .84 0 .01  0 0 0 1 0' };
const RM_FSEAN = { spring: '春の色', summer: '夏の色', autumn: '秋の色', winter: '冬の色' };
const RM_FCOLS = ['bed', 'shelf', 'table', 'desk', 'lamp', 'rug', 'curtain'], RM_FSEAS = ['rug', 'curtain', 'bed'];
const rmFcol = () => { const c = rmCfg(); return c.fcol && rmOwn(c.fcol) ? c.fcol : ''; };
function rmFxDefs(q) {
  const col = rmFcol(), sea = rmCfg().fsea !== false ? rmWinSea() : '';
  return (col ? `<filter id="rgFc${q}" color-interpolation-filters="sRGB">${col === 'c_mono' ? '<feColorMatrix type="saturate" values=".1"/><feComponentTransfer><feFuncR type="linear" slope=".9"/><feFuncG type="linear" slope=".9"/><feFuncB type="linear" slope=".94"/></feComponentTransfer>' : `<feColorMatrix type="matrix" values="${RM_FCOL[col]}"/>`}</filter>` : '')
    + (sea ? `<filter id="rgFs${q}" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${RM_FSEA[sea]}"/></filter>` : '');
}
const rmFx = q => { const col = rmFcol(), sea = rmCfg().fsea !== false; return (id, svg) => { if (col && RM_FCOLS.includes(id)) svg = `<g filter="url(#rgFc${q})">${svg}</g>`; if (sea && RM_FSEAS.includes(id)) svg = `<g filter="url(#rgFs${q})">${svg}</g>`; return svg; }; };
function rmImgRoom(o) {
  const { q, ph, own, wx, treat, trips, dark, lamp, gray, P, glowCol, sl, away, mode, sea, bday, edit } = o, L = o.L, fx = rmFx(q);
  const pp = sl ? 'sleep' : ph === 'sleep' ? 'night' : ph; // 住人の姿勢を決める時間帯（睡眠の記録と連動）
  const tbl = own('table'), bd = own('bed'), dsk = own('desk'), lx = dsk ? 30 : 0, ds = rmDStage(), two = own('tiger'), ts = two ? rmTStage() : null;
  const OF = id => edit || rmLay()[id] ? rmOff(id) : [0, 0], fg = (id, svg) => { const [dx, dy] = OF(id); return `<g data-f="${id}"${dx || dy ? ` transform="translate(${dx} ${dy})"` : ''}${edit ? ' class="rmdf"' : ''}>${svg}</g>`; };
  const [tdx, tdy] = OF('table'), [ddx, ddy] = OF('desk'), [ldx, ldy] = OF('lamp');
  const im = (f, x, y, w, h, ex = '') => `<image href="${RMI_IT}${f}.webp?v=${APP_VER}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none"${ex}/>`;
  let s = `<svg class="rmsvg" viewBox="0 0 360 230" role="img" aria-label="箱庭（${RM_PHN[ph]}）"><defs>
  <linearGradient id="rgS${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sk[0]}"/><stop offset="1" stop-color="${P.sk[1]}"/></linearGradient>
  <radialGradient id="rgVig${q}" cx=".5" cy=".45" r=".75"><stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${dark ? .4 : .16}"/></radialGradient>
  <radialGradient id="rgGlow${q}"><stop offset="0" stop-color="${glowCol}.55)"/><stop offset=".45" stop-color="${glowCol}.2)"/><stop offset="1" stop-color="${glowCol}0)"/></radialGradient>
  <radialGradient id="rgSun${q}"><stop offset="0" stop-color="#000" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
  <radialGradient id="rgPk${q}"><stop offset="0" stop-color="#ffb347" stop-opacity=".75"/><stop offset="1" stop-color="#ff8a00" stop-opacity="0"/></radialGradient>${rmDecoDefs(q)}${rmFxDefs(q)}
  <clipPath id="rgG${q}"><rect x="101" y="42" width="82" height="74"/></clipPath>
  <clipPath id="rgR${q}"><path clip-rule="evenodd" d="M0 0h360v230H0zM102.6 43.2h29v71.6h-29zM134.8 43.2h47v71.6h-47z"/></clipPath>
  </defs>`;
  // 窓の外（旧レイアウトの窓 70..154 x 32..110 を、絵の窓 101..184 x 40..118 に合わせる）
  s += `<g clip-path="url(#rgG${q})"><g transform="translate(101 40) scale(1.0 1.0) translate(-70 -32)"><rect x="60" y="20" width="104" height="100" fill="url(#rgS${q})"/>`;
  if (!gray) s += ph === 'am' ? '<circle cx="92" cy="54" r="10" fill="#fff2b8"/><circle cx="92" cy="54" r="16" fill="#fff2b8" opacity=".3"/>' : ph === 'day' ? '<circle cx="138" cy="46" r="9" fill="#fff8d6"/><circle cx="138" cy="46" r="16" fill="#fff8d6" opacity=".35"/>' : ph === 'eve' ? '<circle cx="120" cy="88" r="12" fill="#ffb26b"/><circle cx="120" cy="88" r="20" fill="#ffb26b" opacity=".3"/>' : '<circle cx="134" cy="48" r="7" fill="#f4f1dc"/><circle cx="131" cy="46" r="6.4" fill="' + P.sk[0] + '"/><circle cx="84" cy="44" r=".9" fill="#fff"/><circle cx="100" cy="58" r=".7" fill="#fff"/><circle cx="118" cy="40" r=".8" fill="#fff"/>';
  if (gray || wx === 'partly') s += `<ellipse cx="94" cy="56" rx="18" ry="6" fill="#fff" opacity="${dark ? .15 : .8}"/><ellipse cx="128" cy="68" rx="14" ry="5" fill="#fff" opacity="${dark ? .12 : .7}"/><ellipse cx="110" cy="48" rx="12" ry="4" fill="#fff" opacity="${dark ? .1 : .6}"/>`;
  if (wx === 'rain' || wx === 'thunder') s += Array.from({ length: 16 }, (_, i) => `<line x1="${68 + i * 6}" y1="${34 + (i % 4) * 18}" x2="${65 + i * 6}" y2="${44 + (i % 4) * 18}" stroke="#d2e2f4" stroke-width="1.3" stroke-linecap="round" opacity=".85"/>`).join('');
  if (wx === 'snow') s += Array.from({ length: 16 }, (_, i) => `<circle cx="${68 + i * 6}" cy="${36 + (i % 4) * 19}" r="1.5" fill="#fff"/>`).join('');
  s += '</g></g>';
  // 窓の外の家並み（絵の写真部分）。時間帯で色を変える
  const ot = ph === 'am' ? (gray ? '#c9ccd0' : '#fff3e2') : ph === 'day' ? (gray ? '#bfc4ca' : '') : ph === 'eve' ? (gray ? '#9b8a86' : '#d79a7c') : ph === 'night' ? '#273055' : '#1b2142';
  // 窓の景色：昼は季節の景色（空は透明で、上で描いた空が見える）。朝・夕方はTakuさんの朝焼け・夕焼けの空を後ろに敷いて季節の景色を重ねる。
  // 夜と寝る時間は夜景の絵をそのまま使う（くもり・雨・雪の日は空の絵を使わず、描いた空のまま）
  const wsea = rmWinSea(), osrc = rmImg('bg/outside_' + wsea) || `img/room/bg/outside.webp?v=${APP_VER}`, oimg = osrc.indexOf('outside_') > 0;
  const nsrc = dark && !gray ? rmImg('bg/sky_night') : null, ssrc = !gray && (ph === 'am' || ph === 'eve') ? rmImg('bg/sky_' + ph) : null;
  const wim = h => `<image href="${h}" x="101.45" y="42.19" width="81.56" height="73.93" preserveAspectRatio="none"/>`;
  s += nsrc
    ? `<g clip-path="url(#rgG${q})">${wim(nsrc)}${ph === 'sleep' ? '<rect x="101" y="42" width="82" height="74" fill="#0a0f26" opacity=".28"/>' : ''}${rmSeasonSvg(sea, 'sky', dark, q)}</g>`
    : `<g clip-path="url(#rgG${q})" style="isolation:isolate">${ssrc ? wim(ssrc) : ''}${wim(osrc)}${oimg ? '' : rmWinSvg(wsea, ph, dark, gray, wx)}${wx === 'snow' ? rmSnowman(168, 116.5) : ''}${ot ? `<rect x="101" y="42" width="82" height="74" fill="${ssrc ? (ph === 'am' ? '#fff8ee' : '#f0b496') : ot}" style="mix-blend-mode:multiply"/>` : ''}${rmSeasonSvg(sea, 'sky', dark, q)}${dark ? [[112, 104], [118, 106], [150, 109], [158, 107], [170, 104]].map(([x, y]) => `<rect x="${x}" y="${y}" width="1.6" height="1.4" fill="#ffd77a" opacity=".85"/>`).join('') : ''}</g>`;
  s += `<image href="img/room/bg/room.webp?v=${APP_VER}" x="0" y="0" width="360" height="230" preserveAspectRatio="none"/>` + rmDecoSvg(q) + rmWall(L);
  // 時間帯と天気で部屋の色を変える（窓の外は除く）
  // 照明：朝は窓からの光で明るく、夕方は夕日の色、夜は暖かい色の明かり、寝る時間は明かりを消す
  const tint = ph === 'am' ? (gray ? '#e8e6e2' : '#fff6e8') : ph === 'day' ? (gray ? '#dcdfe4' : '') : ph === 'eve' ? (gray ? '#d9b9a2' : '#f7bf92') : ph === 'night' ? '#e0aa7e' : '#5d6491';
  if (tint) s += `<rect width="360" height="230" fill="${tint}" style="mix-blend-mode:multiply" clip-path="url(#rgR${q})"/>`;
  s += rmLightSvg(ph, gray, q);
  if (ph !== 'day' || gray) s += `<ellipse cx="212" cy="192" rx="52" ry="17" fill="url(#rgSun${q})" clip-path="url(#rgR${q})"/><ellipse cx="160" cy="80" rx="70" ry="60" fill="url(#rgSun${q})" opacity=".5" clip-path="url(#rgR${q})"/>`;
  // 壁のもの
  if (own('curtain')) s += `<path d="M74 31.6h138" stroke="#1f2024" stroke-width="1.6" stroke-linecap="round"/><circle cx="74" cy="31.6" r="1.4" fill="#1f2024"/><circle cx="212" cy="31.6" r="1.4" fill="#1f2024"/>`
    + fx('curtain', im('curtain', 78, 32.5, 28, 105)) + `<g transform="translate(388 0) scale(-1 1)">${fx('curtain', im('curtain', 180, 32.5, 28, 105))}</g>`;
  if (own('clock')) { const s0 = s; s = ''; const n = new Date(), hh = (n.getHours() % 12 + n.getMinutes() / 60) * 30, mm = n.getMinutes() * 6, cx = 142, cy = 22, R = 7.6;
    // 時計の絵：文字盤の中心は画像の (171.8,179.3)/360、半径 162/360
    const k = 2 * R / 360 * (180 / 162), x0 = cx - 171.8 * k, y0 = cy - 179.3 * k;
    s += `<ellipse cx="${cx + .8}" cy="${cy + 1.2}" rx="${R * 1.12}" ry="${R * 1.12}" fill="rgba(0,0,0,.14)"/>` + im('clock', x0.toFixed(2), y0.toFixed(2), (360 * k).toFixed(2), (360 * k).toFixed(2))
      + `<g stroke="#1d1d1f" stroke-linecap="round">${Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, r1 = R * (i % 3 ? .78 : .7), r2 = R * .9; return `<line x1="${(cx + r1 * Math.sin(a)).toFixed(2)}" y1="${(cy - r1 * Math.cos(a)).toFixed(2)}" x2="${(cx + r2 * Math.sin(a)).toFixed(2)}" y2="${(cy - r2 * Math.cos(a)).toFixed(2)}" stroke-width="${i % 3 ? .45 : .65}"/>`; }).join('')}
      <line x1="${cx}" y1="${cy}" x2="${(cx + R * .5 * Math.sin(hh * Math.PI / 180)).toFixed(2)}" y2="${(cy - R * .5 * Math.cos(hh * Math.PI / 180)).toFixed(2)}" stroke-width=".9"/><line x1="${cx}" y1="${cy}" x2="${(cx + R * .74 * Math.sin(mm * Math.PI / 180)).toFixed(2)}" y2="${(cy - R * .74 * Math.cos(mm * Math.PI / 180)).toFixed(2)}" stroke-width=".6"/></g><circle cx="${cx}" cy="${cy}" r=".7" fill="#1d1d1f"/>`; s = s0 + fg('clock', s); }
  if (own('pic')) s += fg('pic', `<rect x="231" y="27.5" width="28" height="37.3" fill="rgba(0,0,0,.16)"/>` + im('pic', 229.6, 26, 28, 37.3));
  if (bday) s += rmBunting();
  s += rmSeasonSvg(sea, 'win', dark, q);
  // 天気の小物：くもり・雨・雷はてるてる坊主、晴れの朝昼は窓辺にサングラス
  if (wx === 'cloud' || wx === 'fog' || wx === 'rain' || wx === 'thunder') s += rmTeru(121, 42.5, wx === 'rain' || wx === 'thunder');
  if ((wx === 'sun' || wx === 'partly') && (ph === 'am' || ph === 'day')) s += rmShades(141.5, 125.2);
  s += rmSeasonSvg(sea, 'sill', dark, q);
  // おでかけ中は扉にメモ
  if (away) s += `<g transform="rotate(-4 302 92)"><rect x="288.6" y="81.4" width="28" height="21" rx="1" fill="rgba(0,0,0,.18)"/><rect x="288" y="80.6" width="28" height="21" rx="1" fill="#fff8dc"/><circle cx="302" cy="82.4" r="1.2" fill="#e8603a"/><text x="302" y="90.4" text-anchor="middle" style="font:700 5.2px system-ui,sans-serif" fill="#5a3a24">おでかけ中</text><text x="302" y="97.6" text-anchor="middle" style="font:500 3.9px system-ui,sans-serif" fill="#7a5a3a">${away.place}へ</text></g>`;
  const tp = []; trips.slice().reverse().forEach(b => { if (!tp.some(t => t.item === b.item)) tp.unshift(b); });
  tp.slice(-2).forEach((b, i) => { const [x, y, r] = [[260.5, 22, -6], [268, 43, 5]][i], w = 17.6, h = 22; s += `<g transform="rotate(${r} ${x + w / 2} ${y + h / 2})"><rect x="${x + .9}" y="${y + 1}" width="${w}" height="${h}" rx=".6" fill="rgba(0,0,0,.24)"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx=".6" fill="#fbf8f2"/>${im('trip_' + b.item, x + 1.2, y + 1.2, w - 2.4, h - 3.4)}</g>`; });
  // 床のもの（奥から順に）
  const Z = [];
  if (own('rug')) s += fg('rug', fx('rug', im('rug', 174, 182.5, 124, 35, ' opacity=".97"')));
  if (L && L.steps) s += rmSteps(L.steps);
  const zf = (id, z, svg) => Z.push([z + OF(id)[1], fg(id, svg)]);
  if (sea.some(x => x.place === 'corner')) Z.push([149, rmSeasonSvg(sea, 'corner', dark, q)]);
  if (own('bed')) zf('bed', 150, fx('bed', im('bed', -1.75, 131.05, 194.3, 107.5)));
  if (own('shelf')) zf('shelf', 178, `<ellipse cx="247" cy="178.5" rx="38" ry="3" fill="rgba(0,0,0,.25)"/>` + fx('shelf', im('shelf', 212, 73, 69.5, 105)));
  if (own('plant')) zf('plant', 180, `<ellipse cx="199" cy="178.6" rx="15" ry="2.4" fill="rgba(0,0,0,.22)"/>` + im('plant', 175.5, 118.5, 47, 60.3));
  if (tbl) zf('table', 208, `<ellipse cx="236" cy="206" rx="44" ry="5" fill="rgba(0,0,0,.2)"/>` + fx('table', im('table', 188, 149, 96, 59.4)));
  // 机は右の壁ぎわ（扉の前）。ランプは机の右へずらして机を照らす
  if (dsk) zf('desk', 204, `<path d="M271 194.6L333 208.4L346.5 198.6L286 186.4z" fill="rgba(0,0,0,.13)"/>` + fx('desk', im('desk', 268, 155, 82, 52.92)));
  if (lamp) zf('lamp', 212, `<ellipse cx="${318 + lx}" cy="213" rx="11" ry="2.6" fill="rgba(0,0,0,.28)"/><g transform="translate(${607.2 + lx} 0) scale(-1 1)">${fx('lamp', im('lamp', 270.6, 104.1, 66.3, 115))}</g>`);
  // 雨の日は傘：机があれば机の前の縁に掛け、なければ右手前に立てかける
  if (wx === 'rain' || wx === 'thunder') Z.push(dsk ? [206 + ddy, rmUmb(321.5 + ddx, 165.4 + ddy, 0, 1.05, 0)] : [226, rmUmb(339, 189, -11, 1.1, 1)]);
  if (L && L.books) Z.push([226.5, rmBooks(L.books, 300, 226)]);
  if (L && L.wk && !away) Z.push([224, rmWkSvg(L.wk, 262, 223)]);
  if (L && L.meals.length && !treat && !away) Z.push(tbl ? [209 + tdy, rmBowl(240 + tdx, 178 + tdy, o.mealFresh)] : [207, rmBowl(234, 206, o.mealFresh)]);
  // 住人（床に立つ位置）。おでかけ中はいない。ごちそう・日記・サンタのときは2匹いっしょの絵
  const dk = [.72, .42, .44, .46][ds.i] * (ds.i ? .86 : 1);
  const A = !ds.i ? ['egg', tbl ? 168 : 206, tbl ? 214 : 204] : pp === 'sleep' ? ['sleep', bd ? 72 : 86, bd ? 184 : 206] : pp === 'am' ? ['stretch', tbl ? 170 : 236, tbl ? 218 : 214] : pp === 'eve' ? ['sit', 168, 184]
    : ['sit', tbl ? 172 : 214, tbl ? 214 : 200, { book: pp === 'night' && own('shelf'), glow: pp === 'night' }];
  const B = pp === 'sleep' ? ['sleep', bd ? 120 : 138, bd ? 188 : 218] : pp === 'am' ? ['sit', bd ? 132 : 140, bd ? 186 : 214] : pp === 'eve' ? ['sit', 196, 190] : pp === 'day' ? ['sleep', bd ? 114 : 122, bd ? 188 : 218] : ['lie', bd ? 132 : 140, bd ? 188 : 208];
  const pk = (w, x, y, ik, svg, slp) => `<g class="rmpk" data-act="rmPoke" data-w="${w}" data-x="${x.toFixed(0)}" data-y="${(y - 150 * ik * .92).toFixed(0)}"${slp ? ' data-sl="1"' : ''}>${svg}</g>`;
  const duo = mode && two && ds.i && !away && !sl ? (mode === 'eat' && treat && treat.item !== 'pudding' ? '' : mode) : '';
  if (treat) { const [tx, ty] = tbl ? [214 + tdx, 176 + tdy] : [250, 204], [w, h] = ({ pudding: [14.5, 18], ramen: [22.8, 24.2], cake: [25.2, 21.7] })[treat.item] || [14, 14];
    if (duo !== 'eat') Z.push([tbl ? 209 + tdy : 199, `<ellipse cx="${tx}" cy="${ty + 2.4}" rx="${w * .46}" ry="${w * .1}" fill="rgba(0,0,0,.22)"/>${im(treat.item, tx - w / 2, ty + 3 - h, w, h)}${treat.item === 'ramen' ? `<path d="M${tx - 4} ${ty - h + 2}c-2 -3 2 -5 0 -8M${tx + 3} ${ty - h + 1}c-2 -3 2 -5 0 -8" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".5"><animate attributeName="opacity" values=".15;.55;.15" dur="3s" repeatCount="indefinite"/></path>` : ''}`]); }
  if (away) { /* 留守 */ }
  else if (duo) {
    const [iw, ih] = { read: [640, 459], eat: [640, 493], santa: [640, 518] }[duo], W = [0, 104, 116, 128][ds.i], H = W * ih / iw, x = tbl ? 196 : 206, y = tbl ? 224 : 214;
    Z.push([y, pk('dt', x, y, H / 150 / .92, `<g class="rmme"><ellipse cx="${x}" cy="${y - 1}" rx="${W * .42}" ry="${W * .06}" fill="#000" opacity=".16"/><image href="${RMS_DUO}${duo}.webp?v=${APP_VER}" x="${(x - W / 2).toFixed(1)}" y="${(y - H).toFixed(1)}" width="${W}" height="${H.toFixed(1)}" preserveAspectRatio="none"/></g>`)]);
  } else {
    const rd = mode === 'read' && ds.i && !sl, A2 = rd ? ['sit', tbl ? 172 : 214, tbl ? 214 : 200] : A;
    const cub = rmRes('d', ds, A2[0], A2[1], A2[2], dk, A2[0] === 'sleep' ? 'rmzz' : A2[0] === 'egg' ? '' : 'rmme', A2[3] || {});
    if (ts) { const ik = rmIK('t', ts); Z.push([B[2] + .4, pk('t', B[1], B[2], ik, rmRes('t', ts, B[0], B[1], B[2], [.4, .43, .46][ts.i] * .86, B[0] === 'sleep' ? 'rmzz' : 'rmme'), B[0] === 'sleep') + (B[0] === 'sleep' ? rmZzz(B[1] + 12 * ik, B[2] - 86 * ik, 1) : '')]); }
    const cy0 = +(/translate\([\d.]+ ([\d.]+)\)/.exec(cub) || [0, 0])[1], ikd = rmIK('d', ds), cw = pk(ds.i ? 'd' : 'e', A2[1], A2[2], ikd, cub, A2[0] === 'sleep') + (rd ? rmBook(A2[1] + 2, A2[2] + 3) : '');
    Z.push([pp === 'sleep' && ds.i ? 300 : cy0 + .5, pp === 'sleep' && ds.i ? cw + rmZzz(A2[1] + 22 * ikd, A2[2] - 96 * ikd, 1.1) : cw]);
  }
  Z.sort((a, b) => a[0] - b[0]).forEach(z => { s += z[1]; });
  if (dark) s += ph === 'sleep' ? `<rect width="360" height="230" fill="rgba(6,10,28,${lamp ? .26 : .36})"/>` : `<rect width="360" height="230" fill="rgba(34,16,4,${lamp ? .08 : .14})"/>`;
  if (dark) s += lamp ? `<ellipse cx="${284 + lx + ldx}" cy="${142 + ldy}" rx="90" ry="70" fill="url(#rgGlow${q})" style="mix-blend-mode:screen"/><ellipse cx="${282 + lx + ldx}" cy="${204 + ldy}" rx="70" ry="18" fill="url(#rgGlow${q})" opacity=".7" style="mix-blend-mode:screen"/>`
    : `<ellipse cx="180" cy="22" rx="${ph === 'sleep' ? 36 : 120}" ry="${ph === 'sleep' ? 26 : 90}" fill="url(#rgGlow${q})" opacity="${ph === 'sleep' ? .35 : .85}" style="mix-blend-mode:screen"/>`;
  return s + `<rect width="360" height="230" fill="url(#rgVig${q})"/></svg>`;
}
/* ===== 照明（時間帯で変わる）と窓の景色（季節で変わる。仮の絵。img/room/bg/outside_spring などの画像があればそれを使う） ===== */
const RM_LTN = { am: '朝の光で明るい部屋', day: '昼の明るさ', eve: '夕日の色', night: '暖かい色の明かり', sleep: '明かりを消した部屋' };
function rmLightSvg(ph, gray, q) {
  const k = gray ? .45 : 1;
  if (ph === 'am') return `<defs><linearGradient id="rgL${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6d6" stop-opacity="${(.55 * k).toFixed(2)}"/><stop offset="1" stop-color="#fff6d6" stop-opacity="0"/></linearGradient></defs>
    <rect width="360" height="230" fill="#fffaf0" opacity="${(.1 * k).toFixed(2)}" style="mix-blend-mode:screen" clip-path="url(#rgR${q})"/><path d="M103 116h80l92 98H146z" fill="url(#rgL${q})" style="mix-blend-mode:screen" clip-path="url(#rgR${q})"/>`;
  if (ph === 'eve') return `<defs><linearGradient id="rgL${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffab5e" stop-opacity="${(.45 * k).toFixed(2)}"/><stop offset="1" stop-color="#ffab5e" stop-opacity="0"/></linearGradient></defs>
    <path d="M103 116h80l120 90H170z" fill="url(#rgL${q})" style="mix-blend-mode:screen" clip-path="url(#rgR${q})"/>`;
  if (ph === 'night') return `<rect width="360" height="230" fill="#ffb066" opacity=".16" style="mix-blend-mode:soft-light" clip-path="url(#rgR${q})"/>`;
  return '';
}
function rmWinSea(d = today()) { const m = +d.slice(5, 7); return m >= 3 && m <= 5 ? 'spring' : m >= 6 && m <= 8 ? 'summer' : m >= 9 && m <= 11 ? 'autumn' : 'winter'; }
const RM_WSN = { spring: '春', summer: '夏', autumn: '秋', winter: '冬' };
function rmWinSvg(sea, ph, dark, gray, wx) {
  const calm = rmCalm(), op = dark ? .35 : 1, fall = (n, f) => Array.from({ length: n }, (_, i) => { const x = 104 + (i * 37 % 78), y0 = 40 + (i * 13 % 30), dur = 6 + (i % 4) * 1.3;
    return `<g opacity="${op}"><g${calm ? ` transform="translate(${x} ${y0 + 30})"` : ''}>${f(i)}${calm ? '' : `<animateTransform attributeName="transform" type="translate" values="${x} ${y0};${x + 10} ${y0 + 40};${x + 4} ${y0 + 78}" dur="${dur}s" begin="${-(i * 1.7).toFixed(1)}s" repeatCount="indefinite"/>`}</g></g>`; }).join('');
  if (sea === 'spring') return `<g opacity="${op}">${[[104, 46, 1], [181, 50, -1]].map(([x, y, sx]) => `<g transform="translate(${x} ${y}) scale(${sx} 1)"><path d="M-4 -6Q8 2 16 14" stroke="#6b4a3a" stroke-width="1.1" fill="none"/>${[[4, 0], [9, 4], [13, 9], [6, 6], [16, 14], [2, -3], [11, 12]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${2.2 + (i % 3) * .5}" fill="${i % 2 ? '#ffd6e4' : '#f8b4cb'}"/>`).join('')}</g>`).join('')}
    ${[[136, 96], [142, 94], [150, 95], [157, 97], [131, 99]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2.6 + (i % 2)}" fill="#f9c3d5" opacity=".85"/>`).join('')}</g>${fall(6, () => '<ellipse rx="1.1" ry=".7" fill="#ffd0e0" transform="rotate(30)"/>')}`;
  if (sea === 'summer') return `<rect x="101" y="88" width="82" height="28" fill="#3fae3f" opacity="${(.32 * op).toFixed(2)}" style="mix-blend-mode:soft-light"/>${!dark && !gray && ph !== 'eve' ? '<g opacity=".92"><circle cx="160" cy="74" r="9" fill="#fff"/><circle cx="170" cy="78" r="7" fill="#fff"/><circle cx="151" cy="79" r="6.5" fill="#fff"/><circle cx="163" cy="66" r="6" fill="#fff"/><rect x="146" y="78" width="30" height="8" fill="#fff"/></g>' : ''}
    <g opacity="${op}">${[[103, 45, 1], [182, 47, -1]].map(([x, y, sx]) => `<g transform="translate(${x} ${y}) scale(${sx} 1)">${[[3, 0], [8, 3], [2, 6], [12, 6], [6, 9]].map(([a, b], i) => `<ellipse cx="${a}" cy="${b}" rx="4" ry="2.2" fill="${i % 2 ? '#4c9a4a' : '#3b8240'}" transform="rotate(${20 + i * 14} ${a} ${b})"/>`).join('')}</g>`).join('')}</g>`;
  if (sea === 'autumn') return `<rect x="101" y="88" width="82" height="28" fill="#e07a1e" opacity="${(.45 * op).toFixed(2)}" style="mix-blend-mode:soft-light"/>
    <g opacity="${op}">${[[136, 96], [143, 93], [151, 95], [158, 97]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="3.2" fill="${['#e8742a', '#d8452e', '#f0a33a', '#c9502a'][i]}" opacity=".55"/>`).join('')}</g>${fall(6, i => `<path d="M0 -1.6L.6 -.4L1.7 -.6L1 .4L1.4 1.4L0 .8L-1.4 1.4L-1 .4L-1.7 -.6L-.6 -.4Z" fill="${['#e8742a', '#d8452e', '#f0a33a'][i % 3]}"/>`)}`;
  return `<g opacity="${op}"><path d="M101 99.2Q112 96.4 126 103.4" stroke="#fbfdff" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M146 104.6Q156 99.6 166 104.8" stroke="#fbfdff" stroke-width="1.4" fill="none" stroke-linecap="round"/>
    <path d="M104 44q6 8 4 18M104 50l5 -2M106 56l-3 -1" stroke="#7a6658" stroke-width=".7" fill="none"/></g><rect x="101" y="42" width="82" height="74" fill="#dfe9f7" opacity="${dark ? .05 : .14}" style="mix-blend-mode:screen"/>
    <path d="M101 42h14q-10 2 -14 12zM183 116h-12q9 -2 12 -10z" fill="#fff" opacity="${dark ? .12 : .35}"/>`;
}
/* ===== おへや（追加）：季節の飾り・おでかけ中・誕生日・睡眠と連動・鳴き声・家具の配置・壁と床の色 ===== */
const RMS_IT = 'img/room/season/', RMS_DUO = 'img/room/duo/';
// 十五夜（中秋の名月）の日付
const RM_MOON = { 2025: '10-06', 2026: '09-25', 2027: '09-15', 2028: '10-03', 2029: '09-22', 2030: '09-12', 2031: '10-01', 2032: '09-19', 2033: '09-08', 2034: '09-27', 2035: '09-16' };
const rmIn = (md, a, b) => md >= a && md <= b;
// その日に出す季節の飾り。place: corner＝左奥の床（背の高いもの） / sill＝窓辺 / win＝窓の上 / sky＝窓の外
function rmSeason(d = today()) {
  const y = +d.slice(0, 4), md = d.slice(5), L = [], add = (id, name, place) => L.push({ id, name, place });
  if (rmIn(md, '01-01', '01-07')) add('kadomatsu', '門松', 'corner');
  if (rmIn(md, '01-28', '02-03')) add('setsubun', '節分', 'sill');
  if (rmIn(md, '02-07', '02-14')) add('valentine', 'バレンタイン', 'sill');
  if (rmIn(md, '02-18', '03-03')) add('hina', 'ひな祭り', 'sill');
  if (rmIn(md, '03-07', '03-14')) add('whiteday', 'ホワイトデー', 'sill');
  if (rmIn(md, '03-20', '04-15')) add('sakura', '桜', 'win');
  if (rmIn(md, '04-20', '05-05')) add('koinobori', 'こいのぼり', 'sky');
  const s2 = 1 + (7 - new Date(y, 4, 1).getDay()) % 7 + 7, p2 = n => String(n).padStart(2, '0');
  if (rmIn(md, `05-${p2(s2 - 6)}`, `05-${p2(s2)}`)) add('mothersday', '母の日', 'sill');
  if (rmIn(md, '07-01', '07-07')) add('tanabata', '七夕', 'corner');
  if (rmIn(md, '07-20', '08-31')) add('summer', '夏休み', 'sill');
  const mn = RM_MOON[y]; if (mn && rmIn(md, addD(`${y}-${mn}`, -4).slice(5), addD(`${y}-${mn}`, 1).slice(5))) add('tsukimi', 'お月見', 'sill');
  if (rmIn(md, '10-15', '10-31')) add('halloween', 'ハロウィン', 'sill');
  if (rmIn(md, '12-01', '12-25')) add('xmas', 'クリスマス', 'corner');
  return L;
}
const RMS_SZ = { xmas: [420, 759], kadomatsu: [420, 624], sakura: [420, 444], koinobori: [420, 308], summer: [420, 336], halloween: [420, 397], valentine: [420, 440], hina: [420, 334], tanabata: [420, 510], tsukimi: [420, 490], setsubun: [420, 399], whiteday: [420, 366], mothersday: [420, 497] };
// 飾りを描く（夜はツリーの明かり・かぼちゃの灯り）
function rmSeasonSvg(L, place, dark, q) {
  const calm = rmCalm(); let s = '', si = 0;
  L.filter(x => x.place === place).forEach(x => {
    const [iw, ih] = RMS_SZ[x.id] || [420, 420], img = (X, Y, W) => { const H = W * ih / iw; return [`<image href="${RMS_IT}${x.id}.webp?v=${APP_VER}" x="${X.toFixed(1)}" y="${(Y - H).toFixed(1)}" width="${W}" height="${H.toFixed(1)}" preserveAspectRatio="none"/>`, H]; };
    if (place === 'corner') {
      const W = x.id === 'xmas' ? 50 : x.id === 'tanabata' ? 52 : 44, X = 30 - W / 2, Y = 178, [im, H] = img(X, Y, W);
      s += `<ellipse cx="30" cy="${Y - .5}" rx="${W * .4}" ry="2.4" fill="rgba(0,0,0,.22)"/>${im}`;
      if (x.id === 'xmas' && dark) s += Array.from({ length: 16 }, (_, i) => { const v = .14 + (i * .37 % 1) * .7, hw = W * (.08 + v * .38), cx = 30 + hw * (((i * .61) % 1) * 2 - 1), cy = Y - H + H * (.12 + v * .72), col = ['#ffe27a', '#ff8a7a', '#9fd8ff', '#ffffff'][i % 4];
        const an = calm ? '' : `<animate attributeName="opacity" values="1;.25;1" dur="${(1.6 + (i % 5) * .3).toFixed(1)}s" begin="${-(i * .37).toFixed(2)}s" repeatCount="indefinite"/>`;
        return `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3" fill="${col}" opacity=".25"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.1" fill="${col}">${an}</circle>`; }).join('');
    } else if (place === 'sill') {
      const W = x.id === 'hina' || x.id === 'summer' ? 32 : 26, cx = si ? 116 : 168, [im] = img(cx - W / 2, 128.6, W); si++;
      s += `<ellipse cx="${cx}" cy="128" rx="${W * .42}" ry="1.4" fill="rgba(0,0,0,.2)"/>${im}`;
      if (x.id === 'halloween' && dark) s += `<ellipse cx="${cx}" cy="120" rx="16" ry="12" fill="url(#rgPk${q})" style="mix-blend-mode:screen"/>`;
    } else if (place === 'win') { s += img(97, 92, 50)[0]; }
    else if (place === 'sky') { const [im] = img(112, 92, 62); s += calm ? im : `<g>${im}<animateTransform attributeName="transform" type="rotate" values="-3 112 50;3 112 50;-3 112 50" dur="5s" repeatCount="indefinite"/></g>`; }
  });
  return s;
}
// おでかけ中（海は3時間、温泉は翌朝8時まで）
const rmNext8 = at => { const d = new Date(at); d.setHours(8, 0, 0, 0); if (d.getTime() <= at) d.setDate(d.getDate() + 1); return d.getTime(); };
function rmAway(now = Date.now()) {
  let r = null;
  rmB().filter(b => b.cat === 'おでかけ' && b.at).forEach(b => { const until = b.item === 'onsen' ? Math.max(b.at + 6 * 3600e3, rmNext8(b.at)) : b.at + 3 * 3600e3; if (now >= b.at && now < until && (!r || until > r.until)) r = { item: b.item, place: b.item === 'onsen' ? '温泉' : '海', until }; });
  return r;
}
const rmBack = u => { const d = new Date(u), hm = `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; return ymd(d) === today() ? `${hm}ごろ` : `明日の${hm}ごろ`; };
// 誕生日：リュウは貯めたポイントの合計が100ptに届いた日（生まれた日）、タイガは迎えた日
function rmBdays() {
  let sum = 0, d = null;
  rmX().slice().sort((a, b) => (a.at || 0) - (b.at || 0)).some(r => { sum += +r.p || 0; if (sum >= 100) { d = r.d || (r.at ? ymd(new Date(r.at)) : null); return true; } return false; });
  const tg = get('health', 'rm:b:tiger');
  return { d, t: tg ? (tg.d || (tg.at ? ymd(new Date(tg.at)) : null)) : null };
}
const rmIsBd = (d, t = today()) => { if (!d || d >= t) return false; const a = d.slice(5), b = t.slice(5), y = +t.slice(0, 4); return a === b || (a === '02-29' && b === '02-28' && !(y % 4 === 0 && (y % 100 || y % 400 === 0))); };
const rmAge = (d, t = today()) => +t.slice(0, 4) - +d.slice(0, 4) - (t.slice(5) < d.slice(5) && !(d.slice(5) === '02-29' && t.slice(5) === '02-28') ? 1 : 0);
const rmDays = (d, t = today()) => Math.round((pd(t) - pd(d)) / 864e5) + 1;
// 睡眠と連動：就寝ボタンを押している間、またはこの1週間の平均の就寝〜起床の時間帯は寝る（記録がなければ時間帯で）
function rmAsleep(ph) {
  if (sleepPend()) return true;
  const t = today(), W = sleepWeek(addD(t, -1)), n = new Date(), m = n.getHours() * 60 + n.getMinutes();
  if (W.bed == null || W.wake == null) return ph === 'sleep';
  const inW = W.bed < W.wake ? m >= W.bed && m < W.wake : m >= W.bed || m < W.wake;
  const wk = hm2m((get('health', t) || {}).wake);
  return inW && !(wk != null && m >= wk && m < W.wake + 240);
}
// 鳴き声（端末で合成。消音モードでは鳴らないよう ambient に）
let rmAC = null;
function rmCry(w) {
  if (rmCfg().sound === false) return;
  try {
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    rmAC = rmAC || new AC(); if (rmAC.state === 'suspended') rmAC.resume();
    const ac = rmAC, t0 = ac.currentTime + .02, out = ac.createGain(); out.gain.value = .2; out.connect(ac.destination);
    const tone = (type, f0, f1, s, d, v = 1, dst = out) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0 + s); o.frequency.exponentialRampToValueAtTime(f1, t0 + s + d); g.gain.setValueAtTime(.0001, t0 + s); g.gain.exponentialRampToValueAtTime(v, t0 + s + .02); g.gain.exponentialRampToValueAtTime(.0001, t0 + s + d); o.connect(g); g.connect(dst); o.start(t0 + s); o.stop(t0 + s + d + .03); };
    if (w === 'd' || w === 'dt') { tone('sine', 880, 1500, 0, .15); tone('sine', 1050, 1750, .16, .2, .8); }
    if (w === 't' || w === 'dt') { const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900; f.connect(out); const s = w === 'dt' ? .38 : 0; tone('sawtooth', 300, 170, s, .32, .7, f); tone('square', 150, 95, s + .02, .28, .25, f); }
    if (w === 'e') { tone('triangle', 520, 470, 0, .06, .8); tone('triangle', 640, 560, .15, .06, .8); }
  } catch (e) { }
}
/* ===== おへやのBGM（端末で合成した自作の音。曲もその場で作るので、著作権のある音源は使わない）。おへやを開いている間だけ鳴る ===== */
const RM_BGM = [['off', 'なし'], ['box', 'オルゴール'], ['rain', '雨の音'], ['night', '夜のピアノ']];
let BG = null, bgArm = false;
const bgNote = n => 440 * Math.pow(2, (n - 69) / 12);
// クリスマス時期（12/1〜12/25）は「オルゴール」がクリスマスソングになる。曲はどれも作曲が古く著作権の切れたもの（旋律だけを使い、音はアプリで作る）
const rmXmas = (d = today()) => { const md = d.slice(5); return md >= '12-01' && md <= '12-25'; };
// 12/1〜12/25 は部屋そのものをクリスマスの動画にする（「絵の部屋にする」で戻せる。家具を動かすときは絵の部屋）
const rmHatched = () => { try { return !!rmDStage().i; } catch (e) { return true; } };   // たまごのあいだは実写のクリスマス動画（生まれたリュウ）を出さない 20261222c
const rmXv = () => rmXmas() && !S.rmLay && rmCfg().xv !== false && rmHatched();
const rmXvHtml = () => rmCalm()
  ? `<img class="rmxvid" src="${rmVidPoster('xmas')}" alt="クリスマスの部屋のリュウ">`
  : `<video class="rmxvid" src="${rmVidSrc('xmas')}" poster="${rmVidPoster('xmas')}" muted loop autoplay playsinline preload="auto" aria-label="クリスマスの部屋のリュウ（動画）"></video>`;
const rmBgmKind = k => k === 'box' && rmXmas() ? 'xmas' : k;
const RM_XSONG = [
  ['ジングルベル', 4, .3, 'E4 1,E4 1,E4 2,E4 1,E4 1,E4 2,E4 1,G4 1,C4 1.5,D4 .5,E4 4,F4 1,F4 1,F4 1.5,F4 .5,F4 1,E4 1,E4 1,E4 .5,E4 .5,E4 1,D4 1,D4 1,E4 1,D4 2,G4 2,E4 1,E4 1,E4 2,E4 1,E4 1,E4 2,E4 1,G4 1,C4 1.5,D4 .5,E4 4,F4 1,F4 1,F4 1.5,F4 .5,F4 1,E4 1,E4 1,E4 .5,E4 .5,G4 1,G4 1,F4 1,D4 1,C4 4'],
  ['きよしこの夜', 3, .46, 'G4 1.5,A4 .5,G4 1,E4 3,G4 1.5,A4 .5,G4 1,E4 3,D5 2,D5 1,B4 3,C5 2,C5 1,G4 3,A4 2,A4 1,C5 1.5,B4 .5,A4 1,G4 1.5,A4 .5,G4 1,E4 3,A4 2,A4 1,C5 1.5,B4 .5,A4 1,G4 1.5,A4 .5,G4 1,E4 3,D5 2,D5 1,F5 1.5,D5 .5,B4 1,C5 3,E5 3,C5 1.5,G4 .5,E4 1,G4 1.5,F4 .5,D4 1,C4 6'],
  ['ひいらぎかざろう', 4, .32, 'G4 1.5,F4 .5,E4 1,D4 1,C4 1,D4 1,E4 1,C4 1,D4 .5,E4 .5,F4 .5,D4 .5,E4 1.5,D4 .5,C4 1,B3 1,C4 2,G4 1.5,F4 .5,E4 1,D4 1,C4 1,D4 1,E4 1,C4 1,D4 .5,E4 .5,F4 .5,D4 .5,E4 1.5,D4 .5,C4 1,B3 1,C4 2,D4 1.5,E4 .5,F4 1,D4 1,E4 1.5,F4 .5,G4 1,D4 1,E4 .5,F#4 .5,G4 1,A4 .5,B4 .5,C5 1,B4 1,A4 1,G4 2,G4 1.5,F4 .5,E4 1,D4 1,C4 1,D4 1,E4 1,C4 1,A4 .5,A4 .5,A4 .5,A4 .5,G4 1.5,F4 .5,E4 1,D4 1,C4 2'],
  ['もろびとこぞりて', 2, .4, 'C5 1,B4 .75,A4 .25,G4 1.5,F4 .5,E4 1,D4 1,C4 1.5,G4 .5,A4 1.5,A4 .5,B4 1.5,B4 .5,C5 3,C5 .5,C5 .5,B4 .5,A4 .5,G4 .5,G4 .75,F4 .25,E4 .5,C5 .5,C5 .5,B4 .5,A4 .5,G4 .5,G4 .75,F4 .25,E4 .5,E4 .5,E4 .5,E4 .5,E4 .5,E4 .25,F4 .25,G4 1.5,F4 .25,E4 .25,D4 .5,D4 .5,D4 .5,D4 .25,E4 .25,F4 1.5,E4 .25,D4 .25,C4 .5,C5 1,A4 .5,G4 .75,F4 .25,E4 .5,F4 .5,E4 1,D4 1,C4 2.5'],
  ['We Wish You a Merry Christmas', 3, .34, 'R 2,G4 1,C5 1,C5 .5,D5 .5,C5 .5,B4 .5,A4 1,A4 1,A4 1,D5 1,D5 .5,E5 .5,D5 .5,C5 .5,B4 1,G4 1,G4 1,E5 1,E5 .5,F5 .5,E5 .5,D5 .5,C5 1,A4 1,G4 .5,G4 .5,A4 1,D5 1,B4 1,C5 3']
].map(([n, bpb, sec, str]) => ({ n, bpb, sec, mel: str.split(',').map(x => { const [p, b] = x.trim().split(' '), m = /^([A-G])(#?)(\d)$/.exec(p); return [m ? 12 * (+m[3] + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] ? 1 : 0) : 0, +b]; }) }));
// 小節の頭の音から伴奏の和音（C・F・G）を決める
const rmXChord = n => { const c = ((n % 12) + 12) % 12; return [0, 4, 7].includes(c) ? 48 : [5, 9].includes(c) ? 53 : 55; };
function rmBgmStop() {
  if (!BG) return; const b = BG; BG = null; clearInterval(b.timer);
  try { b.out.gain.cancelScheduledValues(rmAC.currentTime); b.out.gain.setTargetAtTime(0, rmAC.currentTime, .25); } catch (e) { }
  setTimeout(() => { try { b.src.forEach(n => n.stop()); b.out.disconnect(); } catch (e) { } }, 1500);
}
function rmBgmStart(kind) {
  kind = rmBgmKind(kind || rmCfg().bgm);
  if (!kind || kind === 'off' || route() !== 'room') return rmBgmStop();
  if (BG && BG.kind === kind) { if (rmAC && rmAC.state === 'suspended') rmAC.resume(); return; }
  rmBgmStop();
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    if (navigator.audioSession) navigator.audioSession.type = 'ambient';
    rmAC = rmAC || new AC(); if (rmAC.state === 'suspended') rmAC.resume();
    const ac = rmAC, out = ac.createGain(); out.gain.setValueAtTime(0, ac.currentTime); out.gain.linearRampToValueAtTime(kind === 'rain' ? .3 : .12, ac.currentTime + 2); out.connect(ac.destination);
    const b = BG = { kind, out, src: [], next: ac.currentTime + .15, step: 0 };
    const bell = (n, t, v = .5, dur = 1.8, type = 'sine') => { [[1, v], [2, v * .22], [3.98, v * .06]].forEach(([m, g0]) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = bgNote(n) * m; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(g0, t + .012); g.gain.exponentialRampToValueAtTime(.0001, t + dur / m); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur / m + .05); }); };
    const keys = (n, t, v, dur, f) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = 'triangle'; o.frequency.value = bgNote(n); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .03); g.gain.exponentialRampToValueAtTime(.0001, t + dur); o.connect(g); g.connect(f); o.start(t); o.stop(t + dur + .05); };
    let step;
    if (kind === 'xmas') {
      // クリスマスソング：5曲を順番に。旋律はオルゴールの音、小節の頭に低い伴奏
      let si = 0, ni = 0, pos = 0;
      step = (i, t) => {
        const sg = RM_XSONG[si % RM_XSONG.length];
        if (ni >= sg.mel.length) { si++; ni = 0; pos = 0; return sg.sec * 3; }
        const [n, bt] = sg.mel[ni++];
        if (Math.abs(pos % sg.bpb) < .01) { const fn = n || (sg.mel[ni] || [60])[0], r = rmXChord(fn); keys(r - 12, t, .12, sg.sec * sg.bpb * .95, out); bell(r + 12, t, .07, 1.2); bell(r + (r === 48 ? 16 : r === 53 ? 21 : 23), t + .04, .06, 1.2); }
        if (n) bell(n + 12, t, .3, Math.max(1, bt * sg.sec * 2.2));
        pos += bt; return bt * sg.sec;
      };
    } else if (kind === 'box') {
      // オルゴール：C - Am - F - G の分散和音に、自作の短いメロディを重ねる（1拍 0.3秒）
      const CH = [[72, 76, 79, 84], [69, 72, 76, 81], [65, 69, 72, 77], [67, 71, 74, 79]], ARP = [0, 2, 1, 2, 3, 2, 1, 2], MEL = [[84, 0], [83, 4], [81, 0], [79, 4], [77, 0], [76, 4], [74, 0], [79, 4]];
      step = (i, t) => { const bar = Math.floor(i / 8) % 8, c = CH[Math.floor(bar / 2)], k = i % 8; bell(c[ARP[k]] - 12 + (k === 0 ? 0 : 12), t, k === 0 ? .32 : .2, 1.6);
        if (k === 0 || k === 4) { const m = MEL[bar]; if (m && m[1] === k) bell(m[0], t, .28, 2.2); else if (k === 0 && bar % 2) bell(c[3] + 12, t + .15, .14, 1.4); } return .3; };
    } else if (kind === 'night') {
      // 夜のピアノ：Fmaj7 - Em7 - Dm7 - Cmaj7 をゆっくり（1拍 0.62秒）
      const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1600; f.connect(out);
      const CH = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]], TOP = [72, 71, 69, 67, 69, 67, 64, 67];
      step = (i, t) => { const bar = Math.floor(i / 4) % 8, c = CH[bar % 4], k = i % 4; if (k === 0) { keys(c[0] - 12, t, .22, 3); c.forEach((n, j) => keys(n, t + j * .07, .1, 2.6, f)); }
        if (k === 2) keys(TOP[bar], t, .12, 2.2, f); if (k === 3 && bar % 2) keys(TOP[(bar + 3) % 8] + 12, t, .05, 1.4, f); return .62; };
    } else {
      // 雨の音：ろ過したノイズ（ざーっ）＋ときどき落ちるしずく
      const len = ac.sampleRate * 2, buf = ac.createBuffer(1, len, ac.sampleRate), dt = buf.getChannelData(0); let last = 0;
      for (let i = 0; i < len; i++) { const w = Math.random() * 2 - 1; last = (last + .02 * w) / 1.02; dt[i] = w * .5 + last * 3; }
      const src = ac.createBufferSource(); src.buffer = buf; src.loop = true;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 300;
      const g = ac.createGain(); g.gain.value = .5; src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out); src.start(); b.src.push(src);
      step = (i, t) => { if (Math.random() < .5) { const o = ac.createOscillator(), gg = ac.createGain(), f0 = 1800 + Math.random() * 2600; o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * .55, t + .05);
        gg.gain.setValueAtTime(.0001, t); gg.gain.exponentialRampToValueAtTime(.05 + Math.random() * .05, t + .004); gg.gain.exponentialRampToValueAtTime(.0001, t + .06); o.connect(gg); gg.connect(out); o.start(t); o.stop(t + .08); } return .12 + Math.random() * .25; };
    }
    const run = () => { if (BG !== b) return; while (b.next < ac.currentTime + .5) { b.next += step(b.step++, b.next); } };
    run(); b.timer = setInterval(run, 120);
  } catch (e) { BG = null; }
}
// iPhone は音を出すのに画面のタップが必要なので、おへやで最初に触ったときに鳴らしはじめる
function rmBgmArm() { if (bgArm || typeof document === 'undefined') return; bgArm = true; document.addEventListener('pointerdown', () => { bgArm = false; if (route() === 'room' && !BG && rmCfg().bgm && rmCfg().bgm !== 'off') rmBgmStart(); }, { once: true, capture: true }); }
/* ===== 成長アルバム：段階が上がった日（ポイントの合計が届いた日）と、その段階の姿 ===== */
function rmReach(st, since) {
  const dOf = r => r.d || ymd(new Date(r.at || 0)), xs = rmX().filter(r => !since || (r.at || 0) >= since).sort((a, b) => (a.at || 0) - (b.at || 0)), out = st.map(() => null);
  let sum = 0; xs.forEach(r => { sum += +r.p || 0; st.forEach((S0, k) => { if (k && !out[k] && sum >= S0.p) out[k] = dOf(r); }); });
  return out;
}
function rmAlbum() {
  const c = rmCfg(), ds = rmDStage(), tg = get('health', 'rm:b:tiger'), ts = rmTStage();
  const first = rmX().slice().sort((a, b) => (a.at || 0) - (b.at || 0))[0];
  const dD = rmReach(RM_DST); dD[0] = first ? (first.d || ymd(new Date(first.at))) : null;
  const tD = tg ? rmReach(RM_TST, tg.at || 1) : []; if (tg) { tD[0] = tg.d || ymd(new Date(tg.at || Date.now())); tD.forEach((d, k) => { if (d && d < tD[0]) tD[k] = tD[0]; }); }
  const cell = (w, i, st, cur, dates) => { const got = i <= cur.i, S0 = st[i], d = dates[i], pic = rmRes(w, { i, pr: 0 }, w === 'd' && !i ? 'egg' : 'sit', 0, 2, 1, '', { card: 1, noWear: true });
    return `<button type="button" class="rma${got ? '' : ' lock'}" ${got ? `data-act="rmAlb" data-w="${w}" data-i="${i}"` : 'disabled'} aria-label="${esc(S0.n)}${got ? '' : '（まだ）'}"><svg viewBox="-80 -152 160 162" aria-hidden="true">${pic}</svg><b>${esc(S0.n)}</b><small class="muted">${got ? (d ? `${+d.slice(5, 7)}/${+d.slice(8)}${d.slice(0, 4) !== today().slice(0, 4) ? ` (${d.slice(0, 4)})` : ''}` : '—') : `あと ${Math.max(0, S0.p - cur.pts)}pt`}</small></button>`; };
  return `<div class="card"><div class="pad"><h3 class="rmh">成長アルバム</h3><p class="muted rmnote">段階が上がった日の姿です。タップすると大きく見られます。</p>
    <div class="rmah">${esc(c.name)}</div><div class="rmag">${RM_DST.map((_, i) => cell('d', i, RM_DST, ds, dD)).join('')}</div>
    ${ts ? `<div class="rmah">${esc(c.name2)}</div><div class="rmag">${RM_TST.map((_, i) => cell('t', i, RM_TST, ts, tD)).join('')}</div>` : ''}</div></div>`;
}
function rmAlbSheet(w, i) {
  const c = rmCfg(), st = w === 'd' ? RM_DST : RM_TST, cur = w === 'd' ? rmDStage() : rmTStage(); if (!cur || i > cur.i) return;
  const tg = get('health', 'rm:b:tiger'), first = rmX().slice().sort((a, b) => (a.at || 0) - (b.at || 0))[0];
  const ds = w === 'd' ? rmReach(RM_DST) : rmReach(RM_TST, (tg || {}).at || 1); ds[0] = w === 'd' ? (first ? first.d || ymd(new Date(first.at)) : null) : tg ? tg.d || ymd(new Date(tg.at)) : null;
  const d = ds[i], nm = w === 'd' ? c.name : c.name2, nx = ds[i + 1];
  openSheet(`<h2>${esc(nm)}「${esc(st[i].n)}」<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="rmalbig"><svg viewBox="-80 -152 160 162" role="img" aria-label="${esc(nm)}（${esc(st[i].n)}）">${rmRes(w, { i, pr: 0 }, w === 'd' && !i ? 'egg' : 'sit', 0, 2, 1, '', { card: 1, noWear: true })}</svg></div>
  <p style="text-align:center;line-height:1.8">${d ? `${d.slice(0, 4)}年${+d.slice(5, 7)}月${+d.slice(8)}日 ${i ? `に「${esc(st[i].n)}」になりました` : w === 'd' ? 'にポイントをためはじめました' : 'に迎えました'}` : ''}${st[i].p ? `<br><span class="muted">ポイントの合計 ${st[i].p}pt で到達</span>` : ''}${d && nx ? `<br><span class="muted">この姿だったのは ${rmDays(d, nx) - 1}日間</span>` : d && i === cur.i ? `<br><span class="muted">いまの姿（${rmDays(d)}日目）</span>` : ''}</p>`);
}
function rmBubble(x, y, txt) {
  const sc = document.querySelector('.rmscene'); if (!sc) return;
  sc.querySelectorAll('.rmbub').forEach(b => b.remove());
  const b = document.createElement('div'); b.className = 'rmbub'; b.textContent = txt;
  b.style.left = Math.max(8, Math.min(92, x / 3.6)) + '%'; b.style.top = Math.max(14, y / 2.3) + '%';
  sc.appendChild(b); setTimeout(() => b.remove(), 1700);
}
// +pt がふわっと飛ぶ（el のところから）
function rmFloat(el, n) {
  if (!el || !n || typeof document === 'undefined') return;
  const r = el.getBoundingClientRect(), f = document.createElement('div');
  f.className = 'rmfly' + (rmCalm() ? ' calm' : ''); f.textContent = `+${n}pt`;
  f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + 4) + 'px';
  document.body.appendChild(f); setTimeout(() => f.remove(), 1500);
}
// 家具の配置（ずらした量だけ覚えて同期する）
const RM_MOV = ['rug', 'bed', 'shelf', 'plant', 'table', 'desk', 'lamp', 'pic', 'clock'];
const rmLay = () => { const r = get('health', 'rm:lay'); return (r && r.o) || {}; };
const rmOff = id => (rmLay()[id] || [0, 0]);
function rmClamp(id, dx, dy) {
  const R = { bed: [-25, 25, -12, 12], rug: [-150, 40, -20, 14], pic: [-150, 90, -18, 50], clock: [-140, 200, -14, 60], shelf: [-200, 70, -30, 30], plant: [-170, 140, -40, 40], table: [-170, 70, -40, 16], desk: [-250, 10, -30, 20], lamp: [-300, 10, -40, 10] }[id] || [-120, 120, -30, 30];
  return [Math.max(R[0], Math.min(R[1], dx)), Math.max(R[2], Math.min(R[3], dy))];
}
// 壁と床の色（ポイントで買う。買ったものはいつでも切り替えられる）
const RM_DECO = {
  w_mint: { k: 'wall', L: [['#8fd3bb', 'color', .82]] }, w_sakura: { k: 'wall', L: [['#f0afc1', 'color', .75]] },
  w_cream: { k: 'wall', L: [['#f2dc9e', 'color', .72], ['#fff6dc', 'soft-light', .3]] }, w_navy: { k: 'wall', L: [['#4a5a93', 'color', .85], ['#4a5a93', 'multiply', .5]] },
  f_walnut: { k: 'floor', L: [['#6e4429', 'multiply', .55]] }, f_white: { k: 'floor', L: [['#e6dfd4', 'color', .85], ['#ffffff', 'soft-light', .45]] }, f_gray: { k: 'floor', L: [['#8e9196', 'color', .9]] },
  c_warm: { k: 'fcol', L: [] }, c_cool: { k: 'fcol', L: [] }, c_mono: { k: 'fcol', L: [] },
};
function rmDecoSvg(q) {
  const c = rmCfg(); let s = '';
  [['wall', c.wall], ['floor', c.floor]].forEach(([k, id]) => { const D = RM_DECO[id]; if (!D || D.k !== k || !rmOwn(id)) return;
    s += D.L.map(([col, m, o]) => `<rect width="360" height="230" fill="${col}" opacity="${o}" mask="url(#rgM${k[0]}${q})" style="mix-blend-mode:${m}"/>`).join(''); });
  return s;
}
const rmDecoDefs = q => ['wall', 'floor'].map(k => `<mask id="rgM${k[0]}${q}" maskUnits="userSpaceOnUse" x="0" y="0" width="360" height="230"><image href="img/room/mask/${k}.png?v=${APP_VER}" width="360" height="230" preserveAspectRatio="none"/></mask>`).join('');
// 誕生日の飾り（壁のガーランド）
const rmBunting = () => `<path d="M150 14Q196 30 246 14" stroke="#8a6a4a" stroke-width=".5" fill="none"/>${Array.from({ length: 9 }, (_, i) => { const t = (i + .5) / 9, x = 150 + 96 * t, y = 14 + 32 * t * (1 - t); return `<path d="M${(x - 4.2).toFixed(1)} ${y.toFixed(1)}h8.4l-4.2 8z" fill="${['#f29b6b', '#ffd76a', '#7cc6a4', '#8fb7ff', '#f6a8c8'][i % 5]}"/>`; }).join('')}`;
// 開いた本（リュウだけのとき、日記を読んでいる絵に添える）
const rmBook = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-12 0L0 2.6L12 0L12 -9L0 -6.6L-12 -9Z" fill="#7a4a2e"/><path d="M-11 -.6L-.4 1.6V-7L-11 -9.2Z" fill="#fbf6ea"/><path d="M11 -.6L.4 1.6V-7L11 -9.2Z" fill="#fff9ee"/><path d="M-9 -6.8l6.4 1.3M-9 -4.8l6.4 1.3M-9 -2.8l5 1M2.6 -5.5l6.4 -1.3M2.6 -3.5l6.4 -1.3M2.6 -1.5l5 -1" stroke="#b9ad98" stroke-width=".45"/><path d="M5 -6.5l3.6 -.7v3.4l-3.6 .7z" fill="#f6a8a0" opacity=".7"/></g>`;
let rmSeq = 0;
function rmScene() {
  const q = 'r' + (++rmSeq); rmQ = q;
  const ph = RM_PH(new Date().getHours()), own = id => rmOwn(id), t = today();
  const wc = (((S.wx || {}).d || {})[wxLoc(t)] || {}).current, wx = S.wx && S.wx.day === t && wc ? WMO(wc.weather_code)[0] : 'sun';
  const treat = rmB().filter(b => b.cat === 'ごちそう' && b.d === t).pop(), trips = rmB().filter(b => b.cat === 'おでかけ');
  const dark = ph === 'night' || ph === 'sleep', lamp = own('lamp'), gray = wx === 'cloud' || wx === 'fog' || wx === 'rain' || wx === 'thunder' || wx === 'snow';
  const P = {
    am: { w: ['#f1e9dc', '#e0d3c0'], sd: '#d3c5b0', ce: '#f5efe6', fl: ['#c08f61', '#8f633f'], sk: ['#9dd2ff', '#ffe0b5'] },
    day: { w: ['#eef0f2', '#d9dee4'], sd: '#c9d0d8', ce: '#f6f7f9', fl: ['#bf8e62', '#8d613c'], sk: gray ? ['#a7b4c2', '#d6dde5'] : ['#5fb0f0', '#c4e6ff'] },
    eve: { w: ['#f2d4b6', '#d6a480'], sd: '#c99472', ce: '#f4ddc6', fl: ['#a9714a', '#744a2e'], sk: ['#3e5a9c', '#ff9858'] },
    night: { w: ['#353d58', '#272d44'], sd: '#21273b', ce: '#2b324b', fl: ['#4d382a', '#2f2118'], sk: ['#0b1330', '#253463'] },
    sleep: { w: ['#2b3149', '#1f2438'], sd: '#1a1f31', ce: '#22283d', fl: ['#3c2c22', '#241912'], sk: ['#070c22', '#18224a'] },
  }[ph];
  const glowCol = lamp ? 'rgba(255,196,120,' : 'rgba(255,230,170,';
  const tbl = own('table'), two = own('tiger'), ds = rmDStage();
  const sl = ds.i ? rmAsleep(ph) : false, away = ds.i ? rmAway() : null, sea = rmSeason(t), BD = rmBdays(), bdD = rmIsBd(BD.d, t), bdT = two && rmIsBd(BD.t, t);
  const fresh = treat && Date.now() - (treat.at || 0) < 90 * 60e3, rd = RMD.day === t && RMD.ok;
  const mode = away || sl || !ds.i ? '' : fresh ? 'eat' : rd ? 'read' : two && sea.some(x => x.id === 'xmas') ? 'santa' : '';
  const L = rmLinks(t), mealFresh = L.meals.some(m => Date.now() - (m.u || 0) < 3 * 3600e3);
  let s; if (RM_BGI) s = rmImgRoom({ q, ph, own, wx, treat, trips, dark, lamp, gray, P, glowCol, sl, away, mode, sea, bday: bdD || bdT || L.av.length > 0, edit: !!S.rmLay, L, mealFresh }); else {
  s = `<svg class="rmsvg" viewBox="0 0 360 230" role="img" aria-label="箱庭（${RM_PHN[ph]}）"><defs>
  <linearGradient id="rgW${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.w[0]}"/><stop offset="1" stop-color="${P.w[1]}"/></linearGradient>
  <linearGradient id="rgF${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.fl[1]}"/><stop offset="1" stop-color="${P.fl[0]}"/></linearGradient>
  <linearGradient id="rgS${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.sk[0]}"/><stop offset="1" stop-color="${P.sk[1]}"/></linearGradient>
  <linearGradient id="rgBeam${q}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ph === 'eve' ? '#ffb06a' : '#fff6dc'}" stop-opacity="${gray ? .12 : .34}"/><stop offset="1" stop-color="${ph === 'eve' ? '#ffb06a' : '#fff6dc'}" stop-opacity="0"/></linearGradient>
  <radialGradient id="rgVig${q}" cx=".5" cy=".45" r=".75"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${dark ? .45 : .22}"/></radialGradient>
  <radialGradient id="rgGlow${q}"><stop offset="0" stop-color="${glowCol}.55)"/><stop offset=".45" stop-color="${glowCol}.2)"/><stop offset="1" stop-color="${glowCol}0)"/></radialGradient>
  </defs>
  <rect width="360" height="230" fill="url(#rgW${q})"/>
  <path d="M0 0h360l-46 16H46z" fill="${P.ce}"/><path d="M0 0l46 16v132L0 230z" fill="${P.sd}"/><path d="M360 0l-46 16v132l46 82z" fill="${P.sd}" opacity=".85"/>
  <path d="M46 148h268l46 82H0z" fill="url(#rgF${q})"/>
  ${Array.from({ length: 9 }, (_, i) => `<path d="M${46 + (i + 1) * 26.8} 148L${(i + 1) * 36} 230" stroke="rgba(0,0,0,.14)" stroke-width="1"/>`).join('')}
  <path d="M38 162h284M26 183h308M12 207h336" stroke="rgba(0,0,0,.07)"/>
  <path d="M46 141h268v7H46z" fill="rgba(0,0,0,.12)"/><path d="M0 222l46 -81v7L0 230z" fill="rgba(0,0,0,.1)"/>
  <rect x="70" y="32" width="84" height="78" rx="2" fill="url(#rgS${q})"/>`;
  // 窓の外：遠くのビル
  s += `<path d="M70 110v-16h8v-8h10v12h7v-18h12v22h6v-10h9v14h8v-20h11v24h13v14z" fill="${dark ? '#0b1022' : ph === 'eve' ? '#6a4a5e' : '#8fa3b8'}" opacity="${dark ? 1 : .75}"/>`;
  if (dark) s += [[80, 92], [92, 100], [110, 86], [111, 96], [124, 98], [140, 90], [142, 100], [148, 96]].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="#ffd77a" opacity=".9"/>`).join('');
  if (!gray) s += ph === 'am' ? '<circle cx="92" cy="54" r="10" fill="#fff2b8"/><circle cx="92" cy="54" r="16" fill="#fff2b8" opacity=".3"/>' : ph === 'day' ? '<circle cx="138" cy="46" r="9" fill="#fff8d6"/><circle cx="138" cy="46" r="16" fill="#fff8d6" opacity=".35"/>' : ph === 'eve' ? '<circle cx="120" cy="88" r="12" fill="#ffb26b"/><circle cx="120" cy="88" r="20" fill="#ffb26b" opacity=".3"/>' : '<circle cx="134" cy="48" r="7" fill="#f4f1dc"/><circle cx="131" cy="46" r="6.4" fill="' + P.sk[0] + '"/><circle cx="84" cy="44" r=".9" fill="#fff"/><circle cx="100" cy="58" r=".7" fill="#fff"/><circle cx="118" cy="40" r=".8" fill="#fff"/>';
  if (gray || wx === 'partly') s += `<ellipse cx="94" cy="56" rx="18" ry="6" fill="#fff" opacity="${dark ? .15 : .8}"/><ellipse cx="128" cy="68" rx="14" ry="5" fill="#fff" opacity="${dark ? .12 : .7}"/>`;
  if (wx === 'rain' || wx === 'thunder') s += Array.from({ length: 14 }, (_, i) => `<line x1="${74 + i * 6}" y1="${36 + (i % 4) * 16}" x2="${71 + i * 6}" y2="${46 + (i % 4) * 16}" stroke="#bcd3ee" stroke-width="1.4" stroke-linecap="round" opacity=".8"/>`).join('');
  if (wx === 'snow') s += Array.from({ length: 14 }, (_, i) => `<circle cx="${74 + i * 6}" cy="${38 + (i % 4) * 18}" r="1.6" fill="#fff"/>`).join('');
  s += '<rect x="70" y="32" width="84" height="78" rx="2" fill="none" stroke="#262a33" stroke-width="4"/><path d="M112 32v78M70 71h84" stroke="#262a33" stroke-width="2.4"/><path d="M64 110h96v4H64z" fill="#3a3f4a"/>';
  if (!dark) s += '<path d="M72 114h80l70 104H96z" fill="url(#rgBeam${q})"/>';
  if (own('curtain')) s += '<path d="M56 24h22c-2 30 2 62 6 92H56z" fill="#2f5d50"/><path d="M168 24h-22c2 30 -2 62 -6 92h28z" fill="#2f5d50"/><path d="M60 24c2 30 1 60 4 92M164 24c-2 30 -1 60 -4 92" stroke="rgba(0,0,0,.18)" stroke-width="2" fill="none"/><rect x="52" y="20" width="120" height="4" rx="2" fill="#20242c"/>';
  if (own('clock')) s += '<circle cx="196" cy="46" r="12" fill="#f7f7f5" stroke="#20242c" stroke-width="2.6"/><path d="M196 46v-7M196 46l5 3" stroke="#20242c" stroke-width="1.8" stroke-linecap="round"/><circle cx="196" cy="46" r="1.4" fill="#d9534f"/>';
  if (own('pic')) s += '<rect x="224" y="30" width="48" height="36" fill="#20242c"/><rect x="228" y="34" width="40" height="28" fill="#f2efe8"/><path d="M228 62l12 -15 8 8 6 -6 14 13z" fill="#2f6b57"/><circle cx="258" cy="42" r="4" fill="#e8963a"/><path d="M226 68h44" stroke="rgba(0,0,0,.12)" stroke-width="3"/>';
  trips.slice(-3).forEach((b, i) => { s += `<g transform="rotate(${i % 2 ? 7 : -6} ${292 + i * 7} ${40 + i * 9})"><rect x="${282 + i * 7}" y="${32 + i * 9}" width="22" height="15" fill="#fff"/><rect x="${284 + i * 7}" y="${34 + i * 9}" width="18" height="11" fill="${b.item === 'sea' ? '#4fa6d6' : '#d9845a'}"/></g>`; });
  if (own('shelf')) s += '<path d="M260 66h46v82h-46z" fill="#3a2f2a"/><path d="M264 70h38v22h-38zM264 96h38v22h-38zM264 122h38v22h-38z" fill="#231c18"/><path d="M267 74h5v18h-5zM273 77h4v15h-4zM278 72h6v20h-6z" fill="#c9553f"/><path d="M286 79h5v13h-5z" fill="#d9b25b"/><path d="M267 101h6v17h-6zM274 103h5v15h-5z" fill="#4d7fbf"/><path d="M282 108h14v10h-14z" fill="#8bb06a"/><path d="M268 130h12v14h-12z" fill="#d9d2c4"/><path d="M262 148h44l4 6h-52z" fill="rgba(0,0,0,.2)"/>';
  else s += '<path d="M268 128l18 -6 18 6v20h-36z" fill="#c69c64"/><path d="M268 128l18 6 18 -6M286 134v14" stroke="#a37c48" fill="none"/><path d="M266 148h40l4 5h-46z" fill="rgba(0,0,0,.18)"/>';
  const Z = [];
  if (own('plant')) Z.push([155, '<path d="M54 138h20l-3 16h-14z" fill="#3a3f4a"/><path d="M64 138c-14 -6 -18 -20 -10 -30c3 10 6 18 10 30zM64 138c10 -10 22 -12 26 -26c-10 2 -18 10 -26 26zM64 138c-2 -16 0 -30 7 -38c2 12 0 26 -7 38z" fill="#3f8a5a"/><path d="M64 138c-6 -10 -16 -14 -22 -12c6 4 12 8 22 12z" fill="#2f6b47"/><ellipse cx="64" cy="155" rx="13" ry="3" fill="rgba(0,0,0,.2)"/>']);
  if (own('rug')) s += '<ellipse cx="186" cy="190" rx="86" ry="20" fill="#2e4a44"/><ellipse cx="186" cy="190" rx="74" ry="15" fill="none" stroke="#c5d800" stroke-opacity=".55" stroke-width="1.4"/><ellipse cx="186" cy="190" rx="60" ry="11" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1"/>';
  Z.push([own('bed') ? 213 : 211, own('bed') ? '<ellipse cx="74" cy="214" rx="64" ry="7" fill="rgba(0,0,0,.25)"/><path d="M14 186l114 0 10 22H4z" fill="#3a2f2a"/><path d="M16 178l110 0 8 16H8z" fill="#ecebe6"/><path d="M60 178h66l8 16H56z" fill="#3c5f8f"/><path d="M18 174h30l2 8H14z" fill="#fff"/><path d="M4 208h134v5H4z" fill="#2a221e"/>'
    : '<ellipse cx="66" cy="212" rx="56" ry="5" fill="rgba(0,0,0,.2)"/><path d="M22 196h92l8 12H12z" fill="#e8e4dc"/><path d="M60 194h56l8 12H58z" fill="#7d8ea6"/><path d="M12 208h110v3H12z" fill="#c9c3b8"/>']);
  if (own('table')) Z.push([193, '<ellipse cx="190" cy="192" rx="44" ry="6" fill="rgba(0,0,0,.22)"/><path d="M152 172h78l8 9h-94z" fill="#6b4a33"/><path d="M144 181h94v4h-94z" fill="#4a3324"/><path d="M150 185h5v8h-5zM227 185h5v8h-5z" fill="#3a281c"/>']);
  if (lamp) Z.push([202, `<ellipse cx="318" cy="202" rx="14" ry="3.4" fill="rgba(0,0,0,.3)"/><path d="M318 200V112" stroke="#20242c" stroke-width="2.6"/><path d="M318 112c-14 0 -18 -6 -18 -10h36c0 4 -4 10 -18 10z" fill="#20242c"/><ellipse cx="318" cy="200" rx="11" ry="2.6" fill="#20242c"/>${dark ? '<ellipse cx="318" cy="108" rx="14" ry="3" fill="#ffe2a8"/>' : ''}`]);
  else s += `<path d="M180 0v20" stroke="#20242c" stroke-width="1.4"/><path d="M175 20h10v4h-10z" fill="#20242c"/><circle cx="180" cy="29" r="5.4" fill="${dark ? '#ffe9b0' : '#f2f2ee'}"/>`;
  // 住人の位置と姿勢
  const tbl = own('table');
  const two = own('tiger'), bedY = own('bed') ? 188 : 202, bedX = own('bed') ? 82 : 76;
  // 1匹目＝ドラゴン（成長する）、2匹目＝ホワイトタイガー（迎えたら）
  const ds = rmDStage(), ts = two ? rmTStage() : null, dk = [.5, .42, .44, .46][ds.i];
  const A = !ds.i ? ['egg', tbl ? 120 : 186, tbl ? 206 : 204] : ph === 'sleep' ? ['sleep', bedX + 4, bedY + 2] : ph === 'am' ? ['stretch', 236, 214] : ph === 'eve' ? ['sit', 126, 170]
    : ['sit', tbl ? 196 : 188, tbl ? 202 : 196, { book: ph === 'night' && own('shelf'), glow: ph === 'night' }];
  const B = ph === 'sleep' ? ['sleep', 192, 214] : ph === 'am' ? ['sit', 120, 174] : ph === 'eve' ? ['sit', 170, 176] : ph === 'day' ? ['sleep', 124, 218] : ['lie', 142, 200];
  const cub = rmRes('d', ds, A[0], A[1], A[2], dk, A[0] === 'sleep' ? 'rmzz' : A[0] === 'egg' ? '' : 'rmme', A[3] || {});
  if (ts) Z.push([B[2] + .4, rmRes('t', ts, B[0], B[1], B[2], [.4, .43, .46][ts.i], B[0] === 'sleep' ? 'rmzz' : 'rmme') + (B[0] === 'sleep' ? rmZzz(B[1] + 14 * rmIK('t', ts), B[2] - 100 * rmIK('t', ts), 1) : '')]);
  if (treat) Z.push([tbl ? 194 : 199, `<g transform="translate(${tbl ? 214 : 222} ${tbl ? 170 : 196})">${treat.item === 'ramen' ? '<ellipse cx="0" cy="2" rx="11" ry="3" fill="rgba(0,0,0,.2)"/><path d="M-10 -4h20a10 8 0 01-20 0z" fill="#20242c"/><path d="M-9 -4h18" stroke="#c5d800" stroke-width="1.2"/><path d="M-6 -5c3 -6 6 2 9 -4M1 -5c2 -5 5 1 7 -3" stroke="#f5e1a0" stroke-width="1.6" fill="none"/>' : treat.item === 'cake' ? '<ellipse cx="0" cy="3" rx="10" ry="2.4" fill="rgba(0,0,0,.2)"/><path d="M-8 3h16v-9l-16 3z" fill="#fff3d6"/><path d="M-8 -3l16 -3v3l-16 3z" fill="#e2778e"/><circle cx="3" cy="-8" r="2.4" fill="#d83a45"/>' : '<ellipse cx="0" cy="3" rx="9" ry="2.2" fill="rgba(0,0,0,.2)"/><path d="M-7 3h14l-3 -10h-8z" fill="#f2cf63"/><path d="M-4 -7h8l-1 -3h-6z" fill="#7a3f1e"/>'}</g>`]);
  const cy0 = +(/translate\([\d.]+ ([\d.]+)\)/.exec(cub) || [0, 0])[1];
  Z.push([ph === 'sleep' && ds.i ? 300 : cy0 + .5, ph === 'sleep' ? cub + (ds.i ? rmZzz(A[1] + 26 * rmIK('d', ds), A[2] - 112 * rmIK('d', ds), 1.15) : `<text x="${own('bed') ? 54 : 48}" y="${own('bed') ? 168 : 182}" class="rmz">z</text><text x="${own('bed') ? 46 : 40}" y="${own('bed') ? 158 : 172}" class="rmz" style="font-size:16px">Z</text>`) : cub]);
  Z.sort((a, b) => a[0] - b[0]).forEach(z => { s += z[1]; });
  if (dark) s += `<rect width="360" height="230" fill="rgba(6,10,28,${ph === 'sleep' ? (lamp ? .32 : .45) : (lamp ? .1 : .3)})"/>`;
  if (dark) s += lamp ? `<ellipse cx="318" cy="130" rx="120" ry="95" fill="url(#rgGlow${q})"/><ellipse cx="300" cy="200" rx="90" ry="24" fill="url(#rgGlow${q})" opacity=".7"/>` : `<ellipse cx="180" cy="40" rx="${ph === 'sleep' ? 40 : 110}" ry="${ph === 'sleep' ? 30 : 80}" fill="url(#rgGlow${q})" opacity="${ph === 'sleep' ? .3 : .8}"/>`;
  if (false) { const m = /translate\(([\d.]+) ([\d.]+)\) scale\(([\d.-]+)/.exec(cub); if (m) { const [cx, cy, sc] = [+m[1], +m[2], Math.abs(+m[3])]; const ey = cy + (-47.6) * sc; s += `<circle cx="${cx - 6.5 * sc}" cy="${ey}" r="1.4" fill="#ffe27a" opacity=".55"/><circle cx="${cx + 6.5 * sc}" cy="${ey}" r="1.4" fill="#ffe27a" opacity=".55"/>`; } }
  s += '<rect width="360" height="230" fill="url(#rgVig${q})"/></svg>';
  }
  const c0 = rmCfg(), nm = c0.name, nm2 = c0.name2, rain = wx === 'rain' || wx === 'thunder', snow = wx === 'snow';
  const doing = !ds.i ? (ds.pr > .45 ? 'たまごの中。ときどきコトコト動いている' : 'たまごの中で眠っている') : sl ? `${own('bed') ? 'ふかふかのベッドで' : 'うすい布団で'}翼にくるまって寝ている${sleepPend() ? '（いっしょにおやすみ中）' : ''}`
    : mode === 'eat' ? `${treat.name}を食べて満足そうな顔をしている` : mode === 'read' ? 'ふりかえりの日記を読んでいる'
    : treat && (ph === 'night' || ph === 'day') ? `${treat.name}を食べてごきげん` : L.meals.length && !treat && ph !== 'sleep' ? `作ってくれた${esc(L.meals[L.meals.length - 1].n)}を${mealFresh ? 'もぐもぐ食べている' : '食べて満足そう'}`
    : ph === 'sleep' ? '夜ふかしにつきあっている'
    : ph === 'am' ? (rain ? '雨の音を聞きながら、のびをしている' : '朝日の中で、翼を広げてのびをしている')
    : ph === 'day' ? (rain ? '雨なので、部屋でごろごろしている' : snow ? '雪をじっと見ている' : tbl ? 'テーブルのそばでくつろいでいる' : 'ひなたでうろこをあたためている')
    : ph === 'eve' ? (rain ? '雨がやむのを待っている' : '窓の前で夕日をながめている')
    : own('shelf') ? '本棚の本をながめている' : lamp ? 'ランプの明かりでくつろいでいる' : '暗い部屋で目を光らせている';
  const doing2 = !two ? '' : mode === 'eat' && treat.item === 'pudding' ? 'いっしょにプリンを食べている' : mode === 'read' ? 'となりでいっしょに読んでいる' : mode === 'santa' ? 'サンタの帽子をかぶってごきげん' : sl ? 'となりで丸くなって寝ている' : ph === 'sleep' ? 'そばでうとうとしている' : ph === 'am' ? '窓の外をじっと見ている' : ph === 'day' ? 'ひなたで昼寝している' : ph === 'eve' ? 'となりで夕日を見ている' : 'そばでくつろいでいる';
  const bdTx = [bdD ? `今日は${esc(nm)}の誕生日（${rmAge(BD.d, t)}歳）` : '', bdT ? `今日は${esc(nm2)}を迎えた日（${rmAge(BD.t, t)}年）` : ''].filter(Boolean).join('。');
  const seaTx = sea.length ? `部屋には${sea.map(x => x.name).join('と')}の飾り。` : '';
  const exTx = [L.av.length ? `今日は${L.av.map(a => esc(a.name)).join('・')}の日なので、部屋を飾っています` : '', L.wk && !away && ds.i ? `週末のイベント「${L.wk.name}」。${esc(nm)}は${L.wk.tx}` : '', L.steps ? `今日は${L.st.toLocaleString()}歩ぶん、いっしょに箱庭を散歩しました` : ''].filter(Boolean).join('。');
  const main = away ? `${esc(rmWho())}は${away.place}へおでかけ中。${rmBack(away.until)}帰ってきます` : `${esc(nm)}は${mode === 'santa' ? 'サンタの帽子をかぶってプレゼントを持っている' : doing}${two ? `。${esc(nm2)}は${doing2}` : ''}`;
  return { svg: s, ph, sl, away, mode, sea, wx, BD, L, mealFresh, doing: `${bdTx ? bdTx + '。' : ''}${main}${seaTx ? '。' + seaTx.slice(0, -1) : ''}${exTx ? '。' + exTx : ''}` };
}
// お祝いの演出（リュウの誕生・タイガを迎えた日）。見たら health に rm:seen:* を残して同期し、ほかの端末でも二度出さない
const rmSeen = k => !!get('health', 'rm:seen:' + k);
const rmSetSeen = k => { if (!rmSeen(k)) put('health', { id: 'rm:seen:' + k, t: 'rmseen', k, at: Date.now() }); };
let rmCQ = [], rmCOpen = false;
/* よちりゅうの動画（Museで作った8秒・音つき。背景込みの場面）。お祝い（締切・リュウの誕生日）で1回流し、12/1〜12/25は「動画を見る」で全画面で見られる。
   iPhoneは音つきの自動再生ができないので、お祝いでは音なしで始めて「音を出す」で音を入れる。動画の間はBGMを止め、閉じたらもとにもどす */
const RM_VID = 'img/room/video/yochiryu_';
// 場面ごとの動画（どれもMuseで作った8秒・音つき）
const RM_VIDS = { newyear: 'お正月', setsubun: '節分', valentine: 'バレンタイン', hinamatsuri: 'ひな祭り', koinobori: 'こいのぼり', tanabata: '七夕', beach: '海', moon: 'お月見', halloween: 'ハロウィン', rain: '雨', snowman: '雪だるま', onsen: '温泉', xmas: '12月のくつろぎ', celebration: '締切のお祝い', birthday: '誕生日', hatching: '孵化', pudding: 'ごはん', morning: '朝', diary: '日記', sakura: '散歩', sleeping: '寝る' };
const rmVidSrc = (k = 'xmas') => `${RM_VID}${k}.mp4?v=${APP_VER}`, rmVidPoster = (k = 'xmas') => `${RM_VID}${k}.webp?v=${APP_VER}`;
function rmVidWire(box, sound) {
  const v = box && box.querySelector('video'); if (!v) return () => {};
  const bg = !!BG, b = box.querySelector('.rmv-snd');
  const loud = () => { v.muted = false; rmBgmStop(); if (b) b.hidden = true; };
  if (sound) loud(); else v.muted = true;
  if (b) b.onclick = e => { e.stopPropagation(); loud(); if (v.ended) v.currentTime = 0; const p = v.play(); if (p && p.catch) p.catch(() => {}); };
  v.addEventListener('ended', () => { if (b && !v.muted) { b.hidden = false; b.textContent = 'もう一度見る'; } else if (b) b.textContent = '音を出してもう一度'; });
  if (!rmCalm() || sound) { const p = v.play && v.play(); if (p && p.catch) p.catch(() => { v.controls = true; }); }
  return () => { try { v.pause(); } catch (e) { } if (bg && !BG && route() === 'room' && rmCfg().bgm && rmCfg().bgm !== 'off') rmBgmStart(); };
}
const rmVidHtml = (cls, full, k = 'xmas') => `<div class="rmv ${cls}"><video src="${rmVidSrc(k)}" poster="${rmVidPoster(k)}" playsinline preload="auto" ${full ? 'controls' : 'muted'}${rmCalm() && !full ? ' controls' : ''} aria-label="よちりゅうの動画"></video>${full ? '' : '<button class="rmv-snd" type="button">音を出す</button>'}${cls === 'inl' ? '<button class="rmv-x" type="button" aria-label="動画を閉じる">とじる</button>' : ''}</div>`;
function rmVidOpen(k = 'xmas') {
  const el = document.createElement('div'); el.className = 'rmvd'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'よちりゅうの動画');
  el.innerHTML = `<div class="rmvd-in"><button class="rmc-sk rmvd-x" type="button">閉じる</button>${rmVidHtml('full', 1, RM_VIDS[k] ? k : 'xmas')}</div>`;
  document.body.appendChild(el);
  const stop = rmVidWire(el, 1), key = e => { if (e.key === 'Escape') close(); };
  const close = () => { if (!el.isConnected) return; stop(); el.remove(); document.removeEventListener('keydown', key); };
  document.addEventListener('keydown', key);
  el.querySelector('.rmvd-x').onclick = close; el.addEventListener('click', e => { if (e.target === el) close(); });
  el.querySelector('.rmvd-x').focus({ preventScroll: true });
}
let rmSvLast = 0, rmSvSeen = {}; try { rmSvSeen = JSON.parse(localStorage.getItem('hm_rmv') || '{}') || {}; } catch (e) { }
// 季節の飾り（rmSeason の id）→ 季節の動画。飾りが出ている期間に1日1回
const RM_SEAV = { kadomatsu: 'newyear', setsubun: 'setsubun', valentine: 'valentine', hina: 'hinamatsuri', koinobori: 'koinobori', tanabata: 'tanabata', summer: 'beach', tsukimi: 'moon', halloween: 'halloween' };
function rmScVidPick(sc) {
  if (rmCalm() || Date.now() - rmSvLast < 10 * 60e3 || rmCOpen || rmCQ.length) return '';
  const t = today(), x = id => !!get('health', `rm:x:${t}:${id}`), seen = k => rmSvSeen[k] === t, md = t.slice(5), wx = sc.wx || '';
  // おでかけ中は、出かけた先（海・温泉）の動画だけ
  if (sc.away) { const k = sc.away.item === 'onsen' ? 'onsen' : 'beach'; return seen(k) ? '' : k; }
  const sv = (sc.sea || []).map(z => RM_SEAV[z.id]).filter(Boolean);
  const L = [...sv.map(k => [k, true]), ['rain', wx === 'rain' || wx === 'thunder'], ['snowman', wx === 'snow' || ((md >= '12-26' || md <= '02-29') && new Date(t + 'T12:00').getDay() === 0)],
    ['morning', sc.ph === 'am'], ['diary', x('a_diary')], ['pudding', !!(sc.L && sc.L.meals && sc.L.meals.length)], ['sakura', x('m2') || x('a_steps')], ['sleeping', sc.ph === 'night' || sc.ph === 'sleep']];
  const h = L.find(([k, ok]) => ok && !seen(k)); return h ? h[0] : '';
}
function rmScVidPlay(k) {
  const box = document.querySelector('.rmscene'); if (!box || route() !== 'room' || rmCOpen || box.querySelector('.rmv.inl')) return;
  rmSvLast = Date.now(); rmSvSeen[k] = today(); localStorage.setItem('hm_rmv', JSON.stringify(rmSvSeen));
  box.insertAdjacentHTML('beforeend', rmVidHtml('inl', 0, k));
  const el = box.querySelector('.rmv.inl'), v = el.querySelector('video'), stop = rmVidWire(el);
  const close = () => { if (!el.isConnected) return; stop(); el.classList.add('out'); setTimeout(() => el.remove(), 400); };
  el.querySelector('.rmv-x').onclick = e => { e.stopPropagation(); close(); };
  v.addEventListener('ended', () => { if (v.muted) setTimeout(close, 1200); });
}
function rmCeleQ(kind, o = {}) { if (rmCQ.some(c => c.kind === kind)) return; rmCQ.push({ kind, ...o }); if (!rmCOpen) setTimeout(rmCeleNext, 60); }
function rmCeleNext() {
  const c = rmCQ.shift();
  if (!c) return;
  if (c.kind === 'toast') { toast(c.msg); rmCeleNext(); return; }
  rmCOpen = true;
  const cf = rmCfg(), calm = rmCalm(), q = 'rc' + (++rmAid), ds = rmDStage();
  const conf = calm ? '' : Array.from({ length: 34 }, (_, i) => `<i style="left:${(i * 29 + 7) % 100}%;background:${['#f29b6b', '#ffd76a', '#e8603a', '#7cc6a4', '#8fb7ff', '#f6a8c8'][i % 6]};animation-delay:${(c.kind === 'hatch' ? 2.2 : 1.4) + (i % 9) * .13}s;animation-duration:${2.4 + (i % 5) * .35}s;--r:${(i % 2 ? 1 : -1) * (180 + i * 23)}deg;--x:${(i % 7 - 3) * 14}px"></i>`).join('');
  const star = (x, y, r, d) => `<path class="rmc-st" style="animation-delay:${d}s" d="M${x} ${y - r}L${x + r * .28} ${y - r * .28}L${x + r} ${y}L${x + r * .28} ${y + r * .28}L${x} ${y + r}L${x - r * .28} ${y + r * .28}L${x - r} ${y}L${x - r * .28} ${y - r * .28}Z" fill="#ffe27a"/>`;
  let stage, title, sub, lab, okTx = 'よろしくね！';
  const hearts = calm ? '' : Array.from({ length: 7 }, (_, i) => `<path class="rmc-hrt" style="animation-delay:${(1 + i * .32).toFixed(2)}s" transform="translate(${(i % 2 ? 1 : -1) * (30 + i * 9)} ${-60 - (i % 3) * 22})" d="M0 3C-6 -2 -7 -7 -3.5 -8.5C-1.6 -9.3 -.4 -8.2 0 -6.6C.4 -8.2 1.6 -9.3 3.5 -8.5C7 -7 6 -2 0 3Z" fill="#ff8fab"/>`).join('');
  if (c.kind === 'eat') {
    const it = RM_SHOP.find(i => i.id === c.item) || { name: 'ごちそう', id: 'pudding' }, two = rmOwn('tiger'), ts = two ? rmTStage() : null, [w, h] = ({ pudding: [36, 44.7], ramen: [46, 48.8], cake: [50, 43] })[it.id] || [40, 40];
    stage = `<svg viewBox="-120 -165 240 185" class="rmc-sv" aria-hidden="true"><ellipse cx="0" cy="4" rx="92" ry="10" fill="#000" opacity=".15"/>`
      + (two && it.id === 'pudding' && ds.i ? `<g class="rmc-eat"><image href="${RMS_DUO}eat.webp?v=${APP_VER}" x="-104" y="-150" width="208" height="160.2"/></g>`
        : `<g class="rmc-eat">${rmRes('d', ds, ds.i ? 'sit' : 'egg', two ? -46 : 0, 4, .8, '', { card: 1, ik: two ? .62 : .78 })}${ts ? rmRes('t', ts, 'sit', 50, 4, .8, '', { card: 1, ik: .6 }) : ''}<image href="${RMI_IT}${it.id}.webp?v=${APP_VER}" x="${-w / 2}" y="${6 - h}" width="${w}" height="${h}"/></g>`)
      + `${hearts}${star(-96, -118, 7, 1.2)}${star(98, -100, 8, 1.5)}</svg>`;
    title = `${esc(it.name)}、ごちそうさま！`;
    sub = `${esc(rmWho())}は${esc(it.name)}をおいしく食べて、満足そうな顔をしています。`;
    lab = `${it.name}を食べた`; okTx = 'よかったね';
  } else if (c.kind === 'bd') {
    const tw = c.w === 't', st = tw ? rmTStage() : ds, nm = tw ? cf.name2 : cf.name;
    const cake = `<g transform="translate(${tw ? -58 : 58} 4)"><ellipse cx="0" cy="0" rx="26" ry="5" fill="#000" opacity=".15"/><path d="M-22 -2v-18h44v18z" fill="#f7e3c7"/><path d="M-22 -20q5.5 5 11 0q5.5 5 11 0q5.5 5 11 0q5.5 5 11 0v-4h-44z" fill="#fff"/><path d="M-22 -10h44v3h-44z" fill="#f29b9b"/>${[-12, 0, 12].map((x, i) => `<rect x="${x - 1.4}" y="-34" width="2.8" height="10" fill="${['#8fb7ff', '#ffd76a', '#7cc6a4'][i]}"/><path class="rmc-fire" d="M${x} -40c2.4 2.6 2.4 4.6 0 5.6c-2.4 -1 -2.4 -3 0 -5.6z" fill="#ffb347"/>`).join('')}</g>`;
    stage = `<svg viewBox="-120 -165 240 185" class="rmc-sv" aria-hidden="true"><ellipse cx="0" cy="4" rx="92" ry="10" fill="#000" opacity=".15"/><g class="rmc-eat">${rmRes(tw ? 't' : 'd', st, 'sit', tw ? 24 : -24, 4, .9, '', { card: 1, ik: .74 })}</g>${cake}${star(-96, -118, 8, 1.2)}${star(98, -108, 9, 1.4)}${star(-18, -150, 6, 1.6)}</svg>`;
    title = `${esc(nm)}、${c.n}${tw ? '年目の記念日' : '歳の誕生日'}おめでとう！`;
    sub = tw ? `今日は${esc(nm)}を迎えた日です。いっしょに暮らして${c.n}年になりました。` : `今日は${esc(nm)}が生まれた日です。これからもよろしくね。`;
    lab = `${nm}の誕生日`; okTx = 'おめでとう！';
  } else if (c.kind === 'dl') {
    const two = rmOwn('tiger'), ts = two ? rmTStage() : null, its = c.items || [], chU = ds.i ? rmImg('dragon_cheer') : null, cp = ds.i && rmImg(rmImgName('d', ds, 'cheer')) ? 'cheer' : ds.i ? 'sit' : 'egg';
    // お祝いポーズ（Takuさんの絵。紙吹雪入り）：段階ごとの大きさは座り姿と同じ比率。絵に紙吹雪があるので、星・ハート・画面の紙吹雪は出さない
    const ik0 = (two ? .6 : .74) * ([.8, .8, .9, 1][ds.i] / .8), cu = 150 * ik0 / 627, cx0 = two ? -62 : -30;
    const drag = chU ? `<g class="rmc-eat"><image href="${chU}" x="${(cx0 - 389 * cu).toFixed(1)}" y="${(4 - 735 * cu).toFixed(1)}" width="${(800 * cu).toFixed(1)}" height="${(800 * cu).toFixed(1)}"/></g>`
      : `<g class="rmc-eat">${rmRes('d', ds, cp, cx0, 4, .8, '', { card: 1, ik: ik0 })}</g>`;
    if (chU) c.noConf = 1;
    const flag = `<g transform="translate(${two ? -6 : 52} 4)"><path d="M0 0V-92" stroke="#6b4a32" stroke-width="3" stroke-linecap="round"/><path class="rmc-fg" d="M1.5 -90h40l-9 12 9 12h-40z" fill="#e8603a"/><text x="17" y="-74" text-anchor="middle" style="font:800 11px system-ui,sans-serif" fill="#fff">DONE</text></g>`;
    stage = `<svg viewBox="-120 -165 240 185" class="rmc-sv" aria-hidden="true"><ellipse cx="0" cy="4" rx="92" ry="10" fill="#000" opacity=".15"/>${flag}${drag}${ts ? `<g class="rmc-eat" style="animation-delay:.25s">${rmRes('t', ts, 'sit', 76, 4, .8, '', { card: 1, ik: .56 })}</g>` : ''}${chU ? '' : hearts + star(-96, -118, 8, 1.1) + star(98, -108, 9, 1.3) + star(-18, -150, 6, 1.5) + star(84, -40, 6, 1.7)}</svg>`;
    const nm1 = its[0] ? its[0].t : '';
    title = its.length > 1 ? `締切${its.length}件、おつかれさま！` : `「${esc(nm1.length > 24 ? nm1.slice(0, 24) + '…' : nm1)}」おつかれさま！`;
    sub = `${esc(cf.name)}${two ? `と${esc(cf.name2)}` : ''}がお祝いしています。${its.length > 1 ? '<br>' + its.slice(0, 3).map(x => esc(x.t)).join('・') + (its.length > 3 ? ` ほか${its.length - 3}件` : '') : ''}`;
    lab = '締切のお祝い'; okTx = 'ありがとう';
  } else if (c.kind === 'hatch') {
    const egg = 'M0 -46C15 -46 23 -26 23 -15C23 -3 13 2 0 2C-13 2 -23 -3 -23 -15C-23 -26 -15 -46 0 -46Z';
    const spots = '<ellipse cx="-8" cy="-30" rx="4.6" ry="3" fill="#e2552e" opacity=".85"/><ellipse cx="7" cy="-36" rx="3.4" ry="2.4" fill="#e2552e" opacity=".85"/><ellipse cx="10" cy="-20" rx="4.8" ry="3.4" fill="#e2552e" opacity=".85"/><ellipse cx="-12" cy="-14" rx="3.6" ry="2.6" fill="#e2552e" opacity=".85"/><ellipse cx="1" cy="-9" rx="3" ry="2" fill="#e2552e" opacity=".85"/>';
    const zig = 'L23 -24L14 -20L8 -27L1 -20L-6 -27L-13 -20L-23 -24';
    // たまごの絵（Takuさんの絵。巣つき）があれば、描いたたまごの代わりに使う。割れると上半分が飛び、下半分と巣が残る
    const eggU = rmImg('dragon_egg'), eggF = eggU ? `<image href="${eggU}" x="-39.6" y="-63.7" width="74.7" height="74.7"/>` : `<path d="${egg}" fill="url(#${q}g)"/>${spots}`;
    stage = `<svg viewBox="-110 -165 220 185" class="rmc-sv" aria-hidden="true"><defs><radialGradient id="${q}g" cx=".38" cy=".3" r=".8"><stop offset="0" stop-color="#fff8ea"/><stop offset=".6" stop-color="#ffe2b6"/><stop offset="1" stop-color="#eeb878"/></radialGradient>
      <clipPath id="${q}t"><path d="M-40 -80H40V-24${zig}Z"/></clipPath><clipPath id="${q}b"><path d="M-40 20H40V-24${zig}Z"/></clipPath>
      <radialGradient id="${q}f"><stop offset="0" stop-color="#fff6d8"/><stop offset=".5" stop-color="#ffd98a" stop-opacity=".7"/><stop offset="1" stop-color="#ffb060" stop-opacity="0"/></radialGradient></defs>
      <ellipse cx="0" cy="4" rx="62" ry="9" fill="#000" opacity=".16"/>
      <g class="rmc-baby">${rmRes('d', { ...RM_DST[1], i: 1, pr: 0 }, 'sit', 0, 4, 1.15, '', { card: 1 })}</g>
      <g transform="translate(0 4) scale(1.35)"><g class="rmc-egg">${eggF}${eggU ? '' : '<ellipse cx="-8" cy="-33" rx="4" ry="8" fill="#fff" opacity=".55" transform="rotate(20 -8 -33)"/>'}
        <path class="rmc-ck" style="animation-delay:.55s" d="M-4 -46l3 7 -5 5 6 4 -3 7" stroke="#6e3a1c" stroke-width="1.4" fill="none" stroke-linejoin="round"/>
        <path class="rmc-ck" style="animation-delay:1.05s" d="M9 -31l-5 4 6 3 -4 6 5 3" stroke="#6e3a1c" stroke-width="1.3" fill="none" stroke-linejoin="round"/>
        <path class="rmc-ck" style="animation-delay:1.5s" d="M-23 -24L-13 -20L-6 -27L1 -20L8 -27L14 -20L23 -24" stroke="#6e3a1c" stroke-width="1.3" fill="none" stroke-linejoin="round"/></g>
        <g class="rmc-h rmc-ht"><g clip-path="url(#${q}t)">${eggF}</g></g>
        <g class="rmc-h rmc-hb"><g clip-path="url(#${q}b)">${eggF}</g></g></g>
      <circle class="rmc-fl" cx="0" cy="-40" r="60" fill="url(#${q}f)"/>
      ${star(-70, -110, 9, 2.4)}${star(74, -96, 7, 2.7)}${star(-54, -40, 6, 3)}${star(62, -30, 8, 2.55)}${star(4, -150, 6, 2.9)}</svg>`;
    title = `${esc(cf.name)}が生まれました！`;
    sub = 'これまでに貯めたポイントが100ptに届きました。これから少しずつ大きくなります。' + (c.extra ? `<br>${esc(c.extra)}` : '');
    lab = `${cf.name}の誕生`;
  } else {
    stage = `<svg viewBox="-120 -165 240 185" class="rmc-sv" aria-hidden="true">
      <ellipse cx="0" cy="4" rx="96" ry="10" fill="#000" opacity=".15"/>
      <g class="rmc-side">${rmRes('d', ds, ds.i ? 'sit' : 'egg', -66, 4, .8, '', { card: 1, ik: ds.i ? .58 : .5 })}</g>
      <g class="rmc-baby rmc-tg">${rmRes('t', { ...RM_TST[0], i: 0, pr: 0 }, 'sit', 22, 4, 1.05, '', { card: 1, ik: .78 })}</g>
      <g class="rmc-box"><g class="rmc-lid"><rect x="-10" y="-62" width="64" height="14" rx="3" fill="#e8603a"/><rect x="16" y="-62" width="12" height="14" fill="#ffd76a"/><path d="M22 -62c-10 -14 -22 -6 -12 0M22 -62c10 -14 22 -6 12 0" stroke="#ffd76a" stroke-width="5" fill="none" stroke-linecap="round"/></g>
        <rect x="-6" y="-48" width="56" height="50" rx="3" fill="#f07a4e"/><rect x="16" y="-48" width="12" height="50" fill="#ffd76a"/><rect x="-6" y="-48" width="56" height="5" fill="#000" opacity=".12"/></g>
      ${star(-96, -118, 8, 1.6)}${star(98, -108, 9, 1.9)}${star(-18, -150, 6, 2.1)}${star(84, -40, 6, 1.75)}${star(-100, -50, 6, 2.2)}</svg>`;
    title = `ようこそ、${esc(cf.name2)}！`;
    sub = `${esc(cf.name)}に仲間ができました。これからは2匹でいっしょに暮らします。` + (c.extra ? `<br>${esc(c.extra)}` : '');
    lab = `${cf.name2}を迎えた日`;
  }
  // 場面の動画：締切のお祝い・リュウの誕生日・孵化・プリン（トラの誕生日とラーメン・ケーキは今までの絵）
  const vk = c.kind === 'dl' ? 'celebration' : c.kind === 'bd' && c.w !== 't' ? 'birthday' : c.kind === 'hatch' ? 'hatching' : c.kind === 'eat' && (c.item || 'pudding') === 'pudding' ? 'pudding' : '', vid = !!vk;
  if (vid) { stage = rmVidHtml('cele', 0, vk); c.noConf = 1; }
  const el = document.createElement('div');
  el.className = 'rmcl ' + (c.kind === 'hatch' ? 'hatch' : c.kind === 'tiger' ? 'tiger' : 'rmc-' + c.kind) + (calm ? ' calm' : '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', lab);
  el.innerHTML = `<div class="rmc-cf">${c.noConf ? '' : conf}</div><div class="rmc-in"><button class="rmc-sk" type="button">スキップ</button>${stage}<div class="rmc-tx"><h2>${title}</h2><p>${sub}</p><button class="btn pri rmc-ok" type="button">${okTx}</button></div></div>`;
  document.body.appendChild(el);
  const vstop = vid ? rmVidWire(el) : () => {};
  const close = () => { if (!el.isConnected) return; vstop(); el.remove(); document.removeEventListener('keydown', key); rmCOpen = false; setTimeout(rmCeleNext, 200); };
  const key = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', key);
  el.querySelector('.rmc-sk').onclick = close; el.querySelector('.rmc-ok').onclick = close;
  el.addEventListener('click', e => { if (e.target === el && (calm || el.classList.contains('end'))) close(); });
  setTimeout(() => el.classList.add('end'), calm ? 0 : c.kind === 'hatch' ? 2800 : c.kind === 'tiger' ? 2100 : 900);
  if (c.kind === 'eat' && !vid) setTimeout(close, calm ? 7000 : 5200);
  el.querySelector('.rmc-ok').focus({ preventScroll: true });
}
VIEWS.room = () => {
  loadWx(); loadGym(); rmLoadDiary(); rmBgmArm();
  setTimeout(() => { const v = document.querySelector('video.rmxvid'); if (v) { v.muted = true; const p = v.play && v.play(); if (p && p.catch) p.catch(() => {}); } }, 0);
  const { got, bought } = rmTick();
  if (got.length || (bought && bought.id !== 'tiger')) S.then = () => { toast(bought && bought.id !== 'tiger' ? `${rmCfg().name}が「${bought.name}」を買いました` : `${got.map(a => a.name).join('・')} で +${got.reduce((s, a) => s + a.pts, 0)}pt`); if (got.length) rmFloat(document.querySelector('.rmbal b'), got.reduce((s, a) => s + a.pts, 0)); };
  const c = rmCfg(), t = today(), bal = rmBal(), sc = rmScene(), g = rmGoal(), who = rmWho(), L = sc.L;
  // 朝のあいさつ（その日はじめて朝に開いたとき。端末ごと）
  if (sc.ph === 'am' && !sc.away && !sc.sl && rmDStage().i && localStorage.getItem('hm_rmgm') !== t) { localStorage.setItem('hm_rmgm', t); const f0 = S.then; S.then = () => { if (f0) f0(); setTimeout(() => { const d = document.querySelector('.rmpk[data-w="d"], .rmpk[data-w="dt"]'); rmBubble(d ? +d.dataset.x : 200, d ? +d.dataset.y : 120, 'おはよう！'); }, 400); }; }
  // 成長：段階が上がったら知らせる（前回見た段階は端末ごとに覚える）。誕生とタイガを迎えた日は演出で見せる（見たら同期される印を残す）
  const ds = rmDStage(), ts = rmTStage(), tg = get('health', 'rm:b:tiger');
  let seen = null; try { seen = JSON.parse(localStorage.getItem('hm_rmstg') || 'null'); } catch (e) { }
  const dUp = !!(seen && ds.i > seen.d), tUp = !!(seen && ts && ts.i > (seen.t || 0));
  let hatch = false, welcome = false;
  if (ds.i >= 1 && !rmSeen('hatch')) { hatch = !!(seen && seen.d < 1); rmSetSeen('hatch'); }
  if (tg && !rmSeen('tiger')) { welcome = Date.now() - (tg.at || 0) < 3 * 864e5; rmSetSeen('tiger'); }
  localStorage.setItem('hm_rmstg', JSON.stringify({ d: ds.i, t: ts ? ts.i : 0 }));
  const dMsg = dUp && ds.i >= 2 ? `${c.name}も「${ds.n}」に成長しました` : '';
  if (hatch) rmCeleQ('hatch', { extra: dMsg });
  if (welcome) rmCeleQ('tiger', { extra: hatch ? '' : dMsg });
  const up = !hatch && !welcome && dUp ? (ds.i === 1 ? `${c.name}がたまごから生まれました！` : `${c.name}が「${ds.n}」に成長しました`) : tUp && !welcome ? `${c.name2}が「${ts.n}」に成長しました` : '';
  if (up) { if (hatch || welcome) rmCeleQ('toast', { msg: up }); else S.then = () => toast(up); }
  // 誕生日（リュウが生まれた日・タイガを迎えた日）は年に1回お祝い（見たら同期される印を残す）
  const BD = sc.BD, yr = t.slice(0, 4);
  if (rmIsBd(BD.d, t) && !rmSeen('bd-d-' + yr)) { rmSetSeen('bd-d-' + yr); rmCeleQ('bd', { w: 'd', n: rmAge(BD.d, t) }); }
  if (ts && rmIsBd(BD.t, t) && !rmSeen('bd-t-' + yr)) { rmSetSeen('bd-t-' + yr); rmCeleQ('bd', { w: 't', n: rmAge(BD.t, t) }); }
  // 場面の動画（朝・日記・ごはん・散歩・寝る）：箱庭を開いたとき、部屋の絵の上で音なしで1回流す。どれも1日1回まで（端末ごと）、1回開くごとに1本
  { const vk = rmScVidPick(sc); if (vk) { const f1 = S.then; S.then = () => { if (f1) f1(); setTimeout(() => rmScVidPlay(vk), 500); }; } }
  const pose = (w, st) => sc.sl ? 'sleep' : w === 'd' && !st.i ? 'egg' : w === 'd' && sc.ph === 'am' ? 'stretch' : 'sit';
  const pet = (w, st, nm, list) => { const ps = pose(w, st), k = w === 'd' ? [1.25, 1.15, 1.02, .9][st.i] : [1.1, 1, .9][st.i];
    return `<div class="rmpet"><svg viewBox="-80 -152 160 162" role="img" aria-label="${esc(nm)}（${st.n}）">${rmRes(w, st, ps, 0, 2, k, ps === 'sleep' ? 'rmzz' : ps === 'egg' ? '' : 'rmme', { card: 1 })}${ps === 'sleep' ? rmZzz(w === 'd' ? 26 : 22, w === 'd' ? -108 : -96, .9) : ''}</svg>
    <div class="rmpn"><b>${esc(nm)}</b><span class="rmtag">${st.n}</span>${sc.away ? '<span class="rmtag rmout">おでかけ中</span>' : ''}</div>
    ${(w === 'd' ? sc.BD.d : sc.BD.t) ? `<span class="muted rmnx">${w === 'd' ? '誕生日' : '迎えた日'} ${+(w === 'd' ? sc.BD.d : sc.BD.t).slice(5, 7)}/${+(w === 'd' ? sc.BD.d : sc.BD.t).slice(8)}・${w === 'd' ? '生まれて' : 'いっしょに'}${rmDays(w === 'd' ? sc.BD.d : sc.BD.t)}日目</span>` : ''}
    <div class="rmdots">${list.map((x, i) => `<i class="${i <= st.i ? 'on' : ''}" title="${x.n}"></i>`).join('')}</div>
    ${st.nx ? `<div class="rmbar"><i style="width:${Math.round(st.pr * 100)}%"></i></div><span class="muted rmnx">${st.i || w === 't' ? `「${st.nx.n}」まで` : '生まれるまで'} あと <b class="num">${st.need}</b>pt</span>` : '<span class="muted rmnx">いちばん大きくなりました</span>'}${w === 't' ? '<button class="rmrep" data-act="rmReplay" data-k="tiger">迎えた日をもう一度見る</button>' : st.i ? '<button class="rmrep" data-act="rmReplay" data-k="hatch">生まれたときをもう一度見る</button>' : ''}</div>`; };
  const pets = `<div class="card"><div class="pad"><h3 class="rmh">育てる</h3><p class="muted rmnote">これまでに貯めたポイントの合計で育ちます（買い物で使っても減りません）。</p>
    <div class="rmpets">${pet('d', ds, c.name, RM_DST)}${ts ? pet('t', ts, c.name2, RM_TST) : ''}</div></div></div>`;
  const doneX = id => get('health', `rm:x:${t}:${id}`);
  const todayPts = rmX().filter(r => r.d === t).reduce((s, r) => s + (+r.p || 0), 0);
  // 夜：今日のまとめ（夜と寝る時間に出す）
  let night = '';
  if (sc.ph === 'night' || sc.ph === 'sleep') {
    const w = (() => { try { return wordStats(); } catch (e) { return null; } })(), km = (() => { try { return kkPass() ? kkMonth(t.slice(0, 7)) : null; } catch (e) { return null; } })();
    const spend = km ? km.ex.filter(r => String(r.date).slice(0, 10) === t).reduce((a, r) => a + (Number(r.myShare) || 0), 0) : null;
    const rw = (k, v) => `<div class="rmhr"><span class="muted">${k}</span><b>${v}</b></div>`;
    night = `<div class="card"><div class="pad"><h3 class="rmh">今日のまとめ</h3><p class="muted rmnote">${esc(c.name)}が今日をふりかえっています。おやすみ前にどうぞ。</p><div class="rmbd">
      ${rw('ポイント', `+${todayPts}pt`)}${rw('歩数', L.st ? `${L.st.toLocaleString()}歩` : 'まだ記録なし')}${w && w.todayTotal ? rw('英単語', `${w.todayDone}/${w.todayTotal}語`) : ''}
      ${rw('作った料理', L.meals.length ? esc(L.meals.map(m => m.n).join('・')) : 'なし')}${rw('ふりかえり', RMD.day === t && RMD.ok ? '記入済み' : diaWhen())}
      ${spend != null ? rw('今日の支出', kkHid() ? '（非表示）' : `<span class="kkamt">${spend.toLocaleString()}円</span>`) : ''}</div></div></div>`;
  }
  // 箱庭に飾っているもの（ほかのデータから）
  const A = L.art, Ai = A && KYI[A.en];
  const deco = [
    A ? `<div class="rmhr"><span><b>${rmXv() ? '絵の部屋の左の壁の絵' : '左の壁の絵'}</b>：『${esc(A.t)}』${A.sub ? `<small class="muted">${esc(A.sub)}</small>` : ''}<small class="muted">${A.fav ? '教養のお気に入りから' : '教養の今日の名画'}${Ai && Ai.u ? '' : Ai ? '・画像を読めなかったので、額はもとの絵のまま' : '・画像を読み込み中'}</small>${Ai && Ai.u ? `<small class="muted">画像：<a href="${esc(Ai.p)}" target="_blank" rel="noopener">${esc(KYAU[A.en] || Ai.a)} / ${esc(Ai.l)}</a></small>` : ''}</span></div>` : '',
    L.favs.length ? `<div class="rmhr"><span><b>教養のお気に入り</b>（壁のカードは新しい4つ）：${L.favs.slice(0, 8).map(x => esc(x.t)).join('、')}${L.favs.length > 8 ? ` ほか${L.favs.length - 8}件` : ''}</span></div>` : '',
    L.pins.length ? `<div class="rmhr"><span><b>日本地図</b>：行きたい場所 ${L.pins.length}か所にピン</span></div>` : '',
    L.cards.length ? `<div class="rmhr"><span><b>はがき</b>：行きつけの${L.cards.map(p => esc(p.name || '')).join('・')}<small class="muted">旅行の場所には写真がないので、絵のはがきにしています</small></span></div>` : '',
    L.books ? `<div class="rmhr"><span><b>本</b>：${L.books}冊（英単語を${L.words}語おぼえた。30語で1冊）</span></div>` : '',
    L.steps ? `<div class="rmhr"><span><b>足あと</b>：${L.steps}つ（今日${L.st.toLocaleString()}歩。1,000歩で1つ）</span></div>` : '',
  ].filter(Boolean).join('');
  const decoC = `<div class="card"><div class="pad"><h3 class="rmh">箱庭に飾っているもの</h3>${deco ? `<div class="rmbd">${deco}</div>` : ''}<p class="muted rmnote">教養のお気に入り・名画、旅行の行きたい場所（地図のピン）と行きつけ（はがき）、英単語、歩数、献立の「作った」、記念日から自動で飾ります。${deco ? '' : 'まだ飾れるものがありません。'}</p></div></div>`;
  // 今日の内訳（何で何pt入ったか）
  const tx = rmX().filter(r => r.d === t).sort((a, b) => (a.at || 0) - (b.at || 0)), sumOf = a => a.reduce((s, r) => s + (+r.p || 0), 0);
  const txA = tx.filter(r => r.auto), txM = tx.filter(r => !r.auto), spent = sumOf(rmB().filter(b => b.d === t));
  const hm = at => { const d = new Date(at || 0); return at ? `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}` : ''; };
  const bdown = `<div class="card"><div class="pad"><h3 class="rmh">今日のポイントの内訳</h3>${tx.length ? `<div class="rmbd">${tx.map(r => `<div class="rmhr"><span><span class="muted num">${hm(r.at)}</span> ${esc(r.name)}<small class="muted">${r.auto ? '記録から自動' : 'タスク'}</small></span><b class="num">+${+r.p || 0}</b></div>`).join('')}
    <div class="rmhr"><span class="muted">記録から自動（${txA.length}件）</span><b class="num">+${sumOf(txA)}</b></div><div class="rmhr"><span class="muted">タスク（${txM.length}件）</span><b class="num">+${sumOf(txM)}</b></div>
    <div class="rmhr rmsum"><span>今日の合計</span><b class="num">+${todayPts}pt</b></div>${spent ? `<div class="rmhr"><span class="muted">今日使ったポイント</span><b class="num neg">−${spent}</b></div>` : ''}</div>` : `<p class="muted rmnote">まだありません。タスクをタップしたり、記録を付けたりすると、ここに入ります。</p>`}</div></div>`;
  const row = (id, name, pts, auto) => { const d = doneX(id); return `<button class="rmt ${d ? 'on' : ''}" ${auto ? 'disabled' : `data-act="rmDo" data-id="${esc(id)}"`}><span class="rmck">${d ? IC.check : ''}</span><span class="rmtn">${esc(name)}${auto ? '<small>記録から自動</small>' : ''}</span><b class="num">+${pts}</b></button>`; };
  const hist = [...rmX().map(r => ({ ...r, s: 1 })), ...rmB().map(r => ({ ...r, s: -1 }))].sort((a, b) => (b.at || 0) - (a.at || 0)).slice(0, 8);
  const irow = i => { const once = rmOnce(i.cat), own = once && rmOwn(i.id), td = !once && get('health', `rm:b:${i.id}:${t}`), dk = RM_DECO[i.id], use = dk && c[dk.k] === i.id;
    return `<div class="rmi ${own || td ? 'own' : ''}"><div><b>${esc(i.name)}</b><span class="muted">${i.p}pt</span></div>${own && dk ? (use ? '<span class="rmtag">使っている</span>' : `<button class="btn sm" data-act="rmDeco" data-id="${i.id}">使う</button>`) : own ? `<span class="rmtag">${i.cat === 'なかま' ? 'いっしょに暮らしている' : '箱庭にある'}</span>` : td ? '<span class="rmtag">今日もらった</span>' : `<button class="btn sm" data-act="rmBuy" data-id="${i.id}" ${bal < i.p ? 'disabled' : ''}>買ってあげる</button>`}</div>`; };
  const shop = cat => RM_SHOP.filter(i => i.cat === cat).map(irow).join('');
  // 次に買えるもの3つ（買えるものを安い順 → 足りなければ、あと少しのもの）。残りはたたむ
  const cand = RM_SHOP.filter(i => { const once = rmOnce(i.cat); return once ? !rmOwn(i.id) : !get('health', `rm:b:${i.id}:${t}`); }).sort((a, b) => a.p - b.p);
  const nx3 = [...cand.filter(i => i.p <= bal), ...cand.filter(i => i.p > bal)].slice(0, 3), nMore = RM_SHOP.length - nx3.length;
  return `<section>${hd('箱庭', `<button class="icb" data-act="rmEdit" aria-label="タスクを編集">${IC.edit}</button>`)}${heroX('ROOM', '箱庭', `${esc(who)}のポイント ${bal}pt`)}
  <div class="card rmcard"><div class="rmscene${S.rmLay ? ' rmedit' : ''}${rmXv() ? ' rmxv' : ''}">${rmXv() ? rmXvHtml() : sc.svg}</div>
    <div class="pad">${S.rmLay ? `<div class="rmlay"><span>家具をドラッグして動かせます。動かした場所はほかの端末にも反映されます。</span><div class="row" style="gap:6px"><button class="btn sm" data-act="rmLayReset">元の位置にもどす</button><button class="btn sm pri" data-act="rmLayEnd">おわる</button></div></div>` : ''}<div class="rmst"><span class="rmph">${RM_PHN[sc.ph]}</span>${sc.doing}</div>
    <div class="rmbgm" role="group" aria-label="BGM"><span class="muted">BGM</span>${RM_BGM.map(([k, l]) => `<button class="chip${(c.bgm || 'off') === k ? ' on' : ''}" data-act="rmBgm" data-v="${k}" aria-pressed="${(c.bgm || 'off') === k}">${k === 'box' && rmXmas() ? 'クリスマス（12/25まで）' : l}</button>`).join('')}</div>
    <div class="rmtools">${rmXmas() ? `<button class="btn sm pri rmvbtn" data-act="rmVid">動画を見る</button>${rmHatched() ? `<button class="lnk" data-act="rmXv">${rmXv() ? '絵の部屋にする' : 'クリスマスの動画の部屋にする'}</button>` : ''}` : ''}<button class="lnk" data-act="rmLayGo">家具を動かす</button><button class="lnk" data-act="rmSnd" aria-pressed="${c.sound !== false}">鳴き声：${c.sound !== false ? 'オン' : 'オフ'}</button><button class="lnk" data-act="rmWear" aria-pressed="${c.wear !== false}">季節の服：${c.wear !== false ? RM_WEARN[rmWearSea()] : 'オフ'}</button><button class="lnk" data-act="rmFsea" aria-pressed="${c.fsea !== false}">季節の家具：${c.fsea !== false ? RM_FSEAN[rmWinSea()] : 'オフ'}</button><span class="muted">${sc.away || rmXv() ? '' : `${esc(rmWho())}をタップすると反応します`}</span></div>
    <div class="rmbal"><div><span class="muted">${esc(who)}のポイント</span><b class="num">${bal}<small>pt</small></b></div><div><span class="muted">今日</span><b class="num">+${todayPts}</b></div></div>
    ${g ? `<div class="rmgoal"><span class="muted">${c.auto ? 'いま貯めているもの' : '次のおすすめ'}：<b>${esc(g.name)}</b>（${g.p}pt）</span><div class="rmbar"><i style="width:${Math.min(100, bal / g.p * 100)}%"></i></div></div>` : ''}</div></div>
  ${night}
  ${decoC}
  ${bdown}
  ${pets}
  ${rmAlbum()}
  <div class="card"><div class="pad"><h3 class="rmh">今日のタスク</h3><p class="muted rmnote">できたらタップ。ポイントは${esc(who)}のものになります。</p>
    <div class="rmtl">${c.tasks.map(x => row(x.id, x.name, x.pts)).join('')}</div>
    <h3 class="rmh" style="margin-top:14px">記録から自動で付くもの</h3><div class="rmtl">${RM_AUTO.map(a => row(a.id, a.name, a.pts, 1)).join('')}</div>
    ${pass ? '' : '<p class="muted rmnote">ふりかえりと筋トレは、ログインすると拾えます。</p>'}${kkPass() ? '' : '<p class="muted rmnote">「昨日の支出」は、家計簿アプリとつないだ端末で拾えます。</p>'}<p class="muted rmnote">「昨日の支出」は家計簿アプリの自分の負担分で数えます。ここ7日に記録がないときは付きません。</p></div></div>
  <div class="card"><div class="pad"><h3 class="rmh">${esc(who)}のお買い物</h3>
    <label class="ck2"><input type="checkbox" data-act="rmAutoT" ${c.auto ? 'checked' : ''}> おまかせ（${esc(c.name)}が自分で家具・なかま→おでかけの順に買う）</label>
    <div class="rmsh">次に買えるもの</div>${nx3.length ? nx3.map(i => irow(i).replace('<b>', `<b><small class="rmcat">${esc(i.cat)}</small>`)).join('') : '<p class="muted rmnote">ぜんぶそろっています。</p>'}
    <button class="btn sm rmmore" data-act="rmShAll" aria-expanded="${!!S.rmShAll}">${S.rmShAll ? 'たたむ' : `ほかの${nMore}品を見る`}</button>
    ${S.rmShAll ? `<div class="rmsh">なかま</div>${shop('なかま')}<div class="rmsh">家具</div>${shop('家具')}<div class="rmsh">ごちそう（その日だけ部屋に出ます）</div>${shop('ごちそう')}<div class="rmsh">おでかけ（はがきが壁に飾られます。出かけている間は部屋にいません）</div>${shop('おでかけ')}
    <div class="rmsh">もようがえ（壁と床の色。買った色はいつでも切り替えられます）</div>${shop('もようがえ')}
    ${c.wall || c.floor ? `<div class="row" style="gap:6px;margin-top:8px">${c.wall ? '<button class="btn sm" data-act="rmDeco" data-id="w_">はじめの壁にもどす</button>' : ''}${c.floor ? '<button class="btn sm" data-act="rmDeco" data-id="f_">はじめの床にもどす</button>' : ''}</div>` : ''}
    <div class="rmsh">家具の色（ベッド・本棚・テーブル・机・ランプ・ラグ・カーテンの色が変わります。買った色はいつでも切り替えられます）</div>${shop('いろ')}
    ${c.fcol ? '<div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-act="rmDeco" data-id="c_">はじめの色にもどす</button></div>' : ''}` : ''}</div></div>
  ${hist.length ? `<div class="card"><div class="pad"><h3 class="rmh">ポイントの記録</h3>${hist.map(r => `<div class="rmhr"><span>${md(r.d)} ${esc(r.name)}${r.s < 0 && r.auto ? '<small class="muted">（おまかせ）</small>' : ''}</span><b class="num ${r.s < 0 ? 'neg' : ''}">${r.s > 0 ? '+' : '−'}${r.p}</b></div>`).join('')}</div></div>` : ''}
  </section>`;
};
function rmEditSheet() {
  const c = rmCfg();
  openSheet(`<h2>箱庭の設定<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="card" style="margin:0 0 12px"><div class="pad"><div class="f2"><label class="f"><span>ドラゴンの名前</span><input id="rmName" value="${esc(c.name)}" maxlength="12"></label><label class="f"><span>トラの名前${rmOwn('tiger') ? '' : '（まだ来ていない）'}</span><input id="rmName2" value="${esc(c.name2)}" maxlength="12"></label></div></div></div>
  <div class="card" style="margin:0"><div class="pad"><div style="font-weight:700;margin-bottom:8px">自分のタスク</div>
    <div id="rmRows">${c.tasks.map(x => `<div class="rmer" data-id="${esc(x.id)}"><input class="rmen" value="${esc(x.name)}" maxlength="30" aria-label="タスク名"><input class="rmep" type="number" min="1" max="500" inputmode="numeric" value="${x.pts}" aria-label="ポイント"><span class="muted">pt</span><button class="icb" data-act="rmRowDel" aria-label="削除">${IC.trash}</button></div>`).join('')}</div>
    <button class="btn" data-act="rmRowAdd" style="margin-top:6px">${IC.plus}タスクを追加</button>
    <div class="row" style="margin-top:12px"><button class="btn pri" data-act="rmSave">${IC.check}保存</button></div>
    <p class="muted" style="margin-top:8px;font-size:12px">タスクは1日1回ずつ。記録から自動で付くもの（筋トレ・睡眠・体重・歩数・英単語・ふりかえり・昨日の支出・週末のイベント）は固定です。</p></div></div>`);
}
Object.assign(ACT, {
  rmDo: el => {
    const id = el.dataset.id, t = today(), k = `rm:x:${t}:${id}`, x = rmCfg().tasks.find(a => a.id === id);
    if (!x) return;
    const ex = get('health', k);
    if (ex) { if (rmBal() - ex.p < 0) return toast('もう使ったポイントなので取り消せません'); del('health', k); render(); return; }
    put('health', { id: k, t: 'rmx', d: t, tid: id, name: x.name, p: x.pts, at: Date.now() }); render();
    if (typeof document !== 'undefined') { rmFloat(document.querySelector(`[data-act="rmDo"][data-id="${typeof CSS !== "undefined" && CSS.escape ? CSS.escape(id) : id}"]`), x.pts); rmFloat(document.querySelector('.rmbal b'), x.pts); }
  },
  rmBuy: el => { const it = RM_SHOP.find(i => i.id === el.dataset.id); if (it && rmBuy(it)) {
    if (RM_DECO[it.id]) put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', [RM_DECO[it.id].k]: it.id });
    if (it.cat === 'ごちそう') rmCeleQ('eat', { item: it.id }); else if (it.cat === 'おでかけ') { const a = rmAway(); if (a) toast(`${rmWho()}は${a.place}へ出かけました。${rmBack(a.until)}帰ってきます`); } else if (it.id !== 'tiger') toast(`「${it.name}」を買いました`);
    render(); } else toast('ポイントが足りません'); },
  rmDeco: el => { const id = el.dataset.id, k = ({ w: 'wall', f: 'floor', c: 'fcol' })[id[0]]; if (id.length > 2 && !rmOwn(id)) return; put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', [k]: id.length > 2 ? id : '' }); render(); },
  rmBgm: el => { const v = el.dataset.v; put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', bgm: v === 'off' ? '' : v }); if (v === 'off') rmBgmStop(); else rmBgmStart(v); render(); },
  rmWear: () => { put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', wear: rmCfg().wear === false }); render(); },
  rmFsea: () => { put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', fsea: rmCfg().fsea === false }); render(); },
  rmAlb: el => rmAlbSheet(el.dataset.w, +el.dataset.i),
  ordOpen: () => { orderSheet(); if (useOn()) render(); },
  ordBy: el => { if (el.dataset.v === 'own') localStorage.setItem('hm_ordby', 'own'); else localStorage.removeItem('hm_ordby'); orderSheet(); render(); },
  useClr: () => { if (!confirm('開いた回数を消して、数え直しますか？（自分の並びは変わりません）')) return; localStorage.removeItem('hm_use'); orderSheet(); render(); toast('数え直します'); },
  ordMv: el => { const ids = tileOrder(), i = ids.indexOf(el.dataset.k), j = i + +el.dataset.d; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; put('health', { id: 'cfg:order', ids }); orderSheet(); render();
    const b = document.querySelector(`.ordl [data-k="${el.dataset.k}"][data-d="${el.dataset.d}"]`); if (b && !b.disabled) b.focus(); else { const o = document.querySelector(`.ordl [data-k="${el.dataset.k}"]:not([disabled])`); if (o) o.focus(); } },
  ordReset: () => { if (get('health', 'cfg:order')) del('health', 'cfg:order'); orderSheet(); render(); toast('はじめの並びにもどしました'); },
  rbuy: el => { const box = el.closest('.rbuy'), key = box.dataset.key, id = 'rbuy:' + key, r = get('food', id) || { id }, on = { ...(r.on || {}) }, k = el.dataset.k;
    if (on[k]) delete on[k]; else on[k] = 1; put('food', { ...r, id, on });
    el.classList.toggle('on', !!on[k]); el.setAttribute('aria-pressed', !!on[k]);
    const all = box.querySelectorAll('.rbi'), left = [...all].filter(b => !b.classList.contains('on')).length, n = box.querySelector('.rbn'); if (n) n.textContent = `買うもの ${left}/${all.length}`; },
  rbuyClr: el => { const box = el.closest('.rbuy'), id = 'rbuy:' + box.dataset.key; if (get('food', id)) put('food', { ...get('food', id), on: {} });
    box.querySelectorAll('.rbi').forEach(b => { b.classList.remove('on'); b.setAttribute('aria-pressed', 'false'); }); const n = box.querySelector('.rbn'), all = box.querySelectorAll('.rbi'); if (n) n.textContent = `買うもの ${all.length}/${all.length}`; },
  rbuyCopy: async el => { const box = el.closest('.rbuy'), xs = [...box.querySelectorAll('.rbi:not(.on) span:not(.rck)')].map(x => '・' + x.textContent.trim());
    if (!xs.length) return toast('買うものはありません');
    const tx = `買い物リスト（${box.dataset.name}）\n${xs.join('\n')}`;
    try { await navigator.clipboard.writeText(tx); toast('買うものをコピーしました'); } catch (e) { toast('コピーできませんでした'); } },
  rmXv: () => { put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', xv: rmCfg().xv === false }); render(); },
  rmSnd: () => { const on = rmCfg().sound === false; put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', sound: on }); render(); if (on) rmCry('d'); },
  rmPoke: el => {
    if (S.rmLay) return;
    const w = el.dataset.w, sl = el.dataset.sl === '1';
    if (!rmCalm()) { el.classList.remove('hop', 'wig'); void el.getBoundingClientRect(); el.classList.add(sl || w === 'e' ? 'wig' : 'hop'); setTimeout(() => el.classList.remove('hop', 'wig'), 750); }
    const W = w === 'e' ? ['コトコト…', 'カタッ'] : sl ? ['すやすや…', 'むにゃ…'] : w === 'd' ? ['キュウ！', 'キュルル！', 'キュッ！'] : w === 't' ? ['ガウ！', 'ガウガウ！', 'ニャウ！'] : ['キュウ！ガウ！', 'キュッ！ガウッ！'];
    rmBubble(+el.dataset.x || 180, +el.dataset.y || 120, W[Math.floor(Math.random() * W.length)]);
    if (!sl) rmCry(w);
  },
  rmLayGo: () => { S.rmLay = true; render(); const sc = document.querySelector('.rmscene'); if (sc && sc.scrollIntoView) sc.scrollIntoView({ block: 'nearest' }); },
  rmLayEnd: () => { S.rmLay = false; render(); },
  rmLayReset: () => { if (!Object.keys(rmLay()).length) return; if (!confirm('家具を元の位置にもどしますか？')) return; put('health', { id: 'rm:lay', t: 'rmlay', o: {} }); render(); },
  rmReplay: el => rmCeleQ(el.dataset.k === 'tiger' ? 'tiger' : 'hatch'),
  rmShAll: () => { S.rmShAll = !S.rmShAll; render(); },
  rmAutoT: el => { put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', auto: el.checked }); render(); },
  rmEdit: () => rmEditSheet(),
  rmRowDel: el => el.closest('.rmer').remove(),
  rmRowAdd: () => { $('#rmRows').insertAdjacentHTML('beforeend', `<div class="rmer" data-id="${uid('t')}"><input class="rmen" value="" maxlength="30" placeholder="例 ストレッチ" aria-label="タスク名"><input class="rmep" type="number" min="1" max="500" inputmode="numeric" value="10" aria-label="ポイント"><span class="muted">pt</span><button class="icb" data-act="rmRowDel" aria-label="削除">${IC.trash}</button></div>`); },
  rmSave: () => {
    const tasks = $$('#rmRows .rmer').map(r => ({ id: r.dataset.id, name: r.querySelector('.rmen').value.trim().slice(0, 30), pts: Math.max(1, Math.min(500, Math.round(+r.querySelector('.rmep').value) || 10)) })).filter(x => x.name).slice(0, 20);
    put('health', { ...rmCfg(), id: 'rm:cfg', t: 'rmcfg', name: ($('#rmName').value.trim() || 'リュウ').slice(0, 12), name2: ($('#rmName2').value.trim() || 'タイガ').slice(0, 12), tasks });
    closeSheet(); render(); toast('保存しました');
  },
});

let inT;
document.addEventListener('input', e => {
  const k = e.target.dataset.on;
  if (k === 'gmapPaste') { const p = parseGmap(e.target.value); if (p) { S.edit = p; posInfo(); } return; }
  if (k === 'pplq') { S.pplq = e.target.value; clearTimeout(inT); inT = setTimeout(updPpl, 200); return; }
  if (k === 'memq') { S.memq = e.target.value; clearTimeout(inT); inT = setTimeout(updMem, 200); return; }
  if (k === 'gq') { S.gq = e.target.value; S.srAll = ''; clearTimeout(inT); inT = setTimeout(updSrch, 200); return; }
  if (k) {
    const set = { shopQ: v => S.shopQ = v, foodQ: v => S.foodQ = v, tvQ: v => S.tv.q = v }[k];
    if (set) { set(e.target.value); clearTimeout(inT); inT = setTimeout(() => { render(); const i = $(`[data-on="${k}"]`); if (i) { i.focus(); i.setSelectionRange(i.value.length, i.value.length); } }, 250); }
  }
});
document.addEventListener('change', e => {
  if (e.target.dataset.buy) { put('food', { id: e.target.dataset.buy, on: e.target.checked, q: e.target.dataset.q || '' }); const sm = e.target.closest('.ck')?.querySelector('.bn.ch'); if (sm) sm.remove(); const l = e.target.closest('.ck'); if (l) l.classList.toggle('on', e.target.checked); const n = $$('[data-buy]').length, g = $$('[data-buy]:checked').length; const h = $('#buyHd h3'); if (h) h.textContent = `買い物リスト ${g}/${n}`; const pb = $('#buyPb i'); if (pb) pb.style.width = g / n * 100 + '%'; tkLeftN(); return; }
  if (e.target.dataset.padd) { const a = get('food', e.target.dataset.padd); if (a) put('food', { ...a, on: e.target.checked }); render(); return; }
  if (e.target.dataset.meal != null) { put('food', { id: `meal:${weekStart()}:${e.target.dataset.meal}`, on: e.target.checked }); render(); return; }
  if (e.target.name === 'cat' && e.target.form && e.target.form.id === 'placeForm') { const g = $('#placeGenre'); if (g) g.innerHTML = genreOpts(e.target.value, ''); return; }
  if (e.target.name === 'muse-type') { S.museType = e.target.value; location.hash = 'muse?type=' + e.target.value; return; }
  if (e.target.dataset.actDate === 'hDay') { const d = e.target.value; S.hday = d && d < today() ? d : null; render(); return; }
  if (e.target.dataset.catOld != null) { renameCat(e.target.dataset.catOld, e.target.value); catSheet(); if (route() === 'kakei') render(); return; }
  if (e.target.dataset.nutwarn != null) { put('food', { id: 'cfg:nutwarn', on: e.target.checked }); render(); return; }
  if (e.target.dataset.gym) { gymSet(e.target.dataset.gym, e.target.dataset.f, e.target.value); return; }
  if (e.target.dataset.sl) { setSleep(hDay(), e.target.dataset.sl, e.target.value); render(); return; }
  const k = e.target.dataset.h;
  if (k) { const v = e.target.value === '' ? '' : Number(e.target.value); setHealth(k, v); render(); }
});
document.addEventListener('submit', async e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'gsForm') { $('#gsGo').click(); return; }
  if (f.id === 'propForm') { const id = propSave(f.elements.url.value, f.elements.note.value, f.elements.dest.value, f.elements.who ? f.elements.who.value : ''); if (id) { f.reset(); render(); } return; }
  if (f.id === 'priceForm') {
    const p = parseYen(f.elements.p.value), d = /^\d{4}-\d{2}-\d{2}$/.test(f.elements.d.value) ? f.elements.d.value : today();
    if (!(p > 0)) return toast('価格を数字で入れてください');
    savePrice(f.dataset.id, p, d); priceSheet(f.dataset.id); render(); toast('価格を記録しました'); return;
  }
  if (f.id === 'saleForm') {
    const e = String(f.elements.end.value || ''), end = /^\d{4}-\d{2}-\d{2}$/.test(e) ? e : '';
    if (end && end < today()) return toast('終了日がもう過ぎています');
    saveSale(f.dataset.id, end, f.elements.note.value); priceSheet(f.dataset.id); render(); toast(end ? `セール終了日を ${md(end)} にしました` : 'セール終了日を消しました'); return;
  }
  if (f.id === 'kkForm') { kkLinkSubmit(f); return; }
  if (f.id === 'budForm') {
    const raw = String(f.elements.v.value || '').trim(), v = raw ? parseYen(raw) : 0;
    if (raw && !(v > 0)) return toast('金額を数字で入れてください');
    const seg = f.dataset.seg === 'w' ? 'w' : 'm', b = { ...shopBud() };
    if (v) b[seg] = v; else delete b[seg];
    put('shop', b); closeSheet(); render(); toast(v ? '予算の上限を保存しました' : '予算の上限をなくしました'); return;
  }
  if (f.id === 'expForm') {
    const o = Object.fromEntries(new FormData(f)), ex = f.dataset.id ? get('shop', f.dataset.id) : null;
    if (!o.name.trim()) return toast('内容を入れてください');
    const amt = parseYen(o.amt);
    put('shop', { ...(ex || {}), id: ex ? ex.id : uid('exp'), t: 'exp', d: /^\d{4}-\d{2}-\d{2}$/.test(o.d) ? o.d : today(), name: o.name.trim().slice(0, 200), amt, cat: o.cat && (expCats().includes(o.cat) || (ex && ex.cat === o.cat)) ? o.cat : 'その他', memo: o.memo.trim().slice(0, 300), est: ex && ex.amt !== amt ? 0 : (ex ? ex.est : 0), from: ex ? ex.from || 'hand' : 'hand' });
    S.km = ym(/^\d{4}-\d{2}/.test(o.d) ? o.d : today()); closeSheet(); render(); toast('保存しました'); kkSoon();
  } else if (f.id === 'itemForm') {
    const o = clean(Object.fromEntries(new FormData(f)));
    if (!o.name) return toast('商品名を入れてください');
    saveItem(o, f.dataset.id); closeSheet(); render(); toast('保存しました');
  } else if (f.id === 'placeForm') {
    const o = Object.fromEntries(new FormData(f));
    if (!o.name.trim()) return toast('名前を入れてください');
    const ex = f.dataset.id ? get('travel', f.dataset.id) : null;
    const rec = { ...(ex || {}), id: ex ? ex.id : uid('p'), name: o.name.trim(), list: o.list, cat: o.cat, genre: (subsOf(o.cat) || []).some(g => g.k === o.genre) ? o.genre : '', addr: o.addr.trim(), gmap: o.gmap.trim(), memo: o.memo.trim(), url: o.url.trim(),
      tags: o.tags.split(/[、,，\s#]+/).map(s => s.trim()).filter(Boolean), lat: S.edit.lat, lng: S.edit.lng, at: ex ? ex.at : Date.now() };
    rec.pref = await prefOf(rec.lat, rec.lng, rec.addr) || (ex && ex.pref) || 0;
    put('travel', rec); closeSheet(); render(); toast('保存しました');
  } else if (f.id === 'grok-form') {
    const o = Object.fromEntries(new FormData(f)), d = /^\d{4}-\d{2}-\d{2}$/.test(String(o.d || '').trim()) ? String(o.d).trim() : today();
    const meme = String(o.meme || '').trim(), cos = String(o.cos || '').trim(), src = String(o.src || '').trim();
    if (!meme && !cos) { $('#grok-result').textContent = '保存できません：memecoinか会社のどちらかを入れてください'; return toast('memecoinか会社を入れてください'); }
    const txt = [`Grok朝レポート ${d}`, '■memecoinスキャン（ペーパートレード）', meme.replace(/[|｜]/g, '／'), '■Xで話題の日本企業', cos, '■情報源と取得時刻', src.replace(/[|｜]/g, '／')].filter(x => x !== '').join('\n').slice(0, 8000);
    const id = 'grk:' + d, ex = get('health', id);
    put('health', { ...(ex || {}), id, t: 'grk', d, txt, at: Date.now() });
    recs('health').filter(r => r.t === 'grk').sort((a, b) => String(b.d).localeCompare(String(a.d))).slice(30).forEach(r => del('health', r.id));   // 30日分だけ残す
    ['grok-meme', 'grok-companies', 'grok-sources'].forEach(k => { const e = $('#' + k); if (e) e.value = ''; });
    const n = grkCos(txt).length; $('#grok-result').textContent = `保存しました：${d} のレポート（会社 ${n}社）${ex ? '・同じ日のレポートを上書き' : ''}`; toast('保存しました');
  } else if (f.id === 'muse-form') {
    const o = clean(Object.fromEntries(new FormData(f)));
    if (!o.name) { const r = $('#muse-result'); r.dataset.status = 'error'; r.textContent = 'エラー：商品名が空です'; return; }
    const upd = saveItem(o) ? 1 : 0;
    f.reset(); $('#muse-source').value = LAB;
    museSaved(1, upd);
  } else if (f.id === 'muse-place-form') {
    const o = cleanPlace(Object.fromEntries(new FormData(f)), f.dataset.type);
    if (!o.name) { const r = $('#muse-result'); r.dataset.status = 'error'; r.textContent = 'エラー：名前が空です'; return; }
    const { rec, upd } = savePlace(o);
    f.reset(); $('#muse-place-category').value = f.dataset.type === 'food' ? '飲食' : '観光';
    museSaved(1, upd ? 1 : 0, [rec.id]);
  } else if (f.id === 'muse-place-bulk-form') {
    const r = $('#muse-result');
    let items;
    try { items = parsePlaceBulk(f.bulk.value); } catch (err) { r.dataset.status = 'error'; r.textContent = 'エラー：JSONとして読めませんでした（' + err.message + '）'; return; }
    const src = f.src.value.trim();
    items = items.map(o => cleanPlace({ ...o, src: o.src || src }, f.dataset.type)).filter(o => o.name);
    if (!items.length) { r.dataset.status = 'error'; r.textContent = 'エラー：登録できる行がありません（1行に1件、先頭に名前）'; return; }
    let upd = 0; const ids = items.map(o => { const x = savePlace(o); if (x.upd) upd++; return x.rec.id; });
    f.bulk.value = '';
    museSaved(items.length, upd, ids);
  } else if (f.id === 'muse-weight-form') {
    const o = Object.fromEntries(new FormData(f)), r = $('#muse-result');
    const d = /^\d{4}-\d{2}-\d{2}$/.test(o.date) && o.date <= today() ? o.date : today();
    if (!saveWeight(d, o.weight, o.src)) { r.dataset.status = 'error'; r.textContent = 'エラー：体重を数字で入れてください（20〜200kg）'; return; }
    f.weight.value = ''; museSaved(1, 0);
  } else if (f.id === 'muse-weight-bulk-form') {
    const r = $('#muse-result'); let rows;
    try { rows = parseWeightBulk(f.bulk.value); } catch (err) { r.dataset.status = 'error'; r.textContent = 'エラー：JSONとして読めませんでした（' + err.message + '）'; return; }
    const ok = rows.filter(o => o.d && o.d <= today() && saveWeight(o.d, o.w, o.src));
    if (!ok.length) { r.dataset.status = 'error'; r.textContent = 'エラー：登録できる行がありません（1行に「日付 | 体重」）'; return; }
    f.bulk.value = ''; museSaved(ok.length, 0);
  } else if (f.id === 'muse-deal-bulk-form') {
    tkMuseSave(f);
  } else if (f.id === 'muse-recipe-form') {
    const o = cleanRecipe(Object.fromEntries(new FormData(f)));
    if (!o.name) { const r = $('#muse-result'); r.dataset.status = 'error'; r.textContent = 'エラー：料理名が空です'; return; }
    const upd = saveRecipe(o) ? 1 : 0, src = f.src.value;
    f.reset(); f.src.value = src;
    museSaved(1, upd);
  } else if (f.id === 'muse-recipe-bulk-form') {
    const r = $('#muse-result');
    let items;
    try { items = parseRecipeBulk(f.bulk.value); } catch (err) { r.dataset.status = 'error'; r.textContent = 'エラー：JSONとして読めませんでした（' + err.message + '）'; return; }
    const src = f.src.value.trim();
    items = items.map(o => cleanRecipe({ ...o, src: o.src || o.source || src })).filter(o => o.name);
    if (!items.length) { r.dataset.status = 'error'; r.textContent = 'エラー：登録できる行がありません（1行に1件、先頭に料理名）'; return; }
    let upd = 0; items.forEach(o => { if (saveRecipe(o)) upd++; });
    f.bulk.value = '';
    museSaved(items.length, upd);
  } else if (f.id === 'muse-bulk-form') {
    const r = $('#muse-result');
    let items;
    try { items = parseBulk(f.bulk.value); } catch (err) { r.dataset.status = 'error'; r.textContent = 'エラー：JSONとして読めませんでした（' + err.message + '）'; return; }
    const src = f.src.value.trim() || LAB;
    items = items.map(o => clean({ ...o, src: o.src || src })).filter(o => o.name);
    if (!items.length) { r.dataset.status = 'error'; r.textContent = 'エラー：登録できる行がありません（1行に1件、先頭に商品名）'; return; }
    let upd = 0; items.forEach(o => { if (saveItem(o)) upd++; });
    f.bulk.value = '';
    museSaved(items.length, upd);
  }
});

/* ===== 教養（日替わり：ことば・名画・鉱物・世界の街かど・今月の花・七十二候）。
   画像は英語版ウィキペディアの記事の代表画像（自由に使えるものだけ）を Wikimedia Commons から読み、作者とライセンスを出す。
   お気に入りと「日記に残す」は健康データに ky: で始まるIDで入れる（日付IDではないので他の画面の集計には入らない） ===== */
// 小倉百人一首（本文はウィキソース「小倉百人一首」の表記。作者・出典もそこから）
const KY_UTA = `秋の田の かりほの庵の とまをあらみ わが衣手は 露にぬれつつ|天智天皇|後撰集
春過ぎて 夏来にけらし 白妙の 衣ほすてふ 天の香具山|持統天皇|新古今集
足引きの 山鳥の尾の しだり尾の ながながし夜を ひとりかもねむ|柿本人麿|拾遺集
田子の浦に 打出でてみれば 白妙の ふじの高嶺に 雪は降りつつ|山部赤人|新古今集
奥山に 紅葉ふみ分け なく鹿の 聲きく時ぞ 秋は悲しき|猿丸太夫|古今集
かさゝぎの 渡せる橋に おく霜の しろきを見れば 夜ぞふけにける|中納言家持|新古今集
天の原 ふりさけ見れば 春日なる みかさの山に 出でし月かも|阿倍仲麻呂|古今集
わが庵は 都のたつみ しかぞ住む 世をうぢ山と 人はいふなり|喜撰法師|古今集
花の色は 移りにけりな 徒に 我が身世にふる ながめせしまに|小野小町|古今集
これや此の 行くも帰るも 別かれては 知るも知らぬも 逢坂の関|蝉丸|後撰集
わたの原 八十島かけて 漕ぎ出でぬと 人にはつげよ あまの釣舟|参議篁|古今集
天つ風 雲のかよひぢ 吹きとぢよ をとめの姿 しばし留めむ|僧正遍昭|古今集
筑波嶺の 峯より落つる みなの川 戀ぞつもりて 淵となりぬる|陽成院|後撰集
陸奥の しのぶもぢずり 誰故に みだれ初めにし 我ならなくに|河原左大臣|古今集
君がため 春の野に出でて 若菜つむ わが衣手に 雪は降りつつ|光孝天皇|古今集
立別れ いなばの山の 嶺におふる まつとし聞かば 今帰り来む|中納言行平|古今集
ちはやぶる 神代も聞かず 龍田川 から紅に 水くくるとは|在原業平朝臣|古今集
住の江の 岸に寄る浪 よるさへや 夢の通ひ路 人目よくらむ|藤原敏行朝臣|古今集
難波潟 短き葦の ふしのまも あはで此の世を すぐしてよとや|伊勢|新古今集
侘びぬれば 今はた同じ 難波なる 身をつくしても 逢はむとぞ思ふ|元良親王|後撰集
今来むと いひしばかりに 長月の 有明の月を 待ち出でつるかな|素性法師|古今集
吹くからに 秋の草木の しをるれば むべ山風を あらしといふらむ|文屋康秀|古今集
月見れば 千々に物こそ 悲しけれ わが身ひとつの 秋にはあらねど|大江千里|古今集
此の度は 幣もとりあへず 手向山 紅葉の錦 神のまにまに|菅家|古今集
名にしおはば 逢坂山の さねかづら 人にしられで くるよしもがな|三条右大臣|後撰集
小倉山 峯のもみぢ葉 心あらば 今ひとたびの みゆき待たなむ|貞信公|拾遺集
みかの原 わきて流るる 泉川 いつみきとてか 戀しかるらむ|中納言兼輔|新古今集
山里は 冬ぞ寂しさ まさりける 人目も草も かれぬと思へば|源宗行朝臣|古今集
心あてに 折らばや折らむ 初霜の 置きまどはせる 白菊の花|凡河内躬恒|古今集
有明の つれなく見えし 別れより 暁ばかり 憂きものはなし|壬生忠岑|古今集
朝ぼらけ 有明の月と 見るまでに 吉野の里に 降れる白雪|坂上是則|古今集
山がはに 風のかけたる しがらみは 流れもあへぬ 紅葉なりけり|春道列樹|古今集
久方の 光のどけき 春の日に しづごころなく 花の散るらむ|紀友則|古今集
誰をかも 知る人にせむ 高砂の 松も昔の 友ならなくに|藤原興風|古今集
人はいさ 心もしらず ふるさとは 花ぞ昔の 香ににほひける|紀貫之|古今集
夏の夜は まだ宵ながら あけぬるを 雲のいづこに 月宿るらむ|清原深養父|古今集
白露に 風の吹きしく 秋の野は つらぬきとめぬ 玉ぞ散りける|文屋朝康|後撰集
忘らるる 身をば思はず 誓ひてし 人の命の 惜しくもあるかな|右近|拾遺集
浅茅生の 小野の篠原 しのぶれど あまりてなどか 人の戀しき|参議等|後撰集
忍ぶれど 色に出にけり 我が戀は ものや思ふと 人の問ふまで|平兼盛|拾遺集
戀すてふ わが名はまだき 立ちにけり 人知れずこそ 思ひそめしか|壬生忠見|拾遺集
契りきな かたみに袖を しぼりつつ 末の松山 浪こさじとは|清原元輔|後拾遺集
逢ひみての 後の心に くらぶれば 昔はものを 思はざりけり|権中納言敦忠|拾遺集
逢ふことの 絶えてしなくば なかなかに 人をも身をも 恨みざらまし|中納言朝忠|拾遺集
哀れとも いふべき人は おもほえで 身のいたづらに なりぬべきかな|謙徳公|拾遺集
由良の戸を わたる舟人 楫をたえ 行方もしらぬ 戀の道かな|曽根好忠|新古今集
八重葎 しげれる宿の さびしきに 人こそ見えね 秋はきにけり|恵慶法師|拾遺集
風をいたみ 岩うつ浪の おのれのみ 砕けてものを 思ふ頃かな|源重之|詞花集
御垣守 衛士のたく火の 夜はもえ 晝は消えつつ ものをこそ思へ|大中臣能宣朝臣|詞花集
君がため 惜しからざりし 命さへ 長くもがなと 思ひけるかな|藤原義孝|後拾遺集
かくとだに えやはいぶきの さしも草 さしも知らじな もゆる思ひを|藤原実方朝臣|後拾遺集
明けぬれば くるるものとは 知りながら なほ恨めしき 朝ぼらけかな|藤原道信朝臣|後拾遺集
嘆きつつ 獨りぬる夜の 明くるまは いかに久しき ものとかは知る|右大将道綱母|拾遺集
忘れじの 行末までは 難ければ 今日を限りの 命ともがな|儀同三司母|新古今集
瀧の音は たえて久しく なりぬれど 名こそ流れて なほ聞えけれ|大納言公任|千載集
あらざらむ 此の世のほかの 思ひ出に 今一たびの 逢ふこともがな|和泉式部|後拾遺集
廻り逢ひて 見しやそれとも わかぬまに 雲がくれにし 夜半の月かな|紫式部|新古今集
有馬山 ゐなのささ原 風吹けば いでそよ人を 忘れやはする|大貮三位|後拾遺集
やすらはで 寝なましものを 小夜更けて 傾くまでの 月を見しかな|赤染衛門|後拾遺集
大江山 いくのの道の 遠ければ まだふみも見ず 天の橋立|小式部内侍|金葉集
古への 奈良の都の 八重ざくら 今日九重に 匂ひぬるかな|伊勢大輔|詞花集
夜をこめて 鳥のそら音は はかるとも 世に逢坂の 関はゆるさじ|清少納言|後拾遺集
今はただ 思ひ絶えなむ とばかりを 人づてならで 言ふよしもがな|左京大夫道雅|後拾遺集
朝ぼらけ 宇治の川霧 絶えだえに あらはれ渡る 瀬々の網代木|権中納言定頼|千載集
恨み侘び ほさぬ袖だに あるものを 戀に朽ちなむ 名こそ惜しけれ|相模|後拾遺集
諸共に あはれと思へ 山ざくら 花よりほかに 知る人もなし|大僧正行尊|金葉集
春の夜の 夢ばかりなる 手枕に かひなく立たむ 名こそ惜しけれ|周防内侍|千載集
心にも あらで憂世に ながらへば 戀しかるべき 夜半の月かな|三条院|後拾遺集
嵐ふく 三室の山の もみぢ葉は 龍田の川の 錦なりけり|能因法師|後拾遺集
寂しさに 宿を立ち出でて 眺むれば いづくも同じ 秋の夕暮|良暹法師|後拾遺集
夕されば 門田の稲葉 おとづれて あしのまろやに 秋風ぞ吹く|大納言経信|金葉集
音に聞く 高師の濱の あだ浪は かけじや袖の ぬれもこそすれ|祐子内親王家紀伊|金葉集
高砂の 尾の上の桜 咲きにけり 外山の霞 立たずもあらなむ|権中納言匡房|後拾遺集
うかりける 人を初瀬の 山おろし はげしかれとは 祈らぬものを|源俊頼朝臣|千載集
契りおきし させもが露を 命にて あはれ今年の 秋も去ぬめり|藤原基俊|千載集
わたの原 漕ぎ出でて見れば 久方の 雲居にまがふ 沖つ白浪|法性寺入道前関白太政大臣|詞花集
瀬を早み 岩にせかるる 瀧川の われても末に 逢はむとぞ思ふ|崇徳院|詞花集
淡路島 かよふ千鳥の 鳴く声に いくよ寝覚めぬ 須磨の関守|源兼昌|金葉集
秋風に たなびく雲の 絶間より もれ出づる月の 影のさやけさ|左京大夫顕輔|新古今集
ながからむ 心も知らず 黒髪の みだれて今朝は ものをこそ思へ|待賢門院堀河|千載集
ほととぎす 鳴きつる方を 眺むれば ただ有明の 月ぞ残れる|後徳大寺左大臣|千載集
思ひわび さても命は あるものを 憂きに堪へぬは 涙なりけり|道因法師|千載集
世の中よ 道こそなけれ 思ひ入る 山の奥にも 鹿ぞなくなる|皇太后宮大夫俊成|千載集
ながらへば また此の頃や しのばれむ 憂しと見し世ぞ 今は戀しき|藤原清輔朝臣|新古今集
夜もすがら もの思ふ頃は 明けやらで ねやのひまさへ つれなかりけり|俊恵法師|千載集
嘆けとて 月やはものを 思はする かこち顔なる わが涙かな|西行法師|千載集
村雨の 露もまだひぬ 槙の葉に 霧立ちのぼる 秋の夕暮|寂蓮法師|新古今集
難波江の あしのかりねの 一夜ゆゑ みをつくしてや 戀ひわたるべき|皇嘉門院別当|千載集
玉の緒よ たえなば絶えね ながらへば 忍ぶることの 弱りもぞする|式子内親王|新古今集
見せばやな 雄島のあまの 袖だにも 濡れにぞ濡れし 色はかはらず|殷富門院大輔|千載集
きりぎりす なくや霜夜の さむしろに 衣かたしき 獨りかも寝む|後京極摂政前太政大臣|新古今集
わが袖は 汐干に見えぬ 沖の石の 人こそ知らね 乾く間もなし|二条院讃岐|千載集
世の中は 常にもがもな 渚こぐ 海士の小舟の 綱手かなしも|鎌倉右大臣|新勅撰集
みよし野の 山の秋風 小夜更けて 故郷寒く 衣うつなり|参議雅経|新古今集
おほけなく うき世の民に おほふかな 我が立つ杣に 墨染の袖|前大僧正慈圓|千載集
花さそふ あらしの庭の 雪ならで ふりゆくものは 我が身なりけり|入道前太政大臣|新勅撰集
来ぬ人を 松帆の浦の 夕なぎに 焼くや藻塩の 身もこがれつつ|権中納言定家|新勅撰集
風そよぐ 楢の小川の 夕ぐれは みそぎぞ夏の しるしなりける|従二位家隆|新勅撰集
人もをし 人もうらめし あぢきなく 世を思ふ故に もの思ふ身は|後鳥羽院|続後撰集
百敷や 古き軒端の しのぶにも なほあまりある 昔なりけり|順徳院|続後撰集`.split('\n').map((s, i) => { const [t, a, src] = s.split('|'); return { k: 'uta' + (i + 1), t, a, src: `『小倉百人一首』${i + 1}番（${src}）` }; });
// 名高い古典の書き出し（本文は確かめたものだけ）
const KY_PROSE = [];
const KY_WORDS = () => [...KY_PROSE, ...KY_UTA];
// 名画：[英語版ウィキペディアの記事名, 題, 作者, 年, 所蔵, ひとこと]
const KY_ART = [
  ['The Starry Night', '星月夜', 'フィンセント・ファン・ゴッホ', '1889年', 'ニューヨーク近代美術館', '療養していたサン＝レミの病院の窓から見た夜明け前の景色をもとに描いた。うねる空と糸杉が目をひく。'],
  ['The Great Wave off Kanagawa', '神奈川沖浪裏', '葛飾北斎', '1831年ごろ', '各地の美術館（木版画）', '「富嶽三十六景」の一枚。大波の向こうに小さく富士山が見える。'],
  ['Girl with a Pearl Earring', '真珠の耳飾りの少女', 'ヨハネス・フェルメール', '1665年ごろ', 'マウリッツハイス美術館（ハーグ）', '特定の人を描いた肖像ではなく、人物の顔を描く習作「トローニー」とされる。'],
  ['Mona Lisa', 'モナ・リザ', 'レオナルド・ダ・ヴィンチ', '1503〜1519年ごろ', 'ルーヴル美術館（パリ）', '輪郭をぼかして描く「スフマート」という技法で、やわらかな表情を出している。'],
  ['The Birth of Venus', 'ヴィーナスの誕生', 'サンドロ・ボッティチェリ', '1485年ごろ', 'ウフィツィ美術館（フィレンツェ）', '海から生まれた女神ヴィーナスが、貝に乗って岸へ運ばれる場面。'],
  ['The Night Watch', '夜警', 'レンブラント・ファン・レイン', '1642年', 'アムステルダム国立美術館', '市民の自警団の集団肖像画。後に表面が暗くなり、夜の場面と思われてこの名で呼ばれるようになった。'],
  ['Impression, Sunrise', '印象・日の出', 'クロード・モネ', '1872年', 'マルモッタン・モネ美術館（パリ）', 'ル・アーヴルの港の朝。この絵の題から「印象派」という呼び名が生まれた。'],
  ['A Sunday Afternoon on the Island of La Grande Jatte', 'グランド・ジャット島の日曜日の午後', 'ジョルジュ・スーラ', '1884〜1886年', 'シカゴ美術館', '小さな色の点を並べて描く「点描」で仕上げた大作。'],
  ['The Hay Wain', '干し草車', 'ジョン・コンスタブル', '1821年', 'ナショナル・ギャラリー（ロンドン）', 'イングランドの田園で、川を渡る荷車を描いた風景画。'],
  ['Wanderer above the Sea of Fog', '雲海の上の旅人', 'カスパー・ダーヴィト・フリードリヒ', '1818年ごろ', 'ハンブルク美術館', '岩の上に立つ人の後ろ姿と霧の山々。ドイツ・ロマン主義の代表作。'],
  ['Las Meninas', 'ラス・メニーナス（女官たち）', 'ディエゴ・ベラスケス', '1656年', 'プラド美術館（マドリード）', '王女と侍女たち、そして絵を描く画家自身が描きこまれている。'],
  ['The Milkmaid (Vermeer)', '牛乳を注ぐ女', 'ヨハネス・フェルメール', '1658年ごろ', 'アムステルダム国立美術館', '窓からの光の中で、台所の女性が牛乳を注ぐ一瞬を描いた。'],
  ['Café Terrace at Night', '夜のカフェテラス', 'フィンセント・ファン・ゴッホ', '1888年', 'クレラー・ミュラー美術館（オッテルロー）', 'アルルの夜の広場。黒を使わずに夜空を描いた作品として知られる。'],
  ['Bal du moulin de la Galette', 'ムーラン・ド・ラ・ギャレットの舞踏会', 'ピエール＝オーギュスト・ルノワール', '1876年', 'オルセー美術館（パリ）', 'モンマルトルの屋外のダンスホール。木もれ日が人々の上にゆれる。'],
  ['The Gleaners', '落穂拾い', 'ジャン＝フランソワ・ミレー', '1857年', 'オルセー美術館（パリ）', '刈り入れの後の畑で、落ちた麦の穂を拾う三人の農婦。'],
  ['Liberty Leading the People', '民衆を導く自由の女神', 'ウジェーヌ・ドラクロワ', '1830年', 'ルーヴル美術館（パリ）', '1830年のフランス七月革命を題材にした作品。'],
  ['The Kiss (Klimt)', '接吻', 'グスタフ・クリムト', '1907〜1908年', 'ベルヴェデーレ宮殿（ウィーン）', '金箔を使った「黄金の時代」を代表する作品。'],
  ['The Scream', '叫び', 'エドヴァルド・ムンク', '1893年', 'ノルウェー国立美術館（オスロ）', '夕焼けの空の下で耳をふさぐ人物。ムンクは同じ題で何点も作っている。'],
  ['The Fighting Temeraire', '戦艦テメレール号', 'J・M・W・ターナー', '1839年', 'ナショナル・ギャラリー（ロンドン）', '役目を終えた帆船が、蒸気の引き船に引かれて解体へ向かう夕暮れ。'],
  ['Arnolfini Portrait', 'アルノルフィーニ夫妻像', 'ヤン・ファン・エイク', '1434年', 'ナショナル・ギャラリー（ロンドン）', '奥の丸い鏡に、部屋の中の人物が小さく映りこんでいる。'],
  ['The Garden of Earthly Delights', '快楽の園', 'ヒエロニムス・ボス', '1490〜1510年ごろ', 'プラド美術館（マドリード）', '三枚つなぎの板絵。ふしぎな生き物や人々がびっしり描かれている。'],
  ['The School of Athens', 'アテネの学堂', 'ラファエロ・サンティ', '1509〜1511年', 'バチカン宮殿（ローマ）', '中央にプラトンとアリストテレス。古代の学者たちが一堂に集まる壁画。'],
  ['The Creation of Adam', 'アダムの創造', 'ミケランジェロ・ブオナローティ', '1512年ごろ', 'システィーナ礼拝堂（バチカン）', '天井画の一場面。神とアダムの指先が今にもふれそうになっている。'],
  ['The Hunters in the Snow', '雪中の狩人', 'ピーテル・ブリューゲル（父）', '1565年', '美術史美術館（ウィーン）', '冬の村へ帰る狩人たちと、凍った池で遊ぶ人々。季節の連作の一枚。'],
  ['Wheat Field with Cypresses', '糸杉のある麦畑', 'フィンセント・ファン・ゴッホ', '1889年', 'メトロポリタン美術館（ニューヨーク）ほか', 'サン＝レミで描いた夏の麦畑。ゴッホは同じ構図で何点か描いた。'],
  ['Fine Wind, Clear Morning', '凱風快晴', '葛飾北斎', '1831年ごろ', '各地の美術館（木版画）', '「赤富士」とも呼ばれる「富嶽三十六景」の一枚。'],
  ['Plum Park in Kameido', '亀戸梅屋舗', '歌川広重', '1857年', '各地の美術館（木版画）', '「名所江戸百景」の一枚。手前に大きく梅の枝を置く大胆な構図。'],
  ['Sudden Shower over Shin-Ōhashi bridge and Atake', '大はしあたけの夕立', '歌川広重', '1857年', '各地の美術館（木版画）', '「名所江戸百景」の一枚。ゴッホが油絵で模写したことでも知られる。'],
  ['The Swing (Fragonard)', 'ぶらんこ', 'ジャン・オノレ・フラゴナール', '1767年ごろ', 'ウォレス・コレクション（ロンドン）', 'ロココ時代の作品。ぶらんこから脱げた靴が宙に飛んでいる。'],
  ['Lady with an Ermine', '白貂を抱く貴婦人', 'レオナルド・ダ・ヴィンチ', '1489〜1491年ごろ', 'チャルトリスキ美術館（クラクフ）', 'ミラノの宮廷の女性が白い小動物を抱く肖像画。'],
];
// 鉱物：[記事名, 名前, 化学式, モース硬度, ひとこと]
const KY_STONE = [
  ['Quartz', '石英（水晶）', 'SiO₂', '7', '透明でよく結晶したものを水晶と呼ぶ。地球の表面にとても多い鉱物の一つ。'],
  ['Amethyst', 'アメシスト（紫水晶）', 'SiO₂', '7', '紫色の石英。鉄を少し含み、自然の放射線を受けて紫になるとされる。2月の誕生石。'],
  ['Malachite', 'マラカイト（孔雀石）', 'Cu₂CO₃(OH)₂', '3.5〜4', '緑のしま模様が特徴の銅の鉱物。昔は砕いて緑の絵の具にした。'],
  ['Azurite', 'アズライト（藍銅鉱）', 'Cu₃(CO₃)₂(OH)₂', '3.5〜4', '深い青の銅の鉱物。日本画の岩絵の具「群青」の原料。'],
  ['Fluorite', '蛍石', 'CaF₂', '4', '熱すると光ることから蛍石の名がついた。紫外線を当てると光るものも多い。'],
  ['Pyrite', '黄鉄鉱', 'FeS₂', '6〜6.5', '金色に光るのでまちがえられやすく、「愚か者の金」とも呼ばれる。'],
  ['Calcite', '方解石', 'CaCO₃', '3', '透明な結晶を通すと、向こうの文字が二重に見える。石灰岩や大理石のもと。'],
  ['Garnet', 'ガーネット（ざくろ石）', '種類によって異なる', '6.5〜7.5', '鉱物の仲間の名前。ざくろの実のような赤い粒から名がついた。1月の誕生石。'],
  ['Emerald', 'エメラルド', 'Be₃Al₂Si₆O₁₈', '7.5〜8', '緑色のベリル。少しのクロムやバナジウムで緑になる。5月の誕生石。'],
  ['Aquamarine (gem)', 'アクアマリン', 'Be₃Al₂Si₆O₁₈', '7.5〜8', '水色のベリル。名はラテン語の「海の水」から。3月の誕生石。'],
  ['Ruby', 'ルビー', 'Al₂O₃', '9', '赤いコランダム。クロムを含むと赤くなる。7月の誕生石。'],
  ['Sapphire', 'サファイア', 'Al₂O₃', '9', '赤以外のコランダムの宝石。青が有名だが、ほかの色もある。9月の誕生石。'],
  ['Diamond', 'ダイヤモンド', 'C', '10', '炭素だけでできた、天然でいちばん硬い鉱物。4月の誕生石。'],
  ['Opal', 'オパール', 'SiO₂·nH₂O', '5.5〜6.5', '水を含む石英の仲間。光の当たり方で虹色が浮かぶものがある。10月の誕生石。'],
  ['Turquoise', 'ターコイズ（トルコ石）', 'CuAl₆(PO₄)₄(OH)₈·4H₂O', '5〜6', '空色の銅の鉱物。トルコを通ってヨーロッパに伝わったのが名の由来。12月の誕生石。'],
  ['Lapis lazuli', 'ラピスラズリ', 'おもにラズライト', '5〜5.5', '青い岩石。砕いて作る絵の具ウルトラマリンは、フェルメールも使った。'],
  ['Rhodochrosite', 'インカローズ（菱マンガン鉱）', 'MnCO₃', '3.5〜4', 'ばら色のマンガンの鉱物。アルゼンチンのしま模様のものが有名。'],
  ['Topaz', 'トパーズ', 'Al₂SiO₄(F,OH)₂', '8', '黄色や青などがある。硬さの目安になるモース硬度8の基準の鉱物。11月の誕生石。'],
  ['Tourmaline', 'トルマリン', '種類によって異なる', '7〜7.5', '一つの結晶の中で色が変わるものもある。温めると電気をおびる。10月の誕生石。'],
  ['Jadeite', 'ひすい輝石', 'NaAlSi₂O₆', '6.5〜7', '日本の「国石」に選ばれたひすいのおもな鉱物。新潟県糸魚川が産地として有名。'],
  ['Labradorite', 'ラブラドライト', '長石の一種', '6〜6.5', '角度を変えると青や金に光る。カナダのラブラドル地方から名がついた。'],
  ['Gypsum', '石膏', 'CaSO₄·2H₂O', '2', '爪で傷がつくほどやわらかい。焼いて粉にしたものが石膏ボードや型取りに使われる。'],
  ['Peridot', 'ペリドット', '(Mg,Fe)₂SiO₄', '6.5〜7', 'かんらん石の宝石。オリーブのような緑色。8月の誕生石。'],
  ['Stibnite', '輝安鉱', 'Sb₂S₃', '2', '剣のような長い結晶。愛媛県の市ノ川鉱山の大きな結晶は世界的に知られる。'],
  ['Cinnabar', '辰砂', 'HgS', '2〜2.5', '赤い水銀の鉱物。昔は朱色の顔料「朱」の原料にした（毒があるので手にのせない）。'],
  ['Spinel', 'スピネル', 'MgAl₂O₄', '7.5〜8', '赤いものはルビーとまちがえられてきた。8月の誕生石。'],
];
// 今月の花：月ごとに [記事名, 名前, 学名, 科, ひとこと]
const KY_FLOWER = {
  1: [['Camellia japonica', 'ヤブツバキ', 'Camellia japonica', 'ツバキ科', '冬から春に赤い花を咲かせる。花は花びらがばらばらにならず、まるごと落ちる。'],
    ['Narcissus tazetta', 'スイセン', 'Narcissus tazetta', 'ヒガンバナ科', '冬の海岸などに群れて咲き、よい香りがする。'],
    ['Adonis amurensis', 'フクジュソウ', 'Adonis amurensis', 'キンポウゲ科', '旧正月のころに咲く黄色い花で、「福寿」の名から正月の飾りにされる。']],
  2: [['Prunus mume', 'ウメ', 'Prunus mume', 'バラ科', '春をつげる花。奈良時代の歌では「花」といえば梅を指すことが多かった。'],
    ['Chimonanthus praecox', 'ロウバイ', 'Chimonanthus praecox', 'ロウバイ科', '冬に、ろう細工のようなつやのある黄色い花を咲かせる。'],
    ['Daphne odora', 'ジンチョウゲ', 'Daphne odora', 'ジンチョウゲ科', '早春に強い香りを放つ。秋のキンモクセイ、初夏のクチナシと並ぶ香りの花。']],
  3: [['Magnolia kobus', 'コブシ', 'Magnolia kobus', 'モクレン科', '葉が出る前に白い花が咲く。昔は田植えの時期の目安にされた。'],
    ['Viola mandshurica', 'スミレ', 'Viola mandshurica', 'スミレ科', '道ばたに咲く濃い紫の花。花の形が大工道具の「墨入れ」に似るのが名の由来とされる。'],
    ['Prunus × yedoensis', 'ソメイヨシノ', 'Cerasus × yedoensis', 'バラ科', '江戸時代の終わりごろ、江戸の染井村から広まった桜。']],
  4: [['Tulip', 'チューリップ', 'Tulipa', 'ユリ科', 'トルコからヨーロッパに広まり、オランダで大流行した。'],
    ['Kerria japonica', 'ヤマブキ', 'Kerria japonica', 'バラ科', '黄色い花。「山吹色」は金貨の色のたとえにもなった。'],
    ['Wisteria floribunda', 'フジ', 'Wisteria floribunda', 'マメ科', '房になって垂れ下がる紫の花。古くから和歌や着物の柄に使われてきた。']],
  5: [['Iris laevigata', 'カキツバタ', 'Iris laevigata', 'アヤメ科', '水辺に咲く青紫の花。尾形光琳の「燕子花図屛風」が有名。'],
    ['Paeonia lactiflora', 'シャクヤク', 'Paeonia lactiflora', 'ボタン科', '大きな花で、「立てば芍薬、座れば牡丹」の言葉で知られる。'],
    ['Convallaria majalis', 'スズラン', 'Convallaria majalis', 'キジカクシ科', '鈴のような白い小さな花が並ぶ。全体に毒がある。']],
  6: [['Hydrangea macrophylla', 'アジサイ', 'Hydrangea macrophylla', 'アジサイ科', '土の性質で色が変わりやすく、酸性の土では青くなりやすい。'],
    ['Iris ensata', 'ハナショウブ', 'Iris ensata', 'アヤメ科', '梅雨のころに咲く。江戸時代に多くの品種が作られた。'],
    ['Gardenia jasminoides', 'クチナシ', 'Gardenia jasminoides', 'アカネ科', '甘い香りの白い花。実は黄色の染料や、栗きんとんの色づけに使われる。']],
  7: [['Nelumbo nucifera', 'ハス', 'Nelumbo nucifera', 'ハス科', '朝に開いて昼に閉じる花。地下の茎がレンコン。'],
    ['Ipomoea nil', 'アサガオ', 'Ipomoea nil', 'ヒルガオ科', '奈良時代に薬として伝わり、江戸時代に変わった形の品種が流行した。'],
    ['Lilium auratum', 'ヤマユリ', 'Lilium auratum', 'ユリ科', '日本の山に咲く大きなユリ。強い香りがある。']],
  8: [['Hibiscus syriacus', 'ムクゲ', 'Hibiscus syriacus', 'アオイ科', '朝に開いて夕方にしぼむ一日花。夏のあいだ次々に咲く。'],
    ['Lagerstroemia indica', 'サルスベリ', 'Lagerstroemia indica', 'ミソハギ科', 'なめらかな幹から名がついた。夏のあいだ長く咲くので「百日紅」とも書く。'],
    ['Platycodon grandiflorus', 'キキョウ', 'Platycodon grandiflorus', 'キキョウ科', '秋の七草の一つ。つぼみは紙風船のようにふくらむ。']],
  9: [['Lycoris radiata', 'ヒガンバナ', 'Lycoris radiata', 'ヒガンバナ科', '秋のお彼岸のころに咲く。花が咲くときには葉がない。'],
    ['Lespedeza bicolor', 'ヤマハギ', 'Lespedeza bicolor', 'マメ科', '秋の七草の一つ。万葉集でいちばん多く詠まれた植物は萩とされる。'],
    ['Cosmos bipinnatus', 'コスモス', 'Cosmos bipinnatus', 'キク科', 'メキシコ原産。日本では「秋桜」とも書く。']],
  10: [['Osmanthus fragrans', 'キンモクセイ', 'Osmanthus fragrans', 'モクセイ科', '小さなオレンジの花から、遠くまで甘い香りが届く。'],
    ['Chrysanthemum × morifolium', 'キク', 'Chrysanthemum × morifolium', 'キク科', '秋を代表する花。皇室の紋にも使われている。'],
    ['Gentiana scabra', 'リンドウ', 'Gentiana scabra', 'リンドウ科', '青紫の花。根はとても苦く、昔から胃の薬にされた。']],
  11: [['Camellia sasanqua', 'サザンカ', 'Camellia sasanqua', 'ツバキ科', '秋の終わりから冬に咲く。ツバキとちがい花びらが一枚ずつ散る。'],
    ['Acer palmatum', 'イロハモミジ', 'Acer palmatum', 'ムクロジ科', '葉の切れこみを「いろはにほへと」と数えたのが名の由来とされる。'],
    ['Fatsia japonica', 'ヤツデ', 'Fatsia japonica', 'ウコギ科', '初冬に白い小さな花が丸く集まって咲く。大きな葉は天狗のうちわにたとえられる。']],
  12: [['Poinsettia', 'ポインセチア', 'Euphorbia pulcherrima', 'トウダイグサ科', '赤く見えるのは花ではなく葉（苞）。本当の花は中心の小さな粒。'],
    ['Cyclamen persicum', 'シクラメン', 'Cyclamen persicum', 'サクラソウ科', '冬の鉢花の定番。花びらが上にそり返って咲く。'],
    ['Nandina domestica', 'ナンテン', 'Nandina domestica', 'メギ科', '冬の赤い実。「難を転ずる」に通じるとして縁起木にされてきた。']],
};
// 世界の街かど：[記事名, 場所, 国, ひとこと]
const KY_TOWN = [
  ['Hallstatt', 'ハルシュタット', 'オーストリア', '湖と山にはさまれた小さな町。古くから岩塩の産地として栄えた。'],
  ['Cinque Terre', 'チンクエ・テッレ', 'イタリア', '海ぞいの断崖に、色とりどりの家が並ぶ五つの村。'],
  ['Chefchaouen', 'シャウエン', 'モロッコ', '家の壁や路地が青く塗られた山あいの町。'],
  ['Dubrovnik', 'ドゥブロヴニク', 'クロアチア', 'オレンジの屋根と城壁に囲まれた旧市街。「アドリア海の真珠」と呼ばれる。'],
  ['Prague Castle', 'プラハ城', 'チェコ（プラハ）', 'ヴルタヴァ川を見下ろす丘の城。手前には石造りのカレル橋がかかる。'],
  ['Neuschwanstein Castle', 'ノイシュヴァンシュタイン城', 'ドイツ', 'バイエルン王ルートヴィヒ2世が19世紀に建てた城。'],
  ['Mont-Saint-Michel', 'モン・サン＝ミシェル', 'フランス', '潮が満ちると海に浮かぶように見える島と修道院。'],
  ['Bruges', 'ブルージュ', 'ベルギー', '運河がめぐる中世の町並み。「屋根のない美術館」とも呼ばれる。'],
  ['Grand Canal (Venice)', '大運河', 'イタリア（ヴェネツィア）', 'ヴェネツィアの中心を逆S字に流れる運河。両岸に古い館が並ぶ。'],
  ['Rothenburg ob der Tauber', 'ローテンブルク', 'ドイツ', '城壁に囲まれた中世の町並みがよく残る町。'],
  ['Giethoorn', 'ギートホールン', 'オランダ', '道の代わりに水路が通り、舟で行き来する村。'],
  ['Trullo', 'トゥルッリ（アルベロベッロ）', 'イタリア', 'とんがり屋根の白い石積みの家が並ぶ。'],
  ['Positano', 'ポジターノ', 'イタリア', 'アマルフィ海岸の斜面に家々が重なるように建つ町。'],
  ['Český Krumlov', 'チェスキー・クルムロフ', 'チェコ', '川が大きく曲がる内側に、城と古い町並みが残る。'],
  ['Hallgrímskirkja', 'ハットルグリムス教会', 'アイスランド（レイキャヴィーク）', '溶岩が冷えて固まった柱をイメージした形の教会。'],
  ['Bryggen', 'ブリッゲン', 'ノルウェー（ベルゲン）', 'ハンザ同盟の商人の木造の倉庫が港に並ぶ。'],
  ['Pena Palace', 'ペーナ宮殿', 'ポルトガル（シントラ）', '山の上に建つ、赤や黄色の色あざやかな宮殿。'],
  ['Alhambra', 'アルハンブラ宮殿', 'スペイン（グラナダ）', 'イスラム王朝の宮殿。細かい模様の装飾と中庭が美しい。'],
  ['Petra', 'ペトラ', 'ヨルダン', '岩山を掘って造った古代の都市。'],
  ['Machu Picchu', 'マチュ・ピチュ', 'ペルー', 'アンデスの山の尾根に残るインカ帝国の遺跡。'],
  ['Jiufen', '九份', '台湾', '山の斜面に石段と茶屋が続く、かつての金鉱の町。'],
  ['Shirakawa-gō', '白川郷', '日本（岐阜県）', '合掌造りの家が集まる山あいの集落。冬は雪に包まれる。'],
  ['Lake Bled', 'ブレッド湖', 'スロベニア', '湖に浮かぶ小島に教会が建ち、崖の上には古い城がある。'],
  ['Plitvice Lakes National Park', 'プリトヴィツェ湖群', 'クロアチア', '段々につながる湖と滝が続く国立公園。'],
  ['Burano', 'ブラーノ島', 'イタリア（ヴェネツィア）', '家ごとにちがう色で塗られた漁師の島。レース編みでも知られる。'],
  ['Kinderdijk', 'キンデルダイク', 'オランダ', '低い土地から水をくみ上げるための風車が並ぶ。'],
  ['Moraine Lake', 'モレーン湖', 'カナダ', 'ロッキー山脈の青い氷河湖。'],
  ['Oia, Greece', 'サントリーニ島（イア）', 'ギリシャ', '火山の島の崖の上に、白い家と青い屋根の教会が並ぶ。'],
];
// 二十四節気（立春=315°から）と七十二候（略本暦）。[候, 読み, ひとこと]
const KY_SEKKI = ['立春', '雨水', '啓蟄', '春分', '清明', '穀雨', '立夏', '小満', '芒種', '夏至', '小暑', '大暑', '立秋', '処暑', '白露', '秋分', '寒露', '霜降', '立冬', '小雪', '大雪', '冬至', '小寒', '大寒'];
const KY_KO = `東風解凍|はるかぜこおりをとく|春の風が、川や池の氷をとかしはじめる
黄鶯睍睆|うぐいすなく|山里でうぐいすが鳴きはじめる
魚上氷|うおこおりをいずる|割れた氷のあいだから魚がはね上がる
土脉潤起|つちのしょううるおいおこる|雨が降って、土がしっとりしてくる
霞始靆|かすみはじめてたなびく|春のかすみがたなびきはじめる
草木萌動|そうもくめばえいずる|草や木が芽を出しはじめる
蟄虫啓戸|すごもりむしとをひらく|冬ごもりしていた虫が出てくる
桃始笑|ももはじめてさく|桃の花が咲きはじめる
菜虫化蝶|なむしちょうとなる|青虫が羽化して、もんしろちょうになる
雀始巣|すずめはじめてすくう|すずめが巣を作りはじめる
桜始開|さくらはじめてひらく|桜の花が咲きはじめる
雷乃発声|かみなりすなわちこえをはっす|遠くで春の雷が鳴りはじめる
玄鳥至|つばめきたる|南からつばめがやって来る
鴻雁北|こうがんきたへかえる|雁が北へ帰っていく
虹始見|にじはじめてあらわる|雨の後に虹が見えはじめる
葭始生|あしはじめてしょうず|水辺の葦が芽を出しはじめる
霜止出苗|しもやんでなえいづる|霜が降りなくなり、苗が育つ
牡丹華|ぼたんはなさく|牡丹の花が咲く
蛙始鳴|かわずはじめてなく|かえるが鳴きはじめる
蚯蚓出|みみずいづる|みみずが地上に出てくる
竹笋生|たけのこしょうず|たけのこが生えてくる
蚕起食桑|かいこおきてくわをはむ|蚕が桑の葉をさかんに食べる
紅花栄|べにばなさかう|紅花がいちめんに咲く
麦秋至|むぎのときいたる|麦が実り、刈り入れの時期になる
螳螂生|かまきりしょうず|かまきりが卵からかえる
腐草為蛍|くされたるくさほたるとなる|ほたるが光りながら飛びはじめる
梅子黄|うめのみきばむ|梅の実が黄色く色づく
乃東枯|なつかれくさかるる|うつぼぐさ（夏枯草）の花が枯れる
菖蒲華|あやめはなさく|あやめの花が咲く
半夏生|はんげしょうず|半夏（からすびしゃく）が生える
温風至|あつかぜいたる|夏の暑い風が吹いてくる
蓮始開|はすはじめてひらく|蓮の花が開きはじめる
鷹乃学習|たかすなわちわざをなす|鷹のひなが飛び方をおぼえる
桐始結花|きりはじめてはなをむすぶ|桐が実をつけはじめる
土潤溽暑|つちうるおうてむしあつし|土がしめって、むし暑くなる
大雨時行|たいうときどきにふる|ときどき夕立のような大雨が降る
涼風至|すづかぜいたる|涼しい風が吹きはじめる
寒蝉鳴|ひぐらしなく|ひぐらしが鳴きはじめる
蒙霧升降|ふかききりまとう|深い霧が立ちこめる
綿柎開|わたのはなしべひらく|綿の実を包むがくが開く
天地始粛|てんちはじめてさむし|暑さがようやくおさまってくる
禾乃登|こくものすなわちみのる|稲などの穀物が実る
草露白|くさのつゆしろし|草に降りた露が白く光る
鶺鴒鳴|せきれいなく|せきれいが鳴きはじめる
玄鳥去|つばめさる|つばめが南へ帰っていく
雷乃収声|かみなりすなわちこえをおさむ|雷が鳴らなくなる
蟄虫坏戸|むしかくれてとをふさぐ|虫が土の中にもぐって冬ごもりのしたくをする
水始涸|みずはじめてかる|田の水を抜いて、稲刈りにそなえる
鴻雁来|こうがんきたる|雁が北から渡ってくる
菊花開|きくのはなひらく|菊の花が咲く
蟋蟀在戸|きりぎりすとにあり|こおろぎが戸口で鳴く
霜始降|しもはじめてふる|霜が降りはじめる
霎時施|こさめときどきふる|小雨がときどき降る
楓蔦黄|もみじつたきばむ|もみじや蔦が色づく
山茶始開|つばきはじめてひらく|山茶花が咲きはじめる
地始凍|ちはじめてこおる|大地が凍りはじめる
金盞香|きんせんかさく|水仙の花が咲く
虹蔵不見|にじかくれてみえず|虹を見かけなくなる
朔風払葉|きたかぜこのはをはらう|北風が木の葉を吹きはらう
橘始黄|たちばなはじめてきばむ|橘の実が黄色く色づく
閉塞成冬|そらさむくふゆとなる|空が重く閉ざされ、本格的な冬になる
熊蟄穴|くまあなにこもる|熊が冬ごもりのために穴に入る
鱖魚群|さけのうおむらがる|鮭が群れになって、生まれた川をさかのぼる
乃東生|なつかれくさしょうず|うつぼぐさ（夏枯草）が芽を出す
麋角解|おおしかのつのおつる|大鹿の角が落ちる
雪下出麦|ゆきわたりてむぎいづる|雪の下で麦が芽を出す
芹乃栄|せりすなわちさかう|芹がよく育つ
水泉動|しみずあたたかをふくむ|地中で凍っていた泉が動きはじめる
雉始雊|きじはじめてなく|雄のきじが鳴きはじめる
款冬華|ふきのはなさく|ふきのとうがつぼみを出す
水沢腹堅|さわみずこおりつめる|沢の水が厚く凍る
鶏始乳|にわとりはじめてとやにつく|にわとりが卵を産みはじめる`.split('\n').map(s => s.split('|'));

// その日の項目（d は 'YYYY-MM-DD'）。毎日ずらして、同じものが続かないようにする
const kyN = d => dayNo(d) + 20000;
const kyPick = (a, d, s = 0) => a[(kyN(d) * 7 + s) % a.length];
// 太陽の黄経（簡易式。日付の境目は1日ずれることがある）
function kySunLon(dt) {
  const n = (dt.getTime() / 864e5 + 2440587.5) - 2451545, L = (280.46 + .9856474 * n) % 360, g = (357.528 + .9856003 * n) * Math.PI / 180;
  return ((L + 1.915 * Math.sin(g) + .02 * Math.sin(2 * g)) % 360 + 360) % 360;
}
function kyKo(d) {
  const at = s => kySunLon(new Date(pd(s).getTime() + 12 * 3600e3)), lon = at(d), i = Math.floor((((lon - 315) % 360) + 360) % 360 / 5);
  let a = d, b = d; for (let k = 0; k < 8 && Math.floor((((at(addD(a, -1)) - 315) % 360) + 360) % 360 / 5) === i; k++) a = addD(a, -1);
  for (let k = 0; k < 8 && Math.floor((((at(addD(b, 1)) - 315) % 360) + 360) % 360 / 5) === i; k++) b = addD(b, 1);
  const [n, y, x] = KY_KO[i]; return { i, n, y, x, sekki: KY_SEKKI[Math.floor(i / 3)], pos: ['初候', '次候', '末候'][i % 3], from: a, to: b };
}
function kyDay(d) {
  const W = KY_WORDS(), w = W[(kyN(d) * 37) % W.length], m = pd(d).getMonth() + 1, ko = kyKo(d);
  const [ae, at, aa, ay, am, ax] = kyPick(KY_ART, d, 3), [se, sn, sf, sh, sx] = kyPick(KY_STONE, d, 5), [fe, fn, fs, ff, fx] = kyPick(KY_FLOWER[m], d), [te, tn, tc, tx] = kyPick(KY_TOWN, d, 11);
  return [
    { k: 'w:' + w.k, cat: 'word', l: '今日のことば', ic: 'book', t: w.t, sub: `${w.a}　${w.src}`, x: '' },
    (KYAU[ae] = aa, null) || { k: 'a:' + ae, cat: 'art', l: '世界の名画', ic: 'pal', en: ae, t: at, sub: `${aa}（${ay}）`, meta: am, x: ax },
    { k: 's:' + se, cat: 'stone', l: '今日の鉱物', ic: 'gem', en: se, t: sn, sub: `${sf} ・ モース硬度 ${sh}`, x: sx },
    { k: 't:' + te, cat: 'town', l: '世界の街かど', ic: 'globe', en: te, t: tn, sub: tc, x: tx },
    { k: 'f:' + fe, cat: 'flower', l: `${m}月の花`, ic: 'leaf', en: fe, t: fn, sub: `${fs}（${ff}）`, x: fx },
    { k: 'k:' + ko.n, cat: 'ko', l: '七十二候', ic: 'cal', t: `${ko.n}（${ko.y}）`, sub: `${ko.sekki}の${ko.pos}　${md(ko.from)}〜${md(ko.to)}ごろ`, x: ko.x },
  ];
}
/* 画像：英語版ウィキペディアの記事の代表画像（自由なライセンスのものだけ返る）→ Commons で作者とライセンスを読む。端末に覚えておく */
let KYI = {}; try { KYI = JSON.parse(localStorage.getItem('hm_kyimg') || '{}'); } catch (e) { }
const kyBusy = {};
const kyTxt = h => { const e = document.createElement('div'); e.innerHTML = String(h || ''); return (e.textContent || '').replace(/\s+/g, ' ').trim(); };
async function kyImgLoad(en) {
  const c = KYI[en]; if ((c && (c.u || Date.now() - c.at < (c.err ? 10 * 60e3 : 864e5))) || kyBusy[en]) return; kyBusy[en] = 1;
  try {
    const j = await (await fetchT('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=pageimages&piprop=thumbnail|name&pithumbsize=900&titles=' + encodeURIComponent(en))).json();
    const p = Object.values((j.query || {}).pages || {})[0] || {};
    let r = { at: Date.now() };
    if (p.pageimage && p.thumbnail) {
      const k = await (await fetchT('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&prop=imageinfo&iiprop=extmetadata|url&iiextmetadatafilter=Artist|LicenseShortName&titles=' + encodeURIComponent('File:' + p.pageimage))).json();
      const q = Object.values((k.query || {}).pages || {})[0] || {}, ii = (q.imageinfo || [])[0], em = (ii && ii.extmetadata) || {};
      const lic = kyTxt((em.LicenseShortName || {}).value), art = kyTxt((em.Artist || {}).value).replace(/^No machine-readable author provided\.\s*/i, '').replace(/\s*assumed \(based on copyright claims\)\.?/i, '').replace(/\s*\[\d+\]/g, '').replace(/^User:/, '').replace(/\s*\(https?:[^)]*\)/g, '');
      if (ii && /public domain|^pd|cc0|cc[ -]by/i.test(lic)) r = { at: Date.now(), u: p.thumbnail.source, w: p.thumbnail.width, h: p.thumbnail.height, a: art.slice(0, 60) || '作者不明', l: lic, p: ii.descriptionurl };
    }
    KYI[en] = r; localStorage.setItem('hm_kyimg', JSON.stringify(KYI));
  } catch (e) { KYI[en] = { at: Date.now(), err: 1 }; /* 20261222c 失敗も分かるように（10分後にまた試す） */ } finally { delete kyBusy[en]; if (route() === 'kyoyo') { document.querySelectorAll('[data-kyimg]').forEach(x => { if (x.dataset.kyimg === en) x.outerHTML = kyImgHtml(en); }); } else if (route() === 'room' && !S.rmLay && KYI[en] && KYI[en].u) softRender(); }
}
const KYAU = {}; // 名画は作者名をアプリ側の表記で出す（ライセンスはファイルページのまま）
function kyImgHtml(en) {
  const c = KYI[en];
  if (!c || !c.u) return `<div class="kyim none${c ? '' : ' kyld'}" data-kyimg="${esc(en)}">${!c ? '画像を読み込み中…' : c.err ? `画像を読み込めませんでした <button class="lk" data-act="kyImgRetry" data-v="${esc(en)}">もう一度</button>` : '使える画像が見つかりませんでした'}</div>`;
  return `<div class="kyim" data-kyimg="${esc(en)}"><img src="${esc(c.u)}" alt="" loading="lazy" style="aspect-ratio:${c.w}/${c.h}" onerror="const b=this.closest('.kyim');b.classList.add('none');b.innerHTML='画像を読み込めませんでした'"><a class="kycr" href="${esc(c.p)}" target="_blank" rel="noopener">${esc(KYAU[en] || c.a)} / ${esc(c.l)}</a></div>`;
}
/* お気に入り（ky:fav:<キー>）と日記（ky:day:<日付>）。健康データに入れて同期する */
const kyId = k => 'ky:fav:' + k;
const kyFav = k => { const r = get('health', kyId(k)); return !!(r && !r.del); };
const kyDayRec = d => { const r = get('health', 'ky:day:' + d); return r && !r.del && Array.isArray(r.its) ? r : null; };
const kyInDia = (d, k) => { const r = kyDayRec(d); return !!(r && r.its.some(x => x.k === k)); };
const kySnap = it => ({ k: it.k, cat: it.cat, l: it.l.replace(/^\d+月の花$/, '今月の花'), t: it.t, sub: it.sub });
function kyCard(it, d) {
  if (it.en) kyImgLoad(it.en);
  const fav = kyFav(it.k), dia = kyInDia(d, it.k);
  return `<article class="card kyc kc-${it.cat}"><div class="kyl">${IC[it.ic] || ''}<span>${esc(it.l)}</span></div>
    ${it.en ? kyImgHtml(it.en) : ''}
    <h3 class="kyt${it.cat === 'word' ? ' uta' : ''}">${it.cat === 'word' ? kyUtaHtml(it.t) : esc(it.t)}</h3>
    <div class="kys">${esc(it.sub)}</div>${it.meta ? `<div class="kys">${esc(it.meta)}</div>` : ''}
    ${it.x ? `<p class="kyx">${esc(it.x)}</p>` : ''}
    <div class="kyb"><button class="kbt ${fav ? 'on' : ''}" data-act="kyFav" data-k="${esc(it.k)}" aria-pressed="${fav}">${IC.star}${fav ? 'お気に入り済み' : 'お気に入り'}</button>
    <button class="kbt ${dia ? 'on' : ''}" data-act="kyDia" data-k="${esc(it.k)}" aria-pressed="${dia}">${IC.book}${dia ? '日記に残しました' : '日記に残す'}</button></div></article>`;
}
const kyD = () => { const o = S.kyOff || 0; return addD(today(), o); };
VIEWS.kyoyo = () => {
  const d = kyD(), ko = kyKo(d), its = kyDay(d), tab = S.kyTab || 'today';
  const favs = recs('health').filter(r => /^ky:fav:/.test(r.id) && !r.del && r.it).sort((a, b) => (b.at || 0) - (a.at || 0));
  const days = recs('health').filter(r => /^ky:day:/.test(r.id) && !r.del && Array.isArray(r.its) && r.its.length).sort((a, b) => b.id.localeCompare(a.id));
  const row = (x, extra = '') => `<div class="kyr"><span class="kyrl">${esc(x.l)}</span><b>${esc(x.t)}</b><small>${esc(x.sub || '')}</small>${extra}</div>`;
  const body = tab === 'fav' ? `<div class="card">${favs.length ? favs.map(r => row(r.it, `<button class="lnk" data-act="kyFav" data-k="${esc(r.it.k)}">外す</button>`)).join('') : '<div class="empty">「お気に入り」を押したものがここに並びます。</div>'}</div>`
    : tab === 'dia' ? (days.length ? days.map(r => `<div class="sec" style="margin:14px 16px 6px"><h3>${md(r.id.slice(7))}</h3></div><div class="card">${r.its.map(x => row(x)).join('')}</div>`).join('') : '<div class="card"><div class="empty">「日記に残す」を押したものが、日付ごとに並びます。ホームの「ふりかえりを見返す」にも出ます。</div></div>')
      : `<div class="kynav"><button class="icb" data-act="kyOff" data-v="-1" aria-label="前の日">${IC.back}</button><div><b>${md(d)}</b><span>${esc(ko.sekki)} ・ ${esc(ko.n)}</span></div><button class="icb" data-act="kyOff" data-v="1" aria-label="次の日" ${d >= today() ? 'disabled' : ''}>${IC.right}</button></div>
        ${d !== today() ? '<div class="kyback"><button class="lnk" data-act="kyOff" data-v="0">今日に戻る</button></div>' : ''}
        <div class="kygrid">${its.map(it => kyCard(it, d)).join('')}</div>
        <p class="foot" style="text-align:left">画像：英語版ウィキペディアの記事の画像（Wikimedia Commons）。各画像の下に作者とライセンスを出し、押すと元のページを開きます。歌：『小倉百人一首』（本文はウィキソースの表記）。七十二候の日付は計算による目安です。</p>`;
  return hd('教養') + `<div class="page ky">${heroX('KYOYO · DAILY', '名画やことばを、毎日すこしずつ', `${md(d)}・${esc(ko.sekki)}`)}
    <div class="chips">${[['today', '今日'], ['fav', `お気に入り ${favs.length}`], ['dia', `日記に残したもの ${days.length}`]].map(([k, l]) => `<button class="chip ${tab === k ? 'on' : ''}" data-act="kyTab" data-v="${k}">${l}</button>`).join('')}</div>
    ${body}</div>`;
};
function kyFind(k) { for (let o = 0; o > -400; o--) { const d = addD(kyD(), o), it = kyDay(d).find(x => x.k === k); if (it) return it; } return null; }
Object.assign(ACT, {
  kyTab: a => { S.kyTab = a.dataset.v; render(); },
  kyOff: a => { const v = +a.dataset.v; S.kyOff = v === 0 ? 0 : Math.min(0, (S.kyOff || 0) + v); render(); },
  kyFav: a => {
    const k = a.dataset.k, id = kyId(k);
    if (kyFav(k)) { del('health', id); toast('お気に入りから外しました'); }
    else { const it = kyDay(kyD()).find(x => x.k === k) || kyFind(k); if (!it) return; put('health', { id, t: 'kyfav', it: kySnap(it), at: Date.now() }); toast('お気に入りに入れました'); }
    render();
  },
  kyDia: a => {
    const k = a.dataset.k, d = kyD(), it = kyDay(d).find(x => x.k === k); if (!it) return;
    const r = kyDayRec(d), its = r ? r.its.slice() : [], i = its.findIndex(x => x.k === k);
    if (i >= 0) its.splice(i, 1); else its.push(kySnap(it));
    put('health', { id: 'ky:day:' + d, t: 'kyday', its, at: Date.now() });
    toast(i >= 0 ? '日記から外しました' : `${md(d)}の日記に残しました`); render();
  },
});
// ふりかえりを見返す：その日に残した教養
const kyDiaLine = d => { const r = kyDayRec(d); return r && r.its.length ? `<div class="muted kydl">${IC.book}教養：${esc(r.its.map(x => x.t.split(' ')[0].replace(/（.*$/, '')).join('／'))}</div>` : ''; };

const kyUtaHtml = t => { const p = t.split(' '); return p.length === 5 ? `${esc(p.slice(0, 3).join(' '))}<br>${esc(p.slice(3).join(' '))}` : esc(t); };

/* ===== 出発時刻カード：乗りたい電車から「家を出る時刻」を逆算（家→駅 15分＋余裕 0〜15分、初期値5分） =====
   設定は健康の 'cfg:dep'（曜日ごとのいつもの電車・着く時刻・行き先・その後）、日ごとの変更は 'dep:YYYY-MM-DD'。どちらも同期する */
const DEP_WALK = 15;
const DEP_DEF = { margin: 5, wd: { 0: '', 1: '', 2: '08:15', 3: '08:15', 4: '08:15', 5: '08:15', 6: '08:15' }, arr: '10:00', dest: '学校', after: '作業' };
const WD_JP = ['日', '月', '火', '水', '木', '金', '土'];
const DEP_NONE = { margin: 5, wd: { 0: '', 1: '', 2: '', 3: '', 4: '', 5: '', 6: '' }, arr: '', dest: '', after: '' };
const depCfg = () => { const D0 = pass ? DEP_DEF : DEP_NONE, r = get('health', 'cfg:dep') || {}; return { ...D0, ...r, wd: { ...D0.wd, ...(r.wd || {}) } }; };
const tmOk = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '');
const tmMin = v => tmOk(v) ? +v.slice(0, 2) * 60 + +v.slice(3) : null;
const minTm = m => { m = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
const tmJp = v => tmOk(v) ? `${+v.slice(0, 2)}:${v.slice(3)}` : '';
// 20261222f 年末年始は、いつもの電車を出さない。電車を使うのはバイトの日だけなので、その予定からだけ逆算する（自分で入れた電車はそのまま）
const DEP_BRK = ['2026-12-29', '2027-01-03'];
const depBrk = d => d >= DEP_BRK[0] && d <= DEP_BRK[1];
const depBrkTx = `年末年始（12/29〜1/3）は電車なし。バイトの日だけ出します`;
const depBrkWork = d => !!((DL && DL.ev || []).some(e => e.d === d && shRe().test(e.t || '') && !depNoTrain(e)) || (SHF && SHF.xs || []).some(x => x.d === d && !depNoTrain(x)));
function depPlan(d) {
  const c = depCfg(), r = get('health', 'dep:' + d), w = pd(d).getDay();
  const base = depBrk(d) ? { tr: '', arr: '', dest: '', after: '', own: false } : { tr: c.wd[w] || '', arr: w >= 2 ? c.arr : '', dest: w >= 2 ? c.dest : '', after: w >= 2 ? c.after : '', own: false };
  const p = r ? { tr: r.tr || '', arr: r.arr || '', dest: r.dest || '', after: r.after || '', own: true } : base;
  const m = tmMin(p.tr), mg = Math.max(0, Math.min(15, +c.margin || 0));
  return { ...p, d, w, margin: mg, leave: m == null ? '' : minTm(m - DEP_WALK - mg), usual: !r && !!p.tr, off: !!r && !r.tr };   // off＝「この日は乗らない」を選んだ日 20261222c
}
/* 今日の電車がまだなら今日。過ぎていても、このあと出かける予定があればその予定から逆算。どちらもなければ明日 20261222c */
const EV_REMOTE = /リモート|オンライン|online|zoom|teams|meet|webex|ウェビナー|配信|在宅/i;
const evRemote = e => EV_REMOTE.test((e.loc || '') + ' ' + (e.t || ''));
const DEP_RIDE = 105, DEP_EARLY = 10;   // いつもの電車がないときの、家の最寄り駅から着くまでの目安（8:15→10:00）と、予定の何分前に着くか
function depRide() { const c = depCfg(), a = tmMin(c.arr), tr = [2, 3, 4, 5, 6].map(w => tmMin(c.wd[w])).find(x => x != null); return a != null && tr != null && a > tr ? a - tr : DEP_RIDE; }
// 「この予定は電車を使わない」を覚える（予定の名前で。health の t:'depno'） 20261222c
const depNoKey = t => 'depno:' + norm(String(t || '')).slice(0, 40);
const depNoTrain = e => !!get('health', depNoKey(e.t));
// 20261222c 電車を使わない日か（「この日は乗らない」を選んだ、またはその日の時刻つきの予定がすべて「電車を使わない」）。今日のまとめと出発時刻カードで同じ判定を使う
// 20261222c 次の出発が明日のとき、今日の予定が電車なしならその理由を1行で（今日の出発が消えたように見えないように）
function depTodayNote(p, n = new Date()) {
  const t = ymd(n); if (!p || p.d === t) return ''; const nn = depNone(depPlan(t)); if (!nn || nn.why === 'brk' && depBrk(p.d) && !p.tr) return ''; if (nn.why === 'brk') return `<div class="deptn muted">今日は電車を使わない日（年末年始）</div>`;
  const nowM = n.getHours() * 60 + n.getMinutes(), ev = nn.ev.filter(e => tmMin(e.tm) >= nowM);
  return `<div class="deptn muted">今日は電車を使わない予定${ev.length ? `（${esc(ev.map(e => tmJp(e.tm) + ' ' + String(e.t).slice(0, 10)).join('・'))}）` : ''}</div>`;
}
function depNone(p) {
  if (!p || p.tr) return null; const ev = DL ? (DL.ev || []).filter(e => e.d === p.d && e.tm).sort((a, b) => a.tm.localeCompare(b.tm)) : [];
  if (p.off) return { why: 'off', ev };
  if (DL && depBrk(p.d) && !depBrkWork(p.d)) return { why: 'brk', ev: [] };   // 予定をまだ読めていないときは「使わない」と言い切らない 20261222f
  if (ev.length && ev.every(depNoTrain)) return { why: 'ev', ev };
  return null;
}
function depEvPlan(t, n = new Date(), late) {
  const r = get('health', 'dep:' + t); if (r && !r.tr) return null;   // 「この日は乗らない」にした日は出さない
  const now = n.getHours() * 60 + n.getMinutes(), c = depCfg(), mg = Math.max(0, Math.min(15, +c.margin || 0)), ride = depRide();
  const e = ((DL && DL.ev) || []).filter(x => x.d === t && tmOk(x.tm) && !evRemote(x) && !dlIsFun(x.t) && !depNoTrain(x) && (!depBrk(t) || shRe().test(x.t || ''))).find(x => late ? tmMin(x.tm) > now : tmMin(x.tm) - DEP_EARLY - ride - DEP_WALK - mg > now);   // late：家を出る時刻は過ぎたが、予定はまだ 20261222c
  if (!e) return null;
  const tr = Math.floor((tmMin(e.tm) - DEP_EARLY - ride) / 5) * 5;
  return { tr: minTm(tr), arr: '', dest: '', after: '', own: false, d: t, w: pd(t).getDay(), margin: mg, leave: minTm(tr - DEP_WALK - mg), usual: false, ev: 1, evT: e.t, evTm: e.tm, ride };
}
function depTarget(n = new Date()) {
  const t = ymd(n), p = depPlan(t), now = n.getHours() * 60 + n.getMinutes();
  if (p.tr && tmMin(p.tr) > now) return p;
  let q = null; if (!p.off) { try { q = depEvPlan(t, n); } catch (e) { } }
  if (q) { q.morning = p.tr || ''; return q; }
  if (!p.off) { try { q = depEvPlan(t, n, 1); } catch (e) { } }
  if (q) { q.late = 1; return q; }   // 予定に向けて家を出る時刻を過ぎていても、明日の案内に飛ばさない 20261222c
  const t1 = addD(t, 1), p1 = depPlan(t1); if (p1.tr || p1.off) return p1;   // 明日を「乗らない」にした日は、予定から逆算しない 20261222c
  try { q = depEvPlan(t1, new Date(pd(t1).getTime())); } catch (e) { }   // 明日の電車が未設定なら、明日の予定から逆算 20261222c
  return q || p1;
}
// その日の出発（いつもの電車・自分で入れた電車。なければ予定から逆算）。おやすみ前と秘書メモが、出発時刻カードとずれないように 20261222f
function depDay(d, n = new Date()) { const p = depPlan(d); if (p.tr || p.off) return p; try { return depEvPlan(d, d === ymd(n) ? n : pd(d)) || p; } catch (e) { return p; } }
const depHol = d => { const w = pd(d).getDay(); return w === 0 || w === 6 || !!((DL && DL.hol) || {})[d]; };
// 夜は「あと何時間」ではなく、休むための目安を出す（起きるのは家を出る1時間前として） 20261222c
const WAKE_PREP = 60;
function depWake(p, n = new Date()) {
  const w = tmMin(p.leave) - WAKE_PREP; if (w == null || isNaN(w)) return '';
  let m = w - (n.getHours() * 60 + n.getMinutes()); if (p.d !== ymd(n)) m += 1440;
  if (m <= 0) return `起きる目安 ${tmJp(minTm(w))}`;
  m = Math.max(10, Math.round(m / 10) * 10); return `起きる目安 ${tmJp(minTm(w))}・起きるまであと${m >= 60 ? Math.floor(m / 60) + '時間' : ''}${m % 60 ? m % 60 + '分' : ''}`;   // 寝つくまでの時間は分からないので、眠れる時間とは言わない 20261222h
}
function depHtml() {
  if (!pass) return `<!--hx0--><div class="hx0l">${IC.train}<b>出発時刻</b><span>ログインすると表示します</span></div>`;
  const p = depTarget(), t = today(), isT = p.d === t, lab = isT ? '今日' : p.d === addD(t, 1) ? '明日' : md(p.d);
  const lm = p.tr && tmOk(p.leave) ? Math.round((pd(p.d).getTime() + tmMin(p.leave) * 60e3 - Date.now()) / 60e3) : null, left = lm != null && lm > 120 ? `・あと約${Math.round(lm / 60)}時間` : '';   // 20261222c 日付と残り時間も
  const head = `<div class="dlh"><b>${IC.train}出発時刻</b><span class="muted">${lab}（${mdS(p.d)}・${WD_JP[p.w]}）${left}${p.ev ? '・予定から逆算' : p.usual ? '・いつもの電車' : p.own ? '・自分で入れた電車' : ''}</span><button class="lnk" data-act="depOpen" data-v="${p.d}">変える</button></div>`;
  if (!p.tr) {
    const late = new Date().getHours() >= 18, ev0 = DL ? (DL.ev || []).filter(e => e.d === p.d && e.tm).sort((a, b) => a.tm.localeCompare(b.tm)) : [];   // 20261222c
    if (p.off) return `<!--hx0--><button class="hx0l" data-act="depOpen" data-v="${p.d}">${IC.train}<b>出発時刻</b><span>${lab}は電車に乗らない日${ev0.length ? `（${esc(ev0.map(e => tmJp(e.tm) + ' ' + String(e.t).slice(0, 12)).join('・'))}）` : ''}</span>${IC.right}</button>`;   // 20261222c
    if ((depNone(p) || {}).why === 'brk') return `<!--hx0--><button class="hx0l" data-act="depOpen" data-v="${p.d}">${IC.train}<b>出発時刻</b><span style="white-space:normal">${depBrkTx}</span>${IC.right}</button>`;   // 20261222f
    if (ev0.length && ev0.every(depNoTrain)) return `<!--hx0--><button class="hx0l" data-act="depOpen" data-v="${p.d}">${IC.train}<b>出発時刻</b><span>${lab}は電車を使わない予定（${esc(ev0.map(e => tmJp(e.tm) + ' ' + String(e.t).slice(0, 12)).join('・'))}）</span>${IC.right}</button>`;
    const ask = ev0.find(e => !depNoTrain(e) && (!depBrk(p.d) || shRe().test(e.t || '')));
    if (ask) return head + depTodayNote(p) + `<div class="dep0"><span>${lab}は${tmJp(ask.tm)}「${esc(String(ask.t).slice(0, 16))}」。乗る電車はまだ決まっていません。</span><button class="btn sm pri" data-act="depOpen" data-v="${p.d}">電車を入れる</button></div><div class="row" style="margin:2px 14px 8px"><button class="lnk" data-act="depNo" data-v="${esc(ask.t)}">「${esc(String(ask.t).slice(0, 12))}」は電車を使わない</button></div>`;
    return head + depTodayNote(p) + `<div class="dep0"><span>${lab}乗る電車はまだ決まっていません。${late && !isT ? '寝る前に入れておくと、朝この画面に家を出る時刻が出ます。' : ''}</span><button class="btn sm pri" data-act="depOpen" data-v="${p.d}">電車を入れる</button></div>`;
  }
  if (niteOn()) return `<!--hx0--><button class="hx0l" data-act="depOpen" data-v="${p.d}">${IC.train}<b>出発時刻</b><span>${lab} ${tmJp(p.leave)}・夜は上の「おやすみ前の時間」にまとめています</span>${IC.right}</button>`;
  let cd = '';
  if (isT) { const n = new Date(), left = tmMin(p.leave) - (n.getHours() * 60 + n.getMinutes()); cd = n.getHours() < 5 ? depWake(p, n) : left > 0 ? `出発まであと${left >= 60 ? Math.floor(left / 60) + '時間' : ''}${left % 60}分` : '家を出る時刻を過ぎています'; }
  const flow = p.ev ? [[p.leave, '家を出る'], [p.tr, '乗る電車の目安'], ...(p.ride ? [[minTm(tmMin(p.evTm) - DEP_EARLY), '着く目安']] : []), [p.evTm, '予定：' + p.evT]] : [[p.leave, '家を出る'], [p.tr, '電車'], ...(tmOk(p.arr) ? [[p.arr, `${p.dest || '着く'}${p.dest ? '着' : ''}`]] : p.dest ? [['', p.dest]] : []), ...(p.after ? [['', p.after]] : [])];
  return head + depTodayNote(p) + `<div class="dep"><div class="depl"><small>家を出る</small><b class="num">${tmJp(p.leave)}</b>${cd ? `<span class="${/過ぎ/.test(cd) ? 'r' : ''}">${cd}</span>` : ''}</div>
    <ol class="depf">${flow.map(([tm, l]) => `<li>${tm ? `<b class="num">${tmJp(tm)}</b>` : ''}<span>${esc(l)}</span></li>`).join('')}</ol></div>
    ${p.ev ? `<div class="row" style="margin:2px 14px 0"><button class="lnk" data-act="depNo" data-v="${esc(p.evT)}">この予定は電車を使わない</button></div>` : ''}${p.late ? `<div class="depw r">${IC.train}<span>${tmJp(p.evTm)}の「${esc(p.evT)}」に向けて家を出る目安（${tmJp(p.leave)}）を過ぎています。いまから出ると、着くのは${(() => { const n = new Date(), m = Math.ceil((n.getHours() * 60 + n.getMinutes() + DEP_WALK + (p.margin || 0) + (p.ride || 0)) / 5) * 5; return tmJp(minTm(m % 1440)); })()}ごろの見込みです（登録した移動時間からの概算で、実際の電車の運行・待ち時間は入っていません）。遅れるときは早めに連絡を。</span></div>` : ''}${isT ? depDelay(p) : ''}<div class="muted depn">${p.ev ? `${tmJp(p.evTm)}の予定の${DEP_EARLY}分前に着く目安（電車は約${p.ride}分で計算）。実際の電車は<a class="lnk" href="${NORIKAE_URL}" target="_blank" rel="noopener">乗り換え</a>で確かめてください。上の時刻は計算した目安で、実際の列車はまだ確かめていません` : `駅まで${DEP_WALK}分＋余裕${p.margin}分＝電車の${DEP_WALK + p.margin}分前`}${depHol(p.d) ? `<br>${md(p.d)}は土休日ダイヤです。${tmJp(p.tr)}の電車があるか乗り換えで確かめてください` : ''}</div>`;
}
function depSheet(d) {
  const c = depCfg(), p = depPlan(d), t = today(), days = [t, addD(t, 1), addD(t, 2)];
  openSheet(`<h2>出発時刻<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="chips sm" style="padding:0 0 10px">${days.map(x => `<button class="chip ${x === d ? 'on' : ''}" data-act="depOpen" data-v="${x}">${x === t ? '今日' : x === days[1] ? '明日' : `${+x.slice(5, 7)}/${+x.slice(8)}`}（${WD_JP[pd(x).getDay()]}）</button>`).join('')}</div>
  <div class="card" style="margin:0"><div class="pad depform" data-d="${d}">
    <label class="f"><span>乗りたい電車</span><input type="time" id="depTr" value="${esc(p.tr)}"></label>
    <label class="f"><span>着く時刻（任意）</span><input type="time" id="depArr" value="${esc(p.arr)}"></label>
    <label class="f"><span>行き先</span><input id="depDest" value="${esc(p.dest)}" placeholder="学校・バイトなど" maxlength="20"></label>
    <label class="f"><span>その後</span><input id="depAfter" value="${esc(p.after)}" placeholder="作業・授業など" maxlength="30"></label>
    <div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn pri" data-act="depSave">${md(d)}の予定にする</button><button class="btn" data-act="depOff">この日は乗らない</button>${p.own ? `<button class="btn" data-act="depReset">いつもの時刻にもどす</button>` : ''}</div>
  </div></div>
  <div class="card" style="margin:12px 0 0"><div class="pad">
    <div style="font-weight:700">余裕時間</div>
    <div class="row" style="align-items:center;margin-top:6px"><input type="range" id="depMg" min="0" max="15" step="1" value="${c.margin}" aria-label="余裕時間（分）" style="flex:1"><b class="num" id="depMgV" style="min-width:4em;text-align:right">${c.margin}分</b></div>
    <div class="muted" style="font-size:12px;margin-top:4px">家から駅まで${DEP_WALK}分に足して、電車の何分前に家を出るかを決めます。</div>
    <div style="font-weight:700;margin-top:14px">いつもの電車（曜日ごと）</div>
    <div class="depwd">${[2, 3, 4, 5, 6, 0, 1].map(w => `<label><span>${WD_JP[w]}</span><input type="time" data-wd="${w}" value="${esc(c.wd[w] || '')}"></label>`).join('')}</div>
    <div class="muted" style="font-size:12px;margin-top:4px">空にした曜日は、毎回その日の電車を入れる形になります（日・月のバイトの日など）。</div>
    <div class="row" style="margin-top:10px"><button class="btn" data-act="depCfgSave">余裕時間といつもの電車を保存</button></div>
  </div></div>`);
  const r = $('#depMg'); if (r) r.oninput = () => { $('#depMgV').textContent = r.value + '分'; };
}

/* ===== 今日やること（優先度）と進み具合：スケジュールのやることを使う。締切の近さ＋手動の印（★） =====
   印は健康の 'pri:'+やることのキー に { on:1 }（同期する） */
const priKey = x => 'pri:' + String(x.k || '').slice(0, 120);
const priOn = x => { const r = get('health', priKey(x)); return !!(r && r.on); };
function priScore(x, t = today()) {
  const n = x.d ? Math.round((pd(x.d) - pd(t)) / 864e5) : 99;
  return (priOn(x) ? 0 : 1000) + (n < 0 ? 0 : n === 0 ? 100 : n === 1 ? 200 : n <= 3 ? 300 + n : n <= 7 ? 400 + n : 600 + Math.min(n, 300)) - (x.p === 'high' ? 50 : x.p === 'low' ? -20 : 0);
}
function priList() { return ((DL && DL.open) || []).slice().sort((a, b) => priScore(a) - priScore(b) || (a.d || '9').localeCompare(b.d || '9')); }
function dueTag(d, t = today()) {
  if (!d) return '';
  const n = Math.round((pd(d) - pd(t)) / 864e5);
  return `<span class="dn ${n <= 0 ? 'r' : n <= 2 ? 'o' : ''}">${n < 0 ? `期限切れ・${-n}日すぎ` : n === 0 ? '今日まで' : n === 1 ? '明日まで' : `あと${n}日`}</span>`;
}
function progBar(l, a, b, u = '') {
  const pc = b ? Math.round(a / b * 100) : 0;
  return `<div class="pg"><div class="pgh"><span>${l}</span><b class="num">${b ? `${a}/${b}${u}` : '—'}</b></div><div class="pgb" role="progressbar" aria-label="${l}" aria-valuemin="0" aria-valuemax="${b}" aria-valuenow="${a}"><i style="width:${pc}%"></i></div></div>`;
}
/* ===== クイックアクション（よく使う操作をワンタップで） ===== */
const QUICK = [
  { k: 'sch', l: '予定を追加', ic: 'cal', href: SCHEDULE_URL },
  { k: 'dep', l: '電車を決める', ic: 'train', act: 'depOpen' },
  { k: 'sp', l: '話者メモ', ic: 'mic', href: SPEAKER_URL },
  { k: 'kk', l: '支出を記録', ic: 'wallet', href: KAKEIBO_URL },
  { k: 'nk', l: '乗り換え', ic: 'nav', href: NORIKAE_URL },
  { k: 'wd', l: '英単語', ic: 'book', href: '#words', same: 1 },
];
// 「電車を決める」は出発時刻カード、「英単語」は目標・習慣カードが出ているときは重ねない 20261222c
const qDup = k => { try { const c = widCfg(), on = w => c.ids.includes(w) && !c.hide.includes(w); return (k === 'dep' && on('dep')) || (k === 'wd' && on('habit')); } catch (e) { return false; } };
const quickHtml = () => `<div class="qa" role="group" aria-label="クイックアクション">${QUICK.map(q => q.href
  ? `<a class="qab" href="${q.href}" ${q.same ? '' : 'target="_blank" rel="noopener"'}>${IC[q.ic] || ''}<span>${q.l}</span></a>`
  : `<button class="qab" data-act="${q.act}">${IC[q.ic] || ''}<span>${q.l}</span></button>`).join('')}</div>`;

/* ===== MY HOME 追加案（AI掲示板で採用したもの）20261222c =====
   新しいカードは「ホームの並び替え・表示」の最後に足すだけで、今の並びは変えない（締切の大表示だけは先頭に足す）。
   設定は健康の 'cfg:…'（同期する）、日ごとのチェックは 'hb:…' / 'memo:…'、集中タイマーと持ち物のチェックは端末の中だけ */
IC.sun = IC.sun || WXI.sun;
IC.eye = IC.eye || P('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>');
IC.eyeoff = IC.eyeoff || P('<path d="M3 3l18 18"/><path d="M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.7 8.3 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>');
IC.shoe = IC.shoe || P('<path d="M4 16l1-7 4 1 2 3 6 1a3 3 0 013 3v1H4z"/><path d="M4 19h16"/>');
IC.clock = IC.clock || P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>');
IC.link = IC.link || P('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>');
IC.bars = IC.bars || P('<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>');
const hxCfg = (k, def) => { const r = get('health', 'cfg:' + k); return r && Array.isArray(r.items) ? r.items : def; };
const hxSet = (k, items) => put('health', { id: 'cfg:' + k, t: 'hmcfg', items, at: Date.now() });
/* 各カードの「いつの内容か」「読めなかったか」（ホームで分かるように。設定のエラーの記録とは別） */
const upAt = at => { if (!at) return ''; const d = new Date(at); return (ymd(d) === today() ? '' : md(ymd(d)) + ' ') + d.toTimeString().slice(0, 5); };
// 古いデータ・取得失敗のときは、いつのデータかに加えて「何時間前か」も出す 20261222c
const upAgo = at => { if (!at) return ''; const m = Math.floor((Date.now() - at) / 60e3); return m < 10 ? '' : m < 60 ? `・${m}分前` : m < 1440 ? `・${Math.floor(m / 60)}時間前` : `・${Math.floor(m / 1440)}日前`; };
const upAtA = at => upAt(at) + upAgo(at);
// 3つの状態にそろえる 20261222c：正常「○:○○」・古いデータ表示中（最終取得）・取得失敗（最終取得）。max より古ければ「古いデータ」
const failTx = e => !e || /^(更新できませんでした|読めませんでした|読み込めませんでした)$/.test(e) ? '取得失敗' : e;
const upSt = (at, err, act, max) => err ? `<small class="tdt bad">${esc(failTx(err))}${at ? `（最終取得 ${upAtA(at)}）` : ''}</small>` : at && max && Date.now() - at > max ? `<small class="tdt old">古いデータ表示中（最終取得 ${upAtA(at)}）</small>` : at ? `<small class="muted num tdt">${upAt(at)} 更新</small>` : '';
const upLine = (at, err, act) => (at || err) ? `<div class="hxup ${err ? 'bad' : ''}">${err ? `${esc(failTx(err))}${at ? `（最終取得 ${upAtA(at)}）` : ''}${act ? ` <button class="lnk" data-act="${act}">再試行</button>` : ''}` : `${upAt(at)} 更新`}</div>` : '';
/* 習慣の「できた」を1か所で決める（今日のまとめ・おつかれさま・ひとことも同じ答えになる） */
const habOk = (id, d = today()) => { const h = habList().find(x => x.id === id); return !!h && habDone(h, d); };
/* 今日まだのこと（ワンタップで始める）と、できたこと */
function todoNow(t = today()) {
  const T = [], D = [], ws = (() => { try { return wordStats(); } catch (e) { return null; } })(), cs = (() => { try { return codeStats(cLang()); } catch (e) { return null; } })(), st = +(hv(get('health', t) || {}).st || 0);
  (habOk('a_words', t) ? D : T).push(['book', ws && ws.todayTotal ? (ws.todayDone ? `英単語 ${ws.todayDone}/${ws.todayTotal}` : `英単語 ${ws.todayTotal}語`) : '英単語', '#words', ws && ws.due ? `復習 ${ws.due}` : '', 'まず1問（約1分）', 'words']);
  if (cs && cs.todayTotal) (cs.todayDone >= cs.todayTotal ? D : T).push(['code', cs.todayDone ? `コード学習 ${cs.todayDone}/${cs.todayTotal}` : `コード学習 ${cs.todayTotal}問`, '#code', cs.due ? `復習 ${cs.due}` : '', 'まず1問（約1分）', 'code']);
  (habOk('a_diary', t) ? D : T).push(['edit', 'ふりかえり', SCHEDULE_URL, '', '書く']);
  (habOk('a_gym', t) ? D : T).push(['heart', '筋トレ', '#health', '']);
  (habOk('a_steps', t) ? D : T).push(['shoe', st ? `${st.toLocaleString()}歩` : '8,000歩', '', st && st < 8000 ? `あと${(8000 - st).toLocaleString()}歩` : '']);
  hxCfg('habits', []).filter(x => x && x.id && x.n).forEach(x => (habDone(x, t) ? D : T).push(['check', x.n, '!' + x.id, '']));
  return { T, D };
}
const goBtn = ([ic, l, u, sub, go, one], t = today()) => { const in1 = `${IC[ic] || IC.check}<b>${esc(l)}</b>${sub ? `<small>${esc(sub)}</small>` : ''}`;
  if (!u) return `<span class="gob na">${in1}</span>`;
  if (u[0] === '!') return `<button class="gob" data-act="habTog" data-id="${esc(u.slice(1))}" data-d="${t}" aria-pressed="false">${in1}<i>できた</i></button>`;
  return `<a class="gob" href="${u}"${one ? ` data-one="${one}"` : ''}${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${in1}<i>${go || '始める'}</i></a>`; };
// 「まず1問」：英単語は今日の単語のまだの1語を開いた状態で、コード学習は今日の問題から 20261222c
document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('a[data-one]'); if (!a) return;
  try { if (a.dataset.one === 'words') { const d = todaySet(wSet()), id = d.list.find(x => !get('words', x)); if (id) { S.wtab = 'today'; S.openW = id; } else if (wordStats().due) S.wtab = 'review'; } else S.ctab = 'today'; } catch (er) { } }, true);
// 18〜21時は「今すぐの1〜2件」を大きく、残りは畳む（「ほかN件」で開く） 20261222c
const todoEve = (n = new Date()) => n.getHours() >= 18 && n.getHours() < 21;
const todoStrip = (n = new Date()) => { if (niteOn(n)) return todoNite(n); const { T, D } = todoNow(), ev = todoEve(n), sh = ev && !S.todoAll ? T.slice(0, 2) : T, more = T.length - sh.length;
  return `<div class="gol">${T.length ? `<div class="gok">${ev ? '今日やること・今すぐの分（21時まで）' : '今日やること'}</div><div class="gor${ev ? ' now' : ''}">${sh.map(x => goBtn(x)).join('')}${more ? `<button class="gom" data-act="todoAll" aria-expanded="false">ほか${more}件</button>` : ev && S.todoAll && T.length > 2 ? '<button class="gom" data-act="todoAll" aria-expanded="true">たたむ</button>' : ''}</div>` : '<div class="gok">今日の分はぜんぶできました</div>'}${D.length ? `<div class="god">${IC.check}できた：${D.map(x => esc(x[1])).join('・')}</div>` : ''}</div>`; };
// 夜（21〜5時）：ふりかえりだけ残し、ほかは「明日やること（朝までお休み）」にたたむ。0〜4時は前の日のふりかえりを見る 20261222c
function todoNite(n = new Date()) {
  const ld = lifeDay(n), dOk = habOk('a_diary', ld) || habOk('a_diary', ymd(n)), { T } = todoNow(), rest = T.filter(x => x[0] !== 'edit');
  const dia = dOk ? `<div class="god">${IC.check}ふりかえり（${mdS(ld)}）は書きました</div>` : `<div class="gor">${goBtn(['edit', `ふりかえり（${mdS(ld)}）`, SCHEDULE_URL, '', '書く'])}</div>`;
  return `<div class="gol"><div class="gok">今夜やること</div>${dia}${rest.length ? `<details class="gonite"><summary>${IC.moon}明日やること ${rest.length}件（朝5時までお休み）</summary><div class="gor">${rest.map(x => goBtn(x)).join('')}</div></details>` : ''}</div>`;
}
/* 中身がまだ無いカードは1行に畳む（先頭に <!--hx0--> の印） */
const hxEmpty = (ic, ttl, txt, act) => `<!--hx0-->${act[0] === '#' ? `<a class="hx0l" href="${act}">` : `<button class="hx0l" data-act="${act}">`}${IC[ic] || ''}<b>${ttl}</b><span>${txt}</span>${act[0] === '#' ? IC.right + '</a>' : IC.plus + '</button>'}`;
function hxFill(b, h) { if (!b) return; b.innerHTML = h; if (h && !h.startsWith('<!--hx0-->')) b.classList.remove('ufold'); b.classList.toggle('hidden', !h); if (h) b.classList.add('dlbox', 'hx'); b.classList.toggle('hx0', !!h && h.startsWith('<!--hx0-->')); }
const hxBox = (id, inner, cls = '') => inner ? `<div class="dlbox hx ${cls}${inner.startsWith('<!--hx0-->') ? ' hx0' : ''}" id="${id}" data-ht="home">${inner}</div>` : `<div id="${id}" class="hidden" data-ht="home"></div>`;
const hxHead = (ic, l, side = '') => `<div class="dlh"><b>${IC[ic] || ''}${l}</b><span></span>${side}</div>`;
const hxLeft = d => { const n = Math.round((pd(d) - pd(today())) / 864e5); return n === 0 ? '今日' : n === 1 ? '明日' : `あと${n}日`; };

/* 夜モード：21時〜5時。並びはそのままで、締切・ニュースを小さく、日記と動画を上に */
// 夜の区切り：21時〜翌5時を「その日の夜」とする（0〜4時は前の日の夜）。「今夜はやめる」はその夜だけ
// 生活の「今日」：記録やふりかえり、支出のまとめは朝5時で切り替える（予定・天気・出発は暦の日付のまま） 20261222c
const mdS = d => `${+d.slice(5, 7)}/${+d.slice(8, 10)}`;
const lifeDay = (n = new Date()) => n.getHours() < 5 ? addD(ymd(n), -1) : ymd(n);
const niteEve = (n = new Date()) => { const d = new Date(n); if (d.getHours() < 5) d.setDate(d.getDate() - 1); return ymd(d); };
const niteOn = (n = new Date()) => { const h = n.getHours(); return localStorage.getItem('hm_nite') !== 'off' && (h >= 21 || h < 5) && localStorage.getItem('hm_nite_skip') !== niteEve(n); };

/* その日のまとめ（おつかれさま・夜モード・生活ログで使う） */
const hxGym = () => { const s = new Set(); Object.values(gymDB()).forEach(r => { if (r && !r.del && r.t === 'wo' && r.date && (r.items || []).length) s.add(r.date); }); return s; };
function fxRecs(m) {
  const c = KKR.m[m], cur = ym(today()), stale = !c || Date.now() - c.at > (m < cur ? 6 * 3600e3 : 10 * 60e3);
  if (stale && kkPass()) kkLoadMonth(m);
  return c ? c.recs.filter(r => r && r.type === 'expense' && !kkCharge(r) && String(r.date || '').startsWith(m)) : null;
}
function hxSpend(d) { if (!kkPass()) return null; const xs = fxRecs(ym(d)); return xs ? xs.filter(r => String(r.date).slice(0, 10) === d).reduce((a, r) => a + (Number(r.myShare) || 0), 0) : null; }
function daySum(t = today()) {
  const w = (() => { try { return t === today() ? wordStats() : null; } catch (e) { return null; } })();
  return { t, pts: rmX().filter(r => r.d === t).reduce((s, r) => s + (+r.p || 0), 0), st: hv(get('health', t) || {}).st, kg: hv(get('health', t) || {}).w,
    meals: rmMeals(t), words: w && w.todayTotal ? w : null, diary: habOk('a_diary', t), gym: habOk('a_gym', t), stepOk: habOk('a_steps', t), wordOk: habOk('a_words', t), spend: hxSpend(t) };
}
const diaWhen = (n = new Date()) => n.getHours() < 21 && n.getHours() >= 5 ? '21時から書けます' : 'まだ書いていません';
function daySumRows(s, done) {
  // できたことは ✓ つきで控えめに、まだのことは「始める」でそのアプリへ（done のときは、できたことだけ。「始める」は置かない）
  const rw = (k, v, ok, u, gl = '始める') => `<div class="hxr ${ok === true ? 'ok' : ok === false ? 'no' : ''}"><span class="muted">${k}</span><b>${ok === true ? IC.check : ''}${v}${ok === false && u ? ` <a class="lnk hxgo" href="${u}"${/^https?:/.test(u) ? ' target="_blank" rel="noopener"' : ''}>${gl}</a>` : ''}</b></div>`;
  if (done) return doneRows();
  return rw('ポイント', `+${s.pts}pt${s.pts && rmTodayWhy(s.t) ? `<small class="muted">（${esc(rmTodayWhy(s.t))}）</small>` : ''}`) + rw('歩数', s.st ? `${(+s.st).toLocaleString()}歩${s.stepOk ? '（8,000歩 達成）' : ''}` : 'まだ記録なし', s.stepOk ? true : undefined) + (s.words ? rw('英単語', `${s.words.todayDone}/${s.words.todayTotal}語`, !!s.wordOk, '#words') : '')
    + rw('作った料理', s.meals.length ? esc(s.meals.map(m => m.n).join('・')) : 'なし') + rw('筋トレ', s.gym ? 'した' : 'なし', !!s.gym, '#health') + rw('ふりかえり', s.diary ? '記入済み' : diaWhen(), !!s.diary, SCHEDULE_URL, '書く')
    + (s.spend != null ? rw('今日の支出', `<span class="kkamt">${s.spend.toLocaleString()}円</span>`) : '');
  function doneRows() {
    const R = [];
    if (s.pts) { let nx = ''; try { nx = rmNextTx(); } catch (e) { } R.push(rw('ポイント', `+${s.pts}pt`).replace('class="hxr ', 'class="hxr hxw ') + `<div class="hxn muted">${rmTodayWhy(s.t) ? `内訳：${esc(rmTodayWhy(s.t))}${nx ? '・' : ''}` : ''}${nx ? `箱庭のポイントに入ります・${esc(nx)}` : ''}</div>`); }
    if (s.stepOk) R.push(rw('歩数', s.st ? `${(+s.st).toLocaleString()}歩（8,000歩 達成）` : '8,000歩 達成', true));
    if (s.words && s.wordOk) R.push(rw('英単語', `${s.words.todayDone}/${s.words.todayTotal}語`, true));
    if (s.meals.length) R.push(rw('作った料理', esc(s.meals.map(m => m.n).join('・')), true));
    if (s.gym) R.push(rw('筋トレ', 'した', true));
    if (s.diary) R.push(rw('ふりかえり', '記入済み', true));
    let ex = []; try { ex = todoNow().D.filter(x => x[0] === 'code' || x[0] === 'check').map(x => x[1]); } catch (e) { }
    if (ex.length) R.push(rw('ほかにできた', esc(ex.join('・')), true));
    if (s.spend != null) R.push(rw(s.t && s.t !== today() ? `${mdS(s.t)}の支出` : '今日の支出', `<span class="kkamt">${s.spend.toLocaleString()}円</span>`));
    return R.join('') || '<div class="muted hxs">まだ記録はありません。やることは「目標・習慣」の今日やることにあります</div>';
  }
}

/* 1. 締切が今日・明日のときは、ホームの上に大きく */
const DL_BIG = /修論|修士論文|卒論|卒業論文|論文|審査|発表|公聴会|学会|原稿|最終報告|本提出|試験|面接|入社/;
const DL_MS = [30, 14, 7, 3, 2, 1, 0];   // 強く出す節目（あと○日）
const dlNet = (t, d) => { let n = 0; for (let x = t; x < d && n < 400; x = addD(x, 1)) { const md0 = x.slice(5); if (!((DL && DL.hol) || {})[x] && !(md0 >= '12-29' || md0 <= '01-03')) n++; } return n; };
const dlAck = () => { try { return JSON.parse(localStorage.getItem('hm_dlack') || '{}'); } catch (e) { return {}; } };
function dlHeavyHtml() {
  const t = today(); if (!DL || !DL.up) return '';
  const xs = DL.up.filter(x => x.d > addD(t, 1) && x.d <= addD(t, 60) && (DL_BIG.test(x.t) || x.p === 'high') && !dlIsFun(x.t)).slice(0, 2);   // 今日・明日の分は下の大表示に出る。楽しみな予定は出さない 20261222c
  if (!xs.length) return '';
  const A = dlAck();
  // 20261222c 2週間より先で、いま目立たせる節目でないものは1行にまとめる（今週・節目のものだけ大きく）
  const isQ = x => { const n = Math.round((pd(x.d) - pd(t)) / 864e5), k = (x.key || x.t) + '|' + n; return n > 14 && !(DL_MS.includes(n) && !A[k]); };
  // 大きく出す締切より早いものは、必ずその上に並べる（あとの締切だけが目立たないように） 20261222h
  const lastD = xs.filter(x => !isQ(x)).map(x => x.d).pop() || '', main = xs.filter(x => !isQ(x) || x.d < lastD), qs = xs.filter(x => !main.includes(x));
  const netTx = (x, n) => { const net = dlNet(t, x.d); return net !== n ? `・祝日と年末年始を除くと${net}日` : ''; };
  const ql = qs.length ? `<div class="dlhq muted">${IC.flag}<span>ほかの大きな締切：${qs.map(x => `${esc(x.t)}（${md(x.d)}・あと${Math.round((pd(x.d) - pd(t)) / 864e5)}日${netTx(x, Math.round((pd(x.d) - pd(t)) / 864e5))}）`).join('・')}。14日前・7日前・3日前・前日に大きく出します</span></div>` : '';
  if (!main.length) return `<div class="dlhv">${ql}</div>`;
  return `<div class="dlhv">${main.map(x => { const n = Math.round((pd(x.d) - pd(t)) / 864e5), net = dlNet(t, x.d), ms = DL_MS.includes(n), k = (x.key || x.t) + '|' + n, ack = A[k], strong = ms && !ack, nm = DL_MS.find(m => m < n);
    return `<div class="dlhr${strong ? ' st' : ' q'}">${IC.flag}<span><b>${esc(x.t)}</b>${DL_BIG.test(x.t) ? '<i class="dlhk">大きな締切</i>' : '<i class="dlhk">優先度：高</i>'}<small class="num">${md(x.d)}・${n === 0 ? '今日' : `あと${n}日`}${n > 0 && net !== n ? `（祝日と年末年始を除くと${net}日）` : ''}${!strong && nm != null ? `・${nm === 0 ? '当日' : `あと${nm}日`}にまた目立たせます` : ''}</small></span>${strong ? `<button class="lnk" data-act="dlAck" data-k="${esc(k)}" title="次の節目まで目立たない表示にします">確認した</button>` : ms && ack ? `<button class="lnk" data-act="dlUnack" data-k="${esc(k)}">戻す</button>` : ''}</div>`; }).join('')}${ql}</div>`;
}
function dlBigHtml() {
  const t = today(); if (!DL || DL.day !== t || !DL.up) return '';
  return dlHeavyHtml() + (niteOn() ? '' : dlBigMain());   // 夜は今日・明日の締切を「おやすみ前の時間」にまとめて出す 20261222h
}
// 今日・明日の締切が大きく出ているときは、秘書メモで同じ締切をくり返さない
const dlBigOn = () => { try { const c = widCfg(); return c.ids.includes('dlbig') && !c.hide.includes('dlbig') && !!DL && DL.day === today() && DL.up.some(x => x.d === today() || x.d === addD(today(), 1)); } catch (e) { return false; } };
function dlBigMain() {
  const t = today();
  const xs = DL.up.filter(x => x.d === t || x.d === addD(t, 1)); if (!xs.length) return '';
  const td = xs.filter(x => x.d === t).length;
  return `<a class="dlbig ${td ? 'r' : ''}" href="${SCHEDULE_URL}" target="_blank" rel="noopener"><span class="dbk">${IC.flag}${td ? `今日（${mdS(today())}）が締切・未完了 ${td}件` : `明日（${mdS(addD(today(), 1))}）が締切`}${td && xs.length > td ? `・明日 ${xs.length - td}件` : ''}</span>
    ${xs.slice(0, 3).map(x => `<span class="dbl"><b>${esc(x.t)}</b><small class="num">${x.d === t ? '今日' : '明日'}${x.tm ? ' ' + x.tm : ''}</small></span>`).join('')}${xs.length > 3 ? `<small class="muted">ほか ${xs.length - 3}件</small>` : ''}</a>`;
}

/* 2. 出発時刻：運行情報に遅れが出ていたら、早めの出発をすすめる */
function depDelay(p) {
  const d = TI && TI.data; if (!d || !d.ok || !d.lines || !d.at || Date.now() - d.at > 90 * 60e3 || !tmOk(p.leave)) return '';
  const bad = TR_KEYS.filter(([k]) => d.lines[k] && !d.lines[k].normal).map(([k, n]) => `${n} ${d.lines[k].word || d.lines[k].status || ''}`.trim());
  if (!bad.length) return '';
  return `<div class="depw">${IC.train}<span>遅れが出ています（${esc(bad.slice(0, 2).join('・'))}）。10分早い <b class="num">${tmJp(minTm(tmMin(p.leave) - 10))}</b> に出ると安心です</span></div>`;
}

/* 3. 今日のひとことに合わせたよちりゅうの動画（季節・天気・時間で選ぶ） */
function hqVidK(n = new Date()) {
  const t = ymd(n), h = n.getHours();
  try { const sv = rmSeason(t).map(z => RM_SEAV[z.id]).find(Boolean); if (sv) return sv; } catch (e) { }
  const w = wxToday(); if (w && (w.ic === 'rain' || w.ic === 'thunder')) return 'rain'; if (w && w.ic === 'snow') return 'snowman';
  if (rmXmas(t)) return 'xmas';
  return h >= 21 || h < 5 ? 'sleeping' : h < 10 ? 'morning' : h < 15 ? 'sakura' : h < 18 ? 'diary' : 'pudding';
}
const hqVidBtn = () => { const k = hqVidK(); return `<button class="hqv" data-act="rmVid" data-k="${k}" aria-label="よちりゅうの動画（${esc(RM_VIDS[k] || '')}）を見る">${IC.sparkle}<span>${esc(RM_VIDS[k] || '動画')}の動画</span></button>`; };

/* 3. 今週の進み具合とごほうび */
function wkHtml() {
  const t = today(), ws = weekStart(), days = Array.from({ length: 7 }, (_, i) => addD(ws, i));
  const g = (DL && DL.day === t && DL.prog && DL.prog.wk) || [0, 0];
  const pts = days.map(d => d > t ? null : rmX().filter(r => r.d === d).reduce((s, r) => s + (+r.p || 0), 0)), sum = pts.reduce((a, b) => a + (b || 0), 0);
  const hb = habWeek(days.filter(d => d <= t)), allDone = g[1] > 0 && g[0] >= g[1], wkend = [0, 5, 6].includes(pd(t).getDay());
  let goal = null; try { goal = rmGoal(); } catch (e) { }
  const need = goal ? Math.max(0, goal.p - rmBal()) : 0;
  const rew = allDone ? ['今週の締切はぜんぶ終わりました。おつかれさまでした', 'celebration', 'お祝いの動画'] : wkend ? ['週末です。今週の分をふりかえって、ひと休みしましょう', 'onsen', 'ひと休みの動画'] : null;
  return hxHead('bars', '今週の進み具合', `<span class="muted num">${md(ws)}〜${md(addD(ws, 6))}</span>`) + `<div class="pad hxp">
    ${progBar('今週が期限のやること（終わった数／全部）', g[0] || 0, g[1] || 0, '件')}${hb[1] ? progBar('今週の習慣（できた回数／全部）', hb[0], hb[1], '回') : ''}
    <div class="wkd">${days.map((d, i) => `<span class="${d === t ? 'td' : ''} ${pts[i] ? 'on' : ''}"><small>${WD_JP[pd(d).getDay()]}</small><b class="num">${pts[i] == null ? '' : pts[i]}</b></span>`).join('')}</div>
    <div class="muted hxs">今週のポイント <b class="num">${sum}</b>pt${goal ? `・${need ? `あと <b class="num">${need}</b>pt で「${esc(goal.name)}」` : `「${esc(goal.name)}」と交換できます`}` : ''}</div>
    ${rew ? `<div class="wkr">${IC.gift}<span>${rew[0]}</span><button class="btn sm" data-act="rmVid" data-k="${rew[1]}">${rew[2]}</button></div>` : ''}</div>`;
}

/* 4. 生活ログ（歩数・体重・ポイント・料理・筋トレ・支出を日ごとに） */
// 歩数の平均：記録のない日を0歩と数えない。途中の今日も入れない 20261222d
function stAvg(ds) { const t = today(), xs = ds.filter(d => d < t).map(d => +(hv(get('health', d) || {}).st || 0)).filter(v => v > 0); return { n: xs.length, v: xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0 }; }
function logHtml() {
  const t = today(), days = Array.from({ length: 7 }, (_, i) => addD(t, i - 6)), st = days.map(d => +(hv(get('health', d) || {}).st || 0)), mx = Math.max(8000, ...st), av = stAvg(days);
  return hxHead('bars', '生活ログ', `<a class="lnk" href="#log">くわしく ›</a>`) + `<div class="pad hxp"><div class="lgb" aria-label="この1週間の歩数">${days.map((d, i) => `<span title="${md(d)} ${st[i] ? st[i].toLocaleString() + '歩' : '記録なし'}"><i style="height:${Math.round(st[i] / mx * 100)}%"></i><small>${WD_JP[pd(d).getDay()]}</small></span>`).join('')}</div>
    <div class="muted hxs">${av.n ? `この1週間の歩数 平均 <b class="num">${av.v.toLocaleString()}</b>歩<small>（記録のある${av.n}日。今日は途中なので数えません）</small>` : 'この1週間の歩数の記録はまだありません'}</div>
    <div class="row hxbtn"><a class="btn sm" href="#log">${IC.bars}生活ログ</a><a class="btn sm" href="#memories">${IC.book}思い出アーカイブ</a></div></div>`;
}
VIEWS.log = () => {
  const t = today(), gym = hxGym(), days = Array.from({ length: 14 }, (_, i) => addD(t, -i));
  const row = d => { const h = hv(get('health', d) || {}), p = rmX().filter(r => r.d === d).reduce((s, r) => s + (+r.p || 0), 0), m = rmMeals(d), sp = hxSpend(d);
    return `<div class="lgr"><b class="num">${md(d)}</b><span class="num">${h.st ? (+h.st).toLocaleString() + '歩' : '—'}</span><span class="num">${h.w != null ? h.w + 'kg' : '—'}</span><span class="num">${p ? '+' + p + 'pt' : '—'}</span><span>${m.length ? esc(m.map(x => x.n).join('・')) : '—'}</span><span>${gym.has(d) ? '筋トレ' : '—'}</span><span class="num">${sp == null ? '—' : `<span class="kkamt">${sp.toLocaleString()}円</span>`}</span></div>`; };
  const wk = i => { const ws = addD(weekStart(), -7 * i), ds = Array.from({ length: 7 }, (_, j) => addD(ws, j)).filter(d => d <= t);
    const sp = ds.map(hxSpend); return { ws, avg: stAvg(ds).v, gym: ds.filter(d => gym.has(d)).length, meal: ds.reduce((a, d) => a + rmMeals(d).length, 0),
      pt: ds.reduce((a, d) => a + rmX().filter(r => r.d === d).reduce((s, r) => s + (+r.p || 0), 0), 0), sp: sp.some(v => v == null) ? null : sp.reduce((a, b) => a + b, 0) }; };
  const W = [0, 1, 2, 3].map(wk), mxs = Math.max(1, ...W.map(x => x.avg));
  return hd('生活ログ') + `<div class="page">${heroX('LIFE LOG', 'この2週間の記録を、まとめて')}
  <p class="muted" style="margin:12px 16px 4px;line-height:1.6">ホームにある記録（健康・箱庭のポイント・献立の「作った」・筋トレアプリ・家計簿アプリ）をまとめて見ます。新しく記録するものはありません。</p>
  <div class="sec"><h3>週ごと</h3><span class="muted">日曜はじまり</span></div>
  <div class="card"><div class="pad">${W.map(x => `<div class="lgw"><b class="num">${md(x.ws)}〜</b><span class="lgbar"><i style="width:${Math.round(x.avg / mxs * 100)}%"></i></span><span class="muted num">${x.avg ? `平均${x.avg.toLocaleString()}歩` : '歩数の記録なし'}・筋トレ${x.gym}日・料理${x.meal}回・${x.pt}pt${x.sp != null ? `・支出 <span class="kkamt">${x.sp.toLocaleString()}円</span>` : ''}</span></div>`).join('')}</div></div>
  <div class="sec"><h3>日ごと（2週間）</h3>${kkPass() ? '' : '<span class="muted">支出は家計簿アプリとつなぐと出ます</span>'}</div>
  <div class="card lgt"><div class="lgr lgh"><b>日付</b><span>歩数</span><span>体重</span><span>pt</span><span>料理</span><span>筋トレ</span><span>支出</span></div>${days.map(row).join('')}</div></div>`;
};

/* 4. 秘書メモ：ホームのデータから「今日やること」を並べる（AIは使わず、決まったルールで） */
function secItems() {
  const t = today(), n = new Date(), h = n.getHours(), L = [], wd = pd(t).getDay();
  if (DL && DL.day === t) {
    if (DL.over) L.push(['flag', `期限切れのやることが ${DL.over}件あります`, SCHEDULE_URL, 'r']);
    const td = DL.up.filter(x => x.d === t); if (td.length && !dlBigOn()) L.push(['flag', `今日が締切：${td.slice(0, 2).map(x => x.t).join('、')}${td.length > 2 ? ` ほか${td.length - 2}件` : ''}`, SCHEDULE_URL, 'r']);
    priList().filter(priOn).slice(0, 2).forEach(x => L.push(['star', `★ ${x.t}${x.d ? `（${md(x.d)}まで）` : ''}`, SCHEDULE_URL]));
  }
  const tm = depDay(addD(t, 1)); if (h >= 18 && !tm.tr && wd !== 6 && !depNone(tm)) L.push(['train', '明日乗る電車がまだ決まっていません', '#dep']);
  if (needWeight()) L.push(['scale', '今日の体重がまだです', '#health']);
  const hb = habToday(); if (hb[1] && hb[0] < hb[1] && h >= 12) L.push(['check', `今日の習慣 あと${hb[1] - hb[0]}つ`, '#habit']);
  const mm = recs('health').filter(r => r.t === 'memo').length; if (mm) L.push(['edit', `ちょこっとメモが ${mm}件あります`, '#memo']);
  if ([0, 5, 6].includes(wd)) L.push(['chef', '来週の献立と買い物リストを見ておく', '#food']);
  if (h >= 21 || h < 5) L.push(['book', '寝る前にふりかえりを書く', SCHEDULE_URL]);
  return L;
}
function secHtml() {
  const L = secItems();
  const unk = !pass ? '予定と締切はログインすると確認できます' : !isSure(fresh('cal')) ? `急ぎのことは未確認（予定と締切は${DL ? upAt(DL.at) + '時点' : 'まだ読めていません'}）` : '';   // 20261222c 確かめられないときは「ありません」と言わない
  if (!L.length) return `<!--hx0--><div class="hx0l">${IC.list}<b>秘書メモ</b><span>${unk || '今日は急ぎのことはありません'}</span></div>`;
  return hxHead('list', '秘書メモ（今日やること）') + `<div class="pad hxp">${L.length ? L.map(([ic, tx, u, c]) => { const in1 = `${IC[ic] || ''}<span>${esc(tx)}</span>${IC.right}`; return u[0] === '#' && !VIEWS[u.slice(1)] ? `<button class="secr ${c || ''}" data-act="hxJump" data-v="${u.slice(1)}">${in1}</button>` : `<a class="secr ${c || ''}" href="${u}" ${/^https?:/.test(u) ? 'target="_blank" rel="noopener"' : ''}>${in1}</a>`; }).join('')
    : `<div class="muted">${unk || '今日は急ぎのことはありません。'}</div>`}<div class="muted hxs">締切・★・電車・体重・習慣・メモ・献立から、決まったルールで並べています</div></div>`;
}

/* 4. 思い出アーカイブ：ふりかえり・過去の予定・作った料理・行きつけ・記念日・箱庭のおでかけを月ごとに */
function memItems() {
  const t = today(), L = [];
  try { const X = slIdx(); Object.keys(X).forEach(d => { const c = slCalc(d, Date.now(), X), ms = c.notes.filter(x => x.k === 'memo').map(x => x.txt); if (!c.rows.length && !c.notes.length) return;
    L.push({ d, k: 'pl', t: [c.mins ? `学校で作業 ${slHM(c.mins)}` : '', c.lunch.length ? `お昼 ${c.lunch.map(x => slSpan(x[0], x[1])).join('、')}` : '', c.notes.some(x => x.k === 'lunch') ? 'お昼を学校で' : '', ...ms].filter(Boolean).join('・') || '学校', s: '場所のログ' }); }); } catch (e) { }   // 20261223e 自動の記録も入れる
  Object.entries(SRCH.dia || {}).forEach(([d, v]) => { const c = v.claude || {}, mi = v.mine || {}; if (c.summary || mi.text || mi.th) L.push({ d, k: 'dia', t: c.summary || mi.text || '写真', th: mi.th, s: (c.did || []).slice(0, 3).join('／') }); });
  ((SRCH.sch || {}).events || []).forEach(e => { const d = String((e && e.start) || '').slice(0, 10); if (e && d && d < t && d >= addD(t, -365)) L.push({ d, k: 'ev', t: e.title || '(無題)', s: e.location || '' }); });
  recs('food').forEach(r => { const m = /^meal:(\d{4}-\d\d-\d\d):(\d+)$/.exec(r.id || ''); if (!m || !r.on) return; const p = planOf(m[1]).meals[+m[2]]; if (!p) return; const d = addD(m[1], p.d); if (d <= t) L.push({ d, k: 'meal', t: String((p.dish || [])[0] || p.q || '料理').replace(/（.*?）/g, ''), s: p.t || '' }); });
  recs('travel').filter(p => p.list === 'reg' && p.u).forEach(p => { const d = ymd(new Date(p.u)); if (d <= t) L.push({ d, k: 'tv', t: p.name, s: p.addr || '' }); });
  rmB().filter(b => b.cat === 'おでかけ' || b.cat === 'ごちそう').forEach(b => L.push({ d: b.d, k: 'rm', t: `${rmCfg().name}と${b.name}`, s: '箱庭' }));
  return L.sort((a, b) => b.d.localeCompare(a.d));
}
const MEM_K = { pl: ['pin', '学校のログ'], dia: ['book', 'ふりかえり'], ev: ['cal', '予定'], meal: ['chef', '作った料理'], tv: ['pin', '行きつけ'], rm: ['gift', '箱庭'] };
function memHtml() {
  const q = norm(S.memq || ''), xs = memItems().filter(x => !q || norm(`${x.t} ${x.s}`).includes(q));
  const st = [SRCH.busy ? 'ふりかえり・予定を読み込み中…' : '', SRCH.diaErr ? 'ふりかえり：' + SRCH.diaErr : '', SRCH.schErr ? '予定：' + SRCH.schErr : ''].filter(Boolean);
  const head = st.length ? `<div class="muted srst">${st.map(esc).join('<br>')}</div>` : '';
  if (!xs.length) return head + `<div class="empty">${q ? `「${esc(S.memq)}」は見つかりませんでした。` : SRCH.busy || (pass && !SRCH.dia && !SRCH.diaErr) ? 'ふりかえりと予定を読み込み中です。少し待つと、ここに月ごとに並びます。' : (SRCH.diaErr || SRCH.schErr) ? '読めませんでした。<button class="lk" data-act="memRetry">もう一度</button>' : 'まだ思い出がありません。ふりかえりや予定が入ると、ここに月ごとに並びます。'}</div>`;
  const by = {}; xs.slice(0, 400).forEach(x => (by[x.d.slice(0, 7)] = by[x.d.slice(0, 7)] || []).push(x));
  return head + Object.entries(by).map(([m, ys]) => `<div class="sec"><h3>${+m.slice(0, 4)}年${+m.slice(5)}月</h3><span class="muted">${ys.length}件</span></div><div class="card">${ys.map(x => {
    const [ic, l] = MEM_K[x.k], th = x.th && /^data:image\/jpeg;base64,/.test(x.th) ? `<img class="srth" src="${esc(x.th)}" alt="">` : '';
    const inner = `<b class="num memd">${md(x.d)}</b>${th}<span class="memt"><b>${esc(String(x.t).slice(0, 80))}</b><span class="muted">${IC[ic] || ''}${l}${x.s ? ' · ' + esc(String(x.s).slice(0, 60)) : ''}</span></span>`;
    return x.k === 'dia' ? `<button class="srr memr" data-act="srDia" data-id="${x.d}">${inner}${IC.right}</button>` : `<div class="srr memr">${inner}</div>`; }).join('')}</div>`).join('');
}
function updMem() { const b = $('#memRes'); if (b) b.innerHTML = memHtml(); }
VIEWS.memories = () => {
  loadSrch();
  return hd('思い出アーカイブ') + `<div class="page">${heroX('MEMORIES', '書いたこと・行った場所・作った料理')}
  <div class="search">${IC.search}<input id="memq" data-on="memq" type="search" value="${esc(S.memq || '')}" placeholder="ことば・場所・料理で探す" aria-label="思い出を探す" autocomplete="off"></div>
  <p class="muted" style="margin:10px 16px 4px;line-height:1.6">ふりかえり（${md(DIARY_START)}から）・この1年の予定・献立で作った料理・行きつけに入れた場所・箱庭のおでかけを、新しい順に並べます。</p>
  <div id="memRes">${memHtml()}</div></div>`;
};

/* 5. 帰ってきたら「おつかれさま」（17〜21時。21時からは夜モードの上の枠に替わる） */
function otsuHtml(n = new Date()) {
  const h = n.getHours(); if (h < 17 || h >= 21 || localStorage.getItem('hm_otsu') === today()) return '';
  const s = daySum(), k = s.meals.length ? 'pudding' : (+s.st || 0) >= 8000 ? 'sakura' : s.diary ? 'diary' : 'onsen';
  // できたことだけを並べる枠（まだのことの「始める」は「目標・習慣」の今日やることへ） 20261222c
  return hxHead('smile', 'おつかれさま', `<button class="lnk" data-act="otsuX">今日はとじる</button>`) + `<div class="pad hxp"><div class="muted hxs" style="margin:0 0 6px">今日もおつかれさまでした。今日できたことです。</div><div class="hxsum">${daySumRows(s, true)}</div>
    <div class="row hxbtn"><button class="btn sm pri" data-act="rmVid" data-k="${k}">${IC.sparkle}よちりゅうの「${esc(RM_VIDS[k])}」</button></div></div>`;
}

/* 6. 週末（金〜日）に、来週の予定と献立 */
function wkendHtml() {
  const t = today(), wd = pd(t).getDay(); if (![0, 5, 6].includes(wd)) return '';
  const ws = wd === 0 ? weekStart() : addD(weekStart(), 7), we = addD(ws, 6), from = wd === 0 ? addD(t, 1) : ws;
  const ev = ((DL && DL.ev) || []).filter(e => e.d >= from && e.d <= we);
  let meals = []; try { meals = planOf(ws).meals; } catch (e) { }
  const days = Array.from({ length: 7 }, (_, i) => addD(ws, i)).filter(d => d >= from);
  const busy = d => ev.filter(e => e.d === d).length >= 2;
  const rows = days.map(d => { const w = pd(d).getDay(), es = ev.filter(e => e.d === d), ms = meals.filter(m => m.d === w);
    if (!es.length && !ms.length) return ''; return `<div class="wkn"><b class="num">${md(d)}</b><span>${es.length ? es.slice(0, 2).map(e => `<span class="wke">${e.tm ? `<i class="num">${e.tm}</i>` : ''}${esc(e.t)}</span>`).join('') + (es.length > 2 ? `<small class="muted">ほか${es.length - 2}件</small>` : '') : '<small class="muted">予定なし</small>'}
      ${ms.length ? `<span class="wkm">${IC.chef}${esc(ms.map(m => `${m.t}：${String((m.dish || [])[0] || m.q || '').replace(/（.*?）/g, '')}`).join(' / '))}</span>` : ''}${busy(d) && ms.length ? '<small class="wkb">予定が多い日。作り置きか簡単なものに</small>' : ''}${(() => { const o = eatOut(d); return o && ms.some(m => /夜|夕/.test(m.t)) ? `<small class="wkb">夜は予定あり（${esc(o.t.slice(0, 12))}）。夜の分は作らなくてよさそう</small>` : ''; })()}</span></div>`; }).join('');
  return hxHead('cal', wd === 0 ? '今週の予定と献立' : '来週の予定と献立', `<button class="lnk" data-act="wkendFood" data-v="${ws === weekStart() ? 0 : 1}">献立 ›</button>`) + `<div class="pad hxp">${rows || '<div class="muted">予定と献立はまだありません。</div>'}
    ${!DL ? '<div class="muted hxs">予定はスケジュールアプリから読み込み中です</div>' : ''}</div>`;
}

/* 7. 集中タイマー（25分作業・5分休憩）。作業時間は保存しない。終わったら作業ログをワンタップで開ける */
const FOC = { work: 25, rest: 5 };
const focGet = () => { try { return JSON.parse(localStorage.getItem('hm_focus') || 'null') || { m: 'work', end: 0, left: FOC.work * 60 }; } catch (e) { return { m: 'work', end: 0, left: FOC.work * 60 }; } };
const focPut = s => localStorage.setItem('hm_focus', JSON.stringify(s));
const focLeft = s => s.end ? Math.max(0, Math.round((s.end - Date.now()) / 1000)) : s.left;
const focUrl = () => { const r = get('health', 'cfg:focus'); return r && /^https:\/\//.test(r.url || '') ? r.url : SCHEDULE_URL; };
let focIv = 0, focDone = '';
function focTick() {
  const s = focGet();
  if (s.end && focLeft(s) <= 0) {
    const was = s.m, nx = was === 'work' ? 'rest' : 'work';
    focPut({ m: nx, end: 0, left: FOC[nx] * 60 }); focDone = was;
    try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { }
    toast(was === 'work' ? '25分たちました。5分休みましょう' : '休憩おわり。次の25分をはじめましょう');
  }
  // 動いている間は数字と棒だけ変える（毎秒カードごと作り直すと、ボタンが押しにくい） 20261222d
  const b = $('#focBox'), n = focGet(), l = focLeft(n), T = $('#focT'), i = b && b.querySelector('.pgb i');
  if (b && n.end && T && i && b.dataset.run === n.m + n.end) { T.textContent = `${pad(Math.floor(l / 60))}:${pad(l % 60)}`; i.style.width = Math.round((1 - l / (FOC[n.m] * 60)) * 100) + '%'; }
  else if (b) { b.innerHTML = focHtml(); b.dataset.run = n.end ? n.m + n.end : ''; }
  if (!focGet().end) { clearInterval(focIv); focIv = 0; }
}
const focRun = () => { if (!focIv) focIv = setInterval(focTick, 1000); };
function focHtml() {
  const s = focGet(), l = focLeft(s), run = !!s.end, tot = FOC[s.m] * 60;
  return hxHead('clock', '集中タイマー', `<button class="lnk" data-act="focCfg">作業ログの場所</button>`) + `<div class="pad hxp foc ${s.m}">
    <div class="chips sm" role="group" aria-label="タイマーの種類">${[['work', '作業 25分'], ['rest', '休憩 5分']].map(([k, n]) => `<button class="chip ${s.m === k ? 'on' : ''}" data-act="focMode" data-v="${k}" aria-pressed="${s.m === k}">${n}</button>`).join('')}</div>
    <div class="focT num" id="focT" role="timer" aria-live="off">${String(Math.floor(l / 60)).padStart(2, '0')}:${String(l % 60).padStart(2, '0')}</div>
    <div class="pgb"><i style="width:${Math.round((1 - l / tot) * 100)}%"></i></div>
    <div class="row hxbtn"><button class="btn sm pri" data-act="focGo">${run ? '一時停止' : l < tot ? '再開' : 'はじめる'}</button><button class="btn sm" data-act="focReset">リセット</button>
      <a class="btn sm ${focDone === 'work' ? 'pri' : ''}" href="${esc(focUrl())}" target="_blank" rel="noopener" data-act="focLog">${IC.ext}作業ログを開く</a></div>
    <div class="muted hxs">作業した時間は記録しません。</div></div>`;
}

/* 8. 天気から服装・持ち物のひとこと＋予定に合わせた持ち物チェック（18時からは明日の分） */
const BRING_DEF = ['財布', 'スマホ・定期', '鍵', 'モバイルバッテリー'];
const BRING_RULE = [[/ジム|筋トレ|トレーニング/, 'トレーニングウェア・タオル'], [/授業|ゼミ|研究|大学|学校|輪講|実験|研究室/, 'PC・充電器'], [/発表|報告|ゼミ|面談|中間|審査/, '発表資料'], [/病院|歯医者|歯科|クリニック|診察|健診/, '保険証'], [/旅行|帰省|出張|泊/, '着替え・充電器'], [/飲み会|食事会|懇親会|忘年会|新年会|送別会/, '現金'], [/面接|説明会|研修|入社|内定/, '書類・筆記用具'], [/バイト/, 'バイトの持ち物']];
function wearInfo(n = new Date()) {
  const t = ymd(n), d = n.getHours() >= 18 ? addD(t, 1) : t, dl = (((S.wx || {}).d || {})[wxLoc(d)] || {}).daily || {}, j = (dl.time || []).indexOf(d);
  const w = j < 0 ? null : { ic: WMO((dl.weather_code || [])[j])[0], hi: (dl.temperature_2m_max || [])[j], lo: (dl.temperature_2m_min || [])[j], pr: (dl.precipitation_probability_max || [])[j] };
  const tips = [], add = [];
  if (w) {
    const u = umbLv(w); if (u === 3) { tips.push(`雨の確率${w.pr == null ? 'が高い日' : Math.round(w.pr) + '%'}。傘を持っていきましょう`); add.push('傘'); }
    else if (u === 2) { tips.push(`雨の確率${Math.round(w.pr)}%。折りたたみ傘があると安心`); add.push('折りたたみ傘'); }
    else if (u === 1) tips.push(`雨の確率${Math.round(w.pr)}%。折りたたみ傘は任意`);
    if (w.ic === 'snow') tips.push('雪の予報。すべりにくい靴で');
    if (w.lo != null && w.lo <= 5) tips.push(`最低${Math.round(w.lo)}℃。コートと手袋を`);
    else if (w.lo != null && w.lo <= 8) tips.push(`最低${Math.round(w.lo)}℃。コートがあると安心`);
    else if (w.lo != null && w.lo <= 12) tips.push(`最低${Math.round(w.lo)}℃。上着を一枚`);
    if (w.hi != null && w.hi >= 28) { tips.push(`最高${Math.round(w.hi)}℃。半袖と水分を`); add.push('飲み物'); }
    if (w.hi != null && w.lo != null && w.hi - w.lo >= 10) tips.push('朝晩の差が大きい日。脱ぎ着しやすい服で');
  }
  const ev = ((DL && DL.ev) || []).filter(e => e.d === d), p = depPlan(d), txt = ev.map(e => e.t).join(' ') + ' ' + (p.dest || '') + ' ' + (p.after || '');
  BRING_RULE.forEach(([re, it]) => { if (re.test(txt)) add.push(it); });
  if (/発表|セミナー|懇親会|面接|審査|会食/.test(txt)) tips.push('発表や懇親会がある日。きれいめで脱ぎ着しやすい服で');   // 20261222c
  if (/発表|報告|審査/.test(txt)) add.push('USBメモリ（予備）・変換アダプタ');
  return { d, w, tips, items: [...new Set([...hxCfg('bring', BRING_DEF), ...add])], ev };
}
const bringChk = d => { try { const o = JSON.parse(localStorage.getItem('hm_bring') || '{}'); return o.d === d ? o.on || [] : []; } catch (e) { return []; } };
function wearOpen(I, n = new Date()) {
  if (S.wearOpen === I.d) return true;
  if (I.ev.length) return true;   // 予定がある日
  const p = depPlan(I.d); if (!p.tr || !tmOk(p.leave)) return false;
  if (I.d !== today()) return true;   // 夜に明日の準備
  const left = tmMin(p.leave) - (n.getHours() * 60 + n.getMinutes()); return left >= -10 && left <= 120;   // 出発の2時間前から
}
function wearHtml() {
  const I = wearInfo(), on = bringChk(I.d), lab = I.d === today() ? '今日' : '明日';
  if (!wearOpen(I)) return `<!--hx0--><button class="hx0l" data-act="wearOpen" data-v="${I.d}">${IC.sun}<b>${lab}の服装・持ち物</b><span>${I.tips.length ? esc(I.tips.slice(0, 2).join('・')) : '開くと持ち物をチェックできます'}</span>${IC.right}</button>`;
  return hxHead('sun', `${lab}の服装・持ち物`, `<button class="lnk" data-act="bringEdit">いつもの持ち物</button>`) + `<div class="pad hxp">
    <div class="wrt">${I.tips.length ? I.tips.map(x => `<span>${esc(x)}</span>`).join('') : `<span class="muted">${I.w ? 'とくに気をつけることはありません' : '天気を読み込み中…'}</span>`}</div>
    <div class="brl" role="group" aria-label="${lab}の持ち物">${I.items.map(x => { const c = on.includes(x); return `<button class="brc ${c ? 'on' : ''}" data-act="bringTog" data-v="${esc(x)}" data-d="${I.d}" aria-pressed="${c}">${c ? IC.check : '<i></i>'}<span>${esc(x)}</span></button>`; }).join('')}</div>
    <div class="muted hxs">${on.filter(x => I.items.includes(x)).length}/${I.items.length} 準備できた${I.ev.length ? `・予定「${esc(I.ev.slice(0, 2).map(e => e.t).join('」「'))}」から足しています` : ''}</div></div>`;
}

/* 9. ちょこっとメモ（1行でためておく。ほかの端末にも同期） */
function memoHtml() {
  const xs = recs('health').filter(r => r.t === 'memo').sort((a, b) => (b.at || 0) - (a.at || 0)), all = S.memoAll;
  return hxHead('edit', 'ちょこっとメモ', xs.length ? `<span class="muted num">${xs.length}件</span>` : '') + `<div class="pad hxp">
    <div class="row memi"><input id="memoIn" maxlength="120" placeholder="思いついたことを1行で" aria-label="メモを書く" enterkeyhint="done"><button class="btn sm pri" data-act="memoAdd">${IC.plus}追加</button></div>
    ${(all ? xs : xs.slice(0, 5)).map(r => `<div class="memo"><span>${esc(r.tx)}</span><small class="muted num">${md(ymd(new Date(r.at || Date.now())))}</small><button class="icb" data-act="memoDel" data-id="${esc(r.id)}" aria-label="「${esc(r.tx.slice(0, 20))}」を消す">${IC.x}</button></div>`).join('')}
    ${xs.length > 5 ? `<button class="lnk" data-act="memoAll">${all ? '少なく表示' : `ほか${xs.length - 5}件を表示`}</button>` : ''}</div>`;
}

/* 9. 目標・習慣トラッカー（筋トレ・英単語・歩数・ふりかえりは自動、ほかは自分で追加してチェック） */
const HB_AUTO = [['a_gym', '筋トレ'], ['a_words', '英単語'], ['a_steps', '8,000歩'], ['a_diary', 'ふりかえり']];
const habList = () => [...HB_AUTO.map(([id, n]) => ({ id, n, auto: 1 })), ...hxCfg('habits', []).filter(x => x && x.id && x.n)];
// 自動の項目が記録から「できた」になるか（手で直した分は見ない）
function habAuto(h, d) {
  if (!h.auto) return false;
  { const x = get('health', `rm:x:${d}:${h.id}`); if (x && !rmXbad(x)) return true; }
  if (h.id === 'a_diary' && RMW.day === today() && RMW.ok && RMW.ok[d]) return true;
  if (d !== today()) { try {
    if (h.id === 'a_steps') return +(hv(get('health', d) || {}).st || 0) >= 8000;
    if (h.id === 'a_words') return Object.values(WSETS).some(x => { const r = get('words', x.day + d); return !!(r && Array.isArray(r.list) && r.list.length && r.list.every(id => { const w = get('words', id); return !!w && (!w.first || w.first <= d); })); });
  } catch (e) { } return false; }
  const a = RM_AUTO.find(x => x.id === h.id); try { return !!(a && a.ok()); } catch (e) { return false; }
}
function habDone(h, d) {
  const r = get('health', `hb:${d}:${h.id}`);
  if (h.auto) return r && r.t === 'hb' && r.mn ? !!r.on : habAuto(h, d);
  return !!(r && r.on);
}
function habRe() { const b = $('#habitBox'); if (b) b.innerHTML = habitHtml(); const w = $('#wkBox'); if (w) w.innerHTML = wkHtml(); }
const habWeek = ds => { const H = habList(); let a = 0; ds.forEach(d => H.forEach(h => { if (habDone(h, d)) a++; })); return [a, ds.length * H.length]; };
const habToday = () => habWeek([today()]);
function habStreak(h) { const t = today(); let n = 0, d = habDone(h, t) ? t : addD(t, -1); while (n < 400 && habDone(h, d)) { n++; d = addD(d, -1); } return n; }
function habitHtml() {
  const t = today(), ds = Array.from({ length: 7 }, (_, i) => addD(t, i - 6)), H = habList();
  return hxHead('check', '目標・習慣', `<button class="lnk" data-act="habEdit">習慣を追加</button>`) + `<div class="pad hxp">${todoStrip()}<div class="hbt">
    <div class="hbr hbh"><span></span>${ds.map(d => `<small class="${d === t ? 'td' : ''}">${WD_JP[pd(d).getDay()]}</small>`).join('')}<small>連続</small></div>
    ${H.map(h => `<div class="hbr"><span>${esc(h.n)}${h.auto ? '<small class="muted">自動</small>' : ''}</span>${ds.map(d => { const ok = habDone(h, d);
      return `<button class="hbc ${ok ? 'on' : ''}${h.auto && ok !== habAuto(h, d) ? ' mn' : ''}" data-act="habTog" data-id="${esc(h.id)}" data-d="${d}" aria-pressed="${ok}" aria-label="${md(d)} ${esc(h.n)}">${ok ? IC.check : ''}</button>`; }).join('')}<b class="num">${habStreak(h)}</b></div>`).join('')}</div>
    <div class="muted hxs">今日 ${habToday()[0]}/${habToday()[1]}・自動の項目は記録からつきます。違うときは押して直せます（点線は手で直した日）</div></div>`;
}

/* 10. よく見るサイトのリンク枠 */
function linksHtml() {
  const xs = hxCfg('links', []).filter(x => x && /^https?:\/\//.test(x.u || ''));
  if (!xs.length) return hxEmpty('link', 'よく見るサイト', '6つまで登録できます', 'linksEdit');
  return hxHead('link', 'よく見るサイト', `<button class="lnk" data-act="linksEdit">${xs.length ? '編集' : '登録'}</button>`) + `<div class="pad hxp">${xs.length
    ? `<div class="lnkg">${xs.map(x => `<a class="lnkc" href="${esc(x.u)}" target="_blank" rel="noopener"><b>${esc(x.n || x.u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</b><small class="muted">${esc(x.u.replace(/^https?:\/\/(www\.)?/, '').split('/')[0])}</small></a>`).join('')}</div>`
    : '<button class="btn sm" data-act="linksEdit">よく見るサイトを6つまで登録する</button>'}</div>`;
}

/* 10. ご褒美・楽しみな予定のカウントダウン */
const FUN_RE = /旅行|ライブ|帰省|飲み|映画|誕生|記念|休み|遊び|デート|フェス|温泉|ディズニー|USJ|観戦|コンサート|卒業|打ち上げ|ごほうび|ご褒美|忘年会|新年会|パーティ|会う|会いに|ディナー|ごはん|ご飯/;
function funHtml() {
  const t = today(), xs = hxCfg('fun', []).filter(x => x && x.n && x.d >= t).sort((a, b) => a.d.localeCompare(b.d));
  const sug = [...((DL && DL.fun) || []).map(x => ({ d: x.d, t: x.t })), ...((DL && DL.ev) || []).filter(e => !e.cont && FUN_RE.test(e.t))].filter((e, i, a) => e.d >= t && !xs.some(x => x.d === e.d) && a.findIndex(y => y.d === e.d && y.t === e.t) === i).slice(0, 2);
  if (!xs.length && !sug.length) return hxEmpty('gift', 'ご褒美・楽しみな予定', '入れると「あと○日」を数えます', 'funEdit');
  return hxHead('gift', 'ご褒美・楽しみな予定', `<button class="lnk" data-act="funEdit">${xs.length ? '編集' : '追加'}</button>`) + `<div class="pad hxp">
    ${xs.slice(0, 3).map(x => `<div class="funr ${x.d === t ? 'td' : ''}"><b>${esc(x.n)}</b><span class="muted num">${md(x.d)}</span><span class="fn num">${hxLeft(x.d)}</span></div>`).join('')}
    ${!xs.length ? '<div class="muted">楽しみにしている予定やごほうびを入れると、ここで「あと○日」を数えます。</div>' : ''}
    ${sug.map(e => `<button class="funs" data-act="funAdd" data-n="${esc(e.t)}" data-d="${e.d}">${IC.plus}<span>${mdS(e.d)}の「${esc(e.t)}」もここで数える</span></button>`).join('')}</div>`;
}

/* 11. 公共料金・固定費の月別推移（家計簿アプリのカテゴリから） */
const FIX_C = [['家賃', /家賃|住居|管理費/], ['光熱費', /光熱|電気|ガス|水道/], ['通信費', /通信|携帯|スマホ|ネット|Wi-?Fi/i], ['サブスク', /サブスク/]];
function fixMonths(n = 6) {
  const t = today(), ms = Array.from({ length: n }, (_, i) => { const d = pd(t.slice(0, 7) + '-01'); d.setMonth(d.getMonth() - (n - 1 - i)); return ymd(d).slice(0, 7); });
  return ms.map(m => { const xs = fxRecs(m); if (!xs) return { m, v: null };
    const v = FIX_C.map(([, re]) => xs.filter(r => re.test(r.category || '')).reduce((a, r) => a + (Number(r.myShare) || 0), 0)); return { m, v, sum: v.reduce((a, b) => a + b, 0) }; });
}
function fixedHtml() {
  if (!kkPass()) return hxEmpty('wallet', '固定費', '家計簿とつなぐと月ごとに出ます', '#kakei');
  const M = fixMonths(6), ok = M.filter(x => x.v), mx = Math.max(1, ...ok.map(x => x.sum)), last = ok[ok.length - 1], prev = ok[ok.length - 2];
  const y = (v, c = '') => `<span class="kkamt ${c}">${Math.round(v).toLocaleString()}円</span>`;
  const diff = last && prev ? last.sum - prev.sum : null;
  return hxHead('wallet', '固定費の推移', `<a class="lnk" href="#kakei">家計簿 ›</a>`) + `<div class="pad hxp">
    ${last ? `<div class="fxt"><span class="muted">${+last.m.slice(5)}月</span><b class="num">${y(last.sum)}</b>${diff != null ? `<small class="num ${diff > 0 ? 'up' : 'dn'}">先月より ${diff > 0 ? '+' : ''}${y(diff)}${last.m === ym(today()) ? '（今月はまだ途中）' : ''}</small>` : ''}</div>` : ''}
    <div class="fxg">${M.map(x => `<div class="fxr"><b class="num">${+x.m.slice(5)}月</b>${x.v ? `<span class="fxb">${x.v.map((v, i) => v ? `<i class="c${i}" style="width:${(v / mx * 100).toFixed(1)}%" title="${FIX_C[i][0]}"></i>` : '').join('')}</span><span class="num">${y(x.sum)}</span>` : '<span class="muted">読み込み中…</span>'}</div>`).join('')}</div>
    <div class="fxl">${FIX_C.map(([n], i) => `<span><i class="c${i}"></i>${n}${last ? ` ${y(last.v[i])}` : ''}</span>`).join('')}</div>
    <div class="muted hxs">家計簿アプリのカテゴリ（家賃・光熱費・通信費・サブスク）の合計です${ok.length >= 2 ? `・この${ok.length}か月で ${y(ok.reduce((a, x) => a + x.sum, 0))}` : ''}</div></div>`;
}

/* 前夜チェック：あしたの予定をぜんぶ出し、発表などがあれば確かめることを1行 20261222c */
function niteEvHtml(d) {
  if (!pass || !DL) return '';
  const es = (DL.ev || []).filter(e => e.d === d).sort((a, b) => (a.tm || '').localeCompare(b.tm || '')), up = (DL.up || []).filter(x => x.d === d);
  if (!es.length && !up.length) return '';
  const lab = d === today() ? '今日' : '明日', big = [...es.map(e => e.t), ...up.map(x => x.t)].find(t => DL_BIG.test(t));
  const chk = big ? (/発表|報告|公聴会|学会|審査/.test(big) ? '発表資料のデータ・PCとスマホの充電' : /試験|面接/.test(big) ? '必要な書類・筆記用具' : '提出するもの') : '';
  return `<div class="ntr na ntev">${IC.cal}<span>${lab}の予定：${es.map(e => `${e.tm ? `<b class="num">${e.tm}</b> ` : ''}${esc(e.t)}`).join('、') || 'なし'}${up.length ? `・締切 ${up.map(x => esc(x.t)).join('、')}` : ''}</span></div>
      ${chk ? `<div class="ntr na ntck">${IC.check}<span>${lab}は「${esc(String(big).slice(0, 20))}」あり：${chk}を確認</span></div>` : ''}`;
}
// 20261222c 献立の「冷凍のメモ」から、その日に使う分を取り出す（前の晩に冷蔵庫へ移す）
function thawFor(d) {
  const W = '日月火水木金土', c = W[pd(d).getDay()], pl = planOf(addD(d, -pd(d).getDay())) || {};
  const tip = String(pl.tip || '').split(/は、買った日/)[0];
  const inR = x => { const m = x.match(/([日月火水木金土])曜〜([日月火水木金土])曜/); if (m) { const a = W.indexOf(m[1]), b = W.indexOf(m[2]), i = W.indexOf(c); return i >= a && i <= b; } return x.includes(c + '曜'); };
  return tip.split('、').map(x => x.trim().replace(/と$/, '')).filter(x => x && inR(x));
}
// 寝る前の最後の確認：今日までの締切だけ1行。期限切れや先の締切は、夜は並べない。0〜4時は前の日の分 20261222h
function niteDueHtml() {
  if (!pass) return ''; const d = lifeDay(), f = fresh('cal'), lab = d === today() ? '今日' : mdS(d);
  if (!DL || !isSure(f)) return DL && f.busy ? '' : `<div class="ntr na ntdue">${IC.flag}<span>${lab}までの締切は確認できません${DL ? `<small class="muted">（${upAt(DL.at)}時点の内容です）</small>` : ''}</span><button class="m3go" data-act="dlRef">再取得</button></div>`;
  const xs = dueOpen(d), x = xs[0];
  if (!x) return dueDoneTx(d) ? `<div class="ntr na ntdue">${IC.check}<span>${lab}までの締切は完了（${dueDoneTx(d)}）</span></div>` : '';
  const id = m3Id(x.k); return `<div class="ntr ntdue on">${IC.flag}<span>${lab}までで未完了：<b>${pubOn() ? `${xs.length}件` : esc(x.t)}</b>${!pubOn() && xs.length > 1 ? `<small class="muted">（ほか${xs.length - 1}件）</small>` : ''}</span>${id && !pubOn() && navigator.onLine !== false && schPw() ? m3Btns(id, x.t) : ''}</div>`;
}
/* 夜モードの上の枠（並びの外。21〜5時） */
function niteHtml() {
  const s = daySum(lifeDay());   // 0〜5時は前の日のまとめ（支出・ポイント・ふりかえり） 20261222c
  // 21時からは明日の出発・服装・持ち物をいちばん上に。出発の行から持ち物チェックへ1タップ 20261222c
  let prep = '';
  try { const I = wearInfo(), p = depDay(I.d), nn = depNone(p), lab = I.d === today() ? '今日' : '明日', on = bringChk(I.d).filter(x => I.items.includes(x)).length;
    const ld = `${lab}（${mdS(I.d)}・${WD_JP[pd(I.d).getDay()]}）`;   // 0時をまたいでも、どの日の話か分かるように日付を添える 20261222h
    prep = niteDueHtml() + `<div class="ntp"><div class="ntk">${lab}の準備</div>
      <button class="ntr" data-act="depOpen" data-v="${I.d}">${IC.clock}<span>${p.tr && tmOk(p.leave) ? `次の出発：${ld} <b class="num">${tmJp(p.leave)}</b>（${tmJp(p.tr)}${p.ev ? 'ごろ' : ''}の電車${p.ev ? `・${tmJp(p.evTm)}の予定へ` : p.dest ? '・' + esc(p.dest) : ''}）<small class="muted ntw">${esc(depWake(p))}</small>` : nn ? nn.why === 'brk' ? depBrkTx : `${lab}は電車を使わない予定` : `${lab}乗る電車はまだ決まっていません`}</span>${IC.right}</button>
      ${niteEvHtml(I.d)}
      ${(() => { const th = thawFor(I.d); return th.length ? `<div class="ntr na ntthaw">${IC.chef}<span>寝る前に冷凍庫から冷蔵庫へ：${esc(th.join('、'))}</span></div>` : ''; })()}
      ${I.w ? `<div class="ntr na">${IC.sun}<span>${lab} <b class="num">${rnd(I.w.hi)}° / ${rnd(I.w.lo)}°</b>${I.w.pr != null ? `・雨 ${rnd(I.w.pr)}%` : ''}${I.tips.length ? '：' + esc(I.tips.slice(0, 2).map(x => x.replace(/^(雨の確率|最低|最高)-?\d+(%|℃)。/, '')).join('・')) : ''}</span></div>` : ''}
      <button class="btn sm pri ntb" data-act="bringGo" data-v="${I.d}">${IC.check}持ち物をチェック（${on ? `${on}/${I.items.length}` : `${I.items.length}つ`}）</button></div>`; } catch (e) { }
  return `<div class="dlbox nite-h" id="niteBox" data-ht="home"><div class="dlh"><b>${IC.moon}おやすみ前の時間</b><span class="muted">${mdS(s.t || lifeDay())}の夜</span><button class="lnk" data-act="niteOff">今夜はやめる</button></div><div class="pad hxp">
    ${prep}${cookAskHtml()}<div class="hxsum">${daySumRows(s, true)}</div>
    <div class="row hxbtn"><a class="btn sm pri" href="${SCHEDULE_URL}" target="_blank" rel="noopener">${IC.book}${s.diary ? 'ふりかえりを見る' : '日記を書く'}</a><button class="btn sm" data-act="rmVid" data-k="sleeping">${IC.sparkle}よちりゅうの「寝る」</button>${hqVidK() !== 'sleeping' ? `<button class="btn sm" data-act="rmVid" data-k="${hqVidK(new Date(new Date().setHours(12)))}">${esc(RM_VIDS[hqVidK(new Date(new Date().setHours(12)))] || '')}の動画</button>` : ''}<a class="btn sm" href="#room">${IC.house}箱庭</a></div>
    <div class="muted hxs">夜は締切を小さく、ニュースはたたんでいます（21時〜5時）</div></div></div>`;
}
/* DL や運行情報が届いたら、関係するカードだけ描き直す */
function hxPaint() {
  { const q = $('#hq'); if (q) q.outerHTML = hqHtml(); }
  depPaint();   // 予定から逆算する日があるので、予定が届いたらすぐ 20261222d
  { const nb = $('#niteBox'); if (nb) nb.outerHTML = niteHtml(); }
  [['dlBig', dlBigHtml, ''], ['todBox', todHtml], ['wkBox', wkHtml], ['secBox', secHtml], ['wkendBox', wkendHtml], ['funBox', funHtml], ['wearBox', wearHtml]].forEach(([id, f]) => {
    const b = $('#' + id); if (!b) return; const h = f(); if (id === 'dlBig') { b.innerHTML = h; return; } hxFill(b, h);
  });
  hmFix();
}
const HX_W = {
  dlbig: () => `<div id="dlBig" data-ht="home">${dlBigHtml()}</div>`,
  wk: () => hxBox('wkBox', wkHtml()), log: () => hxBox('logBox', logHtml()), sec: () => hxBox('secBox', secHtml()), otsu: () => hxBox('otsuBox', otsuHtml()),
  wkend: () => hxBox('wkendBox', wkendHtml()), focus: () => { if (focGet().end) focRun(); return hxBox('focBox', focHtml()); }, wear: () => hxBox('wearBox', wearHtml()),
  memo: () => hxBox('memoBox', memoHtml()), habit: () => hxBox('habitBox', habitHtml()), links: () => hxBox('linksBox', linksHtml()), fun: () => hxBox('funBox', funHtml()), fixed: () => hxBox('fixedBox', fixedHtml()),
};
const HX_N = { dlbig: '締切の大表示（今日・明日）', wk: '今週の進み具合・ごほうび', log: '生活ログ・思い出アーカイブ', sec: '秘書メモ（今日やること）', otsu: 'おつかれさま（17〜21時）', wkend: '週末の来週予定と献立',
  focus: '集中タイマー', wear: '服装・持ち物チェック', memo: 'ちょこっとメモ', habit: '目標・習慣', links: 'よく見るサイト', fun: 'ご褒美・楽しみな予定', fixed: '固定費の推移' };
function hxEditSheet(k) {
  const S2 = {
    links: () => { const xs = hxCfg('links', []); return `<h2>よく見るサイト<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted" style="margin:0 0 10px">名前とアドレス（https://〜）を6つまで。ほかの端末にも反映されます。</p>
      <div class="card" style="margin:0"><div class="pad">${Array.from({ length: 6 }, (_, i) => `<div class="f2 lke"><label class="f"><span>名前</span><input data-ln="${i}" value="${esc((xs[i] || {}).n || '')}" maxlength="20"></label><label class="f"><span>アドレス</span><input data-lu="${i}" value="${esc((xs[i] || {}).u || '')}" inputmode="url" placeholder="https://"></label></div>`).join('')}
      <div class="row" style="margin-top:10px"><button class="btn pri" data-act="linksSave">${IC.check}保存</button></div></div></div>`; },
    fun: () => { const t = today(), xs = hxCfg('fun', []).filter(x => x.d >= t); return `<h2>ご褒美・楽しみな予定<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
      ${xs.length ? `<div class="card" style="margin:0 0 12px">${xs.map((x, i) => `<div class="anvr"><div><b>${esc(x.n)}</b><span class="muted">${md(x.d)}</span></div><b class="num">${hxLeft(x.d)}</b><button class="icb" data-act="funDel" data-i="${i}" aria-label="${esc(x.n)}を消す">${IC.trash}</button></div>`).join('')}</div>` : ''}
      <div class="card" style="margin:0"><div class="pad"><label class="f"><span>なにを</span><input id="funN" maxlength="30" placeholder="例 温泉旅行・新しいイヤホン"></label><label class="f"><span>いつ</span><input id="funD" type="date" min="${t}"></label>
      <div class="row" style="margin-top:10px"><button class="btn pri" data-act="funSave">${IC.plus}追加</button></div></div></div>`; },
    habits: () => { const xs = hxCfg('habits', []); return `<h2>目標・習慣<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted" style="margin:0 0 10px">筋トレ・英単語・8,000歩・ふりかえりは記録から自動でつきます。違うときは表のマスを押して直せます（箱庭のポイントは変わりません）。ほかの習慣を足すと、毎日チェックできます。</p>
      ${xs.length ? `<div class="card" style="margin:0 0 12px">${xs.map(x => `<div class="anvr"><div><b>${esc(x.n)}</b></div><span></span><button class="icb" data-act="habDel" data-id="${esc(x.id)}" aria-label="${esc(x.n)}を消す">${IC.trash}</button></div>`).join('')}</div>` : ''}
      <div class="card" style="margin:0"><div class="pad"><label class="f"><span>習慣の名前</span><input id="habN" maxlength="20" placeholder="例 ストレッチ・論文を1ページ"></label><div class="row" style="margin-top:10px"><button class="btn pri" data-act="habSave">${IC.plus}追加</button></div></div></div>`; },
    bring: () => `<h2>いつもの持ち物<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted" style="margin:0 0 10px">1行に1つ。予定や天気に合わせたもの（傘・PCなど）は自動で足します。</p>
      <div class="card" style="margin:0"><div class="pad"><textarea id="brIn" rows="7" style="width:100%">${esc(hxCfg('bring', BRING_DEF).join('\n'))}</textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-act="bringSave">${IC.check}保存</button><button class="btn" data-act="bringReset">はじめにもどす</button></div></div></div>`,
    focus: () => `<h2>作業ログの場所<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted" style="margin:0 0 10px">タイマーの「作業ログを開く」で開くページです。いつも作業を書いているページのアドレス（https://〜）を入れてください。空にするとスケジュールアプリを開きます。</p>
      <div class="card" style="margin:0"><div class="pad"><label class="f"><span>アドレス</span><input id="focU" inputmode="url" value="${esc((get('health', 'cfg:focus') || {}).url || '')}" placeholder="${SCHEDULE_URL}"></label><div class="row" style="margin-top:10px"><button class="btn pri" data-act="focSave">${IC.check}保存</button></div></div></div>`,
  };
  openSheet(S2[k]());
}
const hxRe = () => { if (route() === 'home') render(); };
Object.assign(ACT, {
  rmVid: a => rmVidOpen((a.dataset && a.dataset.k) || 'xmas'),
  hxJump: a => { const id = { dep: 'depBox', habit: 'habitBox', memo: 'memoBox' }[a.dataset.v]; if (a.dataset.v === 'dep') { depSheet(addD(today(), 1)); return; } const b = id && $('#' + id); hmShow(b); if (b && b.scrollIntoView) b.scrollIntoView({ behavior: 'smooth', block: 'center' }); },
  otsuX: () => { localStorage.setItem('hm_otsu', today()); hxRe(); toast('今日はとじました。明日また出ます'); },
  niteOff: () => { localStorage.setItem('hm_nite_skip', niteEve()); toast('今夜は夜モードをやめました。明日の21時からまた出ます'); hxRe(); },
  niteTog: () => { localStorage.removeItem('hm_nite_skip'); if (localStorage.getItem('hm_nite') === 'off') localStorage.removeItem('hm_nite'); else localStorage.setItem('hm_nite', 'off'); widSheet(); hxRe(); },
  wkendFood: a => { S.foodTab = 'week'; S.foodWk = +a.dataset.v || 0; go('food'); },
  focMode: a => { const m = a.dataset.v === 'rest' ? 'rest' : 'work'; focPut({ m, end: 0, left: FOC[m] * 60 }); focDone = ''; focTick(); },
  focGo: () => { const s = focGet(); if (s.end) focPut({ m: s.m, end: 0, left: focLeft(s) }); else { focPut({ m: s.m, end: Date.now() + focLeft(s) * 1000, left: 0 }); focDone = ''; focRun(); } const b = $('#focBox'); if (b) b.innerHTML = focHtml(); },
  focReset: () => { const s = focGet(); focPut({ m: s.m, end: 0, left: FOC[s.m] * 60 }); focDone = ''; focTick(); },
  focLog: () => { focDone = ''; return true; },
  focCfg: () => hxEditSheet('focus'),
  focSave: () => { const u = ($('#focU').value || '').trim(); if (u && !/^https:\/\//.test(u)) { toast('https:// ではじまるアドレスを入れてください'); return; } if (u) put('health', { id: 'cfg:focus', t: 'hmcfg', url: u.slice(0, 300) }); else if (get('health', 'cfg:focus')) del('health', 'cfg:focus'); closeSheet(); hxRe(); toast('保存しました'); },
  bringTog: a => { const d = a.dataset.d, v = a.dataset.v, on = bringChk(d), nx = on.includes(v) ? on.filter(x => x !== v) : [...on, v]; localStorage.setItem('hm_bring', JSON.stringify({ d, on: nx })); const b = $('#wearBox'); if (b) b.innerHTML = wearHtml(); hxFill($('#todBox'), todHtml()); const nb = $('#niteBox'); if (nb) nb.outerHTML = niteHtml(); },
  // 出発の表示から持ち物チェックへ（服装・持ち物のカードを開いてそこまで動く）
  bringGo: a => { const b = $('#wearBox'); S.wearOpen = a.dataset.v; if (!b) { toast('服装・持ち物のカードが非表示です（ホームの並び替え・表示で出せます）'); return; } hxFill(b, wearHtml()); hmShow(b); try { b.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) { } },
  todoAll: () => { S.todoAll = !S.todoAll; hxFill($('#habitBox'), habitHtml()); },
  tiRef: () => { loadTi(true); toast('運行情報を読み直しています'); },
  bringEdit: () => hxEditSheet('bring'),
  bringSave: () => { const xs = ($('#brIn').value || '').split('\n').map(s => s.trim().slice(0, 30)).filter(Boolean).slice(0, 20); hxSet('bring', xs.length ? xs : BRING_DEF); closeSheet(); hxRe(); toast('いつもの持ち物を保存しました'); },
  bringReset: () => { if (get('health', 'cfg:bring')) del('health', 'cfg:bring'); closeSheet(); hxRe(); },
  memoAdd: () => { const i = $('#memoIn'), v = ((i && i.value) || '').trim().slice(0, 120); if (!v) { if (i) i.focus(); return; } put('health', { id: 'memo:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'memo', tx: v, at: Date.now() }); const b = $('#memoBox'); if (b) { b.innerHTML = memoHtml(); const n = $('#memoIn'); if (n) n.focus(); } },
  memoDel: a => { del('health', a.dataset.id); const b = $('#memoBox'); if (b) b.innerHTML = memoHtml(); },
  memoAll: () => { S.memoAll = !S.memoAll; const b = $('#memoBox'); if (b) b.innerHTML = memoHtml(); },
  habTog: a => { const d = a.dataset.d, hid = a.dataset.id, h = habList().find(x => x.id === hid); if (!h) return; const id = `hb:${d}:${hid}`, nv = !habDone(h, d);
    if (h.auto) { if (nv === habAuto(h, d)) del('health', id); else put('health', { id, t: 'hb', h: hid, d, on: nv ? 1 : 0, mn: 1 }); }
    else if (nv) put('health', { id, t: 'hb', h: hid, d, on: 1 }); else del('health', id);
    habRe(); },
  habEdit: () => hxEditSheet('habits'),
  habSave: () => { const n = ($('#habN').value || '').trim().slice(0, 20); if (!n) return; const xs = hxCfg('habits', []); if (xs.some(x => x.n === n)) { toast('同じ名前の習慣があります'); return; } hxSet('habits', [...xs, { id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), n }].slice(0, 12)); hxEditSheet('habits'); hxRe(); },
  habDel: a => { hxSet('habits', hxCfg('habits', []).filter(x => x.id !== a.dataset.id)); hxEditSheet('habits'); hxRe(); },
  linksEdit: () => hxEditSheet('links'),
  linksSave: () => { const xs = []; for (let i = 0; i < 6; i++) { const n = ($(`[data-ln="${i}"]`).value || '').trim().slice(0, 20), u = ($(`[data-lu="${i}"]`).value || '').trim(); if (!u) continue; if (!/^https?:\/\/[^\s]+$/.test(u)) { toast(`${i + 1}行目のアドレスは https:// ではじめてください`); return; } xs.push({ n, u: u.slice(0, 300) }); } hxSet('links', xs); closeSheet(); hxRe(); toast('保存しました'); },
  funEdit: () => hxEditSheet('fun'),
  funSave: () => { const n = ($('#funN').value || '').trim().slice(0, 30), d = $('#funD').value; if (!n || !/^\d{4}-\d\d-\d\d$/.test(d)) { toast('なにを・いつを入れてください'); return; } hxSet('fun', [...hxCfg('fun', []).filter(x => x.d >= today()), { n, d }].slice(-10)); hxEditSheet('fun'); hxRe(); },
  funAdd: a => { hxSet('fun', [...hxCfg('fun', []).filter(x => x.d >= today()), { n: String(a.dataset.n).slice(0, 30), d: a.dataset.d }].slice(-10)); hxRe(); toast('ご褒美・楽しみな予定に入れました'); },
  funDel: a => { const xs = hxCfg('fun', []).filter(x => x.d >= today()); xs.splice(+a.dataset.i, 1); hxSet('fun', xs); hxEditSheet('fun'); hxRe(); },
});
document.addEventListener('keydown', e => { if (e.key !== 'Escape' || e.isComposing) return; if (!$('#sheet').classList.contains('hidden')) closeSheet(); else if (!$('#login').classList.contains('hidden') && !$('#app').classList.contains('hidden')) $('#login').classList.add('hidden'); });   // Escで閉じる 20261222c
document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target && e.target.id === 'memoIn' && !e.isComposing) { e.preventDefault(); ACT.memoAdd(); } });

/* ===== 20261222c：名刺・お世話になった人リスト／本と映画／行きたい場所／バイトの見込み ===== */
IC.ppl = IC.ppl || P('<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2c3 .2 5.5 2.6 5.5 5.8"/>');
IC.film = IC.film || P('<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7 5v14M17 5v14M3 9h4M3 15h4M17 9h4M17 15h4"/>');
IC.yen = IC.yen || P('<path d="M6 4l6 8 6-8M12 12v8M7 13h10M7 17h10"/>');

/* --- 名刺・お世話になった人（たくが手で入れたものだけ。ホームの同期＝パスワード付きで保存） --- */
const PPL_G = ['研究室', '先輩', '後輩', '先生', 'バイト', '友だち', 'その他'];
const pplAll = () => recs('health').filter(r => r.t === 'ppl').sort((a, b) => PPL_G.indexOf(a.grp) - PPL_G.indexOf(b.grp) || String(a.nm).localeCompare(String(b.nm), 'ja'));
const bdNext = bd => { const m = /^(\d{1,2})-(\d{1,2})$/.exec(bd || ''); if (!m) return null; const t = pd(today()); let d = new Date(t.getFullYear(), +m[1] - 1, +m[2]); if (d < t) d = new Date(t.getFullYear() + 1, +m[1] - 1, +m[2]); return ymd(d); };
const bdLabel = bd => { const m = /^(\d{1,2})-(\d{1,2})$/.exec(bd || ''); return m ? `${+m[1]}/${+m[2]}` : ''; };
const pplOld = p => !p.last || (pd(today()) - pd(p.last)) / 864e5 > 180;
function pplHtml() {
  const xs = pplAll(), soon = xs.map(p => ({ p, d: bdNext(p.bd) })).filter(x => x.d && x.d <= addD(today(), 30)).sort((a, b) => a.d.localeCompare(b.d));
  const side = `<a class="lnk" href="#people">一覧 ›</a>`;
  if (!xs.length) return hxEmpty('ppl', '名前一覧', '会った人の名前を書きとめておけます', 'pplEdit');
  const old = xs.filter(pplOld).length;
  return hxHead('ppl', '名前一覧<span class="hxsub">忘れないように</span>', side) + `<div class="pad hxp"><div class="muted hxs">${xs.length}人${old ? `・半年以上連絡していない人 ${old}人` : ''}</div>
    ${soon.length ? soon.slice(0, 3).map(x => `<button class="pplr" data-act="pplEdit" data-id="${esc(x.p.id)}">${IC.cake || ''}<b>${esc(x.p.nm)}</b><span class="muted">${bdLabel(x.p.bd)} の誕生日</span><b class="num">${hxLeft(x.d)}</b></button>`).join('') : '<div class="muted hxs">30日以内の誕生日はありません。</div>'}
    <div class="row hxbtn"><a class="btn sm" href="#people">${IC.ppl}一覧を見る</a><button class="btn sm" data-act="pplEdit">${IC.plus}追加</button></div></div>`;
}
function pplList() {
  const q = norm(S.pplq || ''), g = S.pplg || '', xs = pplAll().filter(p => (!g || p.grp === g) && (!q || norm(`${p.nm} ${p.org || ''} ${p.nw || ''} ${p.ct || ''}`).includes(q)));
  if (!xs.length) return `<div class="empty">${pplAll().length ? '当てはまる人はいません。' : 'まだ誰もいません。「人を追加」から書きとめてください。'}</div>`;
  const by = {}; xs.forEach(p => (by[p.grp] = by[p.grp] || []).push(p));
  return Object.entries(by).map(([gr, ys]) => `<div class="sec"><h3>${esc(gr)}</h3><span class="muted">${ys.length}人</span></div><div class="card">${ys.map(p => `<button class="srr pplr2" data-act="pplEdit" data-id="${esc(p.id)}"><span class="memt"><b>${esc(p.nm)}</b><span class="muted">${[p.org, p.bd ? bdLabel(p.bd) + ' 誕生日' : '', p.last ? md(p.last) + ' に連絡' : ''].filter(Boolean).map(esc).join(' · ')}</span>${p.nw ? `<span class="muted pplnw">${esc(String(p.nw).slice(0, 60))}</span>` : ''}</span>${IC.right}</button>`).join('')}</div>`).join('');
}
function updPpl() { const b = $('#pplRes'); if (b) b.innerHTML = pplList(); }
VIEWS.people = () => hd('名前一覧（忘れないように）') + `<div class="page">${heroX('NAMES · 忘れないように', '会った人の名前を、書きとめておく', pplAll().length ? `${pplAll().length}人` : 'まだ誰もいません')}
  <div class="search">${IC.search}<input id="pplq" data-on="pplq" type="search" value="${esc(S.pplq || '')}" placeholder="名前・所属・メモで探す" aria-label="人を探す" autocomplete="off"></div>
  <div class="chips" style="margin:8px 0 2px">${['', ...PPL_G].map(g => `<button class="chip${(S.pplg || '') === g ? ' on' : ''}" data-act="pplG" data-v="${g}">${g || 'すべて'}</button>`).join('')}</div>
  <p class="muted" style="margin:10px 16px 4px;line-height:1.6">会った人・お世話になった人の名前を、忘れないように自分で書きとめる一覧です。メールなどから自動では入れません。ホームの他のデータと同じく、パスワード付きの同期で保存します。</p>
  <div class="row" style="margin:8px 16px 4px"><button class="btn pri" data-act="pplEdit">${IC.plus}人を追加</button></div>
  <div id="pplRes">${pplList()}</div></div>`;
function pplSheet(id) {
  const p = (id && get('health', id)) || {}, v = k => esc(p[k] || '');
  const bd = /^(\d{1,2})-(\d{1,2})$/.exec(p.bd || '');
  openSheet(`<h2>${p.id ? esc(p.nm) : '人を追加'}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>名前</span><input id="pNm" maxlength="40" value="${v('nm')}" placeholder="例 研究室の先輩"></label>
    <label class="f"><span>関係</span><select id="pGr">${PPL_G.map(g => `<option ${p.grp === g ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    <label class="f"><span>所属・いまの仕事</span><input id="pOrg" maxlength="60" value="${v('org')}" placeholder="例 〇〇研究室 M1 / 〇〇株式会社"></label>
    <label class="f"><span>連絡先</span><textarea id="pCt" rows="2" maxlength="200" placeholder="メール・電話・LINEなど">${v('ct')}</textarea></label>
    <div class="f2"><label class="f"><span>誕生日（月）</span><input id="pBm" type="number" min="1" max="12" inputmode="numeric" value="${bd ? +bd[1] : ''}"></label><label class="f"><span>（日）</span><input id="pBd" type="number" min="1" max="31" inputmode="numeric" value="${bd ? +bd[2] : ''}"></label></div>
    <label class="f"><span>近況・メモ</span><textarea id="pNw" rows="3" maxlength="400" placeholder="お世話になったこと・最近のようす など">${v('nw')}</textarea></label>
    <label class="f"><span>最後に連絡した日</span><input id="pLast" type="date" value="${v('last')}"></label>
    <div class="row" style="margin-top:10px;gap:8px"><button class="btn pri" data-act="pplSave" data-id="${esc(p.id || '')}">${IC.check}保存</button>${p.id ? `<button class="btn" data-act="pplNow" data-id="${esc(p.id)}">今日連絡した</button><button class="btn" data-act="pplDel" data-id="${esc(p.id)}">${IC.trash}消す</button>` : ''}</div>
  </div></div>`);
}

/* --- 本と映画（読みたい・観たい／読んだ・観た＋評価、おすすめは出典つきの一覧） --- */
const MD_REC = {
  book: { dt: '2026-12-01', year: 1, src: '日販「2026年 年間ベストセラー」総合（2026年12月1日発表）', url: 'https://limo.media/articles/-/150560?page=1', note: '総合TOP10から、児童書と70〜80代向けの本を除いています。',
    xs: [[1, 'ハーバード、スタンフォード、オックスフォード… 科学的に証明された すごい習慣大百科', ''], [2, 'イン・ザ・メガチャーチ', '朝井リョウ'], [3, '永遠の記憶', '東野圭吾'], [4, 'TOEIC L＆R TEST 出る単特急 金のフレーズ 増補改訂版', 'TEX加藤'], [6, '変な地図', '雨穴'], [7, '成瀬は都を駆け抜ける', '宮島未奈'], [8, '夏帆 The Tale of KAHO', '村上春樹'], [9, '100日後に英語がものになる1日10分 ネイティブ英語書き写し', 'ブレット・リンゼイ、井上麻衣']] },
  now: { dt: '2026-12-17', src: '映画.com「国内映画ランキング」（全国週末興行成績・2026年12月11日〜13日）', url: 'https://eiga.com/ranking/jp/', note: '12月17日に読んだ時点の上位10本です。ランキングは毎週かわるので、最新は出典で見られます。', more: '最新のランキングを開く',
    xs: [[1, 'VIVANT', '公開2週目'], [2, '劇場版 薬屋のひとりごと 亡妃の秘宝', '新作'], [3, 'ゴジラ－0.0', '公開6週目'], [4, '映画ちいかわ 人魚の島のひみつ', '公開21週目'], [5, 'ビリーと魔法のはじまり', '公開2週目'], [6, '魔法使いの夜', '公開4週目'], [7, 'ママがもうこの世界にいなくても 私の命の日記', '公開11週目'], [8, 'お姉ちゃんの翠くん', '公開2週目'], [9, '超宇宙刑事ギャバン インフィニティ VS ライヤ', '新作'], [10, '君の話', '公開3週目']] },
  movie: { dt: '2026-07-18', half: 1, src: '映画.com「2026年上半期 10億円超の国内映画ランキング」（2026年7月18日）', url: 'https://eiga.com/news/20260718/5/', note: '上位10本から、子ども向けの1本を除いています。下半期の年間ランキングはまだ出ていません。',
    xs: [[1, 'ズートピア2', '157.4億円'], [2, '名探偵コナン　ハイウェイの堕天使', '135.7億円'], [3, 'ザ・スーパーマリオギャラクシー・ムービー', '78.5億円'], [4, 'Michael マイケル', '57.2億円'], [5, 'プラダを着た悪魔2', '54億円'], [6, 'ほどなく、お別れです', '46.6億円'], [8, 'スター・ウォーズ　マンダロリアン・アンド・グローグ', '30億円'], [9, 'SAKAMOTO DAYS', '28億円'], [10, '機動戦士ガンダム 閃光のハサウェイ キルケーの魔女', '27億円']] },
};
// 要約：おすすめの作品は、出典の紹介をもとにClaudeが短くまとめたもの（2026年12月17日）。ネタバレは設定まで
const MD_SUM_DT = '2026年12月17日';
const MD_SUM = {
  "ハーバード、スタンフォード、オックスフォード… 科学的に証明された すごい習慣大百科": ["言語学者の堀田秀吾さんが、心理学や脳科学などの研究で効果が確かめられた習慣を集めた本です。仕事・勉強・健康・人づきあい・メンタル・暮らしの6つの分野で、112のコツを見開きの図で紹介しています。気合いに頼らず続けやすいやり方が中心です。", "https://www.kinokuniya.co.jp/f/dsg-01-481563341X", "紀伊國屋書店の内容紹介"],
  "イン・ザ・メガチャーチ": ["アイドルを売り出す側、推しに夢中になる側、かつて夢中だった側。立場のちがう3人の視点から、人を熱くさせる「物語」の力と、その危うさを描く長編小説です。", "https://www.hanmoto.com/bd/isbn/9784296121045", "版元ドットコムの内容紹介"],
  "永遠の記憶": ["ガリレオシリーズの11作目です。刑事の内海薫が、飛び降りに失敗した70歳前後の老人に刺されます。老人と内海のつながりが見えないなか、湯川と草薙が老人の持ち物を手がかりに、昔の出来事を追っていきます。", "https://books.bunshun.jp/ud/book/num/9784163921327", "文藝春秋の作品紹介"],
  "TOEIC L＆R TEST 出る単特急 金のフレーズ 増補改訂版": ["TOEICによく出る語句を集めた定番の単語帳の新しい版です（2026年1月発売）。最近の出題に合わせて語句を入れかえ、600点から990点までの4段階で計1000語を収めています。", "https://www.kinokuniya.co.jp/f/dsg-01-9784023324640", "紀伊國屋書店の内容紹介"],
  "変な地図": ["「変な」シリーズの最新作です。おなじみの栗原が主人公で、祖母の死の真相を知るため、祖母の家に隠されていた奇妙な古地図の謎を追います。その地図は、若くして亡くなった栗原の母も追いかけていたものでした。", "https://ddnavi.com/article/1298106/a/", "ダ・ヴィンチWebの書評"],
  "成瀬は都を駆け抜ける": ["成瀬シリーズの完結編です。京都大学に入った成瀬あかりが、舞台を大津から京都へ移し、新しい仲間と出会いながら「京都を知りつくす」ことを目標に大学1年目を過ごします。", "https://www.shinchosha.co.jp/book/354953/", "新潮社の内容紹介"],
  "夏帆 The Tale of KAHO": ["26歳の絵本作家・夏帆が主人公の長編小説です。初めて会った男性に見た目をきつく否定されたことをきっかけに、身のまわりで不思議なことが起こりはじめます。村上春樹さんが女性を主人公にした初めての長編です。", "https://www.shinchosha.co.jp/book/353440/", "新潮社の内容紹介"],
  "100日後に英語がものになる1日10分 ネイティブ英語書き写し": ["台湾で英語を教えるブレット・リンゼイさんの学習書の日本版です。左ページのネイティブの英文を右ページに書き写すのを1日10分、100日続ける作りで、音読や聞き取りも組み合わせます。同じ表現が間をおいてくり返し出てくるので覚えやすくなっています。", "https://bunshun.jp/articles/-/89655", "文春オンラインの紹介記事"],
  "VIVANT": ["大ヒットドラマの劇場版です。商社マンの乃木憂助（堺雅人）が、自衛隊の秘密組織「別班」や国際テロ組織、公安警察の思わくが入りまじる戦いに身を投じ、舞台は世界各地へ広がります。監督は福澤克雄さん。", "https://eiga.com/movie/107341/", "映画.comの作品ページ"],
  "劇場版 薬屋のひとりごと 亡妃の秘宝": ["人気テレビアニメの劇場版で、原作者の日向夏さんが原案を手がけたオリジナルの物語です。後宮で毒見役をつとめる少女・猫猫（声：悠木碧）が、新たな難事件に挑みます。", "https://eiga.com/movie/104923/", "映画.comの作品ページ"],
  "ゴジラ－0.0": ["『ゴジラ－1.0』の2年後の日本が舞台です。復興でやっと取り戻した日常に再びゴジラがあらわれ、敷島浩一（神木隆之介）と典子（浜辺美波）たちが総力をあげて新しい作戦に挑みます。監督・脚本・VFXは山崎貴さん。", "https://eiga.com/movie/102826/", "映画.comの作品ページ"],
  "映画ちいかわ 人魚の島のひみつ": ["原作マンガの人気の長編エピソードを映画にした作品です。「特別な島」への招待状を受け取ったちいかわとハチワレが、報酬のよさにひかれて島の合宿に参加し、ラッコたちと島で大冒険をします。", "https://eiga.com/movie/105109/", "映画.comの作品ページ"],
  "ビリーと魔法のはじまり": ["ディズニーのアニメーションです。型やぶりな女子高生ビリーが突然魔法の力に目覚めて学校で大さわぎを起こし、やがて魔法使いたちの王国「ヘックス」に迷いこんで冒険をくり広げます。日本語吹き替えのビリーは畑芽育さん。", "https://eiga.com/movie/105290/", "映画.comの作品ページ"],
  "魔法使いの夜": ["TYPE-MOONの同名のゲーム（2012年）をアニメ映画にした作品です。昼は生徒会長、夜は見習い魔法使いの蒼崎青子と、いっしょに暮らす魔女・久遠寺有珠のもとに、山奥から越してきた転校生・静希草十郎があらわれ、3人の日々が少しずつ変わっていきます。", "https://eiga.com/movie/96352/", "映画.comの作品ページ"],
  "ママがもうこの世界にいなくても 私の命の日記": ["24歳で亡くなった遠藤和さんが、亡くなる10日前まで書いた日記をもとにした映画です。青森で夫と暮らす主人公（川口春奈）が大腸がんのステージ4と診断され、子どもを望む気持ちと治療のあいだで、夫婦がつらい選択に向き合います。", "https://eiga.com/movie/106044/", "映画.comの作品ページ"],
  "お姉ちゃんの翠くん": ["高校生のスイは、姉の恋人で7歳上の翠くんが苦手でしたが、受験勉強をきっかけに彼のやさしさにふれ、恋をしてしまいます。気持ちを押しこめようとするほど想いがつのっていく初恋の物語です。翠くん役は橋本将生さん、スイ役は中島瑠菜さん。", "https://eiga.com/movie/106273/", "映画.comの作品ページ"],
  "超宇宙刑事ギャバン インフィニティ VS ライヤ": ["2026年のテレビドラマ「超宇宙刑事ギャバン インフィニティ」の続編（Vシネマ）です。ギャバン・インフィニティこと弩城怜慈が、闇に落ちたデス・ギャバンの行方とその理由を追って惑星アルカムへ向かい、10年前の事件を生きのびた若者たちの組織と向き合います。", "https://eiga.com/movie/106593/", "映画.comの作品ページ"],
  "君の話": ["孤独な大学生・天谷千尋（北村匠海）は、つらい過去を消すために記憶を消す治療を受けます。ところが目覚めると、会ったこともない幼なじみ・夏凪灯花（出口夏希）との初恋の記憶が残っていました。作られた記憶の中の人のはずの灯花が、やがて現実にあらわれます。", "https://eiga.com/movie/106579/", "映画.comの作品ページ"],
  "ズートピア2": ["動物たちが暮らす街ズートピアで、ウサギの警察官ジュディとキツネのニックが再びコンビを組み、突然あらわれた指名手配のヘビ・ゲイリーを追って潜入捜査に挑みます。日本語吹き替えは上戸彩さん、森川智之さんほか。", "https://eiga.com/movie/103173/", "映画.comの作品ページ"],
  "名探偵コナン　ハイウェイの堕天使": ["バイクの祭典が開かれる横浜・みなとみらいへ向かう途中、コナンたちは暴走する謎の黒いバイクに出会います。神奈川県警の白バイ隊員・萩原千速が追いますが取り逃がし、黒いバイクはやがて都内にもあらわれます。", "https://eiga.com/movie/104539/", "映画.comの作品ページ"],
  "ザ・スーパーマリオギャラクシー・ムービー": ["2023年の『ザ・スーパーマリオブラザーズ・ムービー』の続編です。マリオとルイージが新しい相棒ヨッシーと出会い、ピーチ姫の誕生日パーティをきっかけに、クッパJr.のたくらみを止めるため宇宙へ冒険に出ます。", "https://eiga.com/movie/104621/", "映画.comの作品ページ"],
  "Michael マイケル": ["マイケル・ジャクソンの生涯を描く伝記映画です。厳しい父のもと「ジャクソン5」で子どものころに成功し、クインシー・ジョーンズとの出会いを経てソロで頂点に立つまでと、その裏の孤独や家族との葛藤を描きます。主演はマイケルの甥のジャファー・ジャクソンさん。", "https://eiga.com/movie/102093/", "映画.comの作品ページ"],
  "プラダを着た悪魔2": ["ファッション誌「ランウェイ」の編集長ミランダ（メリル・ストリープ）が、雑誌が続けられるかどうかの危機に直面します。元アシスタントで今は記者のアンドレア（アン・ハサウェイ）が編集部に戻り、高級ブランドの幹部になったエミリー（エミリー・ブラント）も雑誌の行方にかかわってきます。", "https://eiga.com/movie/104001/", "映画.comの作品ページ"],
  "ほどなく、お別れです": ["亡くなった人の声が聞こえる就活生・清水美空（浜辺美波）が葬儀会社でインターンを始めます。葬祭プランナーの漆原礼二（目黒蓮）に教わりながら、遺族と故人の両方が納得できるお葬式とは何かを探していきます。監督は三木孝浩さん。", "https://eiga.com/movie/103865/", "映画.comの作品ページ"],
  "スター・ウォーズ　マンダロリアン・アンド・グローグ": ["『ジェダイの帰還』のあと、無法者や帝国の残党がはびこる銀河が舞台です。賞金稼ぎのマンダロリアン（ペドロ・パスカル）が、強いフォースを秘めた幼いグローグーを守りながら旅を続け、親子のような絆を深めていきます。監督はジョン・ファブローさん。", "https://eiga.com/movie/101055/", "映画.comの作品ページ"],
  "SAKAMOTO DAYS": ["史上最強といわれた殺し屋・坂本太郎（目黒蓮）は、引退して商店を営みながら家族と穏やかに暮らしていました。ところが10億円の懸賞金をかけられ、元部下の朝倉シン（高橋文哉）とともに、次々に来る刺客から日常を守ります。人気マンガの実写映画で、監督は福田雄一さん。", "https://eiga.com/movie/104665/", "映画.comの作品ページ"],
  "機動戦士ガンダム 閃光のハサウェイ キルケーの魔女": ["「閃光のハサウェイ」の第2部です。舞台は宇宙世紀105年。腐敗した地球連邦政府に反旗をひるがえす組織マフティーのハサウェイ・ノアと、彼を追う連邦軍のケネス、ふしぎな力をもつ少女ギギが、それぞれの思いで動きます。", "https://eiga.com/movie/95672/", "映画.comの作品ページ"],
};
const MD_L = { book: ['本', '読みたい', '読んだ'], movie: ['映画', '観たい', '観た'] };
const mdAll = k => recs('health').filter(r => r.t === 'md' && r.k === k);
const mdHas = (k, ti) => mdAll(k).some(r => norm(r.ti) === norm(ti));
const stars = (n, id) => `<span class="mdst">${[1, 2, 3, 4, 5].map(i => id ? `<button class="mdsb${i <= (n || 0) ? ' on' : ''}" data-act="mdRate" data-id="${esc(id)}" data-v="${i}" aria-label="${i}点">★</button>` : `<span class="${i <= (n || 0) ? 'on' : ''}">★</span>`).join('')}</span>`;
// Amazon・インスタ・ホームページへのリンク。URLを入れた分はそれを開き、ないときは題名で探す
const mdTag = t => String(t || '').replace(/[\s　、。・,.!?！？「」『』（）()【】…:：\-－―〜~'"＆&／\/]/g, '').slice(0, 30);
function mdLinks(o, k) {
  const q = [o.ti, k === 'book' ? o.by : ''].filter(Boolean).join(' '), tg = mdTag(o.ti);
  const amz = safeUrl(o.amz) && /amazon\.|amzn\./i.test(o.amz) ? o.amz : 'https://www.amazon.co.jp/s?k=' + encodeURIComponent(q) + (k === 'book' ? '&i=stripbooks' : '');
  const ig = safeUrl(o.ig) || (tg ? 'https://www.instagram.com/explore/tags/' + encodeURIComponent(tg) + '/' : '');
  const hp = safeUrl(o.hp) || 'https://www.google.com/search?q=' + encodeURIComponent(o.ti + (k === 'book' ? ' 本 公式' : ' 映画 公式サイト'));
  const a = (u, c, ic, t) => `<a class="btn sm${c}" href="${esc(u)}" target="_blank" rel="noopener">${ic}${t}</a>`;
  return `<div class="mdl"><button class="btn sm mdsb2" data-act="mdSum" data-t="${esc(o.ti)}" data-k="${k}">${IC.list}要約</button>${a(amz, ' amz', IC.cart, safeUrl(o.amz) ? 'Amazon' : 'Amazonで探す')}${ig ? a(ig, '', IC.ig, safeUrl(o.ig) ? '投稿' : 'インスタ') : ''}${a(hp, '', IC.globe, safeUrl(o.hp) ? 'ホームページ' : 'ホームページを探す')}</div>`;
}
// 要約シート：おすすめは MD_SUM、それ以外は Wikipedia の冒頭を読みにいく（出典つき）。どちらもないときは検索へ
const mdSumGet = ti => MD_SUM[ti] || (Object.entries(MD_SUM).find(([t]) => norm(t) === norm(ti)) || [])[1];
async function mdWiki(ti, k) {
  const base = 'https://ja.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=extracts|pageprops&exintro=1&explaintext=1&exchars=280&ppprop=disambiguation';
  const pick = j => Object.values((j.query || {}).pages || {}).filter(p => !p.missing && p.extract && !(p.pageprops && 'disambiguation' in p.pageprops))[0];
  let p = pick(await (await fetch(base + '&titles=' + encodeURIComponent(ti))).json());
  if (!p) p = pick(await (await fetch(base + '&generator=search&gsrlimit=1&gsrsearch=' + encodeURIComponent(ti + (k === 'book' ? ' 小説' : ' 映画')))).json());
  return p ? { t: p.title, x: String(p.extract).replace(/\s*\n+\s*/g, ' ').trim() } : null;
}
function mdSumSheet(ti, k) {
  const s = mdSumGet(ti), q = encodeURIComponent(ti + (k === 'book' ? ' あらすじ 内容' : ' 映画 あらすじ'));
  const srch = `<div class="row mdsumr"><a class="btn sm" href="https://www.google.com/search?q=${q}" target="_blank" rel="noopener">${IC.search}あらすじを検索</a></div>`;
  const head = `<h2>${esc(ti)}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>`;
  const box = b => `${head}<div class="card" style="margin:0"><div class="pad"><div class="muted mdsuml">${k === 'book' ? '本' : '映画'}の要約</div>${b}</div></div>`;
  if (s) return openSheet(box(`<p class="mdsumt">${esc(s[0])}</p><p class="muted mdsums">${esc(s[2])}をもとに、Claudeが短くまとめました（${MD_SUM_DT}）。結末にはふれていません。 <a href="${esc(s[1])}" target="_blank" rel="noopener">出典を開く</a></p>${srch}`));
  openSheet(box(`<div id="mdSumBody" data-t="${esc(ti)}"><p class="muted mdsumt">Wikipediaで探しています…</p></div>${srch}`));
  const fill = h => { const b = $('#mdSumBody'); if (b && b.dataset.t === ti) b.innerHTML = h; };
  mdWiki(ti, k).then(w => fill(w ? `<p class="mdsumt">${esc(w.x)}</p><p class="muted mdsums">Wikipedia（CC BY-SA）の記事「${esc(w.t)}」の冒頭です。題名が同じ別の作品の記事のこともあるので、題名を確かめてください。 <a href="https://ja.wikipedia.org/wiki/${encodeURIComponent(w.t)}" target="_blank" rel="noopener">記事を開く</a></p>` : `<p class="muted mdsumt">この題名の要約は見つかりませんでした。下のボタンで、あらすじを検索できます。</p>`))
    .catch(() => fill(`<p class="muted mdsumt">いまは要約を読みこめませんでした（オフラインかもしれません）。下のボタンで、あらすじを検索できます。</p>`));
}
const mdHd = () => hd('本と映画とドラマとアニメ').replace('<h1>', '<h1 class="mdh1">').replace('とドラマ', 'と<wbr>ドラマ');
const mdChips = k => `<div class="chips mdchips">${[['book', '本', IC.book], ['movie', '映画', IC.film], ['drama', 'ドラマ', IC.tvset], ['anime', 'アニメ', IC.anime]].map(([v, t, i]) => `<button class="chip${k === v ? ' on' : ''}" data-act="mdK" data-v="${v}" aria-pressed="${k === v}">${i}${t}</button>`).join('')}</div>`;
VIEWS.media = () => {
  const k = S.mdk === 'movie' ? 'movie' : 'book', L = MD_L[k], xs = mdAll(k), want = xs.filter(r => r.st !== 'done').sort((a, b) => (b.at || 0) - (a.at || 0)), done = xs.filter(r => r.st === 'done').sort((a, b) => String(b.dt || '').localeCompare(String(a.dt || ''))), R = MD_REC[k];
  const row = r => `<div class="mdr"><div class="memt"><b>${esc(r.ti)}</b><span class="muted">${[r.by, r.st === 'done' && r.dt ? md(r.dt) : ''].filter(Boolean).map(esc).join(' · ')}</span>${r.memo ? `<span class="muted">${esc(String(r.memo).slice(0, 80))}</span>` : ''}${r.st === 'done' ? stars(r.rt, r.id) : ''}${mdLinks(r, k)}</div>
    <div class="mdb">${r.st === 'done' ? '' : `<button class="btn sm" data-act="mdDone" data-id="${esc(r.id)}">${IC.check}${L[2]}</button>`}<button class="icb" data-act="mdEdit" data-id="${esc(r.id)}" aria-label="直す">${IC.edit}</button><button class="icb" data-act="mdDel" data-id="${esc(r.id)}" aria-label="消す">${IC.trash}</button></div></div>`;
  return mdHd() + `<div class="page">${heroX(k === 'book' ? 'BOOKS' : 'MOVIES', k === 'book' ? '読みたい本と、読んだ本' : '観たい映画と、観た映画', `${L[1]} ${want.length}${k === 'book' ? '冊' : '本'}・${L[2]} ${done.length}${k === 'book' ? '冊' : '本'}`)}
  ${mdChips(k)}
  <div class="card"><div class="pad"><label class="f"><span>${L[1]}${L[0]}を追加</span><input id="mdT" maxlength="80" placeholder="タイトル"></label><label class="f"><span>${k === 'book' ? '著者' : '監督・メモ'}（なくても可）</span><input id="mdB" maxlength="60"></label><div class="row" style="margin-top:8px"><button class="btn pri" data-act="mdAdd">${IC.plus}${L[1]}に入れる</button></div></div></div>
  <div class="sec"><h3>${L[1]}</h3><span class="muted">${want.length}${k === 'book' ? '冊' : '本'}</span></div><div class="card">${want.length ? want.map(row).join('') : `<div class="empty">まだありません。下のおすすめからも入れられます。</div>`}</div>
  <div class="sec"><h3>${L[2]}</h3><span class="muted">${done.length}${k === 'book' ? '冊' : '本'}・★で評価</span></div><div class="card">${done.length ? done.map(row).join('') : `<div class="empty">${L[2]}${L[0]}はここに並びます。</div>`}</div>
  ${(k === 'movie' ? [[MD_REC.now, 'いま上映中', '週末の興行ランキング'], [R, '映画.comランキング', '2026年上半期']] : [[R, 'おすすめ', '出典つき']]).map(([R, h, sub]) => `<div class="sec"><h3>${h}</h3><span class="muted">${sub}</span></div><div class="card"><div class="pad"><div class="muted" style="font-size:12px;line-height:1.6">${esc(R.src)}より。${esc(R.note)} <a href="${R.url}" target="_blank" rel="noopener" style="color:var(--acc);white-space:nowrap">${esc(R.more || '出典を開く')}</a></div>${mdOld(R)}</div>
    ${R.xs.map(([n, ti, s]) => `<div class="mdr"><div class="memt"><b><span class="num muted">${n}位</span> ${esc(ti)}</b>${s ? `<span class="muted">${esc(s)}</span>` : ''}${mdLinks({ ti, by: k === 'book' ? s : '' }, k)}</div><div class="mdb">${mdHas(k, ti) ? `<span class="muted">リストにあり</span>` : `<button class="btn sm" data-act="mdRec" data-t="${esc(ti)}" data-b="${k === 'book' ? esc(s) : ''}">${IC.plus}${L[1]}</button>`}</div></div>`).join('')}</div></div>`).join('')}`;
};
/* ランキングが古くなったら知らせる（週ごとのものは14日をこえたら・年間のものは年が変わったら） */
function mdOld(R) {
  if (!R || !R.dt) return '';
  const n = Math.round((pd(today()) - pd(R.dt)) / 864e5);
  if (R.year) return today().slice(0, 4) > R.dt.slice(0, 4) ? `<div class="mdold">${IC.clock}<span>古くなっています：${R.dt.slice(0, 4)}年の年間ランキングです。</span></div>` : '';
  if (n <= 14) return '';
  return `<div class="mdold">${IC.clock}<span>古くなっています：${+R.dt.slice(5, 7)}月${+R.dt.slice(8)}日時点の${R.half ? '2026年1〜6月のまとめ' : '順位'}で、${n}日たっています。${R.half ? 'その後に公開された映画は入っていません。' : '新しい順位は出典で確かめてください。'}</span></div>`;
}
function mdSheet(id) {
  const r = get('health', id); if (!r) return; const L = MD_L[r.k];
  openSheet(`<h2>${esc(r.ti)}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>タイトル</span><input id="meT" maxlength="80" value="${esc(r.ti)}"></label><label class="f"><span>${r.k === 'book' ? '著者' : '監督・メモ'}</span><input id="meB" maxlength="60" value="${esc(r.by || '')}"></label>
    <label class="f"><span>状態</span><select id="meS"><option value="want" ${r.st !== 'done' ? 'selected' : ''}>${L[1]}</option><option value="done" ${r.st === 'done' ? 'selected' : ''}>${L[2]}</option></select></label>
    <label class="f"><span>${L[2]}日</span><input id="meD" type="date" value="${esc(r.dt || '')}"></label><label class="f"><span>感想</span><textarea id="meM" rows="3" maxlength="400">${esc(r.memo || '')}</textarea></label>
    <label class="f"><span>AmazonのURL（なくても可）</span><input id="meA" type="url" maxlength="500" placeholder="https://www.amazon.co.jp/dp/..." value="${esc(r.amz || '')}"></label>
    <label class="f"><span>インスタの投稿のURL（なくても可）</span><input id="meI" type="url" maxlength="500" placeholder="https://www.instagram.com/p/..." value="${esc(r.ig || '')}"></label>
    <label class="f"><span>ホームページのURL（なくても可）</span><input id="meH" type="url" maxlength="500" placeholder="https://..." value="${esc(r.hp || '')}"></label>
    <p class="muted" style="font-size:12px;margin:4px 0 0">URLがないときは、題名で Amazon・インスタ・ホームページを探すリンクになります。</p>
    <div class="row" style="margin-top:10px"><button class="btn pri" data-act="mdSave" data-id="${esc(r.id)}">${IC.check}保存</button></div></div></div>`);
}

/* --- 行きたい場所（旅行の「行きたい」から。行ったら印をつける） --- */
const tvDist = p => S.tv && S.tv.near && p.lat != null ? Math.hypot(p.lat - S.tv.near.lat, (p.lng - S.tv.near.lng) * Math.cos(p.lat * Math.PI / 180)) : null;
function placesHtml() {
  const all = recs('travel'), want = all.filter(p => p.list === 'want' && !p.went), went = all.filter(p => p.went).length;
  const xs = want.slice().sort((a, b) => { const da = tvDist(a), db = tvDist(b); return da != null && db != null ? da - db : (b.u || 0) - (a.u || 0); }).slice(0, 3);
  const side = `<a class="lnk" href="#travel">地図 ›</a>`;
  if (!all.length) return hxEmpty('map', '行きたい場所', '旅行の「行きたい」に入れるとここに出ます', '#travel');
  return hxHead('map', '行きたい場所', side) + `<div class="pad hxp"><div class="muted hxs">行きたい ${want.length}か所・行った ${went}か所${S.tv && S.tv.near ? '（近い順）' : '（新しい順）'}</div>
    ${xs.map(p => `<div class="plr"><span class="memt"><b>${esc(p.name)}</b><span class="muted">${esc([tcat(p.cat).k, p.pref ? PREF_NAMES[p.pref] : ''].filter(Boolean).join(' · '))}</span></span><a class="icb" ${gmLink(p)} aria-label="Googleマップで開く">${IC.map}</a><button class="btn sm" data-act="tvWent" data-id="${esc(p.id)}">${IC.check}行った</button></div>`).join('') || '<div class="muted hxs">行きたい場所はすべて行きました。</div>'}
    <div class="row hxbtn"><a class="btn sm" href="#travel">${IC.map}地図で見る</a></div></div>`;
}

/* --- バイトの見込み（スケジュールの「バイト」の予定から。家計簿には書き込まない） --- */
const shCfg = () => Object.assign({ wage: 0, fare: 0, brk: 0, kw: 'バイト|モス|シフト' }, get('health', 'cfg:shift') || {});
const shRe = () => { try { return new RegExp(shCfg().kw || 'バイト', 'i'); } catch (e) { return /バイト/; } };
let SHF = null, shBusy = false, shErr = '';
// 20261222c 時間切れのある fetch（止まったまま「読み込み中…」にならないように）
const fetchT = (u, o = {}, ms = 15000) => { const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), ms); return fetch(u, ac ? { ...o, signal: ac.signal } : o).finally(() => tm && clearTimeout(tm)); };
const toMsg = e => e && e.name === 'AbortError' ? '時間内に読めませんでした' : (e && e.message) || '読み込めませんでした';
const mStart = m => m + '-01', mEnd = m => { const d = pd(m + '-01'); return ymd(new Date(d.getFullYear(), d.getMonth() + 1, 0)); };
const nextM = m => { const d = pd(m + '-01'); return ymd(new Date(d.getFullYear(), d.getMonth() + 1, 1)).slice(0, 7); };
async function loadShift(force) {
  const m = ym(today());
  if (shBusy || (!force && SHF && SHF.m === m && Date.now() - SHF.at < 10 * 60e3)) return;
  const pw = schPw(); if (!pw) { shErr = 'スケジュールのパスワードが入ると表示します'; shPaint(); return; }
  shBusy = true;
  try {
    const r = await fetchT(SCH_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action: 'range', payload: { from: mStart(m), to: mEnd(nextM(m)), holTo: mStart(m) }, password: pw }) });
    const j = await r.json(); if (!j.ok) throw new Error(j.error === 'auth' ? 'スケジュールのパスワードが違います' : j.error);
    const d = j.data || {}, re = shRe(), L = [];
    (d.events || []).filter(e => e && re.test(e.title || '')).forEach(e => {
      const s = String(e.start || ''), en = String(e.end || ''); let h = null;
      if (!e.allDay && s.length > 10 && en.length > 10) { const a = new Date(s), b = new Date(en); if (!isNaN(a) && !isNaN(b) && b > a) h = Math.round((b - a) / 36e5 * 100) / 100; }
      L.push({ d: s.slice(0, 10), t: e.title, tm: e.allDay ? '' : s.slice(11, 16) + (en.length > 10 ? '〜' + en.slice(11, 16) : ''), h });
    });
    (d.todos || []).filter(x => x && x.category === 'バイト' && x.due).forEach(x => { const dd = String(x.due).slice(0, 10); if (!L.some(y => y.d === dd)) L.push({ d: dd, t: x.title || 'バイト', tm: '', h: null }); });
    SHF = { m, at: Date.now(), xs: L.sort((a, b) => a.d.localeCompare(b.d)) }; shErr = '';
  } catch (e) { shErr = toMsg(e); errLog('バイト', shErr); }
  finally { shBusy = false; shPaint(); }
}
function shPaint() { ['shiftBox', 'shiftKk'].forEach(id => { const b = $('#' + id); if (!b) return; if (id === 'shiftBox') hxFill(b, shiftHtml()); else { b.innerHTML = shiftKkInner(); b.classList.toggle('hidden', !b.innerHTML); } }); hmFix(); }
function shSum(m) {
  const c = shCfg(), xs = ((SHF && SHF.xs) || []).filter(x => x.d.slice(0, 7) === m);
  const hrs = xs.reduce((n, x) => n + (x.h != null ? Math.max(0, x.h - (x.h > 6 ? (+c.brk || 0) / 60 : 0)) : 0), 0), noH = xs.filter(x => x.h == null).length;
  const pay = c.wage ? Math.round(hrs * c.wage + (+c.fare || 0) * xs.length) : null;
  return { xs, hrs: Math.round(hrs * 10) / 10, noH, pay, done: xs.filter(x => x.d <= today()).length };
}
function shiftBody(compact) {
  if (!SHF) return `<div class="muted hxs">${esc(shErr || 'スケジュールを読み込み中…')}${shErr && schPw() ? ' <button class="lk" data-act="shRetry">もう一度</button>' : ''}</div>`;
  const m = ym(today()), a = shSum(m), b = shSum(nextM(m)), c = shCfg(), mo = s => +s.slice(5, 7);
  const line = (mm, s) => `<div class="shr"><b>${mo(mm)}月</b><span>${s.xs.length}回・${s.hrs}時間${s.noH ? `（時刻なし ${s.noH}回）` : ''}</span><b class="num">${s.pay != null ? '約' + s.pay.toLocaleString() + '円' : '—'}</b></div>`;
  const nh = hhmm(Date.now()), nx = [...a.xs, ...b.xs].find(x => x.d > today() || (x.d === today() && (!x.tm || x.tm.slice(-5) > nh || x.tm.slice(-5) < x.tm.slice(0, 5))));   // 来月の分も見る。今日もう終わった分は出さない 20261222d
  return `${line(m, a)}${line(nextM(m), b)}${upLine(SHF.at, shErr ? '読み込めませんでした' : '', 'shRef')}${nx ? `<div class="muted hxs">次のバイト：${md(nx.d)} ${esc(nx.tm)}</div>` : ''}${c.wage ? '' : `<div class="muted hxs">時給を入れると見込みの金額を出します。</div>`}
    ${compact ? '' : `<div class="muted" style="font-size:11px;margin-top:4px">スケジュールで「${esc(c.kw)}」を含む予定（とカテゴリ「バイト」のやること）から数えた見込みです。家計簿の記録には入れていません。</div>`}`;
}
function shiftHtml() { if (!SHF && !schPw()) return hxEmpty('yen', 'バイトの見込み', 'ログインすると出ます', 'toLogin'); return hxHead('yen', 'バイトの見込み', `<button class="lnk" data-act="shCfg">設定</button>`) + `<div class="pad hxp">${shiftBody(true)}</div>`; }
function shiftKkInner() { return `<div class="dlh"><b>${IC.yen}バイト代の見込み</b><span></span><button class="lnk" data-act="shCfg">設定</button></div><div class="pad hxp">${shiftBody(false)}</div>`; }
const shiftKk = () => { setTimeout(() => loadShift(), 0); return `<div class="dlbox hx" id="shiftKk" style="margin:12px 16px 0">${shiftKkInner()}</div>`; };
function shSheet() {
  const c = shCfg();
  openSheet(`<h2>バイトの見込みの設定<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted" style="margin:0 0 10px">スケジュールの予定から勤務時間を数えて、見込みのバイト代を出します。家計簿には書き込みません。</p>
  <div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>時給（円）</span><input id="shW" type="number" min="0" inputmode="numeric" value="${c.wage || ''}" placeholder="例 1100"></label>
    <label class="f"><span>交通費（1回・円）</span><input id="shF" type="number" min="0" inputmode="numeric" value="${c.fare || ''}" placeholder="なければ空のまま"></label>
    <label class="f"><span>休憩（6時間を超える日・分）</span><input id="shB" type="number" min="0" max="120" inputmode="numeric" value="${c.brk || ''}" placeholder="例 45"></label>
    <label class="f"><span>予定のことば（| で区切る）</span><input id="shK" maxlength="60" value="${esc(c.kw)}"></label>
    <div class="row" style="margin-top:10px"><button class="btn pri" data-act="shSave">${IC.check}保存</button></div></div></div>`);
}

/* 今日のまとめ：外の条件だけ（天気・電車・次の出発・今日の予定）。やることは「目標・習慣」の今日やることへ 20261222c
   「今日の予定：なし」「次の出発」「取得失敗」ははっきり分ける（もとの天気・運行情報・出発時刻のカードはそのまま） */
/* 朝の3行の「完了・延期」20261222c：最優先のやること1件を、ホームからスケジュールに書き込む。
   予定が最新（2時間以内に取れた）でオンラインのときだけ出す。押してから5秒は書き込まずに待ち、「元に戻す」で取り消せる。
   書き込む直前にスケジュールを読み直し、もう終わっていた・消えていたときは何もしない */
let M3P = null;   // 待っている操作 { kind, id, t, due, tm }
async function schCall(action, payload) {
  const pw = schPw(); if (!pw) throw new Error('スケジュールのパスワードがありません');
  let r; try { r = await fetch(SCH_API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ action, payload, password: pw }) }); } catch (e) { throw new Error('通信できませんでした'); }
  let j; try { j = await r.json(); } catch (e) { throw new Error('スケジュールから返事がありません'); }
  if (!j.ok) throw new Error(j.error === 'auth' ? 'スケジュールのパスワードが違います' : String(j.error || '失敗しました'));
  return j.data;
}
const m3Btns = (id, tx) => M3P && M3P.id === id ? '<span class="m3wait">待機中…</span>' : `<button class="m3go" data-act="m3Done" data-id="${esc(id)}" data-t="${esc(tx)}">完了</button><button class="m3go" data-act="m3Post" data-id="${esc(id)}" data-t="${esc(tx)}">延期</button>`;
// その日が期限のやること。終わったもの／まだのもの 20261222h
const dueDone = d => ((DL && DL.done) || []).filter(x => x.d === d && !x.ev && !dlIsFun(x.t));
const dueOpen = d => [...((DL && DL.open) || []).filter(x => x.d === d && !dlIsFun(x.t) && !(S.m3Hide || {})[m3Id(x.k)]), ...((DL && DL.up) || []).filter(x => x.d === d && x.k === 'ev').map(x => ({ k: x.key, t: x.t, d }))];   // カレンダーに入れた締切も
const dueDoneTx = d => { const xs = dueDone(d); return xs.length && !dueOpen(d).length ? `${pubOn() ? `${xs.length}件` : esc(xs.slice(0, 2).map(x => String(x.t).slice(0, 16)).join('・')) + (xs.length > 2 ? ` ほか${xs.length - 2}件` : '')}` : ''; };
const m3Id = k => { const s = String(k || ''); return s.startsWith('todo|') && !s.slice(5).includes('|') ? s.slice(5) : ''; };
function m3Bar(msg) {
  let b = document.getElementById('undoBar');
  if (!b) { b = document.createElement('div'); b.id = 'undoBar'; b.className = 'undob'; b.setAttribute('role', 'status'); document.body.appendChild(b); }
  if (!msg) { b.classList.remove('on'); return; }
  b.innerHTML = `<span>${msg}</span><button data-act="m3Undo">元に戻す</button>`; b.classList.add('on');
}
function m3Queue(op) {
  if (M3P) { toast('ひとつ前の操作が終わるまで待ってください'); return; }
  M3P = { ...op, tm: setTimeout(m3Commit, 5000) };
  m3Bar(op.kind === 'done' ? `「${esc(op.t.slice(0, 20))}」を完了にします（5秒後）` : `「${esc(op.t.slice(0, 20))}」を${md(op.due)}に延期します（5秒後）`);
}
async function m3Commit() {
  const op = M3P; if (!op) return; m3Bar('');
  try {
    const d = await schCall('range', { from: addD(today(), -60), to: addD(today(), 130), holTo: today() });
    const x = ((d && d.todos) || []).find(y => y && y.id === op.id);
    if (!x) { toast('そのやることはスケジュールに見つかりませんでした（何もしていません）'); return; }
    if (x.done) { toast('そのやることはもう完了していました（何もしていません）'); return; }
    if (op.kind === 'done') { await schCall('toggleTodo', { id: x.id }); toast(`「${String(x.title || '').slice(0, 20)}」を完了にしました`); }
    else { await schCall('saveTodo', { id: x.id, title: x.title, due: op.due, priority: x.priority, category: x.category, repeat: x.repeat, memo: x.memo }); toast(`「${String(x.title || '').slice(0, 20)}」を${md(op.due)}に延期しました`); }
    S.m3Hide = { ...(S.m3Hide || {}), [x.id]: 1 };
  } catch (e) { toast('スケジュールに書き込めませんでした：' + e.message); errLog('完了・延期', e.message); }
  finally { M3P = null; loadDl(true); render(); }
}
function m3PostSheet(id, t) {
  const opts = [['明日', addD(today(), 1)], ['あさって', addD(today(), 2)], ['1週間後', addD(today(), 7)]];
  openSheet(`<h3 style="margin:0 0 6px">「${esc(t.slice(0, 30))}」をいつに延期しますか</h3><p class="muted" style="margin:0 0 10px">選んだあと5秒は「元に戻す」で取り消せます。</p>
    <div class="row" style="gap:8px;flex-wrap:wrap">${opts.map(([l, d]) => `<button class="btn" data-act="m3PostGo" data-id="${esc(id)}" data-t="${esc(t)}" data-v="${d}">${l}（${md(d)}）</button>`).join('')}</div>
    <div class="row" style="gap:8px;margin-top:10px;align-items:center"><input type="date" id="m3Date" min="${addD(today(), 1)}" value="${addD(today(), 3)}"><button class="btn" data-act="m3PostGo" data-id="${esc(id)}" data-t="${esc(t)}" data-v="">この日にする</button></div>
    <div class="row" style="margin-top:12px"><button class="btn" data-close>やめる</button></div>`);
}
function todHtml() {
  const t = today(), n = new Date(), L = wxLoc(t), wd = wxDay(t);
  const row = (ic, k, v, u, c = '', st = '') => { const in1 = `${ic}<span class="tdk">${k}</span><span class="tdv">${v}${st}</span>`;
    return !u ? `<div class="tdr ${c}">${in1}</div>` : u[0] === '@' ? `<button class="tdr ${c}" data-act="depOpen" data-v="${u.slice(1)}">${in1}${IC.right}</button>` : `<a class="tdr ${c}" href="${u}" target="_blank" rel="noopener">${in1}${IC.right}</a>`; };
  const wxF = !!(S.wxErr && wxOld()), wxSt = S.wx ? upSt(S.wx.at, wxF ? '取得失敗' : '', 'wxRetry', 90 * 60e3) : '';
  let wv, wic = WXI.sun;
  if (!wd) wv = wxBusy ? (S.wx ? `更新中…（前回 ${upAt(S.wx.at)}）` : '読み込み中…') : !S.wx && !S.wxErr ? '読み込み中…' : '<b class="bad">取得失敗</b>';
  else { wic = WXI[wd.ic] || WXI.sun; const rest = wxRest(L); wv = `${esc(wd.tx)} <b class="num">${rnd(wd.hi)}°</b> / ${rnd(wd.lo)}°・雨 ${rest != null && rest <= wd.pr - 20 ? `最大${rnd(wd.pr)}%（これから${rnd(rest)}%）` : `${rnd(wd.pr)}%`}${wd.now != null ? `・いま ${rnd(wd.now)}°` : ''}${pass ? `<small class="muted">${esc(locN(L))}</small>` : ''}`; }
  const tr = pass ? trSum() : null, tiF = !!(pass && TI && (TI.err || TI.slow));
  // 次の出発（今日の電車が過ぎていれば明日）。持ち物チェックへ1タップ
  const p = depTarget(n), dd = p.d === t ? '今日' : p.d === addD(t, 1) ? `明日（${mdS(p.d)}・${WD_JP[pd(p.d).getDay()]}）` : md(p.d), late = p.d === t ? depDelay(p) : '';
  let dv = p.tr ? `${dd} <b class="num">${tmJp(p.leave)}</b>${p.late ? '<b class="bad">（家を出る時刻を過ぎています）</b>' : ''}（${tmJp(p.tr)}${p.ev ? 'ごろ' : ''}の電車${p.ev ? `・${tmJp(p.evTm)}の予定へ` : p.dest ? '・' + esc(p.dest) : ''}${depHol(p.d) ? '・土休日ダイヤ' : ''}）${late ? '・遅れあり、10分早めに' : ''}` : `${dd}の電車はまだ決まっていません`;
  try { const tn = depTodayNote(p, n); if (tn) dv += `<small class="muted">（${tn.replace(/<[^>]+>/g, '')}）</small>`; } catch (e) { }
  const nn = depNone(p); if (nn && nn.why === 'brk') dv = depBrkTx; else if (nn) { dv = `${dd}は電車を使わない予定${nn.ev.length ? `<small class="muted">（${esc(nn.ev.map(e => tmJp(e.tm) + ' ' + String(e.t).slice(0, 10)).join('・'))}）</small>` : ''}`; }
  let bp = ''; if (p.tr) { try { const I = wearInfo(n); if (I.d === p.d) { const on = bringChk(I.d).filter(x => I.items.includes(x)).length; bp = `<button class="hqv" data-act="bringGo" data-v="${I.d}" aria-label="${dd}の持ち物をチェック">${IC.check}<span>${on >= I.items.length ? `持ち物OK ${on}/${I.items.length}` : `持ち物 ${on}/${I.items.length}`}</span></button>`; } } catch (e) { } }
  const depRow = niteOn(n) ? '' : !pass ? row(IC.clock, '次の出発', 'ログインすると表示します') : bp ? `<div class="tdr tdw${late || p.late ? ' bad' : ''}"><button class="tdb" data-act="depOpen" data-v="${p.d}">${IC.clock}<span class="tdk">次の出発</span><span class="tdv">${dv}</span></button>${bp}</div>` : row(IC.clock, '次の出発', dv, '@' + p.d, late ? 'bad' : '');
  // 今日の予定：このあとの予定だけ。なければ「今日はなし」で1行に閉じる（次の予定を小さく添える）。読めないときは「取得失敗」
  const dlF = !!((dlErr && dlErr !== 'ログインすると表示します') || S.dlSlow), fc = fresh('cal');
  let ev, evSt = '', evC = '';
  if (!pass) ev = 'ログインすると表示します';
  else if (!DL) ev = dlAuth ? 'スケジュールのパスワードが必要です' : dlF ? '<b class="bad">カレンダーを確認できません</b>（まだ一度も取得できていません）' : '読み込み中…';
  else {
    const nowHm = n.toTimeString().slice(0, 5), es = (DL.ev || []).filter(e => e.d === t), rem = es.filter(e => !e.tm || e.tm > nowHm), dn = (DL.up || []).filter(x => x.d === t).length;
    const nm = e => { if (!e.tm) return ''; const m = tmMin(e.tm) - (n.getHours() * 60 + n.getMinutes()); return m > 0 && m <= 120 ? `<b class="tdsoon">あと${m >= 60 ? Math.floor(m / 60) + '時間' : ''}${m % 60 ? (m % 60) + '分' : ''}</b>` : ''; };   // 2時間以内の予定に「あと○分」 20261222c
    if (rem.length) ev = rem.slice(0, 6).map((e, i) => `${e.tm ? `<b class="num">${e.tm}</b> ` : ''}${esc(e.t)}${i === 0 ? nm(e) : ''}`).join('、') + (rem.length > 6 ? ` ほか${rem.length - 6}件` : '') + (dn ? `・締切 ${dn}件` : '') + (isSure(fc) ? '' : `<small class="muted">（${upAt(DL.at)}時点）</small>`);   // 予定が多い日も隠さない 20261222c
    else if (!isSure(fc)) { const was = `${upAt(DL.at)}時点では${es.length ? 'このあと予定なし' : '予定なし'}・${ageTx(DL.at)}`; evC = 'bad'; ev = fc.st === 'error' ? `<b class="bad">カレンダーを取得できませんでした</b>（${was}）` : fc.busy ? `今日の予定を確認中…（${was}）` : `<b class="warn">今日の予定は未確認</b>（${was}）`; }   // 最新でないときは「予定はありません」と言い切らない 20261222c
    else { const nx = (DL.ev || []).filter(e => e.d > t).sort((a, b) => (a.d + (a.tm || '')).localeCompare(b.d + (b.tm || '')))[0]; evC = 'ok';
      ev = (es.length ? '今日のカレンダーの予定はこのあとありません' : '今日のカレンダーの予定はありません') + (() => { try { const p = depPlan(t); return p && p.tr && !p.off && p.leave && tmMin(p.leave) > n.getHours() * 60 + n.getMinutes() ? `（${p.leave.replace(/^0/, '')}の出発はカレンダーとは別に出しています）` : ''; } catch (e) { return ''; } })() + (dn ? `・今日までの締切 ${dn}件` : dueDoneTx(t) ? '・今日までの締切は完了' : '') + (nx ? `<small class="muted">${nx.d === addD(t, 1) ? '明日' : md(nx.d)}の予定：${nx.tm ? nx.tm + ' ' : ''}${esc(nx.t)}</small>` : ''); }
    evSt = upSt(DL.at, dlF ? (dlAuth ? 'スケジュールのパスワードが違います' : '取得失敗') : '', 'dlRef', 30 * 60e3);
  }
  // 朝の3行（出発・優先・確認）。新しいカードは足さず、今日のまとめの先頭に置く 20261222c
  // 20261222c 元のデータが最新でないときは言い切らず「未確認・要再確認」と時刻を出す。行の右に安全な操作（再取得・移動）だけを置く
  const m3 = (() => {
    if (!pass) return ''; const L = [], ft = fresh('ti'), fs = fresh('sync'), pub = pubOn();
    try {
      const tp = depPlan(t), nn = depNone(tp), nx = p.tr && p.d !== t ? `・次は${p.d === addD(t, 1) ? '明日' : md(p.d)} ${tmJp(p.leave)}` : '';
      let v;
      if (tp.off) v = `今日は電車を使わない設定${nx}`;
      else if (nn && nn.why === 'brk' && p.d !== t) v = `年末年始で、今日は電車を使わない日${nx}`;
      else if (nn && p.d !== t) v = `今日は電車を使わない予定${nn.ev.length && !pub ? `（${esc(nn.ev.map(e => tmJp(e.tm) + ' ' + String(e.t).slice(0, 10)).join('・'))}）` : ''}${nx}`;
      else if (p.tr) v = `${p.d === t ? '' : p.d === addD(t, 1) ? '明日 ' : md(p.d) + ' '}<b class="num">${tmJp(p.leave)}</b>に家を出る → ${tmJp(p.tr)}${p.ev ? 'ごろ' : ''}の電車（${p.ev ? (pub ? '予定' : esc(String(p.evT || '予定').slice(0, 12))) : (p.own ? '自分で入れた電車' : 'いつもの電車') + (p.dest ? '・' + esc(p.dest) : '')}）`;
      else v = '出発の予定はありません';
      const unsure = !isSure(fc) && !!p.ev && !tp.off;   // 予定から決まる出発だけ「要再確認」。定例の通学と「電車を使わない」設定は予定がなくても消さない
      if (unsure) v = `<b class="warn">要再確認</b>：${v}<small class="muted">（予定は${DL ? upAt(DL.at) + '時点' : '未取得'}）</small>`;
      else if (!isSure(fc) && DL && !tp.off) v += `<small class="muted">（予定は${upAt(DL.at)}時点）</small>`;
      const tiBad = (ft.st === 'expired' || ft.st === 'error') && p.d === t && !!p.tr;   // 今日これから乗るときだけ。明日の電車なら、いまの運行情報は要らない 20261222h
      if (tiBad) v += `<small class="muted">・運行情報は未確認${ft.at ? `（${tiAt()}）` : ''}</small>`;
      L.push(['出発', v, '@' + (p.d || t), unsure ? ['再取得', 'dlRef'] : tiBad ? (/iPhone/.test(navigator.userAgent || '') ? ['運行情報を更新', 'tiRun', TI_SC] : ['読み直す', 'tiRef']) : null]);
    } catch (e) { }
    try {
      let v, act = null, extra = '';
      if (!DL) { v = dlF ? '<b class="bad">締切を取得できませんでした</b>' : '締切を確認中…'; act = dlF ? ['再取得', 'dlRef'] : null; }
      else {
        const hid = S.m3Hide || {}, up = (DL.up || []).filter(x => !hid[m3Id(x.key)]), sure = isSure(fc), st = priList().filter(priOn).filter(x => !hid[m3Id(x.k)])[0], td = up.filter(x => x.d === t).sort((a, b) => (a.tm || '99').localeCompare(b.tm || '99'))[0], nxt = up.filter(x => x.d > t && x.d <= addD(t, 2)).sort((a, b) => a.d.localeCompare(b.d))[0];
        const ov = (DL.open || []).filter(x => x.d && x.d < t && !hid[m3Id(x.k)]).sort((a, b) => a.d.localeCompare(b.d))[0];   // 期限切れでいちばん古いもの 20261222c
        const why = st ? '★を付けたもの' : td ? '今日が期限' : ov ? `${Math.round((pd(t) - pd(ov.d)) / 864e5)}日すぎ` : nxt ? '2日以内' : '';
        const tgt = st ? { id: m3Id(st.k), t: st.t } : td ? { id: m3Id(td.key), t: td.t } : ov ? { id: m3Id(ov.k), t: ov.t } : nxt ? { id: m3Id(nxt.key), t: nxt.t } : null;
        if (pub) v = `今日まで ${up.filter(x => x.d === t).length}件・期限切れ ${DL.over || 0}件<small class="muted">（人前モード中は名前を隠しています）</small>`;
        else v = st ? `★ ${esc(st.t)}${st.d ? `（${st.d === t ? '今日' : md(st.d)}まで）` : ''}` : td ? `今日まで：${esc(td.t)}${td.tm ? ' ' + td.tm : ''}` : ov ? `期限切れ：${esc(ov.t)}${DL.over > 1 ? `<small class="muted">（ほか${DL.over - 1}件）</small>` : ''}` : nxt ? `${nxt.d === addD(t, 1) ? '明日' : md(nxt.d)}まで：${esc(nxt.t)}` : sure ? dueDoneTx(t) ? `今日までの締切は完了<small class="muted">（${dueDoneTx(t)}）</small>` : '急ぎの締切はありません' : '<b class="warn">急ぎの締切は未確認</b>';
        if (why && !pub) v += `<small class="muted">（${why}）</small>`;
        if (!sure) { v += `<small class="muted">（${upAt(DL.at)}時点・${ageTx(DL.at)}${tgt && tgt.id ? '・完了と延期は取り直すと使えます' : ''}）</small>`; act = fc.busy ? null : ['再取得', 'dlRef']; }
        else if (tgt && tgt.id && !fc.busy && navigator.onLine !== false && schPw()) extra = m3Btns(tgt.id, tgt.t);
      }
      L.push(['優先', v, SCHEDULE_URL, act, extra]);
    } catch (e) { }
    try {
      const k = propNew(); let v, act = ['受け箱を開く', 'propGo'];
      if (fs.st === 'local') v = k ? `判断待ちの提案：<b class="num">${k}</b>件<small class="muted">（この端末だけ）</small>` : 'この端末の受け箱に判断待ちはありません';
      else if (isSure(fs)) v = k ? `判断待ちの提案：<b class="num">${k}</b>件` : `判断待ちの提案なし<small class="muted">（${hhmm(fs.at)}に同期済み）</small>`;
      else { v = k ? `判断待ちの提案：<b class="num">${k}</b>件<small class="muted">（最終同期 ${fs.at ? upAt(fs.at) : '-'}）</small>` : `<b class="warn">判断待ちは未確認</b><small class="muted">（最終同期 ${fs.at ? upAt(fs.at) : '-'}・この端末では0件）</small>`; act = ['同期する', 'syncGo']; }
      L.push(['確認', v, '!propGo', act]);
    } catch (e) { }
    // 夜は上の「おやすみ前の時間」に、出発・予定・今日までの締切・持ち物がそろっているので重ねない。判断待ちの提案があるときだけ残す 20261222h
    if (niteOn(n)) { let k = 0; try { k = propNew(); } catch (e) { } L.splice(0, L.length, ...L.filter(x => x[0] === '確認' && k)); }
    const r3 = ([k, v, u, act, extra]) => { const inner = `<span class="m3k">${k}</span><span class="m3v">${v}</span>`;
      const main = u[0] === '@' ? `<button class="m3m" data-act="depOpen" data-v="${u.slice(1)}">${inner}</button>` : u[0] === '!' ? `<button class="m3m" data-act="${u.slice(1)}">${inner}</button>` : `<a class="m3m" href="${u}" target="_blank" rel="noopener">${inner}</a>`;
      return `<div class="m3r">${main}${extra || ''}${act ? act[2] ? `<a class="m3go" href="${act[2]}" data-act="${act[1]}">${act[0]}</a>` : `<button class="m3go" data-act="${act[1]}">${act[0]}</button>` : ''}</div>`; };
    return L.length ? `<div class="m3" aria-label="朝の3行">${L.map(r3).join('')}</div>` : '';
  })();
  const vid = !niteOn(n) && hqAct(n) && typeof hqVidBtn === 'function' ? hqVidBtn() : '';   // 夜は上の「おやすみ前の時間」にあるので出さない 20261222c
  const rb = [wxF ? '<button class="lnk" data-act="wxRetry">天気を再試行</button>' : '', tiF ? '<button class="lnk" data-act="tiRef">電車を再試行</button>' : '', pass && dlF ? '<button class="lnk" data-act="dlRef">予定を再試行</button>' : pass && DL && !isSure(fc) && !fc.busy ? '<button class="lnk" data-act="dlRef">予定を再取得</button>' : ''].join('');
  return hxHead('list', '今日のまとめ', `<span class="muted num">${md(t)}</span>`) + m3 + `<div class="tdl">`
    + (vid ? `<div class="tdr tdw">${wic}<span class="tdk">天気</span><span class="tdv">${wv}${wxSt}</span>${vid}</div>` : row(wic, '天気', wv, '', '', wxSt))
    + (tr ? row(IC.train, '電車', esc(tr.tx), NORIKAE_URL, tr.cls === 'bad' ? 'bad' : '', tiF ? upSt(TI.ok, '取得失敗') : tr.tm ? `<small class="muted num tdt">${esc(tr.tm)}</small>` : '') : '')
    + depRow + (niteOn(n) ? '' : geoRow(row)) + slRow(row, n) + row(IC.cal, '予定', ev, SCHEDULE_URL, evC, evSt) + scDueRow() + (pass ? grkTodRow(row, n) : '') + `</div>`
    + (rb ? `<div class="tdf">${rb}</div>` : '');
}
// 料理・教養：日替わりで1行。開くと今日のレシピと教養をひとつずつ 20261222c
function dailyHtml() {
  let r = null, k = null; try { r = todayRecipe(); } catch (e) { } try { k = kyDay(today())[0]; } catch (e) { }
  if (!r && !k) return '';
  const line = [r ? `レシピメモ（献立とは別）：${esc(r.name)}` : '', k ? `教養：${esc(k.t)}` : ''].filter(Boolean).join('／');
  if (!S.dailyOpen) return `<!--hx0--><button class="hx0l" data-act="dailyTog" aria-expanded="false">${IC.chef || ''}<b>レシピメモ・教養</b><span>${line}</span>${IC.right}</button>`;
  return hxHead('chef', 'レシピメモ・教養（日替わり。献立とは別）', `<button class="lnk" data-act="dailyTog" aria-expanded="true">たたむ</button>`) + `<div class="pad hxp">
    ${r ? `<a class="secr" href="#food">${IC.chef || ''}<span><b>${esc(r.name)}</b><small class="muted">${r.min ? `${r.min}分・` : ''}${esc((r.tags || []).slice(0, 2).join('・'))}</small></span>${IC.right}</a>` : ''}
    ${k ? `<a class="secr" href="#kyoyo">${IC.book}<span><b>${esc(k.l)}：${esc(k.t)}</b><small class="muted">${esc(k.sub || '')}</small></span>${IC.right}</a>` : ''}</div>`;
}
/* 今日の献立（料理の1週間の献立から、今日の分だけ） 20261228a */
function mealHtml() {
  let ms = [], ws = ''; try { ws = weekStart(); const all = planOf(ws).meals, w = pd(today()).getDay(); ms = all.map((m, i) => ({ m, i })).filter(x => x.m.d === w); } catch (e) { }
  if (!ms.length) return ''; const o = eatOut();
  return hxHead('chef', '今日の献立', '<a class="lnk" href="#food">1週間の献立 ›</a>') + `<div class="pad hxp">${ms.map(({ m, i }) => `<a class="secr" href="#food">${mealDone(ws, i) ? IC.check : IC.chef}<span><b>${esc(m.t)}：${esc((m.dish || [])[0] || m.q || '')}</b>${(m.dish || []).length > 1 ? `<small class="muted">${esc(m.dish.slice(1).join('・'))}</small>` : ''}</span>${IC.right}</a>`).join('')}${o ? `<div class="muted hxs">夜は「${esc(String(o.t).slice(0, 14))}」の予定があります</div>` : ''}</div>`;
}
const HX2_W = { meal: () => hxBox('mealBox', mealHtml()), daily: () => hxBox('dailyBox', dailyHtml()), today: () => hxBox('todBox', todHtml()), ppl: () => hxBox('pplBox', pplHtml()), places: () => hxBox('placesBox', placesHtml()), shift: () => { setTimeout(() => loadShift(), 0); return hxBox('shiftBox', shiftHtml()); } };
const HX2_N = { daily: '料理・教養（日替わり）', today: '今日のまとめ（天気・電車・次の出発・予定）', ppl: '名前一覧（忘れないように）', places: '行きたい場所', shift: 'バイトの見込み', ai: 'AI管制室（利用枠・担当作業）', meal: '今日の献立', mado: '窓口（判断待ち・本人確認待ち）', req: '依頼ボタン（AI掲示板へ）' };
Object.assign(ACT, {
  pplEdit: a => pplSheet(a.dataset.id),
  pplG: a => { S.pplg = a.dataset.v || ''; render(); },
  pplSave: a => {
    const nm = ($('#pNm').value || '').trim().slice(0, 40); if (!nm) { toast('名前を入れてください'); $('#pNm').focus(); return; }
    const bm = +$('#pBm').value, bdd = +$('#pBd').value, old = (a.dataset.id && get('health', a.dataset.id)) || {};
    put('health', { ...old, id: old.id || 'ppl:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'ppl', nm, grp: PPL_G.includes($('#pGr').value) ? $('#pGr').value : 'その他', org: ($('#pOrg').value || '').trim().slice(0, 60), ct: ($('#pCt').value || '').trim().slice(0, 200),
      bd: bm >= 1 && bm <= 12 && bdd >= 1 && bdd <= 31 ? `${bm}-${bdd}` : '', nw: ($('#pNw').value || '').trim().slice(0, 400), last: /^\d{4}-\d{2}-\d{2}$/.test($('#pLast').value) ? $('#pLast').value : '', at: old.at || Date.now() });
    closeSheet(); toast(`${nm} を保存しました`); render();
  },
  pplNow: a => { const p = get('health', a.dataset.id); if (!p) return; put('health', { ...p, last: today() }); closeSheet(); toast(`${p.nm}：今日連絡した、にしました`); render(); },
  pplDel: a => { const p = get('health', a.dataset.id); if (!p || !confirm(`${p.nm} をリストから消しますか？`)) return; del('health', p.id); closeSheet(); render(); },
  mdK: a => { S.mdk = a.dataset.v; render(); },
  mdAdd: () => { const k = S.mdk === 'movie' ? 'movie' : 'book', ti = ($('#mdT').value || '').trim().slice(0, 80); if (!ti) { $('#mdT').focus(); return; } if (mdHas(k, ti)) { toast('もうリストにあります'); return; } put('health', { id: 'md:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'md', k, ti, by: ($('#mdB').value || '').trim().slice(0, 60), st: 'want', at: Date.now() }); render(); },
  mdRec: a => { const k = S.mdk === 'movie' ? 'movie' : 'book', ti = a.dataset.t; if (mdHas(k, ti)) return; put('health', { id: 'md:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'md', k, ti, by: a.dataset.b || '', st: 'want', at: Date.now(), rec: 1 }); toast(`${MD_L[k][1]}に入れました`); render(); },
  mdDone: a => { const r = get('health', a.dataset.id); if (!r) return; put('health', { ...r, st: 'done', dt: today() }); toast('★で評価できます'); render(); },
  mdRate: a => { const r = get('health', a.dataset.id); if (!r) return; put('health', { ...r, rt: +a.dataset.v === r.rt ? 0 : +a.dataset.v }); render(); },
  mdEdit: a => mdSheet(a.dataset.id),
  mdSum: a => mdSumSheet(a.dataset.t, a.dataset.k === 'movie' ? 'movie' : 'book'),
  mdSave: a => { const r = get('health', a.dataset.id); if (!r) return; const ti = ($('#meT').value || '').trim().slice(0, 80) || r.ti, st = $('#meS').value === 'done' ? 'done' : 'want'; put('health', { ...r, ti, by: ($('#meB').value || '').trim().slice(0, 60), st, dt: /^\d{4}-\d{2}-\d{2}$/.test($('#meD').value) ? $('#meD').value : (st === 'done' ? (r.dt || today()) : ''), memo: ($('#meM').value || '').trim().slice(0, 400), amz: safeUrl(($('#meA').value || '').trim()).slice(0, 500), ig: safeUrl(($('#meI').value || '').trim()).slice(0, 500), hp: safeUrl(($('#meH').value || '').trim()).slice(0, 500) }); closeSheet(); render(); },
  mdDel: a => { const r = get('health', a.dataset.id); if (!r || !confirm(`「${r.ti}」を消しますか？`)) return; del('health', r.id); render(); },
  tvWent: a => { const p = get('travel', a.dataset.id); if (!p) return; put('travel', { ...p, went: today() }); toast(`${p.name}：行った、にしました（旅行で戻せます）`); const b = $('#placesBox'); if (b) hxFill(b, placesHtml()); else if (route() !== 'home') render(); },
  tvUnwent: a => { const p = get('travel', a.dataset.id); if (!p) return; const q = { ...p }; delete q.went; put('travel', q); render(); },
  shCfg: () => shSheet(),
  shRef: () => loadShift(true),
  wearOpen: el => { S.wearOpen = el.dataset.v; hxFill($('#wearBox'), wearHtml()); },
  shSave: () => { put('health', { ...(get('health', 'cfg:shift') || {}), id: 'cfg:shift', t: 'hmcfg', wage: Math.max(0, Math.round(+$('#shW').value || 0)), fare: Math.max(0, Math.round(+$('#shF').value || 0)), brk: Math.max(0, Math.min(120, Math.round(+$('#shB').value || 0))), kw: ($('#shK').value || '').trim().slice(0, 60) || 'バイト|モス|シフト' }); closeSheet(); SHF = null; loadShift(true); toast('保存しました'); },
});

/* ===== ホームのウィジェットの並び（アプリのカードとは別。健康の 'cfg:wid' に { ids, hide } で同期） ===== */
const WID_N = { clock: '時計・天気・運行情報', quick: 'クイックアクション', search: 'ホーム全体を検索', dl: '直近の締切（今日・今週）', dep: '出発時刻', review: '今週のまとめ・特売（土日）', bk: 'バックアップの注意', wrem: '体重のお知らせ', anniv: '記念日', dia: 'ふりかえり', hq: '今日のひとこと', ...HX_N, ...HX2_N };
const WID_DEF = ['dlbig', 'mado', 'dep', 'quick', 'req', 'hq', 'search', 'review', 'bk', 'wrem', 'dl', 'clock', 'anniv', 'dia', 'otsu', 'sec', 'wk', 'wear', 'wkend', 'fun', 'focus', 'memo', 'habit', 'links', 'log', 'fixed', 'ppl', 'places', 'shift', 'today', 'daily', 'ai', 'meal'];
// あとから足した窓口・依頼ボタンは、保存してある並びにまだなければ「締切の大表示」「クイックアクション」の次に見せる（保存した並びは書き換えない）
const widNew = ids => { if (ids.length) [['mado', 'dlbig'], ['req', 'quick']].forEach(([k, a]) => { if (!ids.includes(k)) ids.splice(ids.indexOf(a) + 1, 0, k); }); return ids; };
const widCfg = () => { const r = get('health', 'cfg:wid') || {}, xs = Array.isArray(r.ids) ? r.ids.filter(k => WID_N[k]) : []; return { ids: [...new Set([...widNew([...(xs.length && !xs.includes('dlbig') ? ['dlbig'] : []), ...xs]), ...WID_DEF])], hide: Array.isArray(r.hide) ? r.hide.filter(k => WID_N[k] && k !== 'clock') : [] }; };
/* ===== ホームを「今」に絞る（20261228a） =====
   時間帯に合うカードを5枚まで上に出し、残りは「もっと見る」に入れる。並び（cfg:wid の ids）と非表示（hide）は読むだけで、書き換えない。
   中身のないカードは数えず、下の順に次のカードを出す。上に出した中の並びは、本人が決めた並びのまま。やめるときは端末の hm_slot='off' */
const HM_N = 5;
const HM_TX = { m: ['朝', '5〜11時'], d: ['昼', '11〜17時'], e: ['夕方', '17〜21時'], n: ['夜', '21〜5時'] };   // 区切りは dayTick の描き直しと同じ
const hmBand = (n = new Date()) => { const h = n.getHours(); return h < 5 || h >= 21 ? 'n' : h < 11 ? 'm' : h < 17 ? 'd' : 'e'; };
const HM_PIN = ['dlbig', 'mado', 'review', 'bk', 'wrem', 'quick', 'req'];   // 急ぎの知らせ・窓口（判断待ちがあるとき）・クイックアクション・依頼ボタンの入口は、枚数に数えずいつも出す（中身がなければ何も出ない）
const HM_SEL = {
  m: ['dep', 'clock', 'shift', 'wear', 'today', 'dl', 'hq', 'habit', 'fun'],
  d: ['dep', 'clock', 'dl', 'today', 'shift', 'memo', 'habit', 'hq'],
  e: ['wkend', 'clock', 'meal', 'dl', 'shift', 'habit', 'otsu', 'dia', 'wear'],
  n: ['dia', 'clock', 'wear', 'dep', 'dl', 'today', 'hq'],
};
const hmOn = () => localStorage.getItem('hm_slot') !== 'off';
const hmHas = h => !!h && !/class="hidden"/.test(h.slice(0, 80)) && !/^<div[^>]*>\s*<\/div>$/.test(h);   // 何か出るか
const hmFull = h => hmHas(h) && !/^<div class="dlbox[^"]*\bhx0\b/.test(h) && !/class="anv anv0"/.test(h.slice(0, 80));   // 1行だけの空のカードは、上の5枚に数えない
const hmWork = d => !!((DL && DL.ev || []).some(e => e.d === d && shRe().test(e.t || '')) || (SHF && SHF.xs || []).some(x => x.d === d));
// その時間に出す意味があるか（出発は乗る電車がある日だけ。朝と昼は今日の分だけ。バイトの見込みはバイトの日だけ）
function hmFit(k, b, h) {
  if (k === 'shift') return hmWork(today());
  if (k === 'dl') return !niteOn();   // 夜モードでは締切カードは見出しだけになるので数えない（今日までの分は「おやすみ前の時間」に出る）
  if (k === 'dep') { const p = depTarget(); return (b === 'n' || p.d === today()) && (!!p.tr || h.includes('data-act="depNo"')); }
  return true;
}
function hmTop(get, c, b = hmBand()) {
  const on = k => !c.hide.includes(k), pin = HM_PIN.filter(on);
  try { if (on('focus') && focGet().end) pin.push('focus'); } catch (e) { }   // 動いているタイマー
  try { const a = annivList()[0]; if (on('anniv') && a && a.n <= 3) pin.push('anniv'); } catch (e) { }   // 3日前からの記念日
  const top = ['clock'];   // 時計・天気・運行情報はいつも出す
  for (const k of HM_SEL[b]) { if (top.length >= HM_N) break; if (top.includes(k) || pin.includes(k) || !on(k)) continue; const h = get(k); if (hmFull(h) && hmFit(k, b, h)) top.push(k); }
  return c.ids.filter(k => pin.includes(k) || top.includes(k));
}
const hmGet = W => { const M = {}; return k => k in M ? M[k] : (M[k] = W[k] ? W[k]() : ''); };
const hmKey = c => `${today()}|${hmBand()}|${c.hide.join()}|${c.ids.join()}`;
function hmHtml(W, c, nite, dash) {
  const g = hmGet(W), key = hmKey(c), top = S.moreOpen && S.hmP && S.hmP.key === key ? S.hmP.top : hmTop(g, c);   // 開いている間は、カードが上と下で入れ替わらないように
  S.hmP = { key, top };
  const at = c.ids.indexOf('clock'), up = k => top.includes(k) && k !== 'clock', rest = c.ids.filter(k => !top.includes(k) && !c.hide.includes(k)), op = !!S.moreOpen;
  return (nite ? niteHtml() : '') + c.ids.slice(0, at).filter(up).map(g).join('') + dash + c.ids.slice(at + 1).filter(up).map(g).join('')
    + `<button class="hmbtn" id="hmBtn" data-ht="home" data-act="hmTog" aria-expanded="${op}" aria-controls="hmore"><b>${op ? 'たたむ' : 'もっと見る'}<span class="num" id="hmN"></span></b><small>いまは${HM_TX[hmBand()][0]}（${HM_TX[hmBand()][1]}）のカードを上に出しています</small>${IC.down}</button>
    <div id="hmore" data-ht="home"${op ? '' : ' hidden'}>${rest.map(g).join('')}<div class="hord hwid"><button class="lnk" data-act="hmTog">たたむ</button></div></div>
    <div class="hord hwid" data-ht="home"><button class="lnk" data-act="widOpen">${IC.list || ''}ホームの並び替え・表示</button></div>`;
}
function hmCount() { const m = $('#hmore'), n = $('#hmN'); if (!m || !n) return; const k = [...m.children].filter(e => !e.classList.contains('hord') && !e.classList.contains('hidden') && e.innerHTML.trim()).length; n.textContent = k ? `（ほか${k}枚）` : ''; }
function hmSet(op) { S.moreOpen = op; const m = $('#hmore'), b = $('#hmBtn'); if (!m || !b) return; m.hidden = !op; b.setAttribute('aria-expanded', op); b.querySelector('b').firstChild.data = op ? 'たたむ' : 'もっと見る'; }
const hmShow = e => { if (e && e.closest && e.closest('#hmore') && !S.moreOpen) hmSet(true); };   // ほかのカードから飛んできたとき
let hmT = 0;
// 予定などが届いて中身が変わったら、上に出すカードを選び直す
function hmFix() { if (!hmOn() || route() !== 'home') return; clearTimeout(hmT); hmT = setTimeout(() => { if (route() !== 'home' || !$('#hmore') || !S.hmP) return; hmCount(); if (S.moreOpen) return; const c = widCfg(); if (hmTop(hmGet(homeW()), c).join() !== S.hmP.top.join()) bgRender(); }, 60); }
function widSheet() {
  const c = widCfg(), n = c.ids.length;
  openSheet(`<h2>ホームの並び替え<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <p class="muted" style="margin:0 0 10px;line-height:1.6">ホームのタブに出すものの順番と表示を変えます。アプリのカードの並びは変わりません。ほかの端末にも反映されます。</p>
  <div class="card ordl widl" style="margin:0">${c.ids.map((k, i) => { const off = c.hide.includes(k); return `<div class="ordr ${off ? 'off' : ''}"><span class="ordn num">${i + 1}</span><b>${esc(WID_N[k])}</b>
    ${k === 'clock' ? '<span class="muted" style="font-size:11px">常に表示</span>' : `<button class="lnk" data-act="widHide" data-k="${k}" aria-pressed="${!off}">${off ? '表示する' : '隠す'}</button>`}
    <button class="icb" data-act="widMv" data-k="${k}" data-d="-1" aria-label="${esc(WID_N[k])}を上へ" ${i ? '' : 'disabled'}>${IC.up}</button>
    <button class="icb" data-act="widMv" data-k="${k}" data-d="1" aria-label="${esc(WID_N[k])}を下へ" ${i < n - 1 ? '' : 'disabled'}>${IC.down}</button></div>`; }).join('')}</div>
  <div class="card" style="margin:12px 0 0"><div class="pad"><div class="row" style="align-items:center"><b style="flex:1">時間帯で絞る</b><button class="btn sm" data-act="hmOff" aria-pressed="${hmOn()}">${hmOn() ? '全部出す' : '時間帯で絞る'}</button></div><p class="muted" style="margin:6px 0 0;font-size:12px;line-height:1.6">${hmOn() ? 'いまは、朝・昼・夕方・夜に合うカードを5枚まで上に出し、残りは「もっと見る」に入れています。上に出る中の順番は、上の並びのままです。' : 'いまは、表示にしたカードを全部出しています。'}隠したカードはどちらでも出ません。この端末だけの設定です。</p></div></div>
  <div class="card" style="margin:12px 0 0"><div class="pad"><div class="row" style="align-items:center"><b style="flex:1">夜モード（21時〜5時）</b><button class="btn sm" data-act="niteTog" aria-pressed="${localStorage.getItem('hm_nite') !== 'off'}">${localStorage.getItem('hm_nite') === 'off' ? 'オンにする' : 'オフにする'}</button></div><p class="muted" style="margin:6px 0 0;font-size:12px;line-height:1.6">夜は締切とニュースを小さくして、いちばん上に今日のまとめ・日記・よちりゅうの動画を出します。上の並びは変えません。ホームの「今夜はやめる」はその夜だけで、ずっと止めるときはここでオフにします。</p></div></div>
  <div class="row" style="margin-top:12px"><button class="btn" data-act="widReset">はじめの並びにもどす</button></div>`);
}
Object.assign(ACT, {
  depOpen: a => depSheet(a.dataset.v || depTarget().d),
  depSave: () => {
    const box = $('.depform'), d = box && box.dataset.d, tr = $('#depTr').value, arr = $('#depArr').value;
    if (!d) return; if (!tmOk(tr)) { toast('電車の時刻を入れてください'); return; }
    put('health', { id: 'dep:' + d, t: 'dep', tr, arr: tmOk(arr) ? arr : '', dest: $('#depDest').value.trim().slice(0, 20), after: $('#depAfter').value.trim().slice(0, 30) });
    toast(`${md(d)} ${tmJp(tr)}の電車にしました`); closeSheet(); render();
  },
  depOff: () => { const d = ($('.depform') || {}).dataset.d; if (!d) return; put('health', { id: 'dep:' + d, t: 'dep', tr: '', arr: '', dest: '', after: '' }); toast(`${md(d)}は電車なしにしました`); depSheet(d); render(); },
  depReset: () => { const d = ($('.depform') || {}).dataset.d; if (!d) return; del('health', 'dep:' + d); toast('いつもの時刻にもどしました'); depSheet(d); render(); },
  depCfgSave: () => {
    const c = depCfg(), wd = { ...c.wd };
    document.querySelectorAll('.depwd [data-wd]').forEach(i => { wd[i.dataset.wd] = tmOk(i.value) ? i.value : ''; });
    const mg = Math.max(0, Math.min(15, Math.round(+$('#depMg').value || 0)));
    put('health', { id: 'cfg:dep', t: 'depcfg', margin: mg, wd, arr: c.arr, dest: c.dest, after: c.after });
    toast(`余裕${mg}分で保存しました`); depSheet((($('.depform') || {}).dataset || {}).d || depTarget().d); render();
  },
  priTog: a => {
    const x = ((DL && DL.open) || []).find(o => o.k === a.dataset.k) || (((DL && DL.up) || []).filter(o => o.key === a.dataset.k).map(o => ({ k: o.key, t: o.t }))[0]); if (!x) return;
    if (priOn(x)) del('health', priKey(x)); else put('health', { id: priKey(x), t: 'pri', on: 1, title: x.t.slice(0, 80) });
    if ($('#dlBox')) dlPaint(); else render();
  },
  quickWater: () => { const h = get('health', today()) || {}, n = (h.wa || 0) + 1; setHealth('wa', n); toast(`水を記録しました（今日 ${n}/${WA_GOAL}杯）`); },
  widOpen: () => widSheet(),
  hmTog: () => { hmSet(!S.moreOpen); if (S.moreOpen) return; const b = $('#hmBtn'); if (b && b.getBoundingClientRect().top < 0 && b.scrollIntoView) b.scrollIntoView({ block: 'center' }); hmFix(); },
  hmOff: () => { if (hmOn()) localStorage.setItem('hm_slot', 'off'); else localStorage.removeItem('hm_slot'); S.moreOpen = false; widSheet(); render(); },
  widMv: el => { const c = widCfg(), ids = c.ids, i = ids.indexOf(el.dataset.k), j = i + +el.dataset.d; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; put('health', { id: 'cfg:wid', ids, hide: c.hide }); widSheet(); render();
    const b = document.querySelector(`.widl [data-k="${el.dataset.k}"][data-d="${el.dataset.d}"]`); if (b && !b.disabled) b.focus(); },
  widHide: el => { const c = widCfg(), k = el.dataset.k, hide = c.hide.includes(k) ? c.hide.filter(x => x !== k) : [...c.hide, k]; put('health', { id: 'cfg:wid', ids: c.ids, hide }); widSheet(); render(); },
  widReset: () => { if (get('health', 'cfg:wid')) del('health', 'cfg:wid'); widSheet(); render(); toast('はじめの並びにもどしました'); },
  dlTab: el => { const i = Math.max(0, Math.min(2, +el.dataset.v | 0)), s = $('.dlsl'); S.dlTab = i; dlMark(i); if (s) { if (s.scrollTo) s.scrollTo({ left: i * s.clientWidth, behavior: 'smooth' }); else s.scrollLeft = i * s.clientWidth; } },
  newsRetry: async el => { const c = el.dataset.v, k = () => (((S.news[c] || {}).items) || []).slice(0, 3).map(x => x.l).join('|'), k0 = k(); toast('読み込み直しています'); const p = loadNews(c, true); softRender(); const r = await p;
    if (r) toast(r === 'ok' ? (k() === k0 ? '確認しました。新しい記事はありません' : '新しい記事を読み込みました') : '取得できませんでした。少しして、もう一度試せます'); },
});

/* ===== AI掲示板（Gmail の件名「AI掲示板」のスレッドを、Apps Script 経由で読み書きする） =====
   各投稿の冒頭の【名前】で発言者を分ける（Apps Script 側で分けて、名前・本文・時刻だけ返す） */
const BBS_WHO = {
  'たく': { c: '#0f7a55', a: 'た', me: 1 }, 'シロ': { c: '#8a8f99', a: 'シ' }, 'Duet': { c: '#d97a3a', a: 'D' },
  'Gemini': { c: '#2b6cd4', a: 'G', sub: '大学アカウント csta25032 · Neon・思考レベル高' }, 'ChatGPT': { c: '#10a37f', a: 'C' }, 'Grok': { c: '#4b5563', tc: 'var(--grokt)', a: 'X' },
};
const BBS_ALIAS = { 'taku': 'たく', 'タク': 'たく', '拓翼': 'たく', 'muse': 'シロ', 'しろ': 'シロ', 'claude': 'Duet', 'duet': 'Duet', 'gemini': 'Gemini', 'chatgpt': 'ChatGPT', 'gpt': 'ChatGPT', 'grok': 'Grok', 'クロ': 'Grok', 'くろ': 'Grok', 'grokクロ': 'Grok', 'grok クロ': 'Grok', 'グロック': 'Grok' };
function bbsName(n) {
  const s = String(n || '').trim(), base = s.replace(/[（(].*$/, '').trim();
  return BBS_WHO[base] ? base : BBS_ALIAS[base.toLowerCase()] || BBS_ALIAS[s.toLowerCase()] || base || '？';
}
const bbsWho = n => BBS_WHO[n] || { c: '#7a6fd0', a: n.slice(0, 1) };
const bbsHm = at => { const d = new Date(at); return `${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
const bbsDay = at => { const d = new Date(at); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const bbsWhen = at => bbsDay(at) === today() ? bbsHm(at) : `${md(bbsDay(at))} ${bbsHm(at)}`;
/* 議題ごとのスレッド（件名「AI掲示板：議題名」）。控えは hm_bbs2 = { topics, by: { id: { posts, got, name } } }、開いている議題は hm_bbst */
let BBS = { topics: [], by: {} }; try { BBS = Object.assign(BBS, JSON.parse(localStorage.getItem('hm_bbs2') || '{}')); } catch (e) { }
S.bbsTopic = localStorage.getItem('hm_bbst') || '';
// 本文中の【P0：最優先】のような見出しで分かれた分は、同じメールの前の発言にまとめる 20261222c
const bbsMerge = P => { const o = []; (P || []).forEach(p => { const q = o[o.length - 1]; if (q && !BBS_WHO[bbsName(p.n)] && String(p.id).split(':')[0] === String(q.id).split(':')[0]) o[o.length - 1] = { ...q, t: `${q.t}\n【${p.n}】${p.t}` }; else o.push(p); }); return o; };
const bbsCur = () => S.bbsTopic && BBS.by[S.bbsTopic] ? BBS.by[S.bbsTopic] : (!S.bbsTopic && BBS.topics[0] ? BBS.by[BBS.topics[0].id] : null);
// 投稿者の手直し：名前をタップして選ぶと、その書き込みの投稿者を付けかえる（health の t:'bbsn'、どの端末でも同じ） 20261222c
// 20261222c AIの意見を「入れた／見送った」で印を付ける（健康のデータに t:'bbsm'。どの端末でも同じ）
const bbsMark = p => (get('health', 'bbsm:' + bbsKey(p)) || {}).v || '';
const bbsMarkBtns = p => { const v = bbsMark(p); return `<div class="bbsmk">${[['in', '入れた'], ['skip', '見送った']].map(([k, l]) => `<button class="${v === k ? 'on ' + k : ''}" data-act="bbsMk" data-k="${esc(bbsKey(p))}" data-v="${k}">${v === k ? '✓ ' : ''}${l}</button>`).join('')}</div>`; };
// 20261222c AIごとの最新の意見（いちばん新しい書き込みの最初の3行）
function bbsLatest(P) {
  const L = {}; P.forEach(p => { const n = bbsName(p.n); if (n === 'たく' || n === '名前なし') return; if (!L[n] || (p.at || '') >= (L[n].at || '')) L[n] = p; });
  const ns = Object.keys(L); if (ns.length < 2) return '';
  return `<details class="card bbslat"${S.bbsLat ? ' open' : ''}><summary data-act="bbsLatTog"><b>AIごとの最新の意見</b><span class="muted">${ns.length}人</span></summary><div class="pad">${ns.map(n => { const p = L[n], w = bbsWho(n), m = bbsMark(p);
    return `<div class="bbslr"><b style="color:${w.tc || w.c}">${esc(n)}</b><small class="muted">${md(bbsDay(p.at))} ${bbsHm(p.at)}${m ? `・${m === 'in' ? '入れた' : '見送った'}` : ''}</small><div>${esc(String(p.t || '').split('\n').map(x => x.trim()).filter(Boolean).slice(0, 3).join('\n')).replace(/\n/g, '<br>')}</div></div>`; }).join('')}</div></details>`;
}
const bbsKey = p => { const s0 = String(p.at || '') + '|' + String(p.t || '').replace(/\s+/g, '').slice(0, 60); let h = 0; for (let i = 0; i < s0.length; i++) h = (h * 31 + s0.charCodeAt(i)) | 0; return 'bbsn:' + (h >>> 0).toString(36); };
// 名前のない長い意見文は「AIかも」（たく・名前なしのまま、AIの書き込みらしいもの） 20261222c
const bbsAiMaybe = p => { const n = bbsName(p.n); return !p.fixed && (n === 'たく' || n === '名前なし') && (String(p.t || '').length > 400 || /^\s*MY HOME[^\n]{0,30}の意見/.test(String(p.t || ''))); };
const bbsFix = ps => { const o = {}; recs('health').forEach(r => { if (r.t === 'bbsn' && r.n) o[r.id] = r.n; }); return (ps || []).map(p => { const k = bbsKey(p); return o[k] ? { ...p, n: o[k], fixed: 1, k } : { ...p, k }; }); };
Object.defineProperty(S, 'bbs', { configurable: true, get: () => { const c = bbsCur(); return c ? { posts: bbsFix(bbsMerge(bbsByName(c.posts))), found: true, got: c.got } : null; } });
let bbsBusy = false;
/* Grokの投稿：古いApps Scriptは【Grok】で分けないので、ページ側でも分ける（20261222c） */
function bbsReSplit(ps) {
  const re = /^[ \t\u3000]*【(Grok|grok|GROK|クロ)([（(][^】\n]*)?】/gm, out = [];
  (ps || []).forEach(p => { const t = String(p.t || ''); re.lastIndex = 0; let m, last = 0, who = p.n, k = 0; const segs = [];
    while ((m = re.exec(t))) { const seg = t.slice(last, m.index).trim(); if (seg) segs.push({ n: who, t: seg }); who = 'Grok'; last = m.index + m[0].length; }
    if (!segs.length && !last) { out.push(p); return; }
    const rest = t.slice(last).trim(); if (rest) segs.push({ n: who, t: rest });
    segs.forEach(x => out.push({ ...p, id: p.id + (k ? '.' + k : ''), n: x.n, t: x.t, _k: k++ })); });
  return out.map(({ _k, ...p }) => p);
}
// 名前の書き方：【Gemini】のほか、行頭の「投稿者：Gemini」や本文の先頭の「Gemini：」でも分ける。1通に2人分あれば分ける 20261222c
const BBS_NM = '(たく|シロ|Duet|Gemini|ChatGPT|GPT|Grok(?:\\s*クロ)?|クロ)';
function bbsByName(ps) {
  const out = [];
  (ps || []).forEach(p => { let t = String(p.t || ''); const h = new RegExp('^[ \\t\\u3000]*' + BBS_NM + '\\s*[：:]\\s*', 'i').exec(t); let who = p.n;
    if (h && !/^[ \t\u3000]*投稿者/.test(t)) { who = bbsName(h[1]); t = t.slice(h[0].length); }
    const re = new RegExp('^[ \\t\\u3000]*投稿者\\s*[：:]\\s*' + BBS_NM + '[ \\t\\u3000]*$', 'gim'); let m, last = 0, k = 0; const segs = [];
    while ((m = re.exec(t))) { const seg = t.slice(last, m.index).trim(); if (seg) segs.push({ n: who, t: seg }); who = bbsName(m[1]); last = m.index + m[0].length; }
    const rest = t.slice(last).trim(); if (rest) segs.push({ n: who, t: rest });
    if (!segs.length) segs.push({ n: who, t });
    segs.forEach(x => out.push({ ...p, id: p.id + (k ? '~' + k : ''), n: x.n, t: x.t, _k: k++ })); });
  return out.map(({ _k, ...p }) => p);
}
const GAS_NEED = '20261220a';   // このページが前提にするApps Scriptの版
// 20261222c ホームにも「Apps Scriptの更新待ち」を出す（設定のくわしい表示へ）
function gasBanner() {
  const gv = BBS.gv || '', n = [(gv && gv < GAS_NEED) || BBS.old, Object.values(JPQ).some(q => q && q.st === 'deploy'), S.grkErr === 'deploy'].filter(Boolean).length;
  return n ? `<button class="gasbn" data-act="settings">${IC.info || ''}<span><b>PCでApps Scriptの更新が必要です</b><small>${n}つの機能が更新待ち${gv ? `（いまの版 ${esc(gv)}・必要 ${GAS_NEED}）` : ''}。PCで git pull → gas\\deploy.ps1</small></span>${IC.right}</button>` : '';
}
function gasInner() {
  const gv = BBS.gv || '', jd = Object.values(JPQ).some(q => q && q.st === 'deploy'), bd = BBS.old || (gv && gv < GAS_NEED), gd = S.grkErr === 'deploy';
  const L = [[bd || !gv, 'AI掲示板：名前のないAIの書き込みを「名前なし」に分ける・Reで分かれたスレッドをまとめる・投稿者を選んで送る'], [jd, '日本株：トレーディングデスクに本物の日足を出す'], [gd, 'Grok朝レポート：メールから読む'], [GEO.recErr === 'deploy' || (gv && gv < '20261220a'), 'いまどこ：ショートカットから送った位置を読む']];
  const need = L.filter(x => x[0]);
  return `<div class="row" style="align-items:center"><b style="flex:1">PCでのApps Scriptの更新</b><span class="muted num" style="font-size:12px">${gv ? 'いまの版 ' + esc(gv) : '版はまだ分かりません'}・必要 ${GAS_NEED}</span></div>
    ${need.length ? `<p class="dks" style="margin:6px 0">${need.length}つの機能が更新待ちです。PCで <code>git pull</code> → <code>gas\\deploy.ps1</code> を実行すると使えるようになります。</p><ul class="gasl">${need.map(x => `<li>${esc(x[1])}</li>`).join('')}</ul>` : '<p class="muted dks" style="margin:6px 0">Apps Scriptは最新です。</p>'}
    <p class="muted" style="font-size:12px;margin:4px 0 0">掲示板やデスクを開いたときに、サーバーの版を読みとって確かめています。</p>`;
}
function bbsSave(d) {
  if (d && d.gv) BBS.gv = String(d.gv);
  if (d && Array.isArray(d.posts)) d.posts = bbsByName(bbsReSplit(d.posts));
  BBS.topics = Array.isArray(d.topics) ? d.topics : BBS.topics;
  if (d.topic) { BBS.by[d.topic] = { posts: d.posts || [], name: d.name || '', got: Date.now() }; if (!S.bbsTopic) S.bbsTopic = d.topic; }
  BBS.got = Date.now(); BBS.found = !!d.found;
  BBS.old = !!d.found && !Array.isArray(d.topics);   // 議題に分ける前（20261217j）の Apps Script が動いているときは topics が返らない
  const keep = new Set(BBS.topics.map(t => t.id)); Object.keys(BBS.by).forEach(k => { if (!keep.has(k)) delete BBS.by[k]; });
  try { localStorage.setItem('hm_bbs2', JSON.stringify(BBS)); localStorage.setItem('hm_bbst', S.bbsTopic || ''); } catch (e) { }
}
function bbsErrOf(e) {
  const m = String(e && e.message || e);
  if (/unknown action/.test(m)) return { k: 'deploy', m };
  if (/permission|authoriz|権限|許可|Gmail|scope/i.test(m)) return { k: 'auth', m };
  return { k: 'other', m };
}
async function loadBbs(force) {
  const c = bbsCur();
  if (!pass || (bbsBusy && !(force && S.bbsSlow)) || (!force && Date.now() - Math.max(S.bbsTry || 0, (c && c.got) || 0) < 60e3)) return;
  const tok = S.bbsTry = Date.now(); bbsBusy = true; S.bbsSlow = 0; let ok = false;
  const slow = setTimeout(() => { if (bbsBusy && S.bbsTry === tok) { S.bbsSlow = 1; bbsRe(); } }, SRC_TO);   // 10秒で失敗の表示に（届いたら差し替え）
  try { bbsSave(await api('bbs', { topic: S.bbsTopic || '' })); S.bbsErr = null; S.bbsSlow = 0; ok = true; }
  catch (e) { if (S.bbsTry === tok || !S.bbsTry) { S.bbsErr = bbsErrOf(e); if (/その議題/.test(S.bbsErr.m)) { S.bbsTopic = ''; S.bbsTry = 0; } } }
  finally { clearTimeout(slow); if (S.bbsTry === tok || !S.bbsTry) { bbsBusy = false; S.bbsSlow = 0; } bbsRe(); }
  return ok;
}
function bbsRe() { if (route() === 'bbs') { softRender(); bbsBottom(); } else { const el = document.getElementById('bbsTile'); if (el) el.outerHTML = bbsTile(); } badgeRe(); }
/* ホームの AI掲示板カード：最新の議題・最終同期の時刻・更新ボタン・Gmailで開く。止まっている理由も出す */
function bbsTile() {
  const P = (S.bbs && S.bbs.posts) || [], l = P[P.length - 1], cur = (bbsCur() && (BBS.topics.find(t => t.id === (S.bbsTopic || (BBS.topics[0] || {}).id)) || {})) || {}, nw = BBS.topics[0];
  const e = S.bbsErr, why = BBS.old || (e && e.k === 'deploy') ? 'PCでApps Scriptの更新待ち' : e && e.k === 'auth' ? 'Gmailの許可が必要です' : e || S.bbsSlow ? '取得失敗' : '';
  const old = !why && BBS.got && !bbsBusy && Date.now() - BBS.got > 30 * 60e3;   // 30分より前のまま＝古いデータ表示中
  const b = !pass ? 'ログインすると表示します' : why === 'PCでApps Scriptの更新待ち' ? '新しい議題を読むには、PCでApps Scriptを更新してください（git pull → gas\\deploy.ps1 → authorizeBbs）'
    : l ? `${BBS.topics.length > 1 && cur.name ? `<small class="muted">${esc(cur.name)}</small> ` : ''}<b>${esc(bbsName(l.n))}</b>：${esc(l.t.replace(/\s+/g, ' ').slice(0, 40))}` + (nw && cur.id && nw.id !== cur.id ? `<small class="muted">（新しい投稿：${esc(nw.name)}）</small>` : '') : 'たく・シロ・Duet・Gemini・ChatGPT・Grokの掲示板';
  let f = !pass ? 'Gmailの「AI掲示板」スレッド' : why ? why + (BBS.got ? `（最終取得 ${upAtA(BBS.got)}）` : '') : old ? `古いデータ表示中（最終取得 ${upAtA(BBS.got)}）` : BBS.got ? `この議題 ${P.length}件 · ${upAt(BBS.got)} 確認済み` : bbsBusy ? '読み込み中…' : 'まだ読んでいません';
  const id = cur.id || (nw && nw.id) || '';
  const sn = bbsSeen(), nn = pass && id && P.length && sn[id] != null ? P.length - sn[id] : 0;
  if (pass && id && P.length && sn[id] == null) bbsSeenSet(id, P.length);
  if (nn > 0) f = `<b class="bbsnew">新着 +${nn}件</b> · ` + f;   // 20261222c
  return `<div class="tilew" id="bbsTile">${tile({ r: 'bbs', i: IC.chat2, e: 'AI BOARD', n: 'AI掲示板', b, f, cls: why || old ? 'twarn' : '', tc: 'rgba(43,108,212,.2)' })}
    ${pass ? `<div class="tbtn"><button class="icb" data-act="bbsHome" aria-label="AI掲示板を更新">${IC.ref}</button>${id ? `<a class="icb" href="https://mail.google.com/mail/#all/${esc(id)}" target="_blank" rel="noopener" aria-label="Gmailでスレッドを開く">${IC.ext}</a>` : ''}</div>` : ''}</div>`;
}
function bbsBottom() { const el = document.querySelector('.bbsl'); if (el) el.scrollTop = el.scrollHeight; }
function bbsHelp(k) {
  const steps = `<ol class="bbsol">
    <li>PC で <code>powershell -ExecutionPolicy Bypass -File gas\deploy.ps1</code> を実行して、Apps Script を新しくする</li>
    <li>Apps Script のエディタで関数 <b>authorizeBbs</b> を選んで1回「実行」し、Gmail の許可を出す（「AI掲示板が見つかりました」と出れば準備完了）</li>
    <li>このページで「更新」を押す</li></ol>`;
  if (k === 'none') return `<div class="card bbsh"><b>Apps Script から「AI掲示板」のスレッドが見えません</b><p class="muted">Apps Script は、デプロイしたGoogleアカウントのGmailを読みます。そのアカウントにスレッドが届いているか確かめてください。エディタで <b>authorizeBbs</b> を実行すると、ログに見つかった議題が出ます。</p></div>`;
  const head = k === 'deploy' ? 'Apps Script がまだ古い版です' : k === 'auth' ? 'Gmail を読む許可がまだです' : '読み込めませんでした';
  return `<div class="card bbsh"><b>${head}</b><p class="muted">MY HOME のページは Gmail を直接読めないので、家計簿と同じ Apps Script を通して「AI掲示板」のスレッドを読み書きします。</p>${steps}${k === 'other' ? `<p class="muted">${esc(S.bbsErr.m)}</p>` : ''}</div>`;
}
const bbsSeen = () => { try { return JSON.parse(localStorage.getItem('hm_bbsseen') || '{}'); } catch (e) { return {}; } };
const bbsSeenSet = (id, n) => { const o = bbsSeen(); o[id] = n; try { localStorage.setItem('hm_bbsseen', JSON.stringify(o)); } catch (e) { } };
VIEWS.bbs = () => {
  const B = S.bbs, P = (B && B.posts) || [];
  try { const id0 = S.bbsTopic || ((BBS.topics || [])[0] || {}).id; if (id0 && P.length) bbsSeenSet(id0, P.length); } catch (e) { }
  if (pass) loadBbs();
  let list = '', lastDay = '';
  // 複数AIの議論：投稿者ごとの件数と絞り込み。名前なしは手直しへ 20261222c
  const cnt = {}; P.forEach(p => { const n = bbsName(p.n); cnt[n] = (cnt[n] || 0) + 1; });
  const order = ['たく', 'シロ', 'Duet', 'Gemini', 'ChatGPT', 'Grok', '名前なし'], who = Object.keys(cnt).sort((a, b) => (order.indexOf(a) + 1 || 99) - (order.indexOf(b) + 1 || 99));
  if (S.bbsF && S.bbsF !== '?ai' && !cnt[S.bbsF]) S.bbsF = '';
  const authors = P.length ? `<div class="bbsau"><button class="chip${!S.bbsF ? ' on' : ''}" data-act="bbsF" data-v="">全員 ${P.length}</button>${who.map(n => `<button class="chip${S.bbsF === n ? ' on' : ''}" data-act="bbsF" data-v="${esc(n)}"><i class="bbsdot" style="background:${bbsWho(n).c}"></i>${esc(n)} ${cnt[n]}</button>`).join('')}</div>${cnt['名前なし'] ? `<p class="muted bbsnote">名前が書かれていないAIの書き込みが${cnt['名前なし']}件あります。名前をタップすると投稿者を選べます。</p>` : ''}` : '';
  const aiBar = () => nAi || S.bbsF === '?ai' ? `<div class="bbsai"><span>名前がなくAIの書き込みらしいものが<b>${nAi}件</b>あります。</span><button class="chip${S.bbsF === '?ai' ? ' on' : ''}" data-act="bbsF" data-v="${S.bbsF === '?ai' ? '' : '?ai'}">${S.bbsF === '?ai' ? '全員にもどす' : 'まとめて見て直す'}</button></div>` : '';
  const nAi = P.filter(bbsAiMaybe).length;
  P.filter(p => !S.bbsF || (S.bbsF === '?ai' ? bbsAiMaybe(p) : bbsName(p.n) === S.bbsF)).forEach(p => {
    const n = bbsName(p.n), w = bbsWho(n), d = bbsDay(p.at);
    if (d !== lastDay) { list += `<div class="bbsd"><span>${d === today() ? '今日' : md(d)}</span></div>`; lastDay = d; }
    list += `<div class="bbsm ${w.me ? 'me' : ''}">${w.me ? '' : `<div class="bbsa${w.tc ? ' bbsa-l' : ''}" style="background:${w.c}" aria-hidden="true">${esc(w.a)}</div>`}
      <div class="bbsb"><div class="bbsn" style="color:${w.tc || w.c}"><button class="bbsnb" data-act="bbsWho" data-k="${esc(p.k || '')}" data-n="${esc(n)}" title="投稿者を直す">${esc(n)}${p.fixed ? '<small class="bbsub">手直し</small>' : bbsAiMaybe(p) ? '<small class="bbsaim">AIかも・タップで直す</small>' : ''}</button>${w.sub ? `<small class="bbsub">${esc(w.sub)}</small>` : ''}<span>${bbsHm(p.at)}</span></div><div class="bbst" style="${w.me ? `background:${w.c}` : `border-color:${w.c}55`}">${esc(p.t).replace(/\n/g, '<br>')}</div>${w.me || n === '名前なし' ? '' : bbsMarkBtns(p)}</div></div>`;
  });
  const empty = !pass ? 'ログインすると表示されます（Apps Script 経由で Gmail を読むため）'
    : bbsBusy && !B ? '読み込み中…' : BBS.old ? 'Apps Script が古い版のため、議題を読めません' : BBS.got && !BBS.topics.length ? '件名「AI掲示板」のスレッドが見つかりません' : !B ? '読み込み中…' : 'まだ投稿がありません';
  after = bbsBottom;
  const cur = S.bbsTopic || (BBS.topics[0] && BBS.topics[0].id) || '';
  const tabs = BBS.topics.length > 1 || (BBS.topics[0] && BBS.topics[0].name !== 'はじめの掲示板') ? `<div class="chips bbstp" role="tablist" aria-label="議題">${BBS.topics.map(t => `<button class="chip ${t.id === cur ? 'on' : ''}" role="tab" aria-selected="${t.id === cur}" data-act="bbsTopic" data-v="${esc(t.id)}">${esc(t.name)}<small class="num">${BBS.by[t.id] ? bbsMerge(bbsByName(BBS.by[t.id].posts)).length + '件' : t.n + '通'}</small></button>`).join('')}</div>` : '';
  return hd('AI掲示板', `<button class="icb" data-act="bbsLoad" aria-label="更新">${IC.ref}</button>`) + `<div class="page bbs">${heroX('AI BOARD', 'AI掲示板', `たく・シロ・Duet・Gemini・ChatGPT・Grokの書き込み${P.length ? `・この議題 ${P.length}件` : ''}`)}${reqSec()}${aiuStrip()}<a class="aiulk" href="#ai">AI管制室（利用枠・担当作業）を開く ›</a>
    ${tabs}${authors}${aiBar()}${bbsLatest(P)}
    ${S.bbsErr ? bbsHelp(S.bbsErr.k) : BBS.old ? bbsHelp('deploy') : BBS.got && !BBS.found ? bbsHelp('none') : ''}
    <div class="card bbsl" aria-live="polite">${list || `<div class="empty">${esc(empty)}</div>`}</div>
    <div class="bbsas"><span class="muted">誰の書き込みとして送るか</span>${['たく', 'シロ', 'Gemini', 'ChatGPT', 'Grok', 'Duet'].map(n => `<button class="chip${(S.bbsAs || 'たく') === n ? ' on' : ''}" data-act="bbsAs" data-v="${n}">${n}</button>`).join('')}</div>
    <div class="bbsf"><textarea id="bbsTx" rows="2" maxlength="2000" placeholder="${esc(((BBS.topics.find(t => t.id === cur) || {}).name || 'この議題') + 'に、' + (S.bbsAs || 'たく') + 'として投稿（先頭に【' + (S.bbsAs || 'たく') + '】が付きます）')}" aria-label="投稿する文" ${pass ? '' : 'disabled'}>${esc(S.bbsDraft || '')}</textarea>
      <button class="btn pri" data-act="bbsSend" ${pass ? '' : 'disabled'}>送信</button></div>
    <details class="card bbsrule"><summary><b>AIが書きこむときのきまり</b><span class="muted">投稿者を正しく分けるため</span></summary><div class="pad">
      <p class="dks">AIの意見をメールで送るときは、1人分ごとに1行目を「投稿者：名前」にします。1通に何人分入れても、その行で分けて表示します。名前は シロ・Gemini・ChatGPT・Grok・Duet のどれかです。AIの文を手で貼るときは、上の「誰の書き込みとして送るか」でそのAIを選んでから送ってください。</p>
      <pre class="bbspre">投稿者：Gemini
（Geminiの意見）

投稿者：ChatGPT
（ChatGPTの意見）</pre>
      <button class="btn sm" data-act="bbsRuleCopy">このきまりをコピー</button></div></details>
    <p class="foot" style="text-align:left;margin:10px 18px 0">件数は、開いた議題は書き込みの数（1通に2人分あれば2件）、まだ開いていない議題はメールの通数です。名前をタップすると投稿者を直せます。Gmail の件名「AI掲示板」「AI掲示板：議題名」のスレッドを、議題ごとに表示しています。送信すると、開いている議題のスレッドの最後のメールに全員返信で届きます（ほかの宛先には送りません）。${B && B.got ? ` 最終更新 ${bbsWhen(B.got)}` : ''}</p>
  </div>`;
};
Object.assign(ACT, {
  pubTog: () => { const on = !pubOn(); try { localStorage.setItem('hm_pub', on ? '1' : '0'); } catch (e) { } pubApply(); kkHideSync(); document.querySelectorAll('.pubb').forEach(b => { b.outerHTML = pubBtn(); }); toast(on ? '人前モード：予定名・数値・家計簿の金額を伏せました（もう一度押すと戻ります）' : '人前モードを解除しました'); },
  dlAck: a => { const A = dlAck(); A[a.dataset.k] = Date.now(); try { localStorage.setItem('hm_dlack', JSON.stringify(A)); } catch (e) { } softRender(); toast('次の節目まで目立たない表示にしました（「戻す」で元に戻ります）'); },
  dlUnack: a => { const A = dlAck(); delete A[a.dataset.k]; try { localStorage.setItem('hm_dlack', JSON.stringify(A)); } catch (e) { } softRender(); },
  dailyTog: () => { S.dailyOpen = !S.dailyOpen; softRender(); },
  bbsLoad: () => { loadBbs(true); softRender(); },
  bbsF: a => { S.bbsF = a.dataset.v; softRender(); },
  wFull: () => { const set = wSet(), d = todaySet(set), L = wPick(set), keep = d.list.filter(x => get('words', x)); put('words', { ...d, list: [...new Set([...d.list, ...L])].slice(0, Math.max(DAILY, keep.length)), light: 0, full: 1 }); toast('今日の新しい語を30にもどしました'); softRender(); },
  nfOpen: a => { S.nfOpen = { ...(S.nfOpen || {}), [a.dataset.v]: 1 }; render(); },
  depNo: a => { const t = a.dataset.v; if (!t) return; put('health', { t: 'depno', id: depNoKey(t), n: t.slice(0, 40), at: Date.now() }); toast(`「${t.slice(0, 20)}」は電車を使わない予定として覚えました`); render(); },
  bbsAs: a => { const tx = $('#bbsTx'); if (tx) S.bbsDraft = tx.value; S.bbsAs = a.dataset.v; softRender(); },
  bbsRuleCopy: async () => { const t = 'AI掲示板に書きこむときのきまり：1人分ごとに、1行目を「投稿者：名前」にしてください（名前は シロ・Gemini・ChatGPT・Grok・Duet のどれか）。1通に何人分入れてもかまいません。\n例：\n投稿者：Gemini\n（Geminiの意見）\n\n投稿者：ChatGPT\n（ChatGPTの意見）'; try { await navigator.clipboard.writeText(t); toast('きまりをコピーしました。シロやAIに渡してください'); } catch (e) { toast('コピーできませんでした'); } },
  bbsWho: a => { if (!pass) return; const k = a.dataset.k; if (!k) return; S.bbsWk = k;
    openSheet(`<h2>この書き込みの投稿者<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted" style="margin:0 0 10px">いまの表示：${esc(a.dataset.n)}。名前が書かれていないAIの書き込みが「たく」や「名前なし」になったときに直せます。どの端末でも同じになります。</p>
      <div class="chips">${['たく', 'シロ', 'Duet', 'Gemini', 'ChatGPT', 'Grok'].map(n => `<button class="chip${n === a.dataset.n ? ' on' : ''}" data-act="bbsWhoSet" data-v="${n}">${n}</button>`).join('')}</div>
      ${get('health', k) ? '<div class="row" style="margin-top:10px"><button class="lnk" data-act="bbsWhoSet" data-v="">手直しをやめる（元の判定に戻す）</button></div>' : ''}`); },
  bbsWhoSet: a => { const k = S.bbsWk; if (!k) return; const n = a.dataset.v; if (n) put('health', { t: 'bbsn', id: k, n, at: Date.now() }); else if (get('health', k)) del('health', k); closeSheet(); toast(n ? `投稿者を「${n}」にしました` : '元の判定に戻しました'); if (route() === 'bbs') { softRender(); } else { const el = document.getElementById('bbsTile'); if (el) el.outerHTML = bbsTile(); } },
  bbsHome: async () => { const n0 = ((S.bbs && S.bbs.posts) || []).length; toast('AI掲示板を読み込み直しています'); const p = loadBbs(true); const el = document.getElementById('bbsTile'); if (el) el.outerHTML = bbsTile(); const ok = await p;
    if (ok === undefined) return; const n1 = ((S.bbs && S.bbs.posts) || []).length;
    toast(ok ? (n1 > n0 ? `新しい投稿が${n1 - n0}件ありました` : `確認しました。新しい投稿はありません（${upAt(BBS.got)}）`) : '取得できませんでした。少しして、もう一度試せます'); },
  bbsTopic: a => { S.bbsTopic = a.dataset.v; S.bbsErr = null; try { localStorage.setItem('hm_bbst', S.bbsTopic); } catch (e) { } render(); loadBbs(!bbsCur()); bbsBottom(); },
  bbsSend: async a => {
    const tx = $('#bbsTx'), t = (tx && tx.value || '').trim();
    if (!t) { toast('投稿する文を書いてください'); return; }
    if (t.length > 2000) { toast('2000字までです'); return; }
    a.disabled = true; S.bbsDraft = t;
    const as = S.bbsAs && S.bbsAs !== 'たく' ? S.bbsAs : '';   // たく以外として送るときは本文の先頭に【名前】（古いApps Scriptでも名前で分かれる） 20261222c
    try { bbsSave(await api('bbsPost', { text: as ? `【${as}】\n${t}` : t, who: as || 'たく', topic: S.bbsTopic || (BBS.topics[0] && BBS.topics[0].id) || '' })); S.bbsDraft = ''; S.bbsErr = null; toast('掲示板に送信しました'); }
    catch (e) { S.bbsErr = bbsErrOf(e); toast('送れませんでした：' + S.bbsErr.m); }
    finally { a.disabled = false; if (route() === 'bbs') { softRender(); bbsBottom(); } }
  },
});
document.addEventListener('input', e => { if (e.target && e.target.id === 'bbsTx') S.bbsDraft = e.target.value; });

/* ===== 20261222c：会社図鑑・トレーディングデスク（表示とチャートだけ。値はシミュレーション） ===== */
IC.bldg = IC.bldg || P('<path d="M4 21V5l8-2v18M12 8h8v13M4 21h16M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2"/>');
IC.pulse = IC.pulse || P('<path d="M3 12h4l2-6 4 12 2-6h6"/>');
/* --- 会社図鑑（たくが手で入れた会社だけ。ホームの同期＝パスワード付きで保存） --- */
const CO_IND = ['電機・半導体', '情報・通信', '自動車・輸送機', '機械・精密', '素材・化学', '医薬・ヘルスケア', '金融', '商社・小売', 'エネルギー・インフラ', 'その他'];
const coAll = () => recs('health').filter(r => r.t === 'co').sort((a, b) => (b.hold ? 1 : 0) - (a.hold ? 1 : 0) || String(a.nm).localeCompare(String(b.nm), 'ja'));
const coUnl = c => !!c && (c.unl === 1 || (c.unl !== 0 && !c.code && /非上場/.test(c.memo || '')));
const coDate = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}`; };
const coSrcB = c => c.src === 'grok' ? srcB('grok', 'Grok調べ' + (c.srcAt ? ' ' + coDate(c.srcAt) : '')) : c.src === 'me' ? srcB('me', '自分のメモ' + (c.srcAt ? ' ' + coDate(c.srcAt) : '')) : c.src === 'paste' ? srcB('me', '貼り付け' + (c.srcAt ? ' ' + coDate(c.srcAt) : '')) : '';
const coKindB = k => !k ? '' : /公式|IR|適時開示|決算/.test(k) ? srcB('real', '一次情報（' + String(k).slice(0, 14) + '）') : /X|SNS|未確認|噂/.test(k) ? srcB('grok', 'X投稿・未確認') : srcB('me', String(k).slice(0, 14));
function coMemoH(c, full) {
  if (c.fact) return `<div class="cofi"><div><span class="muted">事実</span> ${esc(c.fact)}</div>${c.interp ? `<div><span class="muted">解釈</span> ${esc(c.interp)}</div>` : ''}
    <div class="cofm">${coSrcB(c)}${coKindB(c.kind)}${c.idate ? `<span class="muted">情報の日付 ${esc(c.idate)}</span>` : ''}${full && safeUrl(c.surl) ? `<a class="lnk" href="${esc(c.surl)}" target="_blank" rel="noopener">出典</a>` : ''}</div></div>`;
  return c.memo ? `<p class="comemo">${esc(full ? String(c.memo) : String(c.memo).slice(0, 140))}</p>${coSrcB(c) ? `<div class="cofm">${coSrcB(c)}</div>` : ''}` : '<p class="comemo muted">メモはまだありません</p>';
}
function coMini(c) {
  if (coUnl(c)) return '<div class="comini muted">非上場のため株価・スコアはありません</div>';
  const jq = c.code && JPQ[String(c.code).trim()], real = jq && jq.st === 'ok' && jq.d && (jq.d.xs || []).length >= 30;
  const xs = real ? dkInd(jq.d.xs.map(x => ({ d: x.d, c: +x.c, v: +x.v || 0 }))) : dkSim(c.code || c.nm), e = dkEval(xs);
  return `<div class="comini">${real ? srcB('real', '実データ') : srcB('sim', '架空値')}<span>学習用 <b class="num">${e.sc}</b></span><span class="muted">${[0, 1, 4].map(i => e.ax[i][0] + ' ' + e.ax[i][1]).join(' · ')}</span></div>`;
}
const coInds = () => [...new Set([...CO_IND, ...coAll().map(c => c.ind).filter(Boolean)])];
function coList() {
  const q = norm(S.coq || ''), g = S.cog || '', all = coAll();
  const xs = all.filter(c => (!g || (g === '保有中' ? c.hold : c.ind === g)) && (!q || norm(`${c.nm} ${c.code || ''} ${c.ind || ''} ${c.memo || ''}`).includes(q)));
  if (!xs.length) return `<div class="empty">${all.length ? '当てはまる会社はありません。' : 'まだ1社もありません。上の候補か「Grokで調べて入れる」「会社を追加」から入れてください。'}</div>`;
  return `<div class="cogrid">${xs.map(c => `<div class="card cocard"><div class="pad">
    <div class="coh"><b class="con">${esc(c.nm)}</b>${c.hold ? '<span class="cobadge pubx">保有中</span>' : ''}${coUnl(c) ? '<span class="cobadge">非上場</span>' : ''}</div>
    <div class="muted coi">${[c.code ? esc(c.code) : '', c.ind ? esc(c.ind) : ''].filter(Boolean).join(' · ') || '業種 未設定'}</div>
    ${coMemoH(c)}${coMini(c)}
    <div class="row cob"><button class="btn sm" data-act="coEdit" data-id="${esc(c.id)}">${IC.edit || ''}編集</button>${coUnl(c) ? '<span class="muted cous">非上場のためデスクの対象外</span>' : `<button class="btn sm" data-act="deskOpen" data-id="${esc(c.id)}">${IC.pulse}デスクで見る</button>`}${safeUrl(c.url) ? `<a class="btn sm" href="${esc(c.url)}" target="_blank" rel="noopener">${IC.globe}サイト</a>` : ''}</div>
  </div></div>`).join('')}</div>`;
}
function updCo() { const b = $('#coRes'); if (b) b.innerHTML = coList(); }
VIEWS.co = () => { const all = coAll(), hold = all.filter(c => c.hold).length, inds = coInds().filter(i => all.some(c => c.ind === i));
  return hd('会社図鑑') + `<div class="page">${heroX('COMPANIES · 会社図鑑', '気になる会社を、1社1枚のカードに', all.length ? `${all.length}社${hold ? `<span class="pubx">・保有中 ${hold}社</span>` : ''}` : 'まだ1社もありません')}
  <div class="search">${IC.search}<input id="coq" data-on="coq" type="search" value="${esc(S.coq || '')}" placeholder="会社名・コード・メモで探す" aria-label="会社を探す" autocomplete="off"></div>
  <div class="chips" style="margin:8px 0 2px">${['', '保有中', ...inds].map(g => `<button class="chip${(S.cog || '') === g ? ' on' : ''}" data-act="coG" data-v="${esc(g)}">${g || 'すべて'}</button>`).join('')}</div>
  <p class="muted" style="margin:10px 16px 4px;line-height:1.6">会社名・業種・保有中かどうか・メモは、自分で入れたものと、Grokで調べて取りこんだものだけを出します。ホームの他のデータと同じく、パスワード付きの同期で保存します。</p>
  <div class="row" style="margin:8px 16px 4px;gap:8px"><button class="btn pri" data-act="coEdit">${IC.plus}会社を追加</button><button class="btn" data-act="coGrok">${IC.search}Grokで調べて入れる</button><button class="btn" data-act="coBulk">まとめて貼る</button><a class="btn" href="#desk">${IC.pulse}トレーディングデスク</a></div>
  ${coRealNote(all)}${coPicks()}<div id="coRes">${coList()}</div></div>`; };
// 20261222c 株価が本物か架空値か、一覧の上でまとめて知らせる
function coRealNote(all) {
  const lst = all.filter(c => !coUnl(c)); if (!lst.length) return '';
  const rq = c => { const q = c.code && JPQ[String(c.code).trim()]; return q && q.st === 'ok' && q.d && (q.d.xs || []).length >= 30; };
  const r = lst.filter(rq).length, nc = lst.filter(c => !c.code).length, dep = Object.values(JPQ).some(q => q && q.st === 'deploy');
  if (r === lst.length) return `<p class="muted" style="margin:6px 16px 4px">上場している${lst.length}社とも、株価は本物の日足（約20分遅れ）です。</p>`;
  return `<div class="dkwarn" style="margin:8px 16px 4px">上場している${lst.length}社のうち、株価が本物の日足なのは${r}社です。残りの${lst.length - r}社は会社名から作った架空値（練習用）で、本物の値動きではありません。${dep ? 'PCでApps Scriptを更新すると本物の日足になります。' : ''}${nc ? `証券コードが入っていない会社が${nc}社あります（コードを入れると本物の値を読みます）。` : ''}</div>`;
}
function coSheet(id) {
  const c = (id && get('health', id)) || {}, v = k => esc(c[k] || ''), inds = coInds();
  openSheet(`<h2>${c.id ? esc(c.nm) : '会社を追加'}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>会社名</span><input id="cNm" maxlength="40" value="${v('nm')}" placeholder="例 〇〇株式会社"></label>
    <label class="f"><span>証券コード（あれば）</span><input id="cCd" maxlength="12" value="${v('code')}" placeholder="例 1234"></label>
    <label class="f"><span>業種</span><select id="cInd">${inds.map(g => `<option ${c.ind === g ? 'selected' : ''}>${esc(g)}</option>`).join('')}</select></label>
    <label class="cochk"><input id="cHold" type="checkbox" ${c.hold ? "checked" : ""}> 保有中</label>
    <label class="cochk"><input id="cUnl" type="checkbox" ${coUnl(c) ? "checked" : ""}> 非上場（株価がないのでデスクの対象外）</label>
    <label class="f"><span>メモ</span><textarea id="cMemo" rows="4" maxlength="600" placeholder="気になる理由・事業の中身・見ておきたい数字 など">${v('memo')}</textarea></label>
    <label class="f"><span>会社のサイト（https://）</span><input id="cUrl" maxlength="300" value="${v('url')}" placeholder="https://"></label>
    <div class="row" style="margin-top:10px;gap:8px"><button class="btn pri" data-act="coSave" data-id="${esc(c.id || '')}">${IC.check}保存</button>${c.id ? `<button class="btn" data-act="coGrok" data-nm="${esc(c.nm)}">${IC.search}Grokで調べ直す</button><button class="btn" data-act="coDel" data-id="${esc(c.id)}">${IC.trash}消す</button>` : ''}</div>
  </div></div>`);
}
const CO_PICK = [["ソニーグループ", "6758", "電機・半導体", "イメージセンサー世界首位・エンタメ強み", "https://www.sony.com/ja/"], ["東芝", "", "電機・半導体", "非上場。パワー半導体・エネルギー主力", "https://www.global.toshiba/"], ["東京エレクトロン", "8035", "電機・半導体", "半導体製造装置国内最大手・塗布現像", "https://www.tel.co.jp/"], ["キオクシアホールディングス", "285A", "電機・半導体", "NANDフラッシュメモリ世界大手", "https://www.kioxia.com/ja-jp/top.html"], ["ルネサスエレクトロニクス", "6723", "電機・半導体", "車載・産業用マイコン世界上位", "https://www.renesas.com/jp/ja"], ["パナソニックホールディングス", "6752", "電機・半導体", "家電・車載電池・電子部品幅広い", "https://holdings.panasonic/jp/"], ["日立製作所", "6501", "電機・半導体", "社会インフラ・IT・産業機器総合", "https://www.hitachi.co.jp/"], ["三菱電機", "6503", "電機・半導体", "FA・空調・パワー半導体に強み", "https://www.mitsubishielectric.co.jp/"], ["村田製作所", "6981", "電機・半導体", "積層セラミックコンデンサ世界トップ", "https://www.murata.com/ja-jp"], ["アドバンテスト", "6857", "電機・半導体", "半導体テスタ世界最大手・AI向け強み", "https://www.advantest.com/ja/"]];
/* Grokの答え（縦棒区切り・表・コードブロック）を読み取って図鑑に入れる。保有の欄が空なら、今の「保有中」はそのまま */
function coImport(txt, onlyNew, src, srcAt) {
  src = src || 'paste'; srcAt = srcAt || Date.now();
  const all = coAll(); let n = 0; const ls = String(txt || '').split(/\r?\n/);
  // Grokの掲示板投稿をまるごと貼ったときは、縦棒のある行（会社の行）だけを読む（20261222c）
  const pipeOnly = ls.some(l => /[|｜]/.test(l) && !/^[|｜\s:：\-ー—]+$/.test(l.trim()));
  ls.forEach(l => {
    l = l.trim(); if (!l || /^```/.test(l) || /^[|｜\s:：\-ー—]+$/.test(l) || (pipeOnly && !/[|｜]/.test(l))) return;
    const f = l.replace(/^[|｜]|[|｜]$/g, '').split(/[|｜]/).map(x => x.trim().replace(/^\*\*|\*\*$/g, ''));
    const nm = (f[0] || '').replace(/^[-・*\d.]+\s*/, '').slice(0, 40); if (!nm || /^(社名|会社名|企業名)$/.test(nm)) return;
    const old = all.find(c => norm(c.nm) === norm(nm)); if (old && onlyNew) return;
    const o = old || {}, nf = f.length >= 10, url = nf ? (/^https?:\/\//i.test(f[9]) ? f[9] : '') : f.find(x => /^https?:\/\//i.test(x)) || '', rest = f.slice(4).filter(x => x && x !== url), ind = (f[2] || '').slice(0, 20);
    const ext = nf ? { fact: f[4].slice(0, 200), interp: (f[5] || '').slice(0, 200), kind: (f[6] || '').slice(0, 30), idate: (f[7] || '').slice(0, 20), surl: safeUrl(f[8]) ? f[8].slice(0, 300) : '' } : { fact: '', interp: '', kind: '', idate: '', surl: '' };
    put('health', { ...o, id: o.id || 'co:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) + n, t: 'co', nm, code: (f[1] || o.code || '').slice(0, 12), ind: ind || o.ind || 'その他', hold: /^(○|〇|◯|保有|保有中|yes|1)$/i.test(f[3] || '') ? 1 : /^(×|なし|no|0)$/i.test(f[3] || '') ? 0 : (o.hold || 0), memo: (nf ? `事実：${ext.fact}${ext.interp ? '／解釈：' + ext.interp : ''}` : rest.join(' | ') || o.memo || '').slice(0, 600), url: safeUrl(url) ? url.slice(0, 300) : (o.url || ''), at: o.at || Date.now(), ...ext, src, srcAt }); n++; });
  return n;
}
const coGrokPrompt = q => `${(q || '').trim() ? `次の会社を、最新の情報をウェブで確認して1社1行で出してください：${q.trim()}。` : '日本の気になる業界の主要10社を、最新の情報をウェブで確認して1社1行で出してください。'}形式は「社名 | 証券コード | 業種 |  | 事実（何が起きたか・主な事業） | 市場の反応・解釈 | 情報区分（公式IR・適時開示／報道／X投稿・未確認 のどれか） | 情報の日付（YYYY-MM-DD） | 出典URL | 公式サイトURL」の10欄で、区切りは半角の縦棒、4つ目は空欄のまま。事実と解釈は混ぜずに分けて、それぞれ40字以内。業種は「${CO_IND.join('」「')}」のどれか。証券コードがない会社（非上場など）は空欄にしてメモにその旨を書く。前置きや説明は書かず、行だけをコードブロックで出してください。`;
function coGrokSheet(nm) {
  S.coSrc = 'grok';
  S.coGq = nm || S.coGq || '';
  openSheet(`<h2>Grokで調べて入れる<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <ol class="cogs muted"><li>調べたい会社を書いて「頼み方をコピー」を押す（空なら業界の主要10社）</li><li>Grokを開いて貼り、送る</li><li>Grokの答えをそのまま下に貼って「取りこむ」</li></ol>
  <label class="f"><span>調べたい会社（カンマ区切りで何社でも）</span><input id="cgQ" maxlength="300" value="${esc(S.coGq)}" placeholder="例 東芝, ソニーグループ"></label>
  <div class="row" style="gap:8px;margin:8px 0"><button class="btn pri" data-act="coGrokQ">頼み方をコピー</button><a class="btn" href="https://grok.com/" target="_blank" rel="noopener">${IC.globe}Grokを開く</a></div>
  <textarea id="cgP" rows="3" readonly style="width:100%;font-size:12px" aria-label="Grokへの頼み方">${esc(coGrokPrompt(S.coGq))}</textarea>
  <label class="f" style="margin-top:10px"><span>Grokの答えを貼る</span><textarea id="coBk" rows="7" style="width:100%" placeholder="ソニーグループ | 6758 | 電機・半導体 |  | イメージセンサー世界首位 | https://…"></textarea></label>
  <p class="muted" style="margin:4px 0 0;line-height:1.6">同じ名前の会社はメモ・サイトを新しくします。「保有中」の印はそのまま残します。</p>
  <div class="row" style="margin-top:10px"><button class="btn pri" data-act="coBulkSave">${IC.check}取りこむ</button></div>`);
}
function coPicks() { const have = new Set(coAll().map(c => norm(c.nm))), xs = CO_PICK.map((r, i) => [r, i]).filter(([r]) => !have.has(norm(r[0])));
  if (!xs.length) return '';
  return `<div class="card copick"><div class="pad"><div class="coh"><b>候補：半導体・電機の主要10社</b><span class="muted" style="font-size:12px">Grokで調べた内容（2026/12/18）</span></div>
  <div class="chips" style="margin:8px 0">${xs.map(([r, i]) => `<button class="chip" data-act="coPick1" data-i="${i}" title="${esc(r[3])}">${IC.plus}${esc(r[0])}</button>`).join('')}</div>
  <div class="row" style="gap:8px"><button class="btn pri sm" data-act="coPickAll">${xs.length}社まとめて入れる</button></div></div></div>`; }
function coBulkSheet() {
  S.coSrc = 'paste';
  openSheet(`<h2>まとめて貼る<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <p class="muted" style="margin:0 0 8px;line-height:1.6">1行に1社、「会社名 | コード | 業種 | 保有 | メモ」の順に縦棒で区切って貼ります。保有中なら4つ目に「○」か「保有」と書きます。会社名だけの行でも入ります。同じ名前の会社は上書きします。Grokの掲示板投稿をまるごと貼っても、縦棒のある会社の行だけを読みます。</p>
  <textarea id="coBk" rows="8" style="width:100%" placeholder="〇〇株式会社 | 1234 | 電機・半導体 | ○ | 決算は5月"></textarea>
  <div class="row" style="margin-top:10px"><button class="btn pri" data-act="coBulkSave">${IC.check}取りこむ</button></div>`);
}
/* --- トレーディングデスク（Grok Bot風の表示。価格はシミュレーションで、実際の株価ではありません） --- */
const dkHash = s => { let h = 2166136261; for (const ch of String(s)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const dkRng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
function dkSim(key) {
  const r = dkRng(dkHash(key)), days = [], end = today();
  for (let d = '2026-01-05'; d <= end; d = addD(d, 1)) { const w = pd(d).getDay(); if (w && w < 6) days.push(d); }
  let p = 800 + Math.round(r() * 4200); const mu = (r() - .45) * .0016, sg = .010 + r() * .018, v0 = 2e5 + r() * 2e6;
  const xs = days.map(d => { const z = (r() + r() + r() - 1.5) * 2; p = Math.max(50, p * (1 + mu + sg * z)); return { d, c: Math.round(p), v: Math.round(v0 * (.5 + r() + Math.abs(z) * .4)) }; });
  return dkInd(xs);
}
function dkInd(xs) {
  const sma = (i, n) => i + 1 < n ? null : xs.slice(i + 1 - n, i + 1).reduce((s, x) => s + x.c, 0) / n;
  xs.forEach((x, i) => { x.s5 = sma(i, 5); x.s25 = sma(i, 25);
    if (i >= 14) { let g = 0, l = 0; for (let k = i - 13; k <= i; k++) { const df = xs[k].c - xs[k - 1].c; if (df > 0) g += df; else l -= df; } x.rsi = l ? 100 - 100 / (1 + g / l) : 100; } });
  return xs;
}
/* レーダーの5軸＝総合スコアの材料そのもの（名前・重み・向き・元データ・計算） 20261222c */
const DK_W = [['トレンド', .3, '高いほど上向き', '5日線と25日線の比', '50＋(5日線÷25日線−1)×900'], ['勢い', .25, '高いほど上がってきた', '20営業日の騰落率（直近5日ではありません）', '50＋騰落率(%)×3'],
  ['過熱なし', .2, '高いほど行き過ぎが少ない', '14日RSI', '100−|RSI−55|×2（55に近いほど高い）'], ['出来高', .1, '高いほど売買が増えた', '直近5日と20日の平均出来高の比', '50＋(比−1)×120'],
  ['安定', .15, '高いほど値動きが穏やか', '20営業日の日々の値動きの大きさ', '100−日々の変動(%)×25']];
const srcB = (k, t) => `<span class="srcb srcb-${k}">${esc(t)}</span>`;
function dkEval(xs) {
  const n = xs.length, L = xs[n - 1], clamp = v => Math.max(0, Math.min(100, Math.round(v)));
  const ret = i => xs[n - 1].c / xs[Math.max(0, n - 1 - i)].c - 1;
  const rs = xs.slice(-21).map((x, i, a) => i ? Math.log(x.c / a[i - 1].c) : 0).slice(1), vol = Math.sqrt(rs.reduce((s, v) => s + v * v, 0) / rs.length);
  const va = (a, b) => xs.slice(a, b).reduce((s, x) => s + x.v, 0) / (b - a);
  const vr = va(n - 5, n) / (va(n - 20, n) || 1), f0 = v => Math.round(v).toLocaleString();
  const vals = [clamp(50 + (L.s5 / L.s25 - 1) * 900), clamp(50 + ret(20) * 300), clamp(100 - Math.abs(L.rsi - 55) * 2), clamp(50 + (vr - 1) * 120), clamp(100 - vol * 2500)];
  const raw = [`5日線 ${f0(L.s5)} ・ 25日線 ${f0(L.s25)}`, `20営業日で ${(ret(20) * 100).toFixed(1)}%`, `RSI ${Math.round(L.rsi)}`, `直近5日÷20日 ${vr.toFixed(2)}倍`, `日々の変動 ${(vol * 100).toFixed(2)}%`];
  const sub = [`50＋(${f0(L.s5)}÷${f0(L.s25)}−1)×900`, `50＋(${(ret(20) * 100).toFixed(1)})×3`, `100−|${Math.round(L.rsi)}−55|×2`, `50＋(${vr.toFixed(2)}−1)×120`, `100−${(vol * 100).toFixed(2)}×25`];
  const ax = DK_W.map((w, i) => [w[0], vals[i], raw[i], sub[i]]);
  const tot = DK_W.reduce((t, w, i) => t + w[1] * vals[i], 0), sc = clamp(tot);
  const sig = sc >= 65 ? ['高め', 'var(--g2)'] : sc <= 35 ? ['低め', 'var(--red)'] : ['中間', 'var(--sub)'];
  const log = [];
  for (let i = 26; i < n; i++) { const a = xs[i - 1], b = xs[i];
    if (a.s5 <= a.s25 && b.s5 > b.s25) log.push([b.d, '5日線が25日線を上に抜けた（ゴールデンクロス）', 1]);
    if (a.s5 >= a.s25 && b.s5 < b.s25) log.push([b.d, '5日線が25日線を下に抜けた（デッドクロス）', -1]);
    if (a.rsi < 70 && b.rsi >= 70) log.push([b.d, `RSIが70を超えた（${Math.round(b.rsi)}・買われすぎ気味）`, 0]);
    if (a.rsi > 30 && b.rsi <= 30) log.push([b.d, `RSIが30を下回った（${Math.round(b.rsi)}・売られすぎ気味）`, 0]); }
  return { ax, sc, tot, sig, log: log.reverse().slice(0, 8), last: L, prev: xs[n - 2], ret20: ret(20) };
}
function dkRing(sc, sig) {
  const R = 52, C = 2 * Math.PI * R;
  return `<svg class="dkring kvring" viewBox="0 0 132 132" role="img" aria-label="学習用スコア${sc}・${sig[0]}"><circle cx="66" cy="66" r="${R}" fill="none" stroke="var(--line)" stroke-width="12"/>
  <circle cx="66" cy="66" r="${R}" fill="none" stroke="${sig[1]}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${(C * sc / 100).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 66 66)"/>
  <text x="66" y="66" text-anchor="middle" font-size="32" font-weight="700" fill="var(--tx)">${sc}</text><text x="66" y="88" text-anchor="middle" font-size="12" fill="${sig[1]}">学習用・${sig[0]}</text></svg>`;
}
function dkRadar(ax) {
  const cx = 90, cy = 84, R = 62, pt = (i, f) => { const a = -Math.PI / 2 + i * 2 * Math.PI / ax.length; return [cx + Math.cos(a) * R * f, cy + Math.sin(a) * R * f]; };
  const poly = f => ax.map((_, i) => pt(i, f).map(v => v.toFixed(1)).join(',')).join(' ');
  return `<svg class="dkradar" viewBox="0 0 180 172" role="img" aria-label="レーダー ${ax.map(a => a[0] + a[1]).join('・')}">${[.25, .5, .75, 1].map(f => `<polygon points="${poly(f)}" fill="none" stroke="var(--line)"/>`).join('')}
  ${ax.map((_, i) => { const [x, y] = pt(i, 1); return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--line)"/>`; }).join('')}
  <polygon points="${ax.map((a, i) => pt(i, a[1] / 100).map(v => v.toFixed(1)).join(',')).join(' ')}" fill="var(--blue)" fill-opacity=".22" stroke="var(--blue)" stroke-width="2"/>
  ${ax.map((a, i) => { const [x, y] = pt(i, 1.2); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" font-size="10.5" fill="var(--sub)">${a[0]} ${a[1]}</text>`; }).join('')}</svg>`;
}
function dkChart(xs, sim) {
  const ys = xs.slice(-60), W = 340, H = 150, VH = 34, lo = Math.min(...ys.map(x => Math.min(x.c, x.s25 || x.c))), hi = Math.max(...ys.map(x => Math.max(x.c, x.s25 || x.c))), vm = Math.max(...ys.map(x => x.v));
  const X = i => (6 + i * (W - 12) / (ys.length - 1)).toFixed(1), Y = v => (8 + (hi - v) / (hi - lo || 1) * (H - 16)).toFixed(1);
  const line = (k, c, w) => `<polyline fill="none" stroke="${c}" stroke-width="${w}" points="${ys.map((x, i) => x[k] == null ? '' : `${X(i)},${Y(x[k])}`).filter(Boolean).join(' ')}"/>`;
  return `<svg class="dkchart" viewBox="0 0 ${W} ${H + VH + 14}" role="img" aria-label="直近60日の価格">
  ${ys.map((x, i) => `<rect x="${(+X(i) - 1.6).toFixed(1)}" y="${(H + 10 + VH - x.v / vm * VH).toFixed(1)}" width="3.2" height="${(x.v / vm * VH).toFixed(1)}" fill="var(--sub)" opacity=".35"/>`).join('')}
  ${line('s25', 'var(--warn)', 1.4)}${line('s5', 'var(--blue)', 1.4)}${sim ? line('c', 'var(--sub)', 2).replace('<polyline', '<polyline stroke-dasharray="5 3"') + `<text x="8" y="16" font-size="11" font-weight="700" fill="var(--sub)">架空値（シミュレーション）</text>` : line('c', 'var(--tx)', 2)}
  <text x="6" y="${H + VH + 22}" font-size="9.5" fill="var(--sub)">${mdS(ys[0].d)}</text><text x="${W - 6}" y="${H + VH + 22}" text-anchor="end" font-size="9.5" fill="var(--sub)">${mdS(ys[ys.length - 1].d)}</text>
  <text x="${W - 6}" y="12" text-anchor="end" font-size="9.5" fill="var(--sub)">${Math.round(hi).toLocaleString()}</text><text x="${W - 6}" y="${H - 4}" text-anchor="end" font-size="9.5" fill="var(--sub)">${Math.round(lo).toLocaleString()}</text></svg>
  <div class="dkleg muted"><span><i style="background:var(--tx)"></i>終値</span><span><i style="background:var(--blue)"></i>5日線</span><span><i style="background:var(--warn)"></i>25日線</span><span><i style="background:var(--sub);opacity:.4"></i>出来高</span></div>`;
}
// AIの見立ては掲示板から：読みこんである議題の書き込みのうち、会社名かコードが入っているものを新しい順に出す
function dkBbs(c) {
  if (!c || c.id === 'demo') return '';
  const keys = [c.nm, c.code].filter(k => k && String(k).length >= 2), ps = [];
  Object.values(BBS.by || {}).forEach(t => (t.posts || []).forEach(p => { if (keys.some(k => String(p.t || '').includes(k))) ps.push(p); }));
  ps.sort((a, b) => String(b.at).localeCompare(String(a.at)));
  const body = !pass ? '<p class="muted">ログインすると、AI掲示板の書き込みからこの会社についての見立てを出します。</p>'
    : ps.length ? ps.slice(0, 3).map(p => { const t = new Date(p.at).getTime() || 0, ag = Date.now() - t, old = !t || ag > 24 * 36e5; return `<div class="dkai${old ? ' old' : ''}"><div class="muted">${esc(bbsName(p.n))} · ${esc(coDate(p.at) + ' ' + bbsHm(p.at))} ${t ? (old ? '<span class="dkage old">履歴（24時間以上前）</span>' : `<span class="dkage">${ag < 36e5 ? Math.max(1, Math.floor(ag / 60e3)) + '分前' : Math.floor(ag / 36e5) + '時間前'}</span>`) : ''}</div><div>${esc(String(p.t).slice(0, 220))}${String(p.t).length > 220 ? '…' : ''}</div></div>`; }).join('')
    : `<p class="muted">AI掲示板に「${esc(c.nm)}」について書きこまれると、ここに出ます。</p>`;
  return `<div class="card"><div class="pad"><div class="dkh">${IC.chat2 || ''}<b>AIの見立て（AI掲示板から）</b><span class="muted">事実確認はまだ</span></div>${pass && ps.length ? '<p class="muted dks">書いたAIの名前と日時です。中身はホームでは確かめていません。</p>' : ''}${body}<div class="row" style="margin-top:8px"><a class="btn sm" href="#bbs">AI掲示板を開く</a></div></div></div>`;
}
const GROK_KURO = 'https://grok.com/bot/eac66e18-5b7c-420a-ada7-0c2ad8a8de9a';   // Grokのクロのチャット（2つのページはこの中にある）
/* --- 本物の値動き：memecoinはCoinGeckoの無料の公開データ、日本株はApps Script経由でYahoo!ファイナンスの日足。表示だけで、注文はしない 20261222c --- */
const CG_ID = { DOGE: 'dogecoin', PEPE: 'pepe', WIF: 'dogwifcoin', BONK: 'bonk', FARTCOIN: 'fartcoin', USELESS: 'useless-3', TRUMP: 'official-trump', SHIB: 'shiba-inu', NOT: 'notcoin', PENGU: 'pudgy-penguins', FLOKI: 'floki', SIREN: 'siren-2', SPX: 'spx6900', BTC: 'bitcoin', ETH: 'ethereum', SOL: 'solana', LINK: 'chainlink' };
const CG_BASE = ['DOGE', 'PEPE', 'WIF', 'BONK', 'FARTCOIN'];
const LV = { px: {}, ch: {}, at: 0, chAt: 0, err: '', sel: localStorage.getItem('hm_lvsel') || 'WIF', days: 1, ids: (() => { try { return JSON.parse(localStorage.getItem('hm_cgid2') || '{}'); } catch (e) { return {}; } })(), timer: 0, busy: false, fl: {}, log: [], drawn: 0, alt: {}, st: {}, t0: 0, sort: localStorage.getItem('hm_lvsort') || '' };
// 前回取れた値（この端末だけ）：開いた直後は「前回値」として出し、取れしだい置きかえる 20261222c
try { const c = JSON.parse(localStorage.getItem('hm_lvpx') || 'null'); if (c && c.px && Date.now() - c.at < 7 * 864e5) Object.keys(c.px).forEach(id => { if (!/^alt:/.test(id)) LV.px[id] = { ...c.px[id], cached: 1 }; }); } catch (e) { }
const lvSyms = () => { const g = grk3(), k = /^k(ovn|desk)$/.test(route()); return [...new Set([...CG_BASE, ...(g ? g.rows.map(r => r.tk) : []), ...(k ? [...KPOS.pos.map(r => r[0]), ...KPOS.watch, ...OVN.rows.map(r => r[0])] : [])])].slice(0, k ? 20 : 12); };
const lvId = s => CG_ID[s] || LV.ids[s] || (LV.alt[s] ? 'alt:' + s : '');   // alt: CoinGeckoにないがBinance・Coinbaseで取れた銘柄 20261222c
const lvCgId = id => id && !/^alt:/.test(id);
// 朝レポートに「銘柄（チェーン・アドレス）」があれば、そのアドレスで引く（同じ記号の別トークンを取り違えない） 20261222c
const LV_CH = { ethereum: 'ethereum', eth: 'ethereum', solana: 'solana', sol: 'solana', bsc: 'binance-smart-chain', bnb: 'binance-smart-chain', base: 'base' };
function lvAddr(s) { try { const g = grk3(); if (!g) return null; const m = String(g.r.txt || '').match(new RegExp(s + '[（(]\\s*(Ethereum|Solana|BSC|BNB|Base|ETH|SOL)[^）)]*?(0x[0-9a-fA-F]{40}|[1-9A-HJ-NP-Za-km-z]{32,48})', 'i'));
  return m ? { ch: LV_CH[m[1].toLowerCase()], a: m[2] } : null; } catch (e) { return null; } }
async function lvResolve(syms) {   // 知らない銘柄：朝レポートのアドレスがあればそれで、なければCoinGeckoの検索で記号がぴったり合う一番大きいもの
  for (const s of syms.filter(x => !CG_ID[x] && lvAddr(x) && LV.ids[x] !== '' && !(LV.idv || {})[x]).slice(0, 3)) {
    const ad = lvAddr(s); try { const r = await lvF(`https://api.coingecko.com/api/v3/coins/${ad.ch}/contract/${ad.a}`); LV.idv = LV.idv || {}; LV.idv[s] = 1;
      if (r.ok) { const j = await r.json(); LV.ids[s] = j && j.id ? j.id : ''; } else if (r.status === 404) LV.ids[s] = ''; else delete LV.idv[s]; } catch (e) { }
  }
  for (const s of syms.filter(x => !lvId(x) && LV.ids[x] !== '' && !lvAddr(x)).slice(0, 3)) {
    try { const r = await lvF('https://api.coingecko.com/api/v3/search?query=' + encodeURIComponent(s)); if (!r.ok) continue; const j = await r.json();
      const c = (j.coins || []).filter(x => String(x.symbol).toUpperCase() === s).sort((a, b) => (a.market_cap_rank || 1e9) - (b.market_cap_rank || 1e9))[0];
      LV.ids[s] = c ? c.id : ''; } catch (e) { }
  }
  localStorage.setItem('hm_cgid2', JSON.stringify(LV.ids));
}
/* 価格の取り方 20261222c：CoinGeckoが回数の上限や通信の失敗（スマホでは「Load failed」）で取れないときは、
 *  BinanceとCoinbaseの公開データ（キーなし）で代わりに取る。チャートは最初からBinance/Coinbaseで取り、5分は使い回す。
 *  CoinGeckoで失敗したら2分→4分→8分と間をあけてから、もう一度CoinGeckoを試す。 */
const lvF = u => { const c = typeof AbortController !== 'undefined' ? new AbortController() : null; let t; return Promise.race([fetch(u, c ? { signal: c.signal } : undefined), new Promise((_, rj) => { t = setTimeout(() => { if (c) c.abort(); rj(new Error('timeout')); }, 9000); })]).finally(() => clearTimeout(t)); };
const LV_BN = ['DOGE', 'PEPE', 'WIF', 'BONK', 'TRUMP', 'SHIB', 'PENGU', 'FLOKI', 'NOT', 'BTC', 'ETH', 'SOL', 'LINK'];
const LV_CB = ['FARTCOIN', 'USELESS', 'DOGE', 'PEPE', 'WIF', 'BONK', 'SHIB', 'BTC', 'ETH', 'SOL', 'LINK', 'TRUMP', 'PENGU', 'FLOKI'];
const lvNet = e => { const m = String(e && e.message || e); return /load failed|failed to fetch|networkerror|network request failed/i.test(m) ? '通信できませんでした（回数の上限のことが多いです）' : /abort|timeout|時間切れ/i.test(m) ? '時間切れ' : /回数の上限|^HTTP \d+$/.test(m) ? m : e instanceof SyntaxError ? '返ってきたデータが読めませんでした' : e instanceof TypeError || /undefined|null|is not/i.test(m) ? 'データの形が想定と違いました' : m.slice(0, 30); };
async function lvAlt(sy) {   // 1銘柄の価格をBinance、だめならCoinbaseから
  if (LV_BN.includes(sy)) { try { const r = await lvF('https://data-api.binance.vision/api/v3/ticker/24hr?symbol=' + sy + 'USDT'); if (r.ok) { const j = await r.json(); const p = +j.lastPrice;
    if (p > 0) return { usd: p, usd_24h_change: +j.priceChangePercent, usd_24h_vol: +j.quoteVolume, last_updated_at: Math.round((+j.closeTime || Date.now()) / 1000), src: 'Binance' }; } } catch (e) { } }
  if (LV_CB.includes(sy)) { try { const r = await lvF('https://api.exchange.coinbase.com/products/' + sy + '-USD/stats'); if (r.ok) { const j = await r.json(); const p = +j.last, o = +j.open;
    if (p > 0) return { usd: p, usd_24h_change: o > 0 ? (p / o - 1) * 100 : null, usd_24h_vol: (+j.volume || 0) * p, last_updated_at: Math.round(Date.now() / 1000), src: 'Coinbase' }; } } catch (e) { } }
  const ad = lvAddr(sy);   // 取引所に無い銘柄：朝レポートのアドレスでDEXの公開データ（DexScreener、キーなし）。記号だけでは探さない（同じ記号の別トークンを取らない） 20261222c
  if (ad) { try { const r = await lvF('https://api.dexscreener.com/latest/dex/tokens/' + ad.a); if (r.ok) { const j = await r.json();
    const ps = (j.pairs || []).filter(x => x && x.baseToken && String(x.baseToken.address).toLowerCase() === ad.a.toLowerCase() && +x.priceUsd > 0).sort((a, b) => ((b.liquidity || {}).usd || 0) - ((a.liquidity || {}).usd || 0)), x = ps[0];
    if (x) return { usd: +x.priceUsd, usd_24h_change: x.priceChange && x.priceChange.h24 != null ? +x.priceChange.h24 : null, usd_24h_vol: (x.volume || {}).h24 || 0, last_updated_at: Math.round(Date.now() / 1000), src: 'DexScreener', liq: (x.liquidity || {}).usd || 0 }; } } catch (e) { } }
  return null;
}
async function lvAltChart(sy, days) {   // チャート：Binanceの足、だめならCoinbaseの足（1時間・24時間・7日・30日） 20261222c
  const since = Date.now() - days * 864e5, I = days < 1 ? ['1m', 60, 60] : days > 7 ? ['4h', 180, 21600] : days > 1 ? ['1h', 168, 3600] : ['15m', 96, 900];
  if (LV_BN.includes(sy)) { try { const r = await lvF(`https://data-api.binance.vision/api/v3/klines?symbol=${sy}USDT&interval=${I[0]}&limit=${I[1]}`);
    if (r.ok) { const j = await r.json(); if (j.length > 1) return { p: j.map(k => [+k[0], +k[4]]), v: j.map(k => +k[7]), src: 'Binance' }; } } catch (e) { } }
  if (LV_CB.includes(sy)) { try { const r = await lvF(`https://api.exchange.coinbase.com/products/${sy}-USD/candles?granularity=${I[2]}`);
    if (r.ok) { const j = await r.json(); const k = j.filter(x => x[0] * 1000 >= since).sort((a, b) => a[0] - b[0]); if (k.length > 1) return { p: k.map(x => [x[0] * 1000, +x[4]]), v: k.map(x => +x[5] * +x[4]), src: 'Coinbase' }; } } catch (e) { } }
  return null;
}
async function lvLoad() {
  if (LV.busy) return; LV.busy = true; LV.t0 = LV.t0 || Date.now(); lvPaint();
  const chP = lvLoadChart();   // チャートは価格と並行して取る（価格の待ちで止まらない） 20261222c
  const syms = lvSyms(), prev = LV.px, nx = { ...LV.px }, got = new Set(); let ok = 0, cgFail = '';
  try {
    if (Date.now() >= (LV.cgUntil || 0)) {
      try { await lvResolve(syms); const ids = [...new Set(syms.map(lvId).filter(lvCgId))];
        if (ids.length) { const r = await lvF(`https://api.coingecko.com/api/v3/simple/price?ids=${ids.join(',')}&vs_currencies=usd,jpy&include_24hr_change=true&include_24hr_vol=true&include_last_updated_at=true`);
          if (!r.ok) throw new Error(r.status === 429 ? '回数の上限' : 'HTTP ' + r.status);
          const j = await r.json(); Object.keys(j).forEach(id => { if (!(j[id].usd > 0)) return; got.add(id); syms.filter(sy => lvId(sy) === id).forEach(sy => dqSet(sy, 'cg', { p: j[id].usd })); if (j[id].usd && j[id].jpy) LV.jpy = j[id].jpy / j[id].usd; nx[id] = lsFresh(id) && nx[id] && nx[id].usd > 0 && !nx[id].cached ? { ...nx[id], jpy: LV.jpy ? nx[id].usd * LV.jpy : j[id].jpy } : { ...j[id], src: 'CoinGecko', _t: Date.now() }; }); ok = 1; LV.cgBack = 0; }
      } catch (e) { cgFail = lvNet(e); syms.forEach(sy => dqSet(sy, 'cg', { err: cgFail })); LV.cgBack = Math.min(8, (LV.cgBack || 1) * 2); LV.cgUntil = Date.now() + LV.cgBack * 60e3; }
    } else cgFail = 'CoinGeckoは少し休ませています';
    // 取れなかった銘柄だけ、1銘柄ずつBinance→Coinbaseで取る（1つ失敗しても全体は止めない）
    const miss = syms.filter(sy => { const id = lvId(sy); return !(id && (got.has(id) || lsFresh(id))); });
    const alt = await Promise.all(miss.map(async sy => [sy, await lvAlt(sy)]));
    alt.forEach(([sy, q]) => { if (!q) return; if (!lvId(sy)) LV.alt[sy] = 1; const id = lvId(sy); got.add(id); dqSet(sy, q.src === 'Binance' ? 'bn' : q.src === 'DexScreener' ? 'dx' : 'cb', { p: q.usd }); if (!lsFresh(id)) nx[id] = { ...q, jpy: LV.jpy ? q.usd * LV.jpy : null, _t: Date.now() }; ok = ok || 2; });
    syms.forEach(sy => { const id = lvId(sy); LV.st[sy] = id && (got.has(id) || lsFresh(id)) ? { k: 'ok', t: Date.now() } : { k: 'fail', t: Date.now(), why: !id && LV.ids[sy] === '' ? '扱っている取引所が見つかりません' : cgFail || '取引所から返事がありません' }; });
    if (!ok && syms.some(sy => lvId(sy) && lsFresh(lvId(sy)))) ok = 2;
    if (ok) { Object.keys(LV.px).forEach(id => { if (lsFresh(id)) nx[id] = { ...LV.px[id], jpy: LV.jpy ? LV.px[id].usd * LV.jpy : LV.px[id].jpy }; }); LV.px = nx; LV.at = Date.now(); LV.fl = {}; LV.src = lsLive() ? 'Binance・Coinbaseのライブ配信（1秒ごと）' : ok === 1 ? 'CoinGecko' : 'Binance・Coinbase（CoinGeckoが取れないため）'; LV.cgWhy = cgFail;
      syms.forEach(sy => { const id = lvId(sy), a = prev[id], b = nx[id]; if (lsFresh(id) || !a || !b || a.cached || !a.usd || !b.usd || a.usd === b.usd) return;
        const d = b.usd / a.usd - 1; LV.fl[id] = d > 0 ? 'flu' : 'fld'; LV.log.unshift({ t: LV.at, s: sy, p: b.usd, d }); });
      LV.log = LV.log.slice(0, 24); LV.err = ''; lvSave(); }
    else LV.err = cgFail || '価格が取れませんでした';
  } catch (e) { LV.err = lvNet(e); }
  LV.busy = false; await chP; if (!LV.ch.p || LV.ch.id !== lvId(LV.sel)) await lvLoadChart(); lvPaint();
}
function lvSave() { try { const px = {}; Object.keys(LV.px).forEach(id => { const q = LV.px[id]; if (q && q.usd > 0 && !q.cached && lvCgId(id)) px[id] = { usd: q.usd, usd_24h_change: q.usd_24h_change, jpy: q.jpy, src: q.src, _t: q._t || Date.now() }; }); localStorage.setItem('hm_lvpx', JSON.stringify({ at: Date.now(), px })); } catch (e) { } }
// 銘柄ごとの状態：正常・遅延（3分以上前の値）・前回値・取得失敗・読みこみ中 20261222c
function lvState(sy) { const id = lvId(sy), q = id && LV.px[id], st = LV.st[sy];
  if (q && q.usd > 0) return q.cached ? { k: 'c', t: '前回値' } : lsFresh(id) || Date.now() - (q._t || 0) < 180e3 ? { k: 'ok', t: '正常' } : { k: 'y', t: '更新遅延' };
  if (st && st.k === 'fail') return { k: 'r', t: '取得失敗', why: st.why };
  if (!id && LV.ids[sy] === '' && !CG_ID[sy] && st) return { k: 'r', t: '取得不可', why: '扱っている取引所が見つかりません' };
  return Date.now() - (LV.t0 || Date.now()) > 15e3 && !LV.busy ? { k: 'r', t: '取得失敗' } : { k: 'w', t: '読みこみ中' }; }
async function lvLoadChart() {
  if (LV.chBusy) return; LV.chBusy = 1;
  try {   // チャート：5分は使い回す。読みこみ中・表示・データ不足・取得エラーの4つ 20261222c
    const id = lvId(LV.sel) || (LV_BN.includes(LV.sel) || LV_CB.includes(LV.sel) ? 'alt:' + LV.sel : ''), c = LV.ch;
    if (!id) { LV.chErr = LV.st[LV.sel] && LV.st[LV.sel].k === 'fail' ? 'この銘柄を扱っている取引所が見つかりません' : ''; }
    else if (!(c.id === id && c.days === LV.days && c.p && Date.now() - LV.chAt < 5 * 60e3)) {
      LV.chSt = Date.now(); LV.chErr = ''; lvPaint();
      let k = await lvAltChart(LV.sel, LV.days);
      if (!k && lvCgId(id) && Date.now() >= (LV.cgUntil || 0)) { try { const r = await lvF(`https://api.coingecko.com/api/v3/coins/${id}/market_chart?vs_currency=usd&days=${Math.max(1, Math.round(LV.days))}`);
        if (r.ok) { const j = await r.json(); k = { p: (j.prices || []).map(x => [x[0], x[1]]), v: (j.total_volumes || []).map(x => x[1]), src: 'CoinGecko' }; } } catch (e) { } }
      if (k) { LV.ch = { id, days: LV.days, ...k }; LV.chAt = Date.now(); LV.chErr = ''; } else LV.chErr = '取引所から足のデータが返ってきませんでした';
    }
  } catch (e) { LV.chErr = lvNet(e); }
  LV.chBusy = 0; LV.chSt = 0; lvPaint();
}
const lvFmt = v => v == null ? '—' : v >= 1 ? v.toLocaleString('en-US', { maximumFractionDigits: 4 }) : v >= 0.01 ? v.toFixed(5) : Number(v.toPrecision(4)).toString().replace(/^(\d)e-(\d+)$/, (m, a, b) => '0.' + '0'.repeat(b - 1) + a);
const lvPct = v => v == null ? '' : `<span class="num" style="color:${v >= 0 ? 'var(--g2)' : 'var(--red)'}">${v >= 0 ? '+' : ''}${v.toFixed(2)}%</span>`;
const kvFl = s => { const c = LV.fl[lvId(s)]; return c && Date.now() - LV.at < 8000 ? ' ' + c : ''; };
const lvDayChips = () => [[1 / 24, '1時間'], [1, '24時間'], [7, '7日'], [30, '30日']].map(([v, l]) => `<button class="chip${Math.abs(LV.days - v) < 1e-3 ? ' on' : ''}" data-act="lvDays" data-v="${v}">${l}</button>`).join('');
const lvDl = d => d < 1 ? '1時間' : d > 7 ? '30日' : d > 1 ? '7日' : '24時間';
const lvHm = t => t ? new Date(t).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '';
function lvChart() {
  const c = LV.ch, rt = ' <button class="chip" data-act="lvRetry">もう一度取る</button>';
  if (!c.p || c.id !== (lvId(LV.sel) || 'alt:' + LV.sel)) return `<p class="muted dks lvchst">${LV.chErr ? 'チャートを取れませんでした：' + esc(LV.chErr) + rt : LV.chSt && Date.now() - LV.chSt > 15e3 ? 'チャートの読みこみに時間がかかっています（15秒以上）。' + rt : LV.chBusy || LV.busy ? 'チャートを読みこみ中…' : 'この銘柄のチャートはまだありません。' + rt}</p>`;
  if (c.p.length < 2) return `<p class="muted dks lvchst">データが足りないため、チャートを描けません（${c.p.length}点）。${rt}</p>`;
  const ps = c.p, W = 340, H = 140, lo = Math.min(...ps.map(x => x[1])), hi = Math.max(...ps.map(x => x[1])), t0 = ps[0][0], t1 = ps[ps.length - 1][0];
  const X = t => (6 + (t - t0) / (t1 - t0 || 1) * (W - 12)).toFixed(1), Y = v => (8 + (hi - v) / (hi - lo || 1) * (H - 16)).toFixed(1);
  const up = ps[ps.length - 1][1] >= ps[0][1], col = up ? 'var(--g2)' : 'var(--red)', lab = t => new Date(t).toLocaleString('ja-JP', c.days > 1 ? { month: 'numeric', day: 'numeric' } : c.days < 1 ? { hour: '2-digit', minute: '2-digit' } : { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  return `<svg class="dkchart" viewBox="0 0 ${W} ${H + 16}" role="img" aria-label="${esc(LV.sel)}の${lvDl(c.days)}の価格（米ドル）"><text x="6" y="12" font-size="10" font-weight="700" fill="var(--tx)">${esc(LV.sel)}・${lvDl(c.days)}</text><text x="6" y="24" font-size="9" fill="var(--sub)">${esc(c.src || '')} ${lvHm(LV.chAt).slice(0, 5)}取得</text>
    <polyline class="${LV.drawn !== LV.chAt ? 'kvdraw' : ''}" pathLength="1" fill="none" stroke="${col}" stroke-width="2" points="${ps.map(x => X(x[0]) + ',' + Y(x[1])).join(' ')}"/>
    <text x="${W - 6}" y="12" text-anchor="end" font-size="9.5" fill="var(--sub)">高値 $${lvFmt(hi)}</text><text x="${W - 6}" y="${H - 4}" text-anchor="end" font-size="9.5" fill="var(--sub)">安値 $${lvFmt(lo)}</text>
    <text x="6" y="${H + 13}" font-size="9.5" fill="var(--sub)">${lab(t0)}</text><text x="${W - 6}" y="${H + 13}" text-anchor="end" font-size="9.5" fill="var(--sub)">${lab(t1)}</text></svg>`;
}
/* データの質 20261222c：CoinGecko・Binance・Coinbaseの最後の値と時刻を銘柄ごとに覚え、古い・取れない・ほかと2%以上ずれた値に印をつける */
const DQ = {};
function dqSet(sy, k, v) { if (sy) (DQ[sy] || (DQ[sy] = {}))[k] = { ...v, t: Date.now() }; }
const dqAge = ms => ms < 60e3 ? Math.max(0, Math.round(ms / 1e3)) + '秒前' : Math.round(ms / 60e3) + '分前';
function dqInfo(sy) {
  const d = DQ[sy] || {}, now = Date.now(), N = [['cg', 'CoinGecko'], ['bn', 'Binance'], ['cb', 'Coinbase'], ['dx', 'DexScreener']];
  const ok = N.filter(([k]) => d[k] && d[k].p > 0), ps = ok.map(([k]) => d[k].p).sort((a, b) => a - b), m = ps.length ? (ps[(ps.length - 1) >> 1] + ps[ps.length >> 1]) / 2 : 0;
  const it = N.filter(([k]) => d[k]).map(([k, n]) => { const x = d[k], age = now - x.t;
    if (x.err) return { cls: 'r', t: `${n} 取れない（${x.err}）` };
    const gap = m ? x.p / m - 1 : 0, old = age > 180e3, far = ok.length >= 2 && Math.abs(gap) > .02;
    return { cls: old || far ? 'y' : 'g', t: `${n} $${lvFmt(x.p)} · ${dqAge(age)}${old ? '・古い' : ''}${far ? `・参考値（ほかと${(gap * 100).toFixed(1)}%差）` : ''}`, fresh: !old }; });
  return { it, fresh: it.some(x => x.fresh), spread: ps.length >= 2 ? ps[ps.length - 1] / ps[0] - 1 : null, pair: ok.map(([, n]) => n) };
}
function dqLine(sy) {
  const q = dqInfo(sy); if (!q.it.length) return '';
  return `<div class="dq"><span class="muted">データの質</span>${q.it.map(x => `<span class="dqs dq-${x.cls}">${esc(x.t)}</span>`).join('')}${q.spread != null ? `<span class="muted dqp">取引所の差：${esc(q.pair.join('と'))}で ${(q.spread * 100).toFixed(2)}%（${lvHm(Date.now())}時点）</span>` : ''}${q.fresh ? '' : '<b class="dqh">判定保留：3分以内の価格がありません</b>'}</div>`;
}
function lvInner() {
  const g = grk3(), vd = s => { const r = g && g.rows.find(x => x.tk === s); return r ? `<span class="ovd ${r.c}">${esc(G3L(r.v))}</span>` : `<span class="ovd n" title="今朝の判定に入っていない銘柄（比べる基準として表示）">対象外</span>`; };
  const sy0 = lvSyms(), cg = s => { const q = LV.px[lvId(s)]; return q && !q.cached && q.usd_24h_change != null ? q.usd_24h_change : null; };
  const syL = LV.sort === 'chg' ? [...sy0.filter(s => cg(s) != null).sort((a, b) => cg(b) - cg(a)), ...sy0.filter(s => cg(s) == null)] : sy0;   // 騰落率順：取れない銘柄は順位に入れず下へ 20261222c
  const rows = syL.map((s, i) => { const q = LV.px[lvId(s)] || null;
    return `<button class="lvr${s === LV.sel ? ' on' : ''}${kvFl(s)}" data-act="lvPick" data-v="${esc(s)}"><b>${LV.sort === 'chg' && cg(s) != null ? `<small class="muted">${i + 1}</small> ` : ''}${esc(s)}</b><span class="num">${q ? '$' + lvFmt(q.usd) : `<i class="lvst ${lvState(s).k}">${lvState(s).t}</i>`}${q && lvState(s).k !== 'ok' ? `<i class="lvst ${lvState(s).k}">${lvState(s).t}</i>` : ''}</span>${q ? lvPct(q.usd_24h_change) : '<span></span>'}${vd(s) || '<span></span>'}</button>`; }).join('');
  const q = LV.px[lvId(LV.sel)], ss = lvSyms().map(lvState), nOk = ss.filter(x => x.k === 'ok').length, nY = ss.filter(x => x.k === 'y' || x.k === 'c').length, nR = ss.filter(x => x.k === 'r').length, nW = ss.filter(x => x.k === 'w').length, sw = lvState(LV.sel);
  const first = !nOk && (LV.busy || nW) && nY, cAt = Math.max(0, ...Object.values(LV.px).filter(x => x && x.cached).map(x => x._t || 0));   // 開いた直後：前回値を出しながら最新を取りにいっている 20261222c
  return `<div class="dkh">${IC.pulse}<b>本物の値動き（memecoin）</b><span class="muted">${LV.at ? '取得 ' + lvHm(LV.at) : ''}</span></div>
    <details class="dkx"><summary>データ元と表示の説明</summary><p class="muted dks">CoinGecko（取れない銘柄は1つずつBinance・Coinbase）の無料の公開データです。上の「正常」は3分以内の値、「更新遅延」はそれより古い値、「前回値」はこの端末に残っていた前回の値です。この画面を開いている間、Binance・Coinbaseのライブ配信で1秒ごとに書き換え、配信にない銘柄は1分ごとに読み直します。暗号資産は24時間動き値動きも大きいので、下の日本株のスコアとは比べられません。${LV.src && LV.src !== 'CoinGecko' ? '<br>いまのデータ元：' + esc(LV.src) : ''}見るだけで、注文・送金はしません。右の判定は${esc(g3Who(grk3()))}の${esc(g3Hm(grk3()))}時点の見立てで、いまの値とは時点が違います。判定のない銘柄は「対象外」です。</p></details>
    ${LV.err ? `<p class="dks" style="color:var(--red)">読み直せませんでした：${esc(LV.err)}${LV.at ? '（' + lvHm(LV.at) + 'の値を出しています）' : ''}</p>` : ''}
    ${first ? `<div class="lvsum"><span class="lvst c">最新価格を取得中</span><span class="muted">前回値${cAt ? `（${lvHm(cAt).slice(0, 5)}）` : ''}を表示しています</span></div>` : `<div class="lvsum"><span class="lvst ok">正常 ${nOk}</span>${nY ? `<span class="lvst y">遅延・前回値 ${nY}</span>` : ''}${nR ? `<span class="lvst r">取得失敗 ${nR}</span>` : ''}<span class="muted">/ ${ss.length}銘柄</span>${nR || nY || LV.err ? '<button class="chip" data-act="lvRetry">再試行</button>' : ''}${nW ? `<span class="lvst w">読みこみ中 ${nW}</span>` : ''}<button class="chip${LV.sort === 'chg' ? ' on' : ''}" data-act="lvSort">24時間の騰落率順</button></div>`}
    <div class="lvtab">${rows}</div>
    <div class="dkh" style="margin-top:10px"><b>${esc(LV.sel)}</b>${q ? `<span class="num" style="margin-left:6px">$${lvFmt(q.usd)}（約${lvFmt(q.jpy)}円）</span>${lvPct(q.usd_24h_change)}` : ''}<i class="lvst ${sw.k}">${sw.t}${q && q._t && sw.k !== 'ok' ? ' ' + lvHm(q._t).slice(0, 5) : ''}</i>
      <span class="muted" style="margin-left:auto">${lvDayChips()}</span></div>
    ${sw.why ? `<p class="dks" style="color:var(--red)">${esc(LV.sel)}：${esc(sw.why)}</p>` : ''}${dqLine(LV.sel)}${lvChart()}${lvTicks()}
    <div class="row" style="margin-top:6px"><a class="btn sm lime" href="#kdesk">${IC.pulse}${esc(LV.sel)}を仮に売買する（シミュレーション）</a></div>
    ${q && q.usd_24h_vol ? `<p class="muted dks">24時間の出来高 $${Math.round(q.usd_24h_vol).toLocaleString()} · ${q.src || 'CoinGecko'}の更新 ${lvHm(q.last_updated_at * 1000)}</p>` : ''}`;
}
function lvPaint() { try { if ($('#sellBox')) sellPaint(); } catch (e) { } const g3e = document.querySelectorAll('.g3then[data-tk]'), g3g = g3e.length ? grk3() : null; g3e.forEach(e => { const x = g3g && g3g.rows.find(r => r.tk === e.dataset.tk); if (x) { const h = g3Then(x); if (h && e.outerHTML !== h) e.outerHTML = h; } });   // 朝といまの比較も価格に合わせて書きかえる 20261222c
  const el = $('#lvBox'); if (el) el.innerHTML = lvInner(); const k = $('#kvBox'); if (k) k.innerHTML = route() === 'kdesk' ? kdInner() : koInner(); kvAnimPaint(); ptPaint(); if ($('#kcBox')) { if (KC.key !== LV.sel + ':' + KC.iv || Date.now() - KC.at > 30e3) kcLoad(); kcTick(); kcPaint(); if (KC.edS !== LV.sel) { KC.edS = LV.sel; kcEdPaint(); } } if (el || k) LV.drawn = LV.chAt; }
function lvStart() {
  lsOpen(); if (LV.timer) return;
  const tick = () => { if (!/^(desk|kovn|kdesk)$/.test(route())) { clearInterval(LV.timer); LV.timer = 0; return; } if (document.visibilityState !== 'hidden') lvLoad(); };
  LV.timer = setInterval(tick, 60e3); if (Date.now() - LV.at > 55e3) lvLoad();
}
/* ===== ライブ配信（1秒ごと） 20261222c =====
 *  BinanceとCoinbaseの公開のWebSocket（キーなし）で価格を受け取り、画面を1秒ごとに書き換える。
 *  どちらにもない銘柄や、配信が切れている間は、1分ごとのCoinGecko等の読み直しで補う。iPhoneで画面に戻ったときはつなぎ直す。 */
const LS = { bn: null, cb: null, live: {}, tk: {}, dirty: false, paintT: 0, retry: 0, rt: 0, touchAt: 0, prevShown: {}, lastLog: {}, on: false };
const lsRoute = () => /^(desk|kovn|kdesk)$/.test(route());
function lsSet(sy, usd, chg, vol, src) {
  if (!lvId(sy) && usd > 0) LV.alt[sy] = 1; const id = lvId(sy); if (!id || !(usd > 0)) return; LV.st[sy] = { k: 'ok', t: Date.now() };
  const o = LV.px[id] || {}, now = Date.now(); dqSet(sy, /coinbase/i.test(src) ? 'cb' : 'bn', { p: usd });
  LV.px[id] = { ...o, cached: 0, usd, usd_24h_change: chg != null && isFinite(chg) ? chg : o.usd_24h_change, usd_24h_vol: vol || o.usd_24h_vol, jpy: LV.jpy ? usd * LV.jpy : o.jpy, last_updated_at: Math.round(now / 1000), src: src + '（ライブ）', _t: now };
  LS.live[id] = now; LV.at = now;
  const a = (LS.tk[sy] || (LS.tk[sy] = [])); if (!a.length || now - a[a.length - 1][0] >= 900) { a.push([now, usd]); if (a.length > 150) a.shift(); } else a[a.length - 1][1] = usd;
  LS.dirty = true;
}
function lsOpen() {
  if (typeof WebSocket === 'undefined' || !lsRoute() || document.visibilityState === 'hidden') return;
  const syms = lvSyms().filter(s => lvId(s) || LV_BN.includes(s) || LV_CB.includes(s)), bn = LS.bnDead ? [] : syms.filter(s => LV_BN.includes(s)), cb = syms.filter(s => (LS.bnDead || !LV_BN.includes(s)) && LV_CB.includes(s));   // Binanceの配信が8秒来なければCoinbaseに切りかえ 20261222c
  LS.on = true;
  if (bn.length && (!LS.bn || LS.bn.readyState > 1 || LS.bn._k !== bn.join())) {
    try { if (LS.bn) LS.bn.close(); } catch (e) { }
    try { const ws = new WebSocket('wss://data-stream.binance.vision/stream?streams=' + bn.map(s => s.toLowerCase() + 'usdt@miniTicker').join('/')); ws._k = bn.join();
      ws.onmessage = ev => { try { const d = JSON.parse(ev.data).data; if (!d || !d.s) return; LS.bnGot = 1; const sy = d.s.replace(/USDT$/, ''), c = +d.c, o = +d.o; lsSet(sy, c, o > 0 ? (c / o - 1) * 100 : null, +d.q, 'Binance'); } catch (e) { } };
      ws.onopen = () => { LS.retry = 0; }; ws.onclose = () => lsAgain(); ws.onerror = () => { }; LS.bn = ws;
      clearTimeout(LS.bnT); LS.bnT = setTimeout(() => { if (!LS.bnGot && LS.on) { LS.bnDead = true; try { ws.onclose = null; ws.close(); } catch (e) { } LS.bn = null; lsOpen(); } }, 8000); } catch (e) { LS.bnDead = true; }
  }
  if (cb.length && (!LS.cb || LS.cb.readyState > 1 || LS.cb._k !== cb.join())) {
    try { if (LS.cb) LS.cb.close(); } catch (e) { }
    try { const ws = new WebSocket('wss://ws-feed.exchange.coinbase.com'); ws._k = cb.join();
      ws.onopen = () => { LS.retry = 0; ws.send(JSON.stringify({ type: 'subscribe', product_ids: cb.map(s => s + '-USD'), channels: ['ticker'] })); };
      ws.onmessage = ev => { try { const d = JSON.parse(ev.data); if (d.type !== 'ticker' || !d.product_id) return; const sy = d.product_id.replace(/-USD$/, ''), p = +d.price, o = +d.open_24h; lsSet(sy, p, o > 0 ? (p / o - 1) * 100 : null, (+d.volume_24h || 0) * p, 'Coinbase'); } catch (e) { } };
      ws.onclose = () => lsAgain(); ws.onerror = () => { }; LS.cb = ws; } catch (e) { }
  }
  if (!LS.paintT) LS.paintT = setInterval(lsTick, 1000);
}
function lsAgain() { if (!LS.on || !lsRoute() || document.visibilityState === 'hidden' || LS.rt) return; LS.retry = Math.min(6, LS.retry + 1); LS.rt = setTimeout(() => { LS.rt = 0; lsOpen(); }, 1500 * LS.retry); }
function lsStop() { LS.on = false; clearTimeout(LS.rt); LS.rt = 0; [LS.bn, LS.cb].forEach(ws => { try { if (ws) { ws.onclose = null; ws.close(); } } catch (e) { } }); LS.bn = LS.cb = null; clearInterval(LS.paintT); LS.paintT = 0; }
function lsTick() {   // 1秒ごと：変わった値に点滅とログを付けて書き換える
  if (!lsRoute()) return lsStop();
  if (!LS.dirty || document.visibilityState === 'hidden') return;
  if (Date.now() - LS.touchAt < 700) return;   // 押している最中は書き換えない（押し損じを防ぐ）
  LS.dirty = false; LV.fl = {}; const now = Date.now();
  Object.keys(LS.live).forEach(id => { const q = LV.px[id], p = LS.prevShown[id]; if (!q) return;
    if (p && q.usd !== p) LV.fl[id] = q.usd > p ? 'flu' : 'fld'; LS.prevShown[id] = q.usd;
    const sy = Object.keys(LS.tk).find(s => lvId(s) === id), l = LS.lastLog[id];
    if (sy && l && Math.abs(q.usd / l - 1) >= 0.001) { LV.log.unshift({ t: now, s: sy, p: q.usd, d: q.usd / l - 1 }); LV.log = LV.log.slice(0, 24); LS.lastLog[id] = q.usd; } else if (!l) LS.lastLog[id] = q.usd; });
  if (lsLive()) LV.src = 'Binance・Coinbaseのライブ配信（1秒ごと）';
  lvPaint();
}
const lsFresh = id => Date.now() - (LS.live[id] || 0) < 10e3;
const lsLive = () => Object.values(LS.live).some(t => Date.now() - t < 10e3);
function lvTicks() {   // 選んだ銘柄の1秒ごとのミニチャート（直近2分）
  const a = (LS.tk[LV.sel] || []).filter(x => Date.now() - x[0] < 150e3); if (a.length < 3) return lsFresh(lvId(LV.sel)) ? '<p class="muted dks">1秒ごとのミニチャートを集めています…</p>' : lsLive() ? '<p class="muted dks">この銘柄は1秒ごとの配信がないので、1分ごとの値だけです。</p>' : '';
  const W = 340, H = 54, lo = Math.min(...a.map(x => x[1])), hi = Math.max(...a.map(x => x[1])), t0 = a[0][0], t1 = a[a.length - 1][0];
  const X = t => (4 + (t - t0) / (t1 - t0 || 1) * (W - 8)).toFixed(1), Y = v => (5 + (hi - v) / (hi - lo || 1) * (H - 10)).toFixed(1), up = a[a.length - 1][1] >= a[0][1];
  return `<div class="dkh" style="margin:8px 0 0"><b>ライブ</b><span class="muted">直近${Math.round((t1 - t0) / 1000)}秒・1秒ごと</span></div><svg class="dkchart lvtk" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(LV.sel)}の直近の値動き（1秒ごと）"><polyline fill="none" stroke="${up ? 'var(--g2)' : 'var(--red)'}" stroke-width="1.8" points="${a.map(x => X(x[0]) + ',' + Y(x[1])).join(' ')}"/><circle cx="${X(t1)}" cy="${Y(a[a.length - 1][1])}" r="3" fill="${up ? 'var(--g2)' : 'var(--red)'}" class="kvdot"/></svg>`;
}
document.addEventListener('pointerdown', () => { LS.touchAt = Date.now(); }, true);
document.addEventListener('touchstart', () => { LS.touchAt = Date.now(); }, { capture: true, passive: true });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') lsStop(); else if (lsRoute()) { lsOpen(); if (Date.now() - LV.at > 30e3) lvLoad(); } });
window.addEventListener('hashchange', () => { if (lsRoute()) setTimeout(lsOpen, 0); else lsStop(); });
const dkLive = () => { setTimeout(lvStart, 0); return `<div class="card"><div class="pad">${kvAnim()}</div></div><div class="card dklive"><div class="pad" id="lvBox">${lvInner()}</div></div>`; };
/* 日本株：Apps Scriptの jpq でYahoo!ファイナンスの日足（約20分遅れ）。取れないときはシミュレーションのまま */
const JPQ = {};
// 東証が開いていない時間（土日・祝日・年末年始・9:00〜15:30以外）か。値は最後の営業日の終値 20261222c
function jpOpen(n = new Date()) { const t = ymd(n), w = n.getDay(), md0 = t.slice(5), m = n.getHours() * 60 + n.getMinutes(); if (w === 0 || w === 6 || ((DL && DL.hol) || {})[t] || md0 >= '12-31' || md0 <= '01-03') return '休場'; return m >= 540 && m < 930 ? '' : '時間外'; }
const jpNote = last => { const k = jpOpen(); return k ? `いまは東証の${k === '休場' ? '休み（土日・祝日など）' : '取引時間外'}です。表示の値は${mdS(last)}の終値で、いまの取引値ではありません。` : ''; };
function jpqGet(c) {
  const code = String(c && c.code || '').trim().toUpperCase(); if (!/^[0-9][0-9A-Z]{3}$/.test(code)) return { st: 'nocode' };
  const o = JPQ[code]; if (o && Date.now() - o.at < 10 * 60e3) return o;
  if (!pass) return { st: 'login' };
  if (!o || !o.busy) { JPQ[code] = { ...(o || {}), busy: 1, at: (o && o.at) || 0, st: (o && o.st) || 'wait' };
    setTimeout(() => { const q = JPQ[code]; if (q && q.busy && q.st === 'wait') { JPQ[code] = { ...q, st: 'nolink' }; if (route() === 'desk') render(); } }, 12000);
    api('jpq', { code }).then(d => { JPQ[code] = { st: 'ok', d, at: Date.now() }; }).catch(e => { const m = String(e && e.message || e); JPQ[code] = { st: /unknown action/.test(m) ? 'deploy' : 'err', err: m, at: Date.now() }; }).then(() => { if (route() === 'desk') render(); }); }
  return JPQ[code];
}
/* --- memecoinスキャン（Grokボットの分析結果を写した表示。ペーパートレードの案で、実売買はしない） --- */
const MEME = { at: '2026-12-18 10:47〜10:52', src: 'Grok（CoinGecko・DexScreener・RugCheck・GoPlus・X）', fund: 10000,
  pass: ['DOGE', 'PEPE', 'SHIB', 'WIF', 'BONK', 'FARTCOIN', 'PENGU', 'FLOKI', 'USELESS'],
  plan: [['DOGE', 10, '0.04637', '0.04452', '0.04784', 2, '出来高は最大級。上値余地が小さい'], ['PEPE', 8, '0.00000382', '0.00000368', '0.00000393', 2, '流動性が厚い。送金停止・ブラックリスト機能に注意'], ['WIF', 7, '0.1141', '0.1039', '0.1184', 3, '24時間で+9.1%と勢いあり'], ['BONK', 5, '0.00000194', '0.00000184', '0.00000198', 2, 'DEXの流動性が薄め'], ['FARTCOIN', 5, '0.06898', '0.06275', '0.07125', 3, '7日で+21.1%と過熱気味。Xに不審な宣伝']],
  cash: 65, out: ['ASSTRA', 'HITLER', 'BITCAT', 'TRUMP', 'PNUT'], warn: ['ZOGE', 'ODALL', 'NOT'] };
function dkMeme() { const M = MEME, col = ['var(--blue)', 'var(--g2)', 'var(--lime)', 'var(--warn)', 'var(--red)'];
  return `<div class="card dkmeme"><div class="pad"><div class="dkh">${IC.pulse}<b>memecoinスキャン</b>${dkAge(MEME_AT, 'ペーパー')}</div>
  <p class="muted dks">${esc(M.src)}が${esc(M.at)}に調べた結果を写したものです。実際の注文・送金はしていません。価格はその時点のもので、今の値ではありません。</p>
  <div class="mmrow"><span class="muted">条件を通った</span><b>${M.pass.length}銘柄</b></div><div class="chips" style="margin:4px 0 8px">${M.pass.map(x => `<span class="chip">${x}</span>`).join('')}</div>
  <div class="mmrow"><span class="muted">4つの視点の合意</span><b>${M.plan.filter(r => r[5] >= 3).map(r => r[0]).join('・')} が3/4</b></div>
  <div class="dkh" style="margin-top:10px"><b>仮想資金 $${M.fund.toLocaleString()} の配分案</b></div>
  <div class="mmbar" role="img" aria-label="${M.plan.map(r => r[0] + ' ' + r[1] + '%').join('、')}、現金 ${M.cash}%">${M.plan.map((r, i) => `<span style="width:${r[1]}%;background:${col[i]}"></span>`).join('')}<span style="width:${M.cash}%;background:var(--soft)"></span></div>
  <div class="mmleg">${M.plan.map((r, i) => `<span><i style="background:${col[i]}"></i>${r[0]} ${r[1]}%</span>`).join('')}<span><i style="background:var(--soft);border:1px solid var(--line)"></i>現金 ${M.cash}%</span></div>
  <div class="mmtab">${M.plan.map(r => `<div class="mmt"><b>${r[0]}</b><span class="num">${r[1]}%（$${(M.fund * r[1] / 100).toLocaleString()}）</span><span class="muted num">入 ${r[2]} · 損切り ${r[3]} · 利確 ${r[4]}</span><span class="muted">合意 ${r[5]}/4 · ${esc(r[6])}</span></div>`).join('')}</div>
  <p class="dks"><b>除外：</b>${M.out.join('、')}　<b>警告：</b>${M.warn.join('、')}</p>
  <p class="muted dks">どの候補も24時間の高値寄りで、損切りと利確の幅の比は1未満でした。memecoinは値動きが極端で、ラグプルや詐欺的な宣伝の危険があります。</p></div></div>`; }
const OVN = { at: '2026-12-18 10:47〜10:52', src: 'CoinGecko・DexScreener・RugCheck・GoPlus・X',
  rows: [['WIF', 100, 'BUY', '3/4', '流動性 $4.08M · 上位1保有 15.45% · 24h出来高 $38.97M · 24h +9.11%'], ['PEPE', 89, 'BUY', '2/4', '流動性 $25.05M · 上位1保有 11.92% · 24h出来高 $406.00M · 24h +1.38%'],
    ['BONK', 78, 'BUY', '2/4', '流動性 $500K · 上位1保有 10.94% · 24h出来高 $22.81M · 24h +5.24%'], ['DOGE', 55, 'BUY', '2/4', '開発者ウォレット・DEX流動性は取得不可'],
    ['HITLER', 39, 'SKIP', '', '流動性 $9.0K · 上位1保有 70.42% · 24h +120%。保有が集中、流動性が薄い'], ['ASSTRA', 25, 'SKIP', '', '流動性 $2.5K · 上位1保有 79.26% · 24h −99.42%。ラグプルの疑い']] };
/* 3体（スカウト→ガーディアン→クロ）の判定：受け取り画面に保存された最新のレポートから読む 20261222c */
const G3V = [['REJECT', /\bREJECT\b|却下|エントリー不可/i, 's'], ['CAUTION', /\bCAUTION\b|要注意/i, 'c'], ['PASS', /\bPASS\b|通過/i, 'b'], ['仮の買い', /仮の買い|\bBUY\b/i, 'b'], ['見送り', /見送り|\bSKIP\b/i, 's']];
const G3L = v => ({ PASS: '条件通過', CAUTION: '注意', REJECT: '除外', '仮の買い': '仮の買い（ペーパー）' })[v] || v;   // 表示名 20261222c
const G3X = /^(PASS|CAUTION|REJECT|BUY|SKIP|DEX|CEX|FDV|LP|MC|TVL|JST|UTC|API|ETH|SOL|BSC|TON|USD|USDC|USDT|SNS|OK|NG|CA|X|SL|TP|RSI|ATH|ATL|NFT|ID|URL|AI|PC|DD|PNL|LONG|SHORT|EXIT|SCAN|SIGNAL|RISK)$/;
// 1行の中で、銘柄ごとに判定語を結びつける 20261222c
//  「REJECT：TRUMP・CLANKER」のように判定語が先なら、銘柄の直前の判定語。「PEPE：CAUTION（TRUMPはREJECT）」のように銘柄が先なら、銘柄の後の最初の判定語。
//  「REJECT基準には届かず」「除外ではない」のように、判定語のすぐ後に打ち消しが来るものは数えない。
// 判定をはっきり書いた行（「CAUTION・PEPE：…」「REJECT・TRUMP：…」「候補1・PEPE（CAUTION）」）は、ほかの行より優先する 20261222c
const G3K = { PASS: 0, CAUTION: 1, REJECT: 2 };
function g3Strong(t) {
  const x = g3Clean(t); let m = x.match(/^(PASS|CAUTION|REJECT)\s*[・:：|｜\s]\s*([A-Z][A-Z0-9]{1,11})\b/i) || null;
  if (m && !G3X.test(m[2])) { const v = G3V.find(([k]) => k === m[1].toUpperCase()); return { tk: m[2], v: v[0], c: v[2] }; }
  m = x.match(/^(?:候補\s*\d+\s*[・:：.\s])?\s*([A-Z][A-Z0-9]{1,11})\s*[（(：:]\s*(PASS|CAUTION|REJECT)\b/i);
  if (m && !G3X.test(m[1])) { const v = G3V.find(([k]) => k === m[2].toUpperCase()); return { tk: m[1], v: v[0], c: v[2] }; }
  return null;
}
// コントラクトのアドレス（0x…・Solanaの長い英数字）は銘柄名と見まちがえるので外す
const g3Clean = l => String(l || '').replace(/0x[0-9a-fA-F]{6,}/g, ' ').replace(/[1-9A-HJ-NP-Za-km-z]{30,50}/g, ' ');
function g3Line(l) {
  l = g3Clean(l);
  const vs = []; G3V.forEach(([k, re, c]) => { const g = new RegExp(re.source, 'gi'); let m;
    while ((m = g.exec(l))) { const af = l.slice(m.index + m[0].length, m.index + m[0].length + 8); if (/^\s*(の?基準|には届|に届か|ではな|でなく|に該当しな|相当ではな|条件|ライン|判定は(なし|出て)|は出さ|はなし|は0|：?該当なし|銘柄|上限)/.test(af)) continue; vs.push({ k, c, p: m.index }); } });
  const tks = [], g = /[A-Z][A-Z0-9]{1,11}/g; let m; while ((m = g.exec(l))) if (!G3X.test(m[0]) && !tks.some(t => t.tk === m[0])) tks.push({ tk: m[0], p: m.index });
  if (!vs.length || !tks.length) return []; vs.sort((a, b) => a.p - b.p);
  const lead = vs[0].p < tks[0].p;
  return tks.map(t => { const bf = vs.filter(x => x.p < t.p).slice(-1)[0], af = vs.find(x => x.p > t.p), v = lead ? (bf || af) : (af || bf); return { tk: t.tk, v: v.k, c: v.c }; });
}
const g3At = g => g ? (g.r.at || Date.parse(g.r.d) || 0) : 0;
// 判定の主体：朝レポートに「単独・独立完遂」などとあればクロ1体（3つの視点）、なければ3体の連携 20261222c
const g3Solo = g => !!g && /単独|1体で|ひとりで|一人で|独立完遂|クロが[^\n]{0,20}3視点/.test(String(g.r.txt || ''));
const g3Who = g => g3Solo(g) ? 'クロ（1体で3つの視点）' : 'Grokの3体（スカウト→ガーディアン→クロ）';
const g3Hm = g => { const t = g3At(g); if (!t) return ''; const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
// 朝の理由文の「24h −2.41%」と、いまのライブの24時間の変化を並べる。5ポイント以上ずれたら「朝判定から急変」
function g3Then(x) { const m = String(x.t || '').replace(/[−–]/g, '-').match(/24\s*h\s*([+-]?\d+(?:\.\d+)?)\s*%/i); const q = typeof LV !== 'undefined' && LV.px[lvId(x.tk)];
  const a = m ? +m[1] : null, b = q && !q.cached && q.usd_24h_change != null ? q.usd_24h_change : null; if (a == null && b == null) return '';
  return `<span class="g3then" data-tk="${esc(x.tk)}">${a != null ? `朝 ${a >= 0 ? '+' : ''}${a.toFixed(2)}%` : ''}${a != null && b != null ? ' → ' : ''}${b != null ? `いま ${b >= 0 ? '+' : ''}${b.toFixed(2)}%（24h）` : ''}${a != null && b == null ? ' → <i class="muted">現在値未取得（急変判定待ち）</i>' : ''}${a != null && b != null && Math.abs(a - b) >= 5 ? ' <b class="g3jump">朝判定から急変</b>' : ''}</span>`; }
const g3Of = s => { try { const g = grk3(); const x = g && g.rows.find(r => r.tk === s); return x ? { ...x, at: g3At(g) } : null; } catch (e) { return null; } };
// データの時刻と鮮度。24時間をこえたもの、いまの判定（朝レポート）より古いものは灰色の「履歴」 20261222c
const dkAge = (t, lab) => { if (!t) return ''; let L = 0; try { L = g3At(grk3()); } catch (e) { } const old = Date.now() - t > 24 * 36e5 || (L && t < L - 36e5), d = new Date(t); return `<span class="dkage${old ? ' old' : ''}">${old ? '履歴' : '最新'} ${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}${lab ? ' · ' + esc(lab) : ''}</span>`; };
const grkRecsD = () => recs('health').filter(x => x.t === 'grk' && x.txt).sort((a, b) => String(b.d).localeCompare(String(a.d)) || (b.at || 0) - (a.at || 0));
function grk3() { const r = grkRecsD()[0]; return r ? grkParse(r) : null; }
// 日ごとの判定の件数（条件通過・注意・除外） 20261222c
function grkHist() {
  const seen = new Set(), xs = grkRecsD().filter(r => !seen.has(r.d) && seen.add(r.d)).slice(0, 7).reverse().map(r => { const g = grkParse(r), m = {}; g.rows.forEach(x => { const k = G3L(x.v); m[k] = (m[k] || 0) + 1; }); return { d: r.d, n: g.rows.length, m }; }).filter(x => x.n);
  if (xs.length < 2) return '';
  const ks = [...new Set(xs.flatMap(x => Object.keys(x.m)))], col = k => /通過|買い/.test(k) ? 'var(--g2)' : /注意/.test(k) ? 'var(--warn)' : /除外|見送り/.test(k) ? 'var(--red)' : 'var(--sub)', mx = Math.max(...xs.map(x => x.n));
  return `<div class="grkh"><div class="dkh" style="margin:10px 0 4px"><b>日ごとの判定の件数</b><span class="muted">朝レポート${xs.length}日分</span></div>${xs.map(x => `<div class="grkhr"><span class="num muted">${esc(String(x.d).slice(5).replace('-', '/'))}</span><span class="grkhb">${ks.map(k => x.m[k] ? `<i style="width:${(x.m[k] / mx * 100).toFixed(1)}%;background:${col(k)}" title="${esc(k)} ${x.m[k]}"></i>` : '').join('')}</span><span class="muted">${ks.filter(k => x.m[k]).map(k => esc(k) + ' ' + x.m[k]).join('・')}</span></div>`).join('')}</div>`;
}
/* 朝の判定の答え合わせ 20261222c：判定時刻の次の1時間足の始値で仮に買ったとして、朝レポートの利確・損切り（なければ+18%・−10%）で24時間を本物の1時間足で調べる。
 *  前向きの判定は利益なら「当たり」、注意・除外は損なら「見送り正解」。判定時の値を固定するので、あとから結果は変わらない */
const GJ = { res: null, busy: 0, hAt: 0 };
async function gjEval(g) {   // 1つのレポートの答え合わせ
  const at = g3At(g), out = [];
  for (const x of g.rows) { let B; try { B = await gtBars(x.tk); } catch (e) { out.push({ tk: x.tk, c: x.c, v: x.v, k: 'na' }); continue; }
    const i0 = B.c.findIndex(b => b.t >= at); if (i0 < 0) { out.push({ tk: x.tk, c: x.c, v: x.v, k: 'wait' }); continue; }
    const path = B.c.slice(i0).filter(b => b.t < at + 24 * 36e5), e = path[0].o || path[0].c, a = gjAud(g, x.tk), P = { dir: 'long', tp: a.tp || 18, sl: a.sl || 10, fee: 0.1 }, t = gtTrade(e, path, P), done = t.k !== 'end' || Date.now() >= at + 24 * 36e5;
    out.push({ tk: x.tk, c: x.c, v: x.v, e, tp: P.tp, sl: P.sl, k: done ? t.k : 'open', r: t.r }); }
  return out;
}
function gjAud(g, sy) { const L = String(g.r.txt || '').replace(/[−–]/g, '-').split('\n').filter(l => new RegExp('(^|[^A-Z])' + sy + '([^A-Z]|$)').test(l)); let sl = 0, tp = 0;
  L.forEach(l => { const a = l.match(/(?:SL|損切り)\s*-?\s*(\d+(?:\.\d+)?)\s*%/), b = l.match(/利確(?:目安)?\s*\+?\s*(\d+(?:\.\d+)?)\s*%/); if (a && !sl) sl = +a[1]; if (b && !tp) tp = +b[1]; }); return { sl, tp }; }
// 確定した答え合わせは日ごとに残す（health の t:'gjr'、どの端末でも同じ）→ 何日分でも当たり率を並べられる 20261222c
const gjSaved = () => recs('health').filter(x => x.t === 'gjr' && Array.isArray(x.rows)).sort((a, b) => String(b.d).localeCompare(String(a.d)));
const gjFinal = rows => rows.length && rows.every(x => /^(tp|sl|end|na)$/.test(x.k)) && rows.some(x => x.k !== 'na');
async function gjRun() {
  const g = grk3(); if (!g || GJ.busy || !g.rows.length || !g3At(g)) return; GJ.busy = 1;
  try { const rows = await gjEval(g); GJ.res = { id: g.r.id, at: g3At(g), rows, t: Date.now() }; if (pass && gjFinal(rows)) gjKeep(g, rows);
    if (pass && Date.now() - GJ.hAt > 30 * 60e3) { GJ.hAt = Date.now(); const done = new Set(gjSaved().map(x => x.d)), seen = new Set([g.r.d]);
      for (const r of grkRecsD()) { if (seen.has(r.d) || done.has(r.d)) { seen.add(r.d); continue; } seen.add(r.d); const h = grkParse(r); if (!h.rows.length || !g3At(h) || Date.now() < g3At(h) + 24 * 36e5) continue; const rs = await gjEval(h); if (gjFinal(rs)) gjKeep(h, rs); if (seen.size > 8) break; } } }
  finally { GJ.busy = 0; const b = $('#gjBox'); if (b) b.innerHTML = gjHtml(); const tb = $('#todBox'); if (tb && typeof todHtml === 'function') hxFill(tb, todHtml()); }
}
function gjKeep(g, rows) { const id = 'gjr:' + g.r.d, o = get('health', id); if (o && o.at0 === g3At(g) && o.rows.length === rows.length) return; put('health', { t: 'gjr', id, d: g.r.d, at0: g3At(g), rows: rows.map(x => ({ tk: x.tk, c: x.c, v: x.v, k: x.k, r: x.r == null ? null : +x.r.toFixed(4) })), at: Date.now() }); }
const gjOk = x => x.c === 'b' ? x.r > 0 : x.r <= 0;
function gjHist() {
  const xs = gjSaved().slice(0, 14); if (!xs.length) return '';
  const all = xs.flatMap(x => x.rows.filter(y => /^(tp|sl|end)$/.test(y.k))), hit = all.filter(gjOk).length;
  const byV = {}; all.forEach(y => { const k = G3L(y.v); (byV[k] = byV[k] || [0, 0])[1]++; if (gjOk(y)) byV[k][0]++; });   // 判定の種類ごと 20261222c
  return `<div class="gjh"><div class="dkh" style="margin:8px 0 2px"><b>これまでの答え合わせ</b><span class="muted">${xs.length}日分・${all.length}件中 ${hit}件が判定どおり（${all.length ? Math.round(hit / all.length * 100) : 0}%）${all.length < 30 ? `・まだ${all.length}件なので参考程度` : ''}</span></div>
    ${Object.keys(byV).length ? `<div class="gjv">${Object.entries(byV).map(([k, [h, n]]) => `<span><b>${esc(k)}</b> ${n}件中 ${h}件（${Math.round(h / n * 100)}%）</span>`).join('')}</div><p class="muted dks">「注意・除外」は値下がり（買わなくてよかった）なら判定どおり、「条件通過」は値上がりなら判定どおりです。</p>` : ''}
    ${xs.map(x => { const f = x.rows.filter(y => /^(tp|sl|end)$/.test(y.k)), h = f.filter(gjOk).length; return `<div class="grkhr"><span class="num muted">${esc(String(x.d).slice(5).replace('-', '/'))}</span><span class="grkhb"><i style="width:${f.length ? h / f.length * 100 : 0}%;background:var(--g2)"></i></span><span class="muted">${f.length}件中 ${h}件（${f.length ? Math.round(h / f.length * 100) : 0}%）</span></div>`; }).join('')}</div>`;
}
function gjHtml() {
  const g = grk3(); if (!g || !g.rows.length) return '';
  if (!GJ.res || GJ.res.id !== g.r.id || Date.now() - GJ.res.t > 10 * 60e3) { setTimeout(gjRun, 0); if (!GJ.res || GJ.res.id !== g.r.id) return '<div class="gj"><div class="dkh" style="margin:10px 0 4px"><b>朝の判定の答え合わせ（24時間）</b></div><p class="muted dks">本物の1時間足を読みこんでいます…</p></div>' + gjHist(); }
  const R = GJ.res, end = R.at + 24 * 36e5, ok = gjOk, fin = R.rows.filter(x => /^(tp|sl|end)$/.test(x.k)), hit = fin.filter(ok).length;
  const lab = x => x.k === 'na' ? '値動きを読めませんでした' : x.k === 'wait' ? 'まだ判定後の足がありません' : x.k === 'open' ? `途中 ${grsPct(x.r)}（${grsTm(end)}に確定）` : `${x.c === 'b' ? (x.r > 0 ? '当たり' : 'はずれ') : x.r <= 0 ? '見送り正解' : '見送りで取り逃し'}・${{ tp: '利確に届いた', sl: '損切りに届いた', end: 'どちらにも届かず' }[x.k]} ${grsPct(x.r)}`;
  return `<div class="gj"><div class="dkh" style="margin:10px 0 4px"><b>朝の判定の答え合わせ（24時間）</b><span class="muted">${fin.length ? `確定 ${fin.length}件中 ${hit}件が判定どおり` : `${grsTm(end)}に確定`}</span></div>
    ${R.rows.map(x => `<div class="gjr"><b>${esc(x.tk)}</b><span class="ovd ${x.c}">${esc(G3L(x.v))}</span><span class="num ${x.k === 'open' || x.k === 'na' || x.k === 'wait' ? 'muted' : ok(x) ? 'up' : 'dn'}">${esc(lab(x))}</span></div>`).join('')}
    <p class="muted dks">判定時刻（${esc(grsTm(R.at))}）の次の1時間足の始値で仮に買ったとして、朝レポートの利確・損切り（書いていない銘柄は+18%・−10%）で24時間を調べています。手数料は片道0.1%。前向きの判定は利益なら「当たり」、注意・除外は損なら「見送り正解」です。値動きはBinance・Coinbaseの1時間足で、判定時の値は固定です。確定した日の結果は残し、下に何日分でも並べます。</p></div>${gjHist()}`;
}
function grkParse(r) {
  const L = String(r.txt).split('\n'); let on = false; const rows = [], notes = [], strong = [];
  for (const raw of L) {
    const l = raw.trim(); if (!l) continue;
    if (/^■/.test(l)) { on = /memecoin/i.test(l); continue; }
    if (!on) continue;
    const t = l.replace(/^[・\-*•\s]+/, ''), st = g3Strong(t);
    if (st && !strong.some(y => y.tk === st.tk)) { const i = rows.findIndex(y => y.tk === st.tk); if (i >= 0) rows.splice(i, 1); strong.push({ ...st, t, strong: 1 }); }
    let used = st ? 1 : 0; g3Line(t).forEach(x => { if (!rows.some(y => y.tk === x.tk) && !strong.some(y => y.tk === x.tk)) { rows.push({ ...x, t }); used = 1; } });
    if (!used) notes.push(t);
  }
  return { r, rows: [...strong, ...rows.filter(x => !strong.some(y => y.tk === x.tk))], notes };
}
const MEME_AT = Date.parse('2026-12-18T10:47:00+09:00');
function dkHist() {   // 最新の判定より古いスキャン・配分・Overnightは「履歴」にたたむ
  const g = grk3(), newer = g && g3At(g) > MEME_AT + 36e5;
  return newer ? `<details class="card dkmore dkhist"><summary>${IC.inbox}<b>履歴</b><span class="muted">12/18のスキャン・配分・Overnight（いまの判定ではありません）</span></summary><div class="pad">${dkMeme()}${dkOvn()}</div></details>` : dkMeme() + dkOvn();
}
function dkGrk3() {
  const g = grk3(), at = g3At(g), solo = g3Solo(g), hdr = `<div class="dkh">${IC.pulse}<b>${solo ? 'いまの判定（クロ単独・3つの視点）' : 'いまの判定（スカウト→ガーディアン→クロ）'}</b>${dkAge(at)}</div>
    ${g ? `<div class="dkmeta"><span>判定 ${esc(grsTm(at))}（この時点の値）</span><span>有効 ${esc(grsTm(at + 24 * 36e5))}まで</span><span>元データ：Grokの朝レポート</span><span>判定したのは${esc(g3Who(g))}</span></div>` : ''}
    <p class="muted dks">ペーパートレード（仮の売買）の判定です。実際の注文・送金はしていません。内容はGrokが調べたもので、ホームでは確かめていません。</p>`;
  if (!g) return `<div class="card dkg3"><div class="pad">${hdr}<p class="muted dks">まだ届いていません。毎朝8時ごろ、Grokが受け取り画面に保存すると、ここに出ます。</p></div></div>`;
  const cnt = ['PASS', 'CAUTION', 'REJECT', '仮の買い', '見送り'].map(k => [k, g.rows.filter(x => x.v === k).length]).filter(x => x[1]);
  return `<div class="card dkg3"><div class="pad">${hdr}
    <div class="muted dks">${esc(g.r.d || '')} のレポート${cnt.length ? '：' + cnt.map(([k, n]) => `${G3L(k)} ${n}`).join(' ／ ') : ''}</div>
    <p class="muted dks">「条件通過」はGrokの条件チェックを通ったという意味で、買ってよいという推奨ではありません。各行の文がGrokの挙げた理由です。</p>
    <div class="g3rule"><b>ペーパートレードのきまり</b><span><i class="ovd b">条件通過</i>ふつうの候補</span><span><i class="ovd w">注意</i>1銘柄あたり資金の3%まで・損切りを必ず置く</span><span><i class="ovd s">除外</i>入れない</span><span><i class="ovd n">取得不可</i>新しい候補にしない</span><small class="muted">損失は、決めた損切りの値で売れた場合の見込みです。流動性が小さい銘柄は、それより大きく損をすることがあります。DexScreenerのBoostの順位は安全さの根拠にしません。</small></div>
    ${g.rows.length ? `<div class="g3tab">${g.rows.map(x => `<div class="g3r"><b class="g3k">${esc(x.tk)}</b><span class="ovd ${x.c}">${esc(G3L(x.v))}</span><span class="g3t">${g3Then(x)}${esc(g3Clean(x.t).replace(/\s+/g, ' ').slice(0, 160))}</span></div>`).join('')}</div>`
      : `<pre class="g3raw">${esc(g.notes.join('\n').slice(0, 1200))}</pre>`}
    <div id="gjBox">${gjHtml()}</div>
    ${grkHist()}
    ${g.rows.length && g.notes.length ? `<details class="grkd"><summary>そのほかのメモ</summary><div class="grkt">${g.notes.map(esc).join('<br>').slice(0, 3000)}</div></details>` : ''}
    <div class="row" style="margin-top:8px"><a class="btn sm" href="#grok">${IC.inbox}朝レポートを全部見る</a></div></div></div>`;
}
function dkOvn() { const M = MEME, done = OVN.rows.map(r => r[0]), rest = [...M.pass, ...M.out, ...M.warn].filter(x => !done.includes(x));
  const tag = x => M.out.includes(x) ? ['除外', 'var(--red)'] : M.warn.includes(x) ? ['警告', 'var(--warn)'] : ['条件通過', 'var(--g2)'];
  return `<div class="card dkovn"><div class="pad"><div class="dkh">${IC.pulse}<b>クロ Overnight</b><span class="cobadge">ペーパートレード</span><a class="lnk" style="margin-left:auto;font-size:12px" href="${GROK_KURO}" target="_blank" rel="noopener">Grokで開く${IC.ext}</a></div>
  <p class="muted dks">Grokのクロが作った分析ページの中身です。${esc(OVN.src)}の${esc(OVN.at)}のデータを、4つの視点（開発者ウォレット・流動性・保有者・出来高）で0〜100点にしています。実際の注文・送金はしていません。</p>
  <div class="ovtab">${OVN.rows.map(r => `<div class="ovt"><b>${r[0]}</b><span class="ovsc num">${r[1]}</span><span class="ovbar"><i style="width:${r[1]}%;background:${r[1] >= 70 ? 'var(--g2)' : r[1] >= 50 ? 'var(--warn)' : 'var(--red)'}"></i></span><span class="ovd ${r[2] === 'BUY' ? 'b' : 's'}">${r[2] === 'BUY' ? '仮の買い' : '見送り'}${r[3] ? ' · 合意' + r[3] : ''}</span><span class="muted ovx">${esc(r[4])}</span></div>`).join('')}</div>
  <div class="mmrow" style="margin-top:8px"><span class="muted">ほかの${rest.length}銘柄（点数なし・スキャン判定）</span></div>
  <div class="chips" style="margin:4px 0 6px">${rest.map(x => { const [t, c] = tag(x); return `<span class="chip">${x}<small style="color:${c};margin-left:4px">${t}</small></span>`; }).join('')}</div>
  <p class="muted dks">ページのローソク足・約定・損益の動きは演出なので、ここには写していません。投資の助言ではありません。</p></div></div>`; }
/* ===== クロ Overnight・クロ TRADING DESK のHTML版（1分ごとに自動更新） 20261222c =====
 *  Grokのクロのページを、MY HOMEの中で本物の価格で見られるようにしたもの。価格はCoinGeckoの無料の公開データ。
 *  判定はGrokが受け取り画面に保存した最新のレポート（なければ12/18朝のスキャン）。ペーパートレードの計算だけで、注文・送金はしない。 */
const KPOS = { at: '2026-12-18 14:36', cash: 9200, src: 'クロのTRADING DESKに記録された仮の建玉',
  pos: [['PEPE', 300, '0.00000375'], ['WIF', 200, '0.113077'], ['USELESS', 150, '0.093845'], ['FARTCOIN', 150, '0.06716']], watch: ['BTC', 'ETH', 'SOL', 'DOGE', 'LINK', 'PEPE'] };
/* 動き（アニメーション）：動くのは見た目だけ。点の位置・色・数字・ログは、CoinGeckoの本物の値とGrokの判定から作る 20261222c */
const kvSyms = () => /^k(ovn|desk)$/.test(route()) ? [...new Set([...KPOS.pos.map(r => r[0]), ...KPOS.watch, ...CG_BASE])].slice(0, 10) : lvSyms().slice(0, 10);   // デスクでは一覧と同じ銘柄 20261222c
function kvDots() {
  const ss = kvSyms(), n = ss.length;
  return ss.map((sy, i) => { const q = LV.px[lvId(sy)]; if (!q || q.cached || q.usd_24h_change == null) return '';
    const c = q.usd_24h_change, a = (i / n) * 2 * Math.PI - Math.PI / 2, r = Math.min(70, 10 + Math.abs(c) * 6), x = (85 + r * Math.cos(a)).toFixed(1), y = (85 + r * Math.sin(a)).toFixed(1), col = c >= 0 ? 'var(--g2)' : 'var(--red)';
    return `<g class="kvdot" style="animation-delay:${(i * 0.37).toFixed(2)}s"><circle cx="${x}" cy="${y}" r="4" fill="${col}"/><text x="${x}" y="${(+y - 7).toFixed(1)}" text-anchor="middle" font-size="8.5" fill="var(--sub)">${esc(sy)}</text></g>`; }).join('');
}
function kvRingN() { const g = grk3(); if (g && g.rows.length) return [g.rows.filter(x => x.c === 'b').length, g.rows.length, 'Grokの最新レポート'];
  return [OVN.rows.filter(r => r[2] === 'BUY').length, OVN.rows.length, '12/18朝のスキャン']; }
// リングの内訳：条件通過・注意・除外の件数（判定のない銘柄は入れない） 20261222c
const kvBrk = () => { const g = grk3(); if (!g || !g.rows.length) return ''; const m = {}; g.rows.forEach(x => { const k = G3L(x.v); m[k] = (m[k] || 0) + 1; }); return Object.entries(m).map(([k, n]) => k + ' ' + n).join('・'); };
function kvAnim() {
  const [b, n, src] = kvRingN(), g = grk3(), orb = g && g.rows.length ? g.rows.filter(x => x.c === 'b').map(x => x.tk).slice(0, 6) : KPOS.pos.map(r => r[0]).slice(0, 6);   // 回すのは前向きの判定の銘柄だけ 20261222c
  return `<div class="kvanim" role="img" aria-label="レーダー：中心からの距離が24時間の変化の大きさ（緑は上げ・赤は下げ）。リング：Grokの前向きの判定 ${b}/${n}">
  <svg viewBox="0 0 340 172" class="kvsvg"><defs><linearGradient id="kvsw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="var(--g2)" stop-opacity="0"/><stop offset="1" stop-color="var(--g2)" stop-opacity=".45"/></linearGradient></defs>
    <g><circle cx="85" cy="85" r="75" fill="none" stroke="var(--line)"/><circle cx="85" cy="85" r="50" fill="none" stroke="var(--line)"/><circle cx="85" cy="85" r="25" fill="none" stroke="var(--line)"/><line x1="10" y1="85" x2="160" y2="85" stroke="var(--line)"/><line x1="85" y1="10" x2="85" y2="160" stroke="var(--line)"/>
      <path class="kvsweep" d="M85 85 L160 85 A75 75 0 0 0 138 32 Z" fill="url(#kvsw)"/><g id="kvDots">${kvDots()}</g></g>
    <g><circle class="kvspin" cx="255" cy="85" r="70" fill="none" stroke="var(--g2)" stroke-width="1.5" stroke-dasharray="4 7"/>
      <circle class="kvpulse" cx="255" cy="85" r="38" fill="none" stroke="var(--lime)" stroke-width="3"/>
      <circle cx="255" cy="85" r="38" fill="none" stroke="var(--g2)" stroke-width="6" stroke-linecap="round" stroke-dasharray="${(2 * Math.PI * 38 * (n ? b / n : 0)).toFixed(1)} 999" transform="rotate(-90 255 85)"/>
      <text x="255" y="84" text-anchor="middle" font-size="20" font-weight="700" fill="var(--tx)">${b}/${n}</text><text x="255" y="99" text-anchor="middle" font-size="8.5" fill="var(--sub)">前向きの判定</text>${b ? '' : '<text x="255" y="111" text-anchor="middle" font-size="7.5" fill="var(--sub)">条件通過なし・待機中</text>'}${kvBrk() ? `<text x="255" y="166" text-anchor="middle" font-size="8.5" fill="var(--sub)">${esc(kvBrk())}</text>` : ''}
      ${orb.length && b ? `<g class="kvorb">${orb.map((t, i) => { const a = i / orb.length * 2 * Math.PI, x = (255 + 56 * Math.cos(a)).toFixed(1), y = (85 + 56 * Math.sin(a)).toFixed(1), w = Math.max(24, t.length * 5.2 + 8); return `<g class="kvcoin"><rect x="${(+x - w / 2).toFixed(1)}" y="${(+y - 8).toFixed(1)}" width="${w.toFixed(1)}" height="16" rx="8" fill="var(--soft)" stroke="var(--g2)"/><text x="${x}" y="${(+y + 3).toFixed(1)}" text-anchor="middle" font-size="7.5" font-weight="700" fill="var(--tx)">${esc(t)}</text></g>`; }).join('')}</g>` : ''}</g></svg>
  <p class="muted dks"><b id="kvCnt">${kvCnt()}</b></p><details class="dkx"><summary>説明</summary><p class="muted dks">左のレーダーは、中心からの距離が24時間の変化の大きさ（緑は上げ・赤は下げ。内側の円から約2.5%・6.7%・10%以上）で、価格が取れた銘柄だけを置いています。右のリングは${esc(src)}の前向きの判定（条件通過・仮の買い）の数で、回っているのはその銘柄です（0件のときは止まっています）。動きは見た目だけで、数字はすべて本物の値です。</p></details>
  <div class="kvlog" id="kvLog">${kvLog()}</div></div>`;
}
function kvLog() { return LV.log.length ? `<div class="dkh" style="margin:6px 0 2px"><b>値動きのログ</b><span class="muted">0.1%以上動いたとき</span></div>` + LV.log.slice(0, 8).map(l => `<div class="kvl${l.t === LV.at && Date.now() - LV.at < 8000 ? ' new' : ''}"><span class="num muted">${lvHm(l.t)}</span><b>${esc(l.s)}</b><span class="num">$${lvFmt(l.p)}</span>${lvPct(l.d * 100)}</div>`).join('')
  : '<p class="muted dks">値動きのログは、0.1%以上動いたときに出ます。</p>'; }
const kvCnt = () => { const ss = kvSyms(), n = ss.filter(sy => { const q = LV.px[lvId(sy)]; return q && !q.cached && q.usd_24h_change != null; }).length; if (!n && (LV.busy || !LV.at)) return '最新価格を取得中…（レーダーは届いた銘柄から置きます）'; return `表示中：${n}/${ss.length}銘柄${ss.length - n ? `（${ss.length - n}銘柄は価格未取得・データ不足）` : ''}`; };
function kvAnimPaint() { const c = $('#kvCnt'); if (c) c.textContent = kvCnt(); const d = $('#kvDots'); if (d) d.innerHTML = kvDots(); const l = $('#kvLog'); if (l) l.innerHTML = kvLog(); }
const kvSt = () => { setTimeout(() => { lvStart(); if (lvSyms().some(s => lvId(s) && !LV.px[lvId(s)])) lvLoad(); }, 0); };
const kvVd = s => { const g = grk3(), r = g && g.rows.find(x => x.tk === s); if (r) return { v: r.v, c: r.c, src: 'g' }; const o = OVN.rows.find(x => x[0] === s); return o ? { v: o[2] === 'BUY' ? '仮の買い' : '見送り', c: o[2] === 'BUY' ? 'b' : 's', src: 'o', sc: o[1] } : null; };
const kvHead = () => `<div class="dkh">${IC.pulse}<b>本物の価格</b><span class="muted">${LV.at ? '取得 ' + lvHm(LV.at) : '読みこみ中…'}</span></div>
  <p class="muted dks">CoinGecko（取れない銘柄は1つずつBinance・Coinbase）の無料の公開データです。上の「正常」は3分以内の値、「更新遅延」はそれより古い値、「前回値」はこの端末に残っていた前回の値です。開いている間はBinance・Coinbaseのライブ配信で1秒ごとに書き換え、配信にない銘柄は1分ごとに読み直します。${LV.src && LV.src !== 'CoinGecko' ? 'いまのデータ元：' + esc(LV.src) + '。' : ''}ペーパートレード（仮の売買）の計算だけで、注文・送金はしません。投資の助言ではありません。</p>
  ${LV.err ? `<p class="dks" style="color:var(--red)">読み直せませんでした：${esc(LV.err)}${LV.at ? '（' + lvHm(LV.at) + 'の値を出しています）' : ''}</p>` : ''}
  <div class="row" style="margin:6px 0 2px"><button class="btn sm" data-act="kvRef">${LV.busy ? '読みこみ中…' : '今すぐ更新'}</button></div>`;
function koInner() {
  const g = grk3(), syms = [...new Set([...(g ? g.rows.map(r => r.tk) : []), ...OVN.rows.map(r => r[0]), ...KPOS.pos.map(r => r[0])])];
  const rows = syms.map(s => { const q = LV.px[lvId(s)] || null, v = kvVd(s);
    return `<div class="kor${kvFl(s)}"><b>${esc(s)}${CG_ID[s] || !q ? '' : '<small class="muted">※</small>'}</b>${v ? `<span class="ovd ${v.c}">${esc(G3L(v.v))}${v.sc != null ? ' · ' + v.sc + '点' : ''}</span>` : '<span></span>'}<span class="num">${q ? '$' + lvFmt(q.usd) : lvId(s) || LV.ids[s] !== '' ? '…' : 'CoinGeckoになし'}</span>${q ? lvPct(q.usd_24h_change) : '<span></span>'}
      <span class="muted kox">${q ? `24h出来高 $${Math.round(q.usd_24h_vol || 0).toLocaleString()} · 約${lvFmt(q.jpy)}円 · ${q.src || 'CoinGecko'}の更新 ${lvHm(q.last_updated_at * 1000)}` : ''}</span></div>`; }).join('');
  return kvHead() + `<div class="dkh" style="margin-top:10px"><b>判定と今の価格</b><span class="muted">${g ? esc(g.r.d || '') + 'のGrokのレポート' : esc(OVN.at) + 'のスキャン'}</span></div>
    <div class="kotab">${rows}</div>
    <p class="muted dks">判定（条件通過・注意・除外、仮の買い・見送り）は${esc(g3Who(grk3()))}の見立てで、ホームでは確かめていません。条件通過は推奨ではありません。点数はクロの12/18朝の4つの視点（開発者ウォレット・流動性・保有者・出来高）のものです。※はCoinGeckoの検索で記号が一致した銘柄で、Grokが調べたDEXのトークンと別物のことがあります。</p>`;
}
function kdInner() {
  const K = KPOS; let inv = 0, val = 0;
  const pos = K.pos.map(([s, amt, e]) => { const q = LV.px[lvId(s)] || null, p = q && q.usd, pl = p ? p / +e - 1 : null;
    inv += amt; val += p ? amt * p / +e : amt; return { s, amt, e, q, pl }; });
  const fund = K.cash + inv, tot = val - inv, any = pos.some(x => x.q), $f = v => v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const wl = K.watch.map(s => { const q = LV.px[lvId(s)] || null; return `<button class="lvr${s === LV.sel ? ' on' : ''}${kvFl(s)}" data-act="lvPick" data-v="${esc(s)}"><b>${esc(s)}</b><span class="num">${q ? '$' + lvFmt(q.usd) : `<i class="lvst ${lvState(s).k}">${lvState(s).t}</i>`}</span>${q ? lvPct(q.usd_24h_change) : '<span></span>'}<span class="muted num" style="font-size:11px">${q ? '出来高 $' + Math.round((q.usd_24h_vol || 0) / 1e6).toLocaleString() + 'M' : ''}</span></button>`; }).join('');
  return kvHead() + `<div class="kdsum"><div><span class="muted">仮想資金</span><b class="num">$${fund.toLocaleString()}</b></div><div><span class="muted">評価額</span><b class="num">$${$f(K.cash + val)}</b></div>
      <div><span class="muted">評価損益</span><b class="num" style="color:${tot >= 0 ? 'var(--g2)' : 'var(--red)'}">${any ? (tot >= 0 ? '+' : '−') + '$' + $f(Math.abs(tot)) + '（' + (tot >= 0 ? '+' : '') + (tot / fund * 100).toFixed(2) + '%）' : '—'}</b></div></div>
    <div class="dkh" style="margin-top:10px"><b>仮の建玉</b><span class="muted">${esc(K.src)}（${esc(K.at)}）</span></div>
    <div class="kdtab">${pos.map(x => { const v = kvVd(x.s); return `<button class="kdr${x.s === LV.sel ? ' on' : ''}${kvFl(x.s)}" data-act="lvPick" data-v="${esc(x.s)}"><b>${esc(x.s)}</b><span class="num">$${x.amt.toLocaleString()}</span><span class="num">${x.q ? '$' + lvFmt(x.q.usd) : `<i class="lvst ${lvState(x.s).k}">${lvState(x.s).t}</i>`}</span>${x.pl == null ? '<span></span>' : lvPct(x.pl * 100)}
      <span class="muted kdx num">入値 ${esc(x.e)}${x.pl == null ? '' : ' · 損益 ' + (x.pl >= 0 ? '+' : '−') + '$' + $f(Math.abs(x.amt * x.pl))}</span>${v ? `<span class="ovd ${v.c}">${esc(G3L(v.v))}</span>` : ''}</button>`; }).join('')}</div>
    <p class="muted dks">仮想現金 $${K.cash.toLocaleString()} は損益に入れていません。建玉が変わったときは、Grokのページの記録に合わせて直します。</p>
    <div class="dkh" style="margin-top:10px"><b>ウォッチリスト</b></div><div class="lvtab">${wl}</div>
    <div class="dkh" style="margin-top:10px"><b>${esc(LV.sel)}</b><span class="muted" style="margin-left:auto"><button class="chip${LV.days === 1 ? ' on' : ''}" data-act="lvDays" data-v="1">24時間</button><button class="chip${LV.days === 7 ? ' on' : ''}" data-act="lvDays" data-v="7">7日</button></span></div>
    ${dqLine(LV.sel)}${lvChart()}${lvTicks()}`;
}
/* ===== ローソク足（クロ TRADING DESK・選んだ銘柄） 20261222c =====
 *  Binance（なければCoinbase）の無料の公開データで足を読み、1秒ごとのライブ価格で最後の足を書き換える。30秒ごとに読み直して出来高を正す。
 *  ENTRY＝シミュレーション口座の平均取得単価、TP/SL＝自分で入れた値（なければGrokの判定に書かれた利確・損切りの%）、Buy/Sell＝シミュレーション売買の印。注文はしない。 */
const KC = { iv: localStorage.getItem('hm_kciv') || '3m', key: '', c: [], at: 0, busy: false, err: '', pair: '', ex: '' };
const KC_SEC = { '1m': 60, '3m': 180, '5m': 300, '15m': 900 };
function kcAgg(a, ms) { const o = []; a.forEach(k => { const b = Math.floor(k.t / ms) * ms, l = o[o.length - 1]; if (l && l.t === b) { l.h = Math.max(l.h, k.h); l.l = Math.min(l.l, k.l); l.c = k.c; l.v += k.v; } else o.push({ ...k, t: b }); }); return o; }
async function kcLoad(force) {
  const sy = LV.sel, iv = KC.iv, key = sy + ':' + iv;
  if (KC.busy || (!force && KC.key === key && Date.now() - KC.at < 30e3)) return;
  KC.busy = true; if (KC.key !== key) { KC.c = []; KC.err = ''; KC.key = key; kcPaint(); }
  let c = null, pair = '', ex = '', err = '';
  try { const sec = KC_SEC[iv] || 180;
    if (LV_BN.includes(sy)) { const r = await lvF(`https://data-api.binance.vision/api/v3/klines?symbol=${sy}USDT&interval=${iv}&limit=120`);
      if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) { c = j.map(k => ({ t: +k[0], o: +k[1], h: +k[2], l: +k[3], c: +k[4], v: +k[7] || +k[5] * +k[4] || 0 })); pair = sy + '/USDT'; ex = 'Binance'; } } }
    if (!c && LV_CB.includes(sy)) { const g = sec === 180 ? 60 : sec, r = await lvF(`https://api.exchange.coinbase.com/products/${sy}-USD/candles?granularity=${g}`);
      if (r.ok) { let j = await r.json(); if (Array.isArray(j) && j.length) { j = j.map(k => ({ t: k[0] * 1000, l: +k[1], h: +k[2], o: +k[3], c: +k[4], v: +k[5] * +k[4] || 0 })).sort((a, b) => a.t - b.t); if (sec !== g) j = kcAgg(j, sec * 1000); c = j.slice(-120); pair = sy + '/USD'; ex = 'Coinbase'; } } }
    if (!c) err = LV_BN.includes(sy) || LV_CB.includes(sy) ? 'ローソク足を読めませんでした（少しして自動で読み直します）' : `${sy}はBinance・Coinbaseにないので、ローソク足は出せません`;
  } catch (e) { err = 'ローソク足を読めませんでした：' + lvNet(e); }
  KC.busy = false;
  if (LV.sel === sy && KC.iv === iv) { if (c) { KC.c = c.filter(k => k.o > 0 && k.h > 0 && k.l > 0 && k.c > 0); KC.pair = pair; KC.ex = ex; KC.err = ''; } else KC.err = err; KC.key = key; KC.at = Date.now(); kcTick(); }
  kcPaint();
}
function kcTick() {
  const sy = LV.sel; if (KC.key !== sy + ':' + KC.iv || !KC.c.length) return;
  const q = LV.px[lvId(sy)], p = q && q.usd; if (!(p > 0) || !lsFresh(lvId(sy))) return;
  const ms = (KC_SEC[KC.iv] || 180) * 1000, b = Math.floor(Date.now() / ms) * ms, L = KC.c[KC.c.length - 1];
  if (b > L.t) { KC.c.push({ t: b, o: L.c, h: Math.max(L.c, p), l: Math.min(L.c, p), c: p, v: 0 }); if (KC.c.length > 160) KC.c.shift(); }
  else if (b === L.t) { L.c = p; L.h = Math.max(L.h, p); L.l = Math.min(L.l, p); }
}
function kcLines(sy) {
  const me = get('health', 'ptlv:' + sy) || {}, h = ptState().pos[sy], ent = h ? h.cost / h.qty : null;
  const g = grk3(), row = g && g.rows.find(x => x.tk === sy), t = row ? row.t : '';
  const pc = re => { const m = t.match(re); return m ? +m[1] : null; };
  const gsl = pc(/損切り?\s*[:：]?\s*[-−]?\s*(\d+(?:\.\d+)?)\s*[%％]/), gtp = pc(/利確\s*[:：]?\s*[+＋]?\s*(\d+(?:\.\d+)?)\s*[%％]/);
  const tp = +me.tp > 0 ? { v: +me.tp, src: '自分' } : ent && gtp ? { v: ent * (1 + gtp / 100), src: `Grok +${gtp}%` } : null;
  const sl = +me.sl > 0 ? { v: +me.sl, src: '自分' } : ent && gsl ? { v: ent * (1 - gsl / 100), src: `Grok −${gsl}%` } : null;
  return { ent, tp, sl, gtp, gsl, hold: !!h };
}
function kcSvg() {
  const all = KC.c, n = Math.min(all.length, 60); if (n < 2) return '';
  const sy = LV.sel, xs = all.slice(-n), ma = k => all.map((_, i) => i + 1 < k ? null : all.slice(i + 1 - k, i + 1).reduce((t, x) => t + x.c, 0) / k).slice(-n), m7 = ma(7), m25 = ma(25);
  const W = 360, PR = 62, PL = 4, H = 168, VT = 176, VH = 34, pw = W - PR - PL, cw = pw / n, last = xs[n - 1].c;
  let lo = Math.min(...xs.map(x => x.l)), hi = Math.max(...xs.map(x => x.h)); const Ls = kcLines(sy), lines = [];
  if (Ls.tp) lines.push(['TP', Ls.tp.v, '#9be15d']); if (Ls.ent) lines.push(['ENTRY', Ls.ent, '#c9d1d9']); if (Ls.sl) lines.push(['SL', Ls.sl.v, '#f6465d']);
  lines.forEach(l => { if (Math.abs(l[1] / last - 1) < .35) { lo = Math.min(lo, l[1]); hi = Math.max(hi, l[1]); } });
  const pad = (hi - lo) * .08 || hi * .01; lo -= pad; hi += pad;
  const X = i => PL + (i + .5) * cw, Y = v => 8 + (hi - v) / (hi - lo) * (H - 16), cl = v => Math.max(8, Math.min(H - 8, v)), vm = Math.max(...xs.map(x => x.v)) || 1, bw = Math.max(1.4, cw * .62);
  const UP = '#2ebd85', DN = '#f6465d', f = v => lvFmt(v), tk = [0, 1, 2, 3].map(i => hi - (hi - lo) * (i + .5) / 4);
  const ms = (KC_SEC[KC.iv] || 180) * 1000, t0 = xs[0].t;
  const mk = ptRecs().filter(r => r.s === sy && (r.side === 'buy' || r.side === 'sell') && r.at >= t0).map(r => { const i = xs.findIndex(x => r.at >= x.t && r.at < x.t + ms); return i < 0 ? null : [i, r.side]; }).filter(Boolean)
    .filter((m, k, a) => a.findIndex(z => z[0] === m[0] && z[1] === m[1]) === k);
  const hm = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const path = arr => arr.map((v, i) => v == null ? '' : `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).filter(Boolean).join(' ');
  return `<svg class="kcsvg" viewBox="0 0 ${W} ${VT + VH + 18}" role="img" aria-label="${esc(sy)}の${esc(KC.iv)}足 いま${f(last)}">
    ${tk.map(v => `<line x1="${PL}" x2="${W - PR}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="#1c232c"/><text x="${W - PR + 6}" y="${(Y(v) + 3).toFixed(1)}" font-size="9" fill="#8b949e">${f(v)}</text>`).join('')}
    ${xs.map((x, i) => { const up = x.c >= x.o, c = up ? UP : DN, y1 = Y(Math.max(x.o, x.c)), y2 = Y(Math.min(x.o, x.c));
      return `<line x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${Y(x.h).toFixed(1)}" y2="${Y(x.l).toFixed(1)}" stroke="${c}" stroke-width="1"/><rect x="${(X(i) - bw / 2).toFixed(1)}" y="${y1.toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(1, y2 - y1).toFixed(1)}" fill="${c}"/>`
        + `<rect x="${(X(i) - bw / 2).toFixed(1)}" y="${(VT + VH - x.v / vm * VH).toFixed(1)}" width="${bw.toFixed(1)}" height="${(x.v / vm * VH).toFixed(1)}" fill="${c}" opacity=".45"/>`; }).join('')}
    <polyline fill="none" stroke="#f0b90b" stroke-width="1.3" points="${path(m7)}"/><polyline fill="none" stroke="#8a8cff" stroke-width="1.3" points="${path(m25)}"/>
    ${lines.map(([nm, v, c]) => { const y = Y(v), out = y < 8 || y > H - 8, yy = cl(y); return `<line x1="${PL}" x2="${W - PR}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" stroke="${c}" stroke-dasharray="4 3" stroke-width="1" opacity="${out ? .5 : .9}"/><text x="${PL + 22}" y="${(yy - 3).toFixed(1)}" font-size="9.5" fill="${c}">${nm} ${f(v)}${out ? (y < 8 ? ' ↑' : ' ↓') : ''}</text>`; }).join('')}
    ${mk.map(([i, sd]) => { const x = X(i), b = sd === 'buy', y = b ? Math.min(H - 4, Y(xs[i].l) + 8) : Math.max(2, Y(xs[i].h) - 22);
      return `<rect x="${(x - 14).toFixed(1)}" y="${y.toFixed(1)}" width="28" height="14" rx="4" fill="${b ? '#c8f56a' : '#ff8a8a'}"/><text x="${x.toFixed(1)}" y="${(y + 10.5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" fill="#0b0f14">${b ? 'Buy' : 'Sell'}</text>`; }).join('')}
    <rect x="${W - PR + 2}" y="${(cl(Y(last)) - 8).toFixed(1)}" width="${PR - 4}" height="16" rx="3" fill="${last >= xs[n - 1].o ? UP : DN}"/><text x="${W - PR / 2}" y="${(cl(Y(last)) + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#fff">${f(last)}</text>
    <line x1="${PL}" x2="${W - PR}" y1="${cl(Y(last)).toFixed(1)}" y2="${cl(Y(last)).toFixed(1)}" stroke="#8b949e" stroke-dasharray="1 3"/>
    ${[0, .25, .5, .75, 1].map(r => { const i = Math.min(n - 1, Math.round(r * (n - 1))); return `<text x="${X(i).toFixed(1)}" y="${VT + VH + 13}" text-anchor="${r === 0 ? 'start' : r === 1 ? 'end' : 'middle'}" font-size="9" fill="#8b949e">${hm(xs[i].t)}</text>`; }).join('')}
  </svg>`;
}
function kcInner() {
  const sy = LV.sel, q = LV.px[lvId(sy)], L = kcLines(sy), last = KC.c.length && KC.key === sy + ':' + KC.iv ? KC.c[KC.c.length - 1].c : q && q.usd;
  return `<div class="kch"><b>${esc(KC.pair && KC.key.startsWith(sy + ':') ? KC.pair : sy)}</b><span class="kcs">${esc(KC.iv)} · SPOT</span><span class="kcs">last <b class="num">${last ? lvFmt(last) : '—'}</b></span>${q ? lvPct(q.usd_24h_change) : ''}${L.hold ? '<span class="kchold pubx">● HOLDING</span>' : ''}</div>
    <div class="kciv">${Object.keys(KC_SEC).map(k => `<button class="${k === KC.iv ? 'on' : ''}" data-act="kcIv" data-v="${k}">${k}</button>`).join('')}</div>
    ${KC.err && !KC.c.length ? `<p class="kcmsg">${esc(KC.err)}</p>` : KC.c.length >= 2 && KC.key === sy + ':' + KC.iv ? kcSvg() : '<p class="kcmsg">ローソク足を読みこみ中…</p>'}
    ${dqLine(sy)}<div class="kcleg"><span><i style="background:#f0b90b"></i>MA7</span><span><i style="background:#8a8cff"></i>MA25</span>${L.ent ? '<span><i style="background:#c9d1d9"></i>ENTRY＝平均取得単価</span>' : ''}${L.tp ? `<span><i style="background:#9be15d"></i>TP（${esc(L.tp.src)}）</span>` : ''}${L.sl ? `<span><i style="background:#f6465d"></i>SL（${esc(L.sl.src)}）</span>` : ''}</div>
    <p class="kcnote">${esc(KC.ex || 'Binance・Coinbase')}の公開データの${esc(KC.iv)}足。最後の足は1秒ごとのライブ価格で書き換え、30秒ごとに読み直します。Buy・Sellはあなたのシミュレーション売買です。</p>`;
}
function kcEd() {
  const sy = LV.sel, me = get('health', 'ptlv:' + sy) || {}, L = kcLines(sy);
  return `<details class="kced"><summary>TP・SLの線を自分で決める（${esc(sy)}）</summary>
    <p class="muted dks">${L.gtp || L.gsl ? `Grokの判定には${L.gtp ? '利確 +' + L.gtp + '%' : ''}${L.gtp && L.gsl ? '・' : ''}${L.gsl ? '損切り −' + L.gsl + '%' : ''}とあり、入れないときは平均取得単価からその%で線を引きます。` : 'Grokの判定に利確・損切りの%がないときは、入れた値だけ線を引きます。'}注文はしません。</p>
    <div class="scin" style="grid-template-columns:1fr 1fr"><label><span>TP（米ドル）</span><input id="kcTp" type="number" inputmode="decimal" step="any" value="${esc(String(me.tp || ''))}" placeholder="${L.tp ? lvFmt(L.tp.v) : ''}"></label><label><span>SL（米ドル）</span><input id="kcSl" type="number" inputmode="decimal" step="any" value="${esc(String(me.sl || ''))}" placeholder="${L.sl ? lvFmt(L.sl.v) : ''}"></label></div>
    <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm pri" data-act="kcSave">保存</button>${me.tp || me.sl ? '<button class="btn sm" data-act="kcClr">自分の値を消す</button>' : ''}</div></details>`;
}
function kcPaint() { const b = $('#kcBox'); if (b) b.innerHTML = kcInner(); }
function kcEdPaint() { const b = $('#kcEdBox'), a = document.activeElement; if (b && !(a && (a.id === 'kcTp' || a.id === 'kcSl'))) { const op = b.querySelector('details[open]'); b.innerHTML = kcEd(); if (op) b.querySelector('details').open = true; } }
Object.assign(ACT, {
  kcIv: a => { KC.iv = a.dataset.v; try { localStorage.setItem('hm_kciv', KC.iv); } catch (e) { } kcPaint(); kcLoad(1); },
  kcSave: () => { const sy = LV.sel, tp = +($('#kcTp') || {}).value || 0, sl = +($('#kcSl') || {}).value || 0, old = get('health', 'ptlv:' + sy) || {};
    if (tp && sl && tp <= sl) { toast('TPはSLより上の値にしてください'); return; }
    put('health', { ...old, id: 'ptlv:' + sy, t: 'ptlv', s: sy, tp: tp || '', sl: sl || '', at: Date.now() }); toast(`${sy}のTP・SLを保存しました`); kcPaint(); kcEdPaint(); },
  kcClr: () => { const sy = LV.sel; if (get('health', 'ptlv:' + sy)) del('health', 'ptlv:' + sy); toast('自分のTP・SLを消しました'); kcPaint(); const b = $('#kcEdBox'); if (b) b.innerHTML = kcEd(); },
});
/* ===== シミュレーション売買（あなたの口座） 20261222c =====
 *  本物の今の価格で、仮に買う・売るを記録する。お金は動かず、取引所にもつながない。
 *  記録は health の {t:'pt'}（ログイン中はスマホとPCで同期）。仮想資金 $10,000 から始め、平均取得単価で損益を計算する。 */
const PT0 = 10000;
const ptRecs = () => recs('health').filter(r => r.t === 'pt').sort((a, b) => (a.at || 0) - (b.at || 0));
function ptState() {
  let cash = PT0, real = 0, pos = {}, tr = [];
  for (const r of ptRecs()) {
    if (r.side === 'reset') { cash = PT0; real = 0; pos = {}; tr = []; continue; }
    const p = pos[r.s] || (pos[r.s] = { qty: 0, cost: 0 });
    if (r.side === 'buy') { cash -= r.usd; p.qty += r.qty; p.cost += r.usd; tr.push(r); }
    else if (r.side === 'sell') { const q = Math.min(r.qty, p.qty), avg = p.qty ? p.cost / p.qty : 0, pr = q * r.px; real += pr - avg * q; p.cost -= avg * q; p.qty -= q; cash += pr; tr.push({ ...r, pl: pr - avg * q }); if (p.qty <= 1e-12) { p.qty = 0; p.cost = 0; } }
  }
  Object.keys(pos).forEach(k => { if (!pos[k].qty) delete pos[k]; });
  return { cash, real, pos, tr };
}
const ptPx = s => { const q = LV.px[lvId(s)]; return q && q.usd && Date.now() - (q._t || 0) < 3 * 60e3 ? q.usd : null; };
const ptUsd = v => (v < 0 ? '−' : '') + '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ptSg = v => `<b class="num" style="color:${v >= 0 ? 'var(--g2)' : 'var(--red)'}">${v >= 0 ? '+' : ''}${ptUsd(v)}</b>`;
const ptQty = q => q >= 1e6 ? Math.round(q).toLocaleString('en-US') : q >= 1 ? q.toLocaleString('en-US', { maximumFractionDigits: 4 }) : Number(q.toPrecision(5)).toString();
function ptInner() {
  const st = ptState(), s = LV.sel, px = ptPx(s), q = LV.px[lvId(s)], have = st.pos[s];
  let unr = 0, val = 0; const rows = Object.entries(st.pos).map(([k, p]) => { const lp = (LV.px[lvId(k)] || {}).usd, v = lp ? p.qty * lp : p.cost, u = lp ? v - p.cost : 0; unr += u; val += v;
    return `<button class="ptr${k === s ? ' on' : ''}" data-act="lvPick" data-v="${esc(k)}"><b>${esc(k)}</b><span class="num">${ptQty(p.qty)}</span><span class="num">${ptUsd(v)}</span>${lp ? ptSg(u) : '<span class="muted">価格待ち</span>'}<span class="muted ptx num">平均 $${lvFmt(p.cost / p.qty)} · 今 ${lp ? '$' + lvFmt(lp) : '—'}</span></button>`; }).join('');
  const tot = st.cash + val, amt = Math.max(0, +S.ptAmt || 0), chips = kvSyms().map(k => `<button class="chip${k === s ? ' on' : ''}" data-act="lvPick" data-v="${esc(k)}">${esc(k)}</button>`).join('');
  const hist = st.tr.slice(-20).reverse(), last = ptRecs().filter(r => r.side !== 'reset').slice(-1)[0];
  return `<div class="dkh">${IC.pulse}<b>シミュレーション売買（あなたの口座）</b><span class="cobadge">シミュレーション</span></div>
    <p class="muted dks">本物の今の価格で、仮に買う・売るを記録します。お金は動かず、取引所にもつながりません。仮想資金 $${PT0.toLocaleString()} から始まり、ログイン中はスマホとPCで同じ口座です。</p>
    <div class="kdsum"><div><span class="muted">現金</span><b class="num">${ptUsd(st.cash)}</b></div><div><span class="muted">合計（現金＋評価額）</span><b class="num">${ptUsd(tot)}</b></div><div><span class="muted">はじめからの損益</span>${ptSg(tot - PT0)}</div>
      <div><span class="muted">含み損益</span>${ptSg(unr)}</div><div><span class="muted">確定損益</span>${ptSg(st.real)}</div><div><span class="muted">取引</span><b class="num">${st.tr.length}回</b></div></div>
    <div class="chips" style="margin:10px 0 4px">${chips}</div>
    <div class="pttrade"><div class="dkh"><b>${esc(s)}</b>${q ? `<span class="num" style="margin-left:6px">$${lvFmt(q.usd)}</span>${lvPct(q.usd_24h_change)}` : ''}<span class="muted">${px ? (q.src || '') + ' ' + lvHm(LV.at) : ''}</span></div>
      ${have ? `<p class="muted dks">持っている量 ${ptQty(have.qty)}（平均 $${lvFmt(have.cost / have.qty)}）</p>` : ''}
      <label class="ptamt"><span>金額（米ドル）</span><input id="ptAmt" type="number" inputmode="decimal" min="1" step="any" value="${esc(String(S.ptAmt || ''))}" placeholder="100"></label>
      <div class="chips" style="margin:6px 0">${[50, 100, 500, 1000].map(v => `<button class="chip${amt === v ? ' on' : ''}" data-act="ptSet" data-v="${v}">$${v}</button>`).join('')}</div>
      <label class="ptamt"><span>理由（任意・あとで振り返る用）</span><input id="ptWhy" type="text" maxlength="120" value="${esc(String(S.ptWhy || ''))}" placeholder="例：Grokの判定がPASS・出来高が増えた"></label>
      <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn lime" data-act="ptBuy"${px ? '' : ' disabled'}>買う（シミュレーション）</button><button class="btn" data-act="ptSell"${px && have ? '' : ' disabled'}>売る</button>${have ? `<button class="btn" data-act="ptSellAll"${px ? '' : ' disabled'}>全部売る</button>` : ''}</div>
      ${px ? '' : `<p class="dks" style="color:var(--red)">${q ? '価格が3分より古いので、更新してから売買してください。' : 'この銘柄の価格がまだ取れていません。'}</p>`}
      <p class="dks" id="ptMsg">${esc(S.ptMsg || '')}</p></div>
    <div class="dkh" style="margin-top:10px"><b>持っているもの</b></div>${rows || '<p class="muted dks">まだ何も持っていません。</p>'}
    <div class="dkh" style="margin-top:10px"><b>取引の記録</b><span class="muted">新しい順</span></div>
    ${hist.length ? hist.map(r => `<div class="ptl"><span class="num muted">${new Date(r.at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</span><b>${r.side === 'buy' ? '買い' : '売り'} ${esc(r.s)}</b><span class="num">${ptUsd(r.usd)} @ $${lvFmt(r.px)}</span>${r.pl != null ? ptSg(r.pl) : '<span></span>'}${r.why ? `<span class="muted ptw">理由：${esc(r.why)}</span>` : ''}</div>`).join('') : '<p class="muted dks">まだ取引はありません。</p>'}
    <div class="row" style="margin-top:8px;gap:8px;flex-wrap:wrap">${last ? `<button class="btn sm" data-act="ptUndo">最後の取引を取り消す</button>` : ''}${st.tr.length ? `<button class="btn sm" data-act="ptReset">${S.ptRst ? 'もう一度押すとリセット' : '口座を $10,000 に戻す'}</button>` : ''}</div>`;
}
function ptPaint() { const b = $('#ptBox'); if (!b) return; const a = document.activeElement; if (a && (a.id === 'ptAmt' || a.id === 'ptWhy')) return; b.innerHTML = ptInner(); }
function ptDo(side, all) {
  const s = LV.sel, px = ptPx(s); if (!px) { S.ptMsg = '価格が古いので、更新してから売買してください。'; return ptPaint(); }
  const st = ptState(), have = st.pos[s]; let usd = Math.round((+S.ptAmt || 0) * 100) / 100, qty;
  if (side === 'buy') { if (!(usd > 0)) { S.ptMsg = '金額を入れてください。'; return ptPaint(); } if (usd > st.cash + 1e-9) { S.ptMsg = `現金が足りません（${ptUsd(st.cash)}）。`; return ptPaint(); } qty = usd / px; }
  else { if (!have) { S.ptMsg = `${s}は持っていません。`; return ptPaint(); }
    if (all) { qty = have.qty; usd = Math.round(qty * px * 100) / 100; } else { if (!(usd > 0)) { S.ptMsg = '金額を入れてください。'; return ptPaint(); } qty = Math.min(have.qty, usd / px); usd = Math.round(qty * px * 100) / 100; } }
  const at = Date.now(), src = (LV.px[lvId(s)] || {}).src || '';
  const why = String(S.ptWhy || '').trim().slice(0, 120);
  put('health', { t: 'pt', id: 'pt:' + at + ':' + Math.random().toString(36).slice(2, 6), side, s, qty, px, usd, src, at, ...(why ? { why } : {}) }); S.ptWhy = '';
  S.ptMsg = `${side === 'buy' ? '買いました' : '売りました'}（シミュレーション）：${s} ${ptQty(qty)} を $${lvFmt(px)} で、${ptUsd(usd)}`; S.ptRst = 0; ptPaint(); kcPaint(); kcEdPaint();
}
document.addEventListener('input', e => { if (e.target && e.target.id === 'ptAmt') S.ptAmt = e.target.value; if (e.target && e.target.id === 'ptWhy') S.ptWhy = e.target.value; });
document.addEventListener('focusout', e => { if (e.target && (e.target.id === 'ptAmt' || e.target.id === 'ptWhy')) setTimeout(ptPaint, 0); });
document.addEventListener('input', e => { const t = e.target; if (!t || !S.sc) return; const k = { scEnt: 'ent', scTp: 'tp', scSl: 'sl', scWhy: 'why' }[t.id]; if (!k) return; S.sc[k] = t.value; const b = $('#scCalc'); if (b && k !== 'why') b.innerHTML = scCalc(); });
Object.assign(ACT, {
  scSet: a => { if (!S.sc) return; S.sc[a.dataset.k] = S.sc[a.dataset.k] === a.dataset.v && a.dataset.k === 'react' ? '' : a.dataset.v; softRender(); },
  scAx: a => { if (!S.sc) return; const v = a.dataset.v, x = S.sc.ax; S.sc.ax = x.includes(v) ? x.filter(y => y !== v) : [...x, v]; softRender(); },
  scSave: () => { const f = S.sc; if (!f || !pass) return; const c = get('health', f.co); if (!c) return;
    const chk = scCalc(); if (!/損益の比/.test(chk)) { toast(chk.replace(/<[^>]+>/g, '')); return; }
    const jq = jpqGet(c), real = jq.st === 'ok' && jq.d && (jq.d.xs || []).length >= 30, xs = rpCut(c.id, real ? dkInd(jq.d.xs.map(x => ({ d: x.d, c: +x.c, v: +x.v || 0 }))) : dkSim(c.code || c.nm)), L = xs[xs.length - 1], at = Date.now(), ev = dkEval(xs), rp = S.rp && S.rp.co === c.id ? 1 : 0;
    put('health', { t: 'dksc', id: 'dksc:' + at + ':' + Math.random().toString(36).slice(2, 6), co: c.id, nm: c.nm, code: c.code || '', at, d: L.d, real: real ? 1 : 0, px: L.c, sc: ev.sc, axv: ev.ax.map(a => a[1]), due: addD(L.d, f.hz === '中期' ? 28 : 7), rp, dir: f.dir, hz: f.hz, ent: +f.ent, tp: +f.tp, sl: +f.sl, ax: f.ax.slice(), react: f.react, why: String(f.why || '').trim().slice(0, 300) });
    S.sc = null; toast(rp ? 'リプレイ練習の仮説を記録しました。「＋5日」で先を見て答え合わせできます' : '仮説を記録しました（注文はしていません）'); softRender(); },
  scF: a => { S.scF = a.dataset.v; softRender(); },
  scEx: () => { const f = S.sc; if (!f) return; const ent = +f.ent || 0; Object.assign(f, { dir: 'up', hz: '短期', tp: ent ? String(Math.round(ent * 1.05)) : '', sl: ent ? String(Math.round(ent * .97)) : '', ax: ['トレンド', '出来高'], react: '好材料', why: '例：決算の好材料で出来高が増え、5日線が25日線より上にある。上がると予想して、利確は入る値の+5%、損切りは−3%に置いた' }); toast('記入例を入れました（まだ保存していません）'); softRender(); },
  rpGo: a => { S.rp = { co: a.dataset.v, show: 0 }; S.sc = null; softRender(); },
  rpAdv: a => { if (S.rp) { S.rp.show = Math.min(20, S.rp.show + (+a.dataset.v || 20)); softRender(); } },
  rpEnd: () => { S.rp = null; S.sc = null; softRender(); },
  deskDue: a => { S.deskId = a.dataset.v; S.scF = 'open'; location.hash = '#desk'; },
  scRev: a => { const r = get('health', a.dataset.id), t = document.querySelector(`textarea[data-rev="${a.dataset.id}"]`); if (!r || !t) return; put('health', { ...r, rev: t.value.trim().slice(0, 300), revAt: Date.now() }); toast('振り返りを保存しました'); },
  scDel: a => { const r = get('health', a.dataset.id); if (!r || !confirm(`${mdS(r.d)}の仮説を消しますか？`)) return; del('health', r.id); softRender(); },
  ptSet: a => { S.ptAmt = a.dataset.v; ptPaint(); },
  ptBuy: () => ptDo('buy'), ptSell: () => ptDo('sell'), ptSellAll: () => ptDo('sell', 1),
  ptUndo: () => { const l = ptRecs().filter(r => r.side !== 'reset').slice(-1)[0]; if (l) { del('health', l.id); S.ptMsg = '最後の取引を取り消しました。'; } ptPaint(); },
  ptReset: () => { if (!S.ptRst) { S.ptRst = 1; return ptPaint(); } S.ptRst = 0; put('health', { t: 'pt', id: 'pt:' + Date.now() + ':r', side: 'reset', at: Date.now() }); S.ptMsg = '口座を $10,000 に戻しました。'; ptPaint(); },
});
const kvView = (k) => {
  const ttl = k === 'kdesk' ? 'クロ TRADING DESK' : 'クロ Overnight';
  if (!pass) return hd(ttl) + `<div class="page"><div class="empty">ログインすると表示します <button class="lnk" data-act="toLogin">ログイン</button></div></div>`;
  kvSt(); if (k === 'kdesk') setTimeout(() => kcLoad(), 0);
  return hd(ttl) + `<div class="page">${heroX(k === 'kdesk' ? 'KURO · TRADING DESK' : 'KURO · OVERNIGHT', ttl, '1秒ごとに自動更新（ライブ配信） · ペーパートレード')}
    <div class="chips" style="margin:8px 16px 2px"><a class="chip${k === 'kovn' ? ' on' : ''}" href="#kovn">クロ Overnight</a><a class="chip${k === 'kdesk' ? ' on' : ''}" href="#kdesk">クロ TRADING DESK</a><a class="chip" href="#desk">デスクに戻る</a><a class="chip" href="${GROK_KURO}" target="_blank" rel="noopener">Grokで開く</a></div>
    <div class="card"><div class="pad">${kvAnim()}</div></div>
    ${k === 'kdesk' ? `<div class="card kcc"><div class="pad"><div id="kcBox">${kcInner()}</div><div id="kcEdBox">${kcEd()}</div></div></div><div class="card ptc"><div class="pad" id="ptBox">${ptInner()}</div></div>` : ''}
    <div class="card dklive"><div class="pad" id="kvBox">${k === 'kdesk' ? kdInner() : koInner()}</div></div></div>`;
};
VIEWS.kovn = () => kvView('kovn');
VIEWS.kdesk = () => kvView('kdesk');
ACT.kvRef = () => { LV.at = 0; lvLoad(); };
/* ===== Grok朝レポート（museの受け取りのような専用タブ） 20261222c =====
 *  Grok（クロ）が毎朝8時に、件名「Grok朝レポート」のメールで送るレポートを Apps Script 経由で読む。掲示板には出さない。
 *  Apps Script が古いときや、メールを待たずに入れたいときは、本文を貼って保存もできる（この端末だけ）。 */
let GRK = { reps: [], got: 0 }; try { GRK = Object.assign(GRK, JSON.parse(localStorage.getItem('hm_grok') || '{}')); } catch (e) { }
const grkSave = () => { try { localStorage.setItem('hm_grok', JSON.stringify(GRK)); } catch (e) { } };
const grkRecs = () => recs('health').filter(r => r.t === 'grk' && r.txt).map(r => ({ id: r.id, t: r.txt, at: r.at || r.u || 0, src: 'form', d: r.d }));
const grkAll = () => { const m = {}; [...(GRK.reps || []), ...(GRK.mine || []), ...grkRecs()].forEach(r => { if (r && r.t) m[r.id] = r; }); return Object.values(m).sort((a, b) => b.at - a.at); };
let grkBusy = false;
async function loadGrok(force) {
  if (!pass || grkBusy || (!force && Date.now() - (GRK.got || 0) < 10 * 60e3)) return;
  grkBusy = true; S.grkErr = '';
  try { const d = await api('grokRep'); GRK.reps = (d && d.reps) || []; GRK.got = Date.now(); grkSave(); }
  catch (e) { const m = String(e && e.message || e); S.grkErr = /unknown action/.test(m) ? 'deploy' : m; }
  finally { grkBusy = false; if (route() === 'grok') render(); }
}
function grkCos(t) { return String(t || '').split(/\r?\n/).map(l => l.trim()).filter(l => /[|｜]/.test(l) && !/^[|｜\s:：\-ー—]+$/.test(l))
  .map(l => l.replace(/^[|｜]|[|｜]$/g, '').split(/[|｜]/).map(x => x.trim().replace(/^\*\*|\*\*$/g, ''))).filter(f => f[0] && !/^(社名|会社名|企業名)$/.test(f[0])); }
function grkBody(t) {
  return String(t || '').split(/\r?\n/).filter(l => !(/[|｜]/.test(l))).map(l => { const x = l.trim(); if (!x) return '';
    return /^(■|◆|●|【|#+\s|\d+[).）]\s*[^\d])/.test(x) ? `<b class="grkh">${esc(x.replace(/^#+\s*/, ''))}</b>` : `<span>${esc(x)}</span>`; }).filter((x, i, a) => x || (a[i - 1] && a[i - 1] !== '')).join('<br>');
}
// 朝レポートの価格はその時点の値：取得時刻（本文の「08:21〜08:25」など）と、いまからの経過を出す 20261222c
function grkAgeLine(r) {
  const t = String(r.t || ''), m = t.match(/(\d{1,2}:\d{2})\s*[〜~～\-–]\s*(\d{1,2}:\d{2})/), d0 = ymd(new Date(r.at)), end = m ? Date.parse(d0 + 'T' + m[2].padStart(5, '0') + ':00+09:00') : r.at;
  const at = end && end <= r.at + 36e5 ? end : r.at, ag = Math.max(0, Math.floor((Date.now() - at) / 60e3)); if (!/memecoin|USD|\$/i.test(t)) return '';
  return `<p class="grkage">価格の取得：${esc(m ? m[1] + '〜' + m[2] : bbsHm(r.at))}（約${ag >= 60 ? Math.floor(ag / 60) + '時間' : ''}${ag % 60}分前）。レポートの価格はこの時点のスナップショットで、いまの値ではありません。いまの値は<a class="lnk" href="#desk">トレーディングデスク</a>で見られます。</p>`;
}
function grkCard(r, i) {
  const cs = grkCos(r.t), have = new Set(coAll().map(c => norm(c.nm))), nNew = cs.filter(f => !have.has(norm(f[0].replace(/^[-・*\d.]+\s*/, '')))).length;
  return `<div class="card grkc"><div class="pad"><div class="dkh">${IC.inbox}<b>${esc(new Date(r.at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' }))}</b>${r.src === 'paste' ? '<span class="cobadge">貼り付け</span>' : r.src === 'form' ? '<span class="cobadge">受け取り</span>' : ''}${i === 0 ? '<span class="cobadge">最新</span>' : ''}</div>${grkAgeLine(r)}
  ${cs.length ? `<div class="grkco"><div class="mmrow"><span class="muted">話題の日本企業</span><b>${cs.length}社</b></div>${cs.map(f => `<div class="grkr"><b>${esc(f[0])}</b><span class="muted num">${esc(f[1] || '')}${f[2] ? ' · ' + esc(f[2]) : ''}</span>${f[4] ? `<span class="grkm">${esc(f[4])}</span>` : ''}</div>`).join('')}
    <div class="row" style="margin-top:8px"><button class="btn sm lime" data-act="grkCo" data-v="${esc(r.id)}">${IC.bldg}会社図鑑に入れる${nNew ? `（新しい会社 ${nNew}社）` : '（入れ済み・更新）'}</button></div></div>` : ''}
  <details class="grkd"${i === 0 && !cs.length ? ' open' : ''}><summary>レポート本文（memecoinの仮の売買などのX話題を含む）</summary><div class="grkt">${grkBody(r.t)}</div></details>
  ${r.src === 'paste' || r.src === 'form' ? `<div class="row" style="margin-top:6px"><button class="lnk" data-act="grkDel" data-v="${esc(r.id)}">このレポートを消す</button></div>` : ''}</div></div>`;
}
/* Grokの受け取り画面（museと同じく、機械がブラウザで操作しやすいラベルのはっきりした画面） 20261222c */
VIEWS.grokin = () => hd('Grok 受け取り') + `<div class="page" id="grok-in">
  <h1 id="grok-in-title" style="font-size:18px;margin:12px 16px 4px">Grok朝レポートの受け取り</h1>
  <p class="note" style="margin:0 16px 8px;line-height:1.6">${pass ? 'ログイン済みです。下の欄に入れて「保存する」を押すと、Grok朝レポートのタブに出ます。' : '<b>ログインしていません。</b>保存するにはログインが必要です。'}memecoinの部分はペーパートレードの分析だけを書きます。</p>
  <form id="grok-form" class="box" aria-labelledby="grok-in-title" autocomplete="off" style="margin:0 16px">
    <label for="grok-date">日付（YYYY-MM-DD）</label><input id="grok-date" name="d" value="${today()}" placeholder="2026-12-19">
    <label for="grok-meme">memecoinスキャン（ペーパートレード・箇条書き）</label><textarea id="grok-meme" name="meme" rows="8" placeholder="・WIF 92点 仮の買い 合意3/4"></textarea>
    <label for="grok-companies">Xで話題の日本企業（1行に1社「社名 | 証券コード | 業種 |  | 話題理由 | 公式サイトURL」）</label><textarea id="grok-companies" name="cos" rows="6" placeholder="〇〇工業 | 1234 | 機械 |  | 話題の理由 | https://..."></textarea>
    <label for="grok-sources">情報源と取得時刻</label><textarea id="grok-sources" name="src" rows="3" placeholder="CoinGecko 08:00 / X 08:01"></textarea>
    <button type="submit" id="grok-save">保存する</button>
  </form>
  <p id="grok-result" class="note" role="status" style="margin:8px 16px">${(() => { const r = grkRecs().sort((a, b) => b.at - a.at)[0]; return r ? '最後に受け取ったレポート：' + esc(r.d || '') + '（' + new Date(r.at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '）' : 'まだ受け取っていません'; })()}</p>
  <div class="row" style="margin:6px 16px 16px"><a class="btn" href="#grok">${IC.inbox}Grok朝レポートへ</a></div></div>`;
VIEWS.grok = () => {
  if (pass) setTimeout(() => loadGrok(), 0);
  const all = grkAll(), e = S.grkErr;
  const st = !pass ? 'ログインすると読みます' : e === 'deploy' ? 'メールの読み取りはPCでApps Scriptの更新待ち（git pull → gas\\deploy.ps1）' : e ? '読み込みに失敗しました：' + e : grkBusy ? '読み込み中…' : GRK.got ? `${upAt(GRK.got)} に確認` : 'まだ読んでいません';
  return hd('Grok朝レポート') + `<div class="page">${heroX('GROK MORNING · 朝レポート', 'Grokのクロが毎朝8時に送るレポート', all.length ? `${all.length}件` : 'まだ届いていません')}
  <div class="dkwarn">memecoinの部分はペーパートレード（仮の売買）の分析で、実際の注文・送金はしていません。投資の助言ではありません。内容はGrokが調べたもので、ホームでは確かめていません。</div>
  <div class="row" style="margin:10px 16px 0;align-items:center;gap:8px"><button class="btn sm" data-act="grkRe">${IC.ref}読み直す</button><span class="muted" style="font-size:12px">${esc(st)}</span></div>
  <p class="muted" style="margin:8px 16px 0;font-size:12px;line-height:1.6">Grokが受け取り画面に入れたレポートを出します。入れられなかった朝は、Gmailの件名「Grok朝レポート」のメールを読みます（Apps Scriptの更新後）。AI掲示板には出しません。</p>
  ${all.length ? all.slice(0, 14).map(grkCard).join('') : `<div class="empty">まだレポートがありません。毎朝8時ごろに届きます。</div>`}
  <div class="card"><div class="pad"><div class="dkh"><b>受け取り画面</b></div>
    <p class="muted dks">museの受け取りと同じように、Grokがブラウザでこの画面を開いて入れます。手で貼って入れることもできます。入れたレポートはほかの端末にも同期します。</p>
    <div class="row" style="margin-top:8px"><a class="btn sm lime" href="#grokin">${IC.inbox}受け取り画面を開く</a></div></div></div>
  <div class="row" style="margin:6px 16px 16px"><a class="btn" href="#grsim">${IC.chart}Grok予想シミュレーター</a><a class="btn" href="#desk">${IC.pulse}トレーディングデスクへ</a><a class="btn" href="#co">${IC.bldg}会社図鑑へ</a></div></div>`;
};
Object.assign(ACT, {
  grkRe: () => loadGrok(true),
  grkCo: a => { const r = grkAll().find(x => x.id === a.dataset.v); if (!r) return; const n = coImport(grkCos(r.t).map(f => f.join(' | ')).join('\n'), 0, 'grok', r.at); toast(n ? `会社図鑑に${n}社入れました` : '入れる会社がありませんでした'); render(); },
  grkPaste: () => { const t = ($('#grkIn').value || '').trim().slice(0, 8000); if (!t) { toast('本文を貼ってください'); return; }
    GRK.mine = [{ id: 'p:' + Date.now().toString(36), t, at: Date.now(), src: 'paste' }, ...(GRK.mine || [])].slice(0, 20); grkSave(); toast('保存しました'); render(); },
  grkDel: a => { const id = a.dataset.v; if (get('health', id)) del('health', id); GRK.mine = (GRK.mine || []).filter(x => x.id !== id); grkSave(); render(); },
});
const dkPt = (i, v) => +(DK_W[i][1] * v).toFixed(2);
function dkBasis(e, real, at) {
  const tot = e.ax.reduce((t, a, i) => t + DK_W[i][1] * a[1], 0), ws = DK_W.reduce((t, w) => t + w[1], 0), okW = Math.abs(ws - 1) < 1e-9, okS = Math.max(0, Math.min(100, Math.round(tot))) === e.sc;
  const t = real ? new Date(at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  return `<div class="dkbd"><div class="dkbh">${real ? srcB('real', '実データ · Yahoo!ファイナンス ' + t + ' 読み込み（約20分遅れ）') : srcB('sim', '架空値（会社名から作った練習用の数字）')}</div>
    <div class="dkbf num">総合 ＝ ${e.ax.map((a, i) => `${Math.round(DK_W[i][1] * 100)}%×${a[1]}（${dkPt(i, a[1])}）`).join(' ＋ ')} ＝ ${(+tot.toFixed(2))} → <b>${e.sc}</b>（四捨五入）</div>
    <div class="dkchk ${okW && okS ? 'ok' : 'ng'}">${okW && okS ? `検算OK：重みの合計は100%で、計算し直しても ${e.sc} になります` : `検算が合いません：重みの合計 ${Math.round(ws * 100)}%・計算し直すと ${Math.round(tot)}（表示は ${e.sc}）`}</div>
    ${e.ax.map((a, i) => `<div class="dkbr"><b>${esc(a[0])} <span class="num">${a[1]}</span><span class="dkpt num">寄与 ${dkPt(i, a[1])}点</span></b><span class="muted">重み ${Math.round(DK_W[i][1] * 100)}% · ${esc(DK_W[i][2])}</span><span class="dkbx">元データ：${esc(DK_W[i][3])}（${esc(a[2])}）<br>計算：${esc(DK_W[i][4])}${a[3] ? ` ＝ ${esc(a[3])} ＝ ${a[1]}` : ''}</span></div>`).join('')}
    <p class="muted dks">各軸の値は0〜100に収めて整数に丸めてから、重みをかけて足します。</p>
    <p class="muted dks">${mdS(e.last.d)}の終値までの日足で計算した学習用の値で、売買の助言ではありません。日本株（上場）の物差しなので、24時間動いて値動きの幅も違う暗号資産のスコアとは比べられません。</p></div>`;
}
const EV_K = ['決算', '業績修正', '新製品', '規制・承認', 'その他'];
const evRecs = id => recs('health').filter(r => r.t === 'dkev' && r.co === id).sort((a, b) => String(b.d).localeCompare(String(a.d)) || (b.at || 0) - (a.at || 0));
function evHtml(c, xs, real) {
  const vs = evRecs(c.id), L = xs && xs.length ? xs[xs.length - 1] : null;
  const chg = v => { if (!real || !L) return ''; if (v.d < xs[0].d) return '<span class="muted dks">チャートの期間より前</span>'; if (v.d > L.d) return '';
    const b = xs.filter(x => x.d <= v.d).slice(-1)[0]; if (!b || b === L) return ''; const m = L.c / b.c - 1;
    return `<span class="num dks" style="color:${m >= 0 ? 'var(--g2)' : 'var(--red)'}">${mdS(b.d)}の終値 ${b.c.toLocaleString()} → いま ${m >= 0 ? '+' : ''}${(m * 100).toFixed(1)}%</span>`; };
  const op = S.evOpen === c.id, k = S.evK || '決算';
  return `<div class="dkh" style="margin-top:10px"><b style="font-size:13px">出来事メモ（決算・業績修正・新製品・規制/承認）</b><span class="muted">自分で記録</span></div>
    ${vs.length ? vs.slice(0, 8).map(v => `<div class="dkev"><span class="num muted">${mdS(v.d)}</span><span class="cobadge">${esc(v.kind || 'その他')}</span><span class="dkevt">${esc(v.txt)}${safeUrl(v.url) ? ` <a href="${esc(v.url)}" target="_blank" rel="noopener">出典</a>` : ''}${chg(v)}</span>${pass ? `<button class="lnk" data-act="evDel" data-id="${esc(v.id)}">消す</button>` : ''}</div>`).join('')
      : '<p class="muted dks">まだありません。決算日や業績修正などを記録すると、その日からの値動きと並べて見られます。</p>'}
    ${vs.length && !real ? '<p class="muted dks">株価が架空値のあいだは、出来事からの値動きは出しません。</p>' : ''}
    ${!pass ? '' : op ? `<div class="evf"><div class="scin"><label><span>日付</span><input id="evD" type="date" value="${esc(S.evD || today())}"></label></div>
      <div class="chips" style="margin:4px 0">${EV_K.map(t => `<button class="chip${k === t ? ' on' : ''}" data-act="evK" data-v="${t}">${t}</button>`).join('')}</div>
      <label class="f"><span>内容</span><input id="evT" type="text" maxlength="200" value="${esc(S.evT || '')}" placeholder="例：第3四半期決算・営業利益が前年より増えた"></label>
      <label class="f"><span>出典のURL（任意）</span><input id="evU" type="url" value="${esc(S.evU || '')}" placeholder="https://"></label>
      <p class="muted dks">決算日・IRの予定は無料で取れる公開データがないので、自分で入れる形です。Grokの朝レポートに出た日付を写すと便利です。</p>
      <div class="row" style="gap:6px"><button class="btn pri sm" data-act="evSave" data-id="${esc(c.id)}">${IC.check}記録する</button><button class="btn sm" data-act="evOpen" data-id="">閉じる</button></div></div>`
      : `<div class="row" style="margin-top:6px"><button class="btn sm" data-act="evOpen" data-id="${esc(c.id)}">＋出来事を記録</button></div>`}`;
}
Object.assign(ACT, {
  evOpen: a => { S.evOpen = a.dataset.id || ''; softRender(); },
  evK: a => { S.evK = a.dataset.v; softRender(); },
  evSave: a => { if (!pass) return; const d = S.evD || today(), t = String(S.evT || '').trim(), u = String(S.evU || '').trim();
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d) || !t) { toast('日付と内容を入れてください'); return; }
    if (u && !safeUrl(u)) { toast('URLは https:// から入れてください'); return; }
    put('health', { t: 'dkev', id: 'dkev:' + Date.now() + ':' + Math.random().toString(36).slice(2, 6), co: a.dataset.id, d, kind: S.evK || '決算', txt: t.slice(0, 200), url: u, at: Date.now() });
    S.evT = ''; S.evU = ''; S.evOpen = ''; toast('出来事を記録しました'); softRender(); },
  evDel: a => { const r = get('health', a.dataset.id); if (!r || !confirm(`${mdS(r.d)}の出来事を消しますか？`)) return; del('health', r.id); softRender(); },
});
document.addEventListener('input', e => { const t = e.target; if (!t) return; const k = { evD: 'evD', evT: 'evT', evU: 'evU' }[t.id]; if (k) S[k] = t.value; });
function dkCoInfo(c, xs, real) {
  if (!c || c.id === 'demo') return '';
  const k = [norm(c.nm), c.code ? String(c.code).trim() : ''].filter(Boolean), hit = [];
  grkAll().forEach(r => { const cs = (grkCos(r.t) || []).filter(f => norm(f[0] || '').includes(k[0]) || (k[1] && String(f[1] || '').trim() === k[1]));
    cs.forEach(f => hit.push([r.at, f[4] || f.slice(4).join(' ') || ''])); });
  return `<div class="card"><div class="pad"><div class="dkh">${IC.bldg}<b>この会社のまとめ</b>${c.hold ? '<span class="cobadge pubx">保有中</span>' : ''}</div>
    <div class="dkh" style="margin-top:4px"><b style="font-size:13px">会社図鑑のメモ</b></div>${coMemoH(c, 1)}
    <div class="dkh" style="margin-top:10px"><b style="font-size:13px">Grok朝レポートでの登場</b>${hit.length ? srcB('grok', 'Grok調べ') : ''}</div>
    ${hit.length ? hit.slice(0, 5).map(h => `<div class="dklog"><span class="num muted">${coDate(h[0])}</span><span>${esc(String(h[1]).slice(0, 160) || '（メモなし）')}</span></div>`).join('') : '<p class="muted dks">まだ朝レポートに出ていません。</p>'}
    ${evHtml(c, xs, real)}
    <div class="row" style="margin-top:8px;gap:6px;flex-wrap:wrap"><button class="btn sm" data-act="coEdit" data-id="${esc(c.id)}">${IC.edit || ''}メモを直す</button><button class="btn sm" data-act="coGrok" data-nm="${esc(c.nm)}">${IC.search}Grokで調べ直す</button>${safeUrl(c.url) ? `<a class="btn sm" href="${esc(c.url)}" target="_blank" rel="noopener">${IC.globe}サイト</a>` : ''}</div></div></div>`;
}
/* 学習用シナリオ：自分の仮説（予想・入る値・利確・損切り・期間・重視した軸・根拠）を書いて、あとで答え合わせする。注文はしない 20261222c */
const SC_REACT = ['好材料', '悪材料', '織り込み済み', '様子見'];
const scRecs = id => recs('health').filter(r => r.t === 'dksc' && r.co === id).sort((a, b) => (b.at || 0) - (a.at || 0));
function scForm(c, e) { if (!S.sc || S.sc.co !== c.id) S.sc = { co: c.id, dir: 'up', ent: String(e.last.c), tp: '', sl: '', hz: '短期', ax: [], react: '', why: '' }; return S.sc; }
function scCalc() {
  const f = S.sc || {}, ent = +f.ent, tp = +f.tp, sl = +f.sl, up = f.dir !== 'down';
  if (!(ent > 0 && tp > 0 && sl > 0)) return '入る値・利確・損切りを入れると、損益の比を計算します。';
  if (up ? !(sl < ent && ent < tp) : !(tp < ent && ent < sl)) return up ? '上がる予想では「損切り ＜ 入る値 ＜ 利確」になるように入れてください。' : '下がる予想では「利確 ＜ 入る値 ＜ 損切り」になるように入れてください。';
  const g = Math.abs(tp - ent), l = Math.abs(ent - sl);
  return `損益の比 <b class="num">${(g / l).toFixed(2)}</b>（利確まで ${g.toLocaleString()}円 ÷ 損切りまで ${l.toLocaleString()}円）· 100株なら 利確で +${Math.round(g * 100).toLocaleString()}円、損切りで −${Math.round(l * 100).toLocaleString()}円`;
}
/* 振り返りの期限：短期は記録した日の7日後、中期は28日後 20261222c */
function scDue(r) { return r.due || addD(r.d, r.hz === '中期' ? 28 : 7); }
function scDueList() { if (!pass) return []; const t = today(); return recs('health').filter(r => r.t === 'dksc' && !r.rev && !r.rp && scDue(r) <= t).sort((a, b) => scDue(a).localeCompare(scDue(b))); }
// 20261222c 今日のまとめに Grok の1行：昨日の判定の答え合わせ、または今朝のレポートが届いていないこと
/* ===== いまどこ 20261222c：スマホの位置から、近くの駅・電車で移動中かを出し、今日の予定・次の出発と合っているかを確かめる。
 *  位置はこの端末（localStorage）と、自分のApps Script（ショートカットから送ったときだけ）にだけ保存する。ほかへは送らない。
 *  駅の位置は Wikidata の座標（宇都宮線・京浜東北線・山手線・中央線と、その近くの駅）。 */
const STA = Object.fromEntries('小山:36.31361,139.80654;間々田:36.25783,139.761;野木:36.23037,139.73503;古河:36.19473,139.70954;栗橋:36.13679,139.69421;東鷲宮:36.08944,139.67931;久喜:36.06575,139.67732;新白岡:36.03874,139.6721;白岡:36.01745,139.66681;蓮田:35.98136,139.6529;東大宮:35.94875,139.64028;土呂:35.93181,139.63206;大宮:35.90639,139.62389;さいたま新都心:35.89389,139.63361;与野:35.88439,139.63909;北浦和:35.87216,139.6462;浦和:35.85848,139.65709;南浦和:35.84768,139.66915;蕨:35.82815,139.69044;西川口:35.81573,139.70436;川口:35.80194,139.7175;赤羽:35.77806,139.72083;東十条:35.76294,139.72769;王子:35.75303,139.73767;上中里:35.74667,139.74694;田端:35.7379,139.76125;西日暮里:35.73193,139.7668;日暮里:35.72759,139.77078;鶯谷:35.7213,139.7783;尾久:35.74678,139.75393;上野:35.71343,139.77672;御徒町:35.70733,139.77485;秋葉原:35.69833,139.77306;神田:35.69173,139.77126;東京:35.68083,139.76694;御茶ノ水:35.69972,139.76389;石橋:36.43648,139.86657;小金井:36.37426,139.84213;田町:35.6456,139.748;水道橋:35.702,139.754;飯田橋:35.70206,139.745;新宿:35.69083,139.70028;池袋:35.73028,139.71139;浅草橋:35.697,139.786;両国:35.69574,139.79396;錦糸町:35.696,139.814;有楽町:35.67488,139.76365;新橋:35.66667,139.75833;品川:35.62861,139.73917;渋谷:35.65851,139.70133;武蔵浦和:35.84611,139.64797;北与野:35.89082,139.62866;宇都宮:36.55861,139.89833;自治医大:36.39521,139.8545;雀宮:36.49385,139.87684;思川:36.35064,139.78158;結城:36.29811,139.87228;栃木:36.37161,139.73106;大崎:35.6197,139.72855;恵比寿:35.64669,139.71011;原宿:35.67023,139.70268;代々木:35.68383,139.70232;高田馬場:35.71278,139.70389;目白:35.72099,139.70688;大塚:35.73144,139.72869;巣鴨:35.73334,139.7395;駒込:35.73662,139.74726;四ツ谷:35.68611,139.73056;市ケ谷:35.691,139.73558;千駄ケ谷:35.68111,139.71139;信濃町:35.68,139.72028;新大久保:35.70106,139.70023;浜松町:35.65523,139.75763'.split(';').map(x => { const [n, c] = x.split(':'); return [n, c.split(',').map(Number)]; }));
const geoKm = (a, b, c, d) => { const R = 6371, r = Math.PI / 180, x = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(x)); };
const geoNear = (la, ln) => { let b = null; Object.entries(STA).forEach(([n, [a, o]]) => { const d = geoKm(la, ln, a, o); if (!b || d < b.d) b = { n, d }; }); return b; };
const geoMode = () => { try { const v = localStorage.getItem('hm_geo'); return v === 'on' || v === 'sc' ? v : ''; } catch (e) { return ''; } };
const geoLS = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } };
const GEO = { fix: geoLS('hm_geo_fix'), prev: geoLS('hm_geo_prev'), err: '', busy: 0, rec: null, recAt: 0, recErr: '', rq: 0 };
function geoGet(force) {
  if (geoMode() !== 'on' || GEO.busy || !navigator.geolocation) return; if (!force && GEO.fix && Date.now() - GEO.fix.at < 3 * 60e3) return;
  GEO.busy = 1;
  navigator.geolocation.getCurrentPosition(pos => { const c = pos.coords, f = { lat: Math.round(c.latitude * 1e5) / 1e5, lng: Math.round(c.longitude * 1e5) / 1e5, acc: Math.round(c.accuracy || 0), spd: c.speed != null && c.speed >= 0 ? c.speed : null, at: Date.now() };
      if (GEO.fix && f.at - GEO.fix.at > 20e3) GEO.prev = GEO.fix; GEO.fix = f; GEO.err = ''; GEO.busy = 0;
      try { localStorage.setItem('hm_geo_fix', JSON.stringify(f)); if (GEO.prev) localStorage.setItem('hm_geo_prev', JSON.stringify(GEO.prev)); } catch (e) { } geoPaint(); },
    e => { GEO.err = e && e.code === 1 ? 'deny' : e && e.code === 3 ? 'timeout' : 'fail'; GEO.busy = 0; geoPaint(); },
    { enableHighAccuracy: false, timeout: 12000, maximumAge: 120000 });
}
async function geoRec(force) {
  if (!pass || !geoMode() || GEO.rq || (!force && Date.now() - GEO.recAt < 5 * 60e3)) return; GEO.rq = 1;
  try { const d = await api('locGet'); GEO.rec = ((d && d.xs) || []).map(slEv); GEO.recErr = ''; if (!syncedOnce && syncing) await syncing; } catch (e) { GEO.recErr = /unknown action/.test(e.message || '') ? 'deploy' : (e.message || '読めませんでした'); }
  finally { GEO.rq = 0; GEO.recAt = Date.now(); slTake(); geoPaint(); }
}
function geoPaint() { try { const b = $('#todBox'); if (b && typeof todHtml === 'function') hxFill(b, todHtml()); } catch (e) { } }
// いまの状態：この端末の位置とショートカットの記録のうち新しいほう（3時間以内）
function geoState() {
  const now = Date.now(), f = GEO.fix && now - GEO.fix.at < 3 * 36e5 ? GEO.fix : null, r0 = (GEO.rec || [])[0], r = r0 && now - r0.at < 3 * 36e5 ? r0 : null;
  const u = r && (!f || r.at > f.at) ? { lat: r.lat, lng: r.lng, at: r.at, src: 'sc', ev: r.ev, place: r.place } : f ? { ...f, src: 'dev' } : null;
  if (!u) return null;
  const nr = geoNear(u.lat, u.lng), pv = u.src === 'dev' ? GEO.prev : ((GEO.rec || [])[1] || null);
  let v = null; if (u.src === 'dev' && u.spd != null) v = u.spd * 3.6; else if (pv && u.at - pv.at >= 30e3 && u.at - pv.at < 20 * 60e3) v = geoKm(pv.lat, pv.lng, u.lat, u.lng) / ((u.at - pv.at) / 36e5);
  const sc = u.src === 'sc' && u.ev === 'leave' && !SL_SC.test(String(u.place || '')) && now - u.at < 2.5 * 36e5, moving = sc || (v != null && v >= 25 && nr.d < 3);
  let dir = 0; if (pv) { const h = STA['小山'], a = geoKm(pv.lat, pv.lng, h[0], h[1]), b = geoKm(u.lat, u.lng, h[0], h[1]); if (Math.abs(b - a) > 0.3) dir = b > a ? 1 : -1; }   // 1＝小山から離れる（東京方面）
  if (!dir && sc) { const h = STA['小山'], b = geoKm(u.lat, u.lng, h[0], h[1]); dir = b < 3 ? 1 : 0; }
  return { ...u, nr, v, moving, dir, pv };
}
const GEO_SCH = /御茶ノ水|駿河台|日大|日本大学|理工|大学|研究室|学校|ゼミ|週報|授業|講義|試験監督|TA/;
/* ===== 場所ごとの中身 20261222c：自宅・学校はアプリで登録（いまいる位置を保存。健康のデータに t:'geop'、自分のApps Scriptに同期）。
 *  自宅＝次の電車、小山駅＝乗る電車、御茶ノ水駅＝小山へ帰る電車（乗り換えアプリへ）、学校＝作業・お昼のログ（t:'plog'） */
const GEO_PL = { home: ['自宅', 150], school: ['学校', 300], oyama: ['小山駅', 400], ocha: ['御茶ノ水駅', 400] };
const geoPt = k => { if (k === 'oyama') return STA['小山']; if (k === 'ocha') return STA['御茶ノ水']; const r = get('health', 'geop:' + k); return r && +r.lat && +r.lng ? [+r.lat, +r.lng] : null; };
function geoPlace(st) {
  if (!st) return null;
  if (st.src === 'sc' && st.ev !== 'leave') { const p = String(st.place || ''); const k = /自宅|家/.test(p) ? 'home' : /学校|大学|研究室|理工/.test(p) ? 'school' : /御茶ノ水/.test(p) ? 'ocha' : /小山/.test(p) ? 'oyama' : ''; if (k) return k; }
  if (st.moving || (st.src === 'sc' && st.ev === 'leave' && SL_SC.test(String(st.place || '')))) return null;   // 学校を出たら、学校や駅にいることにも電車に乗ったことにもしない 20261223e
  let b = null; Object.entries(GEO_PL).forEach(([k, [, r]]) => { const c = geoPt(k); if (!c) return; const d = geoKm(st.lat, st.lng, c[0], c[1]) * 1000; if (d <= r && (!b || d / r < b.q)) b = { k, q: d / r }; }); return b && b.k;
}
const plogs = d => recs('health').filter(r => r.t === 'plog' && (!d || String(r.d) === d)).sort((a, b) => (a.at || 0) - (b.at || 0));
/* ===== 学校の自動記録 20261223e：iPhoneの「学校に到着／学校を出発」から、作業の開始・お昼・再開・終了を決める。
 *  元の出入りは健康データの t:'gate'（id は受け取った時刻なので、どの端末で読んでも1件）、手で直した分は t:'gfix'（元は消さない）。
 *  手で押した記録（t:'plog'）と直した時刻を優先する。1日は朝5時で区切る。表示する中身は毎回ここで計算し直す（遅れて届いても合う）。 */
const SL_L0 = 11 * 60, SL_L1 = 15 * 60, SL_NEAR = 5 * 60e3, SL_PASS = 3 * 60e3, SL_DUP = 10 * 60e3;   // お昼は11:00〜15:00。5分以内の出て戻る・3分以内の通りすぎは数えない
const SL_SC = /学校|大学|研究室|理工/;
const slDay = at => ymd(new Date(at - 5 * 36e5));
const slMin = at => { const d = new Date(at); return d.getHours() * 60 + d.getMinutes(); };
const slHm = at => hhmm(at).replace(/^0(\d)/, '$1');
const slHM = m => { m = Math.max(0, Math.round(m)); return m >= 60 ? `${Math.floor(m / 60)}時間${m % 60 ? m % 60 + '分' : ''}` : `${m}分`; };
const slSpan = (a, b) => `${slHm(a)}〜${b ? slHm(b) : ''}`;
const slAt = (d, hm) => { const [h, m] = hm.split(':').map(Number), x = pd(h < 5 ? addD(d, 1) : d); x.setHours(h, m, 0, 0); return x.getTime(); };
// 着いた・出たの欄が空でも、場所の文字（例「学校に到着」）から読む
const slEv = r => { if (!r || r.ev) return r; const p = String(r.place || ''), ev = /出/.test(p) ? 'leave' : /到着|着/.test(p) ? 'arrive' : ''; return ev ? { ...r, ev } : r; };
// 受け取った記録から、学校の出入りだけを残す。学校を出た記録がないまま遠く（3km以上）で記録が届いたら、もう学校にいないと分かる
function slTake(now = Date.now()) {
  if (!pass || !syncedOnce) return 0; let n = 0; const S0 = geoPt('school'), xs = (GEO.rec || []).slice().sort((a, b) => a.at - b.at), raw = DB.health, far = r => S0 && geoKm(r.lat, r.lng, S0[0], S0[1]);
  xs.forEach(r => { if (!r || !r.at || !r.ev || !SL_SC.test(String(r.place || ''))) return; const id = 'gate:' + r.at.toString(36); if (raw[id]) return;
    put('health', { id, t: 'gate', d: slDay(r.at), at: r.at, e: r.ev === 'leave' ? 'out' : 'in', src: 'sc' }); n++; });
  const f = /iPhone|Android.*Mobile/.test(navigator.userAgent || '') && GEO.fix && GEO.fix.acc <= 150 && Date.now() - GEO.fix.at < 10 * 60e3 ? GEO.fix : null;
  // この端末の位置を使うのはスマホだけ（置いたままのPCの位置で始まり・終わりを決めない）。ホームを学校で開いたとき：まだ何も届いていない日だけ、その時刻を始まりにする
  if (f && geoPlace({ ...f, src: 'dev' }) === 'school') { const d = slDay(f.at), id = 'gate:dev:' + d; if (!raw[id] && slCalc(d, f.at).state === 'none') { put('health', { id, t: 'gate', d, at: f.at, e: 'in', src: 'dev' }); n++; } }
  if (S0 && GEO.rec && !GEO.recErr) [...new Set([...xs, ...(f ? [f] : [])].map(r => slDay(r.at)))].forEach(d => { const c = slCalc(d, now); if (!c.openAt) return;
    const hit = xs.concat(f ? [f] : []).filter(r => slDay(r.at) === d && r.at > c.openAt && far(r) > 3).sort((a, b) => a.at - b.at)[0]; if (!hit) return;
    const near = xs.filter(r => r.at > c.openAt + 10 * 60e3 && r.at < hit.at && far(r) <= 0.7).pop(), id = 'gate:far:' + hit.at.toString(36); if (raw[id]) return;
    put('health', { id, t: 'gate', d, at: hit.at, e: 'far', nr: near ? near.at : null, src: 'sc' }); n++; });
  return n;
}
function slIdx() { const X = {}, fix = {}, add = (d, x) => (X[d] = X[d] || []).push(x), rs = recs('health');
  rs.forEach(r => { if (r.t === 'gfix') fix[r.id.slice(5)] = r; });
  rs.forEach(r => { if (r.t === 'gate') { const f = fix[r.id]; add(r.d, { id: r.id, at: f && f.at ? f.at : r.at, at0: r.at, e: r.e, nr: r.nr, src: r.src, x: f && f.x ? 1 : 0, m: f && f.at ? 1 : 0 }); }
    else if (r.t === 'plog' && r.at) add(slDay(r.at), r.k === 'ws' || r.k === 'we' ? { id: r.id, at: r.at, e: r.k === 'ws' ? 'in' : 'out', m: 1, fin: r.k === 'we' ? 1 : 0, src: 'me' } : { id: r.id, at: r.at, e: 'note', k: r.k, txt: r.txt }); });
  Object.values(X).forEach(L => L.sort((a, b) => a.at - b.at || (a.e === 'in' ? -1 : 1))); return X; }
function slCalc(d, now = Date.now(), X = slIdx()) {
  const all = X[d] || [], notes = all.filter(x => x.e === 'note'), hid = all.filter(x => x.x), E0 = all.filter(x => !x.x && x.e !== 'note');
  const sc1 = E0.find(x => x.src === 'sc' && (x.e === 'in' || x.e === 'out')), drop = new Set(), st = [];
  E0.forEach(x => { if (x.src === 'dev' && sc1 && sc1.at <= x.at) { drop.add(x.id); return; }   // 出入りが届いている日は、そちらに任せる
    if (x.m || x.e === 'far') return; const p = st[st.length - 1];
    if (p && p.e === x.e) { if (x.at - p.at < SL_DUP) drop.add(x.id); else st.push(x); return; }
    if (p && x.at - p.at < (x.e === 'in' ? SL_NEAR : SL_PASS)) { drop.add(p.id); drop.add(x.id); st.pop(); return; }
    st.push(x); });
  if (st.length === 0) { const l = E0.filter(x => !x.m && x.e !== 'far').pop(); if (l && l.e === 'in') drop.delete(l.id); }
  const segs = []; let cur = null, gone = 0;
  E0.filter(x => !drop.has(x.id)).forEach(x => { const l = segs[segs.length - 1];
    if (x.e === 'in') { gone = 0; if (!cur) cur = { a: x }; else if (x.m && !cur.a.m) cur.a = x; }
    else if (x.e === 'out') { if (cur) { cur.b = x; segs.push(cur); cur = null; } else if (!l) segs.push({ a: null, b: x }); else if (x.m) l.fin = 1; else if (!l.b || !l.b.m) segs.push({ a: null, b: x }); }
    else if (cur) { cur.b = x.nr > cur.a.at ? { id: x.id, at: x.nr, est: 1 } : null; cur.far = x; segs.push(cur); cur = null; gone = 1; } else gone = 1; });
  const now5 = slDay(now); if (cur && d < now5) { segs.push(cur); cur = null; }
  const isL = x => { const m = slMin(x.at); return m >= SL_L0 && m < SL_L1; }, rows = [], lunch = []; let mins = 0, miss = 0, state = 'none', openAt = 0;
  const q = cur ? segs.concat(cur) : segs;
  q.forEach((g, i) => { const nx = q[i + 1], last = !nx;
    if (g.a) rows.push({ ...g.a, lab: i ? '再開' : '作業開始' }); else { miss++; rows.push({ lab: i ? '戻った時刻がありません' : '始まりの時刻がありません', no: 1 }); }
    if (g === cur) { state = 'on'; openAt = g.a.at; mins += (now - g.a.at) / 60e3; return; }
    if (!g.b) { miss++; rows.push({ lab: '終わりの時刻がありません', no: 1 }); state = 'end'; if (!g.far) openAt = g.a.at; return; }
    if (g.a) mins += (g.b.at - g.a.at) / 60e3;
    const inL = isL(g.b), wait = last && inL && !g.b.fin && !g.fin && !gone && !g.b.est && d === now5 && now < Math.max(slAt(d, '15:00'), g.b.at + 36e5);
    if (!last) { rows.push({ ...g.b, lab: inL ? 'お昼' : '離れた' }); if (inL && nx.a) lunch.push([g.b.at, nx.a.at]); }
    else if (wait) { rows.push({ ...g.b, lab: 'お昼' }); state = 'lunch'; openAt = g.b.at; lunch.push([g.b.at, 0]); }
    else { rows.push({ ...g.b, lab: '作業終了' }); state = 'end'; } });
  return { d, rows, notes, hid, mins: Math.round(mins), miss, state, openAt, lunch, first: q[0] && q[0].a ? q[0].a.at : 0, end: state === 'end' && q.length && q[q.length - 1].b ? q[q.length - 1].b : null };
}
const slAuto = () => recs('health').some(r => r.t === 'gate' && r.src === 'sc' && (r.e === 'in' || r.e === 'out'));
const slSum = c => [c.state === 'on' ? '作業中' : c.state === 'lunch' ? 'お昼中' : c.end ? '作業終了' : '', c.first ? `<b class="num">${slSpan(c.first, c.end ? c.end.at : 0)}${c.end && c.end.est ? 'ごろ' : ''}</b>` : c.end ? `<b class="num">${slHm(c.end.at)}</b>まで` : '', c.mins ? `作業 <b class="num">${slHM(c.mins)}</b>` : '', c.lunch.length ? `お昼 <span class="num">${c.lunch.map(x => slSpan(x[0], x[1])).join('、')}</span>` : ''].filter(Boolean).join('・') + (c.miss ? '<b class="warn">・時刻が足りません</b>' : '');
const slBtns = c => { const b = (v, l, p) => `<button class="btn sm${p ? ' pri' : ''}" data-act="plog" data-v="${v}">${l}</button>`;
  return (c.state === 'on' ? b('we', '作業を終える') : c.state === 'lunch' ? b('ws', '再開する', 1) + b('we', '今日は終わる') : b('ws', c.state === 'end' ? '再開する' : '作業を始める', 1)) + b('lunch', 'お昼をここで食べた') + b('memo', 'メモ'); };
const slNote = x => x.k === 'lunch' ? 'お昼をここで食べた' : esc(x.txt || 'メモ');
function slCard() { const c = slCalc(slDay(Date.now())), L = c.rows.filter(x => !x.no).concat(c.notes.map(x => ({ ...x, lab: slNote(x) }))).sort((a, b) => a.at - b.at);
  return `<div class="gpl"><b>学校のログ</b>${c.rows.length ? `<span>${slSum(c)}</span>` : ''}
      <div class="row gplb">${slBtns(c)}</div>
      ${L.length ? `<div class="gpll">${L.slice(-6).map(x => `<span><b class="num">${slHm(x.at)}</b> ${x.lab}${x.est ? '（駅の記録から）' : ''}</span>`).join('')}</div>` : ''}
      <span class="gpla"><button class="lk slk" data-act="slOpen">記録を見る・直す</button>${slAuto() ? '' : '<button class="lk slk" data-act="slGuide">自動で残す設定</button>'}</span></div>`; }
// 学校にいないときも、今日の分を1行で見られるように。きのうの時刻が足りないときも出す
function slRow(row, n = new Date()) { if (!pass) return ''; geoRec(); try { slTake(); } catch (e) { }
  let pk = ''; try { pk = geoMode() && !niteOn(n) ? geoPlace(geoState()) : ''; } catch (e) { }
  const X = slIdx(), t = slDay(n.getTime()), c = slCalc(t, n.getTime(), X), y = addD(t, -1), cy = slCalc(y, n.getTime(), X), v = [];
  if (pk !== 'school' && c.rows.length) v.push(`${slSum(c)} <button class="lk slk" data-act="slOpen">直す</button>`);
  if (cy.miss) v.push(`<b class="warn">きのうの時刻が足りません</b> <button class="lk slk" data-act="slOpen" data-v="${y}">足す</button>`);
  return v.length ? row(IC.pin, '学校', v.join('<br>')) : ''; }
function slSheet(d) { const t = slDay(Date.now()); d = d && d <= t ? d : t; S.slD = d; const c = slCalc(d), src = x => x.src === 'me' ? '手で入れた' : x.est ? '駅の記録から' : x.src === 'dev' ? 'ホームを開いた時刻' : x.m ? `自動・直した（元は${slHm(x.at0)}）` : '自動';
  openSheet(`<h2>学校の記録<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div id="slBox">
  <div class="slnav"><button class="btn sm" data-act="slOpen" data-v="${addD(d, -1)}">前の日</button><b class="num">${d === t ? '今日 ' : ''}${md(d)}</b><button class="btn sm" data-act="slOpen" data-v="${addD(d, 1)}"${d >= t ? ' disabled' : ''}>次の日</button></div>
  <p class="slsum">${c.rows.length ? slSum(c) : 'この日の記録はありません'}</p>
  ${c.rows.map(x => x.no ? `<div class="slr no"><b class="warn">${x.lab}</b><span class="muted">下で足してください</span></div>` : `<div class="slr"><span><b>${x.lab}</b><small class="muted">${src(x)}</small></span><input type="time" value="${hhmm(x.at)}" data-sl="${esc(x.id)}" data-e="${x.est ? 'est' : x.src}" aria-label="${x.lab}の時刻"><button class="lk slk" data-act="slDel" data-id="${esc(x.id)}">消す</button></div>`).join('')}
  ${c.notes.map(x => `<div class="slr"><span><b>${slNote(x)}</b><small class="muted num">${slHm(x.at)}</small></span><button class="lk slk" data-act="slDel" data-id="${esc(x.id)}">消す</button></div>`).join('')}
  ${c.rows.some(x => !x.no) ? '<button class="btn sm slsv" data-act="slSave">直した時刻を保存</button>' : ''}
  <h3>足りない時刻を足す</h3>
  <div class="sladd"><select id="slK" aria-label="種類"><option value="ws">着いた・始めた</option><option value="we">離れた・終えた</option></select><input id="slT" type="time" aria-label="時刻"><button class="btn sm pri" data-act="slAdd">足す</button></div>
  ${c.hid.length ? `<p class="muted">消した自動の記録が${c.hid.length}件あります。<button class="lk slk" data-act="slBack">元に戻す</button></p>` : ''}
  <p class="muted slnote">11時〜15時に離れて戻ると「お昼」、ほかの時間は「離れた」になり、どちらも作業の時間に入れません。戻らなかった日は、最後に離れた時刻が作業終了です。</p>
  <button class="lk slk" data-act="slGuide">学校の自動記録の設定</button></div>`); }
function slGuide() { const step = (t, d) => `<li><b>${t}</b>${d ? `<div class="muted" style="margin-top:3px;line-height:1.7">${d}</div>` : ''}</li>`;
  openSheet(`<h2>学校の自動記録<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="guide slg">
  <p>${slAuto() ? '学校の到着・出発が届いています。設定は終わっています。' : '学校の到着・出発はまだ届いていません。iPhoneのショートカットで、次の設定を1回だけします。'}</p>
  <ol>
  ${step('「位置を送る」を複製する', 'ショートカットの一覧で「位置を送る」を長押しして「複製」。名前を <code>学校に着いた</code> にします。')}
  ${step('place を文字に変える', '複製した方を開き、「URLの内容を取得」の <code>place</code> の中身を消して、文字で <code>学校に到着</code> と打ちます。ほかの欄はそのままです。')}
  ${step('もう1つ作る', '「学校に着いた」を複製して、名前を <code>学校を出た</code>、<code>place</code> を <code>学校を出発</code> にします。')}
  ${step('到着のオートメーション', '「オートメーション」→「＋」→「到着」→ 場所に学校。丸は校舎が入る大きさにして、駅は入れません。時間は「いつでも」、「すぐに実行」。動かすのは「ショートカットを実行」→「学校に着いた」。')}
  ${step('出発のオートメーション', '同じように「出発」で作り、「学校を出た」を選びます。')}
  ${step('試す', '「学校に着いた」と「学校を出た」を続けて▶で動かし、この画面を開き直します。届いていれば、上に「届いています」と出ます。3分以内に続けて動かした分は、記録に数えません。')}
  </ol>
  <p class="muted" style="line-height:1.7">校舎のすぐ近くで食べた日は、iPhoneが「出発」に気づかず、お昼が残らないことがあります。そのときは「記録を見る・直す」で足せます。</p></div>`);
  if (pass && !slAuto() && geoMode()) geoRec(true).then(() => { if (slAuto() && !$('#sheet').classList.contains('hidden') && $('#sheetBody h2') && /自動記録/.test($('#sheetBody h2').textContent)) slGuide(); }).catch(() => { }); }
Object.assign(ACT, {
  slOpen: a => { slSheet(a.dataset.v); },
  slGuide: () => slGuide(),
  slAdd: () => { const v = $('#slT').value, k = $('#slK').value; if (!/^\d\d:\d\d$/.test(v)) { toast('時刻を入れてください'); return; } const at = slAt(S.slD, v); if (at > Date.now()) { toast('これからの時刻は入れられません'); return; }
    put('health', { id: 'plog:' + at.toString(36) + Math.random().toString(36).slice(2, 5), t: 'plog', d: S.slD, at, pl: 'school', k, txt: '' }); toast('足しました'); slSheet(S.slD); geoPaint(); },
  slDel: a => { const id = a.dataset.id; if (!confirm('この記録を消しますか？')) return; if (/^gate:/.test(id)) put('health', { id: 'gfix:' + id, t: 'gfix', x: 1 }); else del('health', id); toast('消しました'); slSheet(S.slD); geoPaint(); },
  slSave: () => { const L = $$('#slBox [data-sl]').filter(t => t.value !== t.defaultValue); if (!L.length) { toast('変わった時刻はありません'); return; }
    if (L.some(t => !/^\d\d:\d\d$/.test(t.value) || slAt(S.slD, t.value) > Date.now())) { toast('時刻を確かめてください（これからの時刻は入れられません）'); return; }
    L.forEach(t => { const id = t.dataset.sl, at = slAt(S.slD, t.value);
      if (t.dataset.e === 'est') put('health', { id: 'plog:' + at.toString(36) + Math.random().toString(36).slice(2, 5), t: 'plog', d: S.slD, at, pl: 'school', k: 'we', txt: '' });
      else if (/^gate:/.test(id)) put('health', { id: 'gfix:' + id, t: 'gfix', at }); else { const r = get('health', id); if (r) put('health', { ...r, at, d: S.slD }); } });
    toast('時刻を直しました'); slSheet(S.slD); geoPaint(); },
  slBack: () => { slCalc(S.slD).hid.forEach(x => del('health', 'gfix:' + x.id)); toast('元に戻しました'); slSheet(S.slD); geoPaint(); },
});
function geoPlaceHtml(k, n = new Date()) {
  const t = ymd(n), nowM = n.getHours() * 60 + n.getMinutes(); let p = null; try { p = depTarget(n); } catch (e) { }
  const dd = p ? (p.d === t ? '今日' : p.d === addD(t, 1) ? `明日（${mdS(p.d)}）` : md(p.d)) : '';
  if (k === 'home') { if (!p) return ''; const nn = depNone(p);
    return `<div class="gpl"><b>${dd}の電車</b>${p.tr ? `<span><b class="num">${tmJp(p.tr)}</b>の電車・家を出る <b class="num">${tmJp(p.leave)}</b>${p.ev ? `（${tmJp(p.evTm)}の予定へ）` : ''}</span>` : nn ? `<span>電車を使わない予定</span>` : `<span>まだ決まっていません</span><button class="lk slk" data-act="depOpen" data-v="${p.d}">電車を入れる</button>`}</div>`; }
  if (k === 'oyama') { const tr = pass ? trSum() : null, m = p && p.d === t && p.tr ? tmMin(p.tr) - nowM : null;
    return `<div class="gpl"><b>乗る電車</b>${m != null ? `<span><b class="num">${tmJp(p.tr)}</b>${m >= 0 ? `（あと${m}分）` : `（${-m}分前に出ています）`}${p.dest ? '・' + esc(p.dest) : ''}</span>` : '<span>今日の電車は決まっていません</span>'}${tr ? `<small class="muted">${esc(tr.tx)}</small>` : ''}<a class="lk slk" href="${NORIKAE_URL}" target="_blank" rel="noopener">乗り換えで見る</a></div>`; }
  if (k === 'ocha') { const tr = pass ? trSum() : null;
    return `<div class="gpl"><b>小山へ帰る電車</b><span>時刻は乗り換えアプリで見られます</span>${tr ? `<small class="muted">${esc(tr.tx)}</small>` : ''}<a class="lk slk" href="${NORIKAE_URL}" target="_blank" rel="noopener">乗り換えを開く（御茶ノ水→小山）</a></div>`; }
  if (k === 'school') return slCard();
  return '';
}
function geoCheck(st, n = new Date()) {
  const t = ymd(n), nowM = n.getHours() * 60 + n.getMinutes(), L = []; let p = null; try { p = depTarget(n); } catch (e) { }
  const ev = DL && DL.day === t ? (DL.ev || []).filter(e => e.d === t && tmOk(e.tm) && tmMin(e.tm) > nowM && !evRemote(e)).sort((a, b) => a.tm.localeCompare(b.tm))[0] : null;
  const H = STA['小山'], D = STA['御茶ノ水'], tot = geoKm(H[0], H[1], D[0], D[1]), ride = depRide();
  if (st.moving) {
    const toT = st.dir >= 0, rem = toT ? geoKm(st.lat, st.lng, D[0], D[1]) : geoKm(st.lat, st.lng, H[0], H[1]), eta = nowM + Math.round(rem / tot * ride);
    L.push({ k: 'ride', t: `電車で移動中らしい（${st.nr.n}駅付近）・${toT ? '御茶ノ水' : '小山'}に着く目安 ${tmJp(minTm(eta % 1440))}` });
    if (ev && toT && GEO_SCH.test((ev.t || '') + ' ' + (ev.loc || ''))) { const ok = eta + DEP_EARLY <= tmMin(ev.tm); L.push({ k: ok ? 'ok' : 'bad', t: ok ? `${tmJp(ev.tm)}の「${String(ev.t).slice(0, 16)}」に間に合いそうです` : `${tmJp(ev.tm)}の「${String(ev.t).slice(0, 16)}」に遅れるかもしれません（着く目安 ${tmJp(minTm(eta % 1440))}）` }); }
    else if (p && p.d === t && p.tr && tmMin(p.tr) > nowM + 10 && st.dir >= 0) L.push({ k: 'warn', t: `予定の電車（${tmJp(p.tr)}）より前に移動しています` });
  } else if (st.nr.d <= 0.8) {
    L.push({ k: 'here', t: `${st.nr.n}駅の近く（約${Math.max(10, Math.round(st.nr.d * 100) * 10)}m）` });
    if (p && p.d === t && p.tr && st.nr.n === '小山') { const m = tmMin(p.tr) - nowM; if (m >= -2) L.push({ k: 'okT', t: `${tmJp(p.tr)}の電車まであと${Math.max(0, m)}分` }); else if (m > -60) L.push({ k: 'warn', t: `${tmJp(p.tr)}の電車の時刻を${-m}分過ぎています。次の電車を「乗り換え」で確かめられます` }); }
    if (ev && st.nr.n === '御茶ノ水' && GEO_SCH.test((ev.t || '') + ' ' + (ev.loc || ''))) L.push({ k: 'ok', t: `${tmJp(ev.tm)}の「${String(ev.t).slice(0, 16)}」の場所の近くです` });
  } else {
    L.push({ k: 'away', t: `いちばん近い駅は${st.nr.n}（約${st.nr.d < 10 ? st.nr.d.toFixed(1) : Math.round(st.nr.d)}km）` });
    if (p && p.d === t && p.tr && tmOk(p.leave)) { const m = tmMin(p.leave) - nowM; if (m >= 0 && m <= 30) L.push({ k: 'warn', t: `家を出る時刻（${tmJp(p.leave)}）まであと${m}分` }); else if (m < 0 && tmMin(p.tr) > nowM) L.push({ k: 'bad', t: `家を出る時刻（${tmJp(p.leave)}）を過ぎています。${tmJp(p.tr)}の電車に間に合うか確かめてください` }); }
  }
  return L;
}
function geoRow(row) {
  const m = geoMode(); if (!pass) return '';
  if (!m) return row(IC.pin, 'いま', `<button class="lk" data-act="geoOn">位置で予定とのずれを確かめる</button>`);
  if (m === 'on') geoGet(); geoRec();
  const st = geoState(), why = GEO.err === 'deny' ? 'この端末で位置の使用が許可されていません（iPhoneの設定 → プライバシー → 位置情報 から変えられます）' : GEO.err === 'timeout' ? '位置を時間内に取れませんでした' : GEO.err ? '位置を取れませんでした' : GEO.recErr === 'deploy' ? 'ショートカットの記録を読むには、PCでApps Scriptの更新が必要です' : '';
  if (!st) return row(IC.pin, 'いま', `<span class="muted">${GEO.busy || GEO.rq ? '位置を確かめています…' : why || (m === 'sc' ? 'ショートカットからの記録はまだありません' : '位置はまだありません')}</span> <button class="lk" data-act="geoNow">もう一度</button>`);
  const pk = geoPlace(st), L = geoCheck(st).filter(x => !pk || (x.k !== 'here' && x.k !== 'away' && !(pk === 'oyama' && x.k === 'okT'))), cls = L.some(x => x.k === 'bad') ? 'bad' : '';
  if (pk) L.unshift({ k: 'here', t: `${GEO_PL[pk][0]}にいます` });
  const pl = String(st.place || '').replace(/(に|を)?(到着|出発|着いた|出た)$/, '').trim(), src = st.src === 'sc' ? `ショートカット・${pl ? esc(pl) + (st.ev === 'leave' ? 'を出た' : st.ev === 'arrive' ? 'に着いた' : '') : ''} ${hhmm(st.at)}` : `この端末 ${hhmm(st.at)}${st.acc > 300 ? `・精度 約${Math.round(st.acc / 100) / 10}km` : ''}`;
  return row(IC.pin, 'いま', L.map(x => x.k === 'bad' ? `<b class="bad">${esc(x.t)}</b>` : x.k === 'warn' ? `<b class="warn">${esc(x.t)}</b>` : esc(x.t)).join('<br>') + `<small class="muted geos">（${src}）<button class="lk" data-act="geoNow">更新</button> <button class="lk" data-act="geoGuide">設定</button></small>` + (pk ? geoPlaceHtml(pk) : ''), '', cls);
}
function geoGuide() {
  const m = geoMode(), step = (t, d) => `<li><b>${t}</b>${d ? `<div class="muted" style="margin-top:3px;line-height:1.7">${d}</div>` : ''}</li>`;
  openSheet(`<h2>いまどこ（位置で確かめる）<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>
  <div class="guide">
  <p>ホームを開いたときにスマホの位置を見て、近くの駅や電車で移動中かを出し、今日の予定・次の出発と合っているかを確かめます。位置はこの端末と、自分のApps Scriptにだけ保存します（ほかへは送りません）。Webのアプリなので、閉じているあいだは位置を取りません。閉じていても残したいときは、下のショートカットを使います。</p>
  <div class="chips" style="margin:6px 0 10px">${[['on', 'この端末の位置＋ショートカット'], ['sc', 'ショートカットの記録だけ'], ['', '使わない']].map(([k, l]) => `<button class="chip${m === k ? ' on' : ''}" data-act="geoMode" data-v="${k}">${l}</button>`).join('')}</div>
  <h3>自宅と学校の位置</h3>
  <p class="muted" style="line-height:1.7">その場所にいるときに押すと、いまの位置を登録します（住所は使いません）。登録すると、自宅では次の電車、学校では作業やお昼のログを出します。小山駅・御茶ノ水駅は登録しなくても分かります。</p>
  ${['home', 'school'].map(k => { const r = get('health', 'geop:' + k); return `<div class="row gpreg"><b>${GEO_PL[k][0]}</b><span class="muted">${r ? `登録済み（${md(ymd(new Date(r.at || Date.now())))}）` : 'まだ登録していません'}</span><button class="btn sm${r ? '' : ' pri'}" data-act="geoSetPl" data-v="${k}">いまの位置を${GEO_PL[k][0]}にする</button>${r ? `<button class="lk" data-act="geoDelPl" data-v="${k}">消す</button>` : ''}</div>`; }).join('')}
  <h3>学校の作業を自動で残す</h3>
  <p class="muted" style="line-height:1.7">学校に着いた・出たで、開始・お昼・再開・終了が自動で残ります。</p>
  <button class="btn sm" data-act="slGuide">学校の自動記録を設定する</button>
  <h3>ショートカットで、駅に着いた・出たを送る</h3>
  <p class="muted" style="line-height:1.7">送り先（運行情報・ヘルスケアと同じ）</p>
  <div class="cp"><input id="hkUrl" readonly value="${esc(API_URL)}"><button class="btn sm pri" data-act="copyUrl">コピー</button></div>
  <ol>
  ${step('1. ショートカットを作る（名前：位置を送る）', '「現在地を取得」→「位置情報の詳細を取得」で「緯度」→「変数を設定」名前 <code>lat</code>。もう一度「位置情報の詳細を取得」で「経度」→ 名前 <code>lng</code>。')}
  ${step('2. 「URLの内容を取得」', 'URLに上の送り先を貼る。方法「POST」、本文を要求「JSON」。フィールド（すべてテキスト）：<br><code>action</code> = <code>locIn</code><br><code>pass</code> = ホームのパスワード<br><code>lat</code> = 変数 lat<br><code>lng</code> = 変数 lng<br><code>ev</code> = ショートカットの入力<br><code>place</code> = ショートカットの入力')}
  ${step('3. オートメーションを作る', 'ショートカット App →「オートメーション」→「＋」→「到着」→ 場所に「小山駅」、<b>「すぐに実行」</b>→「次へ」→「新規空白オートメーション」。「テキスト」アクションに <code>小山駅に到着</code> と入れ、続けて「ショートカットを実行」で「位置を送る」を選び、入力をそのテキストにする。「出発」でも同じように作り、テキストを <code>小山駅を出発</code> にする。御茶ノ水駅など、よく使う駅でも同じように作る。')}
  ${step('（自宅も）', '「到着」「出発」の場所に自宅（地図でピンを置く）を選び、テキストを <code>自宅に到着</code>・<code>自宅を出発</code> にする。')}
  ${step('4. 一度手で実行する', '作ったショートカットをタップ。位置の許可が出たら「許可」。このシートを閉じて、今日のまとめの「いま」に出れば完了です（Apps Scriptの更新が済んでいる必要があります）。')}
  </ol>
  <p class="muted" style="line-height:1.7">パスワードはショートカットの中に保存されるので、ショートカットを人に共有しないでください。Apps Scriptに残るのは最新40件です。</p>
  <div class="row" style="gap:8px;margin-top:8px"><button class="btn sm" data-act="geoClear">この端末とApps Scriptの位置の記録を消す</button></div>
  </div>`);
}
Object.assign(ACT, {
  geoSetPl: a => { const k = a.dataset.v; if (!GEO_PL[k]) return; const f = GEO.fix; if (!f || Date.now() - f.at > 10 * 60e3) { if (geoMode() !== 'on') { try { localStorage.setItem('hm_geo', 'on'); } catch (e) { } } GEO.err = ''; geoGet(true); toast('いまの位置を取っています。取れたらもう一度押してください'); return; }
    if (f.acc > 200) { toast(`位置の精度が約${f.acc}mと粗いので、もう少し待ってから押してください`); geoGet(true); return; }
    put('health', { id: 'geop:' + k, t: 'geop', lat: f.lat, lng: f.lng, at: Date.now() }); toast(`いまの位置を${GEO_PL[k][0]}にしました`); geoGuide(); geoPaint(); },
  geoDelPl: a => { const k = a.dataset.v; if (!confirm(`${GEO_PL[k][0]}の位置を消しますか？`)) return; del('health', 'geop:' + k); geoGuide(); geoPaint(); },
  plog: a => { const k = a.dataset.v; let txt = ''; if (k === 'memo') { txt = (prompt('学校のメモ（例：研究室で実験）') || '').trim().slice(0, 60); if (!txt) return; }
    const now = Date.now(); put('health', { id: 'plog:' + now.toString(36), t: 'plog', d: slDay(now), at: now, pl: 'school', k, txt }); toast(k === 'ws' ? '作業を始めた時刻を残しました' : k === 'we' ? '作業を終えた時刻を残しました' : k === 'lunch' ? 'お昼をここで食べた、を残しました' : 'メモを残しました'); geoPaint(); if (S.slD && !$('#sheet').classList.contains('hidden') && $('#slBox')) slSheet(S.slD); },
  geoOn: () => { try { localStorage.setItem('hm_geo', 'on'); } catch (e) { } GEO.err = ''; geoGet(true); geoRec(true); geoPaint(); toast('位置を確かめます（はじめは許可の確認が出ます）'); },
  geoNow: () => { GEO.err = ''; geoGet(true); geoRec(true); geoPaint(); },
  geoGuide: () => geoGuide(),
  geoMode: a => { const v = a.dataset.v; try { if (v) localStorage.setItem('hm_geo', v); else localStorage.removeItem('hm_geo'); } catch (e) { } if (v === 'on') geoGet(true); if (v) geoRec(true); geoGuide(); geoPaint(); },
  geoClear: async () => { if (!confirm('この端末とApps Scriptに残っている位置の記録を消しますか？')) return; GEO.fix = GEO.prev = null; GEO.rec = []; try { localStorage.removeItem('hm_geo_fix'); localStorage.removeItem('hm_geo_prev'); } catch (e) { }
    try { if (pass) await api('locClear'); toast('位置の記録を消しました'); } catch (e) { toast(/unknown action/.test(e.message || '') ? 'この端末の記録は消しました。Apps Scriptの分は、PCでの更新のあとに消せます' : '消せませんでした：' + e.message); } geoGuide(); geoPaint(); },
});
function grkTodRow(row, n = new Date()) {
  if (pass && !GJ.busy && Date.now() - GJ.hAt > 30 * 60e3) setTimeout(() => { if (!GJ.busy) gjRun(); }, 1500);   // 20261222c デスクを開かなくても、過去の朝レポートの答え合わせを進める
  let rs = [], sh = []; try { rs = grkRecsD(); } catch (e) { } try { sh = sellHits(false); } catch (e) { } if (!rs.length && !sh.length) return '';
  const t = ymd(n), late = n.getHours() * 60 + n.getMinutes() >= 8 * 60 + 30 && n.getHours() < 21 && !rs.some(r => r.d === t);
  let y = null; try { y = gjSaved().find(x => x.d < t && x.d >= addD(t, -2)); } catch (e) { }
  const f = y ? y.rows.filter(x => /^(tp|sl|end)$/.test(x.k)) : [], ok = f.filter(gjOk).length;
  const v = [sh.length ? `<b class="warn">売りの線に届いた：${sh.map(x => `${esc(x.p.s)}（${x.st.k === 'tp' ? '利確' : '損切り'}）`).join('・')}</b>` : '', late ? '<b class="warn">今朝のレポートがまだ届いていません</b>' : '', f.length ? `${y.d === addD(t, -1) ? '昨日' : mdS(y.d)}の判定：${f.length}件中${ok}件が判定どおり${(() => { try { const n = gjSaved().reduce((a, x) => a + x.rows.filter(z => /^(tp|sl|end)$/.test(z.k)).length, 0); return n < 30 ? `<small class="muted">（これまで${n}件・まだ参考程度）</small>` : ''; } catch (e) { return ''; } })()}` : ''].filter(Boolean).join('<br>');
  return v ? row(IC.chart || IC.list, 'Grok', v, '#desk', '', '') : '';
}
function scDueRow() { const l = scDueList(); if (!l.length) return '';
  return `<button class="tdr" data-act="deskDue" data-v="${esc(l[0].co)}">${IC.pulse}<span class="tdk">振り返り</span><span class="tdv">期限が来た仮説 ${l.length}件<small class="muted tdt">${esc(l[0].nm || '')}</small></span>${IC.right}</button>`; }
/* リプレイ練習：先の20日を隠して仮説を書き、＋5日ずつ見せて答え合わせする */
function rpCut(id, xs) { return S.rp && S.rp.co === id && xs.length >= 60 ? xs.slice(0, xs.length - 20 + Math.min(20, S.rp.show || 0)) : xs; }
function rpBar(id, xsA, xs) {
  if (xsA.length < 60) return '';
  if (!(S.rp && S.rp.co === id)) return `<div class="row rpb0"><button class="btn sm" data-act="rpGo" data-v="${esc(id)}">${IC.pulse}リプレイ練習（先の20日を隠す）</button></div>`;
  const hid = xsA.length - xs.length;
  return `<div class="rpb"><div><b>リプレイ練習中</b><span class="muted"> · ${mdS(xs[xs.length - 1].d)}まで表示${hid ? `、先の${hid}日分を隠しています` : '、全部見えました'}</span></div>
    <p class="muted dks">先を見ずに仮説を書いて記録し、日を進めて答え合わせします。スコア・チャート・答え合わせは見えている日までの値で計算します。</p>
    <div class="row" style="gap:6px;flex-wrap:wrap">${hid ? '<button class="btn sm" data-act="rpAdv" data-v="5">＋5日</button><button class="btn sm" data-act="rpAdv" data-v="10">＋10日</button><button class="btn sm" data-act="rpAdv" data-v="20">最後まで</button>' : ''}<button class="btn sm" data-act="rpEnd">やめる</button></div></div>`;
}
function scJudge(r, xs, real) {
  if (!!r.real !== !!real) return { t: `記録したときは${r.real ? '実データ' : '架空値'}だったので、いまの値では答え合わせできません。`, k: 'na' };
  const af = xs.filter(x => x.d > r.d), up = r.dir !== 'down'; if (!af.length) return { t: '記録した日のあとの値がまだありません。', k: 'wait' };
  const hit = af.find(x => up ? x.c >= r.tp || x.c <= r.sl : x.c <= r.tp || x.c >= r.sl), now = af[af.length - 1].c, mv = now / r.ent - 1, ok = up ? now > r.ent : now < r.ent;
  const h = hit ? ((up ? hit.c >= r.tp : hit.c <= r.tp) ? `利確の値に届いた（${mdS(hit.d)}）` : `損切りの値に届いた（${mdS(hit.d)}）`) : 'どちらの値にもまだ届いていない';
  return { t: `${h} · いま ${now.toLocaleString()}円（入る値から ${(mv * 100).toFixed(1)}%）· 予想は${ok ? '当たり' : '外れ'}`, k: hit ? ((up ? hit.c >= r.tp : hit.c <= r.tp) ? 'tp' : 'sl') : 'open', ok };
}
function dkScen(c, xs, real, e) {
  if (!c || c.id === 'demo') return '';
  if (!pass) return `<div class="card"><div class="pad"><div class="dkh"><b>学習用シナリオ（自分の仮説）</b></div><p class="muted dks">ログインすると、自分の仮説を書いて答え合わせできます。</p></div></div>`;
  const f = scForm(c, e), rs = scRecs(c.id), js = rs.map(r => [r, scJudge(r, xs, real)]), dn = js.filter(([, j]) => j.k === 'tp' || j.k === 'sl' || j.k === 'open');
  const F = S.scF || 'all', jv = js.filter(([r]) => F === 'open' ? !r.rev : F === 'done' ? !!r.rev : true), td = today();
  const sum = rs.length ? `記録 ${rs.length}件 · 答え合わせできた ${dn.length}件${dn.length ? `（当たり ${dn.filter(([, j]) => j.ok).length}・利確の値に到達 ${dn.filter(([, j]) => j.k === 'tp').length}・損切りの値に到達 ${dn.filter(([, j]) => j.k === 'sl').length}）` : ''}` : '';
  return `<div class="card scc"><div class="pad"><div class="dkh"><b>学習用シナリオ（自分の仮説）</b>${real ? srcB('real', '実データで答え合わせ') : srcB('sim', '架空値で練習')}</div>
    <p class="muted dks">システムからの売買の合図や目標値は出しません。自分で仮説を書くと、損益の比を計算し、あとで${real ? '本物の値' : '架空の値'}と答え合わせします。注文はしません。</p>
    <div class="chips" style="margin:6px 0">${[['up', '上がる'], ['down', '下がる']].map(([k, t]) => `<button class="chip${f.dir === k ? ' on' : ''}" data-act="scSet" data-k="dir" data-v="${k}">${t}と予想</button>`).join('')}${['短期', '中期'].map(t => `<button class="chip${f.hz === t ? ' on' : ''}" data-act="scSet" data-k="hz" data-v="${t}">${t}</button>`).join('')}</div>
    <div class="scin"><label><span>入る値（円）</span><input id="scEnt" type="number" inputmode="decimal" value="${esc(f.ent)}"></label><label><span>利確（円）</span><input id="scTp" type="number" inputmode="decimal" value="${esc(f.tp)}"></label><label><span>損切り（円）</span><input id="scSl" type="number" inputmode="decimal" value="${esc(f.sl)}"></label></div>
    <p class="dks" id="scCalc">${scCalc()}</p>
    <div class="muted dks">重視した軸</div><div class="chips" style="margin:4px 0">${DK_W.map(w => `<button class="chip${f.ax.includes(w[0]) ? ' on' : ''}" data-act="scAx" data-v="${w[0]}">${w[0]} ${e.ax.find(a => a[0] === w[0])[1]}</button>`).join('')}</div>
    <div class="muted dks">材料への市場の反応</div><div class="chips" style="margin:4px 0">${SC_REACT.map(t => `<button class="chip${f.react === t ? ' on' : ''}" data-act="scSet" data-k="react" data-v="${t}">${t}</button>`).join('')}</div>
    <label class="f"><span>根拠（なぜその値にしたか）</span><textarea id="scWhy" rows="2" maxlength="300" placeholder="例：決算の好材料に対して出来高が増えたのに、まだ25日線の近く">${esc(f.why)}</textarea></label>
    <div class="row" style="margin-top:6px;gap:6px;flex-wrap:wrap"><button class="btn pri sm" data-act="scSave">${IC.check}仮説を記録する</button><button class="btn sm" data-act="scEx">記入例を見る（保存しない）</button></div>
    <p class="muted dks">記録すると、その時の5つの軸の値・総合・振り返りの期限（短期は7日後、中期は28日後）も一緒に残します。</p>
    ${rs.length ? `<div class="dkh" style="margin-top:12px"><b>答え合わせ</b><span class="muted">${esc(sum)}</span></div>
    <div class="chips" style="margin:4px 0">${[['all', 'すべて', js.length], ['open', '未検証', js.filter(([r]) => !r.rev).length], ['done', '検証済み', js.filter(([r]) => r.rev).length]].map(([k, t, n]) => `<button class="chip${F === k ? ' on' : ''}" data-act="scF" data-v="${k}">${t} ${n}</button>`).join('')}</div>
    ${jv.length ? '' : '<p class="muted dks">この絞り込みに当てはまる仮説はありません。</p>'}${jv.slice(0, 8).map(([r, j]) => `<div class="scr">
      <div><b>${mdS(r.d)} ${r.dir === 'down' ? '下がる' : '上がる'}予想</b><span class="muted num"> · 入る値 ${(+r.ent).toLocaleString()} · 利確 ${(+r.tp).toLocaleString()} · 損切り ${(+r.sl).toLocaleString()} · ${esc(r.hz || '')}</span></div>
      <div class="muted dks">${r.rp ? '<span class="cobadge">リプレイ練習</span> ' : ''}${r.axv ? `記録時の5軸：${DK_W.map((w, i) => w[0] + ' ' + r.axv[i]).join('・')}（総合 ${r.sc}）· ` : ''}振り返り期限 ${mdS(scDue(r))}${!r.rev && !r.rp && scDue(r) <= td ? ' <b class="scdue">期限が来ました</b>' : ''}${r.rev ? ' · 検証済み' : ''}</div>
      ${(r.ax || []).length || r.react ? `<div class="muted dks">重視：${esc((r.ax || []).join('・') || '—')}${r.react ? ' · 反応：' + esc(r.react) : ''}</div>` : ''}${r.why ? `<div class="dks">根拠：${esc(r.why)}</div>` : ''}
      <div class="dks scj scj-${j.k}">${esc(j.t)}</div>
      <label class="f"><span>振り返り（当たった・外れた理由）</span><textarea data-rev="${esc(r.id)}" rows="2" maxlength="300">${esc(r.rev || '')}</textarea></label>
      <div class="row" style="gap:6px"><button class="btn sm" data-act="scRev" data-id="${esc(r.id)}">振り返りを保存</button><button class="lnk" data-act="scDel" data-id="${esc(r.id)}">消す</button></div></div>`).join('')}` : ''}</div></div>`;
}
VIEWS.desk = () => {
  const unl = coAll().filter(coUnl), cs = coAll().filter(x => !coUnl(x)), id = S.deskId && (S.deskId === 'demo' || (get('health', S.deskId) && !coUnl(get('health', S.deskId)))) ? S.deskId : (cs[0] ? cs[0].id : 'demo');
  const c = id === 'demo' ? { id: 'demo', nm: 'サンプル銘柄' } : get('health', id);
  if (pass && Date.now() - (BBS.got || 0) > 10 * 60e3) setTimeout(() => loadBbs(), 0);
  const jq = c.id === 'demo' ? { st: 'demo' } : jpqGet(c), real = jq.st === 'ok' && jq.d && (jq.d.xs || []).length >= 30;
  const xsA = real ? dkInd(jq.d.xs.map(x => ({ d: x.d, c: +x.c, v: +x.v || 0 }))) : dkSim(c.id === 'demo' ? 'demo' : (c.code || c.nm)), xs = rpCut(c.id, xsA), e = dkEval(xs), ch = e.last.c - e.prev.c;
  const why = { demo: 'サンプル銘柄はシミュレーションです。', nocode: '会社図鑑に証券コード（4けた）がないので、シミュレーションです。', login: 'ログインすると本物の株価を読みにいきます。いまはシミュレーションです。', wait: '本物の株価を問い合わせています（12秒まで）。いまは架空の数字です。', nolink: '実株価未接続・架空値のみです（Apps Scriptから12秒返事がありませんでした）。返事が届いたら本物の日足に切り替わります。', deploy: '日本株の本物の株価は、PCでApps Scriptを更新すると出ます（git pull → gas\\deploy.ps1）。いまはシミュレーションです。', err: '本物の株価が取れませんでした（' + esc(jq.err || '') + '）。いまはシミュレーションです。' }[jq.st] || '';
  return hd('トレーディングデスク') + `<div class="page">${heroX('TRADING DESK', 'トレーディングデスク', `memecoinは実データ・日本株は${real ? '本物の日足（約20分遅れ）' : '架空値の練習'}。見るだけで、注文はしません`)}
  ${dkSimTop(real)}
  <div id="dkMkt">${dkLive()}</div>
  <div id="sellBox">${sellHtml()}</div>
  <div id="dkAi">${dkGrk3()}</div>
  <div class="sec dkjp"><h3>日本株の練習：${esc(c.nm)}${c.hold ? '<span class="cobadge pubx">保有中</span>' : ''}</h3>${real ? srcB('real', '本物の日足') : srcB('sim', 'SIMULATION・架空値')}</div>
  <div class="chips" style="margin:8px 0 2px">${[...cs.map(x => [x.id, x.nm]), ['demo', 'サンプル銘柄']].map(([k, n]) => `<button class="chip${k === id ? ' on' : ''}" data-act="deskPick" data-v="${esc(k)}">${esc(n)}</button>`).join('')}</div>
  <div class="dkwarn">${real ? `${esc(c.nm)}（${esc(jq.d.code)}）の本物の日足です。Yahoo!ファイナンスの公開データを${esc(new Date(jq.at).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' }))}に読みました（データを読んだ時刻。約20分遅れ）。値の基準は${mdS(e.last.d)}の終値です。${jpNote(e.last.d)}スコア・シグナルはこの値からの機械的な計算で、売買の助言ではありません。` : `練習用の表示です。${why}価格・出来高・シグナルは会社名から作った架空の数字で、売買の判断には使えません。`}</div>
  <div class="card"><div class="pad dktop">${dkRing(e.sc, e.sig)}<div class="dkq"><div class="muted">終値（${mdS(e.last.d)}）${real ? srcB('real', '実データ') : srcB('sim', '架空値')}</div><div class="dkp num">${e.last.c.toLocaleString()}</div>
    <div class="num" style="color:${ch >= 0 ? 'var(--g2)' : 'var(--red)'}">${ch >= 0 ? '+' : ''}${ch.toLocaleString()}（${(ch / e.prev.c * 100).toFixed(2)}%）</div>
    <div class="muted dks">20日で ${(e.ret20 * 100).toFixed(1)}% · RSI ${Math.round(e.last.rsi)}</div><div class="muted dks">左の輪は学習用スコアで、売買の合図ではありません。</div></div></div></div>
  <div class="card"><div class="pad"><div class="dkh">${IC.pulse}<b>チャート（直近60日）</b>${real ? srcB('real', 'Yahoo!ファイナンス ' + new Date(jq.at).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })) : srcB('sim', '架空値')}</div>${dkChart(xs, !real)}${rpBar(c.id, xsA, xs)}</div></div>
  <div class="card"><div class="pad"><div class="dkh"><b>レーダー</b><span class="muted">0〜100・どの軸も高いほど良い向き</span></div>${dkRadar(e.ax)}${dkBasis(e, real, real ? jq.at : 0)}</div></div>
  ${dkCoInfo(c, xs, real)}
  ${dkScen(c, xs, real, e)}
  <div class="card"><div class="pad"><div class="dkh"><b>ログ</b><span class="muted">新しい順</span></div>${e.log.length ? e.log.map(l => `<div class="dklog"><span class="num muted">${mdS(l[0])}</span><span class="dkdot" style="background:${l[2] > 0 ? 'var(--g2)' : l[2] < 0 ? 'var(--red)' : 'var(--warn)'}"></span><span>${esc(l[1])}</span></div>`).join('') : '<p class="muted">まだ目立った動きはありません。</p>'}</div></div>
  ${dkBbs(c)}
  ${dkHist()}
  <details class="card dkmore"><summary>${IC.inbox}<b>詳細・履歴</b><span class="muted">Grokのページ・朝レポート・競馬</span></summary><div class="pad">
    <p class="muted dks">「自動更新」はMY HOMEの中のHTML版で、本物の価格を1分ごとに読み直します。Grokの中のページ（手動の更新ボタン付き）は「Grokで開く」から見られます（Grokにログインしているブラウザで開いてください）。</p>
    <div class="row" style="margin-top:8px;flex-wrap:wrap;gap:6px"><a class="btn sm lime" href="#kovn">${IC.pulse}クロ Overnight（自動更新）</a><a class="btn sm lime" href="#kdesk">${IC.pulse}クロ TRADING DESK（自動更新）</a><a class="btn sm" href="${GROK_KURO}" target="_blank" rel="noopener">${IC.ext}Grokで開く</a><a class="btn sm" href="#grok">${IC.inbox}Grok朝レポート</a><a class="btn sm lime" href="#grsim">${IC.chart}Grok予想シミュレーター</a><a class="btn sm" href="#keiba">${IC.flag}競馬予想ノート</a></div></div></details>
  ${unl.length ? `<p class="muted" style="margin:10px 16px;line-height:1.6">非上場の会社（${unl.slice(0, 3).map(x => esc(x.nm)).join('・')}${unl.length > 3 ? ' など' : ''}）は株価がないので、デスクには出しません。会社図鑑で見られます。</p>` : ''}
  ${cs.length ? '' : `<p class="muted" style="margin:10px 16px">会社図鑑に会社を入れると、その会社の名前でシミュレーションします。</p><div class="row" style="margin:0 16px"><a class="btn" href="#co">${IC.bldg}会社図鑑へ</a></div>`}</div>`;
};
Object.assign(ACT, {
  coEdit: a => coSheet(a.dataset.id),
  coG: a => { S.cog = a.dataset.v || ''; render(); },
  coBulk: () => coBulkSheet(),
  coSave: a => {
    const nm = ($('#cNm').value || '').trim().slice(0, 40); if (!nm) { toast('会社名を入れてください'); $('#cNm').focus(); return; }
    const u = ($('#cUrl').value || '').trim(); if (u && !/^https?:\/\/[^\s]+$/.test(u)) { toast('サイトは https:// ではじめてください'); return; }
    const old = (a.dataset.id && get('health', a.dataset.id)) || {};
    put('health', { ...old, id: old.id || 'co:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: 'co', nm, code: ($('#cCd').value || '').trim().slice(0, 12), ind: coInds().includes($('#cInd').value) ? $('#cInd').value : 'その他', hold: $('#cHold').checked ? 1 : 0, unl: $('#cUnl') && $('#cUnl').checked ? 1 : 0, url: u.slice(0, 300), at: old.at || Date.now(),
      ...(() => { const m = ($('#cMemo').value || '').trim().slice(0, 600); return m === (old.memo || '') ? { memo: m } : { memo: m, src: 'me', srcAt: Date.now(), fact: '', interp: '', kind: '', idate: '', surl: '' }; })() });
    closeSheet(); toast(`${nm} を保存しました`); render();
  },
  coDel: a => { const c = get('health', a.dataset.id); if (!c || !confirm(`${c.nm} を会社図鑑から消しますか？`)) return; del('health', c.id); closeSheet(); render(); },
  coBulkSave: () => { const n = coImport($('#coBk').value, 0, S.coSrc || 'paste'); closeSheet(); toast(n ? `${n}社を取りこみました` : '取りこめる行がありませんでした'); render(); },
  coGrok: a => coGrokSheet(a.dataset.nm || ''),
  coGrokQ: () => { S.coGq = ($('#cgQ') || {}).value || ''; const t = coGrokPrompt(S.coGq), b = $('#cgP'); if (b) b.value = t;
    (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Grokへの頼み方をコピーしました。Grokに貼って送ってください'), () => { if (b) { b.select(); } toast('下の文を選んだので、コピーしてGrokに貼ってください'); }); },
  coPickAll: () => { const n = coImport(CO_PICK.map(r => [r[0], r[1], r[2], '', r[3], r[4]].join(' | ')).join('\n'), 1, 'grok', Date.parse('2026-12-18T00:00:00+09:00')); toast(n ? `${n}社を図鑑に入れました` : 'もう全部入っています'); render(); },
  coPick1: a => { const r = CO_PICK[+a.dataset.i]; if (!r) return; coImport([r[0], r[1], r[2], '', r[3], r[4]].join(' | '), 1, 'grok', Date.parse('2026-12-18T00:00:00+09:00')); toast(`${r[0]}を図鑑に入れました`); render(); },
  deskOpen: a => { S.deskId = a.dataset.id; closeSheet(); location.hash = 'desk'; },
  deskPick: a => { S.deskId = a.dataset.v; render(); },
  lvRetry: () => { LV.cgUntil = 0; LV.cgBack = 0; LV.st = {}; LV.t0 = Date.now(); LV.ch = {}; LV.chAt = 0; LV.chErr = ''; LS.bnDead = false; LS.bnGot = 0; lsOpen(); lvLoad(); toast('価格とチャートを取り直しています'); },
  lvPick: a => { LV.sel = a.dataset.v; localStorage.setItem('hm_lvsel', LV.sel); S.ptMsg = ''; lvPaint(); lvLoadChart(); },
  lvDays: a => { const v = +a.dataset.v; LV.days = [1 / 24, 1, 7, 30].find(x => Math.abs(x - v) < 1e-3) || 1; lvPaint(); lvLoadChart(); },
  lvSort: () => { LV.sort = LV.sort === 'chg' ? '' : 'chg'; localStorage.setItem('hm_lvsort', LV.sort); lvPaint(); },
});
document.addEventListener('input', e => { if (e.target && e.target.dataset.on === 'coq') { S.coq = e.target.value; clearTimeout(inT); inT = setTimeout(updCo, 200); } });

/* ===== 新しい版が出ていたら読み直す（ホーム画面のアプリが古いページのまま再開されるのを防ぐ） ===== */
// 20261228a 開くときは保存した分をすぐ出すので、新しい版は裏で受け取り、全部そろってから（sw.js）、手が止まったときに切り替える
const HTML_V = (() => { try { return new URL(document.querySelector('script[src*="app.js"]').src).searchParams.get('v') || APP_VER; } catch (e) { return APP_VER; } })();
const swCtl = () => { try { return navigator.serviceWorker.controller; } catch (e) { return null; } };
const swVer = () => new Promise(ok => { const c = swCtl(); if (!c || typeof MessageChannel === 'undefined') { ok(''); return; } const m = new MessageChannel(), t = setTimeout(() => ok(''), 1500); m.port1.onmessage = e => { clearTimeout(t); ok(String(e.data || '')); }; c.postMessage('ver', [m.port2]); });
const upWait = ms => new Promise(r => setTimeout(r, ms));
let upBusy = 0, upTouch = 0;
['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach(k => window.addEventListener(k, () => { upTouch = Date.now(); }, { passive: true, capture: true }));
const upIdle = () => document.visibilityState === 'visible' && Date.now() - upTouch > 4000 && !inBusy() && !inDirty().length && !mpKeep() && !(typeof MU !== 'undefined' && (MU.st === 1 || MU.st === 3));   // 書いている途中・音楽の途中では切り替えない
async function upSwap(v) {
  while (!upIdle()) await upWait(700);
  // 同じ版への読み直しは1分に1回まで（読み直しが止まらなくなるのを防ぐ）
  const last = JSON.parse(localStorage.getItem('hm_reload2') || '{}'); if (last.v === v && Date.now() - last.t < 60000) return;
  localStorage.setItem('hm_reload2', JSON.stringify({ v, t: Date.now() }));
  try { if (!(typeof BLM !== 'undefined' && BLM.locked)) sessionStorage.setItem('blm_open', Date.now()); sessionStorage.setItem('hm_upy', JSON.stringify({ t: Date.now(), y: window.scrollY || 0 })); } catch (e) { }   // もう一度ロックしない・見ていた場所へ戻す
  // reload ではなく URL を変えて開き直す（端末のキャッシュに残った古いページを使わせない）
  location.replace(location.pathname + '?u=' + encodeURIComponent(v) + location.hash);
}
async function checkVersion() {
  if (upBusy) return; upBusy = 1;
  try {
    const r = await fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }), v = r.ok ? (await r.text()).trim() : '';
    if (!/^\d{8}\w{0,4}$/.test(v)) return;   // Wi-Fiのログイン画面などが返ってきたときは何もしない
    if (v === APP_VER && HTML_V === APP_VER) { localStorage.removeItem('hm_up'); return; }
    if (!swCtl()) { await upSwap(v); return; }   // 保存のしくみが動いていないときは、そのまま読み直せばネットの最新になる
    const reg = await navigator.serviceWorker.getRegistration(); if (reg) await reg.update().catch(() => { });
    for (let i = 0; i < 120; i++) { const s = await swVer(); if (s && (s === v || s > APP_VER)) { await upSwap(v); return; } await upWait(750); }   // 保存の入れ替えが終わるのを待つ（電波が弱ければ、終わったときの controllerchange でもう一度来る）
    // 10分以上・3回試しても入れ替わらないときは、保存をやめてネットから読み直す（古い版のまま残さない）
    let o = {}; try { o = JSON.parse(localStorage.getItem('hm_up') || '{}'); } catch (e) { } if (o.v !== v) o = { v, t0: Date.now(), n: 0 }; o.n++;
    if (o.n >= 3 && Date.now() - o.t0 > 10 * 60e3 && Date.now() - (o.fb || 0) > 60 * 60e3) {
      o.fb = Date.now(); localStorage.setItem('hm_up', JSON.stringify(o)); errLog('更新', `新しい版（${v}）を受け取れないので、読み直しました`);
      if (reg) await reg.unregister().catch(() => { }); if (window.caches) await Promise.all((await caches.keys()).filter(k => k.startsWith('home-')).map(k => caches.delete(k)));
      await upSwap(v); return;
    }
    localStorage.setItem('hm_up', JSON.stringify(o));
  } catch (e) { } finally { upBusy = 0; }
}
// 20261222c 新しい版に入れ替わったあとは、ひと言だけ知らせる
if (/[?&]u=/.test(location.search)) { setTimeout(() => { try { toast(`新しい版（${APP_VER}）になりました`); } catch (e) { } }, 1200); history.replaceState(null, '', location.pathname + location.hash); }
function upBack() { try { const o = JSON.parse(sessionStorage.getItem('hm_upy') || 'null'); sessionStorage.removeItem('hm_upy'); if (o && o.y && Date.now() - o.t < 60e3) requestAnimationFrame(() => window.scrollTo(0, o.y)); } catch (e) { } }
async function forceUpdate() {
  toast('最新の版を読み込んでいます…');
  try {
    const regs = await navigator.serviceWorker?.getRegistrations?.() || [];
    await Promise.all(regs.map(g => g.unregister().catch(() => { })));
    if (window.caches) await Promise.all((await caches.keys()).map(k => caches.delete(k)));
  } catch (e) { }
  location.replace(location.pathname + '?u=' + Date.now() + location.hash);
}
checkVersion();
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkVersion(); });
setInterval(() => { if (document.visibilityState === 'visible') checkVersion(); }, 30 * 60e3);   // 開いたままの画面も古い版のまま残さない
window.addEventListener('online', () => checkVersion());
try { navigator.serviceWorker.addEventListener('controllerchange', () => checkVersion()); } catch (e) { }

/* ===== 起動 ===== */
$('#loginBtn').onclick = doLogin;
$('#pwIn').onkeydown = e => { if (e.key === 'Enter') doLogin(); };
$('#localBtn').onclick = useLocal;
let started = false;
// 開いたままの画面も、日付や時間帯（5時・11時・17時・18時・19時・21時）が変わったら描き直す。0時に前の日のまま残さない 20261222h
// 20261223b 30秒ごとの確認だと時計だけ先に進むので、1秒ごとに見る。入力中などですぐ描き直せないときも忘れず、空いたらすぐ描き直す
let dayK = '', dayPend = 0, dayPart = 0, dayTry = 0;
const inDirty = () => [...$('#app').querySelectorAll('input[id],textarea[id]')].filter(e => !/^(checkbox|radio|file|range|hidden|button|submit)$/.test(e.type) && e.value !== e.defaultValue);
// 書きかけの文字と、開いた夜のニュースを引き継いで描き直す
function keepIn(fn) {
  const R = inDirty().map(e => [e.id, e.value]), nt = $('.ntnews'), op = !!(nt && nt.open), y = window.scrollY || 0; fn();
  R.forEach(([k, v]) => { const e = document.getElementById(k); if (e && e.value === e.defaultValue) e.value = v; }); if (op && $('.ntnews')) $('.ntnews').open = true; if (y && window.scrollY !== y) window.scrollTo(0, y);
}
const bgRender = () => keepIn(softRender);   // 同期やニュースが届いて裏で描き直すとき
const inBusy = () => { const a = document.activeElement; return !!(a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && $('#app').contains(a)) || !$('#sheet').classList.contains('hidden') || Date.now() - (LS.touchAt || 0) < 1000; };
function dayPaint() {
  const busy = inBusy(); if (busy && dayPart) return false;
  if (route() !== 'home') { if (busy || inDirty().length) return false; const y = window.scrollY || 0; render(); if (y) window.scrollTo(0, y); return true; }
  const D = inDirty(), t = document.createElement('template'); if (!busy || !dayPart) t.innerHTML = VIEWS.home();
  if (!busy && D.every(e => t.content.getElementById(e.id))) { keepIn(render); return true; }   // 書きかけの欄が消えてしまうときは、空くまで待つ
  if (dayPart) return false; dayPart = 1;
  // 入力の途中・画面を開いている間は、書いている場所を含まないカードだけ先に新しくする
  const keep = e => e.contains(document.activeElement) || D.some(x => e.contains(x));
  document.querySelectorAll('#home > [id]').forEach(e => { const n = t.content.getElementById(e.id); if (n && !keep(e)) e.replaceWith(n); });
  const a = [...document.querySelectorAll('#home .dash .tile')], b = [...t.content.querySelectorAll('.dash .tile')]; if (a.length === b.length) a.forEach((e, k) => { if (!keep(e)) e.replaceWith(b[k]); });
  dlPaint(); updWx(); return false;
}
function dayTick() {
  const h = new Date().getHours(), k = `${today()}|${[5, 11, 17, 18, 19, 21].filter(x => h >= x).length}`;
  if (k !== dayK) { const old = dayK; dayK = k; if (old) { if (old.slice(0, 10) !== k.slice(0, 10)) { dayPend = 2; dayTry = 0; loadDia(); rmLoadDiary(); } else if (!dayPend) dayPend = route() === 'home' ? 1 : 0; dayPart = 0; loadDl(); loadWx(); } }
  // 日付が変わる瞬間に読み込み中だった予定は前の日の分なので、今日の分を取り直す
  if (pass && DL && DL.day !== today() && !dlBusy && Date.now() - dayTry > 60e3) { dayTry = Date.now(); loadDl(); }
  if (dayPend && (dayPend === 2 || route() === 'home') && dayPaint()) dayPend = dayPart = 0;
}
const dayBack = () => { if (route() === 'home' && !dayPend) { dayPend = 1; dayPart = 0; } dayTick(); };   // 裏に置いた画面・スリープから戻ったとき
/* 「ショートカットで更新」を押して戻ってきたら、届いた分を少し待ってからもう一度読む */
let hkWait = 0;
function start() {
  $('#app').classList.remove('hidden');
  if (started) { render(); return; }
  started = true; render(); upBack();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') rmBgmStop(); else if (route() === 'room') rmBgmArm(); });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { sync(); loadWx(); loadDl(); loadTi(Date.now() - tiWait < 10 * 60e3); loadDia(); dayBack();
    if (Date.now() - tiWait < 10 * 60e3) { tiWait = 0; [3e3, 8e3].forEach(ms => setTimeout(() => loadTi(true), ms)); }
    if (Date.now() - hkWait < 10 * 60e3) { hkWait = 0; [3e3, 8e3, 15e3].forEach(ms => setTimeout(() => sync(), ms)); } } });
  setInterval(() => { sync(); if (!document.hidden) { loadWx(); loadDl(); if (tiNeed()) loadTi(); } }, 5 * 60e3);   // 予定と、乗る前の運行情報も 20261222h
  dayTick(); setInterval(() => { if (!document.hidden) dayTick(); }, 1000); window.addEventListener('pageshow', () => { if (!document.hidden) dayTick(); });   // 天気も開いている間は30分ごとに取り直す 20261222c
  const offl = () => { const b = $('#offl'); if (b) b.classList.toggle('hidden', navigator.onLine !== false); };
  window.addEventListener('offline', offl);
  window.addEventListener('online', () => { offl(); sync(); loadWx(true); if (route() === 'home') loadDl(); });
  offl();
}
/* ===== 競馬予想ノート・Grok予想シミュレーター 20261222c =====
 *  レースの出走表と、Muse（スクリーンショットから）・Grok（貼りつけ）・自分の印を並べて、
 *  印を強さに置き換えた仮のシミュレーションと、結果の答え合わせをする。お金を賭ける機能・馬券の購入先へのリンクはない。 */
const KB_MK = ['◎', '○', '▲', '△', '☆', '注'];
const KB_W = { '◎': 6, '○': 4, '▲': 3, '△': 2, '☆': 1.6, '注': 1.3 };
const KB_FC = ['', '#ffffff', '#222222', '#e53935', '#1e5bd8', '#f5d000', '#2e9d4a', '#f08a00', '#f48fb1'];
const KB_FT = ['', '#222', '#fff', '#fff', '#fff', '#222', '#fff', '#fff', '#222'];
const KB_WHO = [['muse', 'Muse'], ['grok', 'Grok'], ['me', '自分']];
const KB_R = {
  id: 'afs2026', nm: '朝日杯フューチュリティステークス', no: '第78回', g: 'GⅠ', d: '2026-12-20', place: '阪神11R', course: '芝1600m（外回り・右）', t: '15:40', age: '2歳',
  src: '馬番・騎手は競馬チャンネルの出馬表（12/18に読んだもの）、オッズ・戦績・前走はスクリーンショット（Museで作られた競馬アプリの画面）から写しました。最終の出走馬・枠順はJRA公式で確かめてください。',
  hs: [[1, 1, 'ニシノフランケン', '幸英明'], [1, 2, 'ブルージェイ', 'C.ルメール'], [2, 3, 'レゾルーティオ', '西村淳也'], [2, 4, 'サトノハクマイ', '戸崎圭太'], [3, 5, 'ブレイクソロ', '横山武史'], [3, 6, 'ロンドンガーズ', '斎藤新'],
    [4, 7, 'ティフォシ', 'M.デムーロ'], [4, 8, 'イッペイ', '浜中俊'], [5, 9, 'カレンハウ', '松若風馬'], [5, 10, 'トウシンマジック', '武豊'], [6, 11, 'ブラッドバローズ', '松山弘平'], [6, 12, 'ラスゲアード', '北村友一'],
    [7, 13, 'シェフザーデ', '岩田望来'], [7, 14, 'ボーデコール', '津村明秀'], [7, 15, 'ホウキフジ', '原優介'], [8, 16, 'レッドレヴェリー', '吉村誠之助'], [8, 17, 'レッチュベルク', '坂井瑠星'], [8, 18, 'ディープリメンバー', '古川吉洋']],
  // 画像から読めた分だけ（[日付, 場, レース, 格, 着, 頭数, 人気, 騎手, 馬体重, 距離・馬場, タイム, 通過, 上がり3F, 勝ち馬・着差]）
  det: {
    1: { odds: 102.3, pop: 13, rec: '4戦1勝 [1-0-1-2]', prize: '1,074万円', tr: '北出成人（栗東）', sire: 'タニノフランケル', sex: '牡2・鹿毛', kg: '56.0kg',
      pv: [['2026-11-08', '東京', '百日草特別', '条件', 5, 9, 5, '横山武史', '438(0)kg', '芝2000 良', '2:02.2', '8-8-8', '34.1', 'エスクアドラ 1.0'], ['2026-10-10', '京都', '紫菊賞', '条件', 4, 6, 4, '幸英明', '438(+10)kg', '芝2000 良', '1:59.5', '6-6-6-6', '33.6', 'ビップヴィーナス 0.1']] },
    2: { odds: 5.8, pop: 3, rec: '3戦3勝 [3-0-0-0]', prize: '6,545万円', tr: '加藤征弘（美浦）', sire: 'シスキン', sex: '牡2・黒鹿毛', kg: '56.0kg',
      pv: [['2026-11-07', '東京', '京王杯2歳S', 'GⅡ', 1, 10, 1, 'C.ルメール', '460(0)kg', '芝1400 良', '1:21.3', '2-1', '35.1', '2着 フレイコン ハナ差'], ['2026-08-22', '札幌', 'クローバー賞', 'OP', 1, 14, 2, '鮫島克駿', '460(0)kg', '芝1500 良', '1:29.3', '3-4-4', '35.3', '2着 フレイコン 0.1']] },
    3: { odds: 152.8, pop: 16, rec: '3戦1勝 [1-0-1-1]', prize: '860万円', tr: '坂口智康（栗東）', sire: 'サトノクラウン', sex: '牡2・鹿毛', kg: '56.0kg',
      pv: [['2026-07-25', '新潟', '2歳未勝利', '条件', 1, 10, 1, '斎藤新', '452(+4)kg', '芝1800 良', '1:47.9', '1-1', '33.2', '2着 フルーツバスケット 0.1'], ['2026-07-04', '福島', '2歳未勝利', '条件', 3, 8, 2, '北村友一', '448(-2)kg', '芝1800 稍重', '1:48.5', '3-4-3-3', '35.7', 'コスモハナミズキ 0.4']] },
    4: { odds: 5.1, pop: 2, rec: '2戦1勝 [1-1-0-0]', prize: '2,191万円', tr: '斎藤誠（美浦）', sire: 'シルバーステート', sex: '牡2・鹿毛', kg: '56.0kg',
      pv: [['2026-10-10', '東京', 'サウジアラビアRC', 'GⅢ', 2, 11, 6, '戸崎圭太', '454(0)kg', '芝1600 良', '1:34.4', '3-4', '34.0', 'アゴルディーノ ハナ差'], ['2026-09-12', '中山', '2歳新馬', '条件', 1, 11, 1, '斎藤新', '454(0)kg', '芝1600 重', '1:38.6', '2-2-2', '34.9', '2着 ブルードロップ 0.3']] },
    5: { odds: 56.1 }
  },
  muse: { mk: { 11: '◎', 2: '○', 4: '▲', 17: '△', 13: '☆', 10: '注' },
    why: { 11: '3戦3勝。デイリー杯2歳Sを逃げ切って重賞勝ち…1600でも新馬・野路菊Sと2勝のコース実績が…', 2: 'こちらも3戦3勝で京王杯2歳S勝ち。1400mから…への延長と初の阪神が鍵になりそう。',
      4: 'サウジアラビアRCはハナ差2着で1600mの重賞…り。先行してしぶとい。', 17: '新潟2歳Sを上がり32.8で勝った末脚は魅力。…来の休み明けがどうか。', 13: 'デイリー杯2歳Sで1人気2着、本命と0.1秒差。…も十分。', 10: '新潟2歳S2着で上がり33.0。武豊騎手への乗り…一変も。' },
    sum: '無敗の重賞勝ち馬が3頭いて混戦模様。コース実績の…ッドバローズを本命にしましたが、2歳戦は一戦で…' }
};
const kbH = n => KB_R.hs.find(h => h[1] === +n);
const kbRec = (k, who) => get('health', `kb${k}:${KB_R.id}${who ? ':' + who : ''}`);
function kbP(who) { if (who === 'muse') return { mk: KB_R.muse.mk, why: KB_R.muse.why, sum: KB_R.muse.sum }; const r = pass && kbRec('p', who); return r ? { mk: r.mk || {}, why: r.why || {}, sum: r.sum || '', at: r.at } : { mk: {}, why: {}, sum: '' }; }
function kbMix() { const mk = {}; KB_R.hs.forEach(h => { const ws = KB_WHO.map(([w]) => KB_W[kbP(w).mk[h[1]]] || 1); const a = ws.reduce((s, v) => s + v, 0) / ws.length; if (a > 1) mk[h[1]] = a; }); return mk; }
const kbBadge = n => { const h = kbH(n); return h ? `<span class="kbn" style="background:${KB_FC[h[0]]};color:${KB_FT[h[0]]}">${h[1]}</span>` : ''; };
function kbRng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function kbOrder(w, rnd) { const pool = KB_R.hs.map(h => [h[1], w(h[1])]), out = []; while (pool.length) { const tot = pool.reduce((s, x) => s + x[1], 0); let r = rnd() * tot, j = 0; while (j < pool.length - 1 && r > pool[j][1]) { r -= pool[j][1]; j++; } out.push(pool[j][0]); pool.splice(j, 1); } return out; }
const KB_SIM = {};
function kbSim(who, N = 5000) {
  const mx = who === 'mix' ? kbMix() : null, mk = mx ? null : kbP(who).mk, w = n => mx ? (mx[n] || 1) : (KB_W[mk[n]] || 1);
  const key = who + ':' + KB_R.hs.map(h => w(h[1])).join(',');
  if (KB_SIM[key]) return KB_SIM[key];
  const rnd = kbRng(20261220), win = {}, t3 = {}; KB_R.hs.forEach(h => { win[h[1]] = 0; t3[h[1]] = 0; });
  for (let k = 0; k < N; k++) { const o = kbOrder(w, rnd); win[o[0]]++; o.slice(0, 3).forEach(n => t3[n]++); }
  return (KB_SIM[key] = { N, w, xs: KB_R.hs.map(h => ({ n: h[1], win: win[h[1]] / N, t3: t3[h[1]] / N })).sort((a, b) => b.t3 - a.t3 || a.n - b.n) });
}
function kbJudge(who, r) {
  const mk = kbP(who).mk, ks = Object.keys(mk); if (!ks.length) return null;
  const hon = ks.find(n => mk[n] === '◎'), pos = hon ? r.indexOf(+hon) + 1 : 0, inT = ks.filter(n => r.includes(+n)).length;
  const top = ['◎', '○', '▲'].map(m => +ks.find(n => mk[n] === m)).filter(Boolean), all3 = top.length === 3 && top.every(n => r.includes(n));
  return { hon, pos, inT, all3, cnt: ks.length };
}
function kbPrompt() {
  return `${KB_R.no}${KB_R.nm}（${KB_R.g}・${KB_R.d.replace(/-/g, '/')}・${KB_R.place}・${KB_R.course}・${KB_R.hs.length}頭）の予想をお願いします。\n出走馬（馬番 馬名 騎手）：\n${KB_R.hs.map(h => `${h[1]} ${h[2]} ${h[3]}`).join('\n')}\n\n答えは次の形の行だけで返してください。印は◎○▲△☆注のどれかで、1頭に1つです。\n◎ 11 馬名｜理由（40字以内）\n○ 2 馬名｜理由\n（▲△☆注も同じ形で）\n最後に「まとめ｜全体の見立て（80字以内）」を1行。\n事実（戦績・タイム）と、あなたの見立てを分けて書いてください。お金を賭ける話は要りません。`;
}
function kbParse(t) {
  const mk = {}, why = {}; let sum = '';
  String(t || '').split(/\r?\n/).forEach(l => { const m = l.match(/^\s*[-・*]?\s*([◎○▲△☆注])\s*[:：]?\s*(\d{1,2})(?!\d)\s*([^｜|]*)[｜|]?\s*(.*)$/); if (m && kbH(m[2]) && !Object.values(mk).includes(m[1])) { mk[+m[2]] = m[1]; why[+m[2]] = (m[4] || '').trim().slice(0, 120); }
    const s = l.match(/^\s*まとめ\s*[｜|:：]\s*(.+)$/); if (s) sum = s[1].trim().slice(0, 200); });
  return { mk, why, sum };
}
const kbDays = () => Math.round((pd(KB_R.d) - pd(today())) / 864e5);
function kbRow(h) {
  const n = h[1], d = KB_R.det[n] || {}, op = S.kbX === n, ps = KB_WHO.map(([w]) => kbP(w));
  const cell = (p, w) => { const m = p.mk[n]; return `<span class="kbm${m ? ' on' : ''}${m === '◎' ? ' hon' : ''}" title="${w}">${m || '・'}</span>`; };
  const pv = x => `<div class="kbpv"><div class="kbpv1"><span class="num muted">${mdS(x[0])}</span><span class="muted">${esc(x[1])}</span><b>${esc(x[2])}</b>${x[3] !== '条件' ? `<span class="kbg">${esc(x[3])}</span>` : ''}</div>
    <div class="kbpv2"><span class="kbpos${x[4] === 1 ? ' w' : x[4] <= 3 ? ' p' : ''}">${x[4]}<small>着</small></span><span class="num">${x[5]}頭・${x[6]}人気</span><span>${esc(x[7])}</span><span class="num">${esc(x[9])} ${esc(x[10])}</span><span class="num muted">通過 ${esc(x[11])} · 上がり ${esc(x[12])} · ${esc(x[8])}</span><span class="muted">${esc(x[13])}</span></div></div>`;
  const chips = w => `<div class="kbch"><span class="muted">${w === 'me' ? '自分' : 'Grok'}の印</span>${KB_MK.map(m => `<button class="chip${kbP(w).mk[n] === m ? ' on' : ''}" data-act="kbMk" data-w="${w}" data-n="${n}" data-m="${m}" ${pass ? '' : 'disabled'}>${m}</button>`).join('')}<button class="chip" data-act="kbMk" data-w="${w}" data-n="${n}" data-m="" ${pass ? '' : 'disabled'}>なし</button></div>`;
  return `<div class="kbr${op ? ' op' : ''}${ps.some(p => p.mk[n] === '◎') ? ' hon' : ''}"><button class="kbrh" data-act="kbX" data-n="${n}" aria-expanded="${op}">${kbBadge(n)}<span class="kbnm"><b>${esc(h[2])}</b><small class="muted">${esc(h[3])}${d.odds ? ` · <span class="num">単勝 ${d.odds}</span>${d.pop ? `（${d.pop}人気）` : ''}` : ''}</small></span><span class="kbms">${ps.map((p, i) => cell(p, KB_WHO[i][1])).join('')}</span></button>
    ${op ? `<div class="kbd">${d.rec ? `<div class="kbinfo"><span>${esc(d.rec)}</span><span>賞金 ${esc(d.prize)}</span><span>${esc(d.tr)}</span><span>父 ${esc(d.sire)}</span><span>${esc(d.sex)} · ${esc(d.kg)}</span></div>${(d.pv || []).map(pv).join('')}` : `<p class="muted dks">${d.odds ? '画像には単勝オッズだけが写っていて、戦績・前走は【要確認】です。' : '画像に写っていない馬なので、戦績・前走は【要確認】です。'}</p>`}
      ${KB_R.muse.why[n] ? `<div class="kbwhy"><b>Muse ${KB_R.muse.mk[n]}</b>${esc(KB_R.muse.why[n])}</div>` : ''}${kbP('grok').why[n] ? `<div class="kbwhy g"><b>Grok ${kbP('grok').mk[n]}</b>${esc(kbP('grok').why[n])}</div>` : ''}
      ${chips('me')}${chips('grok')}</div>` : ''}</div>`;
}
function kbSimHtml() {
  const who = S.kbWho || 'muse', s = kbSim(who), top = s.xs.slice(0, 8), mx = Math.max(...top.map(x => x.t3), .01), p = who === 'mix' ? null : kbP(who);
  const empty = p && !Object.keys(p.mk).length;
  return `<div class="chips" style="margin:4px 0 8px">${[...KB_WHO, ['mix', 'みんなの平均']].map(([k, t]) => `<button class="chip${who === k ? ' on' : ''}" data-act="kbWho" data-v="${k}">${t}</button>`).join('')}</div>
    ${empty ? `<p class="muted dks">${who === 'grok' ? 'Grokの予想をまだ取り込んでいません。下の「Grokに予想を頼む」から入れると、ここで走らせられます。' : '自分の印がまだありません。上の表で馬を開いて印を付けてください。'}</p>` : `
    <div class="kbsim">${top.map(x => { const h = kbH(x.n); return `<div class="kbsr">${kbBadge(x.n)}<span class="kbsn">${esc(h[2])}${p && p.mk[x.n] ? `<b class="kbsm">${p.mk[x.n]}</b>` : ''}</span><span class="kbbar"><i style="width:${(x.t3 / mx * 100).toFixed(1)}%"></i><em style="width:${(x.win / mx * 100).toFixed(1)}%"></em></span><span class="num kbsv">${Math.round(x.t3 * 100)}%<small>勝ち ${Math.round(x.win * 100)}%</small></span></div>`; }).join('')}</div>
    <div class="kbleg"><span><i class="a"></i>3着以内に入った割合</span><span><i class="b"></i>1着の割合</span></div>
    <p class="muted dks">${s.N.toLocaleString()}回走らせた仮の計算です。印を強さに置き換えています（◎6・○4・▲3・△2・☆1.6・注1.3・無印1）。オッズや能力の計算ではないので、当たる確率ではありません。</p>
    <div id="kbAnim" class="kbanim">${kbTrack(null, 0)}</div>
    <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm lime" data-act="kbRun">${IC.pulse}1回走らせる（アニメーション）</button></div>`}`;
}
function kbTrack(order, f) {
  const n = KB_R.hs.length, H = 14 * n + 30, W = 320, x0 = 70, x1 = 300;   // 名前（3文字）と丸が重ならないように 20261222c
  const pos = {}; if (order) order.forEach((no, r) => pos[no] = r);
  return `<svg class="kbtrk" viewBox="0 0 ${W} ${H}" role="img" aria-label="シミュレーションのレース"><rect x="${x0 - 4}" y="10" width="${x1 - x0 + 8}" height="${H - 20}" rx="8" fill="var(--soft)"/>
    <line x1="${x1}" y1="8" x2="${x1}" y2="${H - 8}" stroke="var(--red)" stroke-width="2" stroke-dasharray="3 3"/><text x="${x1}" y="${H - 1}" text-anchor="middle" font-size="9" fill="var(--sub)">ゴール</text>
    ${KB_R.hs.map((h, i) => { const y = 20 + i * 14, r = order ? pos[h[1]] : n, fin = order ? Math.min(1, f / (1 + r * .035)) : 0, x = x0 + (x1 - x0) * (1 - Math.pow(1 - fin, 2.2));
      return `<g id="kbg${h[1]}"><text x="6" y="${y + 3.5}" font-size="9" fill="var(--sub)">${h[1]} ${esc(h[2].slice(0, 3))}</text><circle cx="${x.toFixed(1)}" cy="${y}" r="5.5" fill="${KB_FC[h[0]]}" stroke="${h[0] === 1 ? '#999' : 'none'}"/>${order && fin >= 1 && r < 3 ? `<text x="${(x - 14).toFixed(1)}" y="${y + 3.5}" font-size="9" font-weight="700" fill="var(--g2)">${r + 1}着</text>` : ''}</g>`; }).join('')}</svg>`;
}
function kbRun() {
  const who = S.kbWho || 'muse', s = kbSim(who), order = kbOrder(s.w, Math.random), el = $('#kbAnim'); if (!el) return;
  const red = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, T = red ? 1 : 4200, t0 = performance.now();
  const step = now => { const f = Math.min(1.7, (now - t0) / T * 1.7); el.innerHTML = kbTrack(order, f); if (f < 1.7 && $('#kbAnim') === el) requestAnimationFrame(step);
    else el.insertAdjacentHTML('beforeend', `<p class="dks kbres">この1回の順位：${order.slice(0, 3).map((n, i) => `${i + 1}着 ${n} ${esc(kbH(n)[2])}`).join('・')}（架空の1回です）</p>`); };
  requestAnimationFrame(step);
}
function kbResHtml() {
  const rr = pass && kbRec('r'), r = rr ? rr.r : [], sel = i => `<label><span>${i + 1}着</span><select id="kbR${i}" ${pass ? '' : 'disabled'}><option value="">—</option>${KB_R.hs.map(h => `<option value="${h[1]}" ${r[i] === h[1] ? 'selected' : ''}>${h[1]} ${esc(h[2])}</option>`).join('')}</select></label>`;
  const js = r.length === 3 ? KB_WHO.map(([w, t]) => [t, kbJudge(w, r), w]) : [];
  return `<div class="kbsel">${[0, 1, 2].map(sel).join('')}</div><div class="row" style="gap:6px;margin-top:6px"><button class="btn sm pri" data-act="kbResSave" ${pass ? '' : 'disabled'}>${IC.check}結果を保存して答え合わせ</button>${r.length ? '<button class="lnk" data-act="kbResClr">結果を消す</button>' : ''}</div>
    ${kbDays() > 0 && !r.length ? `<p class="muted dks">発走は${md(KB_R.d)} ${KB_R.t}です。確定したら、JRA公式の結果を見て1〜3着を入れてください。</p>` : ''}
    ${js.length ? `<div class="kbjs">${js.map(([t, j, w]) => !j ? `<div class="kbj"><b>${t}</b><span class="muted">印がありません</span></div>` : `<div class="kbj${j.pos === 1 ? ' w' : ''}"><b>${t}</b><span>◎ ${j.hon ? `${j.hon} ${esc(kbH(j.hon)[2])} は${j.pos ? j.pos + '着' : '4着以下'}` : 'なし'}</span><span>印の${j.cnt}頭のうち3着以内 <b class="num">${j.inT}</b>頭</span><span>${j.all3 ? '◎○▲で1〜3着をそろえて的中' : '◎○▲の3頭では1〜3着がそろわず'}</span><span class="muted">シミュレーターで◎が勝った割合 ${j.hon ? Math.round((kbSim(w).xs.find(x => x.n === +j.hon) || {}).win * 100) + '%' : '—'}</span></div>`).join('')}</div>` : ''}`;
}
function ytId(u) { const m = String(u || '').match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})(?:[?&#/].*)?$/); return m ? m[1] : ''; }
const ytEmbed = (id, ti) => id ? `<div class="ytw"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${esc(ti || '動画')}" loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>` : '';
VIEWS.keiba = () => {
  const dd = kbDays(), g = kbP('grok'), v = pass && kbRec('v');
  return hd('競馬予想ノート') + `<div class="page">${heroX('KEIBA · 予想ノート', `${KB_R.nm}`, `${KB_R.no}・${KB_R.g} · ${md(KB_R.d)} ${KB_R.place} ${KB_R.t}発走`)}
  <div class="chips" style="margin:8px 16px 2px"><a class="chip on" href="#keiba">予想ノート：競馬</a><a class="chip" href="#grsim">予想ノート：Grokトレード</a></div>
  <div class="card kbhead"><div class="pad"><div class="kbtt"><span class="kbg1">${KB_R.g}</span><b>${KB_R.no} ${esc(KB_R.nm)}</b></div>
    <div class="kbfacts"><div><small>開催</small><b class="num">${md(KB_R.d)}</b></div><div><small>場所</small><b>${esc(KB_R.place)}</b></div><div><small>コース</small><b>${esc(KB_R.course)}</b></div><div><small>発走まで</small><b class="num">${dd > 0 ? `あと${dd}日` : dd === 0 ? '今日' : '終了'}</b></div></div>
    <p class="muted dks">${esc(KB_R.src)}</p><p class="muted dks">予想を見比べて答え合わせするためのノートで、お金を賭ける機能や馬券の購入先へのリンクはありません。</p>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><a class="btn sm" href="https://www.jra.go.jp/" target="_blank" rel="noopener">${IC.ext}JRA公式サイト</a></div></div></div>
  <div class="sec"><h3>出走馬と印</h3><span class="muted">馬を押すと詳しく・印を付けられます</span></div>
  <div class="card kbtab"><div class="kbhd"><span>馬番・馬名</span><span class="kbms">${KB_WHO.map(([, t]) => `<span>${t}</span>`).join('')}</span></div>${KB_R.hs.map(kbRow).join('')}</div>
  <div class="card"><div class="pad"><div class="dkh"><b>Museの見立て</b>${srcB('sim', 'スクリーンショットから')}</div><p class="dks">${esc(KB_R.muse.sum)}</p><p class="muted dks">画像の右端で切れている所は「…」にしています。</p></div></div>
  <div class="sec"><h3>Grokにも競馬を予想させる（任意）</h3><span class="muted">${g.at ? '取り込み ' + coDate(g.at) + ' ' + bbsHm(g.at) : 'まだありません'}</span></div>
  <div class="card"><div class="pad"><p class="muted dks">頼み方をコピーしてGrokに送り、返ってきた文をここに貼ると、Grokの印として表とシミュレーターに入ります。</p>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-act="kbCopy">${IC.inbox}Grokへの頼み方をコピー</button><a class="btn sm" href="https://grok.com/" target="_blank" rel="noopener">${IC.ext}Grokを開く</a></div>
    <textarea id="kbPaste" class="kbta" rows="4" placeholder="Grokの返事を貼る（例：◎ 11 ブラッドバローズ｜コース実績）" ${pass ? '' : 'disabled'}></textarea>
    <div class="row" style="gap:6px"><button class="btn sm pri" data-act="kbGrok" ${pass ? '' : 'disabled'}>${IC.check}Grokの予想として取り込む</button>${g.at ? '<button class="lnk" data-act="kbGrokClr">Grokの印を消す</button>' : ''}</div>
    ${g.sum ? `<div class="kbwhy g"><b>Grokのまとめ</b>${esc(g.sum)}</div>` : ''}${pass ? '' : '<p class="muted dks">ログインすると、Grokの印と自分の印を保存できます。</p>'}</div></div>
  <div class="sec"><h3>予想シミュレーター</h3><span class="muted">印から仮に走らせる</span></div>
  <div class="card"><div class="pad" id="kbSimBox">${kbSimHtml()}</div></div>
  <div class="sec"><h3>結果と答え合わせ</h3></div>
  <div class="card"><div class="pad">${kbResHtml()}</div></div>
  <div class="sec"><h3>レース映像</h3></div>
  <div class="card"><div class="pad">${v && ytId(v.url) ? ytEmbed(ytId(v.url), KB_R.nm + 'のレース映像') : ''}
    <p class="muted dks">レース映像はJRA公式サイトのレース結果のページや、JRA公式のYouTubeチャンネルで公開されます。公式チャンネルの動画のURL（YouTube）を貼ると、ここで再生できます。</p>
    <label class="f"><span>YouTubeのURL</span><input id="kbVid" type="url" placeholder="https://www.youtube.com/watch?v=..." value="${esc(v ? v.url : '')}" ${pass ? '' : 'disabled'}></label>
    <div class="row" style="gap:6px"><button class="btn sm" data-act="kbVid" ${pass ? '' : 'disabled'}>${IC.check}動画を入れる</button>${v ? '<button class="lnk" data-act="kbVidClr">外す</button>' : ''}</div></div></div></div>`;
};
Object.assign(ACT, {
  kbX: a => { const n = +a.dataset.n; S.kbX = S.kbX === n ? 0 : n; softRender(); },
  kbMk: a => { if (!pass) return; const w = a.dataset.w, n = +a.dataset.n, m = a.dataset.m, id = `kbp:${KB_R.id}:${w}`, r = get('health', id) || { t: 'kbp', id, race: KB_R.id, who: w, mk: {}, why: {} };
    const mk = { ...(r.mk || {}) }; if (m) Object.keys(mk).forEach(k => { if (mk[k] === m) delete mk[k]; }); if (m) mk[n] = m; else delete mk[n];
    put('health', { ...r, mk, at: Date.now() }); softRender(); },
  kbWho: a => { S.kbWho = a.dataset.v; const b = $('#kbSimBox'); if (b) b.innerHTML = kbSimHtml(); },
  kbRun: () => kbRun(),
  kbCopy: () => { const t = kbPrompt(); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Grokへの頼み方をコピーしました'), () => { const b = $('#kbPaste'); if (b) { b.value = t; b.select(); } toast('コピーできなかったので、下の欄に入れました'); }); },
  kbGrok: () => { if (!pass) return; const p = kbParse(($('#kbPaste') || {}).value); if (!Object.keys(p.mk).length) { toast('「◎ 11 馬名｜理由」の形の行が見つかりませんでした'); return; }
    put('health', { t: 'kbp', id: `kbp:${KB_R.id}:grok`, race: KB_R.id, who: 'grok', mk: p.mk, why: p.why, sum: p.sum, at: Date.now() }); S.kbWho = 'grok'; toast(`Grokの印を${Object.keys(p.mk).length}頭ぶん取り込みました`); softRender(); },
  kbGrokClr: () => { const r = kbRec('p', 'grok'); if (r && confirm('Grokの印を消しますか？')) { del('health', r.id); softRender(); } },
  kbResSave: () => { if (!pass) return; const r = [0, 1, 2].map(i => +($('#kbR' + i) || {}).value).filter(Boolean); if (r.length !== 3 || new Set(r).size !== 3) { toast('1〜3着に、ちがう馬を1頭ずつ選んでください'); return; }
    put('health', { t: 'kbr', id: `kbr:${KB_R.id}`, race: KB_R.id, r, at: Date.now() }); toast('結果を保存しました'); softRender(); },
  kbResClr: () => { const r = kbRec('r'); if (r && confirm('保存した結果を消しますか？')) { del('health', r.id); softRender(); } },
  kbVid: () => { const u = String(($('#kbVid') || {}).value || '').trim(); if (!ytId(u)) { toast('YouTubeの動画のURL（https://）を入れてください'); return; } put('health', { t: 'kbv', id: `kbv:${KB_R.id}`, race: KB_R.id, url: u, at: Date.now() }); softRender(); },
  kbVidClr: () => { const r = kbRec('v'); if (r) { del('health', r.id); softRender(); } },
});

/* ===== AIの使用量カード 20261222c =====
 *  AIごとの「作業机の広さ（枠）」と使った量を、時点つきで記録してカードで見せる。最初は画像（Threadsの投稿）の値を例として出す。 */
/* ===== AI使用量カード 20261222c =====
 *  ChatGPT・Claude・Claude Duet・Muse・Grok の5つのトークン消費を、値ごとの時点つきで並べる。
 *  どのサービスも、個人のアプリの使用量を外から読む公開の仕組みはないため、画面の数字を手で写す（APIキーは置かない）。 */
const AIU_SV = [
  { k: 'chatgpt', nm: 'ChatGPT', c: '#10a37f', ab: 'G', how: 'アプリやchatgpt.comには、使ったトークン数は出ません。APIで使っている場合は、OpenAIの開発者向けの使用量ページ（Usage）にトークン数が出ます。', rx: /chatgpt|openai|dots|gpt/i },
  { k: 'claude', nm: 'Claude', c: '#d97757', ab: 'C', how: 'claude.aiの「設定」→「使用量」に、プランの枠を何%使ったか（数時間ごと・週ごと）が出ます。トークン数ではなく%なので、「%で記録」を選んでください。', rx: /^claude(?!.*duet)|claude（|claude\(/i },
  { k: 'duet', nm: 'Claude Duet', c: '#8a63d2', ab: 'D', how: 'Claude Duetの「設定」→「使用量」に、使った量と残りが出ます。Claudeのプランの枠と共通です。', rx: /duet/i },
  { k: 'muse', nm: 'Muse', c: '#e0a100', ab: 'M', how: 'Museの会話画面に、作業机の広さ（トークン）・使っている量・要約が始まる目安が出ます。その3つを写してください。', rx: /muse/i },
  { k: 'grok', nm: 'Grok', c: '#555', ab: 'X', how: 'grok.comやアプリには、使ったトークン数は出ません。xAIのAPIで使っている場合は、xAIの開発者コンソールに使用量が出ます。', rx: /grok|xai/i }];
const AIU_WIN = ['この会話', '5時間', '1日', '週', '月', 'その他'];
const aiuRecs = () => pass ? recs('health').filter(r => r.t === 'aiu').sort((a, b) => (b.at || 0) - (a.at || 0)) : [];
const aiuSvOf = r => r.sv || (AIU_SV.find(s => s.rx.test(r.nm || '')) || {}).k || '';
function aiuNow() { const rs = aiuRecs(); return AIU_SV.map(s => ({ s, r: rs.find(r => aiuSvOf(r) === s.k) || null, hist: rs.filter(r => aiuSvOf(r) === s.k).slice(0, 12).reverse() })); }
const aiuAgo = t => { const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'たった今' : m < 60 ? `${m}分前` : m < 1440 ? `${Math.round(m / 60)}時間前` : `${Math.round(m / 1440)}日前`; };
const aiuWhen = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()}（${'日月火水木金土'[d.getDay()]}）${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
const aiuF = v => (+v).toLocaleString(undefined, { maximumFractionDigits: 1 });
const aiuPct = r => !r ? null : r.unit === 'pct' ? (r.pct != null ? +r.pct : null) : r.cap > 0 && r.use != null ? r.use / r.cap * 100 : null;
const aiuLv = (r, p) => r && r.sum > 0 && r.use >= r.sum ? 'r' : p >= 85 ? 'r' : p >= 60 ? 'y' : 'g';
function aiuVal(r) {
  if (!r) return '<b class="aiuv unk">不明</b>';
  if (r.unit === 'pct') return r.pct == null ? '<b class="aiuv unk">不明</b>' : `<b class="aiuv num">${aiuF(r.pct)}%</b><span class="muted">${esc(r.win || '')}の枠のうち</span>`;
  if (r.use == null) return '<b class="aiuv unk">不明</b>';
  return `<b class="aiuv num">約${aiuF(r.use)}万</b><span class="muted">トークン${r.cap > 0 ? ` / 枠${aiuF(r.cap)}万` : ''}${r.win ? `（${esc(r.win)}）` : ''}</span>`;
}
function aiuRow(o, big) {
  const { s, r, hist } = o, p = aiuPct(r), lv = p == null ? '' : aiuLv(r, p), open = S.aiuOpen === s.k;
  return `<div class="aiur ${lv}${r ? '' : ' none'}"><div class="aiurh"><i class="aiulg" style="background:${s.c}">${s.ab}</i><div class="aiurn"><b>${s.nm}</b><small class="muted num">${r ? `${aiuWhen(r.at)}時点（${aiuAgo(r.at)}）` : 'まだ記録がありません'}</small></div>
    <div class="aiurv">${aiuVal(r)}</div></div>
    <div class="aiub"><i style="width:${p == null ? 0 : Math.min(100, p).toFixed(1)}%"></i>${r && r.sum > 0 && r.cap > 0 ? `<s style="left:${Math.min(100, r.sum / r.cap * 100).toFixed(1)}%" title="要約が始まる目安"></s>` : ''}</div>
    ${r && r.unit !== 'pct' && r.cap > 0 && r.use != null ? `<div class="muted dks num">残り約${aiuF(Math.max(0, r.cap - r.use))}万${r.sum > 0 ? ` · 要約の目安（${aiuF(r.sum)}万）まで${r.sum - r.use > 0 ? '約' + aiuF(r.sum - r.use) + '万' : 'を超えています'}` : ''}</div>` : ''}
    ${r && r.note ? `<div class="muted dks">${esc(r.note)}</div>` : ''}
    ${big && hist.length >= 2 && hist.some(h => aiuPct(h) != null) ? `<div class="aiuhist">${hist.map(h => { const q = aiuPct(h); return `<span title="${aiuWhen(h.at)} ${q == null ? '不明' : Math.round(q) + '%'}"><i style="height:${q == null ? 0 : Math.max(4, Math.min(100, q)).toFixed(0)}%"></i></span>`; }).join('')}</div><p class="muted dks">最近${hist.length}回の記録（左が古い）</p>` : ''}
    <div class="aiura"><button class="lnk" data-act="aiuHow" data-v="${s.k}" aria-expanded="${open}">数字はどこで見る？</button>${pass ? `<button class="btn sm" data-act="aiuAdd" data-v="${s.k}">${IC.plus}いまの値を記録</button>` : ''}</div>
    ${open ? `<p class="dks aiuhow">${esc(s.how)}</p>` : ''}</div>`;
}
function aiuCard(big) {
  const xs = aiuNow(), got = xs.filter(o => o.r && aiuPct(o.r) != null || o.r && o.r.use != null), tok = xs.filter(o => o.r && o.r.unit !== 'pct' && o.r.use != null);
  const last = Math.max(0, ...xs.map(o => o.r ? o.r.at : 0));
  return `<div class="card aiuc"><div class="pad"><div class="aiut"><b>AIのトークン消費</b><span class="muted num">${got.length}/5 記録済み</span></div>
    <div class="muted dks">${last ? `いちばん新しい記録は${aiuWhen(last)}。` : ''}値ごとに、写した時点を出しています。トークンはAIが文章を数える単位で、1万＝10,000です。${tok.length >= 2 ? `トークン数が分かる${tok.length}つの合計は約${aiuF(tok.reduce((a, o) => a + o.r.use, 0))}万です。` : ''}</div>
    ${xs.map(o => aiuRow(o, big)).join('')}
    <p class="muted dks">どのサービスも、自分の使用量を外から自動で読む公開の仕組みがないため、画面の数字を写して記録します。記録のない所は推測せず「不明」と出します。</p>
    ${big ? '' : `<div class="row" style="margin-top:6px"><a class="btn sm" href="#aiuse">${IC.chart}くわしく・記録の一覧</a></div>`}</div></div>`;
}
function aiuSheet(sv) {
  const o = aiuNow().find(x => x.s.k === sv) || aiuNow()[0], last = o.r || {}, d = new Date(), loc = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16), unit = last.unit || (sv === 'claude' || sv === 'duet' ? 'pct' : 'tok');
  openSheet(`<h2>使用量を記録<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>サービス</span><select id="auSv">${AIU_SV.map(s => `<option value="${s.k}"${s.k === o.s.k ? ' selected' : ''}>${s.nm}</option>`).join('')}</select></label>
    <div class="chips aiuunit" role="radiogroup"><label class="chip"><input type="radio" name="auUn" value="tok"${unit === 'tok' ? ' checked' : ''}>トークン数で記録</label><label class="chip"><input type="radio" name="auUn" value="pct"${unit === 'pct' ? ' checked' : ''}>%で記録</label></div>
    <div class="scin aiuin"><label><span>使用（万トークン）</span><input id="auU" type="number" inputmode="decimal" step="0.1" min="0"></label><label><span>枠（万・任意）</span><input id="auC" type="number" inputmode="decimal" step="0.1" min="0" value="${esc(last.cap || '')}"></label><label><span>要約の目安（万・任意）</span><input id="auS" type="number" inputmode="decimal" step="0.1" min="0" value="${esc(last.sum || '')}"></label></div>
    <label class="f"><span>%で記録するときの値（0〜100）</span><input id="auP" type="number" inputmode="decimal" step="1" min="0" max="100"></label>
    <label class="f"><span>何の枠か</span><select id="auW">${AIU_WIN.map(w => `<option${(last.win || (unit === 'pct' ? '週' : 'この会話')) === w ? ' selected' : ''}>${w}</option>`).join('')}</select></label>
    <label class="f"><span>時点（画面を見た日時）</span><input id="auT" type="datetime-local" value="${loc}"></label><label class="f"><span>メモ（任意）</span><input id="auM" maxlength="120" placeholder="例：モデル名、会話の名前"></label>
    <p class="muted dks">${esc(o.s.how)} わからない欄は空のままで構いません。</p>
    <div class="row" style="margin-top:8px"><button class="btn pri" data-act="aiuSave">${IC.check}記録する</button></div></div></div>`);
}
VIEWS.aiuse = () => {
  const rs = aiuRecs(), nm = r => (AIU_SV.find(s => s.k === aiuSvOf(r)) || {}).nm || r.nm || '';
  return hd('AIの使用量') + `<div class="page">${heroX('AI USAGE', 'AIのトークン消費', 'ChatGPT・Claude・Claude Duet・Muse・Grok')}
  ${aiuCard(1)}
  ${rs.length ? `<div class="sec"><h3>記録</h3><span class="muted">新しい順</span></div><div class="card">${rs.slice(0, 40).map(r => { const p = aiuPct(r); return `<div class="mdr"><div class="memt"><b>${esc(nm(r))}</b><span class="muted num">${aiuWhen(r.at)} · ${r.unit === 'pct' ? (r.pct != null ? `${aiuF(r.pct)}%（${esc(r.win || '')}）` : '不明') : r.use != null ? `約${aiuF(r.use)}万トークン${r.cap > 0 ? ` / ${aiuF(r.cap)}万（${Math.round(p)}%）` : ''}` : '不明'}</span>${r.note ? `<span class="muted">${esc(r.note)}</span>` : ''}</div><div class="mdb"><button class="icb" data-act="aiuDel" data-id="${esc(r.id)}" aria-label="消す">${IC.trash}</button></div></div>`; }).join('')}</div>` : ''}
  ${pass ? '' : '<p class="muted" style="margin:10px 16px">ログインすると、自分の使用量を記録できます。</p>'}</div>`;
};
Object.assign(ACT, {
  aiuAdd: a => { if (pass) aiuSheet(a.dataset.v || 'chatgpt'); },
  aiuHow: a => { S.aiuOpen = S.aiuOpen === a.dataset.v ? '' : a.dataset.v; softRender(); },
  aiuSave: () => { const sv = $('#auSv').value, s = AIU_SV.find(x => x.k === sv); if (!s) return; const unit = ($('input[name="auUn"]:checked') || {}).value || 'tok';
    const c = parseFloat($('#auC').value), u = parseFloat($('#auU').value), sm = parseFloat($('#auS').value), pc = parseFloat($('#auP').value), t = Date.parse($('#auT').value) || Date.now();
    if (unit === 'pct' && !(pc >= 0 && pc <= 100)) { toast('%は0〜100で入れてください'); return; }
    if (unit === 'tok' && !(u >= 0)) { toast('使用（万トークン）を入れてください'); return; }
    if (unit === 'tok' && c > 0 && u > c * 1.5) { toast('使用が枠よりかなり大きいので、数字を確かめてください'); return; }
    if (t > Date.now() + 6e5) { toast('時点が未来になっています'); return; }
    put('health', { t: 'aiu', id: 'aiu:' + Date.now() + ':' + Math.random().toString(36).slice(2, 6), sv, nm: s.nm, unit, use: unit === 'tok' ? u : null, cap: unit === 'tok' && c > 0 ? c : null, sum: unit === 'tok' && sm > 0 ? sm : null, pct: unit === 'pct' ? pc : null, win: $('#auW').value, note: String($('#auM').value || '').trim().slice(0, 120), at: t });
    closeSheet(); toast(`${s.nm}の使用量を記録しました`); softRender(); },
  aiuDel: a => { const r = get('health', a.dataset.id); if (r && confirm(`${aiuWhen(r.at)}の記録を消しますか？`)) { del('health', r.id); softRender(); } },
});

/* ===== ドラマメモ・アニメメモ（本と映画の中） 20261222c／アニメは20261227e（一覧と放送時間は anime.js） =====
 *  作品ごとに、あらすじ・基本情報・何話まで観たか・話数ごとのメモ・キャスト・リンク・予告動画をまとめる。 */
const DR_SEED = [
  { ti: '100日の嘘', orig: '100일의 거짓말', yr: '2026', ch: 'tvN（韓国）／Netflix配信', cast: '', castN: 12, eps: 16,
    syn: '1932年、日本統治下の京城。アメリカへ渡って新しい人生を始める…貯める、京城随一のスリ、イ・ガギョン。ある出会いをきっかけに独…「救国団」の密偵となり、朝鮮総督府へ通訳生として潜入することに…出会うのは、総督府のエリート通訳官キム・テウン。互いに素性と目…まの、100日間のスパイ・ロマンス。全16話。',
    about: '舞台は1932年、日本統治下の京城（現在のソウル）。朝鮮の人々…動きが地下で続いていた時代で、物語は独立運動組織の密偵とな…' },
  { ti: 'ブラッサム', orig: '', yr: '2026', ch: 'NHK総合（連続テレビ小説）', castN: 21 },
  { ti: 'べらぼう〜蔦重栄華乃夢噺〜', orig: '', yr: '2025', ch: 'NHK総合（大河ドラマ）', castN: 16 },
  { ti: '御上先生', orig: '', yr: '2025', ch: 'TBS系（日曜劇場）', castN: 41 }];
const DRK = { drama: { t: 'drm', n: 'ドラマ', e: 'DRAMA MEMO', q: 'drq', id: 'drId', ca: 'キャスト', by: '俳優', ic: 'tvset', ex: '例：TBS系（日曜劇場）', cu: '例：TVerで7日間' }, anime: { t: 'anm', n: 'アニメ', e: 'ANIME MEMO', q: 'anq', id: 'anId', ca: '声優', by: '声優', ic: 'anime', ex: '例：TOKYO MX', cu: '例：ABEMAで7日間' } };
const drK = () => S.mdk === 'anime' ? DRK.anime : DRK.drama, drKo = r => r && r.t === 'anm' ? DRK.anime : DRK.drama;   // いま開いているほう／その作品のほう
const drAll = () => pass ? recs('health').filter(r => r.t === drK().t) : [];
function drList() {
  const q = norm(S[drK().q] || ''), s = S.drs || 'up', dsc = S.drd !== 0;
  let xs = drAll().filter(r => !q || norm([r.ti, r.orig, r.cast, r.ch].join(' ')).includes(q));
  const key = { add: r => r.at || 0, up: r => r.up || r.at || 0, ti: r => r.ti || '' }[s] || (r => 0);
  xs.sort((a, b) => { const x = key(a), y = key(b); const c = typeof x === 'string' ? x.localeCompare(y, 'ja') : x - y; return dsc ? -c : c; });
  return [...xs.filter(r => r.pin), ...xs.filter(r => !r.pin)];
}
const drMeta = r => [drKo(r).n, r.yr ? r.yr + '年' : '', r.ch].filter(Boolean).join(' · ');
function drProg(r) { const e = +r.eps || 0, s = +r.seen || 0; return e ? `<div class="drpg"><i style="width:${Math.min(100, s / e * 100).toFixed(0)}%"></i></div><span class="num muted drpt">${s}/${e}話${s >= e ? '・観終わった' : ''}</span>` : s ? `<span class="num muted drpt">${s}話まで</span>` : ''; }
function drCardH(r) {
  return `<div class="drc${r.pin ? ' pin' : ''}"><button class="drcb" data-act="drOpen" data-id="${esc(r.id)}"><b>${esc(r.ti)}</b>${r.orig ? `<small class="muted">${esc(r.orig)}</small>` : ''}<span class="muted dks">${esc(drMeta(r))}</span><span class="muted dks">${r.t === 'anm' ? (r.air ? esc(r.air) : '放送時間は未入力') : `主要キャスト ${r.castN || (r.cast ? String(r.cast).split('\n').filter(Boolean).length : 0)}人`}${(r.notes || []).length ? ` · メモ ${(r.notes || []).length}件` : ''}</span>${drProg(r)}</button>
    <button class="drpin${r.pin ? ' on' : ''}" data-act="drPin" data-id="${esc(r.id)}" aria-pressed="${!!r.pin}">${IC.pin}${r.pin ? 'ピン留め中' : 'ピン留め'}</button></div>`;
}
function drDetail(r) {
  const K = drKo(r), an = r.t === 'anm', tab = S.drTab || 'ov', notes = (r.notes || []).slice().sort((a, b) => (b.ep || 0) - (a.ep || 0) || (b.at || 0) - (a.at || 0)), vid = ytId(r.vid);
  const T = [['ov', '概要'], ['ep', '話数メモ'], ['cast', K.ca], ['link', '動画・リンク']];
  const body = tab === 'ep' ? `<div class="drst"><span>いま</span><button class="icb" data-act="drSeen" data-id="${esc(r.id)}" data-v="-1" aria-label="1話もどす">−</button><b class="num">${+r.seen || 0}</b><button class="icb" data-act="drSeen" data-id="${esc(r.id)}" data-v="1" aria-label="1話すすめる">＋</button><span>話まで観た${r.eps ? `（全${r.eps}話）` : ''}</span></div>${drProg(r)}
      <label class="f"><span>何話終了時点のメモ</span><input id="drEp" type="number" min="1" inputmode="numeric" value="${+r.seen || 1}"></label><label class="f"><span>メモ（あらすじ・気づき・気になった人物など）</span><textarea id="drNt" rows="4" maxlength="1200" placeholder="${an ? '例：2話終了。新しい仲間が入った。最後の手紙の差出人が気になる' : '例：2話終了。ガギョンが通訳生の試験に受かった。テウンはまだ正体に気づいていない'}"></textarea></label>
      <div class="row"><button class="btn pri sm" data-act="drNote" data-id="${esc(r.id)}">${IC.check}メモを保存</button></div>
      ${notes.length ? notes.map(n => `<div class="drn"><div class="drnh"><b>${n.ep}話終了</b><span class="muted num">${coDate(n.at)}</span><button class="lnk" data-act="drNoteDel" data-id="${esc(r.id)}" data-at="${n.at}">消す</button></div><div class="dks">${esc(n.tx).replace(/\n/g, '<br>')}</div></div>`).join('') : '<p class="muted dks">まだメモはありません。観たところまでのメモを残すと、続きを観る前に思い出せます。</p>'}`
    : tab === 'cast' ? `${r.cast ? `<div class="drcast">${String(r.cast).split('\n').filter(Boolean).map(l => { const [a, b] = l.split(/[：:]/); return `<div><b>${esc((b ? a : l).trim())}</b>${b ? `<span class="muted">${esc(b.trim())}</span>` : ''}</div>`; }).join('')}</div>` : `<p class="muted dks">${r.castN ? `画像では主要キャスト${r.castN}人と出ていますが、名前は写っていません。` : ''}「直す」から、1行に1人ずつ「役名：${K.by}」で入れられます。</p>`}${an && r.cast && r.wk ? '<p class="muted dks">Wikipediaから入れた役名と声優には、抜けや古い情報があるかもしれません。</p>' : ''}`
    : tab === 'link' ? `${vid ? ytEmbed(vid, r.ti + 'の予告') : '<p class="muted dks">予告編などの公式動画のURL（YouTube）を「直す」から入れると、ここで再生できます。</p>'}
      <div class="drl">${safeUrl(r.url) ? `<a class="btn sm" href="${esc(r.url)}" target="_blank" rel="noopener">${IC.globe}公式サイト</a>` : ''}${an && r.wk ? `<a class="btn sm" href="${esc(anWiki(r.wk))}" target="_blank" rel="noopener">${IC.ext}Wikipediaの記事</a>` : ''}${an && !safeUrl(r.url) ? `<a class="btn sm" href="https://www.google.com/search?q=${encodeURIComponent(r.ti + ' アニメ 公式サイト')}" target="_blank" rel="noopener">${IC.search}公式サイトを探す</a>` : ''}${/netflix/i.test([r.ch, r.vod].join(' ')) ? `<a class="btn sm" href="https://www.netflix.com/search?q=${encodeURIComponent(r.ti)}" target="_blank" rel="noopener">${IC.ext}Netflixで探す</a>` : ''}${(r.links || []).filter(l => safeUrl(l.u)).map(l => `<a class="btn sm" href="${esc(l.u)}" target="_blank" rel="noopener">${IC.link}${esc(l.l || 'リンク')}</a>`).join('')}</div>
      <p class="muted dks">Wikipediaなどのリンクは「直す」の「リンク」に、1行に1つ「名前 URL」で入れられます。</p>`
    : `${r.syn ? `<h4 class="drh4">あらすじ</h4><p class="dks drsyn">${esc(r.syn)}</p>` : ''}<h4 class="drh4">基本情報</h4><div class="drinfo">${[['種別', K.n], ['年', r.yr ? r.yr + '年' : ''], ['放送・配信', r.ch], ['初回', an ? anMd(r.st) : ''], ['放送', r.air], ['配信', r.vod], ['見逃し配信', r.cu], ['話数', r.eps ? `全${r.eps}話` : ''], ['制作', r.stu], an ? ['', ''] : ['主要キャスト', r.castN ? r.castN + '人' : '']].filter(x => x[1]).map(([k, v]) => `<div><span class="muted">${k}</span><b>${esc(v)}</b></div>`).join('')}</div>${an ? `<div class="row" style="margin-top:8px"><button class="btn sm${r.air ? '' : ' pri'}" data-act="anTime" data-id="${esc(r.id)}">${IC.search}${r.air ? '放送時間を選び直す' : '放送時間を探す'}</button></div>${r.airS ? `<p class="muted dks">放送時間：${esc(r.airS)}から</p>` : ''}` : ''}
      ${r.hl ? `<h4 class="drh4">Museの一言</h4><p class="dks">${esc(r.hl)}</p>` : ''}${r.museSrc ? `<p class="muted dks">放送・見逃し配信・一言：${esc(r.museSrc)}</p>` : ''}
      ${r.about ? `<h4 class="drh4">作品について</h4><blockquote class="drab">${esc(r.about)}</blockquote>` : ''}${r.src ? `<p class="muted dks">${esc(r.src)}</p>` : ''}`;
  return `<div class="drtop"><button class="btn sm" data-act="drBack">${IC.back}一覧へ</button><div class="row" style="gap:6px;margin-left:auto"><button class="btn sm" data-act="drEdit" data-id="${esc(r.id)}">${IC.edit}直す</button><button class="icb" data-act="drDel" data-id="${esc(r.id)}" aria-label="消す">${IC.trash}</button></div></div>
    <div class="card drdet"><div class="pad"><div class="muted dks drmeta">${esc(drMeta(r))}</div><h2 class="drti">${esc(r.ti)}</h2>${r.orig ? `<div class="muted">${esc(r.orig)}</div>` : ''}
    <button class="drpin${r.pin ? ' on' : ''}" data-act="drPin" data-id="${esc(r.id)}" aria-pressed="${!!r.pin}">${IC.pin}${r.pin ? 'ピン留め中' : 'ピン留め'}</button>
    <div class="drtabs" role="tablist">${T.map(([k, t]) => `<button role="tab" aria-selected="${tab === k}" class="${tab === k ? 'on' : ''}" data-act="drTab" data-v="${k}">${t}</button>`).join('')}</div><div class="drbody">${body}</div></div></div>`;
}
function drView() {
  const K = drK(), an = K.t === 'anm', all = drAll(), r = S[K.id] && get('health', S[K.id]);
  const chips = mdChips(an ? 'anime' : 'drama');
  if (r && r.t === K.t) return mdHd() + `<div class="page">${heroX(K.e, K.n + 'メモ', esc(r.ti))}${chips}${drDetail(r)}</div>`;
  const xs = drList(), s = S.drs || 'up';
  return mdHd() + `<div class="page">${heroX(K.e, K.n + 'メモ', all.length ? `${all.length}作品・観ている途中 ${all.filter(x => +x.seen > 0 && !(x.eps && +x.seen >= +x.eps)).length}作品` : `観た${K.n}を、話数ごとにメモ`)}${chips}
  ${!pass ? '<div class="card"><div class="empty">ログインすると、メモを作って同期できます。</div></div>' + (an ? anCard() : '') : `
  <div class="card drfind"><div class="pad"><label class="f"><span>作品名で探す</span><input id="drQ" type="search" value="${esc(S[K.q] || '')}" placeholder="作品名・原題・${K.ca}"></label>
    <div class="chips drsort">${[['add', '追加順'], ['up', '更新順'], ['ti', 'タイトル順']].map(([k, t]) => `<button class="chip${s === k ? ' on' : ''}" data-act="drSort" data-v="${k}">${t}</button>`).join('')}<button class="chip" data-act="drDir">${S.drd === 0 ? '昇順' : '降順'}</button><span class="muted num">${xs.length}件</span></div>
    <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><button class="btn sm pri" data-act="drNew">${IC.plus}作品を追加</button><button class="btn sm lime" data-act="drMuse">${IC.inbox}Museから取り込む</button>${all.length || an ? '' : '<button class="btn sm" data-act="drSeed">画像の4作品を取り込む</button>'}</div></div></div>
  ${drThisWeek()}
  <div id="drListBox">${xs.length ? xs.map(drCardH).join('') : `<div class="card"><div class="empty">${all.length ? '当てはまる作品がありません。' : an ? 'まだ作品がありません。下の「新作アニメ」から選ぶか、「作品を追加」で入れられます。' : 'まだ作品がありません。「画像の4作品を取り込む」で、100日の嘘・ブラッサム・べらぼう・御上先生を入れられます。'}</div></div>`}</div>${an ? anCard() : ''}`}</div>`;
}
function drSheet(id) {
  const r = id ? get('health', id) : {}; if (id && !r) return; const K = id ? drKo(r) : drK(), an = K.t === 'anm';
  openSheet(`<h2>${id ? '作品を直す' : '作品を追加'}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>タイトル</span><input id="drT" maxlength="120" value="${esc(r.ti || '')}"></label><label class="f"><span>原題（なくても可）</span><input id="drO" maxlength="80" value="${esc(r.orig || '')}"></label>
    <div class="scin"><label><span>年</span><input id="drY" maxlength="4" inputmode="numeric" value="${esc(r.yr || '')}"></label><label><span>全何話</span><input id="drE" type="number" min="0" inputmode="numeric" value="${esc(r.eps || '')}"></label><label><span>${an ? '主な声優の人数' : '主要キャスト人数'}</span><input id="drCN" type="number" min="0" inputmode="numeric" value="${esc(r.castN || '')}"></label></div>
    <label class="f"><span>放送・配信</span><input id="drC" maxlength="60" value="${esc(r.ch || '')}" placeholder="${K.ex}"></label>
    <div class="scin"><label><span>放送の曜日と時刻</span><input id="drAir" maxlength="40" value="${esc(r.air || '')}" placeholder="例：毎週日曜 21:00"></label><label><span>見逃し配信</span><input id="drCu" maxlength="60" value="${esc(r.cu || '')}" placeholder="${K.cu}"></label>${an ? `<label><span>初回の日</span><input id="drSt" type="date" value="${esc(r.st || '')}"></label>` : ''}</div>${an ? '<p class="muted dks">深夜は「月曜 25:30」でも「火曜 1:30」でも入れられます。</p>' : ''}
    <label class="f"><span>あらすじ</span><textarea id="drS" rows="3" maxlength="1200">${esc(r.syn || '')}</textarea></label><label class="f"><span>作品について</span><textarea id="drA" rows="2" maxlength="1200">${esc(r.about || '')}</textarea></label>
    <label class="f"><span>${K.ca}（1行に1人「役名：${K.by}」）</span><textarea id="drCa" rows="3" maxlength="1500">${esc(r.cast || '')}</textarea></label>
    <label class="f"><span>公式サイトのURL</span><input id="drU" type="url" maxlength="500" value="${esc(r.url || '')}" placeholder="https://"></label>
    <label class="f"><span>予告などの動画（YouTubeのURL）</span><input id="drV" type="url" maxlength="500" value="${esc(r.vid || '')}" placeholder="https://www.youtube.com/watch?v=..."></label>
    <label class="f"><span>リンク（1行に1つ「名前 URL」。例：作家のモデル https://ja.wikipedia.org/wiki/...）</span><textarea id="drL" rows="2" maxlength="1500">${esc((r.links || []).map(l => `${l.l} ${l.u}`).join('\n'))}</textarea></label>
    <div class="row" style="margin-top:8px"><button class="btn pri" data-act="drSave" data-id="${esc(id || '')}">${IC.check}保存</button></div></div></div>`);
}
VIEWS.media = (orig => () => S.mdk === 'drama' || S.mdk === 'anime' ? drView() : orig())(VIEWS.media);
Object.assign(ACT, {
  srMed: a => { const r = get('health', a.dataset.id); if (!r) return; if (r.t === 'md') { S.mdk = r.k; go('media'); } else { S.mdk = r.t === 'anm' ? 'anime' : 'drama'; S[drKo(r).id] = r.id; S.drTab = 'ov'; go('media'); } },
  drOpen: a => { const r = get('health', a.dataset.id); if (!r) return; S.mdk = r.t === 'anm' ? 'anime' : 'drama'; S[drKo(r).id] = r.id; S.drTab = 'ov'; render(); window.scrollTo(0, 0); },
  drBack: () => { S[drK().id] = ''; render(); },
  drTab: a => { S.drTab = a.dataset.v; softRender(); },
  drSort: a => { S.drs = a.dataset.v; softRender(); },
  drDir: () => { S.drd = S.drd === 0 ? 1 : 0; softRender(); },
  drNew: () => drSheet(''), drEdit: a => drSheet(a.dataset.id),
  drPin: a => { const r = get('health', a.dataset.id); if (r) { put('health', { ...r, pin: !r.pin }); softRender(); } },
  drSeen: a => { const r = get('health', a.dataset.id); if (!r) return; const e = +r.eps || 999, v = Math.max(0, Math.min(e, (+r.seen || 0) + +a.dataset.v)); put('health', { ...r, seen: v, up: Date.now() }); softRender(); },
  drNote: a => { const r = get('health', a.dataset.id), ep = parseInt($('#drEp').value, 10), tx = String($('#drNt').value || '').trim(); if (!r) return; if (!(ep > 0) || !tx) { toast('何話かと、メモを入れてください'); return; }
    const notes = (r.notes || []).filter(n => n.ep !== ep).concat([{ ep, tx: tx.slice(0, 1200), at: Date.now() }]); put('health', { ...r, notes, seen: Math.max(+r.seen || 0, ep), up: Date.now() }); toast(`${ep}話終了時点のメモを保存しました`); softRender(); },
  drNoteDel: a => { const r = get('health', a.dataset.id); if (!r || !confirm('このメモを消しますか？')) return; put('health', { ...r, notes: (r.notes || []).filter(n => String(n.at) !== a.dataset.at), up: Date.now() }); softRender(); },
  drDel: a => { const r = get('health', a.dataset.id); if (!r || !confirm(`「${r.ti}」を消しますか？メモも消えます。`)) return; del('health', r.id); S[drKo(r).id] = ''; render(); },
  drSave: a => { const ti = String($('#drT').value || '').trim(); if (!ti) { toast('タイトルを入れてください'); return; }
    const bad = ['#drU', '#drV'].map(s => String($(s).value || '').trim()).find(u => u && !safeUrl(u)); if (bad) { toast('URLは https:// から入れてください'); return; }
    if (String($('#drV').value || '').trim() && !ytId(String($('#drV').value).trim())) { toast('動画はYouTubeのURLを入れてください'); return; }
    const links = String($('#drL').value || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => { const m = l.match(/^(.*?)\s*(https?:\/\/\S+)$/); return m ? { l: m[1].trim().slice(0, 40) || 'リンク', u: m[2] } : null; }).filter(Boolean).slice(0, 12);
    const id = a.dataset.id, o = id ? get('health', id) || {} : {}, now = Date.now();
    const K = id ? drKo(o) : drK(), r = { ...o, t: K.t, id: id || K.t + ':' + now + ':' + Math.random().toString(36).slice(2, 6), ti: ti.slice(0, 120), orig: $('#drO').value.trim().slice(0, 80), yr: $('#drY').value.trim().slice(0, 4), eps: +$('#drE').value || 0, castN: +$('#drCN').value || 0, ch: $('#drC').value.trim().slice(0, 60), air: ($('#drAir') || { value: o.air || '' }).value.trim().slice(0, 40), cu: ($('#drCu') || { value: o.cu || '' }).value.trim().slice(0, 60),
      syn: $('#drS').value.trim(), about: $('#drA').value.trim(), cast: $('#drCa').value.trim(), ...($('#drSt') ? { st: $('#drSt').value } : {}), url: $('#drU').value.trim(), vid: $('#drV').value.trim(), links, at: o.at || now, up: now };
    put('health', r); closeSheet(); if (!id) S[K.id] = r.id; toast(id ? '直しました' : '追加しました'); render(); },
  drSeed: () => { if (!pass || drK().t !== 'drm' || drAll().length) return; const now = Date.now(); DR_SEED.forEach((x, i) => put('health', { t: 'drm', id: 'drm:' + now + ':' + i, ...x, seen: 0, notes: [], links: [], src: 'スクリーンショット（Threadsの投稿・Museのアプリの画面）から写しました。画像で切れている所は「…」にしています。', at: now - i, up: now - i }));
    toast('画像の4作品を取り込みました'); softRender(); },
});
document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'drQ') { S[drK().q] = t.value; const b = $('#drListBox'); if (b) { const xs = drList(); b.innerHTML = xs.length ? xs.map(drCardH).join('') : '<div class="card"><div class="empty">当てはまる作品がありません。</div></div>'; } } });
function aiuStrip() {
  if (!aiuNow().some(o => o.r && (aiuPct(o.r) != null || o.r.use != null))) return `<a class="aiulk" href="#aiuse">AIのトークン消費を記録する ›</a>`;   // 20261222c 記録がないあいだは小さなリンクだけ   // 記録がないあいだは1行 20261222c
  const xs = aiuNow(), got = xs.filter(o => o.r && (aiuPct(o.r) != null || o.r.use != null)), top = got.filter(o => aiuPct(o.r) != null).sort((a, b) => aiuPct(b.r) - aiuPct(a.r))[0], p = top ? Math.round(aiuPct(top.r)) : null;
  return `<a class="aiustrip" href="#aiuse">${IC.chart}<span><b>AIのトークン消費</b><small class="muted">${got.length ? `5つ中${got.length}つ記録${top ? ` · いちばん多いのは${top.s.nm} ${p}%（${aiuWhen(top.r.at)}時点）` : ''}` : 'ChatGPT・Claude・Duet・Muse・Grok　まだ記録なし'}</small></span><i class="aiumini ${p == null ? 'g' : aiuLv(top.r, p)}"><em style="width:${p || 0}%"></em></i>${IC.right}</a>`;
}

/* ===== Grok予想シミュレーター（トレード・ペーパーのみ） 20261222c =====
 *  Grokのクロ（スカウト・ガーディアン）の予想を取り込み、その時刻からの本物の値動き（Binance・Coinbaseの15分足）で
 *  「その通りに仮に売買していたら」を計算して答え合わせする。注文・送金・ウォレット接続はしない。投資の助言ではない。 */
const GRS0 = { id: 'grp:kuro-20261218-1049', at: Date.parse('2026-12-18T10:49:00+09:00'), cap: 10000, src: 'Grokのクロ（12/18 10:47〜10:52のmemecoinスキャン・5) ペーパートレード提案）',
  rule: '想定エントリー＝CoinGeckoの現在価格（10:49）、損切り＝24時間安値、利確＝24時間高値',
  picks: [{ s: 'DOGE', e: 0.04637, sl: 0.04452, tp: 0.04784, w: 10, ag: '2/4', why: '出来高は最大級。上値余地が小さくリスクリワード約0.8' },
    { s: 'PEPE', e: 0.00000382, sl: 0.00000368, tp: 0.00000393, w: 8, ag: '2/4', why: '流動性が厚い。コントラクト機能（送金停止・ブラックリスト）に注意' },
    { s: 'WIF', e: 0.1141, sl: 0.1039, tp: 0.1184, w: 7, ag: '3/4', why: '24h +9.1%と勢いがある一方、リスクリワードは約0.4' },
    { s: 'BONK', e: 0.00000194, sl: 0.00000184, tp: 0.00000198, w: 5, ag: '2/4', why: 'DEX流動性が薄め（上位5ペア合計50万ドル）' },
    { s: 'FARTCOIN', e: 0.06898, sl: 0.06275, tp: 0.07125, w: 5, ag: '3/4（過熱注意）', why: '7d +21.1%で過熱気味。Xに不審な宣伝投稿あり' }],
  note: 'いずれも現在価格が24時間高値寄りで、リスクリワードは1未満。押し目待ちの方が有利な局面（クロの見立て）。' };
// ガーディアン（リスク監査）12/18 13:54〜13:56 の判定。top10＝上位10保有者の割合（%）
const GRS_AU = { at: Date.parse('2026-12-18T13:56:00+09:00'), rows: [
  ['PEPE', 'ETH', 'CAUTION', -10, 3, 38.93, 'コントラクトは安全だが上位10で38.93%、売り件数が優勢'],
  ['WIF', 'SOL', 'CAUTION', -10, 2, 43.53, '権限放棄済みだが正体不明の上位2者が計約26%、LP全体ロック30%'],
  ['USELESS', 'SOL', 'CAUTION', -8, 1.5, 39.2, 'オンチェーンは健全だが上位10で39.2%、X上にリンク誘導の宣伝投稿が多数'],
  ['FARTCOIN', 'SOL', 'CAUTION', -8, 1.5, 31.25, 'オンチェーンは最良クラスだが、X上に報酬を装うリンク誘導投稿あり'],
  ['TRUMP', 'SOL', 'REJECT', null, 0, 87.99, '単一保有者64.61%・上位10で87.99%、FDVが時価総額の2.83倍、LPロック約0%'],
  ['NOT', 'TON', 'REJECT', null, 0, 42.9, '24h -38.54%の急落、DEX流動性が時価総額の0.8%'],
  ['EPIK', 'SOL', 'REJECT', null, 0, 64.67, '上位2者で約50%、流動性に対し出来高4.52倍、6h -11.86%で失速'],
  ['SIREN', 'BSC', 'REJECT', null, 0, 79.47, '24h -20.55%の急落、最大保有36.62%が正体不明、LP未ロック']] };
const grsAu = s => GRS_AU.rows.find(r => r[0] === s);
const grsPlans = () => { const xs = pass ? recs('health').filter(r => r.t === 'grp' && r.picks && r.picks.length).sort((a, b) => (b.at || 0) - (a.at || 0)) : []; return [...(GRSK.p ? [GRSK.p] : []), ...xs, GRS0]; };
// 20261222c いちばん新しい朝レポートの前向きの判定から、試す計画を作る（保存はしない。判定時刻のあとの最初の1時間足の始値で仮に買う）
const GRSK = { id: '', p: null, busy: 0 };
async function grsFromGrk() {
  let g = null; try { g = grk3(); } catch (e) { } if (!g || !g3At(g) || GRSK.busy || GRSK.id === g.r.id) return;
  const at = g3At(g), xs = g.rows.filter(x => /通過|買い/.test(G3L(x.v))).slice(0, 6); GRSK.id = g.r.id; GRSK.p = null; if (!xs.length) return;
  GRSK.busy = 1; const picks = [];
  try { for (const x of xs) { let B; try { B = await gtBars(x.tk); } catch (e) { continue; } const b = (B.c || []).find(c => c.t >= at); if (!b) continue;
      const e = b.o || b.c, a = gjAud(g, x.tk), sl = a.sl || 10, tp = a.tp || 18;
      picks.push({ s: x.tk, e, sl: e * (1 - sl / 100), tp: e * (1 + tp / 100), w: 10, ag: G3L(x.v), why: `${String(x.t || '').slice(0, 50)}（損切り−${sl}%・利確+${tp}%${a.sl || a.tp ? '' : '：レポートに書いていないので仮の値'}）` }); } }
  finally { GRSK.busy = 0; }
  if (picks.length) GRSK.p = { id: 'grk:' + g.r.id, at, cap: 10000, auto: 1, src: `Grokの朝レポート（${String(g.r.d).slice(5).replace('-', '/')}）の前向きの判定`, rule: '想定エントリー＝判定時刻のあとの最初の1時間足の始値、損切り・利確＝レポートの値（書いていなければ−10%・+18%）', picks };
  if (route() === 'grsim') { if (!S.grsP) GRS.res = null; render(); }
}
const grsPlan = () => grsPlans().find(p => p.id === S.grsP) || grsPlans()[0];
const GRS_C = {};   // 足のキャッシュ：記号:開始時刻 → { c:[{t,h,l,c}], ex, at }
async function grsBars(sy, t0) {
  const k = sy + ':' + t0, o = GRS_C[k]; if (o && Date.now() - o.at < 5 * 60e3) return o;
  let c = null, ex = '';
  try { if (LV_BN.includes(sy)) { const r = await lvF(`https://data-api.binance.vision/api/v3/klines?symbol=${sy}USDT&interval=15m&startTime=${t0}&limit=1000`);
      if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) { c = j.map(x => ({ t: +x[0], o: +x[1], h: +x[2], l: +x[3], c: +x[4], v: +x[5] || 0 })); ex = 'Binance'; } } } } catch (e) { }
  if (!c && LV_CB.includes(sy)) { try { const g = Date.now() - t0 > 70 * 36e5 ? 3600 : 900, r = await lvF(`https://api.exchange.coinbase.com/products/${sy}-USD/candles?granularity=${g}&start=${new Date(t0).toISOString()}&end=${new Date(Math.min(Date.now(), t0 + 290 * g * 1000)).toISOString()}`);
      if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) { c = j.map(x => ({ t: x[0] * 1000, l: +x[1], h: +x[2], o: +x[3], c: +x[4], v: +x[5] || 0 })).sort((a, b) => a.t - b.t); ex = 'Coinbase'; } } } catch (e) { } }
  const v = { c: (c || []).filter(x => x.t >= t0 - 15 * 60e3 && x.h > 0 && x.l > 0), ex, at: Date.now(), err: c ? '' : 'この銘柄の値動きを読めませんでした' };
  return (GRS_C[k] = v);
}
// 1件の売買を、足の上でたどる（同じ足で損切りと利確の両方に届いたら、損切りが先とみなす＝控えめに見る）
function grsWalk(p, bars) {
  for (const b of bars) { if (b.l <= p.sl && b.h >= p.tp) return { st: 'sl', x: p.sl, t: b.t, both: 1 }; if (b.l <= p.sl) return { st: 'sl', x: p.sl, t: b.t }; if (b.h >= p.tp) return { st: 'tp', x: p.tp, t: b.t }; }
  const L = bars[bars.length - 1]; return L ? { st: 'open', x: L.c, t: L.t } : { st: 'nodata' };
}
function grsVariant(plan, v) {   // v: grok（そのまま）/ guard（ガーディアンの条件で直す）
  return plan.picks.map(p => { if (v !== 'guard') return { ...p };
    const a = grsAu(p.s); if (!a) return { ...p, skip: 'ガーディアンの監査に入っていない' }; if (a[2] === 'REJECT') return { ...p, skip: 'ガーディアンが除外（REJECT）' };
    return { ...p, w: Math.min(p.w, a[4]), sl: Math.max(p.sl, p.e * (1 + a[3] / 100)), cap: `配分上限${a[4]}%・損切り${a[3]}%` }; });
}
const GRS = { busy: false, res: null, key: '', err: '' };
async function grsRun() {
  const plan = grsPlan(), v = S.grsV || 'grok', key = plan.id + ':' + v + ':' + (S.grsCap || plan.cap); if (GRS.busy) return;
  GRS.busy = true; GRS.err = ''; grsPaint();
  try {
    const cap = +S.grsCap || plan.cap || 10000, ps = grsVariant(plan, v), out = [];
    for (const p of ps) { const b = p.skip ? { c: [] } : await grsBars(p.s, plan.at); out.push({ ...p, amt: p.skip ? 0 : cap * p.w / 100, bars: b.c, ex: b.ex, err: b.err, r: p.skip ? null : grsWalk(p, b.c) }); }
    // 15分ごとの資産の推移（現金＋建玉の時価）。比較：同じ金額で同じ銘柄を買って持ち続けた場合
    const T = [...new Set(out.flatMap(x => x.bars.map(b => b.t)))].sort((a, b) => a - b), eq = [], hold = [];
    T.forEach(t => { let e = cap, h = cap; out.forEach(x => { if (!x.amt || !x.bars.length) return; const b = x.bars.filter(q => q.t <= t).slice(-1)[0], px = b ? b.c : x.e;
      const closed = x.r && x.r.st !== 'open' && x.r.t <= t; e += x.amt * ((closed ? x.r.x : px) / x.e - 1); h += x.amt * (px / x.e - 1); }); eq.push([t, e]); hold.push([t, h]); });
    let pk = cap, dd = 0; eq.forEach(([, e]) => { pk = Math.max(pk, e); dd = Math.min(dd, e / pk - 1); });
    GRS.res = { key, plan, v, cap, out, eq, hold, dd, at: Date.now() };
  } catch (e) { GRS.err = lvNet(e); }
  GRS.busy = false; grsPaint();
}
const grsUsd = v => (v < 0 ? '−' : '+') + '$' + Math.abs(v).toLocaleString('en-US', { maximumFractionDigits: 2, minimumFractionDigits: 2 });
const grsPct = v => (v < 0 ? '−' : '+') + Math.abs(v * 100).toFixed(2) + '%';
const grsTm = t => new Date(t).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
const GRS_ST = { tp: ['利確に届いた', 'w'], sl: ['損切りに届いた', 'l'], open: ['まだ保有中（いまの値で評価）', 'o'], nodata: ['値動きを読めず', 'n'] };
function grsChart(R, f) {
  const W = 340, H = 150, P = 6, xs = R.eq, all = [...R.eq, ...R.hold].map(x => x[1]).concat([R.cap]), lo = Math.min(...all), hi = Math.max(...all), sp = hi - lo || 1;
  const n = Math.max(2, Math.round(xs.length * (f == null ? 1 : f))), X = i => P + (W - 2 * P) * i / Math.max(1, xs.length - 1), Y = v => H - P - (H - 2 * P) * (v - lo) / sp;
  const pl = a => a.slice(0, n).map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x[1]).toFixed(1)}`).join('');
  const ev = R.out.filter(x => x.r && (x.r.st === 'tp' || x.r.st === 'sl')).map(x => { const i = xs.findIndex(q => q[0] >= x.r.t); return i >= 0 && i < n ? `<g><circle cx="${X(i).toFixed(1)}" cy="${Y(xs[i][1]).toFixed(1)}" r="4" fill="${x.r.st === 'tp' ? 'var(--g2)' : 'var(--red)'}"/><text x="${X(i).toFixed(1)}" y="${(Y(xs[i][1]) - 7).toFixed(1)}" text-anchor="middle" font-size="9" fill="var(--sub)">${esc(x.s)}</text></g>` : ''; }).join('');
  return `<svg class="grsch" viewBox="0 0 ${W} ${H}" role="img" aria-label="仮の資産の推移"><line x1="${P}" x2="${W - P}" y1="${Y(R.cap).toFixed(1)}" y2="${Y(R.cap).toFixed(1)}" stroke="var(--line)" stroke-dasharray="3 3"/>
    <path d="${pl(R.hold)}" fill="none" stroke="var(--sub)" stroke-width="1.4" stroke-dasharray="4 3"/><path d="${pl(xs)}" fill="none" stroke="var(--blue)" stroke-width="2.2"/>${ev}</svg>`;
}
function grsLog(R, f) {
  const end = R.eq.length ? R.eq[Math.max(0, Math.round((R.eq.length - 1) * (f == null ? 1 : f)))][0] : 0, L = [];
  R.out.forEach(x => { if (x.skip) return; L.push([R.plan.at, 'buy', `SIM BUY ${x.s} $${Math.round(x.amt).toLocaleString()} @ ${lvFmt(x.e)}（利確 ${lvFmt(x.tp)}・損切り ${lvFmt(x.sl)}）`]);
    if (x.r && (x.r.st === 'tp' || x.r.st === 'sl')) L.push([x.r.t, x.r.st, `SIM SELL ${x.s} @ ${lvFmt(x.r.x)} · ${x.r.st === 'tp' ? '利確' : '損切り'} ${grsUsd(x.amt * (x.r.x / x.e - 1))}${x.r.both ? '（同じ足で両方に届いたので損切りとみなした）' : ''}`]); });
  return L.filter(l => l[0] <= end).sort((a, b) => b[0] - a[0]).slice(0, 12).map(l => `<div class="grsl ${l[1]}"><span class="num">${grsTm(l[0])}</span><span>${esc(l[2])}</span></div>`).join('');
}
function grsResHtml() {
  const R = GRS.res, plan = grsPlan(), v = S.grsV || 'grok', key = plan.id + ':' + v + ':' + (S.grsCap || plan.cap);
  if (GRS.busy) return '<p class="muted dks">本物の値動きを読んでいます…</p>';
  if (GRS.err) return `<p class="dks" style="color:var(--red)">読み込めませんでした：${esc(GRS.err)}</p>`;
  if (R && R.key === key && R.eq.length < 2) return `<p class="dks" style="color:var(--red)">どの銘柄の値動きも読めませんでした（${esc((R.out.find(x => x.err) || {}).err || '回数の上限のことが多いです')}）。少し待ってから、もう一度押してください。</p>`;
  if (!R || R.key !== key) return `<p class="muted dks">「本物の値動きで答え合わせ」を押すと、${grsTm(plan.at)}から今までの15分足で計算します。</p>`;
  const act = R.out.filter(x => x.amt), real = act.reduce((s, x) => s + (x.r && x.r.st !== 'nodata' ? x.amt * (x.r.x / x.e - 1) : 0), 0), L = R.eq[R.eq.length - 1], H = R.hold[R.hold.length - 1];
  const nTp = act.filter(x => x.r && x.r.st === 'tp').length, nSl = act.filter(x => x.r && x.r.st === 'sl').length, nOp = act.filter(x => x.r && x.r.st === 'open').length, inv = act.reduce((s, x) => s + x.amt, 0);
  return `<div class="gbaw">${gbaHtml(R)}<div class="gbatoast" id="gbaToast" hidden></div></div>
    <div class="row" style="gap:6px;margin:8px 0"><button class="btn sm lime" data-act="grsPlay">${IC.pulse}リプレイ（早送りで再生）</button><span class="muted num" id="grsClock">${L ? grsTm(L[0]) + 'まで' : ''}</span></div>
    <div class="kbleg"><span>この予想どおりに売買：${grsUsd(real)}（${grsPct(real / R.cap)}）</span><span>同じ銘柄を持ち続けた場合：${H ? grsUsd(H[1] - R.cap) : '—'}</span><span>利確 ${nTp}・損切り ${nSl}・保有中 ${nOp}</span></div>
    <div class="sec" style="margin:10px 0 4px;padding:0"><h3>銘柄ごとの答え合わせ</h3></div>
    <div class="grstb">${R.out.map(x => { const s = x.skip ? null : x.r ? GRS_ST[x.r.st] : GRS_ST.nodata, pl = x.r && x.r.st !== 'nodata' ? x.amt * (x.r.x / x.e - 1) : 0;
      return `<div class="grsr${x.skip ? ' sk' : ''}"><div class="grsr1"><b>${esc(x.s)}</b>${x.skip ? `<span class="cobadge">見送り</span>` : `<span class="grsst ${s[1]}">${s[0]}</span>`}<span class="num grspl" style="color:${pl >= 0 ? 'var(--g2)' : 'var(--red)'}">${x.skip ? '' : grsUsd(pl)}</span></div>
        <div class="grsr2 num muted">${x.skip ? esc(x.skip) : `$${Math.round(x.amt).toLocaleString()}（${x.w}%）· 入 ${lvFmt(x.e)} → ${x.r && x.r.st !== 'nodata' ? `${lvFmt(x.r.x)}（${grsPct(x.r.x / x.e - 1)}）· ${grsTm(x.r.t)}` : '—'} · 利確 ${lvFmt(x.tp)} · 損切り ${lvFmt(x.sl)}${x.cap ? ' · ' + esc(x.cap) : ''}${x.ex ? ' · ' + esc(x.ex) : ''}`}</div>
        ${!x.skip && x.bars.length > 1 ? grsSpark(x) : ''}</div>`; }).join('')}</div>
    <p class="muted dks">${grsTm(R.at)}に計算。値動きはBinance（なければCoinbase）の15分足で、Grokが使ったCoinGeckoの値とは少しずれます。投入 $${Math.round(inv).toLocaleString()}、残り $${Math.round(R.cap - inv).toLocaleString()} は現金のまま。手数料・すべりは入れていません。</p>`;
}
function grsSpark(x) {
  const b = x.bars, W = 300, H = 34, vs = b.map(q => q.c).concat([x.sl, x.tp, x.e]), lo = Math.min(...vs), hi = Math.max(...vs), sp = hi - lo || 1, X = i => 2 + (W - 4) * i / (b.length - 1), Y = v => H - 2 - (H - 4) * (v - lo) / sp;
  return `<svg class="grssp" viewBox="0 0 ${W} ${H}" aria-hidden="true"><line x1="0" x2="${W}" y1="${Y(x.tp).toFixed(1)}" y2="${Y(x.tp).toFixed(1)}" stroke="var(--g2)" stroke-dasharray="2 3"/><line x1="0" x2="${W}" y1="${Y(x.sl).toFixed(1)}" y2="${Y(x.sl).toFixed(1)}" stroke="var(--red)" stroke-dasharray="2 3"/><line x1="0" x2="${W}" y1="${Y(x.e).toFixed(1)}" y2="${Y(x.e).toFixed(1)}" stroke="var(--line)"/><path d="${b.map((q, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(q.c).toFixed(1)}`).join('')}" fill="none" stroke="var(--tx)" stroke-width="1.2"/></svg>`;
}
/* ===== Grok Bot風の画面 20261222c =====
 *  Grokが「見た目の完成度は2本目（Grok Bot Advanced）が1番、中身は自作が1番」と評価したのに合わせ、
 *  中身（本物の15分足での答え合わせ）はそのままに、暗い取引画面・ローソク足・損益グラフ・Botログ・建玉表の形で見せる。現物・レバレッジなし。 */
const gbaHm = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
const gbaEnd = (R, f) => R.eq.length ? R.eq[Math.max(0, Math.round((R.eq.length - 1) * (f == null ? 1 : f)))][0] : Date.now();
function gbaState(x, tE) {   // tEの時点での、1件の状態
  if (x.skip || !x.bars.length) return { st: 'none', px: x.e, pl: 0 };
  const b = x.bars.filter(q => q.t <= tE).slice(-1)[0], px = b ? b.c : x.e, closed = x.r && (x.r.st === 'tp' || x.r.st === 'sl') && x.r.t <= tE;
  return closed ? { st: x.r.st, px: x.r.x, pl: x.amt * (x.r.x / x.e - 1), t: x.r.t } : { st: 'open', px, pl: x.amt * (px / x.e - 1) };
}
function gbaCandle(x, tE) {
  const bs = x.bars.filter(q => q.t <= tE).slice(-64); if (bs.length < 2) return '<div class="gbanone">値動きを読めませんでした</div>';
  const mas = x.ma ? bs.map(q => x.ma.get(q.t) || []) : [], W = 360, H = 176, VH = 26, P = 10, RX = 54, vs = bs.flatMap(q => [q.h, q.l]).concat([x.e, x.sl, x.tp], mas.flat().filter(v => v > 0)), lo = Math.min(...vs), hi = Math.max(...vs), sp = hi - lo || hi * .01 || 1;
  const cw = (W - RX - P) / bs.length, X = i => P + cw * (i + .5), Y = v => P + (H - 2 * P) * (1 - (v - lo) / sp), vmax = Math.max(...bs.map(q => q.v || 0)) || 1, s = gbaState(x, tE);
  const lines = [[x.tp, 'TP ' + lvFmt(x.tp), '#26c281'], [x.sl, 'SL ' + lvFmt(x.sl), '#f0465a'], [x.e, `${x.side || 'LONG'}${x.hideAmt ? '' : ` $${Math.round(x.amt).toLocaleString()}`} @ ${lvFmt(x.e)}`, '#c8f031']];
  const ex = s.st === 'tp' || s.st === 'sl' ? bs.findIndex(q => q.t >= s.t) : -1;
  return `<svg class="gbac" viewBox="0 0 ${W} ${H + VH + 14}" role="img" aria-label="${esc(x.s)}の15分足">
    ${[0, .25, .5, .75, 1].map(k => `<line x1="${P}" x2="${W - RX}" y1="${(P + (H - 2 * P) * k).toFixed(1)}" y2="${(P + (H - 2 * P) * k).toFixed(1)}" stroke="#ffffff10"/><text x="${W - RX + 4}" y="${(P + (H - 2 * P) * k + 3).toFixed(1)}" font-size="8.5" fill="#8b93a1">${lvFmt(hi - sp * k)}</text>`).join('')}
    ${bs.map((q, i) => { const o = q.o || (i ? bs[i - 1].c : q.c), up = q.c >= o, c = up ? '#26c281' : '#f0465a', y1 = Y(Math.max(o, q.c)), y2 = Y(Math.min(o, q.c));
      return `<line x1="${X(i).toFixed(1)}" x2="${X(i).toFixed(1)}" y1="${Y(q.h).toFixed(1)}" y2="${Y(q.l).toFixed(1)}" stroke="${c}" stroke-width="1"/><rect x="${(X(i) - cw * .34).toFixed(1)}" y="${y1.toFixed(1)}" width="${Math.max(1, cw * .68).toFixed(1)}" height="${Math.max(1, y2 - y1).toFixed(1)}" fill="${c}"/>
        <rect x="${(X(i) - cw * .34).toFixed(1)}" y="${(H + VH - VH * (q.v || 0) / vmax + 6).toFixed(1)}" width="${Math.max(1, cw * .68).toFixed(1)}" height="${(VH * (q.v || 0) / vmax).toFixed(1)}" fill="${c}55"/>`; }).join('')}
    ${lines.map(([v, t, c]) => `<line x1="${P}" x2="${W - RX}" y1="${Y(v).toFixed(1)}" y2="${Y(v).toFixed(1)}" stroke="${c}" stroke-dasharray="4 3" stroke-width="1"/><rect x="${P + 2}" y="${(Y(v) - 7).toFixed(1)}" width="${t.length * 5.1 + 8}" height="13" rx="2" fill="${c}"/><text x="${P + 6}" y="${(Y(v) + 3).toFixed(1)}" font-size="8.5" font-weight="700" fill="#0b0e11">${esc(t)}</text>`).join('')}
    ${x.ma ? [0, 1, 2].map(k => { const pts = mas.map((m, i) => m[k] > 0 ? `${X(i).toFixed(1)},${Y(m[k]).toFixed(1)}` : '').filter(Boolean); return pts.length > 1 ? `<polyline points="${pts.join(' ')}" fill="none" stroke="${GT_MAC[k]}" stroke-width="1.3" opacity=".95"/>` : ''; }).join('') : ''}
    ${ex >= 0 ? `<g><circle cx="${X(ex).toFixed(1)}" cy="${Y(s.px).toFixed(1)}" r="4" fill="#fff" stroke="#0b0e11"/><rect x="${Math.min(W - RX - 74, X(ex) - 34).toFixed(1)}" y="${(Y(s.px) + (s.st === 'tp' ? -22 : 8)).toFixed(1)}" width="70" height="13" rx="2" fill="#2a2f37"/><text x="${(Math.min(W - RX - 74, X(ex) - 34) + 4).toFixed(1)}" y="${(Y(s.px) + (s.st === 'tp' ? -12 : 18)).toFixed(1)}" font-size="8.5" fill="#fff">EXIT ${lvFmt(s.px)}</text></g>` : ''}
    <rect x="${W - RX + 1}" y="${(Y(s.px) - 7).toFixed(1)}" width="${RX - 2}" height="14" rx="2" fill="${s.pl >= 0 ? '#26c281' : '#f0465a'}"/><text x="${W - RX + 4}" y="${(Y(s.px) + 3).toFixed(1)}" font-size="8.5" font-weight="700" fill="#0b0e11">${lvFmt(s.px)}</text>
    <text x="${P}" y="${H + VH + 13}" font-size="8.5" fill="#8b93a1">${gbaHm(bs[0].t)}</text><text x="${W - RX}" y="${H + VH + 13}" text-anchor="end" font-size="8.5" fill="#8b93a1">${gbaHm(bs[bs.length - 1].t)}</text></svg>`;
}
function gbaPnl(R, f) {
  const n = Math.max(2, Math.round(R.eq.length * (f == null ? 1 : f))), xs = R.eq.slice(0, n).map(([t, e]) => [t, e - R.cap]), vs = xs.map(x => x[1]).concat([0]), lo = Math.min(...vs), hi = Math.max(...vs), sp = hi - lo || 1;
  const W = 340, H = 92, P = 8, X = i => P + (W - 2 * P) * i / Math.max(1, R.eq.length - 1), Y = v => H - P - (H - 2 * P) * (v - lo) / sp, L = xs[xs.length - 1][1], tE = xs[xs.length - 1][0];
  const dots = R.out.filter(x => x.r && (x.r.st === 'tp' || x.r.st === 'sl') && x.r.t <= tE).map(x => { const i = xs.findIndex(q => q[0] >= x.r.t); const pl = x.amt * (x.r.x / x.e - 1); return i < 0 ? '' : `<circle cx="${X(i).toFixed(1)}" cy="${Y(xs[i][1]).toFixed(1)}" r="4.5" fill="${pl >= 0 ? '#26c281' : '#f0465a'}" stroke="#0b0e11" stroke-width="1.5"/><text x="${X(i).toFixed(1)}" y="${(Y(xs[i][1]) - 8).toFixed(1)}" text-anchor="middle" font-size="8" fill="#cfd5dd">${pl >= 0 ? '+' : '−'}${Math.abs(pl).toFixed(0)}</text>`; }).join('');
  const d = xs.map((x, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(x[1]).toFixed(1)}`).join(''), col = L >= 0 ? '#c8f031' : '#f0465a';
  return `<svg class="gbap" viewBox="0 0 ${W} ${H}" role="img" aria-label="仮の損益の推移"><line x1="${P}" x2="${W - P}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#ffffff22" stroke-dasharray="3 3"/>
    <path d="${d}L${X(n - 1).toFixed(1)} ${Y(0).toFixed(1)}L${X(0).toFixed(1)} ${Y(0).toFixed(1)}Z" fill="${col}18"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2"/>${dots}
    <rect x="${Math.min(W - 58, X(n - 1) - 26).toFixed(1)}" y="${Math.max(0, Y(L) - 20).toFixed(1)}" width="54" height="13" rx="2" fill="${col}"/><text x="${(Math.min(W - 58, X(n - 1) - 26) + 27).toFixed(1)}" y="${(Math.max(0, Y(L) - 20) + 10).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#0b0e11">${L >= 0 ? '+' : '−'}${Math.abs(L).toFixed(2)}</text></svg>`;
}
function gbaLog(R, tE) {
  const L = [[R.plan.at - 60e3, 'SCAN', `${R.out.length}銘柄を確認 · ${R.plan.src ? 'クロのスキャン' : 'Grokの予想'}`]];
  R.out.forEach(x => { if (x.skip) { L.push([R.plan.at, 'RISK', `${x.s} 見送り · ${x.skip}`]); return; }
    if (x.ag) L.push([R.plan.at, 'SIGNAL', `${x.s} 合意 ${x.ag}${x.cap ? ' · ' + x.cap : ''}`]);
    L.push([R.plan.at + 1, 'LONG', `${(x.amt / x.e).toLocaleString('en-US', { maximumFractionDigits: 0 })} ${x.s} @ ${lvFmt(x.e)}`]);
    if (x.r && (x.r.st === 'tp' || x.r.st === 'sl')) L.push([x.r.t, 'EXIT', `${x.s} ${x.r.st === 'tp' ? '利確' : '損切り'} ${grsUsd(x.amt * (x.r.x / x.e - 1))}`]); });
  return L.filter(l => l[0] <= tE).sort((a, b) => b[0] - a[0]).slice(0, 9).map(l => `<div class="gbal ${l[1].toLowerCase()}"><span class="num">${gbaHm(l[0])}</span><b>${l[1]}</b><span>${esc(l[2])}</span></div>`).join('');
}
function gbaPos(R, tE) {
  const act = R.out.filter(x => x.amt && x.bars.length), op = act.filter(x => gbaState(x, tE).st === 'open'), cl = act.filter(x => /tp|sl/.test(gbaState(x, tE).st)), tab = S.gbaTab || 'pos', xs = tab === 'pos' ? op : cl;
  return `<div class="gbatabs"><button class="${tab === 'pos' ? 'on' : ''}" data-act="gbaTab" data-v="pos">建玉（${op.length}）</button><button class="${tab === 'his' ? 'on' : ''}" data-act="gbaTab" data-v="his">売買の履歴（${cl.length}）</button></div>
    <div class="gbatw"><table class="gbat"><thead><tr><th>銘柄</th><th>数量</th><th>入った値</th><th>${tab === 'pos' ? 'いまの値' : '出た値'}</th><th>損益</th><th>利確/損切り</th></tr></thead><tbody>
    ${xs.length ? xs.map(x => { const s = gbaState(x, tE); return `<tr><td><b>${esc(x.s)}</b><small>現物</small></td><td class="num">${(x.amt / x.e).toLocaleString('en-US', { maximumFractionDigits: 0 })}</td><td class="num">${lvFmt(x.e)}</td><td class="num">${lvFmt(s.px)}</td><td class="num ${s.pl >= 0 ? 'up' : 'dn'}">${grsUsd(s.pl)}<small>${grsPct(s.px / x.e - 1)}</small></td><td class="num">${lvFmt(x.tp)}<small>${lvFmt(x.sl)}</small></td></tr>`; }).join('') : `<tr><td colspan="6" class="gbanone">${tab === 'pos' ? '建玉はありません' : 'まだ売買はありません'}</td></tr>`}</tbody></table></div>`;
}
function gbaHtml(R, f) {
  const tE = gbaEnd(R, f), act = R.out.filter(x => x.amt && x.bars.length), sym = act.find(x => x.s === S.gbaSym) || act[0], st = act.map(x => [x, gbaState(x, tE)]);
  const real = st.reduce((s, [, q]) => s + q.pl, 0), done = st.filter(([, q]) => q.st === 'tp' || q.st === 'sl'), win = done.filter(([, q]) => q.pl > 0).length, best = Math.max(0, ...done.map(([, q]) => q.pl)), unr = st.filter(([, q]) => q.st === 'open').reduce((s, [, q]) => s + q.pl, 0);
  return `<div class="gba" id="gba"><div class="gbah"><b>Grok Bot <span>Sim</span></b><span class="gbachip">ペーパー・現物</span><span class="gbabal num">残高 ${(R.cap + real).toLocaleString('en-US', { maximumFractionDigits: 2 })} USD</span><span class="num gbatm">${grsTm(tE)}</span></div>
    <div class="gbasy">${act.map(x => { const s = gbaState(x, tE), ch = s.px / x.e - 1; return `<button class="${x === sym ? 'on' : ''}" data-act="gbaSym" data-v="${esc(x.s)}"><b>${esc(x.s)}</b><span class="num">${lvFmt(s.px)}</span><small class="num ${ch >= 0 ? 'up' : 'dn'}">${grsPct(ch)}${s.st !== 'open' ? (s.st === 'tp' ? ' 利確' : ' 損切') : ''}</small></button>`; }).join('')}</div>
    ${sym ? `<div class="gbachd"><span class="num"><b>${esc(sym.s)}/USDT</b> 15m · ${esc(sym.ex || '')}</span><span class="muted">grok scanning · ${sym.ag ? '合意 ' + esc(sym.ag) : 'risk'}</span></div><div class="gbach">${gbaCandle(sym, tE)}</div>` : ''}
    <div class="gbag"><div class="gbabox"><div class="gbabt">ポートフォリオ<small class="num">元手 ${R.cap.toLocaleString()} USD から</small></div>
      <div class="gbapl num ${real >= 0 ? 'up' : 'dn'}">${real >= 0 ? '+' : '−'}${Math.abs(real).toFixed(2)}<small>USD</small></div>
      <div class="gbakv"><span><small>含み損益</small><b class="num">${grsUsd(unr)}</b></span><span><small>最高の1件</small><b class="num">${best ? '+$' + best.toFixed(2) : '—'}</b></span><span><small>勝ち/負け</small><b class="num">${win}W ${done.length - win}L</b></span><span><small>勝率</small><b class="num">${done.length ? Math.round(win / done.length * 100) + '%' : '—'}</b></span><span><small>元手比</small><b class="num">${grsPct(real / R.cap)}</b></span><span><small>最大の下落</small><b class="num">${grsPct(R.dd)}</b></span></div>
      <div id="gbaPnl">${gbaPnl(R, f)}</div></div>
    <div class="gbabox"><div class="gbabt">Grok Bot ログ<small>${act.length}銘柄</small></div><div class="gbalog">${gbaLog(R, tE)}</div></div></div>
    ${gbaPos(R, tE)}</div>`;
}
function grsPaint() { const b = $('#grsRes'); if (b) b.innerHTML = grsResHtml(); }
function grsPlay() {
  const R = GRS.res; if (!R || R.eq.length < 2) return; const red = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches, T = red ? 1 : 8000, t0 = performance.now(), seen = new Set(); let last = 0;
  const toast = x => { const el = $('#gbaToast'); if (!el || red) return; el.hidden = false; el.innerHTML = `<b>Grok Bot</b><span>${esc(x.s)}を${x.r.st === 'tp' ? '利確' : '損切り'} ${grsUsd(x.amt * (x.r.x / x.e - 1))}</span><small class="num">${gbaHm(x.r.t)}</small>`;
    clearTimeout(GRS.tq); GRS.tq = setTimeout(() => { const e = $('#gbaToast'); if (e) e.hidden = true; }, 1800); };
  const step = now => { const f = Math.min(1, (now - t0) / T), g = $('#gba'), ck = $('#grsClock'); if (!g || GRS.res !== R) return;
    if (now - last > 80 || f >= 1) { last = now; const tE = gbaEnd(R, f); g.outerHTML = gbaHtml(R, f); if (ck) ck.textContent = grsTm(tE);
      R.out.forEach(x => { if (x.amt && x.r && /tp|sl/.test(x.r.st) && x.r.t <= tE && !seen.has(x.s)) { seen.add(x.s); toast(x); } }); }
    if (f < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
// Grokの文から「銘柄 エントリー 損切り 利確 割合%」を読む（表をコピーした形・1行の形のどちらでも）
function grsParse(t) {
  const s = String(t || '').replace(/[，,](?=\d{3}\b)/g, '').replace(/\$/g, ''), picks = [], seen = new Set();
  const re = /(?:^|[\s|｜])([A-Z][A-Z0-9]{1,11})[\s|｜:：]+(\d+(?:\.\d+)?)[\s|｜]+(\d+(?:\.\d+)?)[\s|｜]+(\d+(?:\.\d+)?)[\s|｜]+(\d{1,2}(?:\.\d+)?)\s*[%％]([^\n]*)/g; let m;
  while ((m = re.exec(s))) { const [, sy, e, sl, tp, w, rest] = m; const E = +e, SL = +sl, TP = +tp; if (seen.has(sy) || !(E > 0) || !(SL < E && TP > E)) continue; seen.add(sy);
    picks.push({ s: sy, e: E, sl: SL, tp: TP, w: +w, why: String(rest || '').replace(/^[\s|｜（(]*\$?[\d,]*[)）]?\s*[|｜]?\s*/, '').trim().slice(0, 80) }); }
  const cap = (s.match(/仮想資金\s*[：:]?\s*(\d{3,9})/) || [])[1], tm = s.match(/(20\d\d)[-/](\d{1,2})[-/](\d{1,2})\s+(\d{1,2}):(\d{2})/);
  return { picks: picks.slice(0, 12), cap: cap ? +cap : 0, at: tm ? Date.parse(`${tm[1]}-${tm[2].padStart(2, '0')}-${tm[3].padStart(2, '0')}T${tm[4].padStart(2, '0')}:${tm[5]}:00+09:00`) : 0 };
}
function grsSafety() {
  return `<div class="grsafe">${GRS_AU.rows.map(r => `<div class="grsa ${r[2] === 'REJECT' ? 'rj' : 'ca'}"><div class="grsa1"><b>${r[0]}</b><span class="muted">${r[1]}</span><span class="ovd ${r[2] === 'REJECT' ? 's' : 'c'}">${esc(G3L(r[2]))}</span><span class="num muted">${r[3] == null ? '入らない' : `損切り${r[3]}% · 上限${r[4]}%`}</span></div>
    <div class="grsh" title="上位10保有者の割合"><i style="width:${Math.min(100, r[5])}%"></i><span class="num">上位10 ${r[5]}%</span></div><div class="muted dks">${esc(r[6])}</div></div>`).join('')}</div>`;
}
VIEWS.grsim = () => {
  if (pass && !GRSK.busy) setTimeout(() => grsFromGrk(), 0);   // 20261222c
  const plan = grsPlan(), v = S.grsV || 'grok', cap = +S.grsCap || plan.cap || 10000, ps = grsVariant(plan, v), inv = ps.reduce((s, p) => s + (p.skip ? 0 : p.w), 0), pls = grsPlans();
  if (!GRS.busy && (!GRS.res || GRS.res.key !== plan.id + ':' + v + ':' + (S.grsCap || plan.cap)) && !S.grsAuto) { S.grsAuto = 1; setTimeout(() => { S.grsAuto = 0; if (route() === 'grsim') grsRun(); }, 0); }
  if (S.gtAuto && !GT.busy) setTimeout(() => { S.gtAuto = 0; if (route() === 'grsim') gtExec(); }, 0);
  return hd('Grok予想シミュレーター') + `<div class="page">${heroX('GROK SIM · ペーパー', 'Grok予想シミュレーター', `${esc(plan.src || 'Grokの予想')} · ${grsTm(plan.at)}`)}
  <div class="chips" style="margin:8px 16px 2px"><a class="chip" href="#keiba">予想ノート：競馬</a><a class="chip on" href="#grsim">予想ノート：Grokトレード</a><a class="chip" href="#desk">デスク（市場データ・AIの判定）</a></div>
  <div class="dkwarn">Grokの予想 → 3体の判定 → 条件を入れて試す → 振り返り、を1画面で。すべて仮の売買（ペーパー）で、注文・送金・ウォレット接続はしません。投資の助言ではありません。</div>
  ${gtStepper()}
  ${gtClock()}
  ${gtCard()}
  <div class="sec" id="grsRev"><h3>④ 振り返り：Grokの予想どおりなら</h3><span class="muted">${grsTm(plan.at)}から今まで</span></div>
  <div class="card grsd"><div class="pad">
    <div class="chips" style="margin:0 0 6px"><button class="chip${v === 'grok' ? ' on' : ''}" data-act="grsV" data-v="grok">Grokの案そのまま</button><button class="chip${v === 'guard' ? ' on' : ''}" data-act="grsV" data-v="guard">ガーディアンの条件で直す</button></div>
    <p class="muted dks">${v === 'guard' ? 'ガーディアンの監査（13:56）の損切り幅と配分の上限に合わせ、除外・監査なしの銘柄は買いません。' : 'クロの提案のとおり、利確・損切りの値と割合で仮に買います。'}</p>
    <div class="scin grscin"><label><span>仮の元手（ドル）</span><input id="grsCap" type="number" inputmode="numeric" min="100" step="100" value="${cap}"></label><label><span>投入</span><input value="${inv}%（$${Math.round(cap * inv / 100).toLocaleString()}）" disabled></label></div>
    <div class="row" style="gap:6px;margin-top:6px"><button class="btn sm pri" data-act="grsRun">${IC.ref}本物の値動きで答え合わせ</button></div>
    <div id="grsRes">${grsResHtml()}</div>${gtLogHtml()}</div></div>
  <div class="sec" id="grsPred"><h3>① Grokの予想（全体）</h3></div>
  <div class="card grsd"><div class="pad"><div class="dkh"><b>Grokの予想</b>${dkAge(plan.at, 'Grokのクロ')}</div>
    ${pls.length > 1 ? `<div class="chips" style="margin:2px 0 6px">${pls.slice(0, 6).map(p => `<button class="chip${p.id === plan.id ? ' on' : ''}" data-act="grsP" data-v="${esc(p.id)}">${grsTm(p.at)}</button>`).join('')}</div>` : ''}
    <div class="grsp">${plan.picks.map(p => `<div class="grspi"><b>${esc(p.s)}</b><span class="num">${p.w}%</span><span class="num muted">入 ${lvFmt(p.e)} · 利確 ${lvFmt(p.tp)}（${grsPct(p.tp / p.e - 1)}）· 損切り ${lvFmt(p.sl)}（${grsPct(p.sl / p.e - 1)}）</span>${p.ag ? `<span class="muted">合意 ${esc(p.ag)}</span>` : ''}${p.why ? `<span class="muted dks">${esc(p.why)}</span>` : ''}</div>`).join('')}</div>
    ${plan.rule ? `<p class="muted dks">${esc(plan.rule)}。現金待機 ${100 - plan.picks.reduce((s, p) => s + p.w, 0)}%。</p>` : ''}${plan.note ? `<p class="muted dks">${esc(plan.note)}</p>` : ''}</div></div>
  <div class="sec" id="grsSafe"><h3>② 判定</h3></div>
  ${(() => { const g = grk3(); return g && g.rows.length ? `<div class="card grsd"><div class="pad"><div class="dkh"><b>いまの判定</b>${dkAge(g3At(g), '朝レポート')}</div><div class="g3tab">${g.rows.map(x => `<div class="g3r"><b class="g3k">${esc(x.tk)}</b><span class="ovd ${x.c}">${esc(G3L(x.v))}</span><span class="g3t">${esc(x.t.slice(0, 140))}</span></div>`).join('')}</div><p class="muted dks">Grokが調べた結果で、ホームでは確かめていません。</p></div></div>` : ''; })()}
  <details class="card dkmore dkhist"><summary>${IC.inbox}<b>${grsTm(GRS_AU.at)}のガーディアン監査</b>${dkAge(GRS_AU.at)}</summary><div class="pad">${grsSafety()}<p class="muted dks">Grokのガーディアンが調べた結果で、ホームでは確かめていません。PASS（無条件通過）は0件でした。</p></div></details>
  <div class="sec"><h3>新しい予想を取り込む</h3></div>
  <div class="card"><div class="pad"><p class="muted dks">Grokの「ペーパートレード提案」の表（銘柄・想定エントリー・損切り・利確・割合%）をコピーして貼ると、新しい予想として入ります。</p>
    <textarea id="grsIn" class="kbta" rows="4" placeholder="例：WIF 0.1141 0.1039 0.1184 7% 理由" ${pass ? '' : 'disabled'}></textarea>
    <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm pri" data-act="grsImp" ${pass ? '' : 'disabled'}>${IC.check}取り込む</button><button class="btn sm" data-act="grsFromRep" ${pass ? '' : 'disabled'}>${IC.inbox}Grok朝レポートから探す</button><a class="btn sm" href="${GROK_KURO}" target="_blank" rel="noopener">${IC.ext}Grokで開く</a>${plan.id !== GRS0.id ? `<button class="lnk" data-act="grsDel" data-v="${esc(plan.id)}">この予想を消す</button>` : ''}</div>
    ${pass ? '' : '<p class="muted dks">ログインすると、新しい予想を取り込めます。</p>'}</div></div></div>`;
};
Object.assign(ACT, {
  gbaSym: a => { S.gbaSym = a.dataset.v; grsPaint(); },
  gbaTab: a => { S.gbaTab = a.dataset.v; grsPaint(); },
  grsRun: () => { const c = parseFloat(($('#grsCap') || {}).value); if (c >= 100) S.grsCap = Math.round(c); grsRun(); },
  grsV: a => { S.grsV = a.dataset.v; softRender(); },
  grsP: a => { S.grsP = a.dataset.v; softRender(); },
  grsPlay: () => grsPlay(),
  grsImp: () => { if (!pass) return; const p = grsParse(($('#grsIn') || {}).value); if (!p.picks.length) { toast('「銘柄 エントリー 損切り 利確 割合%」の並びが見つかりませんでした'); return; }
    const at = p.at || Date.now(), id = 'grp:' + at + ':' + p.picks.map(x => x.s).join('-').slice(0, 40);
    put('health', { t: 'grp', id, at, cap: p.cap || 10000, src: 'Grokの予想（貼りつけ）', picks: p.picks, saved: Date.now() }); S.grsP = id; toast(`${p.picks.length}銘柄の予想を取り込みました`); softRender(); },
  grsFromRep: () => { const r = grkAll().find(x => grsParse(x.t).picks.length); if (!r) { toast('朝レポートに、取り込める表がまだありません'); return; } const b = $('#grsIn'); if (b) b.value = r.t.slice(0, 8000); toast('朝レポートの文を入れました。確かめてから「取り込む」を押してください'); },
  grsDel: a => { const r = get('health', a.dataset.v); if (r && confirm('この予想を消しますか？')) { del('health', r.id); S.grsP = ''; softRender(); } },
});

/* ===== 条件を入れて試すシミュレーター（デスクと1本の流れに） 20261222c =====
 *  ① Grokの予想 → ② 判定（ガーディアン・朝の3体判定）→ ③ 条件を入れて試す → ④ 振り返り。
 *  銘柄・向き・利確・損切り・保有時間を入れ、本物の1時間足（過去データ）か、その値動きを並べ直したランダムウォークで何度も試して、
 *  勝率・損益の分布・最大ドローダウンを出す。ペーパーのみ。注文・送金・ウォレット接続はしない。投資の助言ではない。 */
const GT_SY = [...new Set([...LV_BN, ...LV_CB])].filter(s => !['BTC', 'ETH', 'SOL', 'LINK'].includes(s)).concat(['BTC', 'ETH', 'SOL']);
const GT_H = [[4, '4時間'], [12, '12時間'], [24, '1日'], [72, '3日'], [168, '1週間']];
const gtHl = h => (GT_H.find(x => x[0] === +h) || [0, h + '時間'])[1];
const gtGet = () => { let o = {}; try { o = JSON.parse(localStorage.getItem('home.gt') || '{}') || {}; } catch (e) { } const P = { s: 'WIF', dir: 'long', cap: 1000, tp: 5, sl: 3, h: 24, fee: 0.1, md: 'bt', ...o }; if (!P.sp) P.s = gtPick(); if (!GT_SY.includes(P.s)) P.s = 'WIF';
  if (!o.tset) { const a = gtAud(P.s); if (a.sl) P.sl = a.sl; if (a.tp) P.tp = a.tp; } return P; };
// 朝レポートの監査目安（その銘柄の行の「SL −10%」「損切り −10%」「利確目安 +18%」） 20261222c
function gtAud(sy) { try { const g = grk3(); if (!g) return {}; const L = String(g.r.txt || '').replace(/[−–]/g, '-').split('\n').filter(l => new RegExp('(^|[^A-Z])' + sy + '([^A-Z]|$)').test(l)); let sl = 0, tp = 0;
  L.forEach(l => { const a = l.match(/(?:SL|損切り)\s*-?\s*(\d+(?:\.\d+)?)\s*%/), b = l.match(/利確(?:目安)?\s*\+?\s*(\d+(?:\.\d+)?)\s*%/); if (a && !sl) sl = +a[1]; if (b && !tp) tp = +b[1]; }); return { sl, tp, at: g3At(g) }; } catch (e) { return {}; } }
// 銘柄を自分で選んでいないときの初めの銘柄：最新の判定でいちばん前向きなもの（条件通過・仮の買い→注意の順）
function gtPick() { try { const g = grk3(), xs = g ? g.rows.filter(r => GT_SY.includes(r.tk)) : []; const x = xs.find(r => r.c === 'b') || xs.find(r => r.v === 'CAUTION') || xs[0]; return x ? x.tk : 'WIF'; } catch (e) { return 'WIF'; } }
const gtBad = s => { const x = g3Of(s); return x && (x.v === 'CAUTION' || x.v === 'REJECT' || x.v === '見送り') ? x : null; };
const gtSave = o => { try { localStorage.setItem('home.gt', JSON.stringify(o)); } catch (e) { } };
const gtLog = () => { try { const L = JSON.parse(localStorage.getItem('home.gtlog') || '[]'); return Array.isArray(L) ? L : []; } catch (e) { return []; } };
const gtRead = () => { const P = gtGet(), n = (id, lo, hi) => { const v = parseFloat(($(id) || {}).value); return v >= lo && v <= hi ? Math.round(v * 100) / 100 : null; };
  const c = n('#gtCap', 10, 1e7), tp = n('#gtTp', .1, 500), sl = n('#gtSl', .1, 99), fee = n('#gtFee', 0, 5); if (c != null) P.cap = c; if ((tp != null && tp !== P.tp) || (sl != null && sl !== P.sl)) P.tset = 1; if (tp != null) P.tp = tp; if (sl != null) P.sl = sl; if (fee != null) P.fee = fee; return P; };
const GT = { busy: false, res: null, err: '' }, GT_C = {};
async function gtBars(sy) {
  const o = GT_C[sy]; if (o && Date.now() - o.at < 5 * 60e3) return o; let c = null, ex = '';
  try { if (LV_BN.includes(sy)) { const r = await lvF(`https://data-api.binance.vision/api/v3/klines?symbol=${sy}USDT&interval=1h&limit=1000`);
      if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) { c = j.map(x => ({ t: +x[0], o: +x[1], h: +x[2], l: +x[3], c: +x[4], v: +x[5] || 0 })); ex = 'Binance'; } } } } catch (e) { }
  if (!c && LV_CB.includes(sy)) { try { const e = Date.now(), r = await lvF(`https://api.exchange.coinbase.com/products/${sy}-USD/candles?granularity=3600&start=${new Date(e - 299 * 36e5).toISOString()}&end=${new Date(e).toISOString()}`);
      if (r.ok) { const j = await r.json(); if (Array.isArray(j) && j.length) { c = j.map(x => ({ t: x[0] * 1000, l: +x[1], h: +x[2], o: +x[3], c: +x[4], v: +x[5] || 0 })).sort((a, b) => a.t - b.t); ex = 'Coinbase'; } } } catch (e) { } }
  if (!c) throw new Error('この銘柄の値動きを読めませんでした');
  return (GT_C[sy] = { c: c.filter(x => x.h > 0 && x.l > 0 && x.c > 0), ex, at: Date.now() });
}
/* 画像1・2（Grokが挙げた点）から 20261222c：世界の市場の時計・1タップの金額・仮想買い／仮想売り・銘柄の並び・金額の表示切替・移動平均・リプレイ操作 */
const GT_MAC = ['#f5c542', '#4aa8ff', '#c084fc'], GT_MAN = [7, 25, 99];
const GT_MK = [['シドニー', 'Australia/Sydney', 600, 960], ['東京', 'Asia/Tokyo', 540, 930], ['ロンドン', 'Europe/London', 480, 990], ['ニューヨーク', 'America/New_York', 570, 960]];
function gtClockIn() {
  const now = new Date(), R = GT.res, last = R ? R.at : (LV.at || 0);
  let wkend = false; try { wkend = /土|日/.test(new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', weekday: 'short' }).format(now)) && /土|日/.test(new Intl.DateTimeFormat('ja-JP', { timeZone: 'America/New_York', weekday: 'short' }).format(now)); } catch (e) { }
  if (wkend) return `<div class="gtwk"><b>株式市場：土日で休み</b><span>暗号資産：24時間動いています</span><small class="num muted">${GT_MK.map(([n, tz]) => { try { return n + ' ' + new Intl.DateTimeFormat('ja-JP', { timeZone: tz, hour: '2-digit', minute: '2-digit', hour12: false }).format(now); } catch (e) { return ''; } }).join(' · ')}</small></div>` + gtClockUp(R, last);
  return GT_MK.map(([n, tz, o, c]) => { let hm = '', wd = '', mins = 0; try { const f = new Intl.DateTimeFormat('ja-JP', { timeZone: tz, hour: '2-digit', minute: '2-digit', weekday: 'short', hour12: false }).formatToParts(now), g = k => (f.find(p => p.type === k) || {}).value || '';
      hm = `${g('hour').padStart(2, '0')}:${g('minute')}`; wd = g('weekday'); mins = (+g('hour') % 24) * 60 + +g('minute'); } catch (e) { }
    const op = !/土|日/.test(wd) && mins >= o && mins < c; return `<div class="gtck${op ? ' op' : ''}"><small>${n}</small><b class="num">${hm}</b><span>${esc(wd)} · ${op ? '取引中' : '休み'}</span></div>`; }).join('')
    + gtClockUp(R, last);
}
function gtClockUp(R, last) { return `<div class="gtcku"><span class="num muted">${R ? `データ元 ${esc(R.ex)}（1時間足）· ` : LV.at ? 'データ元 CoinGecko · ' : ''}最終更新 ${last ? new Date(last).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'}</span><button class="icb" data-act="gtGo" aria-label="この条件でもう一度計算する">${IC.ref}</button></div>`; }
const gtClock = () => `<div class="gtclk" id="gtClk" role="group" aria-label="世界の株式市場の時刻（祝日は考えていません。memecoinは24時間動きます）">${gtClockIn()}</div>`;
setInterval(() => { const b = document.getElementById('gtClk'); if (b) b.innerHTML = gtClockIn(); }, 30e3);
const gtHide = () => localStorage.getItem('home.gthide') === '1';
const gtUsd = v => gtHide() ? '•••' : grsUsd(v);
function gtMa(b) { const m = new Map(), c = b.map(q => q.c); b.forEach((q, i) => m.set(q.t, GT_MAN.map(n => i + 1 >= n ? c.slice(i + 1 - n, i + 1).reduce((s, v) => s + v, 0) / n : 0))); return m; }
const gtMaLeg = () => `<div class="gtmal">${GT_MAN.map((n, k) => `<span><i style="background:${GT_MAC[k]}"></i>${['短期', '中期', '長期'][k]} ${n}本</span>`).join('')}</div>`;
// リプレイ練習：1時間足の途中から始め、先を隠して1本ずつ進める（新しいセッションで始める場所を変える）
const GTR = { s: 0, i: 0, sp: 1, play: 0, t0: 0, tm: 0 };
function gtRpNew() { const R = GT.res; if (!R) return; const n = R.bars.length; GTR.s = Math.max(0, Math.floor(Math.random() * Math.max(1, n - 120))); GTR.i = 32; GTR.play = 0; GTR.t0 = Date.now(); clearInterval(GTR.tm); }
function gtRpHtml() {
  const R = GT.res; if (!R || R.bars.length < 120) return ''; if (!GTR.t0) gtRpNew();
  const Q = R.P, d = Q.dir === 'short' ? -1 : 1, win = R.bars.slice(GTR.s, GTR.s + 96), k = Math.min(win.length, GTR.i), e = win[31].c, tp = e * (1 + d * Q.tp / 100), sl = e * (1 - d * Q.sl / 100);
  let r = null; for (let j = 32; j < k; j++) { const b = win[j], hs = d > 0 ? b.l <= sl : b.h >= sl, ht = d > 0 ? b.h >= tp : b.l <= tp; if (hs || ht) { r = { st: hs ? 'sl' : 'tp', x: hs ? sl : tp, t: b.t }; break; } }
  const x = { s: Q.s, bars: win, e, tp, sl, amt: Q.cap, side: d < 0 ? 'SHORT' : 'LONG', r, ma: gtMa(R.bars), hideAmt: gtHide() }, tE = win[k - 1].t, pl = r ? d * (r.x / e - 1) : d * (win[k - 1].c / e - 1), el = Math.round((Date.now() - GTR.t0) / 60e3);
  return `<div class="gba gtx gtrp"><div class="gbah"><b>リプレイ練習</b><span class="gbachip">1時間足 · 先を隠す</span><span class="num gbatm">${grsTm(win[0].t)}〜</span></div>
    <div class="gbachd"><span class="num"><b>${esc(Q.s)}</b> ${k - 31}本目 / ${win.length - 31}本 · ${d < 0 ? '売り' : '買い'}で入った値 ${lvFmt(e)}</span><span class="num ${pl >= 0 ? 'up' : 'dn'}">${r ? (r.st === 'tp' ? '利確 ' : '損切り ') : 'いま '}${grsPct(pl)}${gtHide() ? '' : '（' + grsUsd(Q.cap * pl) + '）'}</span></div>
    <div class="gbach">${gbaCandle(x, tE)}</div>${gtMaLeg()}
    <div class="gtrpb"><button class="btn sm lime" data-act="gtRp" data-v="play">${GTR.play ? '一時停止' : '再生'}</button><button class="btn sm" data-act="gtRp" data-v="1">＋1本</button><button class="btn sm" data-act="gtRp" data-v="5">＋5本</button>${[1, 2, 4].map(v => `<button class="btn sm${GTR.sp === v ? ' on' : ''}" data-act="gtRp" data-v="x${v}" aria-pressed="${GTR.sp === v}">×${v}</button>`).join('')}<button class="btn sm" data-act="gtRp" data-v="reset">リセット</button><button class="btn sm" data-act="gtRp" data-v="new">新しいセッション</button><span class="muted num">経過 ${el}分</span></div></div>`;
}
function gtRpPaint() { const b = $('#gtRp'); if (b) b.innerHTML = gtRpHtml(); }
// 1回の売買。path＝入った後の足。同じ足で損切りと利確の両方に届いたら損切りが先とみなす（控えめに見る）
function gtTrade(e, path, P) {
  const d = P.dir === 'short' ? -1 : 1, tp = e * (1 + d * P.tp / 100), sl = e * (1 - d * P.sl / 100), f = 2 * P.fee / 100;
  for (let i = 0; i < path.length; i++) { const b = path[i], hs = d > 0 ? b.l <= sl : b.h >= sl, ht = d > 0 ? b.h >= tp : b.l <= tp;
    if (hs) return { k: 'sl', r: d * (sl / e - 1) - f, n: i + 1 }; if (ht) return { k: 'tp', r: d * (tp / e - 1) - f, n: i + 1 }; }
  const L = path[path.length - 1]; return { k: 'end', r: d * (L.c / e - 1) - f, n: path.length };
}
function gtStats(trs, P, seq) {
  const rs = trs.map(t => t.r).sort((a, b) => a - b), n = rs.length, q = p => rs[Math.min(n - 1, Math.max(0, Math.round((n - 1) * p)))];
  let eq = 0, pk = 0, dd = 0; const curve = [0]; seq.forEach(t => { eq += P.cap * t.r; pk = Math.max(pk, eq); dd = Math.min(dd, eq - pk); curve.push(eq); });
  return { n, win: rs.filter(r => r > 0).length / n, avg: rs.reduce((s, r) => s + r, 0) / n, med: q(.5), p10: q(.1), p90: q(.9), lo: rs[0], hi: rs[n - 1],
    tp: trs.filter(t => t.k === 'tp').length / n, sl: trs.filter(t => t.k === 'sl').length / n, end: trs.filter(t => t.k === 'end').length / n, rs, curve, dd };
}
async function gtExec() {
  if (GT.busy) return; const P = gtGet(); GT.busy = true; GT.err = ''; gtPaint();
  try { const B = await gtBars(P.s), b = B.c, H = +P.h, trs = [], seq = [];
    if (b.length < H + 30) throw new Error('値動きの足が足りません（' + b.length + '本）');
    if (P.md === 'rw') {   // 1時間ごとの動き（終値・高値・安値の前の終値からの比）をくじ引きで並べ直して、1,000本の道筋を作る
      const lr = []; for (let i = 1; i < b.length; i++) lr.push({ c: Math.log(b[i].c / b[i - 1].c), h: Math.log(b[i].h / b[i - 1].c), l: Math.log(b[i].l / b[i - 1].c) });
      for (let k = 0; k < 1000; k++) { let px = b[b.length - 1].c; const e = px, path = [];
        for (let j = 0; j < H; j++) { const s = lr[Math.floor(Math.random() * lr.length)], c = px * Math.exp(s.c); path.push({ h: px * Math.exp(Math.max(s.h, s.c)), l: px * Math.exp(Math.min(s.l, s.c)), c }); px = c; }
        trs.push(gtTrade(e, path, P)); }
      seq.push(...trs.slice(0, 100));
    } else {   // 本物の足で、少しずつずらした場所から入る。「続けて売買」は、決済したら次の足で入り直す
      const N = b.length - H - 1, st = Math.max(1, Math.floor(N / 600));
      for (let i = 0; i < N; i += st) trs.push(gtTrade(b[i].c, b.slice(i + 1, i + 1 + H), P));
      for (let i = 0; i < N;) { const t = gtTrade(b[i].c, b.slice(i + 1, i + 1 + H), P); seq.push(t); i += t.n + 1; }
    }
    const R = { P: { ...P }, ex: B.ex, at: Date.now(), from: b[0].t, to: b[b.length - 1].t, bars: b, last: b[b.length - 1].c, ...gtStats(trs, P, seq) };
    GT.res = R; const L = gtLog(); L.unshift({ at: R.at, s: P.s, dir: P.dir, tp: P.tp, sl: P.sl, h: P.h, md: P.md, n: R.n, win: R.win, avg: R.avg });
    try { localStorage.setItem('home.gtlog', JSON.stringify(L.slice(0, 12))); } catch (e) { }
  } catch (e) { GT.err = lvNet(e); }
  GT.busy = false; gtPaint();
}
function gtPaint() { const b = $('#gtRes'); if (b) b.innerHTML = gtResHtml(); GTR.t0 = 0; gtRpPaint(); const c = document.getElementById('gtClk'); if (c) c.innerHTML = gtClockIn(); }
function gtHist(R) {
  const lo = Math.min(R.lo, 0), hi = Math.max(R.hi, 0), nb = 18, w = (hi - lo) / nb || 1e-9, c = Array(nb).fill(0); R.rs.forEach(r => c[Math.min(nb - 1, Math.max(0, Math.floor((r - lo) / w)))]++);
  const mx = Math.max(...c) || 1, W = 340, H = 84, P = 8, bw = (W - 2 * P) / nb, X = v => P + (W - 2 * P) * (v - lo) / (hi - lo || 1), ax = Math.min(W - 48, Math.max(48, X(R.avg)));
  return `<svg class="gbap" viewBox="0 0 ${W} ${H + 12}" role="img" aria-label="1回ごとの損益の分布">${c.map((k, i) => { const m = lo + w * (i + .5), h = (H - 14) * k / mx; return `<rect x="${(P + bw * i + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${h.toFixed(1)}" fill="${m >= 0 ? '#26c281' : '#f0465a'}" opacity=".85"/>`; }).join('')}
    <line x1="${X(0).toFixed(1)}" x2="${X(0).toFixed(1)}" y1="12" y2="${H}" stroke="#ffffff55" stroke-dasharray="3 3"/><line x1="${X(R.avg).toFixed(1)}" x2="${X(R.avg).toFixed(1)}" y1="12" y2="${H}" stroke="#c8f031" stroke-width="1.5"/>
    <text x="${ax.toFixed(1)}" y="9" text-anchor="middle" font-size="8.5" fill="#c8f031">平均 ${grsPct(R.avg)}</text><text x="${P}" y="${H + 11}" font-size="8.5" fill="#8b93a1">${grsPct(lo)}</text><text x="${W - P}" y="${H + 11}" text-anchor="end" font-size="8.5" fill="#8b93a1">${grsPct(hi)}</text></svg>`;
}
function gtCurve(R) {
  const xs = R.curve, lo = Math.min(...xs), hi = Math.max(...xs), sp = hi - lo || 1, W = 340, H = 84, P = 8, X = i => P + (W - 2 * P) * i / Math.max(1, xs.length - 1), Y = v => H - P - (H - 2 * P) * (v - lo) / sp, L = xs[xs.length - 1], col = L >= 0 ? '#c8f031' : '#f0465a';
  const d = xs.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  return `<svg class="gbap" viewBox="0 0 ${W} ${H}" role="img" aria-label="続けて売買した場合の損益の推移"><line x1="${P}" x2="${W - P}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#ffffff22" stroke-dasharray="3 3"/><path d="${d}L${X(xs.length - 1).toFixed(1)} ${Y(0).toFixed(1)}L${X(0).toFixed(1)} ${Y(0).toFixed(1)}Z" fill="${col}18"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2"/><text x="${W - P}" y="11" text-anchor="end" font-size="9" font-weight="700" fill="${col}">${gtHide() ? grsPct(L / (GT.res ? GT.res.P.cap : 1)) : grsUsd(L)}</text></svg>`;
}
function gtResHtml() {
  const R = GT.res, P = gtGet();
  if (GT.busy) return '<p class="muted dks">本物の1時間足を読んで、くり返し試しています…</p>';
  if (GT.err) return `<p class="dks" style="color:var(--red)">試せませんでした：${esc(GT.err)}</p><button class="btn sm" data-act="gtRun">${IC.ref}もう一度</button>`;
  if (!R) return '<p class="muted dks">「シミュレーション実行」を押すと、この条件で何度も試して、勝率・損益の分布・最大ドローダウンを出します。</p>';
  const Q = R.P, same = ['s', 'dir', 'tp', 'sl', 'h', 'fee', 'md', 'cap'].every(k => String(Q[k]) === String(P[k])), d = Q.dir === 'short' ? -1 : 1;
  const x = { s: Q.s, bars: R.bars.slice(-64), e: R.last, tp: R.last * (1 + d * Q.tp / 100), sl: R.last * (1 - d * Q.sl / 100), amt: Q.cap, side: d < 0 ? 'SHORT' : 'LONG', r: null, ma: gtMa(R.bars), hideAmt: gtHide() };
  const bad = gtBad(Q.s), vline = bad && Q.dir !== 'short' ? `<div class="gtwarn">見送りの検証：いまの判定は「${esc(G3L(bad.v))}」。買っていたら1回平均 ${gtHide() ? grsPct(R.avg) : grsUsd(Q.cap * R.avg)}（勝率${Math.round(R.win * 100)}%）なので、${R.avg <= 0 ? '見送りは正しかった、という結果です' : '見送ったことで取り逃した、という結果です'}。</div>` : '';
  return `${vline}${same ? '' : '<p class="dks" style="color:var(--warn)">条件を変えました。「シミュレーション実行」で計算し直します（下は前の条件の結果です）。</p>'}
  <div class="gba gtx"><div class="gbah"><b>Grok Bot <span>Sim</span></b><span class="gbachip">${Q.md === 'rw' ? 'ランダムウォーク' : '過去データ'}</span><span class="gbabal num">${R.n.toLocaleString()}回試行</span><span class="num gbatm">${grsTm(R.at)}</span></div>
    <div class="gbachd"><span class="num"><b>${esc(Q.s)}/USD</b> 1h · ${esc(R.ex)} · ${d < 0 ? '売り' : '買い'}</span><span class="gtlive">実データ</span></div>
    <div class="gbach">${gbaCandle(x, Date.now())}</div>${gtMaLeg()}
    <div class="gbag"><div class="gbabox"><div class="gbabt">結果<small class="num">1回 ${gtHide() ? '•••' : '$' + Q.cap.toLocaleString()} · ${gtHl(Q.h)}まで保有</small></div>
      <div class="gbapl num ${R.avg >= 0 ? 'up' : 'dn'}">${gtHide() ? grsPct(R.avg) : grsUsd(Q.cap * R.avg)}<small>1回の平均${gtHide() ? '' : `（${grsPct(R.avg)}）`}</small></div>
      <div class="gbakv"><span><small>勝率</small><b class="num">${Math.round(R.win * 100)}%</b></span><span><small>中央値</small><b class="num">${grsPct(R.med)}</b></span><span><small>最大ドローダウン</small><b class="num dn">${gtHide() ? grsPct(R.dd / Q.cap) : grsUsd(R.dd)}</b></span><span><small>利確に届いた</small><b class="num">${Math.round(R.tp * 100)}%</b></span><span><small>損切りに届いた</small><b class="num">${Math.round(R.sl * 100)}%</b></span><span><small>時間切れ</small><b class="num">${Math.round(R.end * 100)}%</b></span></div>
      <div class="gbabt" style="margin-top:4px">損益の分布<small>1回ごと</small></div>${gtHist(R)}</div>
    <div class="gbabox"><div class="gbabt">続けて売買した場合<small class="num">${R.curve.length - 1}回</small></div>${gtCurve(R)}
      <div class="gbakv"><span><small>最悪の1回</small><b class="num dn">${grsPct(R.lo)}</b></span><span><small>最良の1回</small><b class="num up">${grsPct(R.hi)}</b></span><span><small>下位10%</small><b class="num">${grsPct(R.p10)}</b></span></div></div></div></div>
  <p class="muted dks">${Q.md === 'rw' ? `${grsTm(R.from)}〜${grsTm(R.to)}の本物の1時間足の動き方をくじ引きのように並べ直し、いまの値（${lvFmt(R.last)}）から${R.n.toLocaleString()}本の道筋を作りました。「続けて売買」は最初の100本を順に売買した場合です。` : `${grsTm(R.from)}〜${grsTm(R.to)}の本物の1時間足で、少しずつずらした${R.n.toLocaleString()}か所から入ったとして計算しました。「続けて売買」は、決済したら次の足で入り直した場合です。`}手数料は片道${Q.fee}%を往復で引いています。同じ足で利確と損切りの両方に届いたら損切りとみなします。過去の値動きでの計算で、この先を約束しません。</p>`;
}
function gtJudge(sy) {   // ① 予想と ② 判定（選んだ銘柄の分）
  const plan = grsPlan(), pk = plan.picks.find(p => p.s === sy), au = grsAu(sy), g3 = g3Of(sy);
  return `<div class="gtflow"><div class="gtst"><b>① 予想</b><span>${pk ? `${dkAge(plan.at)} Grokのクロ：入 ${lvFmt(pk.e)} · 利確 ${grsPct(pk.tp / pk.e - 1)} · 損切り ${grsPct(pk.sl / pk.e - 1)} · 配分 ${pk.w}%` : `<span class="muted">いまのGrokの予想（${grsTm(plan.at)}）に${esc(sy)}はありません</span>`}</span>${pk ? '<button class="btn sm" data-act="gtFill">この条件を入れる</button>' : ''}</div>
    <div class="gtst"><b>② 判定</b><span>${g3 ? `いまの判定 <span class="ovd ${esc(g3.c)}">${esc(G3L(g3.v))}</span> ${dkAge(g3.at)}` : '<span class="muted">いまの判定（朝レポート）にこの銘柄はありません</span>'}${au ? ` <span class="muted">· 12/18のガーディアン ${esc(G3L(au[2]))}${au[3] == null ? '' : `（損切り${au[3]}%・上限${au[4]}%）`}</span>` : ''}</span></div>
    ${(a => a.sl || a.tp ? `<div class="gtst"><b>目安</b><span>朝レポートの監査：${a.sl ? '損切り −' + a.sl + '%' : ''}${a.sl && a.tp ? '・' : ''}${a.tp ? '利確 +' + a.tp + '%' : ''}</span><button class="btn sm" data-act="gtAudFill">朝レポート基準で入れる</button></div>` : '')(gtAud(sy))}
    ${gtBad(sy) ? `<div class="gtwarn">いまの判定は「${esc(G3L(gtBad(sy).v))}」で、買う前提ではありません。試すと「見送りが正しかったか」を確かめる練習になります。${esc(g3Clean(gtBad(sy).t).replace(/\s+/g, ' ').slice(0, 90))}</div>` : ''}</div>`;
}
function gtCard() {
  const P = gtGet();
  return `<div class="card grsd gtc" id="gtTop"><div class="pad"><div class="dkh">${IC.chart}<b>③ 条件を入れて試す</b>${srcB('real', '本物の値動きで計算')}</div>
    <div class="chips gtsy">${GT_SY.map(s => `<button class="chip${s === P.s ? ' on' : ''}" data-act="gtSet" data-k="s" data-v="${s}">${s}</button>`).join('')}</div>
    ${gtJudge(P.s)}
    <div class="chips gtrow"><span class="muted">金額</span>${[50, 100, 150, 300, 500, 1000].map(v => `<button class="chip${+P.cap === v ? ' on' : ''}" data-act="gtCap" data-v="${v}">$${v.toLocaleString()}</button>`).join('')}<label class="gthide"><input type="checkbox" data-act="gtHide"${gtHide() ? ' checked' : ''}> 金額を隠す</label></div>
    <div class="scin gtin"><label><span>1回の金額（ドル）</span><input id="gtCap" type="number" inputmode="decimal" min="10" step="10" value="${P.cap}"></label><label><span>利確（%）</span><input id="gtTp" type="number" inputmode="decimal" min="0.1" step="0.1" value="${P.tp}"></label><label><span>損切り（%）</span><input id="gtSl" type="number" inputmode="decimal" min="0.1" step="0.1" value="${P.sl}"></label><label><span>手数料（片道%）</span><input id="gtFee" type="number" inputmode="decimal" min="0" step="0.05" value="${P.fee}"></label></div>
    <div class="chips gtrow"><span class="muted">保有</span>${GT_H.map(([h, t]) => `<button class="chip${+P.h === h ? ' on' : ''}" data-act="gtSet" data-k="h" data-v="${h}">${t}</button>`).join('')}</div>
    <div class="chips gtrow"><span class="muted">試し方</span><button class="chip${P.md !== 'rw' ? ' on' : ''}" data-act="gtSet" data-k="md" data-v="bt">過去データで検証</button><button class="chip${P.md === 'rw' ? ' on' : ''}" data-act="gtSet" data-k="md" data-v="rw">ランダムウォーク 1,000回</button></div>
    <div class="gtbs"><button class="btn gtgo gtbuy${P.dir !== 'short' ? ' on' : ''}" data-act="gtRun" data-v="long">${IC.pulse}<span>仮想買い<small>${gtBad(P.s) ? '見送りの検証' : '上がると得'}</small></span></button><button class="btn gtgo gtsell${P.dir === 'short' ? ' on' : ''}" data-act="gtRun" data-v="short">${IC.pulse}<span>仮想売り<small>下がると得・仮の空売り</small></span></button></div>
    <div id="gtRes">${gtResHtml()}</div>
    <div id="gtRp">${gtRpHtml()}</div>
    <div class="row" style="gap:6px;margin-top:10px"><button class="btn sm pri" data-act="gprAdd">${IC.check}この条件で予測を記録</button><span class="muted dks">いまの価格と条件を残して、期間後に答え合わせ</span></div>
    <div class="gtsub"><b>予測の成績表</b></div><div id="gprBox">${(setTimeout(gprEval, 0), gprHtml())}</div></div></div>`;
}
function gtStepper() {
  return `<div class="gtstep" role="navigation" aria-label="流れ">${[['grsPred', '① 予想'], ['grsSafe', '② 判定'], ['gtTop', '③ シミュレーション'], ['grsRev', '④ 振り返り']].map(([id, t]) => `<button data-act="gtJump" data-v="${id}">${t}</button>`).join('<i>→</i>')}</div>`;
}
/* 予測の記録と成績表 20261222c：押した時点の価格・向き・利確・損切り・期間・その時の判定を残し、あとから本物の1時間足で答え合わせする。
 *  記録はペーパーのみ（注文しない）。同期されるので、どの端末でも同じ成績表になる。 */
const gprAll = () => pass ? recs('health').filter(r => r.t === 'gpr').sort((a, b) => (b.at || 0) - (a.at || 0)) : [];
const GPR = { res: {}, busy: 0 };
async function gprEval() {
  if (GPR.busy) return; GPR.busy = 1;
  try { for (const r of gprAll().slice(0, 40)) { if (GPR.res[r.id] && GPR.res[r.id].k !== 'open') continue; let B; try { B = await gtBars(r.s); } catch (e) { continue; }
      const path = B.c.filter(b => b.t > r.at && b.t <= r.at + r.h * 36e5); const P = { dir: r.dir, tp: r.tp, sl: r.sl, fee: r.fee || 0.1 };
      if (!path.length) { GPR.res[r.id] = { k: 'open', r: 0 }; continue; }
      const t = gtTrade(r.e, path, P), done = t.k !== 'end' || Date.now() >= r.at + r.h * 36e5, d = r.dir === 'short' ? -1 : 1, held = path.slice(0, t.n || path.length);
      const ex = held.map(b => [d * ((d > 0 ? b.h : b.l) / r.e - 1), d * ((d > 0 ? b.l : b.h) / r.e - 1)]);   // 最大含み益・最大含み損 20261222c
      GPR.res[r.id] = { ...t, k: done ? t.k : 'open', now: path[path.length - 1].c, mfe: Math.max(0, ...ex.map(x => x[0])), mae: Math.min(0, ...ex.map(x => x[1])) }; } }
  finally { GPR.busy = 0; const b = $('#gprBox'); if (b) b.innerHTML = gprHtml(); }
}
function gprHtml() {
  const xs = gprAll(); if (!pass) return '<p class="muted dks">ログインすると、予測を記録して成績表を作れます（どの端末でも同じ記録）。</p>';
  if (!xs.length) return '<p class="muted dks">「この条件で予測を記録」を押すと、いまの価格と条件を残します。期間が過ぎたら本物の1時間足で答え合わせして、ここに成績が出ます。</p>';
  const done = xs.map(r => [r, GPR.res[r.id]]).filter(([, q]) => q && q.k !== 'open'), rs = done.map(([, q]) => q.r), win = rs.filter(v => v > 0), loss = rs.filter(v => v <= 0);
  let eq = 0, pk = 0, dd = 0; done.slice().reverse().forEach(([, q]) => { eq += q.r; pk = Math.max(pk, eq); dd = Math.min(dd, eq - pk); });
  const sum = rs.reduce((a, v) => a + v, 0), gw = win.reduce((a, v) => a + v, 0), gl = -loss.reduce((a, v) => a + v, 0);
  const kv = [['記録', xs.length + '件'], ['答え合わせ済み', done.length + '件'], ['勝率', done.length ? Math.round(win.length / done.length * 100) + '%' : '—'], ['平均の利益', win.length ? grsPct(gw / win.length) : '—'], ['平均の損失', loss.length ? grsPct(-gl / loss.length) : '—'], ['累積損益', done.length ? grsPct(sum) : '—'], ['プロフィットファクター', gl > 0 ? (gw / gl).toFixed(2) : win.length ? '∞' : '—'], ['最大ドローダウン', done.length ? grsPct(dd) : '—']];
  return `<div class="gprkv">${kv.map(([k, v]) => `<span><small>${k}</small><b class="num">${v}</b></span>`).join('')}</div>
    <div class="gprl">${xs.slice(0, 12).map(r => { const q = GPR.res[r.id], st = !q ? '答え合わせ中…' : q.k === 'open' ? `期間中（${grsTm(r.at + r.h * 36e5)}まで）` : { tp: '利確に届いた', sl: '損切りに届いた', end: '利確・損切りどちらにも届かず期間終了（終わりの値で計算）' }[q.k];
      return `<div class="gprr"><span class="num muted">${grsTm(r.at)}</span><b>${esc(r.s)}</b><span class="muted">${r.dir === 'short' ? '売り' : '買い'} @ ${lvFmt(r.e)} · 利確${+r.tp}% · 損切り${+r.sl}% · ${esc(gtHl(r.h))}${r.v ? ' · その時の判定：' + esc(G3L(r.v)) : ''}</span><span class="num" style="color:${q && q.k !== 'open' ? (q.r > 0 ? 'var(--g2)' : 'var(--red)') : 'var(--sub)'}">${esc(st)}${q && q.k !== 'open' ? ' ' + grsPct(q.r) : ''}${q && q.mfe != null ? `<small class="muted"> 最大含み益 ${grsPct(q.mfe)}・最大含み損 ${grsPct(q.mae)}</small>` : ''}</span><button class="lnk" data-act="gprDel" data-id="${esc(r.id)}">消す</button></div>`; }).join('')}</div>
    <p class="muted dks">損益は手数料（片道の%を往復）を引いた値で、1回ごとの率を足しています。同じ足で利確と損切りの両方に届いたら損切りとみなします。値動きはBinance・Coinbaseの1時間足です。</p>`;
}
Object.assign(ACT, {
  gprAdd: async () => { if (!pass) { toast('ログインすると記録できます'); return; } const P = gtRead(); gtSave(P); let B; try { B = await gtBars(P.s); } catch (e) { toast('いまの価格を読めませんでした：' + lvNet(e)); return; }
    const L = B.c[B.c.length - 1], live = LV.px[lvId(P.s)], e = live && live.usd > 0 && Date.now() - (LV.at || 0) < 120e3 ? live.usd : L.c, g3 = g3Of(P.s), now = Date.now();
    put('health', { t: 'gpr', id: 'gpr:' + now.toString(36), at: now, s: P.s, dir: P.dir, e, tp: P.tp, sl: P.sl, h: +P.h, fee: P.fee, v: g3 ? g3.v : '', ex: B.ex });
    toast(`${P.s}の予測を記録しました（${lvFmt(e)}）`); const b = $('#gprBox'); if (b) b.innerHTML = gprHtml(); gprEval(); },
  gprDel: a => { const r = get('health', a.dataset.id); if (r && confirm('この予測の記録を消しますか？')) { del('health', r.id); delete GPR.res[r.id]; const b = $('#gprBox'); if (b) b.innerHTML = gprHtml(); } },
});
function gtLogHtml() {
  const L = gtLog(); if (!L.length) return '';
  return `<div class="gtlog"><div class="gbabt" style="margin:10px 0 4px">自分で試した記録<small>この端末に最新12件</small></div>${L.map(l => `<div class="gtlr"><span class="num muted">${grsTm(l.at)}</span><b>${esc(l.s)}</b><span class="muted">${l.dir === 'short' ? '売り' : '買い'} · 利確${+l.tp}% · 損切り${+l.sl}% · ${esc(gtHl(l.h))} · ${l.md === 'rw' ? 'ランダムウォーク' : '過去データ'}</span><span class="num" style="color:${l.avg >= 0 ? 'var(--g2)' : 'var(--red)'}">勝率${Math.round(l.win * 100)}% · 平均${grsPct(+l.avg || 0)}</span></div>`).join('')}</div>`;
}
/* ===== 売りのタイミング 20261222c：仮に持っている銘柄（自分で記録した買値と、期間中の「買い」の予測の記録）に、
 *  利確・損切りの線を出し、いまの価格がその線に届いたら知らせる。表示だけで、注文・取引所への操作は一切しない。
 *  線の決め方：固定％（既定。朝レポートの答え合わせと同じ +18%・−10%）／値動きの幅（1時間足のATR14）／追いかけ損切り（買ってからの高値から−○%） */
const SELL_MD = { pct: '固定％', atr: '値動きの幅', trail: '追いかけ損切り' };
const sellCfg = () => { let c = {}; try { c = JSON.parse(localStorage.getItem('hm_sellcfg') || '{}'); } catch (e) { } return { md: SELL_MD[c.md] ? c.md : 'pct', tp: +c.tp || 18, sl: +c.sl || 10, k: +c.k || 2, tr: +c.tr || 10 }; };
const sellSet = o => { try { localStorage.setItem('hm_sellcfg', JSON.stringify({ ...sellCfg(), ...o })); } catch (e) { } };
const SELL = { b: {}, busy: 0, at: 0 };
const sellHold = () => pass ? recs('health').filter(r => r.t === 'gph' && r.s && +r.e > 0).sort((a, b) => (b.at || 0) - (a.at || 0)) : [];
function sellPos() {
  const H = sellHold().map(r => ({ id: r.id, s: r.s, e: +r.e, at: r.at || 0, kind: 'hold' }));
  const G = gprAll().filter(r => r.dir !== 'short' && +r.e > 0 && Date.now() < r.at + (+r.h || 24) * 36e5 && !(GPR.res[r.id] && GPR.res[r.id].k !== 'open')).map(r => ({ id: r.id, s: r.s, e: +r.e, at: r.at, kind: 'gpr', tpP: +r.tp, slP: +r.sl, until: r.at + (+r.h || 24) * 36e5 }));
  return [...H, ...G];
}
const sellAtr = s => { const B = SELL.b[s]; if (!B || !B.c || B.c.length < 15) return null; const c = B.c.slice(-15); let a = 0; for (let i = 1; i < c.length; i++) a += Math.max(c[i].h - c[i].l, Math.abs(c[i].h - c[i - 1].c), Math.abs(c[i].l - c[i - 1].c)); return a / 14; };
const sellNow = s => { const L = LV.px[lvId(s)]; if (L && L.usd > 0 && Date.now() - (LV.at || 0) < 30 * 60e3) return { v: L.usd, src: 'live' }; const B = SELL.b[s]; return B && B.c && B.c.length ? { v: B.c[B.c.length - 1].c, src: 'bar', t: B.c[B.c.length - 1].t } : null; };
function sellLines(p, C = sellCfg()) {
  if (p.kind === 'gpr') return { tp: p.e * (1 + p.tpP / 100), sl: p.e * (1 - p.slP / 100), how: `予測の記録の条件（利確+${p.tpP}%・損切り−${p.slP}%）` };
  if (C.md === 'atr') { const a = sellAtr(p.s); return a ? { tp: p.e + a * C.k * 1.5, sl: Math.max(p.e * 0.01, p.e - a * C.k), how: `1時間足の値動きの幅（ATR ${lvFmt(a)}）の${C.k}倍で損切り・${C.k * 1.5}倍で利確` } : { wait: 1, how: '値動きの幅を計算中…' }; }
  if (C.md === 'trail') { const B = SELL.b[p.s], n = sellNow(p.s); let hi = p.e; ((B && B.c) || []).forEach(b => { if (b.t >= p.at - 36e5) hi = Math.max(hi, b.h); }); if (n && n.v > hi) hi = n.v;
    return { tp: p.e * (1 + C.tp / 100), sl: hi * (1 - C.tr / 100), hi, how: `買ってからの高値 ${lvFmt(hi)} から−${C.tr}%で損切り（高値が上がると線も上がる）・利確+${C.tp}%` }; }
  return { tp: p.e * (1 + C.tp / 100), sl: p.e * (1 - C.sl / 100), how: `買値から利確+${C.tp}%・損切り−${C.sl}%` };
}
function sellState(p, C) {
  const L = sellLines(p, C), n = sellNow(p.s); if (L.wait || !n) return { L, n, k: 'wait' };
  const k = n.v >= L.tp ? 'tp' : n.v <= L.sl ? 'sl' : 'in', r = n.v / p.e - 1;
  return { L, n, k, r, toTp: L.tp / n.v - 1, toSl: n.v / L.sl - 1, pos: Math.max(0, Math.min(1, (n.v - L.sl) / (L.tp - L.sl))), bpos: Math.max(0, Math.min(1, (p.e - L.sl) / (L.tp - L.sl))) };
}
// 線に届いたものを1回だけ知らせる（この端末で、銘柄・線ごと）
function sellHits(notify) {
  const C = sellCfg(), out = []; let seen = {}; try { seen = JSON.parse(localStorage.getItem('hm_sellhit') || '{}'); } catch (e) { }
  sellPos().forEach(p => { const st = sellState(p, C); if (st.k !== 'tp' && st.k !== 'sl') return; out.push({ p, st }); const key = p.id + ':' + st.k + ':' + (p.kind === 'gpr' ? '' : C.md);
    if (notify && !seen[key]) { seen[key] = Date.now(); try { toast(`${p.s}が${st.k === 'tp' ? '利確' : '損切り'}の線に届きました（仮の売買・注文はしていません）`); } catch (e) { } } });
  if (notify) try { localStorage.setItem('hm_sellhit', JSON.stringify(seen)); } catch (e) { }
  return out;
}
async function sellLoad() {
  if (SELL.busy) return; const ss = [...new Set(sellPos().map(p => p.s))]; if (!ss.length) return; SELL.busy = 1;
  try { for (const s of ss) { try { SELL.b[s] = await gtBars(s); } catch (e) { SELL.b[s] = { c: [], err: lvNet ? lvNet(e) : String(e.message || e) }; } } } finally { SELL.busy = 0; SELL.at = Date.now(); sellPaint(); }
}
function sellPaint() { const b = $('#sellBox'); if (b) { const h = sellHtml(); if (b.innerHTML !== h) b.innerHTML = h; } if (route() === 'desk') sellHits(true); }
// 20261222c 朝レポートで条件通過の銘柄を、判定時の価格で1タップ記録
function sellGrkChips() {
  let g = null; try { g = grk3(); } catch (e) { } if (!g || !g3At(g)) return '';
  const held = new Set(sellHold().filter(r => r.src === 'grk:' + g.r.id).map(r => r.s)), xs = g.rows.filter(x => /通過|買い/.test(G3L(x.v)) && GT_SY.includes(x.tk));
  if (!xs.length) return '';
  return `<div class="chips gtrow"><span class="muted">${esc(String(g.r.d).slice(5).replace('-', '/'))}の朝レポートで条件通過</span>${xs.map(x => held.has(x.tk) ? `<span class="chip on">${esc(x.tk)} 記録済み</span>` : `<button class="chip" data-act="sellGrk" data-v="${esc(x.tk)}">${IC.plus}${esc(x.tk)}</button>`).join('')}<span class="muted">（判定時の価格で記録）</span></div>`;
}
function sellHtml() {
  if (!pass) return '';
  const C = sellCfg(), P = sellPos(); if (P.some(p => !SELL.b[p.s]) && !SELL.busy) setTimeout(sellLoad, 0);
  const chip = (k, v, l, on) => `<button class="chip${on ? ' on' : ''}" data-act="sellCfg" data-k="${k}" data-v="${v}">${l}</button>`;
  const opts = C.md === 'pct' ? `<div class="chips gtrow"><span class="muted">利確</span>${[10, 18, 30].map(v => chip('tp', v, '+' + v + '%', C.tp === v)).join('')}<span class="muted">損切り</span>${[5, 10, 15].map(v => chip('sl', v, '−' + v + '%', C.sl === v)).join('')}</div>`
    : C.md === 'atr' ? `<div class="chips gtrow"><span class="muted">幅の何倍で損切り</span>${[1.5, 2, 3].map(v => chip('k', v, v + '倍', C.k === v)).join('')}<span class="muted">（利確はその1.5倍）</span></div>`
    : `<div class="chips gtrow"><span class="muted">高値から</span>${[5, 10, 15].map(v => chip('tr', v, '−' + v + '%', C.tr === v)).join('')}<span class="muted">利確</span>${[10, 18, 30].map(v => chip('tp', v, '+' + v + '%', C.tp === v)).join('')}</div>`;
  const hits = P.map(p => ({ p, st: sellState(p, C) })), hit = hits.filter(x => x.st.k === 'tp' || x.st.k === 'sl');
  const row = ({ p, st }) => { const L = st.L, n = st.n, lab = st.k === 'tp' ? '<b class="sltp">利確の線に届いています</b>' : st.k === 'sl' ? '<b class="slsl">損切りの線に届いています</b>' : st.k === 'wait' ? '<span class="muted">価格を読み込み中…</span>' : `<span class="muted">利確まであと${(st.toTp * 100).toFixed(1)}%・損切りまであと${(st.toSl * 100).toFixed(1)}%</span>`;
    return `<div class="slr ${st.k}"><div class="slh"><b>${esc(p.s)}</b><span class="muted">${p.kind === 'gpr' ? `予測の記録・${grsTm(p.until)}まで` : '買値を記録'} · 買値 ${lvFmt(p.e)}</span>${p.kind === 'hold' ? `<button class="icb sm" data-act="sellDel" data-id="${esc(p.id)}" aria-label="記録を消す">${IC.x}</button>` : ''}</div>
      ${st.k !== 'wait' ? `<div class="slbar"><i class="slb" style="left:${(st.bpos * 100).toFixed(1)}%"></i><i class="sln" style="left:${(st.pos * 100).toFixed(1)}%"></i></div><div class="slv num"><span class="slsl">損切り ${lvFmt(L.sl)}</span><span>いま ${lvFmt(n.v)}（${grsPct(st.r)}）</span><span class="sltp">利確 ${lvFmt(L.tp)}</span></div>` : ''}
      <div class="sls">${lab}</div><div class="muted dks">${esc(L.how)}${n && n.src === 'bar' ? `・価格は1時間足の終値（${grsTm(n.t)}）` : ''}</div></div>`; };
  return `<div class="card sellc"><div class="pad"><div class="dkh">${IC.flag || IC.chart}<b>売りのタイミング</b>${hit.length ? `<span class="slcnt">${hit.length}件が線に到達</span>` : `<span class="muted">${P.length ? P.length + '件を見ています' : ''}</span>`}</div>
    <p class="muted dks">仮に持っている銘柄の利確・損切りの線と、いまの価格です。線に届くとここに出て、この画面を開いているときにお知らせします。表示だけで、注文や取引所への操作はしません。投資の助言ではありません。</p>
    <div class="chips gtrow"><span class="muted">線の決め方</span>${Object.entries(SELL_MD).map(([k, l]) => chip('md', k, l, C.md === k)).join('')}</div>${opts}
    ${P.length ? hits.sort((a, b) => ({ tp: 0, sl: 0, in: 1, wait: 2 }[a.st.k] - { tp: 0, sl: 0, in: 1, wait: 2 }[b.st.k])).map(row).join('') : '<p class="muted dks">まだありません。下で買値を記録するか、シミュレーターの「この条件で予測を記録」（買い）を使うと、ここに線が出ます。</p>'}
    ${sellGrkChips()}
    <div class="slf"><select id="slS" aria-label="銘柄">${GT_SY.map(x => `<option${x === (S.slS || LV.sel) ? ' selected' : ''}>${x}</option>`).join('')}</select><input id="slE" type="number" inputmode="decimal" step="any" min="0" placeholder="買値（空ならいまの価格）" aria-label="買値（ドル）"><button class="btn sm pri" data-act="sellAdd">${IC.plus}買値を記録</button></div>
    <p class="muted dks">固定％・追いかけ損切りの数字はこの端末に保存します。予測の記録は、記録したときの利確・損切りの条件で線を出します。</p></div></div>`;
}
Object.assign(ACT, {
  sellCfg: a => { const k = a.dataset.k, v = a.dataset.v; sellSet({ [k]: k === 'md' ? v : +v }); sellPaint(); },
  sellAdd: async () => { if (!pass) { toast('ログインすると記録できます'); return; } const s = ($('#slS') || {}).value, ev = +(($('#slE') || {}).value || 0); S.slS = s; if (!s) return;
    let e = ev > 0 ? ev : 0; if (!e) { const n = sellNow(s); if (n) e = n.v; else { try { const B = await gtBars(s); SELL.b[s] = B; e = B.c[B.c.length - 1].c; } catch (x) { toast('いまの価格を読めませんでした。買値を入れてください'); return; } } }
    const now = Date.now(); put('health', { t: 'gph', id: 'gph:' + now.toString(36), s, e, at: now }); toast(`${s}の買値 ${lvFmt(e)} を記録しました（仮の売買）`); sellPaint(); sellLoad(); },
  sellGrk: async a => { if (!pass) return; const s = a.dataset.v; let g = null; try { g = grk3(); } catch (e) { } if (!g) return; const at = g3At(g);
    let e = 0; try { const B = await gtBars(s); SELL.b[s] = B; const b = B.c.find(c => c.t >= at); e = b ? (b.o || b.c) : 0; } catch (x) { }
    if (!e) { toast('判定時の価格を読めませんでした。下で買値を入れてください'); return; }
    put('health', { t: 'gph', id: 'gph:' + Date.now().toString(36), s, e, at, src: 'grk:' + g.r.id }); toast(`${s}を判定時の価格 ${lvFmt(e)} で記録しました（仮の売買）`); sellPaint(); },
  sellDel: a => { const r = get('health', a.dataset.id); if (r && confirm(`${r.s}の買値の記録を消しますか？`)) { del('health', r.id); sellPaint(); } },
});
function dkSimTop(real) {
  const P = gtGet(), L = gtLog()[0];
  return `<div class="card dksim"><div class="pad"><button class="btn lime gtgo" data-act="gtGo">${IC.pulse}<span>${gtBad(P.s) ? 'memecoinの見送りの検証' : 'memecoinのシミュレーション実行'}<small>${esc(P.s)}${g3Of(P.s) ? `（いまの判定：${esc(G3L(g3Of(P.s).v))}）` : ''} · ${P.dir === 'short' ? '仮に売る' : '仮に買う'}条件 +${P.tp}%・−${P.sl}%（${esc(gtHl(P.h))}）</small></span></button>
    ${gtClock()}
    <div class="dknav"><a href="#grsim">${IC.chart}シミュレーター</a><button data-act="gtJump" data-v="dkMkt">${IC.pulse}市場データ</button><button data-act="gtJump" data-v="dkAi">${IC.inbox}AIの判定</button></div>
    <div class="dkleg"><span><span class="srcb srcb-real">実データ</span>memecoin（Binance・Coinbase）</span><span><span class="srcb srcb-${real ? 'real' : 'sim'}">${real ? '実データ' : '架空値'}</span>日本株${real ? '（約20分遅れの日足）' : '（実株価未接続・学習用の架空値）'}</span></div>
    ${L ? `<div class="muted dks">前回の試行：${esc(L.s)} · 勝率${Math.round(L.win * 100)}% · 平均${grsPct(+L.avg || 0)}（${grsTm(L.at)}）</div>` : ''}</div></div>`;
}
Object.assign(ACT, {
  gtSet: a => { const P = gtRead(), k = a.dataset.k, v = a.dataset.v; if (!['s', 'dir', 'h', 'md'].includes(k)) return; P[k] = k === 'h' ? +v : v; if (k === 's') { P.sp = 1; const a = gtAud(v); if (a.sl || a.tp) { if (a.sl) P.sl = a.sl; if (a.tp) P.tp = a.tp; P.tset = 0; } } gtSave(P); softRender(); },
  gtAudFill: () => { const P = gtRead(), a = gtAud(P.s); if (!a.sl && !a.tp) { toast('今朝のレポートに、この銘柄の目安がありません'); return; } if (a.sl) P.sl = a.sl; if (a.tp) P.tp = a.tp; P.tset = 0; gtSave(P); toast(`朝レポートの目安：損切り${a.sl || P.sl}%${a.tp ? '・利確' + a.tp + '%' : ''}`); softRender(); },
  gtRun: a => { const P = gtRead(); if (a && a.dataset && /^(long|short)$/.test(a.dataset.v || '')) P.dir = a.dataset.v; gtSave(P); gtExec(); },
  gtCap: a => { const P = gtRead(); P.cap = +a.dataset.v; gtSave(P); softRender(); },
  gtHide: a => { localStorage.setItem('home.gthide', a.checked ? '1' : '0'); softRender(); },
  gtRp: a => { const v = a.dataset.v, R = GT.res; if (!R) return; const step = n => { GTR.i = Math.min(96, GTR.i + n); if (GTR.i >= 96) { GTR.play = 0; clearInterval(GTR.tm); } gtRpPaint(); };
    if (v === 'new') { gtRpNew(); gtRpPaint(); } else if (v === 'reset') { GTR.i = 32; GTR.play = 0; clearInterval(GTR.tm); GTR.t0 = Date.now(); gtRpPaint(); } else if (v === 'play') { GTR.play = !GTR.play; clearInterval(GTR.tm); if (GTR.play) GTR.tm = setInterval(() => { if (!$('#gtRp')) { clearInterval(GTR.tm); GTR.play = 0; return; } step(1); }, 900 / GTR.sp); gtRpPaint(); }
    else if (/^x\d$/.test(v)) { GTR.sp = +v.slice(1); if (GTR.play) { clearInterval(GTR.tm); GTR.tm = setInterval(() => step(1), 900 / GTR.sp); } gtRpPaint(); } else step(+v || 1); },
  gtFill: () => { const P = gtRead(), pk = grsPlan().picks.find(p => p.s === P.s); if (!pk) return; P.dir = 'long'; P.tp = Math.round((pk.tp / pk.e - 1) * 1000) / 10; P.sl = Math.round((1 - pk.sl / pk.e) * 1000) / 10; gtSave(P); toast(`${P.s}：利確${P.tp}%・損切り${P.sl}%を入れました`); softRender(); },
  gtGo: () => { S.gtAuto = 1; if (route() === 'grsim') { S.gtAuto = 0; gtExec(); } else location.hash = '#grsim'; },
  gtJump: a => { const e = document.getElementById(a.dataset.v); if (e && e.scrollIntoView) e.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
});
/* ===== ドラマ：Museから放送日・見逃し期限を取り込む／今週のドラマ 20261222c =====
 *  MuseにはMY HOMEから読みにいく口がないので、Museに決まった形で書いてもらい、それを貼りつけて取り込む。
 *  取り込んだ値はMuse由来として出典を残す（自分で書いたメモとは分ける）。 */
const DR_WD = '日月火水木金土';
const drAirP = s => { const m = String(s || '').match(/([日月火水木金土])曜?日?\D{0,4}?(\d{1,2})(?:[:：時](\d{2})?)?/); if (!m) return null; const h = Math.min(29, +m[2]), o = h > 23 ? 1 : 0; return { d: (DR_WD.indexOf(m[1]) + o) % 7, h: h - 24 * o, mi: +(m[3] || 0) }; };   // 25:30 は次の日の 1:30 20261227e
const drCuDays = s => { const t = String(s || ''); const m = t.match(/(\d+)\s*日/); if (m) return Math.min(60, +m[1]); if (/1\s*週|一週/.test(t)) return 7; if (/2\s*週/.test(t)) return 14; return 0; };
function drWeek(r, now) {   // 次の放送と、いちばん新しい回の見逃し期限。初回の日（st）より前は放送なし、終わりの日（en）を過ぎたら次はなし
  const a = drAirP(r.air); if (!a) return null; const n = new Date(now || Date.now()), day = (s, k) => { const d = /^\d{4}-\d\d-\d\d$/.test(s || '') ? new Date(s + 'T00:00:00') : null; if (d && !isNaN(d)) { d.setDate(d.getDate() + k); return d; } return null; }, s0 = day(r.st, 0), e0 = day(r.en, 8);
  const b = s0 && s0 > n ? s0 : n; let nx = new Date(b); nx.setHours(a.h, a.mi, 0, 0); nx.setDate(nx.getDate() + ((a.d - nx.getDay() + 7) % 7)); if (nx <= n) nx.setDate(nx.getDate() + 7);
  let pv = new Date(nx); pv.setDate(pv.getDate() - 7); const one = !!(s0 && pv < s0); if (one) pv = null; if (e0 && nx >= e0) nx = null;
  const cd = pv ? drCuDays(r.cu) : 0, cut = cd ? new Date(pv.getTime() + cd * 864e5) : null; return nx || (cut && cut > n && !(e0 && pv >= e0)) ? { nx, pv, cut, one } : null;
}
const drNt = d => d.getHours() < 5 ? `・${DR_WD[(d.getDay() + 6) % 7]}曜の深夜` : '';
const drDt = d => `${d.getMonth() + 1}/${d.getDate()}（${DR_WD[d.getDay()]}）${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
function drThisWeek() {
  const K = drK(), now = Date.now(), xs = drAll().filter(r => !(r.eps && +r.seen >= +r.eps)).map(r => [r, drWeek(r, now)]).filter(x => x[1]).sort((a, b) => (a[1].nx || a[1].cut) - (b[1].nx || b[1].cut));
  const cut = (r, w) => w.cut ? (w.cut > now ? `${w.pv.getMonth() + 1}/${w.pv.getDate()}放送分の見逃し配信は${w.cut.getMonth() + 1}/${w.cut.getDate()}まで` : '前回の見逃し配信は終わりました') : w.one ? esc(r.cu ? '見逃し配信：' + r.cu : '') : esc(r.cu || '見逃し配信の期間は未入力');
  return `<div class="card drwk"><div class="pad"><div class="dkh">${IC[K.ic]}<b>今週の${K.n}</b><span class="muted">放送日と見逃し期限</span></div>
    ${xs.length ? xs.map(([r, w]) => `<button class="drwr" data-act="drOpen" data-id="${esc(r.id)}"><b>${esc(r.ti)}</b><span class="num">${w.nx ? `${w.one ? '初回' : '次の放送'} ${drDt(w.nx)}${drNt(w.nx)}${new Date(w.nx).toDateString() === new Date(now).toDateString() ? ' · 今日' : ''}` : '放送は終わりました'}</span><span class="muted num">${[cut(r, w), esc(r.ch || '')].filter(Boolean).join(' · ')}</span></button>`).join('')
      : `<p class="muted dks">${K.t === 'anm' ? '作品に放送の曜日・時刻を入れると、ここに次の放送と見逃し期限が出ます。' : '「Museから取り込む」で放送の曜日・時刻と見逃し配信を入れると、ここに今週の放送と見逃し期限が出ます。'}</p>`}</div></div>`;
}
const DR_MUSE_Q = '私が観ている（観る予定の）ドラマを、1行に1作品、次の形で書いてください。分からない所は空けてください。\n題名 | 放送・配信 | 放送の曜日と時刻（例：毎週月曜 21:00） | 全何話 | 見逃し配信（例：TVerで7日間） | 一言の見どころ';
const AN_MUSE_Q = '私が観ている（観る予定の）アニメを、1行に1作品、次の形で書いてください。分からない所は空けてください。\n題名 | 放送・配信 | 放送の曜日と時刻（例：毎週月曜 23:30） | 全何話 | 見逃し配信（例：ABEMAで7日間） | 一言の見どころ | 主な声優（例：役名：声優、役名：声優） | 初回の日（例：2027-01-04）', drMQ = () => drK().t === 'anm' ? AN_MUSE_Q : DR_MUSE_Q;
function drMuseParse(t) {
  const s = String(t || '').trim(), out = [];
  try { const j = JSON.parse(s); (Array.isArray(j) ? j : [j]).forEach(o => { if (o && (o.title || o.ti)) out.push({ ti: o.title || o.ti, ch: o.channel || o.ch || '', air: o.air || o.schedule || '', eps: +(o.eps || o.episodes) || 0, cu: o.catchup || o.cu || '', hl: o.note || o.hl || '', ca: o.cast || '', st: o.start || o.st || '' }); }); if (out.length) return out.slice(0, 30); } catch (e) { }
  s.split('\n').map(l => l.replace(/^[\s\-・*\d.）)]+/, '').trim()).filter(l => /[|｜]/.test(l)).forEach(l => { const c = l.split(/\s*[|｜]\s*/).map(x => x.trim());
    if (!c[0] || /^題名$|^タイトル$/.test(c[0]) || /^-+$/.test(c[0])) return; out.push({ ti: c[0], ch: c[1] || '', air: c[2] || '', eps: parseInt(c[3], 10) || 0, cu: c[4] || '', hl: c[5] || '', ca: c[6] || '', st: c[7] || '' }); });
  return out.slice(0, 30);
}
function drMuseSheet() {
  openSheet(`<h2>Museから取り込む<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="card" style="margin:0"><div class="pad">
    <p class="muted dks">1. 下の頼み方をコピーしてMuseに送る　2. Museの答えをここに貼る　3. 「取り込む」。同じ題名の作品は、放送・見逃し配信・話数・一言${drK().t === 'anm' ? '・声優・初回の日' : ''}だけ書き換えます（自分のメモはそのまま）。</p>
    <textarea id="drMq" class="kbta" rows="4" readonly>${esc(drMQ())}</textarea><div class="row" style="margin:4px 0 8px"><button class="btn sm" data-act="drMuseQ">${IC.copy || IC.check}頼み方をコピー</button></div>
    <label class="f"><span>Museの答え</span><textarea id="drMi" class="kbta" rows="6" placeholder="${drK().t === 'anm' ? '例：見本のアニメ | TOKYO MX | 毎週月曜 23:30 | 12 | ABEMAで7日間 | 仲間集めの回 | 主人公：声優の名前 | 2027-01-04' : '例：ブラッサム | NHK総合 | 毎週月曜 8:00 | 125 | NHKプラスで7日間 | 主人公の上京編'}"></textarea></label>
    <div class="row"><button class="btn pri" data-act="drMuseImp">${IC.check}取り込む</button></div></div></div>`);
}
Object.assign(ACT, {
  drMuse: () => drMuseSheet(),
  drMuseQ: () => { const b = $('#drMq'); (navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(drMQ()) : Promise.reject()).then(() => toast('頼み方をコピーしました。Museに貼って送ってください'), () => { if (b) b.select(); toast('頼み方を選んだので、コピーしてMuseに貼ってください'); }); },
  drMuseImp: () => { if (!pass) return; const xs = drMuseParse(($('#drMi') || {}).value); if (!xs.length) { toast('「題名 | 放送・配信 | 曜日と時刻 | …」の行が見つかりませんでした'); return; }
    const K = drK(), now = Date.now(), all = drAll(), src = `Museの答えを貼りつけ（${new Date(now).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}）`; let nNew = 0, nUp = 0;
    xs.forEach((x, i) => { const ti = String(x.ti).slice(0, 120), o = all.find(r => norm(r.ti) === norm(ti)), f = { ch: String(x.ch).slice(0, 60), air: String(x.air).slice(0, 40), cu: String(x.cu).slice(0, 60), hl: String(x.hl).slice(0, 200), museSrc: src, museAt: now };
      Object.keys(f).forEach(k => { if (!f[k] && o) delete f[k]; }); if (x.eps) f.eps = Math.min(999, x.eps);
      if (K.t === 'anm') { const ca = (Array.isArray(x.ca) ? x.ca : String(x.ca || '').split(/[、,\n]/)).map(l => String(l).trim()).filter(Boolean).slice(0, 20), d = String(x.st || '').match(/^(\d{4})[-\/年](\d{1,2})[-\/月](\d{1,2})/); if (ca.length) { f.cast = ca.join('\n').slice(0, 1500); f.castN = ca.length; } if (d) f.st = anYmd(d[1], d[2], d[3]); }
      if (o) { put('health', { ...o, ...f, up: now }); nUp++; } else { put('health', { t: K.t, id: K.t + ':' + now + ':m' + i, ti, ...f, seen: 0, notes: [], links: [], at: now - i, up: now - i }); nNew++; } });
    closeSheet(); toast(`Museから${nNew ? `${nNew}作品を追加` : ''}${nNew && nUp ? '・' : ''}${nUp ? `${nUp}作品を更新` : ''}しました`); softRender(); },
});

aictlInit();   // AI管制室（aictl.js）
aiwfInit();   // AI連携室（aiwf.js）
musInit();   // music（music.js）
animeInit();   // アニメの一覧と放送時間（anime.js）
madoInit();   // 依頼ボタンと窓口（mado.js）
naviInit();   // 地図（navi.js）
tkInit();   // 今週の特売（deal.js）
afxInit();   // アプリのアイコンの色と光（appfx.js）
if (pass || localOnly) { start(); if (pass) { setSync('wait'); sync(); } }
else showLogin();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { });

/* ロック画面に出す「次にやること」1つ：今日の出発 → このあとの予定 → 今日の締切。人前モードでは名前を出さない */
function blmNext() {
  if (!pass) return null; const n = new Date(), t = today(), now = n.getHours() * 60 + n.getMinutes(), pub = pubOn();
  const w = wxDay(t), ws = w ? `${w.tx}・雨 ${rnd(w.pr)}%` : '';
  try { const p = depTarget(n); if (p && p.tr && !p.off && tmOk(p.leave)) { if (p.d === t && tmMin(p.leave) >= now && !p.late) return [`${tmJp(p.leave)}に家を出る`, [`${tmJp(p.tr)}の電車`, ws].filter(Boolean).join('・')]; } } catch (e) { }
  try { const e = (DL && DL.ev || []).filter(e => e.d === t && e.tm && tmMin(e.tm) > now).sort((a, b) => a.tm.localeCompare(b.tm))[0]; if (e) return [`${tmJp(e.tm)} ${pub ? '予定' : String(e.t).slice(0, 18)}`, ws]; } catch (e) { }
  try { const p = depTarget(n); if (p && p.tr && !p.off && p.d === addD(t, 1)) return [`明日は${tmJp(p.leave)}に家を出る`, `${tmJp(p.tr)}の電車`]; } catch (e) { }
  return ws ? [w.tx, `${rnd(w.hi)}° / ${rnd(w.lo)}°・雨 ${rnd(w.pr)}%`] : null;
}
if (typeof blmStart === 'function') blmStart();
