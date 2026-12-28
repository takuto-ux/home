/* ===== 地図（#navi）：行き先をさがす → 現在地と行き先を1つの地図に出す → 道・距離 → Googleマップのナビを始める =====
   app.js より先に読み、app.js の起動前に naviInit() で登録する。地図の部品（loadLeaflet）・場所さがし（nominatim）・旅行の場所は app.js のものを使う。
   使う外のサービス（どれも無料・登録や鍵なし。1秒に1回まで、本人が押したときだけ）
   - 地図の絵：OpenStreetMap（先読み・保存はしない）
   - 場所さがし：Nominatim（OpenStreetMap）。住所らしい言葉のときだけ国土地理院の住所検索も
   - 道の線と距離：FOSSGIS の OSRM（routing.openstreetmap.de）。出典と「地図の間違いを直す」を地図の右下に出す
   - 音声の案内・渋滞・電車の時刻は作らず、Googleマップ（公式の Maps URLs）か乗り換えアプリに渡す
   守ること
   - 現在地は、この画面で本人が押したときだけ取る。別の画面へ移ったら止める。保存も同期もしない（MP の中だけ）
   - さがした言葉・行き先の履歴も残さない。残るのは、本人が「旅行に保存」を押したときだけ
   - このファイルは公開されるので、本人の場所は書かない */
const MP = { q: '', tg: 'to', to: null, from: null, me: null, wid: null, ok: 0, geo: '', mode: 'car', rt: null, rs: '', res: null, rq: '', busy: 0, seq: 0, rn: 0, drv: 0, ps: 0, fast: 0, slow: 0, el: null, map: null, ly: null, fit: '', cache: new Map(), at: 0, tvq: '', zm: 0, pd: 0 };
const MP_M = {   // 車・徒歩・自転車・電車：Googleマップの travelmode、AppleのマップのMode、線を引くサーバーの種類、線を頼む長さの上限（直線km）
  car: { n: '車', g: 'driving', a: 'driving', o: 'routed-car/route/v1/driving', mx: 1500 },
  foot: { n: '徒歩', g: 'walking', a: 'walking', o: 'routed-foot/route/v1/foot', mx: 40 },
  bike: { n: '自転車', g: 'bicycling', a: 'cycling', o: 'routed-bike/route/v1/bike', mx: 120 },
  train: { n: '電車', g: 'transit', a: 'transit', o: '', mx: 0 },
};
const MP_FAST = 4.2, MP_SLOW = 1.4;   // 秒速。約15km/h以上が続いたら走行中、約5km/h未満が8秒続いたら止まっている
const mpKm = d => d < 0.995 ? `${Math.max(10, Math.round(d * 100) * 10)}m` : d < 9.95 ? `${d.toFixed(1)}km` : `${Math.round(d).toLocaleString()}km`;
const mpMin = s => { const m = Math.max(1, Math.round(s / 60)), h = Math.floor(m / 60); return h ? `${h}時間${m % 60 ? m % 60 + '分' : ''}` : `${m}分`; };
const mpLL = p => !!p && Number.isFinite(p.lat) && Number.isFinite(p.lng);
const mpO = () => MP.from || (MP.me ? { n: '現在地', lat: MP.me.lat, lng: MP.me.lng, me: 1 } : null);
/* 自分の居場所（現在地・自宅・学校）は、本人が「線を出す」を選んだときだけ、約100mに丸めて道のサービスへ送る。選んだことは端末の hm_navi_ln（1・0）にだけ残す */
const mpLn = () => { try { return localStorage.getItem('hm_navi_ln') || ''; } catch (e) { return ''; } };
const mpOwn = p => !!p && !!(p.me || p.key);
/* 更新の自動の入れ替えを待たせる（行き先を選んでいる途中で画面が読み直されないように） */
const mpKeep = () => route() === 'navi' && !!(MP.to || MP.wid != null);

/* ===== Googleマップ・Appleのマップへ渡すアドレス（どちらも公式の書き方） ===== */
const mpTx = p => p.tx || (mpLL(p) ? `${p.lat.toFixed(6)},${p.lng.toFixed(6)}` : p.n);
const mpGU = (p, m, nav) => 'https://www.google.com/maps/dir/?api=1' + (MP.from ? '&origin=' + encodeURIComponent(mpTx(MP.from)) : '') + '&destination=' + encodeURIComponent(mpTx(p)) + '&travelmode=' + MP_M[m].g + (nav && !MP.from && m !== 'train' ? '&dir_action=navigate' : '');
const mpGApp = (p, m) => 'comgooglemaps://?' + (MP.from ? 'saddr=' + encodeURIComponent(mpTx(MP.from)) + '&' : '') + 'daddr=' + encodeURIComponent(mpTx(p)) + '&directionsmode=' + MP_M[m].g;
const mpAU = (p, m) => 'https://maps.apple.com/directions?' + (MP.from ? 'source=' + encodeURIComponent(mpTx(MP.from)) + '&' : '') + 'destination=' + encodeURIComponent(mpTx(p)) + '&mode=' + MP_M[m].a;

/* ===== 旅行・いまどこ に登録した場所 ===== */
/* 位置が「住所のだいたいの場所」や未登録のとき（住所でさがした結果も）は、ナビには座標ではなく名前と住所を渡す（ちがう所へ案内しないため） */
const mpTv = r => { const t = [r.name, r.addr].filter(Boolean).join(' '), ll = r.lat != null && r.lng != null, rough = !ll || r.geoQ === 'addr';
  return { n: r.name, a: r.addr || '', lat: ll ? +r.lat : NaN, lng: ll ? +r.lng : NaN, tid: r.id, k: r.list === 'reg' ? '行きつけ' : '行きたい', ...(rough ? { tx: t, rough: 1 } : {}) }; };
