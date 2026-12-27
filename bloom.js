/* ===== 光の花のホーム（見た目「光の花」）と、動くロック画面 =====
   絵はあらかじめ3Dで描いておいた1枚（緑のガラス質の羽が、うずを巻いて重なる花）。光だけを組ごとに分けてあり、
   強さをその場で変えて足すので、光が中心から外へ走ると、羽の照り返しも一緒に動く。
   描けない端末・「動きを減らす」設定では、止まった1枚を出す。設定で前の「時計のカード」にいつでも戻せる。 */
const lookOn = () => { try { return localStorage.getItem('hm_look') !== 'card'; } catch (e) { return true; } };
const BLM_BASE = 'img/bloom/';
const BLM_C = { b: [.86, 1, .30], t: [.30, 1, .72], hot: [1, 1, .86] };   // 下を横切る流れ・奥の流れ・光の芯
// 羽のすきまの光は、時刻で少しだけ色が変わる：明け方は淡い金、昼は若い緑、夕方は金、夜は青緑
const BLM_TOD = [[0, [.40, .95, .66], .82], [5, [.80, .92, .52], .9], [7, [1, .90, .50], 1], [10, [.72, 1, .42], 1.05], [15, [.80, 1, .40], 1.05], [17, [1, .80, .34], 1.02], [20, [.55, .98, .55], .92], [24, [.40, .95, .66], .82]];
function blmTod(h) { let i = 0; while (i < BLM_TOD.length - 2 && BLM_TOD[i + 1][0] <= h) i++; const p = BLM_TOD[i], q = BLM_TOD[i + 1], t = (h - p[0]) / (q[0] - p[0]), m = (a, b) => a + (b - a) * t; return { a: p[1].map((v, k) => m(v, q[1][k])), all: m(p[2], q[2]) }; }

const BLM = { cv: null, gl: null, ok: null, sets: {}, fr: [], raf: 0, last: 0, t0: 0, p: 1, to: 1, v: 0, drag: null, locked: false, seen: true, io: null, lost: 0, touch: 0, hour: null, tap: -99, T: 3 };
const blmMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, blmStill = () => !!(blmMQ && blmMQ.matches);
const blmWide = () => window.innerWidth >= 600;
const blmTap = () => { BLM.tap = BLM.T; blmKick(); };   // 中心から光の輪が1つ広がる
const blmHour = () => { if (BLM.hour != null) return BLM.hour; const n = new Date(); return n.getHours() + n.getMinutes() / 60 + n.getSeconds() / 3600; };

const BLM_VS = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const BLM_FS = `precision highp float;varying vec2 v;
uniform sampler2D kx,tx,p0,p1,p2,p3,p4,ma,mb,gx,f0,f1;
uniform vec3 w0,w1,w2,w3,w4,ca,cb,ct,ch,bg;uniform float t,live,fm,all,tp;uniform vec4 fd,sh;
float flow(float u,float k){return .12+.22*(.5+.5*sin(u*12.6-t+k))+1.15*pow(max(0.,.5+.5*sin(u*6.283-t*.7+k)),14.);}
float fa(float u){float q=(u-tp)*13.;return .10+.95*pow(max(0.,.5+.5*sin(u*15.-t*1.3)),6.)*exp(-u*1.2)+.35*exp(-u*7.)+1.5*exp(-q*q)*(1.-smoothstep(.75,1.1,tp));}
vec3 g(sampler2D s,vec2 q){return pow(texture2D(s,q).rgb,vec3(2.2));}
vec3 tone(vec3 x){x*=.9;float m=max(x.r,max(x.g,x.b));vec3 y=1.-exp(-x);float w=clamp((m-1.2)/6.,0.,1.)*.7;y=y*(1.-w)+(1.-exp(-m))*w;return pow(clamp(y,0.,1.),vec3(1./2.2));}
void main(){vec3 o=vec3(0.);
 if(live>0.){
  vec3 A=g(p0,v),B=g(p1,v),C=g(p2,v),D=g(p3,v),E=g(p4,v);
  float sa=dot(A,w0)+dot(B,w1)+dot(C.xy,w2.xy),sb=C.z*w2.z+dot(D,w3)+E.x*w4.x,st=dot(E.yz,w4.yz);
  vec3 x=g(kx,v)*.6+texture2D(tx,v).rgb*2.6*(sa*ca+sb*cb+st*ct)*all;
  vec3 m=texture2D(ma,v).rgb,n=texture2D(mb,v).rgb,h=texture2D(gx,v).rgb;h=h*h*1.6;
  float ia=fa(m.r),ib=flow(n.r,0.),it=flow(m.g,2.);m.b=max(0.,m.b-.025);n.gb=max(vec2(0.),n.gb-.025);h=max(vec3(0.),h-.0012);
  x+=(m.b*ia*(ca*.72+ch*.28)+n.g*ib*(cb*.72+ch*.28)+n.b*it*.8*(ct*.72+ch*.28))*2.*all+(h.r*ia*ca+h.g*ib*cb+h.b*it*.8*ct)*all;
  o=tone(x);}
 if(live<1.){vec3 f=mix(texture2D(f0,v).rgb,texture2D(f1,v).rgb,fm);o=mix(f,o,live);}
 float k=smoothstep(fd.x,fd.y,v.y)*fd.z;k=max(k,(1.-smoothstep(0.,.17,v.y))*fd.w);
 vec2 z=(v-sh.xy)*vec2(1.35,3.);o*=1.-sh.z*exp(-dot(z,z)*sh.w);
 float r=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
 gl_FragColor=vec4(mix(o,bg,k)+(r-.5)/255.,1.);}`;
