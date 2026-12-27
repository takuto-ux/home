
/* ===== music（#music）=====
   ランキングと、自分だけのプレイリスト。app.js より先に読み、app.js の起動前に musInit() で登録する。
   - ランキング：YouTube公式の再生リスト「Top 100 Songs Japan」（YouTube Charts、毎週更新）と、iTunes Store の公開フィード。どちらも鍵なし
   - 音は YouTube の公式の埋め込みプレーヤーだけで鳴らす。音声の保存・取り出しや、広告・有料機能の回避はしない
   - 記録は健康データ（health）の t:'mpl'（リスト）と t:'mtr'（曲・リンク）。既存のパスワード付きの同期だけに載る。中身をこのファイルに書かない
   - プレーヤーは #app の外（#musDock）に1つだけ置く。画面を描き直しても、ほかのタブへ移っても止まらない。隠して鳴らすことはしない
   - 曲名などの外から来た文字は、必ず esc() か textContent で文字として出す */
const MU_LIST = 'PL4fGSI1pDJn4-UIb6RKHdxam-oAUULIGB';   // YouTube Charts の公式リスト「Top 100 Songs Japan」
const MU_LISTU = 'https://music.youtube.com/playlist?list=' + MU_LIST;
const MU_IT = 'https://itunes.apple.com/jp/rss/topsongs/limit=50/json';
const MU = { P: null, rdy: null, on: 0, q: [], cur: '', src: '', bad: {}, ng: 0, it: null, itErr: '', itB: 0, yt: null, ytErr: '', ytB: 0, ti: null, tiB: 0 };
const muLs = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };
const muVid = s => /^[\w-]{11}$/.test(s || '') ? s : '', muLid = s => /^[\w-]{12,64}$/.test(s || '') ? s : '';
/* 貼られた文字から、YouTube・Spotify のアドレスを読み取る。形の合わないものは受け取らない */
function muUrl(txt) {
  const m = String(txt || '').match(/https?:\/\/[^\s"'<>]+/i); if (!m) return null;
  let u; try { u = new URL(m[0]); } catch (e) { return { ng: 1 }; }
  const h = u.hostname.toLowerCase().replace(/^(www|m)\./, ''), p = u.pathname, s = u.searchParams;
  if (h === 'youtu.be' || h === 'youtube.com' || h === 'music.youtube.com' || h === 'youtube-nocookie.com') {
    const v = muVid(h === 'youtu.be' ? p.slice(1).split('/')[0] : p === '/watch' ? s.get('v') : (p.match(/^\/(?:shorts|embed|live)\/([\w-]+)/) || [])[1]);
    if (v) return { yt: v }; const l = muLid(p === '/playlist' ? s.get('list') : ''); return l ? { yl: l } : { ng: 1 };
  }
  if (h === 'open.spotify.com') { const x = p.match(/^\/(?:intl-[a-z-]+\/)?(track|album|playlist|artist|episode|show)\/([A-Za-z0-9]{16,40})/); return x ? { sp: `https://open.spotify.com/${x[1]}/${x[2]}`, sk: x[1] } : { ng: 1 }; }
  if (h === 'spotify.link' && /^\/[\w-]{4,40}$/.test(p)) return { sp: 'https://spotify.link' + p, sk: 'link' };
  return { ng: 1 };
}
const muSpOk = u => /^https:\/\/(open\.spotify\.com\/(track|album|playlist|artist|episode|show)\/[A-Za-z0-9]{16,40}|spotify\.link\/[\w-]{4,40})$/.test(u || '') ? u : '';
/* 探すときの言葉：動画の題名から「公式」などの飾りを取る。題名に歌手名が入っていないときだけ歌手を足す */
function muQ(x) {
  let t = String(x.ti || '').replace(/^\s*[【\[][^】\]]*[】\]]/, ' '); const m = t.match(/^([^「『]*)[「『]([^」』]+)[」』]/), sep = muVid(x.yt) && (m && m[1].trim() || /\s[-–—\/／:：]\s|\s[\/／]|[\/／]\s/.test(t));
  if (m) t = `${m[1]} ${m[2]}`;
  t = t.replace(/[\[(（][^\])）]*(official|\bmv\b|music\s*video|lyric|audio|video|movie|公式|ミュージック|teaser)[^\])）]*[\])）]/ig, ' ').replace(/\b(official\s*)?(music\s*video|lyrics?\s*video|audio|mv|m\/v)\b/ig, ' ').replace(/\bofficial\b/ig, ' ').replace(/[\[(（]\s*(full\s*|feat[^\])）]*)[\])）]/ig, ' ').replace(/[「」『』｜|]|(^|\s)[-–—_:：\/／]+(?=\s|$)|-(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  const a = String(x.ar || '').replace(/\s*(-\s*Topic|Official.*|公式.*|チャンネル|Channel|VEVO)$/i, '').trim();
  const b = muVid(x.yt) ? a : (a.split(/\s*[,、&＆]\s+/)[0] || a);
  if (b && !sep && !norm(t).includes(norm(b))) t += ' ' + b; return t.slice(0, 120);
}
const muYtU = x => muVid(x.yt) ? 'https://www.youtube.com/watch?v=' + x.yt : muLid(x.yl) ? 'https://www.youtube.com/playlist?list=' + x.yl : 'https://www.youtube.com/results?search_query=' + encodeURIComponent(muQ(x));
const muSpU = x => muSpOk(x.sp) || 'https://open.spotify.com/search/' + encodeURIComponent(muQ(x));
const muIsL = x => !!(muLid(x.yl) || /\/(album|playlist|artist|show)\//.test(x.sp || '') && !muVid(x.yt));   // 曲ではなく、リストやアルバムのリンク

/* --- 曲の絵：ジャケットは使わず、いくつかの点から広がる波の重なりを曲ごとに描く。同じ曲はいつも同じ絵 --- */
const MU_RAMP = [[[3, 32, 24], [18, 128, 88], [214, 240, 120]], [[4, 26, 44], [16, 122, 150], [150, 240, 232]], [[44, 16, 6], [196, 88, 22], [255, 214, 130]], [[26, 14, 52], [104, 74, 206], [214, 190, 255]], [[48, 8, 30], [196, 52, 104], [255, 190, 200]], [[6, 18, 58], [44, 96, 214], [176, 214, 255]]];
const muHash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
const muRnd = h => () => { h = Math.imul(h ^ h >>> 15, 2246822519) + 1831565813 | 0; return ((h ^ h >>> 13) >>> 0) / 4294967296; };
const MU_ART = new Map();
function muArt(seed, w = 104, h = 104) {
  const k = `${seed}|${w}x${h}`; if (MU_ART.has(k)) return MU_ART.get(k); let u = '';
  try { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = w; c.height = h; const im = g.createImageData(w, h), d = im.data, R = muRnd(muHash(seed)), [A, B, C] = MU_RAMP[muHash(seed + '#') % MU_RAMP.length], m = Math.min(w, h), n = 3 + (R() > .5 ? 1 : 0), fq = (16 + R() * 12) / m;
    const S0 = Array.from({ length: n }, () => [R() * w, R() * h, R() * 6.28]);
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { let v = 0; for (const [a, b, f] of S0) v += Math.cos(Math.hypot(x - a, y - b) * fq + f); v /= n; const ln = Math.pow(1 - Math.min(1, Math.abs(v) * 1.5), 2.4), bs = .16 + .5 * (v * .5 + .5); for (let q = 0; q < 3; q++) d[i + q] = A[q] + (B[q] - A[q]) * bs + (C[q] - B[q] * .4) * ln * .85; d[i + 3] = 255; }
    g.putImageData(im, 0, 0); u = c.toDataURL('image/jpeg', .85); } catch (e) { }
  if (MU_ART.size > 240) MU_ART.delete(MU_ART.keys().next().value); MU_ART.set(k, u); return u;
}
const muImg = (seed, w, h) => { const u = muArt(seed, w, h); return u ? `<img src="${u}" alt="" width="${w || 104}" height="${h || 104}">` : ''; };
const muKey = x => x.yt || x.yl || x.sp || norm(x.ti) + norm(x.ar);
const muWv = seed => { const R = muRnd(muHash(seed + '~')); let p = .5; return Array.from({ length: 26 }, () => { p = p * .45 + R() * .55; return `<i style="height:${Math.round(18 + p * 82)}%"></i>`; }).join(''); };   // 進みを見せるための飾りの波。音の大きさではない
const MU_EQ = '<span class="mueq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';

/* --- 自分のプレイリスト --- */
const muLists = () => recs('health').filter(r => r.t === 'mpl').sort((a, b) => (a.at || 0) - (b.at || 0));
const muTr = pl => recs('health').filter(r => r.t === 'mtr' && r.pl === pl).sort((a, b) => (a.o || 0) - (b.o || 0) || (a.at || 0) - (b.at || 0));
const muCur = () => { const q = new URLSearchParams(location.hash.split('?')[1] || '').get('pl') || S.muPl, xs = muLists(); return xs.find(r => r.id === q) || xs[0] || null; };
const muId = p => `${p}:${Date.now()}:${Math.random().toString(36).slice(2, 6)}`;
function muNew(nm) { const r = put('health', { t: 'mpl', id: muId('mpl'), nm: String(nm || '').trim().slice(0, 40) || 'お気に入り', at: Date.now() }); S.muPl = r.id; return r; }
const muSame = (a, b) => a.yt && b.yt ? a.yt === b.yt : a.yl || b.yl ? a.yl === b.yl : a.sp && b.sp ? a.sp === b.sp : norm(a.ti) === norm(b.ti) && norm(a.ar) === norm(b.ar);
function muPut(pl, x) {
  const xs = muTr(pl); if (xs.some(r => muSame(r, x))) return null;
  return put('health', { t: 'mtr', id: muId('mtr'), pl, ti: String(x.ti || '').trim().slice(0, 160), ar: String(x.ar || '').trim().slice(0, 80), ...(muVid(x.yt) ? { yt: x.yt } : {}), ...(muLid(x.yl) ? { yl: x.yl } : {}), ...(muSpOk(x.sp) ? { sp: x.sp } : {}), o: xs.reduce((m, r) => Math.max(m, r.o || 0), 0) + 1, at: Date.now() });
}
/* 題名を公式の oEmbed から読む（鍵なし）。読めないときは null */
async function muInfo(x) {
  const u = muVid(x.yt) || muLid(x.yl) ? 'https://www.youtube.com/oembed?format=json&url=' + encodeURIComponent(muYtU(x)) : muSpOk(x.sp) ? 'https://open.spotify.com/oembed?url=' + encodeURIComponent(x.sp) : '';
  if (!u) return null; const r = await fetchT(u, {}, 8000); if (!r.ok) return { st: r.status }; const j = await r.json(); return { ti: String(j.title || '').slice(0, 160), ar: String(j.author_name || '').replace(/\s*-\s*Topic$/, '').slice(0, 80) };
}

/* --- ランキング --- */
const muTi = () => MU.ti || (MU.ti = muLs('hm_muti') || {});
async function muTitles(ids) {   // 動画のIDから題名を読む。1度読んだものは端末に置く
  const need = ids.filter(i => !muTi()[i]); if (!need.length || MU.tiB) return; MU.tiB = 1; let n = 0;
  try { while (need.length) { await Promise.all(need.splice(0, 5).map(async id => { try { const o = await muInfo({ yt: id }); MU.ti[id] = o && o.ti ? [o.ti, o.ar, Date.now()] : ['', '', Date.now()]; n++; } catch (e) { } })); muRe(); } }
  finally { MU.tiB = 0; }
  if (n) { const ks = Object.entries(MU.ti).filter(e => e[1][0]).sort((a, b) => b[1][2] - a[1][2]).slice(0, 300); muLs('hm_muti', Object.fromEntries(ks)); }
  muRe();
}
const muYtR = () => MU.yt || (MU.yt = muLs('hm_muyt'));
/* 公式の再生リストをプレーヤーに出し、並んでいる動画のIDを公式の getPlaylist() で受け取る */
async function muYtLoad(force) {
  const o = muYtR(); if (MU.ytB || o && !force && Date.now() - o.at < 20 * 36e5) return; if (MU.on && !force) return;
  MU.ytB = 1; MU.ytErr = ''; muRe();
  try { const P = await muDock(); MU.q = []; MU.cur = ''; MU.src = 'YouTube 日本トップ100'; MU.on = 0; muDockT(); P.cuePlaylist({ listType: 'playlist', list: MU_LIST });
    let ids = []; for (let i = 0; i < 24 && ids.length < 10; i++) { await new Promise(r => setTimeout(r, 500)); ids = (P.getPlaylist && P.getPlaylist() || []).filter(muVid); }
    if (ids.length < 10) throw new Error('ランキングが返ってきませんでした'); MU.yt = { at: Date.now(), ids: ids.slice(0, 100) }; muLs('hm_muyt', MU.yt); }
  catch (e) { MU.ytErr = toMsg(e); }
  MU.ytB = 0; muRe();
}
async function muItLoad(force) {
  const o = MU.it || (MU.it = muLs('hm_muit')); if (MU.itB || o && !force && Date.now() - o.at < 3 * 36e5) return; MU.itB = 1; MU.itErr = '';
  try { const r = await fetchT(MU_IT, {}, 12000); if (!r.ok) throw new Error('エラー ' + r.status); const f = (JSON.parse(await r.text()) || {}).feed || {};
    const xs = [].concat(f.entry || []).map(e => ({ ti: String((e['im:name'] || {}).label || '').slice(0, 160), ar: String((e['im:artist'] || {}).label || '').slice(0, 80) })).filter(x => x.ti);
    if (!xs.length) throw new Error('曲が入っていませんでした'); MU.it = { at: Date.now(), up: String((f.updated || {}).label || ''), xs }; muLs('hm_muit', MU.it); }
  catch (e) { MU.itErr = toMsg(e); }
  MU.itB = 0; muRe();
}
const muRe = () => { if (route() === 'music') softRender(); };

/* --- プレーヤー（公式の IFrame Player API）。使うときに初めて読み込む --- */
function muApi() {
  if (window.YT && YT.Player) return Promise.resolve();
  if (!MU.api) MU.api = new Promise((ok, ng) => { const s = document.createElement('script'), t = setTimeout(() => ng(new Error('プレーヤーを読み込めませんでした')), 15000);
    window.onYouTubeIframeAPIReady = () => { clearTimeout(t); ok(); }; s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { clearTimeout(t); s.remove(); ng(new Error('プレーヤーを読み込めませんでした')); }; document.head.appendChild(s); }).catch(e => { MU.api = null; throw e; });
  return MU.api;
}
async function muDock() {
  let d = $('#musDock');
  if (!d) { d = document.createElement('section'); d.id = 'musDock'; d.setAttribute('aria-label', 'YouTubeのプレーヤー');
    d.innerHTML = `<div class="mudv"><div id="musP"></div></div><div class="mudi"><div class="mudh"><span class="mudl">YouTube</span><button class="icb" data-act="muSm" aria-label="小さくする">${IC.down}</button><button class="icb" data-act="muClose" aria-label="プレーヤーを閉じる">${IC.x}</button></div>
      <div class="mudt"><b></b><small></small></div><div class="mudw"><div class="muw0"></div><div class="muw1"></div><input id="muSk" type="range" min="0" max="1000" value="0" aria-label="再生の位置"></div><div class="mudc"><button class="icb" data-act="muPrev" aria-label="前の曲">${IC.mprev}</button><button class="icb mupp" data-act="muPp" aria-label="再生">${IC.play}</button><button class="icb" data-act="muNext" aria-label="次の曲">${IC.mnext}</button></div></div>`; if (MU.sm) d.classList.add('sm'); document.body.appendChild(d); }
  document.body.classList.add('musOn'); document.body.classList.toggle('musSm', !!MU.sm); muDockT();
  if (MU.P && MU.rdy) return MU.rdy;
  try { await muApi(); } catch (e) { muClose(); throw e; }
  if (MU.rdy) return MU.rdy;
  return (MU.rdy = new Promise((ok, ng) => { const t = setTimeout(() => { muClose(); ng(new Error('プレーヤーを開けませんでした')); }, 15000);
    MU.P = new YT.Player('musP', { width: '100%', height: '100%', playerVars: { playsinline: 1, rel: 0 }, events: { onReady: () => { clearTimeout(t); ok(MU.P); }, onStateChange: e => muState(e.data), onError: e => muErr(e.data), onAutoplayBlocked: () => { MU.ng = 0; toast('動画の再生ボタンを押してください'); } } }); }));
}
function muClose() { try { if (MU.P && MU.P.destroy) MU.P.destroy(); } catch (e) { } MU.P = MU.rdy = null; MU.on = 0; MU.st = -1; muPp(); MU.cur = ''; MU.q = []; const d = $('#musDock'); if (d) d.remove(); document.body.classList.remove('musOn'); muRe(); }
const muNowId = () => { try { const a = (MU.P.getPlaylist() || [])[MU.P.getPlaylistIndex()]; if (muVid(a)) return a; const m = String(MU.P.getVideoUrl() || '').match(/[?&]v=([\w-]{11})/); return m ? m[1] : ''; } catch (e) { return ''; } };
const muNm = id => { const q = MU.q.find(x => x.yt === id); if (q && q.ti) return [q.ti, q.ar]; const t = muTi()[id]; return t && t[0] ? t : ['', '']; };
function muDockT() { const d = $('#musDock'); if (!d) return; const [t, a] = MU.cur ? muNm(MU.cur) : ['', '']; d.querySelector('b').textContent = t || MU.src || 'YouTube'; d.querySelector('.mudt small').textContent = t ? a || MU.src : MU.on ? '' : '再生ボタンを押してください';
  const k = MU.cur || 'x', w = d.querySelector('.muw0'); if (w.dataset.k !== k) { w.dataset.k = k; w.innerHTML = d.querySelector('.muw1').innerHTML = muWv(k); MU.p = 0; muPos(); } muPp(); }
/* 再生・一時停止の見た目。動く飾りは、鳴っている間だけ動かす */
function muPp() { const d = $('#musDock'), on = MU.st === 1; document.body.classList.toggle('muPlay', on); if (!d) return; d.querySelector('.mudl').textContent = on ? '再生中' : MU.st === 2 ? '一時停止' : 'YouTube'; const b = d.querySelector('.mupp'); b.innerHTML = on ? IC.mpause : IC.play; b.setAttribute('aria-label', on ? '一時停止' : '再生');
  if (on && !MU.tm) MU.tm = setInterval(muTick, 500); if (!on && MU.tm) { clearInterval(MU.tm); MU.tm = 0; } }
function muTick() { if (document.hidden || !MU.P || MU.sk) return; try { const n = MU.P.getDuration(); MU.p = n > 0 ? Math.min(1, MU.P.getCurrentTime() / n) : 0; muPos(); } catch (e) { } }
function muPos() { const d = $('#musDock'); if (!d) return; d.querySelector('.muw1').style.clipPath = `inset(0 ${(100 - MU.p * 100).toFixed(1)}% 0 0)`; const r = $('#muSk'); if (r && !MU.sk) r.value = Math.round(MU.p * 1000); }
function muState(s) {   // 1 再生中 / 2 一時停止 / 3 読み込み中 / 0 終わり / 5 用意できた
  MU.st = s; if (s === 1) { MU.on = 1; MU.ng = 0; } if (s === 0) MU.on = 0; if (s !== 3 && s !== -1) muPp();
  if (s === 1 || s === 3) { const id = muNowId(); if (id && id !== MU.cur) { MU.cur = id; muDockT(); if (!muNm(id)[0]) muTitles([id]).then(muDockT); muRe(); } }
}
/* 埋め込みを許していない動画など。次の曲へ進める。1曲も鳴らないまま続いたら止めて、YouTubeで開くよう知らせる */
function muErr(c) {
  const id = muNowId(), n = (() => { try { return (MU.P.getPlaylist() || []).length; } catch (e) { return 0; } })(); if (id) MU.bad[id] = c; MU.ng++;
  if (MU.ng >= Math.min(n || 1, 6)) { MU.on = 0; MU.ng = 0; toast(n > 1 ? '続けて再生できませんでした。YouTubeで開いてください' : 'この動画はここでは再生できません。YouTubeで開いてください'); muRe(); return; }
  toast('ここでは再生できない動画なので、次へ進みます'); setTimeout(() => { try { MU.P.nextVideo(); } catch (e) { } }, 900); muRe();
}
async function muPlay(o) {   // o: { ids, q, src } か { list, i, src }
  MU.ng = 0; MU.q = o.q || []; MU.src = o.src; MU.cur = ''; MU.on = 1; toast('プレーヤーを開いています…');
  try { const P = await muDock(); if (o.list) P.loadPlaylist({ listType: 'playlist', list: o.list, index: o.i || 0 }); else P.loadPlaylist(o.ids, 0); setTimeout(() => { try { P.setLoop(true); } catch (e) { } }, 1500); muDockT(); }   // くり返し：最後まで来たら最初へ
  catch (e) { MU.on = 0; toast(toMsg(e)); }
}
function muPlayPl(pl, from, sh) {
  const xs = muTr(pl.id).filter(x => muVid(x.yt)); if (!xs.length) { toast('動画が決まっている曲がまだありません'); return; }
  let q = xs; if (sh) { q = xs.slice(); for (let i = q.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [q[i], q[j]] = [q[j], q[i]]; } } else if (from) { const i = xs.findIndex(x => x.id === from); if (i > 0) q = xs.slice(i).concat(xs.slice(0, i)); }
  muPlay({ ids: q.slice(0, 200).map(x => x.yt), q, src: pl.nm });
}

/* --- 画面 --- */
const muA = (u, t) => `<a class="mulk" href="${esc(u)}" target="_blank" rel="noopener">${t}${IC.ext}</a>`;
function muRow(x, o) {   // o: { n 順位, play, add, id, ed 並べ替え中 }
  const isL = muIsL(x), v = muVid(x.yt), sOnly = !v && !muLid(x.yl) && muSpOk(x.sp), main = sOnly ? muSpU(x) : muYtU(x), on = v && v === MU.cur;
  const f = [v || muLid(x.yl) ? muA(muYtU(x), 'YouTube') : sOnly && isL ? '' : muA(muYtU(x), 'YouTubeで探す'), muLid(x.yl) && !muSpOk(x.sp) ? '' : muA(muSpU(x), muSpOk(x.sp) ? 'Spotify' : 'Spotifyで探す')].filter(Boolean).join('');
  const pt = `${muImg(muKey(x))}<span class="mun num">${o.n}</span>${on ? MU_EQ : ''}`;
  return `<div class="mur${on ? ' on' : ''}">${o.play && !o.ed ? `<button class="mua" ${o.play} aria-label="${esc(x.ti)}をここで再生">${pt}</button>` : `<span class="mua">${pt}</span>`}<div class="mut"><a class="muti" href="${esc(main)}" target="_blank" rel="noopener">${esc(x.ti || (v ? 'YouTubeの動画' : 'リンク'))}</a><small class="muted">${esc([isL ? 'リスト' : '', x.ar].filter(Boolean).join(' · '))}${v && MU.bad[v] ? '<em>ここでは再生不可</em>' : ''}</small>${o.ed ? '' : `<span class="mulks">${f}</span>`}</div>
    <div class="mub">${o.ed ? `<button class="icb" data-act="muMv" data-id="${esc(o.id)}" data-d="-1" aria-label="上へ" ${o.first ? 'disabled' : ''}>${IC.up}</button><button class="icb" data-act="muMv" data-id="${esc(o.id)}" data-d="1" aria-label="下へ" ${o.last ? 'disabled' : ''}>${IC.down}</button><button class="icb" data-act="muDel" data-id="${esc(o.id)}" aria-label="消す">${IC.trash}</button>`
      : `${o.play ? `<button class="icb mupl" ${o.play} aria-label="ここで再生">${on ? MU_EQ : IC.play}</button>` : ''}${o.add ? `<button class="icb" ${o.add} aria-label="プレイリストに追加">${IC.plus}</button>` : ''}${o.id ? `<button class="icb" data-act="muEd" data-id="${esc(o.id)}" aria-label="直す">${IC.edit}</button>` : ''}`}</div></div>`;
}
const muAt = t => { const d = new Date(t); return `${d.getMonth() + 1}/${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`; };
const muErrBox = (msg, act, u, l) => `<div class="card"><div class="empty">${esc(msg)}<div class="row" style="justify-content:center;gap:8px;margin-top:10px"><button class="btn sm" data-act="${act}">${IC.ref}もう一度読む</button><a class="btn sm" href="${u}" target="_blank" rel="noopener">${IC.ext}${l}</a></div></div></div>`;
function muRankV() {
  const k = S.muR === 'it' ? 'it' : 'yt', seg = `<div class="chips sm mus2">${[['yt', 'YouTube 週間'], ['it', 'iTunes']].map(([v, t]) => `<button class="chip${k === v ? ' on' : ''}" data-act="muR" data-v="${v}">${t}</button>`).join('')}</div>`, max = S.muMore || 20;
  if (k === 'it') { const o = MU.it || (MU.it = muLs('hm_muit')); if (!o || Date.now() - o.at >= 3 * 36e5) { if (!MU.itErr) setTimeout(muItLoad, 0); }
    return seg + `<div class="sec"><h3>iTunesで買われている曲</h3><span class="muted">${o ? muAt(o.at) + '取得' : ''}</span></div>${MU.itErr && o ? `<div class="mdold" style="margin:0 16px 8px">${IC.clock}<span>新しい順位を読めませんでした。${muAt(o.at)}の順位です。<button class="lnk" data-act="muItRe">もう一度読む</button></span></div>` : ''}${o ? `<div class="mucs">${o.xs.slice(0, max).map((x, i) => muRow(x, { n: i + 1, add: `data-act="muAdd" data-k="it" data-i="${i}"` })).join('')}${o.xs.length > max ? `<button class="lnk mumore" data-act="muMore">もっと見る</button>` : ''}</div><p class="muted munt">iTunes Store（日本）のトップソング。動画が決まっていないので、YouTubeとSpotifyは検索が開きます。</p>` : MU.itErr ? muErrBox('順位を読めませんでした。' + MU.itErr, 'muItRe', 'https://music.apple.com/jp/new', 'Apple Musicを開く') : '<div class="card"><div class="empty">読み込んでいます…</div></div>'}`; }
  const o = muYtR(); if ((!o || Date.now() - o.at >= 20 * 36e5) && !MU.ytErr && !MU.on) setTimeout(muYtLoad, 0);
  const ids = o ? o.ids.slice(0, max) : []; if (ids.some(i => !muTi()[i])) setTimeout(() => muTitles(ids), 0);
  return seg + `<div class="sec"><h3>日本の週間トップ100</h3><span class="muted">${o ? muAt(o.at) + '取得' : ''}</span></div>
    ${o ? `<div class="row mubar"><button class="btn sm pri" data-act="muPlayR" data-i="0">${IC.play}1位から続けて再生</button><a class="btn sm" href="${MU_LISTU}" target="_blank" rel="noopener">${IC.ext}YouTube Musicで開く</a></div>` : ''}${MU.ytErr && o ? `<div class="mdold" style="margin:0 16px 8px">${IC.clock}<span>新しい順位を読めませんでした。${muAt(o.at)}の順位です。<button class="lnk" data-act="muYtRe">もう一度読む</button></span></div>` : ''}
    ${o ? `<div class="mucs">${ids.map((id, i) => { const t = muTi()[id]; return muRow({ yt: id, ti: t ? t[0] : '読み込み中…', ar: t ? t[1] : '' }, { n: i + 1, play: `data-act="muPlayR" data-i="${i}"`, add: `data-act="muAdd" data-k="yt" data-i="${i}"` }); }).join('')}${o.ids.length > max ? `<button class="lnk mumore" data-act="muMore">もっと見る（${max + 1}位から）</button>` : ''}</div><p class="muted munt">YouTube公式の「Top 100 Songs Japan」。毎週変わります。</p>` : MU.ytErr ? muErrBox('順位を読めませんでした。' + MU.ytErr, 'muYtRe', MU_LISTU, 'YouTube Musicで開く') : '<div class="card"><div class="empty">YouTubeから読み込んでいます…</div></div>'}`;
}
function muListV() {
  if (!pass) return '<div class="card" style="margin-top:10px"><div class="empty">ログインすると、自分のプレイリストを作って、スマホとPCで同じものを使えます。</div></div>';
  const ls = muLists(), pl = muCur(), xs = pl ? muTr(pl.id) : [], ed = S.muEd && xs.length > 0, vids = xs.filter(x => muVid(x.yt)), no = xs.filter(x => !muVid(x.yt) && !muIsL(x) && !muSpOk(x.sp)).length;
  const add = `<div class="card"><div class="pad"><label class="f" style="margin:0"><span>曲を足す</span><input id="muIn" maxlength="500" autocomplete="off" enterkeyhint="done" placeholder="YouTubeかSpotifyのURL、または 曲名 / 歌手"></label><div class="row" style="margin-top:8px"><button class="btn sm pri" data-act="muAddU" ${S.muB ? 'disabled' : ''}>${IC.plus}${S.muB ? '読み込み中…' : '足す'}</button></div></div></div>`;
  const cov = ls.length ? `<div class="mupls">${ls.map(r => { const c = muTr(r.id), on = pl && r.id === pl.id; return `<div class="mupc${on ? ' on' : ''}" data-id="${esc(r.id)}">${muImg(r.id, 300, 168)}<button class="mupb" data-act="muSel" data-id="${esc(r.id)}" aria-pressed="${!!on}"><b>${esc(r.nm)}</b><small class="num">${c.length}曲</small></button>${c.some(x => muVid(x.yt)) ? `<button class="mupg" data-act="muPlayL" data-id="${esc(r.id)}" aria-label="${esc(r.nm)}を続けて再生">${IC.play}</button>` : ''}</div>`; }).join('')}<button class="mupn" data-act="muNewS" aria-label="新しいリスト">${IC.plus}</button></div>` : '';
  return `${cov}
    ${pl ? `<div class="sec"><h3>${esc(pl.nm)}</h3><span class="mush">${xs.length ? `<button class="lnk" data-act="muEdT">${ed ? '並べ替えを終わる' : '並べ替え・消す'}</button>` : ''}<button class="lnk" data-act="muPlS" data-id="${esc(pl.id)}">リストの設定</button></span></div>
    ${vids.length ? `<div class="row mubar"><button class="btn sm pri" data-act="muPlayA">${IC.play}続けて再生</button><button class="btn sm" data-act="muPlaySh">シャッフル</button><a class="btn sm" href="https://www.youtube.com/watch_videos?video_ids=${vids.slice(0, 50).map(x => x.yt).join(',')}" target="_blank" rel="noopener">${IC.ext}YouTubeでまとめて開く</a></div>` : ''}` : ''}
    ${add}${xs.length ? `<div class="mucs" style="margin-top:12px">${xs.map((x, i) => muRow(x, { n: i + 1, id: x.id, ed, first: !i, last: i === xs.length - 1, play: muVid(x.yt) || muLid(x.yl) ? `data-act="muPlayT" data-id="${esc(x.id)}"` : '' })).join('')}</div>${no ? `<p class="muted munt">動画が決まっていない${no}曲は、続けて再生では飛ばします。鉛筆のボタンからYouTubeのURLを入れると、入ります。</p>` : ''}` : `<div class="card" style="margin-top:12px"><div class="empty">${pl ? 'まだ曲がありません。上の欄か、ランキングの＋から足せます。' : 'ランキングの＋か、上の欄から曲を足すと、最初のリスト「お気に入り」ができます。'}</div></div>`}`;
}
function muView() {
  const t = S.muT === 'pl' ? 'pl' : S.muT === 'rk' ? 'rk' : /[?&]pl=/.test(location.hash) ? 'pl' : 'rk', n = pass ? recs('health').filter(r => r.t === 'mtr').length : 0;
  return hd('music') + `<div class="page mup">${heroX('MUSIC', '人気曲とプレイリスト', pass ? (n ? `リスト ${muLists().length} · 曲 ${n}` : '＋でプレイリストに足せます') : 'ログインでリストを作れます').replace(/<\/div>$/, `<span class="mudots" aria-hidden="true">${'<i></i>'.repeat(15)}</span></div>`)}
  <div class="museg" data-t="${t}"><i></i><button data-act="muT" data-v="rk" aria-pressed="${t === 'rk'}">ランキング</button><button data-act="muT" data-v="pl" aria-pressed="${t === 'pl'}">プレイリスト</button></div>
  ${t === 'pl' ? muListV() : muRankV()}
  <details class="card mude"${S.muHow ? ' open' : ''}><summary>画面を消しても聞き続けるには</summary><div class="pad"><p>ここの再生はYouTubeの公式プレーヤーなので、iPhoneでは画面を消すか別のアプリに移ると止まります。</p><p>画面を消して聞きたいときは、<b>Spotifyの無料版</b>が向いています。広告が入り、好きな曲を選べる時間には1日の上限があります。</p><div class="row"><a class="btn sm" href="https://open.spotify.com/" target="_blank" rel="noopener">${IC.ext}Spotifyを開く</a></div></div></details></div>`;
}
const muShT = (t, b) => openSheet(`<h2>${t}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="card" style="margin:0"><div class="pad">${b}</div></div>`);
const muF = (id, l, v, ph, mx) => `<label class="f"><span>${l}</span><input id="${id}" maxlength="${mx || 160}" value="${esc(v || '')}" placeholder="${esc(ph || '')}" autocomplete="off"></label>`;
function muEdS(id) {
  const x = get('health', id); if (!x) return; const ls = muLists();
  muShT('曲を直す', `${muF('mxT', '曲名', x.ti)}${muF('mxA', '歌手', x.ar, '', 80)}${muF('mxY', 'YouTubeのURL', x.yt || x.yl ? muYtU(x) : '', 'https://youtu.be/…', 500)}<p class="muted" style="font-size:12px;margin:-6px 0 12px"><a class="lnk" href="https://www.youtube.com/results?search_query=${encodeURIComponent(muQ(x))}" target="_blank" rel="noopener">YouTubeで探す</a>：動画の「共有」→「コピー」で、ここに貼れます。</p>${muF('mxS', 'SpotifyのURL', x.sp, 'https://open.spotify.com/track/…', 500)}
    ${ls.length > 1 ? `<label class="f"><span>リスト</span><select id="mxP">${ls.map(r => `<option value="${esc(r.id)}"${r.id === x.pl ? ' selected' : ''}>${esc(r.nm)}</option>`).join('')}</select></label>` : ''}
    <div class="row" style="gap:8px"><button class="btn pri" data-act="muEdOk" data-id="${esc(id)}">${IC.check}保存</button><button class="btn" data-act="muDel" data-id="${esc(id)}">${IC.trash}消す</button></div>`);
}
const muAddSrc = a => { const i = +a.dataset.i; if (a.dataset.k === 'it') return ((MU.it || {}).xs || [])[i]; const id = ((muYtR() || {}).ids || [])[i], t = id && muTi()[id]; return id ? { yt: id, ti: t && t[0] || '', ar: t ? t[1] : '' } : null; };
function muAddTo(plId, x) { const pl = plId ? get('health', plId) : muLists()[0] || muNew(''); if (!pl || !x) return; const r = muPut(pl.id, x); if (r) S.muPl = pl.id; toast(r ? `「${pl.nm}」に足しました` : `「${pl.nm}」にもう入っています`); }
/* ホームのカード */
function musTile() {
  const ls = pass ? muLists() : [], n = pass ? recs('health').filter(r => r.t === 'mtr').length : 0;
  return tile({ r: 'music', i: IC.music, e: 'MUSIC', n: 'music', b: n ? `プレイリスト ${ls.length} · 曲 <b class="num">${n}</b>` : 'いまの人気曲と、自分だけのプレイリスト', f: 'ランキング · YouTubeで聞く', tc: 'rgba(224,90,122,.22)' });
}
const musSearch = hit => recs('health').filter(r => r.t === 'mtr' && hit(r.ti, r.ar)).map(r => ({ t: r.ti || 'リンク', s: [r.ar, (get('health', r.pl) || {}).nm].filter(Boolean).join(' · '), act: 'srMus', id: r.pl }));
const muCurT = id => { if (!id || id !== MU.cur || !MU.P || MU.st !== 1 && MU.st !== 2) return false; ACT.muPp(); return true; };   // いまの曲をもう一度押したら、一時停止と再生
const muLater = (f, el) => { if (el && !(typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches)) setTimeout(f, 260); else f(); };   // 動きを見せてから描き直す
function musInit() {
  IC.play = P('<path d="M7 5l12 7-12 7z"/>'); IC.mprev = P('<path d="M18 6l-9 6 9 6zM6 6v12"/>'); IC.mpause = P('<path d="M8 5v14M16 5v14"/>'); IC.mnext = P('<path d="M6 6l9 6-9 6zM18 6v12"/>');
  VIEWS.music = muView;
  Object.assign(ACT, {
    muT: a => { S.muT = a.dataset.v; S.muEd = 0; const g = a.closest && a.closest('.museg'); if (g) g.dataset.t = S.muT; muLater(render, g); }, muR: a => { S.muR = a.dataset.v; S.muMore = 0; render(); }, muMore: () => { S.muMore = (S.muMore || 20) + 20; render(); },
    muYtRe: () => muYtLoad(1), muItRe: () => muItLoad(1),
    muPrev: () => { try { MU.P.previousVideo(); } catch (e) { } }, muNext: () => { try { MU.P.nextVideo(); } catch (e) { } }, muClose,
    muPlayR: a => muCurT(((muYtR() || {}).ids || [])[+a.dataset.i]) || muPlay({ list: MU_LIST, i: +a.dataset.i || 0, src: 'YouTube 日本トップ100' }),
    muPlayA: () => { const pl = muCur(); if (pl) muPlayPl(pl); }, muPlaySh: () => { const pl = muCur(); if (pl) muPlayPl(pl, '', 1); },
    muPlayT: a => { const x = get('health', a.dataset.id), pl = x && get('health', x.pl); if (!pl) return; if (muLid(x.yl)) muPlay({ list: x.yl, i: 0, src: x.ti || 'YouTubeのリスト' }); else if (!muCurT(x.yt)) muPlayPl(pl, x.id); },
    muSel: a => { S.muPl = a.dataset.id; S.muEd = 0; if (/\?/.test(location.hash)) history.replaceState(null, '', '#music'); S.muT = 'pl'; const c = a.closest && a.closest('.mupls'); if (c) c.querySelectorAll('.mupc').forEach(e => e.classList.toggle('on', e.dataset.id === S.muPl)); muLater(render, c); },
    muPlayL: a => { const pl = get('health', a.dataset.id); if (pl) { S.muPl = pl.id; muPlayPl(pl); render(); } }, muSm: () => { MU.sm = !MU.sm; const d = $('#musDock'); if (!d) return; d.classList.toggle('sm', MU.sm); document.body.classList.toggle('musSm', MU.sm); const b = d.querySelector('[data-act=muSm]'); b.innerHTML = MU.sm ? IC.up : IC.down; b.setAttribute('aria-label', MU.sm ? '広げる' : '小さくする'); },
    muPp: () => { try { MU.st === 1 ? MU.P.pauseVideo() : MU.P.playVideo(); } catch (e) { } },
    muAdd: a => { if (!pass) { toast('ログインすると足せます'); return; } const x = muAddSrc(a), ls = muLists(); if (!x || !x.ti) { toast('題名を読み込んでから足してください'); return; } if (ls.length < 2) { muAddTo(ls[0] && ls[0].id, x); render(); return; }
      S.muX = x; muShT('どのリストに足しますか', `<b>${esc(x.ti)}</b><div class="muPick">${ls.map(r => `<button class="btn" data-act="muPick" data-id="${esc(r.id)}">${esc(r.nm)}</button>`).join('')}</div>`); },
    muPick: a => { const x = S.muX; S.muX = null; closeSheet(); muAddTo(a.dataset.id, x); render(); },
    muAddU: async () => { const i = $('#muIn'), s = i ? i.value.trim() : ''; if (!pass || S.muB) return; if (!s) { toast('URLか曲名を入れてください'); return; } const u = muUrl(s); let x;
      if (u && u.ng) { toast('YouTubeかSpotifyの、曲かリストのURLを入れてください'); return; }
      if (!u) { const [t, ...r] = s.split(/\s+[\/／]\s+|／/); x = { ti: t, ar: r.join(' ') }; }
      else { S.muB = 1; i.blur(); render(); let o = null; try { o = await muInfo(u); } catch (e) { } S.muB = 0;
        if (o && (o.st === 400 || o.st === 404)) { render(); const n = $('#muIn'); if (n) n.value = s; toast('その動画やリストは見つかりませんでした'); return; }
        x = { ...u, ti: o && o.ti || (u.yt ? 'YouTubeの動画' : u.yl ? 'YouTubeのリスト' : u.sk === 'playlist' ? 'Spotifyのリスト' : 'Spotifyの曲'), ar: o && o.ar || '' }; if (!(o && o.ti)) setTimeout(() => toast('題名を読めませんでした。鉛筆のボタンから直せます'), 1200); }
      const pl = muCur(); muAddTo(pl && pl.id, x); render(); },
    muEdT: () => { S.muEd = !S.muEd; render(); }, muEd: a => muEdS(a.dataset.id),
    muMv: a => { const x = get('health', a.dataset.id); if (!x) return; const xs = muTr(x.pl), i = xs.indexOf(x), j = i + +a.dataset.d; if (i < 0 || !xs[j]) return; [xs[i], xs[j]] = [xs[j], xs[i]]; xs.forEach((r, k) => { if (r.o !== k + 1) put('health', { ...r, o: k + 1 }); }); render(); },
    muDel: a => { const x = get('health', a.dataset.id); if (!x || !confirm(`「${x.ti || 'リンク'}」をリストから消しますか？`)) return; del('health', x.id); closeSheet(); render(); },
    muEdOk: a => { const x = get('health', a.dataset.id); if (!x) return; const ti = $('#mxT').value.trim(), y = $('#mxY').value.trim(), s = $('#mxS').value.trim(), Y = y ? muUrl(y) : {}, Z = s ? muUrl(s) : {}; if (!ti) { toast('曲名を入れてください'); return; }
      if (y && !(Y && (Y.yt || Y.yl))) { toast('YouTubeの動画かリストのURLを入れてください'); return; } if (s && !(Z && Z.sp)) { toast('SpotifyのURLを入れてください'); return; }
      const r = { ...x, ti, ar: $('#mxA').value.trim() }, p = $('#mxP') && $('#mxP').value; delete r.yt; delete r.yl; delete r.sp; if (Y.yt) r.yt = Y.yt; if (Y.yl) r.yl = Y.yl; if (Z.sp) r.sp = Z.sp; if (p && p !== x.pl && get('health', p)) { r.pl = p; r.o = muTr(p).reduce((m, q) => Math.max(m, q.o || 0), 0) + 1; } put('health', r); closeSheet(); toast('保存しました'); render(); },
    muNewS: () => muShT('新しいリスト', `${muF('mlN', '名前', '', '例：作業用', 40)}<button class="btn pri" data-act="muNewOk">${IC.plus}作る</button>`),
    muNewOk: () => { const n = $('#mlN').value.trim(); if (!pass) return; if (!n) { toast('名前を入れてください'); return; } muNew(n); S.muT = 'pl'; closeSheet(); render(); },
    muPlS: a => { const r = get('health', a.dataset.id); if (r) muShT('リストの設定', `${muF('mlN', '名前', r.nm, '', 40)}<div class="row" style="gap:8px"><button class="btn pri" data-act="muPlOk" data-id="${esc(r.id)}">${IC.check}保存</button><button class="btn" data-act="muPlDel" data-id="${esc(r.id)}">${IC.trash}リストを消す</button></div>`); },
    muPlOk: a => { const r = get('health', a.dataset.id), n = $('#mlN').value.trim(); if (!r) return; if (!n) { toast('名前を入れてください'); return; } put('health', { ...r, nm: n.slice(0, 40) }); closeSheet(); render(); },
    muPlDel: a => { const r = get('health', a.dataset.id); if (!r) return; const xs = muTr(r.id); if (!confirm(`「${r.nm}」と、入っている${xs.length}曲を消しますか？`)) return; xs.forEach(x => del('health', x.id)); del('health', r.id); S.muPl = ''; S.muEd = 0; closeSheet(); render(); },
    srMus: a => { S.muT = 'pl'; S.muPl = a.dataset.id; go('music'); },
  });
  document.addEventListener('input', e => { if (e.target && e.target.id === 'muSk') { MU.sk = 1; MU.p = e.target.value / 1000; muPos(); } });
  document.addEventListener('change', e => { if (e.target && e.target.id === 'muSk') { MU.sk = 0; try { MU.P.seekTo(MU.p * MU.P.getDuration(), true); } catch (x) { } } });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && e.target && e.target.id === 'muIn') { e.preventDefault(); ACT.muAddU(); } });
  document.addEventListener('toggle', e => { if (e.target && e.target.classList && e.target.classList.contains('mude')) S.muHow = e.target.open; }, true);
}