const mpFav = () => { const xs = []; ['home', 'school'].forEach(k => { const p = geoPt(k); if (p) xs.push({ n: GEO_PL[k][0], a: '', lat: p[0], lng: p[1], ic: k === 'home' ? 'house' : 'pillar', key: k }); });
  recs('travel').filter(r => r.list === 'reg' && r.name).sort((a, b) => (b.u || 0) - (a.u || 0)).slice(0, 6).forEach(r => xs.push({ ...mpTv(r), ic: plabel(r).i })); return xs; };

/* ===== 場所をさがす（「さがす」を押したときだけ。入力のたびにはさがさない） ===== */
const MP_TY = { station: '駅', halt: '駅', bus_stop: 'バス停', aerodrome: '空港', restaurant: '飲食店', cafe: 'カフェ', fast_food: '飲食店', convenience: 'コンビニ', supermarket: 'スーパー', mall: '商業施設', hospital: '病院', clinic: '病院', pharmacy: '薬局', parking: '駐車場', fuel: 'ガソリンスタンド', university: '大学', school: '学校', library: '図書館', museum: '博物館', hotel: 'ホテル', park: '公園', attraction: '観光', viewpoint: '展望', place_of_worship: '寺社', townhall: '役所', post_office: '郵便局', bank: '銀行', theme_park: '遊園地', zoo: '動物園', stadium: 'スタジアム', administrative: '地域', services: 'サービスエリア', rest_area: 'パーキングエリア' };
const mpAddr = (dn, nm) => { const x = String(dn || '').split(/,\s*/).filter(s => s && s !== '日本' && s !== nm && !/^\d{3}-?\d{4}$/.test(s)).reverse(); if (x[0] === '東京') x[0] = '東京都'; return x.filter((s, i) => i < 6 && !x.slice(0, i).includes(s) && !(x[i + 1] && x[i + 1].startsWith(s))).slice(0, 5).join(''); };   // 「押上」「押上一丁目」のような重なりは1つに
const mpIsAd = q => /[都道府県市区町村郡]/.test(q) && (/\d|[０-９]|丁目|番地|[一二三四五六七八九十]丁/.test(q) || /[市区町村]./.test(q));
const mpDst = p => { const o = MP.me; return o && mpLL(p) ? km(o, p) : null; };
function mpLocal(q) {   // 端末の中だけで分かるもの：旅行に保存した場所・主な駅
  const k = norm(q); if (!k) return []; const st = k.replace(/駅$/, '');
  return [...recs('travel').filter(r => r.name && (norm(r.name).includes(k) || (k.length > 1 && norm(r.addr).includes(k)))).slice(0, 4).map(mpTv),
    ...Object.entries(STA).filter(([n]) => norm(n) === st).map(([n, [a, b]]) => ({ n: n + '駅', a: '', k: '駅', lat: a, lng: b }))];
}
async function mpFind(q) {
  q = String(q || '').replace(/[\s　]+/g, ' ').trim().slice(0, 100); MP.q = q; MP.rq = q; if (!q) { MP.res = null; mpPaint(); return; }
  const n = ++MP.seq, loc = mpLocal(q), b = MP.me && mpLn() === '1' ? [Math.round(MP.me.lat * 10) / 10, Math.round(MP.me.lng * 10) / 10] : null, key = 'q:' + q + (b || ''); let web = MP.cache.get(key), er = '';
  MP.res = loc; MP.busy = 1; mpPaint();
  if (!web) {
    web = []; let okN = 0; const sub = [];   // sub：出入口・階など細かいもの。ほかに候補があれば出さない
    if (navigator.onLine === false) er = 'インターネットにつながっていません';
    else {
      try { const vb = b ? `&viewbox=${(b[1] - .5).toFixed(1)},${(b[0] + .5).toFixed(1)},${(b[1] + .5).toFixed(1)},${(b[0] - .5).toFixed(1)}` : ''; (await nominatim(q, vb, 8)).forEach(x => { if (mpLL(x)) (/^(subway_entrance|entrance|elevator|steps|platform|information|vending_machine)$/.test(x.ty) || /[;；]/.test(x.nm) ? sub : web).push({ n: x.nm || String(x.dn).split(',')[0], a: mpAddr(x.dn, x.nm || String(x.dn).split(',')[0]), k: MP_TY[x.ty] || '', lat: x.lat, lng: x.lng }); }); okN++; } catch (e) { er = '場所さがしのサービスにつながりませんでした'; }
      if (n !== MP.seq) return;
      if (mpIsAd(q)) try { const r = await fetch('https://msearch.gsi.go.jp/address-search/AddressSearch?q=' + encodeURIComponent(q)); if (!r.ok) throw 0; (await r.json()).slice(0, 4).forEach(x => { const c = x && x.geometry && x.geometry.coordinates; const t = String(x && x.properties && x.properties.title || '').normalize('NFKC'); if (c && t) web.push({ n: t, a: '', k: '住所', lat: +c[1], lng: +c[0], tx: t, rough: 1 }); }); okN++; } catch (e) { }
      if (!web.length) web.push(...sub);
      if (okN && (web.length || !er)) { MP.cache.set(key, web); er = ''; }
    }
  }
  if (n !== MP.seq) return;
  const out = []; [...loc, ...web].forEach(p => { if (!out.some(o => norm(o.n) === norm(p.n) && (!mpLL(o) || !mpLL(p) || km(o, p) < .4))) out.push(p); });
  MP.res = out.slice(0, 10); MP.err = er; MP.busy = 0; mpPaint();
}

