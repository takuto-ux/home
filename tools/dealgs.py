#!/usr/bin/env python3
"""Museの専用の入口（サーバー側）を作る：python3 tools/dealgs.py
  deal.js の「特売の1行を読む」「Museの分を入れる」と、app.js の日付の道具を、そのまま gas/Deal.gs に写す。
  deal.js のその部分を直したら動かし、gas\\deploy.ps1 でサーバーも新しくする。
確かめるだけ：python3 tools/dealgs.py --check （写しが古ければ 1 で終わる）"""
import os, re, sys
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
rd = lambda p: open(p, encoding='utf8', newline='').read()
A, D = rd('app.js'), rd('deal.js')
def line(s, name):
    m = re.findall(rf'^const {name} = .*$', s, re.M); assert len(m) == 1, name; return m[0]
def func(s, name):
    m = re.findall(rf'^function {name}\(.*?^\}}$', s, re.M | re.S); assert len(m) == 1, name; return m[0]
parts = [line(A, n) for n in ['WD', 'pad', 'ymd', 'pd', 'addD', 'today', 'uid', 'norm']] + [line(D, 'tkN'), line(D, 'TK_Y'), func(D, 'tkPrice'), func(D, 'tkDate'), line(D, 'tkCell'), func(D, 'tkParse'), func(D, 'tkRec'), line(D, 'TK_MAX'), line(D, 'tkId'), line(D, 'tkSn'), func(D, 'tkMine'), line(D, 'tkOver'), func(D, 'tkMuse')]
body = '\n'.join(parts).replace('L = tkShops()', 'L').replace('io = TK_IO', 'io')
out = '''/* Museの専用の入口：特売を入れることだけができる（ページは /muse/）。
   このファイルの DEAL_ の中は tools/dealgs.py が deal.js・app.js から写す。手で直さない。
   ・鍵はパスワードとは別。鍵そのものは残さず、照合用の値（SHA-256）だけをスクリプト プロパティ MUSE_KEY に置く。作る・取り消すのはパスワードでログインした画面だけ。
   ・この鍵でできるのは dealIn だけ。返すのは入った件数と、送られてきた行のうち入らなかった行だけで、ほかの記録は返さない。
   ・書くのは food.json の特売（t:'tk'）と、最後に入った時刻（tkm:last）だけ。 */
const DEAL_ = (() => {
''' + body + '''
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
'''
if sys.argv[1:] == ['--check']:
    ok = os.path.exists('gas/Deal.gs') and rd('gas/Deal.gs') == out; print('gas/Deal.gs は' + ('そろっています' if ok else '古い写しです。python3 tools/dealgs.py を動かしてください')); sys.exit(0 if ok else 1)
open('gas/Deal.gs', 'w', encoding='utf8', newline='').write(out); print('gas/Deal.gs を書きました')
