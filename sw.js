/* ホーム（20261228a〜）: 版が同じなら、端末に保存した分ですぐ開く。新しい版は、全部そろって中身を確かめてから入れ替える。
   ・V と H（ファイルごとの SHA-256）は tools/rel.py が書く。手で直さない。
   ・入れるとき：前の版と同じ中身のファイルは端末の中で写し、変わったものだけネットから取る（iPhone の古いキャッシュを避けるため、URL に毎回ちがう印を付けて no-store）。
     1つでも取れない・中身が違うときは入れ替えず、前の版のまま。取れた分は次のときに使う。
   ・開くとき：保存した分を返す。?v= が付いていれば必ずその版の保存から返すので、新旧が混ざらない。
   新しい版が出たかは app.js の checkVersion() が version.txt で見る。 */
const V = '20261228i';
const H = {
  'index.html': '23ed7966de85f76e26499444ad3b45067f8f6e79cbaf7883f6127b4988a4a93a',
  'app.js': '2874648f65bcd3e80ae526e43a75042044d78d7c588a59d07956f14b97922ada',
  'aictl.js': '5b62909d9f6351bcb692f1b23c6ec2a3d8b53fa3531366b62d2fc55d0acfccc6',
  'aictl.css': 'f57b7181254213dba55cc3c8a5cfaa1dec50736a075f0db0475bd145213209d1',
  'aiwf.js': '3080f0e82f4c1de01f100a9e98dfb7ad59771dd102013f9130922aa790c5a92b',
  'aiwf.css': '2c6aa8e9e9341ac8a665460658927852c8bd0ad3979df3ae11075e56ad3b029b',
  'music.js': '52810cd25bfa97dad4c7924b728b5c7c5e9db649cfcbe4e9aab6c6ad0a15d65e',
  'music.css': '4a5fda223315c40b8c512f9f1706db0c0e28fe19443de7894a7db95968022d56',
  'anime.js': 'd6f89481ace9399aeb2e8585a543a132e36b4a949c37aba659378829941161ad',
  'anime.css': '8c564420c8fa29ecf7c978d183e6639acf7da24fc93251a9531b82164456f557',
  'mado.js': 'fe838414cb6a67ba13ca52735212277a35f4d4908763954c0fdbc6438392a77a',
  'mado.css': 'd3c3d8041c6bd9f5a1a3b21b6017e128b3cc5ba7e21b7cf710c57fa239b51231',
  'navi.js': '41e8150821eb4ccb8f1dcb9ed0c8da3eb7147e421e4edd77eb78479063edc2f3',
  'navi.css': '2b79bda3965b00f346d01ca101fef1214cfed9c0e192302c95b9de3e64f13c59',
  'deal.js': '263127fa77963e74278d7a0fcff9161766222487b85cd35c674690a0c6099ede',
  'deal.css': '8028b6bfdde3e1d3a3762c3b00af3874432d0d48eb6d91bd4ef37897e9191d06',
  'bloom.js': '0ff73d88be403d841ff28749d05c23128cd39931c4d2277c8153bc1f700fabd6',
  'bloom-meta.js': '7505c747caaa5645ecb783050e001a81ce1305879667b0fb1c8199eaa093ee55',
  'bloom.css': '004cb6abd6ec2d980bd0e0db0e093a01952a8e65e7fbf5f2f579b6c0f7b0b005',
  'appfx.js': 'ad681d1aab13ffa3ab276ad94121b77990c4ee786a8787e1dd472899f5be7f29',
  'appfx.css': '463c8ff463ec74687124d79672ae156acdb27924f2ec5dac72cf637c2d939c8a',
  'data.js': '2cd118e056566c591cd9676ca683feb78ce5087548dc3de255d35697a191b230',
  'words.js': 'f12433fb58f5882e2790b329574d6f593b60f49e1ca69e4cd5f8922999472d8e',
  'code.js': 'd0300ff18d382f5fdf347d9a12b4a7c86a3e2de2166676f593be54da48504f23',
  'toeic.js': '82bf0750bb18da9a0990ee30f437dd35d43eff7a85fd4ddf7d655ea233cc8d0f',
  'kanken.js': 'a99ee00e105d178632a0795baa741e4796a4a29f79f79cdf259fbde8a9997d0b',
  'pref.json': 'b10afa39cae766d40500913d27f790b8f0c3779e7bf01ffe1444263c63a48b42',
  'icon-180.png': 'b94ee92dacae4d6c87284dab701b7574a78ef8f0356524ec2ae04ba2bd8d900d',
  'icon-512.png': '208b9fd1be94f46127f8d5da839e9b3ed6c2d36e9d91b97ed3473656c7cddb84',
  'manifest.webmanifest': '262843de640f13ed7e18bd95da23fab1bc84d9640fcefc8e0e41cfb6dd0e5eb3',
  'img/wx/sun.webp': '886ecf4cef47890dcd19338108a7ae80b868f2b239e6479d6cfce5510c49a0ca',
  'img/wx/partly.webp': '42aa3138a5d4405958489b7e2ddc80588330da47aa4888663d099d8f445fe20e',
  'img/wx/cloud.webp': '8b5bbd96cc3d693ff2c9f15be4f4a5f67a897adfbe68cb7d757699f2d8ff35b8',
  'img/wx/rain.webp': 'fd6ab7c030c3c61453b433a190107a2461b7b66e9ede6c1475549d4a98acd6bd',
  'img/wx/moon.webp': 'bc8ea1450bca720d384bd32fd0b77bb85085b51c68fc2113ad19675db79c2710',
};
const C = 'home-' + V;
const BL = 'bloom-1';
const BASE = new URL('./', self.location.href).pathname;
const fresh = (url, sig) => { const u = new URL(url, self.location.href); u.searchParams.set('_sw', Date.now() + '' + Math.floor(Math.random() * 1e6)); return fetch(u.href, { cache: 'no-store', credentials: 'same-origin', signal: sig }); };
const sha = async r => [...new Uint8Array(await crypto.subtle.digest('SHA-256', await r.arrayBuffer()))].map(b => b.toString(16).padStart(2, '0')).join('');
const same = async (r, f) => { try { return !!r && r.ok && await sha(r.clone()) === H[f]; } catch (e) { return false; } };
async function getFile(f, sig) { const r = await fresh(f, sig); if (!await same(r, f)) throw new Error('ちがう中身: ' + f); return r; }
async function fill() {
  const c = await caches.open(C), olds = (await caches.keys()).filter(k => k.startsWith('home-') && k !== C);
  const res = await Promise.allSettled(Object.keys(H).map(async f => {
    if (await same(await c.match(f), f)) return;
    for (const k of olds) { const r = await caches.match(f, { cacheName: k, ignoreSearch: true }); if (await same(r, f)) return c.put(f, r); }
    const ac = new AbortController(), t = setTimeout(() => ac.abort(), 90e3);   // 電波が弱くて止まったままにしない
    try { await c.put(f, await getFile(f, ac.signal)); } finally { clearTimeout(t); }
  }));
  const ng = res.find(x => x.status === 'rejected'); if (ng) throw ng.reason;
}
self.addEventListener('install', e => { e.waitUntil(fill().then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const ks = await caches.keys(), old = ks.filter(k => /^home-\d{8}/.test(k) && k !== C).sort().slice(-2);   // 開いたままの前の版の画面のために、少しだけ残す
    await Promise.all(ks.filter(k => k.startsWith('home-') && k !== C && !old.includes(k) || k.startsWith('bloom-') && k !== BL).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', e => { if (e.data === 'ver' && e.ports[0]) e.ports[0].postMessage(V); });

// アプリのファイル：保存した分から。消えていたら（端末の空きが足りないときなど）ネットから取って、中身が同じなら保存しなおす
async function core(f, v, e) {
  const k = v && v !== V ? 'home-' + v : C;
  try { const r = await caches.match(f, { cacheName: k }); if (r) return r; } catch (x) { }
  const r = await fresh(e.request.url);
  if (k === C && r.ok) { const cp = r.clone(); e.waitUntil(same(cp, f).then(ok => ok && caches.open(C).then(c => c.put(f, cp))).catch(() => { })); }
  return r;
}
// 版の付いた絵など：同じ版の間は変わらないので、1度読んだら使い回す
async function keep(e) {
  try { const r = await caches.match(e.request, { cacheName: C }); if (r) return r; } catch (x) { }
  const r = await fresh(e.request.url); if (r.ok) { const cp = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, cp)).catch(() => { })); }
  return r;
}
// それ以外：ネットが先。3秒たっても返らないとき・圏外のときは保存した分
function netFirst(e) {
  const net = fresh(e.request.url).then(r => { if (r.ok) { const cp = r.clone(); return caches.open(C).then(c => c.put(e.request, cp)).then(() => r, () => r); } return r; });
  const old = () => caches.match(e.request, { ignoreSearch: true });
  e.waitUntil(net.catch(() => { }));
  return new Promise(ok => {
    let done = false; const fin = r => { if (!done && r) { done = true; ok(r); } };
    const tm = setTimeout(() => old().then(fin), 3000);
    net.then(r => { clearTimeout(tm); fin(r); }, () => { clearTimeout(tm); old().then(r => { fin(r); if (!done) { done = true; ok(Response.error()); } }); });
  });
}
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== self.location.origin || !u.pathname.startsWith(BASE) || u.pathname.endsWith('version.txt')) return;
  // 動画は通さない（iPhoneは動画を少しずつ〔Range〕読むので、まとめて返すと再生できないことがある）
  if (/\.(mp4|m4v|mov|webm)$/i.test(u.pathname) || e.request.headers.has('range')) return;
  // 光の花の絵は変わらないので、1度読んだら端末に置いて使い回す（通信量のため）。絵を変えたときは BL の数字を上げる
  if (u.pathname.includes('/img/bloom/')) { e.respondWith(caches.open(BL).then(c => c.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request).then(n => { if (n.ok) c.put(e.request, n.clone()).catch(() => { }); return n; }))).catch(() => fetch(e.request))); return; }   // 端末の保存場所が使えないときは、そのままネットから
  const f = u.pathname.slice(BASE.length) || 'index.html', v = u.searchParams.get('v');
  if (Object.prototype.hasOwnProperty.call(H, f)) { e.respondWith(core(f, v, e)); return; }
  if (v === V) { e.respondWith(keep(e)); return; }
  e.respondWith(netFirst(e));
});