/* ===== 現在地（この画面で押したときだけ） ===== */
function mpGeoStart(yes) {
  if (!navigator.geolocation) { toast('この端末では位置情報が使えません'); return; }
  if (geoMode() !== 'on' && !MP.ok && !yes) {
    openSheet(`<h2>現在地を使いますか？<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p style="margin:0 0 14px;line-height:1.8">ホームの「いまどこ」では、この端末の位置を使わない設定です。地図では、いま開いている間だけ使えます。<br>位置は保存しません。「いまどこ」の設定も変わりません。</p><div class="row"><button class="btn pri" data-act="mpGeoOk">${IC.nav}この画面で使う</button><button class="btn" data-close>やめる</button></div>`); return; }
  MP.ok = 1; if (MP.wid != null) { if (MP.me) { MP.fit = ''; mpDraw(); } return; }
  MP.geo = 'wait'; mpPaint();
  MP.wid = navigator.geolocation.watchPosition(mpPos, e => {
    if (e && e.code === 1) { mpGeoStop(); MP.geo = 'deny'; } else if (!MP.me) MP.geo = 'fail'; mpPaint(); }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
}
function mpGeoStop() { if (MP.wid != null) { try { navigator.geolocation.clearWatch(MP.wid); } catch (e) { } } MP.wid = null; MP.geo = ''; MP.fast = MP.slow = 0; }
function mpPos(pos) {
  if (MP.wid == null) return; if (pubOn()) { mpGeoStop(); MP.me = null; mpDraw(); mpPaint(); return; }
  const c = pos.coords, t = pos.timestamp || Date.now(), p = { lat: c.latitude, lng: c.longitude, acc: c.accuracy || 0, at: t, got: Date.now() }, o = MP.me, first = !o;
  let v = c.speed != null && c.speed >= 0 ? c.speed : null; if (v == null && o && t - o.at >= 3000 && t - o.at < 60000 && p.acc < 50 && o.acc < 50) v = km(o, p) * 1e6 / (t - o.at);
  MP.me = p; MP.geo = 'on';
  if (v != null) { if (v >= MP_FAST) { MP.fast++; MP.slow = 0; } else { MP.fast = 0; if (v < MP_SLOW) { MP.slow = MP.slow || t; } else MP.slow = 0; } }
  const d = MP.drv; if (!d && MP.fast >= 2 && !MP.ps) MP.drv = 1; else if (d && MP.slow && t - MP.slow >= 8000) MP.drv = 0;
  if (first || d !== MP.drv) { if (route() === 'navi') { mpPaint(); if (first) { MP.fit = ''; mpRoute(); } } }
  mpDraw();
}

/* ===== 道の線と距離（行き先・行き方・出発地が決まったとき。歩いたり走ったりしても引き直さない） ===== */
async function mpRoute(force) {
  const o = mpO(), d = MP.to, M = MP_M[MP.mode], n = ++MP.rn; MP.rt = null; MP.rs = '';
  if (!d) { mpDraw(); return; }
  if (!mpLL(d)) MP.rs = 'nopos'; else if (!o) MP.rs = 'noorg'; else if (!mpLL(o)) MP.rs = 'nopos'; else if (!M.o) MP.rs = 'train'; else if (km(o, d) > M.mx) MP.rs = 'far'; else if (navigator.onLine === false) MP.rs = 'off'; else if ((mpOwn(o) || mpOwn(d)) && mpLn() !== '1') MP.rs = mpLn() ? 'nosend' : 'ask';
  if (MP.rs) { mpPaint(); mpDraw(); return; }
  const f = p => { const n = mpOwn(p) ? 3 : 5; return `${p.lng.toFixed(n)},${p.lat.toFixed(n)}`; }, u = `https://routing.openstreetmap.de/${M.o}/${f(o)};${f(d)}?overview=${km(o, d) > 60 ? 'simplified' : 'full'}&geometries=geojson`;
  let r = !force && MP.cache.get(u); MP.rs = 'wait'; mpPaint(); mpDraw();
  if (!r) {
    const w = 1100 - (Date.now() - MP.at); if (w > 0) { await wait(w); if (n !== MP.rn) return; } MP.at = Date.now();
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = ac && setTimeout(() => ac.abort(), 15000);
    try { const q = await fetch(u, ac ? { signal: ac.signal } : {}), j = await q.json(), x = j && j.code === 'Ok' && j.routes && j.routes[0]; r = x && x.geometry ? { km: x.distance / 1000, s: x.duration, ln: x.geometry.coordinates.map(c => [c[1], c[0]]) } : { no: 1 }; if (x || (j && /^No/.test(j.code))) MP.cache.set(u, r); else throw 0; } catch (e) { r = { er: 1 }; } finally { if (tm) clearTimeout(tm); }
  }
  if (n !== MP.rn) return;
  if (r.er) MP.rs = 'err'; else if (r.no) MP.rs = 'none'; else { MP.rt = r; MP.rs = 'ok'; }
  mpPaint(); mpDraw();
}

/* ===== 画面 ===== */
const mpA = (u, l, c, x = '') => `<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener" data-mpgo ${x}>${l}</a>`;
/* iPhone・iPad では、はじめからアプリ用のアドレスで開く（Webのアドレスだとブラウザで開いてしまうため）。同じ画面から開くので target は付けない。ほかの端末はWebのアドレス */
const mpIos = () => typeof reqIos === 'function' && reqIos();
const mpG = (p, m, nav, l, c, x = '') => mpIos() ? `<a class="${c}" href="${esc(mpGApp(p, m))}" data-mpapp ${x}>${l}</a>` : mpA(mpGU(p, m, nav), l, c, x);
/* アプリに移らなかったとき（3秒たっても画面が隠れない）だけ、ほかの開き方を出す。あとから移れたら閉じる */
function mpNoS(auto) {
  const t = MP.to, m = MP.mode; if (!t) return;
  openSheet(`<h2>Googleマップが開かないとき<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted" id="mpNoT" style="margin:0 0 12px;line-height:1.7">${auto ? '「開きますか？」と出ていたら「開く」を押してください。' : ''}Googleマップのアプリが入っていないときは、下から選べます。</p>
    <div class="mpno">${mpA(mpAU(t, m), `${IC.map}iPhoneのマップで開く`, 'btn pri')}${mpA(mpGU(t, m, 1), `${IC.ext}ブラウザで開く`, 'btn')}</div>`);
}
function mpAppChk(show = () => mpNoS(1)) {
  const r0 = route();
  let left = 0; const end = () => { document.removeEventListener('visibilitychange', h); window.removeEventListener('pagehide', h2); }, h2 = () => { left = 1; end(); }, h = () => { if (document.visibilityState !== 'hidden') return; if ($('#mpNoT')) closeSheet(); h2(); };
  document.addEventListener('visibilitychange', h); window.addEventListener('pagehide', h2); clearTimeout(MP.tm);
  MP.tm = setTimeout(() => { if (left || document.visibilityState === 'hidden' || route() !== r0 || !$('#sheet').classList.contains('hidden')) { end(); return; } show(); }, 3000);
}
/* 旅行などの「Googleマップで開く」。iPhone・iPad ではアプリで開く（使う所：app.js の gmLink）
   - 保存したリンクがないとき・Googleマップの「検索」のリンクのとき：アプリに同じ言葉を渡す
   - そのほかの google.com/maps のリンク：公式の決まりどおり、頭だけ comgooglemapsurl に替える（中身は変えない）
   - maps.app.goo.gl などの短い共有リンク：アプリ用の形が決まっていないので、ちがう場所を開かないよう、そのまま開く */
function gmApp(p) {
  const u = safeUrl(p.gmap); if (!u) { const q = p.name ? [p.name, p.addr].filter(Boolean).join(' ') : p.lat != null ? p.lat + ',' + p.lng : ''; return q && 'comgooglemaps://?q=' + encodeURIComponent(q); }
  try { const x = new URL(u), h = x.hostname, q = x.searchParams; if (x.username || x.port || !(/^maps\.google\.(com|co\.jp)$/.test(h) || /^(www\.)?google\.(com|co\.jp)$/.test(h) && x.pathname.startsWith('/maps'))) return '';
    if (/^\/maps\/search\/?$/.test(x.pathname) && q.get('api') === '1' && q.get('query') && !q.get('query_place_id')) return 'comgooglemaps://?q=' + encodeURIComponent(q.get('query'));
    return u.replace(/^https?:/i, 'comgooglemapsurl:'); } catch (e) { return ''; }
}
const gmLink = p => { const w = gmap(p), a = mpIos() ? gmApp(p) : ''; return a ? `href="${esc(a)}" data-gmapp="${esc(w)}"` : `href="${esc(w)}" target="_blank" rel="noopener"`; };
const gmNoS = w => openSheet(`<h2>Googleマップが開かないとき<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted" id="mpNoT" style="margin:0 0 12px;line-height:1.7">「開きますか？」と出ていたら「開く」を押してください。Googleマップのアプリが入っていないときは、ブラウザで開けます。</p><div class="mpno"><a class="btn pri" href="${esc(w)}" target="_blank" rel="noopener">${IC.ext}ブラウザで開く</a></div>`);
function mpIn() {
  const fr = MP.tg === 'from', none = !MP.to && !fr;
  return `<form class="mpf" id="mpForm" role="search"><label class="mpq">${IC.search}<input id="mpQ" type="search" value="${esc(MP.q)}" placeholder="${fr ? '出発地（駅・店・住所）' : '行き先（駅・店・住所）'}" aria-label="${fr ? '出発地をさがす' : '行き先をさがす'}" enterkeyhint="search" autocomplete="off" maxlength="100"></label><button class="btn pri" type="submit">さがす</button></form>
    <p class="mph">${none ? 'キーボードのマイクを押すと、声でも入れられます。' : `${fr ? '出発地' : '行き先'}を選びなおしています。<button class="lnk" data-act="mpBack">やめる</button>`}</p>${fr ? `<button class="btn mptv" data-act="mpHere">${IC.nav}現在地から出発する</button>` : ''}<div id="mpRes" aria-live="polite">${mpResH()}</div>`;
}
function mpResH() {
  const fr = MP.tg === 'from';
  if (MP.res) {
    const q = MP.rq, row = (p, i) => { const d = mpDst(p); return `<button class="mpr1" data-act="mpPick" data-i="${i}"><span class="mpic">${IC[p.tid ? 'star' : p.k === '駅' ? 'train' : 'pin']}</span><span class="mpt"><b>${esc(p.n)}</b><small>${esc([p.k, p.a].filter(Boolean).join(' · ')) || '&nbsp;'}</small></span>${d != null ? `<span class="dist">${mpKm(d)}</span>` : ''}</button>`; };
    return `<div class="mpls card">${MP.res.map(row).join('')}${MP.busy ? '<div class="mpw">さがしています…</div>' : MP.err ? `<div class="mpw">${esc(MP.err)}。</div>` : !MP.res.length ? `<div class="mpw">「${esc(q)}」は見つかりませんでした。</div>` : ''}
      ${MP.busy || fr ? '' : `<button class="mpr1 mpg" data-act="mpTxt"><span class="mpic">${IC.nav}</span><span class="mpt"><b>「${esc(q)}」のまま行き先にする</b><small>${MP.res.length ? 'この中にないときに。' : ''}場所はGoogleマップがさがします</small></span></button>`}</div>${MP.busy ? '' : `<p class="mpsrc">場所：<a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap</a>${mpIsAd(q) ? '・住所は<a href="https://maps.gsi.go.jp/" target="_blank" rel="noopener">国土地理院</a>も' : ''}<button class="lnk" data-act="mpClr">消す</button></p>`}`;
  }
  const F = mpFav(), tn = recs('travel').length; MP.fav = F;
  return `${F.length ? `<div class="mpfv" role="group" aria-label="よく行く場所">${F.map((p, i) => `<button class="mpb" data-act="mpFav" data-i="${i}">${IC[p.ic] || IC.pin}<b>${esc(p.n)}</b></button>`).join('')}</div>` : ''}
    <button class="btn mptv" data-act="mpTvS">${IC.star}旅行に保存した場所から選ぶ${tn ? `<small class="num">${tn}</small>` : ''}</button>${F.some(p => p.tid) ? '' : '<p class="mph">旅行に「行きつけ」で保存した場所は、ここに大きなボタンで出ます。</p>'}`;
}
const mpGeoTx = () => MP.geo === 'wait' ? '確かめています…' : MP.geo === 'deny' ? '使えません（iPhoneの設定で許可できます）' : MP.geo === 'fail' ? 'まだ分かりません（空が見える所で）' : '';
function mpPan() {
  const t = MP.to; if (!t) return ''; const M = MP_M[MP.mode], o = mpO(), R = MP.rt, S1 = MP.rs, sd = o && mpLL(o) && mpLL(t) ? km(o, t) : null;
  const sum = S1 === 'ok' ? `<b class="num">${mpMin(R.s)}</b><span class="num">${mpKm(R.km)}</span><small>${MP.mode === 'car' ? '目安です。信号や渋滞で、実際はもっとかかります' : '目安です'}</small>`
    : S1 === 'wait' ? '<span>道をさがしています…</span>'
    : `${sd != null ? `<span class="num">直線で${mpKm(sd)}</span>` : ''}<small>${{ nopos: '地図での位置が分からないので、線は出せません。下のボタンはそのまま使えます', noorg: '「現在地を使う」を押すと、いまの場所も地図に出ます', train: '電車の時刻と乗り換えは、下のボタンで見られます', far: `${M.n}には遠いので、線は出していません`, off: 'インターネットにつながっていないので、線は出せません', ask: '線と時間を出すには、あなたの位置（約100mに丸めたもの）と行き先を、ドイツの団体FOSSGISの道のサービスへ送ります。', nosend: '位置を外へ送らない設定なので、線は出していません', none: `${M.n}で行ける道が見つかりませんでした`, err: '道のサービスにつながりませんでした' }[S1] || ''}</small>${S1 === 'err' || S1 === 'off' ? '<button class="lnk" data-act="mpAgain">もう一度</button>' : S1 === 'ask' ? '<span class="mpak"><button class="btn sm pri" data-act="mpLnS" data-v="1">線を出す</button><button class="btn sm" data-act="mpLnS" data-v="0">送らない</button></span>' : S1 === 'nosend' ? '<button class="lnk" data-act="mpLnS" data-v="1">線を出す</button>' : ''}`;
  return `<div class="card mpc"><div class="mpod"><div class="mpo"><i class="mpdot a"></i><span class="mpt"><small>出発</small><b>${MP.from ? esc(MP.from.n) : '現在地'}</b>${!MP.from && !MP.me && mpGeoTx() ? `<small>${mpGeoTx()}</small>` : ''}</span>${!MP.from && !MP.me && MP.geo !== 'wait' ? `<button class="btn sm pri" data-act="mpGeo">${IC.nav}現在地を使う</button>` : ''}<button class="btn sm" data-act="mpTg" data-v="from" aria-label="出発地を変える">変える</button></div>
      <div class="mpo"><i class="mpdot b"></i><span class="mpt"><small>行き先</small><b>${esc(t.n)}</b>${t.a ? `<small class="mpad">${esc(t.a)}</small>` : ''}${t.rough && mpLL(t) ? '<small>地図の印は、住所のだいたいの位置です</small>' : ''}</span><button class="btn sm" data-act="mpTg" data-v="to" aria-label="行き先を変える">変える</button></div></div>
    <div class="seg mpm" role="group" aria-label="行き方">${Object.entries(MP_M).map(([k, m]) => `<button data-act="mpMode" data-v="${k}" class="${MP.mode === k ? 'on' : ''}" aria-pressed="${MP.mode === k}">${m.n}</button>`).join('')}</div>
    <div class="mps" role="status">${sum}</div>
    <div class="row mpx">${MP.mode === 'train' ? `<a class="btn sm" href="${NORIKAE_URL}" target="_blank" rel="noopener">${IC.train}乗り換え（小山〜御茶ノ水）</a>` : MP.from ? '' : mpG(t, MP.mode, 0, `${IC.map}Googleマップで経路を見る`, 'btn sm')}${t.tid ? `<span class="mpsv">${IC.check}旅行に保存ずみ</span>` : t.key ? '' : `<button class="btn sm" data-act="mpSave">${IC.star}旅行に保存</button>`}</div></div>`;
}
function mpBar() {
  const t = MP.to; if (!t || (!MP.drv && MP.tg)) return ''; const tr = MP.mode === 'train', nv = !MP.from && !tr;
  return `<div class="mpbi">${mpG(t, MP.mode, 1, `${IC[tr ? 'train' : 'nav']}<span><b>${tr ? '電車の行き方を見る' : nv ? 'ナビ開始' : 'Googleマップで開く'}</b><small>${esc(t.n)}${nv ? `・${MP_M[MP.mode].n}` : ''}</small></span>`, 'mpgo', 'id="mpGo"')}${mpIos() && !MP.drv ? `<button class="lnk" data-act="mpNo">開かないとき</button>` : ''}</div>`;
}
const mpDrvH = () => `<div class="mpdv"><b>停車してから操作してください</b><p>${MP.to ? `行き先は「${esc(MP.to.n)}」です。` : '動いている間は、行き先の入力を出しません。'}</p><button class="btn" data-act="mpPs">運転していません（同乗・電車）</button></div>`;
const naviView = () => {
  const m = /[?&]to=([^&]+)/.exec(location.hash); if (m) { const r = get('travel', decodeURIComponent(m[1])); if (r) { Object.assign(MP, { to: mpTv(r), tg: '', res: null, q: '', fit: '' }); setTimeout(mpRoute, 0); } history.replaceState(null, '', '#navi'); }
  if (MP.me && MP.wid == null && Date.now() - MP.me.got > 120e3) { MP.me = null; if (!MP.from) { MP.rt = null; MP.rs = MP.to ? 'noorg' : ''; } }
  after = mpMount;
  return hd('地図') + `<div class="page mpp${MP.drv ? ' drv' : ''}" id="naviPage"><div class="mppub card"><b>人前モード中です</b><p>場所の名前と地図、現在地を隠しています。</p><button class="btn pri" data-act="mpPub">人前モードを解除する</button></div>
    <div class="mpbody"><div class="mpl"><div id="mpDrv">${MP.drv ? mpDrvH() : ''}</div><div id="mpIn">${MP.tg ? mpIn() : ''}</div><div id="mpPan">${MP.tg ? '' : mpPan()}</div><div id="mpBar">${mpBar()}</div></div>
    <div class="mpr"><div class="mpmb"><div id="mpMap"><div class="empty">地図を読み込み中…</div></div><button class="mpme" data-act="mpGeo" aria-label="現在地を地図に出す">${IC.nav}<span>現在地</span></button></div>
    <div class="mpn"><p><b>運転するとき：</b>${mpIos() ? '出発する前に「ナビ開始」を押すと、Googleマップのアプリに経路が出ます。そこで「開始」を押すと、音声の案内が始まります。' : '出発する前に「ナビ開始」を1回押してください。音声の案内と渋滞は、Googleマップが出します。'}走行中は画面を触らないでください。</p>
      <p>地図を長押し（PCは右クリック）すると、そこを行き先にできます。</p>
      <details><summary>どこに何が送られるか</summary><ul><li>さがす言葉：OpenStreetMapの場所さがし（住所のときは国土地理院も）。「線を出す」を選んでいて現在地を使っているときは、近くを先に出すため、約10km単位のおよその位置も送ります。</li><li>道の線：出発地と行き先が、ドイツの団体FOSSGISの道のサービスに送られ、相手のサーバーに記録が残ります。現在地・自宅・学校は、「線を出す」を選んだときだけ、約100mに丸めて送ります。${mpLn() === '1' ? '<button class="lnk" data-act="mpLnS" data-v="0">今後は送らない</button>' : ''}</li><li>地図の絵：見ている範囲がOpenStreetMapに伝わります。</li><li>ナビや経路を開いたとき：行き先（出発地を選んだときは出発地も）がGoogleかAppleに伝わります。</li></ul><p>現在地は、押したときだけ取り、この画面を離れると止まります。現在地と、さがした言葉・行き先の履歴は、MY HOMEには残しません。</p></details></div></div></div></div>`;
};
/* 地図は作り直さず、欄だけ描き直す。書いている途中の文字は消さない */
function mpPaint() {
  const p = $('#naviPage'); if (!p) return; const i = $('#mpQ'), tg = MP.tg;
  p.classList.toggle('drv', !!MP.drv); $('#mpDrv').innerHTML = MP.drv ? mpDrvH() : '';
  const box = $('#mpIn'); if (!tg) box.innerHTML = ''; else if (i && box.dataset.tg === tg + !!MP.to) $('#mpRes').innerHTML = mpResH(); else box.innerHTML = mpIn(); box.dataset.tg = tg ? tg + !!MP.to : '';
  $('#mpPan').innerHTML = tg ? '' : mpPan(); $('#mpBar').innerHTML = mpBar(); const hb = p.classList.contains('hasbar'); p.classList.toggle('hasbar', !!$('#mpGo')); if (hb !== !!$('#mpGo') && MP.map) setTimeout(() => { if (MP.el.isConnected) { MP.map.invalidateSize(); MP.fit = ''; mpDraw(); } }, 0);   // 地図の高さが変わったとき
  const b = document.querySelector('.mpme'); if (b) { b.classList.toggle('on', !!MP.me && MP.wid != null); b.querySelector('span').textContent = MP.geo === 'wait' ? '確認中…' : '現在地'; }
}
async function mpMount() {
  $('#mpIn').dataset.tg = MP.tg ? MP.tg + !!MP.to : ''; mpPaint();
  try { await loadLeaflet(); } catch (e) { const m = $('#mpMap'); if (m) m.innerHTML = '<div class="empty">地図を読み込めませんでした。行き先を選んでGoogleマップを開くことはできます。</div>'; return; }
  const h = $('#mpMap'); if (!h) return; if (MP.el && h.contains(MP.el)) return;
  if (MP.map && MP.el.isConnected && !h.contains(MP.el)) MP.el.remove();
  if (!MP.map) {
    MP.el = document.createElement('div'); MP.el.className = 'mpel'; h.innerHTML = ''; h.appendChild(MP.el);
    MP.map = L.map(MP.el, { zoomControl: false }).setView([36.2, 138.2], 5); L.control.zoom({ position: 'bottomleft' }).addTo(MP.map);
    osmTiles().addTo(MP.map); MP.map.attributionControl.setPrefix(false); MP.map.attributionControl.addAttribution('経路 <a href="https://routing.openstreetmap.de/about.html" target="_blank" rel="noopener">OSRM/FOSSGIS</a> · <a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener">地図の間違いを直す</a>');
    MP.ly = L.layerGroup().addTo(MP.map);
    MP.map.on('zoomstart', () => { MP.zm = 1; }); MP.map.on('zoomend', () => { MP.zm = 0; if (MP.pd) { MP.pd = 0; mpDraw(); } });   // 拡大・縮小の動きの途中で描くと地図の部品が止まるので、終わってから描く
    MP.map.on('contextmenu', e => { if (MP.drv) return; const p = { n: '地図で選んだ場所', a: '', lat: e.latlng.lat, lng: e.latlng.lng }; if (MP.tg === 'from') MP.from = p; else MP.to = p; Object.assign(MP, { tg: MP.to ? '' : 'to', res: null, q: '', fit: '' }); toast(MP.to === p ? 'ここを行き先にしました' : 'ここを出発地にしました'); mpPaint(); mpRoute(); });
  } else { h.innerHTML = ''; h.appendChild(MP.el); }
  setTimeout(() => { if (MP.map) { MP.map.invalidateSize(); mpDraw(); } }, 0);
}
function mpDraw() {
  if (!MP.map || !MP.ly) return; if (MP.zm) { MP.pd = 1; return; } const g = MP.ly, o = MP.from, t = MP.to, me = MP.me, R = MP.rt; g.clearLayers();
  if (R && R.ln) { L.polyline(R.ln, { color: '#fff', weight: 9, opacity: .9, interactive: false }).addTo(g); L.polyline(R.ln, { color: '#1a73d9', weight: 5.5, opacity: 1, interactive: false }).addTo(g); }
  if (me) { if (me.acc > 15) L.circle([me.lat, me.lng], { radius: Math.min(me.acc, 3000), color: '#2b6cd4', weight: 1, opacity: .4, fillColor: '#2b6cd4', fillOpacity: .12, interactive: false }).addTo(g); L.circleMarker([me.lat, me.lng], { radius: 9, color: '#fff', weight: 3, fillColor: '#2b6cd4', fillOpacity: 1 }).addTo(g).bindTooltip('現在地'); }
  const pin = (p, c, l) => L.marker([p.lat, p.lng], { icon: L.divIcon({ className: 'wpinw', html: `<div class="wpin" style="--cc:${c}"><span>${l}</span></div>`, iconSize: [30, 38], iconAnchor: [15, 36] }), title: p.n, alt: p.n, zIndexOffset: 500 }).addTo(g).bindTooltip(esc(p.n), { offset: [0, -34], direction: 'top' });
  if (mpLL(o)) pin(o, '#0b7a52', '発'); if (mpLL(t)) pin(t, '#d63b3b', '着');
  // 動かして見ている途中で勝手に戻さない：行き先・出発地・道が変わったときだけ合わせる
  const O = mpO(), k = [t && t.n, mpLL(t) && t.lat, O && (O.me ? 'me' : O.lat), MP.rs === 'ok' && MP.mode].join('|'); if (MP.fit === k) return; MP.fit = k;
  const pts = [...(R && R.ln ? R.ln : []), ...[O, t].filter(mpLL).map(p => [p.lat, p.lng])]; if (!pts.length || !MP.el.isConnected) return;
  const an = { animate: false };
  if (pts.length > 1) MP.map.fitBounds(pts, { paddingTopLeft: [60, 72], paddingBottomRight: [30, 34], maxZoom: 16, ...an }); else MP.map.setView(pts[0], 15, an);
}
const mpSet = p => { const fr = MP.tg === 'from'; if (fr) MP.from = p; else MP.to = p; Object.assign(MP, { tg: MP.to ? '' : 'to', res: null, q: '', rq: '', err: '', busy: 0, fit: '' }); MP.seq++; closeSheet(); mpPaint(); mpRoute(); if (!fr && $('#naviPage')) window.scrollTo(0, 0); };
/* 旅行に保存した場所の一覧（端末の中だけでさがす） */
function mpTvL() { const k = norm(MP.tvq), xs = recs('travel').filter(r => r.name && (!k || norm([r.name, r.addr, (r.tags || []).join(' ')].join(' ')).includes(k))), d = r => { const v = mpDst(mpTv(r)); return v == null ? 1e9 : v; };
  xs.sort((a, b) => d(a) - d(b) || (b.u || 0) - (a.u || 0)); return xs.slice(0, 60).map(r => { const p = mpTv(r), v = mpDst(p); return `<button class="mpr1" data-act="mpTvP" data-id="${esc(r.id)}"><span class="mpic">${IC[plabel(r).i] || IC.pin}</span><span class="mpt"><b>${esc(r.name)}</b><small>${esc([p.k, r.addr].filter(Boolean).join(' · '))}</small></span>${v != null ? `<span class="dist">${mpKm(v)}</span>` : ''}</button>`; }).join('') || `<div class="mpw">${recs('travel').length ? 'ありません' : '旅行に保存した場所が、まだありません'}</div>`; }
function mpSaveS() {
  const t = MP.to; if (!t) return;
  openSheet(`<h2>旅行に保存<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><form id="mpSaveF"><label class="f"><span>名前</span><input name="name" required maxlength="80" value="${esc(t.n === '地図で選んだ場所' ? '' : t.n)}" placeholder="例：いつもの駐車場"></label>
    <div class="f2"><label class="f"><span>リスト</span><select name="list"><option value="want">行きたい</option><option value="reg">行きつけ</option></select></label><label class="f"><span>カテゴリ</span><select name="cat">${TCATS.map(c => `<option${c.k === '観光' ? ' selected' : ''}>${esc(c.k)}</option>`).join('')}</select></label></div>
    <p class="muted" style="margin:0 0 12px;line-height:1.7">「行きつけ」にすると、地図の最初の画面に大きなボタンで出ます。</p><div class="row"><button class="btn pri" type="submit">${IC.check}保存</button></div></form>`);
}
async function mpSaveDo(f) {
  const t = MP.to, nm = f.elements.name.value.trim(); if (!t || !nm) return toast('名前を入れてください');
  const ex = recs('travel').find(r => norm(r.name) === norm(nm) && (!mpLL(t) || r.lat == null || km(t, r) < 1)); if (ex) { MP.to = { ...t, tid: ex.id }; closeSheet(); mpPaint(); toast('同じ場所が、もう旅行にあります'); return; }
  const rec = { id: uid('p'), name: nm, list: f.elements.list.value, cat: f.elements.cat.value, genre: '', addr: t.a || (t.k === '住所' ? t.n : ''), ...(t.rough && mpLL(t) ? { geoQ: 'addr' } : {}), gmap: '', memo: '', url: '', tags: [], lat: mpLL(t) ? t.lat : null, lng: mpLL(t) ? t.lng : null, at: Date.now() };
  try { rec.pref = await prefOf(rec.lat, rec.lng, rec.addr) || 0; } catch (e) { rec.pref = 0; }
  put('travel', rec); if (MP.to === t) MP.to = { ...t, n: nm, tid: rec.id }; closeSheet(); mpPaint(); toast(`旅行の「${rec.list === 'reg' ? '行きつけ' : '行きたい'}」に保存しました`);
}
const naviTile = () => tile({ r: 'navi', i: IC.navi, e: 'MAP', n: '地図', b: '行き先をさがして、現在地からの道とナビ', f: '車・徒歩・自転車・電車', tc: 'rgba(229,83,61,.22)' });

/* app.js の起動の直前に1回だけ呼ぶ */
function naviInit() {
  IC.navi = P('<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>');
  VIEWS.navi = naviView;
  Object.assign(ACT, {
    mpGeo: () => { if (MP.wid != null && MP.me) { const t = MP.from || MP.to; if (MP.map) MP.map.setView([MP.me.lat, MP.me.lng], Math.max(15, MP.map.getZoom()), { animate: false }); if (!t) mpPaint(); return; } mpGeoStart(); }, mpGeoOk: () => { closeSheet(); mpGeoStart(1); },
    mpFav: a => { const p = (MP.fav || [])[+a.dataset.i]; if (p) mpSet(p); }, mpPick: a => { const p = (MP.res || [])[+a.dataset.i]; if (p) mpSet(p); },
    mpTxt: () => { if (MP.rq) mpSet({ n: MP.rq, a: '', tx: MP.rq, lat: NaN, lng: NaN, txt: 1 }); },
    mpTvS: () => { MP.tvq = ''; openSheet(`<h2>旅行に保存した場所<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><div class="search" style="margin:0 0 10px">${IC.search}<input id="mpTvQ" type="search" placeholder="名前・地名でしぼる" aria-label="旅行の場所をしぼる" autocomplete="off"></div><div class="mpls" id="mpTvL">${mpTvL()}</div>`); },
    mpTvP: a => { const r = get('travel', a.dataset.id); if (r) mpSet(mpTv(r)); },
    mpTg: a => { MP.tg = a.dataset.v; MP.q = MP.rq = ''; MP.res = null; MP.err = ''; mpPaint(); window.scrollTo(0, 0); const i = $('#mpQ'); if (i) i.focus(); }, mpHere: () => { MP.from = null; Object.assign(MP, { tg: MP.to ? '' : 'to', q: '', rq: '', res: null, err: '', fit: '' }); mpPaint(); mpRoute(); if (!MP.me) mpGeoStart(); },
    mpBack: () => { Object.assign(MP, { tg: '', q: '', res: null, err: '', busy: 0 }); MP.seq++; mpPaint(); }, mpClr: () => { Object.assign(MP, { q: '', rq: '', res: null, err: '', busy: 0 }); MP.seq++; const i = $('#mpQ'); if (i) { i.value = ''; i.focus(); } mpPaint(); },
    mpMode: a => { if (!MP_M[a.dataset.v]) return; MP.mode = a.dataset.v; mpRoute(); }, mpAgain: () => mpRoute(1), mpLnS: a => { const v = a.dataset.v === '1' ? '1' : '0'; try { localStorage.setItem('hm_navi_ln', v); } catch (e) { } if (v === '0') toast('あなたの位置を、道のサービスへ送らない設定にしました'); MP.fit = ''; const det = document.querySelector('.mpn details'), op = det && det.open; render(); if (op) { const d2 = document.querySelector('.mpn details'); if (d2) d2.open = true; } mpRoute(); }, mpSave: mpSaveS,
    mpPs: () => { MP.ps = 1; MP.drv = 0; mpPaint(); if (MP.map) setTimeout(() => MP.map.invalidateSize(), 0); }, mpPub: () => { ACT.pubTog(); if (MP.map) setTimeout(() => MP.map.invalidateSize(), 0); },
    mpNo: () => mpNoS(0),
  });
  document.addEventListener('submit', e => { const f = e.target; if (f.id === 'mpForm') { e.preventDefault(); const i = $('#mpQ'); if (i) { MP.q = i.value; i.blur(); } mpFind(MP.q); } else if (f.id === 'mpSaveF') { e.preventDefault(); mpSaveDo(f); } });
  document.addEventListener('input', e => { if (e.target.id === 'mpQ') MP.q = e.target.value; else if (e.target.id === 'mpTvQ') { MP.tvq = e.target.value; const l = $('#mpTvL'); if (l) l.innerHTML = mpTvL(); } });
  document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('[data-mpgo],[data-mpapp]'); if (a && a.hasAttribute('data-mpapp')) { mpAppChk(); return; } if (a && navigator.onLine === false) { e.preventDefault(); toast('インターネットにつながっていません'); } });
  document.addEventListener('click', e => { const a = e.target && e.target.closest && e.target.closest('[data-gmapp]'); if (a) mpAppChk(() => gmNoS(a.dataset.gmapp)); }, true);   // 地図の吹き出しの中のボタンは、ふつうの受け方では届かないので先に受ける
  // 画面を離れたら位置を止める。別のアプリから戻ったときは、使っていたときだけ続ける
  const off = () => { if (route() !== 'navi' && MP.wid != null) { mpGeoStop(); MP.drv = 0; MP.ps = 0; } }; window.addEventListener('hashchange', off);
  let was = 0; document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { was = MP.wid != null ? 1 : 0; if (was) mpGeoStop(); } else if (was && route() === 'navi' && !pubOn()) { was = 0; mpGeoStart(1); } });
}