const BLM_TX = ['key', 'tint', 'p0', 'p1', 'p2', 'p3', 'p4', 'mA', 'mB', 'gl'], BLM_UN = ['kx', 'tx', 'p0', 'p1', 'p2', 'p3', 'p4', 'ma', 'mb', 'gx', 'f0', 'f1'];
const BLM_M = window.BLM_META || {};   // 絵ごとの明るさの上限（bloom-meta.js）

function blmGL() {
  if (typeof WebGLRenderingContext === 'undefined') return null;
  const cv = document.createElement('canvas'); cv.className = 'blm-cv'; cv.setAttribute('aria-hidden', 'true');
  let gl = null; try { gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); } catch (e) { }
  if (!gl) return null;
  const P = gl.createProgram();
  for (const [y, s] of [[gl.VERTEX_SHADER, BLM_VS], [gl.FRAGMENT_SHADER, BLM_FS]]) { const h = gl.createShader(y); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) { console.warn('blm', gl.getShaderInfoLog(h)); return null; } gl.attachShader(P, h); }
  gl.linkProgram(P); if (!gl.getProgramParameter(P, gl.LINK_STATUS)) return null;
  gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const A = gl.getAttribLocation(P, 'a'); gl.enableVertexAttribArray(A); gl.vertexAttribPointer(A, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['w0', 'w1', 'w2', 'w3', 'w4', 'ca', 'cb', 'ct', 'ch', 'bg', 't', 'live', 'fm', 'all', 'tp', 'fd', 'sh', ...BLM_UN].forEach(n => { U[n] = gl.getUniformLocation(P, n); });
  BLM_UN.forEach((n, i) => gl.uniform1i(U[n], i));
  cv.addEventListener('webglcontextlost', () => { cancelAnimationFrame(BLM.raf); BLM.raf = 0; cv.remove(); BLM.cv = BLM.gl = null; BLM.sets = {}; BLM.fr = []; BLM.ok = ++BLM.lost > 4 ? false : null; setTimeout(blmMount, 700); });   // しばらく裏にいて取り上げられたら作り直す
  BLM.cv = cv; BLM.gl = gl; BLM.U = U; return gl;
}
function blmTex(img) { const gl = BLM.gl, x = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, x); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); return x; }
const blmImg = u => new Promise((ok, ng) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => { }) : Promise.resolve()).then(() => ok(i)); i.onerror = () => ng(new Error(u)); i.src = u; });
// 絵が読めなかったら、2・5・15・30秒…と間をあけて自分で読み直す。描けないあいだは、下に敷いた絵（bloom.css）が見える 20261227h
let blmRt = 0;
function blmRetry() { if (blmRt) return; const s = [2, 5, 15, 30][Math.min(3, BLM.ng = BLM.ng || 0)]; BLM.ng++; blmRt = setTimeout(() => { blmRt = 0; if (!document.hidden && blmOnHome() && lookOn()) blmMount(); }, s * 1000); }
// 動く絵が使えない端末用：止まった1枚（CSSの背景）は自動では読み直されないので、読めなかったときだけ取り直してはめる
async function blmPic(o) { const n = blmWide() ? 'wide' : BLM.locked ? 'lock' : 'home', u = `${BLM_BASE}${n}.jpg`; if (o.blmP === n) return; o.style.backgroundImage = '';
  try { await blmImg(BLM.ng ? u + '?r=' + BLM.ng : u); o.blmP = n; if (BLM.ng) o.style.backgroundImage = `url(${u}?r=${BLM.ng})`; BLM.ng = 0; } catch (e) { blmRetry(); } }
async function blmLoad(n) {   // 1組（10枚）を読む。GLへ渡すのは1コマに1枚ずつ（引っかからないように）
  if (BLM.sets[n]) return BLM.sets[n].pr; const o = BLM.sets[n] = { x: null };
  o.pr = (async () => { const gl = BLM.gl, xs = []; try { const im = await Promise.all(BLM_TX.map(f => blmImg(`${BLM_BASE}${n}/${f}.jpg`))); for (const i of im) { if (BLM.gl !== gl) return; gl.activeTexture(gl.TEXTURE0); xs.push(blmTex(i)); await new Promise(r => setTimeout(r, 0)); } o.x = xs; BLM.ng = 0; } catch (e) { if (BLM.gl === gl) { xs.forEach(x => gl.deleteTexture(x)); delete BLM.sets[n]; blmRetry(); } } })();
  return o.pr;
}
const blmDrop = n => { const s = BLM.sets[n]; if (s && s.x && BLM.gl) { s.x.forEach(x => BLM.gl.deleteTexture(x)); delete BLM.sets[n]; } };
async function blmFrames() {
  if (BLM.fr.length || blmWide() || blmStill()) return; const gl = BLM.gl, N = BLM_M.frames || 0, xs = []; if (!N) return;
  try { for (let i = 0; i < N; i++) { const im = await blmImg(`${BLM_BASE}fr/${i}.jpg`); if (BLM.gl !== gl) return; gl.activeTexture(gl.TEXTURE0); xs.push(blmTex(im)); } BLM.fr = xs; } catch (e) { }
}
/* 1コマ描く。p：0=ロック画面、1=ホーム */
const blmSm = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
function blmDraw(ms) {
  const gl = BLM.gl, U = BLM.U, cv = BLM.cv, wide = blmWide(), p = Math.max(0, Math.min(1, BLM.p)), home = wide ? 'wide' : 'home';
  const useFr = !wide && BLM.fr.length > 1 && !blmStill(); let n = wide ? 'wide' : useFr ? (p < .5 ? 'lock' : home) : (p < .5 ? 'lock' : home), live = 1;
  if (useFr) live = p < .5 ? 1 - blmSm(.0, .14, p) : blmSm(.84, 1, p);
  let S = BLM.sets[n]; if (!S || !S.x) { if (useFr && live < 1 && p > 0) live = 0; else { S = BLM.sets[n = n === 'lock' ? home : 'lock']; if (!S || !S.x) return false; } }
  if (live > 0) { S.x.forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x); }); }
  if (live < 1) { const q = Math.max(0, Math.min(1, (p - .02) / .96)) * (BLM.fr.length - 1), i = Math.min(BLM.fr.length - 2, Math.floor(q)); gl.activeTexture(gl.TEXTURE10); gl.bindTexture(gl.TEXTURE_2D, BLM.fr[i]); gl.activeTexture(gl.TEXTURE11); gl.bindTexture(gl.TEXTURE_2D, BLM.fr[i + 1]); gl.uniform1f(U.fm, q - i); }
  const T = BLM.T = blmStill() ? 2.4 : 2.4 + ms / 1000 * .8, td = blmTod(blmHour()), mx = (BLM_M[n] || {}).mx || Array(15).fill(1), tp = blmStill() ? 9 : (T - BLM.tap) * .5;
  const fa = u => { const q = (u - tp) * 13; return .10 + .95 * Math.pow(Math.max(0, .5 + .5 * Math.sin(u * 15 - T * 1.3)), 6) * Math.exp(-u * 1.2) + .35 * Math.exp(-u * 7) + 1.5 * Math.exp(-q * q) * (1 - blmSm(.75, 1.1, tp)); }, fl = (u, k) => .12 + .22 * (.5 + .5 * Math.sin(u * 12.6 - T + k)) + 1.15 * Math.pow(Math.max(0, .5 + .5 * Math.sin(u * 6.283 - T * .7 + k)), 14);
  const w = []; for (let i = 0; i < 8; i++) w.push(fa((i + .5) / 8) * mx[i]); for (let i = 0; i < 5; i++) w.push(fl((i + .5) / 5, 0) * .8 * mx[8 + i]); for (let i = 0; i < 2; i++) w.push(fl((i + .5) / 2, 2) * .8 * mx[13 + i]);
  for (let i = 0; i < 5; i++) gl.uniform3f(U['w' + i], w[i * 3], w[i * 3 + 1], w[i * 3 + 2]);
  gl.uniform3fv(U.ca, td.a); gl.uniform3fv(U.cb, BLM_C.b); gl.uniform3fv(U.ct, BLM_C.t); gl.uniform3fv(U.ch, BLM_C.hot); gl.uniform3f(U.bg, .024, .051, .039);
  gl.uniform1f(U.t, T % 6283.1853); gl.uniform1f(U.tp, tp); gl.uniform1f(U.all, td.all * 1.3); gl.uniform1f(U.live, live);
  const L = 1 - p;   // 下は地の色へ、文字の後ろは少し暗く
  if (wide) { gl.uniform4f(U.fd, .46, .66, 1, .45); gl.uniform4f(U.sh, .22, .30, .62 * p, 7); } else { gl.uniform4f(U.fd, .48 + .28 * L, .66 + .40 * L, 1 - .12 * L, .55 * p); gl.uniform4f(U.sh, .20, .225, .74 * p, 4.2); }
  gl.viewport(0, 0, cv.width, cv.height); gl.drawArrays(gl.TRIANGLES, 0, 3); return true;
}
function blmFrame(x) {
  BLM.raf = 0; const o = BLM.cv && BLM.cv.parentNode;
  if (!o || !o.isConnected || document.hidden || !blmOnHome()) return;
  if (!BLM.seen && !BLM.locked && BLM.p === BLM.to) return;
  const moving = BLM.drag || BLM.p !== BLM.to; let dt = Math.min(.04, BLM.t0 ? (x - BLM.t0) / 1000 : .016); BLM.t0 = x;
  if (!BLM.drag && BLM.p !== BLM.to) {
    if (blmStill()) BLM.p = BLM.to; else { BLM.v += (95 * (BLM.to - BLM.p) - 19 * BLM.v) * dt; BLM.p += BLM.v * dt; if (Math.abs(BLM.to - BLM.p) < .002 && Math.abs(BLM.v) < .02) { BLM.p = BLM.to; BLM.v = 0; } }
    blmPlace(); if (BLM.p === BLM.to) blmSettle();
  }
  // ふだんは1秒に約30コマ。1分さわらなければ約12コマに落とす（電池のため）
  if (moving || x - BLM.last > (Date.now() - BLM.touch > 60e3 ? 80 : 30)) { BLM.last = x; try { BLM.cv.classList.toggle('on', blmDraw(x)); } catch (e) { BLM.cv.classList.remove('on'); } }
  if (!blmStill() || moving) BLM.raf = requestAnimationFrame(blmFrame);
}
const blmOnHome = () => (location.hash.slice(1).split('?')[0] || 'home') === 'home';
const blmKick = () => { if (!BLM.raf && BLM.cv) { BLM.t0 = 0; BLM.last = -99; BLM.raf = requestAnimationFrame(blmFrame); } };
/* ホームを描き直すたびに呼ぶ。キャンバスは1つだけ作って使い回す */
function blmMount() {
  const o = document.querySelector('#home .blm-stage'); if (!o) return;
  if (BLM.ok === null) { try { BLM.ok = !!blmGL(); } catch (e) { BLM.ok = false; } }
  o.classList.toggle('nogl', !BLM.ok); if (!BLM.ok) { blmPic(o); return; }
  if (BLM.cv.parentNode !== o) {
    o.append(BLM.cv); BLM.seen = true;
    if (typeof IntersectionObserver !== 'undefined') { if (BLM.io) BLM.io.disconnect(); BLM.io = new IntersectionObserver(es => { BLM.seen = es[es.length - 1].isIntersecting; if (BLM.seen) blmKick(); }); BLM.io.observe(o); }   // 画面の外へ流れたら描かない
  }
  const w = o.clientWidth, h = o.clientHeight; if (!w) return;
  const k = Math.min(2, Math.max(1, window.devicePixelRatio || 1)) * (blmWide() ? .8 : 1), W = Math.round(w * k), H = Math.round(h * k); if (BLM.cv.width !== W || BLM.cv.height !== H) { BLM.cv.width = W; BLM.cv.height = H; }
  const wide = blmWide(), first = wide ? 'wide' : BLM.locked ? 'lock' : 'home';
  blmLoad(first).then(() => { blmKick(); if (!wide && BLM.locked) return blmLoad('home').then(blmFrames); });
  blmKick();
}
/* ----- ロック画面 ----- */
/* 時刻の下の細い線：左が0時・右が24時。日の出〜日の入りが明るく、いまが点 */
function blmDay() { const e = document.querySelector('#blmDay'); if (!e || typeof sunT !== 'function') return; const [r, s] = sunT(), h = blmHour(), hm = x => `${Math.floor(x)}:${String(Math.round(x % 1 * 60) % 60).padStart(2, '0')}`; e.style.setProperty('--r', (r / 24 * 100).toFixed(2) + '%'); e.style.setProperty('--s', (s / 24 * 100).toFixed(2) + '%'); e.style.setProperty('--n', (h / 24 * 100).toFixed(2) + '%'); const t = e.querySelectorAll('small'); t[0].textContent = '日の出 ' + hm(r); t[1].textContent = '日の入り ' + hm(s); e.setAttribute('aria-label', `日の出 ${hm(r)}、日の入り ${hm(s)}`); }
function blmPlace() { const p = Math.max(0, Math.min(1.05, BLM.p)), s = document.documentElement.style; s.setProperty('--bmp', p.toFixed(3)); s.setProperty('--bml', Math.max(0, 1 - p * 2.6).toFixed(3)); s.setProperty('--bmu', (-p * 150).toFixed(1) + 'px'); s.setProperty('--bmh', Math.max(0, p * 2.2 - 1.2).toFixed(3)); s.setProperty('--bmd', ((1 - Math.min(1, p)) * 70).toFixed(1) + 'px'); }
function blmSettle() {
  const l = document.querySelector('#blm-lock');
  if (BLM.to === 1) { BLM.locked = false; try { sessionStorage.setItem('blm_open', Date.now()); } catch (e) { } document.documentElement.classList.remove('blm-lk'); if (l) l.hidden = true; const a = document.querySelector('#app'); if (a) a.inert = false; ['--bmp', '--bml', '--bmu', '--bmh', '--bmd'].forEach(k => document.documentElement.style.removeProperty(k)); setTimeout(() => { if (!BLM.locked) { blmDrop('lock'); if (BLM.gl) BLM.fr.forEach(x => BLM.gl.deleteTexture(x)); BLM.fr = []; } }, 400); }
}
const blmGo = to => { BLM.to = to; if (blmStill()) { BLM.p = to; blmPlace(); if (to === 1) blmSettle(); } BLM.touch = Date.now(); if (!BLM.ok) { BLM.p = to; blmPlace(); blmSettle(); } blmKick(); };
function blmLockTx() {
  const n = new Date(), l = document.querySelector('#blm-lock'); if (!l) return; const nx = typeof blmNext === 'function' ? blmNext() : null, set = (q, t) => { const e = l.querySelector(q); if (e && e.textContent !== t) e.textContent = t; };
  set('.blm-lt', `${n.getHours()}:${String(n.getMinutes()).padStart(2, '0')}`); set('.blm-ld', `${n.getMonth() + 1}月${n.getDate()}日 ${'日月火水木金土'[n.getDay()]}曜日`); set('.blm-ln b', nx ? nx[0] : ''); set('.blm-ln span', nx ? nx[1] : '');
}
function blmLock() {
  if (!blmOnHome() || !document.querySelector('#home .blm-stage')) return; let l = document.querySelector('#blm-lock');
  if (!l) {
    l = document.createElement('div'); l.id = 'blm-lock'; l.setAttribute('role', 'dialog'); l.setAttribute('aria-label', 'ロック画面'); l.tabIndex = -1;
    l.innerHTML = '<div class="blm-ltop"><div class="blm-ld"></div><div class="blm-lt num"></div></div><div class="blm-lbot"><div class="blm-ln"><b></b><span></span></div><button class="blm-lo"><svg viewBox="0 0 26 16" aria-hidden="true"><path d="M4 12l9-8 9 8"/></svg><span>上にスワイプ、またはタップで開く</span></button></div>';
    document.body.append(l);
    let mv = false; const H = () => Math.max(320, window.innerHeight * .55);
    l.addEventListener('pointerdown', e => { if (BLM.to === 1 && BLM.p > .6) return; mv = false; BLM.drag = { y: e.clientY, p: BLM.p, ly: e.clientY, lt: e.timeStamp, v: 0 }; });
    l.addEventListener('pointermove', e => { const g = BLM.drag; if (!g) return; const d = g.y - e.clientY; if (!mv && Math.abs(d) > 6) { mv = true; try { l.setPointerCapture(e.pointerId); } catch (x) { } } if (!mv) return; g.v = .6 * g.v + .4 * ((g.ly - e.clientY) / H()) / Math.max(.004, (e.timeStamp - g.lt) / 1000); g.ly = e.clientY; g.lt = e.timeStamp; const p = g.p + d / H(); BLM.p = Math.max(-.02, Math.min(1, p < 0 ? p * .2 : p)); blmPlace(); blmKick(); });
    const up = () => { const g = BLM.drag; if (!g) return; BLM.drag = null; if (mv) { BLM.v = Math.max(-3, Math.min(5, g.v)); blmGo(BLM.p + g.v * .2 > .3 ? 1 : 0); } }; l.addEventListener('pointerup', up); l.addEventListener('pointercancel', up);
    l.addEventListener('click', () => { if (!mv) blmGo(1); });
    l.addEventListener('keydown', e => { if (e.target === l && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); blmGo(1); } });
  }
  l.hidden = false; BLM.locked = true; BLM.p = BLM.to = 0; BLM.v = 0; document.documentElement.classList.add('blm-lk'); window.scrollTo(0, 0); const a = document.querySelector('#app'); if (a) a.inert = true;
  blmLockTx(); blmPlace(); blmMount(); try { l.focus({ preventScroll: true }); } catch (e) { }   // ボタンではなく画面そのものへ（開いただけでは青い枠を出さない。Tabでボタンへ移ると枠が出る）
}
/* ロック画面を出すのは、開いたとき（既定）・朝の最初だけ・出さない から選べる */
const mlMode = () => { try { return localStorage.getItem('hm_lock') || 'open'; } catch (e) { return 'open'; } };
function blmStart() {
  try { if (Date.now() - (+sessionStorage.getItem('blm_open') || 0) < 10 * 60e3) return; } catch (e) { }   // 新しい版の自動の読み直しでは、もう一度ロックしない
  const m = mlMode(); let day = ''; try { day = localStorage.getItem('hm_lockday') || ''; } catch (e) { }
  const n = new Date(), t = `${n.getFullYear()}-${n.getMonth() + 1}-${n.getDate()}`; try { localStorage.setItem('hm_lockday', t); } catch (e) { }
  if (lookOn() && (m === 'open' || m === 'day' && day !== t)) blmLock();
}
setInterval(() => { if (BLM.locked) blmLockTx(); }, 1000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && lookOn()) blmMount(); });
window.addEventListener('resize', () => { if (lookOn()) blmMount(); });
window.addEventListener('online', () => { if (lookOn() && BLM.ng) blmMount(); });
['pointerdown', 'scroll', 'keydown'].forEach(k => window.addEventListener(k, () => { BLM.touch = Date.now(); }, { passive: true }));
try { blmMQ.addEventListener('change', () => blmMount()); } catch (e) { }
