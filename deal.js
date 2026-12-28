/* ===== 今週の特売（料理タブ）=====
   app.js より先に読み、app.js の起動前に tkInit() で登録する。
   - 特売は本人が入れる（1品ずつ／まとめて貼る）。トクバイや Shufoo! のページを、このアプリから読みに行くことはしない（開くリンクだけ）
     まとめて貼る形は1行1品：店｜品名｜値段｜単位｜いつまで （足りない項目があっても入る。読めない行は欄に残す）
   - 記録は料理データ（food）：t:'tk'（特売）、t:'tks'（いつもの店）、'sw:週:番号'（献立の入れ替え。消すと元の献立に戻る）
   - 献立の入れ替えは tkPlan() が planOf() の中で重ねる。data.js の献立は書き換えない。買い物リストの量も入れ替えに合わせて数え直す
   - 値段は、単位と税の書き方がそろうものだけ比べる。そろわないときは「比べられない」と出す
   - 近くのスーパーは、押したときだけ現在地を取り、約1kmに丸めて OpenStreetMap の検索サーバーに聞く（丸めた分だけ広く聞き、距離は端末の中で計算する）。現在地は保存も同期もしない
   - このファイルは公開されるので、本人の店・住所・値段は書かない */

/* ----- 食材の名前をそろえる ----- */
const tkN = s => String(s ?? '').normalize('NFKC').replace(/⁄/g, '/').replace(/[〜～]/g, '~').replace(/[‐‑–—−]/g, '-').trim();
const TK_NG = /弁当|惣菜|唐揚|からあげ|から揚げ|フライ|カツ|コロッケ|味付|味つけ|漬け|焼き?鳥|つくね|サラダ|スープ|の素|のたれ|のタレ|丼|寿司|刺し?身|焼き?(豆腐|とうふ)|うずら|フレーク|スナック|チップ|ジュース|飲料|ギョーザ$|餃子$|焼売|シュウマイ|ハンバーグ|千切り|せん切り|ごま豆腐|たまご豆腐|玉子豆腐|高野豆腐|杏仁|揚げ豆腐|厚揚げ|切干|切り干し|パン$|ソース|ケーキ|プリン|ゼリー|焼き$|だし巻|玉子焼|卵焼|煮$|塩さば|塩サバ|しめ鯖|しめさば|(さば|サバ|鯖)(水煮|味噌煮|みそ煮)?缶/;
const TK_PAT = [
  [/^(?!.*(豚|牛|桃)).*(もも|モモ)(肉|$)|(鶏|鳥)(もも|モモ)/, '鶏もも'], [/^(?!.*(豚|牛)).*(むね|ムネ|胸)(肉|$)|(鶏|鳥)(むね|ムネ|胸)/, '鶏むね'], [/ささみ|ササミ/, 'ささみ'], [/手羽元/, '手羽元'],
  [/(合い?|あい)(びき|挽き?|ミンチ)|牛豚.*(ひき|挽|ミンチ)/, '合いびき肉'], [/豚.*(ひき|挽|ミンチ)/, '豚ひき肉'], [/鶏.*(ひき|挽|ミンチ)/, '鶏ひき肉'], [/^(ひき肉|挽き?肉)$/, '合いびき肉'],
  [/豚.*(こま|小間|コマ|細切れ|切り?落)/, '豚こま'], [/豚.*(バラ|ばら).*(ブロック|かたまり|塊)|(ブロック|かたまり|塊).*豚.*(バラ|ばら)/, '豚バラブロック'], [/豚.*(バラ|ばら)/, '豚バラ薄切り'], [/牛.*(こま|小間|コマ|細切れ|切り?落)/, '牛こま'],
  [/塩.*(鮭|さけ|サケ)|(鮭|さけ|サケ).*塩/, '塩鮭'], [/鮭|^(生|銀|秋)?(さけ|サケ)|サーモン/, '鮭'], [/(?<![大小])ぶり|ブリ|鰤/, 'ぶりの切り身'], [/^(生|真)?.*(さば|サバ|鯖)/, '生サバの切り身'],
  [/キムチ/, '白菜キムチ'], [/焼き?そば.*麺?|やきそば/, '焼きそば麺'], [/餃子の皮|ぎょうざの皮|ギョーザの皮/, '餃子の皮'], [/カレー.*(ルー|ルウ)/, 'カレールー'], [/シチュー.*(ルー|ルウ)/, 'クリームシチューのルー'],
  [/トマト.*缶|トマト水煮/, 'トマト缶'], [/(ミニ|プチ)トマト/, 'ミニトマト'], [/木綿|もめん/, '木綿豆腐'], [/豆腐|とうふ/, '絹豆腐'], [/スパゲッ?ティ|パスタ/, 'パスタ'], [/ソーセージ|ウイ?ンナー/, 'ウインナー'],
  [/^(鶏)?(たまご|タマゴ|卵|玉子)/, '卵'], [/(たまご|タマゴ|卵|玉子)$/, '卵'], [/(小|こ|万能|青|細)(ねぎ|ネギ|葱)/, '小ねぎ'], [/玉ねぎ|玉葱|たまねぎ|タマネギ|玉ネギ/, '玉ねぎ'], [/(ねぎ|ネギ|葱)$/, '長ねぎ'],
  [/(ぶな)?しめじ/, 'しめじ'], [/えのき/, 'えのき'], [/人参|にんじん|ニンジン/, 'にんじん'], [/じゃがいも|ジャガイモ|じゃが芋|馬鈴薯|メークイン|男爵/, 'じゃがいも'], [/^にら$|ニラ/, 'ニラ'], [/ほうれん(草|そう)/, 'ほうれん草'], [/^きゃべつ|キャベツ$/, 'キャベツ'],
  [/牛.*ロース.*(うす|薄)切/, '牛ロース薄切り'], [/豚.*ロース.*(うす|薄)切/, '豚ロース薄切り'], [/^(生|真)?(たら|タラ|鱈)(の?切り?身)?$|(まだら|真だら|マダラ|真鱈)(の?切り?身)?$/, 'たら'],
];
/* 野菜・きのこ：チラシのひらがな・カタカナ書きと、「○○農園の」のような前置きつきを、品名の終わりで見分ける（冷凍・乾物・おろしなどは別の物） */
const TK_VEG = [['白菜', 'はくさい|ハクサイ'], ['大根', 'だいこん|ダイコン'], ['ごぼう', 'ゴボウ|牛蒡'], ['れんこん', 'レンコン|蓮根'], ['里芋', 'さといも|サトイモ|里いも'], ['小松菜', 'こまつな|コマツナ'], ['水菜', 'みずな|ミズナ'], ['春菊', 'しゅんぎく|シュンギク'], ['ブロッコリー'], ['きゅうり', 'キュウリ|胡瓜'], ['ピーマン'], ['もやし', 'モヤシ'],
  ['にんにく', 'ニンニク|大蒜'], ['しょうが', 'ショウガ|生姜'], ['さつまいも', 'サツマイモ|さつま芋'], ['かぼちゃ', 'カボチャ|南瓜'], ['長いも', 'ながいも|長芋'], ['まいたけ', 'マイタケ|舞茸'], ['しいたけ', 'シイタケ|椎茸'], ['エリンギ'], ['なす', 'ナス|茄子'], ['トマト']].map(([n, a]) => [new RegExp(`(${n}${a ? '|' + a : ''})$`), n]);
const TK_VNG = /^(冷凍|乾燥|干し?|紅|黒にん|ドライ|おろし)|おろし|きざみ|刻み|水煮/;
const TK_HEAD = /^(([一-龠ァ-ヶー]{1,8}(県|府|都|道)?産|国産|地元産|輸入|新鮮|お徳用|徳用|大容量|特売|本日の?|朝どれ|採れたて|大玉|若|生(?!姜)|新))+/;
const TK_TAIL = /[\s]*(約)?\d+([.\/]\d+)?\s*(g|kg|グラム|個|本|枚|束|パック|玉|丁|切れ|袋|缶|片|株|尾|房|食|合|カット|切り?|コ)?(入り?|あたり|当たり|組)?$/;
/* 特売の品名・レシピの材料名・買い物リストの名前を、同じ呼び方にそろえる。加工品（唐揚げ・塩さばなど）はそのままの名前で返す */
function tkIng(s) {
  let n = tkN(s).replace(/[(【\[][^)】\]]*[)】\]]/g, '').replace(/\s+/g, ' ').trim(), p = '';
  while (p !== n) { p = n; n = n.replace(TK_TAIL, '').trim(); }
  n = n.replace(/\s/g, '').replace(/(S|M|L|LL|MS)?サイズ$/, '').replace(/(MS|LL|S|M|L)$/, '');
  if (!n || TK_NG.test(n)) return n;
  n = n.replace(/^(国産)?(ぶた|ブタ)(?=こま|コマ|小間|バラ|ばら|ひき|挽|ロース|もも|肉)/, '豚').replace(/(とり|どり|トリ|鳥)(?=もも|モモ|むね|ムネ|胸|ひき|挽|ミンチ|ささみ)/, '鶏');
  const v = !TK_VNG.test(n) && TK_VEG.find(([re]) => re.test(n));
  const h = TK_PAT.find(([re]) => re.test(n)); if (h) return h[1]; if (v) return v[1];
  const c = ingName(n.replace(TK_HEAD, '') || n); return c || n;
}
const tkKey = s => kHira(tkIng(s));

/* ----- レシピの量を、買う単位（玉・本・袋など）に直す表。c は1単位あたりの割合のめやす、z は売っている大きさ ----- */
const TK_U = {
  'キャベツ': { u: '玉', c: { 枚: 1 / 24, g: 1 / 1200 }, z: [.25, .5, 1] }, '白菜': { u: '玉', c: { 枚: 1 / 32, g: 1 / 2000 }, z: [.125, .25, .5, 1] }, '大根': { u: '本', c: { cm: 1 / 33, g: 1 / 1000 }, z: [.25, .5, 1] },
  '長ねぎ': { u: '本', c: { cm: 1 / 50 } }, 'にんじん': { u: '本', c: { cm: 1 / 16, g: 1 / 150 } }, '玉ねぎ': { u: '個', c: { g: 1 / 200 } }, 'じゃがいも': { u: '個', c: { g: 1 / 150 } }, 'ピーマン': { u: '個' },
  '卵': { u: '個', z: [6, 10] }, '絹豆腐': { u: '丁', c: { g: 1 / 300 } }, '鶏もも': { u: '枚', c: { g: 1 / 300 } }, '鶏むね': { u: '枚', c: { g: 1 / 300 } },
  'ベーコン': { u: 'パック', c: { 枚: 1 / 4 } }, 'ハム': { u: 'パック', c: { 枚: 1 / 4 } }, 'ウインナー': { u: '袋', c: { 本: 1 / 6 } }, 'ミニトマト': { u: 'パック', c: { 個: 1 / 12 } },
  'もやし': { u: '袋', c: { g: 1 / 200 } }, 'しめじ': { u: 'パック', c: { g: 1 / 100, 株: 1, 袋: 1 } }, 'えのき': { u: '袋', c: { g: 1 / 200, 株: 1, パック: 1 } }, 'ニラ': { u: '束' }, 'ほうれん草': { u: '束', c: { g: 1 / 200 } },
  '白菜キムチ': { u: 'パック', c: { g: 1 / 200 } }, '餃子の皮': { u: '袋', c: { 枚: 1 / 24 } }, '焼きそば麺': { u: '袋', c: { 玉: 1 } }, 'トマト缶': { u: '', c: { 缶: 1 } }, '冷凍うどん': { u: '玉' },
  '豚こま': { u: 'g', gz: 50 }, '合いびき肉': { u: 'g', gz: 50 }, '豚ひき肉': { u: 'g', gz: 50 }, '牛こま': { u: 'g', gz: 50 }, '豚バラ薄切り': { u: 'g', gz: 50 }, '鶏ひき肉': { u: 'g', gz: 50 },
};
const tkFr = s => { const m = /^(\d+)と(\d+\/\d+)$/.exec(s); return m ? +m[1] + numOf(m[2]) : numOf(s); };
/* 「葉2枚（約100g）」「1/2丁（約150g）」「3cm（約100g）」→ { n, u, g }。大さじ・少々などは null */
function tkQty(s) {
  const t = tkN(s), m0 = t.split('(')[0]; if (/大さじ|小さじ|少々|少し|適量|ひとつまみ|好み|数滴|くらい$/.test(m0) || /皿分|目盛り/.test(t)) return null;
  const m = /(\d+と\d+\/\d+|\d+(?:\.\d+)?(?:\/\d+)?)(?:~(\d+(?:\.\d+)?))?\s*(g|cm|枚|個|本|束|パック|玉|丁|切れ|袋|缶|片|株|尾|合|食)/.exec(m0), g = /(\d+)\s*g/.exec(t);
  if (!m) return null; return { n: m[2] ? +m[2] : tkFr(m[1]), u: m[3], g: g ? +g[1] : null };
}
const tkConv = (nm, q) => { const U = TK_U[nm]; if (!q || nm === '米') return null; if (!U) return { n: q.n, u: q.u }; if (q.u === U.u) return { n: q.n, u: U.u }; if (U.u === 'g' && q.g) return { n: q.g, u: 'g' }; if (U.c && U.c[q.u]) return { n: q.n * U.c[q.u], u: U.u }; if (U.c && U.c.g && q.g) return { n: q.g * U.c.g, u: U.u }; return null; };
function tkUp(nm, n, u) {
  const U = TK_U[nm] || {}, e = 1e-6; if (u === 'g') { const z = U.gz || 50; return Math.ceil(n / z - e) * z; }
  if (U.z) { const f = U.z.find(x => x >= n - e); if (f) return f; const l = U.z[U.z.length - 1]; return Math.ceil(n / l - e) * l; }
  return u === 'cm' ? n : Math.max(1, Math.ceil(n - e));
}
const tkFrac = n => { const w = Math.floor(n + 1e-9), f = n - w; if (f < 1e-6) return String(w); for (const d of [2, 3, 4, 8]) { const k = Math.round(f * d); if (Math.abs(f - k / d) < .005) return w ? `${w}と${k}/${d}` : `${k}/${d}`; } return String(Math.round(n * 100) / 100); };

/* ----- 料理ごとの「買う材料」。その週の買い物リストに載っているものだけを買うものとし、調味料などは別に返す ----- */
const TK_SKIP = /ホイル|耐熱皿|^残りの|^水$|^お湯$/;
const tkShopIdx = pl => { if (pl._tk) return pl._tk; const M = {}; pl.shop.forEach(([g, xs]) => xs.forEach(x => { const p = ingParse(x); M[tkKey(p.name)] = M[tkKey(p.name)] || { g, nm: p.name, x, q: p.n, u: p.u }; })); Object.defineProperty(pl, '_tk', { value: M }); return M; };
const tkCat = nm => /切り身|手羽|ぶり/.test(nm) ? '肉・魚' : ingCat(nm);
function tkNeeds(m, src) {
  const buy = [], seas = [], pan = [], add = (nm, q, e) => { const k = kHira(nm); buy.push({ k, nm, lab: e ? e.nm : nm, g: e ? e.g : tkCat(nm), x: e ? e.x : '', q: tkConv(nm, q) }); };
  const line = nm0 => tkN(nm0).replace(/\([^)]*\)/g, '').trim();
  if (m.rs) {
    const idx = tkShopIdx(src);
    m.rs.forEach(rk => (MEAL_RECIPES[rk] || { ing: [] }).ing.forEach(([a, b]) => {
      const raw = tkN(a); if (/\(チューブ/.test(raw)) return;
      line(a).split('・').forEach(p => { if (!p || TK_SKIP.test(p)) return; const nm = tkIng(p), e = idx[kHira(nm)];
        if (e && !/調味料/.test(e.g)) add(nm, tkQty(b), e); else if (e) seas.push(e.nm); else if (!SEAS_RE.test(ingName(p)) && !RB_PANTRY.test(p) && !/鶏ガラ|めんつゆ/.test(p)) pan.push(p); });
    }));
  } else {
    const L = m.rid ? ingLines(get('food', m.rid) || {}) : m.r ? String((RECIPES.find(r => r.id === m.r) || {}).ing || '').split('、') : [];
    L.forEach(x => { const p = ingParse(x), nm0 = p.name.replace(/\s*(各|適量).*$/, '').trim(); if (p.seas && !p.name.includes('・') || !nm0 || TK_SKIP.test(nm0)) return;
      nm0.split('・').forEach(y => { y = y.trim(); if (!y || SEAS_RE.test(ingName(y)) || SEAS_RE.test(tkIng(y)) || RB_PANTRY.test(y) || /鶏がら|鶏ガラ|めんつゆ|だし汁|ごはん|ご飯|唐辛子|生姜|各$/.test(y)) return; add(tkIng(y), p.seas ? null : tkQty(tkN(x).slice(tkN(p.name).length) || ''), null); }); });
  }
  return { buy, seas: [...new Set(seas)], pan: [...new Set(pan)] };
}

/* ----- 献立の入れ替え（本人が押したときだけ）。planOf() から呼ばれ、元の献立に重ねて返す ----- */
const TK_LEFT = { udon: 'curry', doria: 'meatsauce' };   // 前の日の残りで作る料理 → そのもとの料理
const tkLeft = m => (m.rs || []).map(k => TK_LEFT[k]).find(Boolean) || '';
function tkMeal(r, at) {
  let m = null;
  if (r.src === 'plan') { const p = WEEK_PLANS[r.k], x = p && p.meals[r.j]; if (x) m = { dish: x.dish, rs: x.rs, q: x.q, from: p }; }
  else if (r.src === 'stock') { const x = get('food', r.rid); if (x) m = { dish: [x.name], rid: x.id, q: x.name }; }
  else if (r.src === 'rcp') { const x = RECIPES.find(v => v.id === r.rid); if (x) m = { dish: [x.name], r: x.id, q: x.name }; }
  if (!m) return null; const meat = tkNeeds(m, m.from || null).buy.some(b => b.g === '肉・魚' && !/ハム|ベーコン|ウインナー|缶/.test(b.nm));
  return { ...m, d: at.d, t: at.t, note: at.d >= 3 && meat ? '肉・魚は日曜に買ったら小分けして冷凍し、使う前の晩に冷蔵庫へ' : '', sw: 1 };
}
function tkPlan(ws, base) {
  const sw = []; base.meals.forEach((m, i) => { const r = get('food', `sw:${ws}:${i}`), x = r && tkMeal(r, m); if (x) sw.push([i, x]); });
  if (!sw.length) return base;
  const meals = base.meals.slice(); sw.forEach(([i, x]) => { meals[i] = x; });
  return { ...base, meals, shop: tkShop(base, meals, sw), tip: (base.tip || '') + '（入れ替えた料理があります。冷凍する量は、買い物リストの量に合わせてください）', sw: sw.map(x => x[0]) };
}
/* 買い物リスト：入れ替えで関わる材料だけを、いまの献立から数え直す。番号（チェックの記録に使う）は元のまま変えない */
function tkShop(base, meals, sw) {
  const need = m => tkNeeds(m, m.sw ? m.from : base), out = new Set(), inn = new Set(), tot = {}, seas = [];
  sw.forEach(([i, x]) => { need(base.meals[i]).buy.forEach(b => out.add(b.k)); const n = need(x); n.buy.forEach(b => inn.add(b.k)); seas.push(...n.seas); });
  meals.forEach(m => need(m).buy.forEach(b => { const t = tot[b.k] = tot[b.k] || { ...b, n: 0, u: null, no: 0 }; if (b.q && (t.u == null || t.u === b.q.u)) { t.n += b.q.n; t.u = b.q.u; } else t.no++; if (b.x && !t.x) t.x = b.x; }));
  const seen = new Set(), shop = base.shop.map(([g, xs]) => { const a = []; xs.forEach((x, i) => {
    const p = ingParse(x), nm = tkIng(p.name), k = kHira(nm); seen.add(k);
    if (/調味料/.test(g) || (!out.has(k) && !inn.has(k))) { a[i] = x; return; }
    const t = tot[k]; if (!t) return;   // もう使う料理がない → 穴をあける（番号はずらさない）
    if (p.n == null || !t.n || t.u !== p.u) { a[i] = x; return; }
    let n = tkUp(nm, t.n, t.u); if (!out.has(k)) n = Math.max(n, p.n); if (!inn.has(k)) n = Math.min(n, p.n);
    a[i] = Math.abs(n - p.n) < 1e-6 ? x : { x: `${p.name} ${tkFrac(n)}${t.u}`, n: `献立の入れ替えに合わせた量（元は${x.replace(p.name, '').trim()}）` };
  }); return [g, a]; });
  const push = (g, o) => { let e = shop.find(s => s[0] === g); if (!e) shop.push(e = [g, []]); e[1].push(o); };
  Object.values(tot).forEach(t => { if (seen.has(t.k)) return; const q = t.n ? `${tkFrac(tkUp(t.nm, t.n, t.u))}${t.u}` : '';
    push(/^(肉・魚|野菜)$/.test(t.g) ? t.g : 'その他', { x: q ? `${t.lab} ${q}` : t.x || t.lab, k: t.k, n: '入れ替えた料理の分' }); });
  [...new Set(seas)].forEach(s => { const k = tkKey(s); if (seen.has(k)) return; seen.add(k); push('調味料（家になければ）', { x: s, k, n: '入れ替えた料理の分' }); });
  return shop.filter(([, xs]) => xs.some(Boolean) || xs.length);
}

/* ----- 特売の1行を読む ----- */
const TK_Y = /^(本体|税込|税抜|税別)?\s*[¥\\]?\s*\d[\d,]*(\.\d+)?\s*(円|$)|\d[\d,]*(\.\d+)?\s*円|¥\s*\d|半額|\d+\s*(%|割)\s*(引|OFF)/i;
function tkPrice(s) {
  const t = tkN(s).replace(/,/g, ''), inn = /税込(?:み|価格)?\s*[^\d]{0,3}(\d+(?:\.\d+)?)/.exec(t), num = /(\d+(?:\.\d+)?)\s*円/.exec(t) || /[¥\\]\s*(\d+(?:\.\d+)?)/.exec(t) || /^\s*(\d+(?:\.\d+)?)\s*(?:\(.*\))?\s*$/.exec(t);
  const ex = /税抜|税別|本体|\+\s*税/.test(t), ic = /税込/.test(t); if (inn && ex) return { pr: +inn[1], tax: 'in' };
  return { pr: num ? +num[1] : null, tax: ex ? 'ex' : ic ? 'in' : '' };
}
/* 「12/31」「12月31日まで」「12/28〜12/31」「本日限り」→ { from, until }。年は今日にいちばん近い年 */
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
/* 比べるための単位：g・ml・個数にそろうものだけ。中身の量が書いていない「1パック」「1袋」は比べない */
function tkUnit(s) {
  const t = tkN(s).replace(/,/g, ''), g = /(\d+(?:\.\d+)?)\s*(kg|キロ|g|グラム)/i.exec(t); if (g) return { n: +g[1] * (/^k|キロ/i.test(g[2]) ? 1000 : 1), d: 'g' };
  const l = /(\d+(?:\.\d+)?)\s*(ml|cc|L|リットル)/i.exec(t); if (l) return { n: +l[1] * (/^(L|リ)/i.test(l[2]) ? 1000 : 1), d: 'ml' };
  const k = /(\d+\/\d+|半)\s*(切り?(?!れ|身)|カット)/.exec(t); if (k) return { n: numOf(k[1]) || null, d: '玉' };   // 「1/4切」「1/2カット」は1玉のうちの量
  const c = /(\d+(?:\.\d+)?(?:\/\d+)?|半)\s*(個|コ|本|枚|切れ|切|尾|丁|玉|束|株|缶|食)/.exec(t); if (c) return { n: numOf(c[1]) || null, d: c[2] === '切' ? '切れ' : c[2] === 'コ' ? '個' : c[2] };
  return null;
}
const tkCell = s => String(s ?? '').trim().slice(0, 60);
/* まとめて貼った文を読む → { ok:[記録], ng:[読めなかった行] } */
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
/* 同じ店・品名・単位・期限のものは、重ねずに書き直す */
function tkSave(xs) {
  const M = new Map(tkRaw().map(r => [tkId(r), r])); let n = 0, u = 0;
  xs.forEach(r => { const e = M.get(tkId(r)), o = { ...(e || {}) }; ['src', 'off', 'fix', 'gone'].forEach(k => delete o[k]); if (e && !e.off) u++; else n++; const x = put('food', { ...o, ...r, id: e ? e.id : uid('tk:'), at: Date.now() }); M.set(tkId(r), x); });
  return { n, u };
}

/* ----- Museが毎朝入れる特売（#muse?type=deal） -----
   本人の記録には触らない：本人が直した品（fix）は書き換えず、本人が消した品（off）は同じ特売のあいだ戻さない。
   毎朝たまらないように、終わった分の記録を次の品に使い回す。期限のない品は、同じ店の次の読み取りに無ければ終わった扱い（gone） */
const TK_MAX = 120;
const tkRaw = () => recs('food').filter(r => r.t === 'tk');
const tkId = r => [tkSn(r.shop), norm(r.nm), norm(r.un), r.until || ''].join('|');
const tkSn = s => norm(tkN(s)).replace(/[ヶヵが](?=[^ぁ-ん])/g, 'ケ').replace(/[()（）]/g, '');
/* いつもの店にある店か → 登録してある店の名前。同じチェーンで支店の書き方だけ違うときは、読んだ名前のまま入れる。ない店は '' */
function tkMine(nm, L = tkShops()) {
  const a = tkSn(nm); if (!L.length) return nm;
  const s = L.find(x => tkSn(x.nm) === a) || L.find(x => { const b = tkSn(x.nm); return b.length > 2 && a.length > 2 && (a.includes(b) || b.includes(a)); }); if (s) return s.nm;
  return L.some(x => { const b = tkSn(x.nm); let i = 0; while (i < a.length && a[i] === b[i]) i++; return i >= 4; }) ? nm : '';
}
/* io：どこの記録に入れるか。ふだんはこの端末、Museの専用の入口ではサーバー（gas/Deal.gs。tools/dealgs.py がここから写す） */
const TK_IO = { raw: () => tkRaw(), shops: () => tkShops(), get: id => get('food', id), put: r => put('food', r) };
function tkMuse(text, io = TK_IO) {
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
const tkMuseHtml = () => `<p class="note">保存すると <a href="#food" style="color:var(--acc);font-weight:700">料理</a> の「今週の特売」に入ります。同じ店・品名・単位・期限のものは書き直し、期限が過ぎたものは自動で一覧から外れます。献立と買い物リストは変わりません。</p>
  <p class="note" id="muse-deal-login">${pass ? 'ログイン中：保存するとスマホとPCで共有されます。' : 'ログインしていません：いま保存しても、この端末にしか残りません。'}</p>
  <h2 id="muse-deal-bulk-title">まとめて貼り付けて登録する（特売）</h2>
  <form id="muse-deal-bulk-form" class="box" aria-labelledby="muse-deal-bulk-title" data-type="deal">
    <label for="muse-deal-bulk">まとめて貼る欄（1行に1品）</label>
    <p class="note" id="muse-deal-bulk-help">順番は <code>${TK_EX}</code>。区切りは「｜」か「 | 」かタブ。期限は 12/31 の形で、分からないときは空ける。店の名前と値段がない行と、期限が過ぎた行は入りません。${tkShops().length ? '「いつもの店」にない店の行も入りません。' : ''}</p>
    <textarea id="muse-deal-bulk" name="bulk" rows="12" aria-describedby="muse-deal-bulk-help" placeholder="見本スーパー｜豚こま切れ肉｜138円（税込）｜100g｜12/31&#10;見本スーパー｜キャベツ｜158円（税込）｜1玉｜"></textarea>
    <button type="submit" id="muse-deal-bulk-save">まとめて保存する</button>
  </form>`;
async function tkMuseSave(f) {
  const r = $('#muse-result'), ta = $('#muse-deal-bulk'), v = ta.value, b = f.querySelector('button'); if (!v.trim()) { r.dataset.status = 'error'; r.textContent = 'エラー：特売の文が空です'; return; }
  if (b.disabled) return; b.disabled = true; r.dataset.done = 'no'; r.dataset.status = 'ok'; r.textContent = '最新の記録を読み込み中…';
  try {
    if (pass) await sync();   // ほかの端末で直した・消した分を先に受け取る
    const s = tkMuse(v), ng = s.bad.length ? `入らなかった行：${s.bad.length}件。` + s.bad.slice(0, 20).map(([l, w]) => `「${l.slice(0, 80)}」（${w}）`).join('') + (s.bad.length > 20 ? `ほか${s.bad.length - 20}件` : '') : '入らなかった行：0件。', kp = s.same ? `本人が直した・消した品なので変えなかった：${s.same}件。` : '';
    r.dataset.ng = s.bad.length; ta.value = s.bad.map(x => x[0]).join('\n');
    if (!s.n && !s.u && !s.same) { r.dataset.status = 'error'; r.dataset.count = 0; r.dataset.done = 'yes'; r.textContent = 'エラー：保存できる行がありません。' + ng; return; }
    await museSaved(s.n + s.u, s.u, null, kp + ng);
  } finally { b.disabled = false; }
}

/* ----- 特売の一覧と比べ方 ----- */
const tkAll = () => tkRaw().filter(r => !r.off);
const tkOver = (r, d = today()) => r.gone ? true : r.until ? r.until < d : Date.now() - (r.at || 0) > 7 * 864e5;   // 期限が書いていないものは、入れて7日たったら終わった扱い
const tkDay = ws => ws > today() ? ws : today();   // その週の買い出しに使える日：先の週は日曜、今の週は今日
const tkLive = d => tkAll().filter(r => !tkOver(r) && !tkOver(r, d) && (!r.from || r.from <= addD(d, 6)));
const tkOf = r => r.g ? r.g : tkIng(r.nm);
const tkUq = r => tkUnit(r.un) || tkUnit(r.nm);
const TK_TAX = { in: '税込', ex: '税抜' };
/* 同じ食材の特売を並べる。単位と税がそろうものどうしだけ安い順にし、そろわなければ mix を付ける */
function tkCmp(xs) {
  const G = new Map(); xs.forEach(r => { const u = tkUq(r), v = r.pr != null && u && u.n ? r.pr / u.n : null, k = v == null ? 'x' : u.d + '|' + (r.tax || '?'); if (!G.has(k)) G.set(k, []); G.get(k).push({ r, v, u }); });
  const gs = [...G.entries()].map(([k, a]) => ({ k, a: a.sort((x, y) => (x.v ?? 1e9) - (y.v ?? 1e9) || (x.r.pr ?? 1e9) - (y.r.pr ?? 1e9)) })).sort((a, b) => (a.k === 'x') - (b.k === 'x') || b.a.length - a.a.length);
  const one = gs.length === 1 && gs[0].k !== 'x', out = [];
  gs.forEach(g => { const m = g.a[0].v, tie = g.a.filter(x => Math.abs(x.v - m) < 1e-9).length; g.a.forEach(x => { let b = '';
    if (g.k !== 'x' && g.a.length > 1 && Math.abs(x.v - m) < 1e-9 && tie < g.a.length) b = g.k.endsWith('?') ? 'この中では安い（税の記載なし）' : one ? 'いちばん安い' : '同じ単位・税の中で安い';
    const f = x.u && x.v != null ? (x.u.d === 'g' || x.u.d === 'ml' ? [x.v * 100, '100' + x.u.d] : [x.v, '1' + x.u.d]) : null;
    out.push({ r: x.r, b, per: f && !(x.u.n === (/g|ml/.test(x.u.d) ? 100 : 1)) ? `${f[1]}あたり約${(Math.round(f[0] * 10) / 10).toLocaleString()}円` : '' }); }); });
  return { xs: out, mix: xs.length > 1 && !one, one };
}
const tkPx = r => r.pr != null ? `${r.pr.toLocaleString()}円${r.tax ? `（${TK_TAX[r.tax]}）` : ''}` : r.px || '値段が未入力';
const tkUn = r => r.un ? '／' + r.un : '';
const tkTill = r => (r.from && r.from > today() ? mdS(r.from) + 'から' : '') + (r.until ? (r.until === today() ? '今日まで' : `${md(r.until)}まで`) : '期限なし');
function tkGroups(d) {
  const M = new Map(); tkLive(d).forEach(r => { const nm = tkOf(r), k = kHira(nm); if (!M.has(k)) M.set(k, { k, nm, xs: [] }); M.get(k).xs.push(r); });
  const w = g => ['肉・魚', '野菜', 'その他'].indexOf(tkCat(g.nm)); return [...M.values()].sort((a, b) => w(a) - w(b) || b.xs.length - a.xs.length || a.nm.localeCompare(b.nm, 'ja'));
}
/* 買い物リストの1行に添える特売 */
function tkBuy(name, ws) {
  const k = tkKey(name), xs = tkLive(tkDay(ws)).filter(r => kHira(tkOf(r)) === k); if (!xs.length) return '';
  const c = tkCmp(xs); return c.xs.slice(0, 3).map(({ r, b }) => `<small class="bn tkb"><i class="tag sale">特売</i>${esc(r.shop || '店は未入力')} ${esc(tkPx(r) + tkUn(r))}・${esc(tkTill(r))}${b ? `<b>${b}</b>` : ''}</small>`).join('') + (c.mix ? '<small class="bn">単位や税の書き方が違うので、どれが安いかは比べられません</small>' : '');
}

/* ----- 買い物リストを店ごとに分ける -----
   その日に使える特売だけで分ける。同じ食材が複数の店にあるときは、単位と税がそろって安い店が1つに決まるときだけその店へ。決められないもの・特売のないものは「どの店でも」。
   品の番号（チェックの記録）は変えない */
const tkOnDay = d => tkAll().filter(r => !tkOver(r) && !tkOver(r, d) && (!r.from || r.from <= d));
function tkSplit(items, ws) {
  const d = tkDay(ws), D = tkOnDay(d), own = tkShops().map(s => tkSn(s.nm)), M = new Map(), rest = [];
  items.forEach(it => {
    const k = tkKey(it.name), xs = D.filter(r => r.shop && kHira(tkOf(r)) === k), sh = new Set(xs.map(r => tkSn(r.shop))); let to = '', b = '';
    if (sh.size === 1) to = [...sh][0];
    else if (sh.size) { const c = tkCmp(xs), a = c.xs[0], ok = c.one && a.r.tax && xs.every(r => r.pr != null), lo = ok ? c.xs.filter(x => x.b).map(x => tkSn(x.r.shop)) : []; if (new Set(lo).size === 1) { to = lo[0]; const o = c.xs.find(x => tkSn(x.r.shop) !== to); b = `${o.r.shop}は${tkPx(o.r)}${tkUn(o.r)}`; } }
    if (!to) { rest.push({ it, n: sh.size }); return; }
    const mine = tkCmp(xs.filter(r => tkSn(r.shop) === to)).xs; if (!M.has(to)) M.set(to, { k: to, nm: mine[0].r.shop, xs: [] }); M.get(to).xs.push({ it, L: mine.slice(0, 3).map(x => x.r), b });
  });
  const o = k => { const i = own.indexOf(k); return i < 0 ? 99 : i; }; return { d, shops: [...M.values()].sort((a, b) => o(a.k) - o(b.k) || b.xs.length - a.xs.length), rest };
}
const tkLeftT = n => n ? `のこり${n}品` : 'そろいました';
/* チェックしたとき：店ごとの「のこり」だけ書き直す（画面は描き直さない） */
function tkLeftN() {
  let s = null, n = 0; const put = () => { if (s) s.textContent = tkLeftT(n); };
  $$('#buyList > *').forEach(e => { if (e.classList.contains('bg2')) { put(); s = e.classList.contains('tkbs') ? e.querySelector('small') : null; n = 0; } else if (e.matches('label.ck') && !e.querySelector('input').checked) n++; });
  put();
}
const tkByOn = () => localStorage.getItem('hm_buyby') !== 'cat';
/* 買い物リストの中身：row(品, 横に出す特売) は app.js のチェックの1行。特売が1つも合わないときは今までの並びだけ */
function tkBuyList(SH, ws, row) {
  const X = tkSplit(SH.items, ws), any = X.shops.length > 0, by = any && tkByOn(), cat = () => SH.groups.map(({ g, xs }) => `<div class="bg2">${esc(g)}</div>${xs.map(it => row(it, tkBuy(it.name, ws))).join('')}`).join('');
  const seg = any ? `<div class="seg tkseg" role="group" aria-label="買い物リストの並び">${[['shop', '店ごと'], ['cat', '種類ごと']].map(([k, l]) => `<button data-act="tkBy" data-v="${k}" class="${(k === 'shop') === by ? 'on' : ''}" aria-pressed="${(k === 'shop') === by}">${l}</button>`).join('')}</div>` : '';
  if (!by) return { seg, html: cat() };
  const left = xs => { const n = xs.filter(x => !buyOn(x.it)).length; return `<small>${tkLeftT(n)}</small>`; }, ln = r => `<small class="bn tkb"><i class="tag sale">特売</i>${esc(tkPx(r) + tkUn(r))}・${esc(tkTill(r))}</small>`;
  return { seg, html: X.shops.map(s => `<div class="bg2 tkbs">${IC.bag}<b>${esc(s.nm)}</b>${left(s.xs)}</div>${s.xs.map(x => row(x.it, x.L.map(ln).join('') + (x.b ? `<small class="bn">${esc(x.b)}。こちらが安い</small>` : ''))).join('')}`).join('')
    + (X.rest.length ? `<div class="bg2 tkbs"><b>どの店でも</b>${left(X.rest)}</div>${X.rest.map(x => row(x.it, x.n ? tkBuy(x.it.name, ws) : '')).join('')}` : '')
    + `<p class="tkmix">${md(X.d)}に使える特売で分けています。単位がちがって比べられないものと、特売のないものは「どの店でも」に入れています。</p>` };
}

/* ----- 朝の見張り：Museの分が9時を過ぎても入っていない日だけ、ホームに出す ----- */
const TKM_H = 9;
function tkMon() {
  if (!pass || !syncedOnce) return ''; const c = get('food', 'cfg:tkmon') || {}, r = get('food', 'tkm:last'), T = today(); if (c.off || localStorage.getItem('hm_tkmon') === T || new Date().getHours() < TKM_H) return '';
  const ms = tkRaw().filter(x => x.src === 'muse').map(x => x.at || 0), at = Math.max(0, (r && r.at) || 0, ...ms); if (!at) return '';   // Museを使っていない人には出さない
  const d = ymd(new Date(at)); return d < T ? d : '';
}
const tkMonHtml = () => { const d = tkMon(); return d ? `<button class="rvs tkhm tkmon" data-ht="home" data-act="tkMonOpen">${IC.bag}<span><b>今日の特売がまだです</b><span class="muted">最後に入ったのは${md(d)}。手で貼るか、Museを見る</span></span>${IC.right}</button>` : ''; };
function tkMonSheet() {
  openSheet(`${tkH('今日の特売がまだです')}<p class="muted tkp0">Museが遅れているか、保存できなかったようです。少し待つか、Museの返事を見てください。</p>
  <div class="row"><button class="btn pri" data-act="tkMonPaste">${IC.list}手で貼る</button><a class="btn" href="https://muse.ai/" target="_blank" rel="noopener">Museを開く${IC.ext}</a></div>
  <div class="row"><button class="btn" data-act="tkMonX">今日は出さない</button><button class="btn" data-act="tkMonOff">この知らせをやめる</button></div>`);
}

/* ----- Museの専用の入口（/muse/ と gas/Deal.gs）：特売を入れることだけができる鍵。鍵そのものはサーバーにも残さず、照合用の値だけ送る ----- */
const TK_KEYU = 'https://takuto-ux.github.io/home/muse/';
const tkKeyNew = () => { const A = 'abcdefghjkmnpqrstuvwxyz23456789', b = new Uint8Array(64); crypto.getRandomValues(b); const s = [...b].filter(x => x < 248).slice(0, 20).map(x => A[x % 31]).join(''); if (s.length < 20) return tkKeyNew(); return s.match(/.{4}/g).join('-'); };
const tkKeyH = async s => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s.toLowerCase().replace(/[^a-z0-9]/g, ''))))].map(b => b.toString(16).padStart(2, '0')).join('');
async function tkKeySheet(nw) {
  const box = h => { const e = $('#tkKeyBox'); if (e) e.innerHTML = h; };
  openSheet(`${tkH('Museの専用の入口')}<p class="muted tkp0">特売を入れることだけができる入口です。この鍵では、予定や健康など、ほかの記録は読めません。</p><div id="tkKeyBox" role="status"><p class="muted">確かめています…</p></div>`);
  if (!pass) { box('<p class="tkmsg">先にMY HOMEにログインしてください。</p>'); return; }
  if (nw) { box(`<div class="tkex"><b id="tkKeyV">${esc(nw)}</b></div><p class="tkmsg">この鍵が見られるのは今だけです。Museのブラウザで ${TK_KEYU} を開き、「Take control」で交代して、自分で入れてください。Museへの文には書きません。</p><div class="row"><button class="btn pri" data-act="tkKeyCp">鍵をコピー</button><button class="btn" data-close>閉じる</button></div>`); return; }
  let d; try { d = await api('dealKeyInfo'); } catch (e) { box(/unknown action/.test(e.message) ? '<p class="tkmsg">サーバー（Apps Script）がまだ前の版です。PCで gas\\deploy.ps1 を動かすと使えるようになります。それまでは今の受け取り画面がそのまま使えます。</p>' : `<p class="tkmsg">確かめられませんでした（${esc(e.message)}）</p>`); return; }
  const tm = t => new Date(t).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  box(d.on ? `<p class="tkp1">鍵は使えます（${esc(tm(d.at))}に作成${d.last ? `・最後に使ったのは${esc(tm(d.last))}` : '・まだ使われていません'}）。</p><div class="row"><button class="btn" data-act="tkKeyMk" data-re="1">作り直す</button><button class="btn del" data-act="tkKeyDel">取り消す</button></div><p class="muted tkp0" style="margin-top:12px">作り直すか取り消すと、前の鍵はすぐ使えなくなります。</p>` : `<p class="tkp1">まだ鍵がありません。</p><div class="row"><button class="btn pri" data-act="tkKeyMk">鍵を作る</button></div>`);
}

/* ----- 特売の食材で作れる料理 ----- */
const TK_RSKIP = ['r02', 'r05', 'r08', 'r09', 'r10', 'r11', 'r12', 'r13', 'r15'];   // 献立の料理と同じもの・副菜や汁物だけのもの
function tkCands() {
  const L = []; WEEK_PLANS.forEach((p, k) => p.meals.forEach((m, j) => { if (tkLeft(m)) return; L.push({ key: `plan:${k}:${j}`, o: { src: 'plan', k, j }, m, src: p, min: Math.max(...(m.rs || []).map(x => MEAL_RECIPES[x].min)) }); }));
  museRecipes().forEach(r => L.push({ key: 'stock:' + r.id, o: { src: 'stock', rid: r.id }, m: { dish: [r.name], rid: r.id, q: r.name }, min: rcpMin(r), tag: 'ストック' }));
  RECIPES.filter(r => !TK_RSKIP.includes(r.id)).forEach(r => L.push({ key: 'rcp:' + r.id, o: { src: 'rcp', rid: r.id }, m: { dish: [r.name], r: r.id, q: r.name }, min: r.min, tag: 'レシピ' }));
  return L;
}
const tkCand = key => tkCands().find(c => c.key === key);
function tkSug(ws) {
  const G = new Map(tkGroups(tkDay(ws)).map(g => [g.k, g])); if (!G.size) return [];
  const pl = planOf(ws), nx = planOf(addD(ws, 7)), at = (P, c) => P.meals.find(m => m.dish[0] === c.m.dish[0]);
  return tkCands().map(c => { const ks = [...new Set(tkNeeds(c.m, c.src).buy.map(b => b.k))], hit = ks.filter(k => G.has(k)).map(k => G.get(k)); return { ...c, hit, sc: hit.reduce((a, g) => a + (tkCat(g.nm) === '肉・魚' ? 4 : 1), 0), rest: ks.length - hit.length, in: at(pl, c), next: at(nx, c) }; })
    .filter(c => c.sc).sort((a, b) => !!a.in - !!b.in || b.sc - a.sc || a.rest - b.rest || (a.min || 99) - (b.min || 99));
}
/* 入れ替えられない食事の理由（なければ空） */
function tkLock(ws, i, pl = planOf(ws)) {
  const m = pl.meals[i]; if (addD(ws, m.d) < today()) return '過ぎた日'; if (mealDone(ws, i)) return '作った';
  const ch = pl.meals.find((x, j) => j !== i && (m.rs || []).includes(tkLeft(x))); return ch ? `残りを${WD[ch.d]}曜の「${ch.dish[0].replace(/（.*/, '')}」で使う` : '';
}

/* ----- 画面 ----- */
const tkH = t => `<h2>${t}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>`;
const tkTok = n => 'https://tokubai.co.jp/search?bargain_keyword=' + encodeURIComponent(n).replace(/%20/g, '+');
const tkShops = () => recs('food').filter(r => r.t === 'tks').sort((a, b) => (a.at || 0) - (b.at || 0));
/* トクバイの店のページ：/shops/店の番号 は、トクバイがiPhoneアプリで開くと公開している形。アプリがなければ同じ店のページがブラウザで出る。検索のページとShufoo!には、この形がない */
const tkPg = u => { const m = /^https:\/\/(?:www\.)?tokubai\.co\.jp\/[^\/?#]+\/(\d{1,12})\/?(?:[?#].*)?$/.exec(safeUrl(u)); return m ? 'https://tokubai.co.jp/shops/' + m[1] : safeUrl(u); };
const tkPgA = u => { const p = tkPg(u), a = /^https:\/\/tokubai\.co\.jp\/shops\/\d+$/.test(p); return a && typeof reqIos === 'function' && reqIos() ? `<a class="btn sm" href="${esc(p)}" rel="noopener">店のページ${IC.ext}</a>` : tkOut(p, '店のページ'); };
const tkOut = (u, t, c = 'btn sm') => `<a class="${c}" href="${esc(u)}" target="_blank" rel="noopener">${t}${IC.ext}</a>`;
function tkRow(x) {
  const r = x.r; return `<button class="tkr" data-act="tkEdit" data-id="${esc(r.id)}"><span class="tkm"><b>${esc(r.shop || '店は未入力')}</b><small>${esc(r.nm)}${r.me ? '・' + esc(r.me) : ''}</small></span><span class="tkp"><b class="num${r.pr == null ? ' no' : ''}">${esc(tkPx(r))}</b><small>${esc(r.un || '単位なし')}・${esc(tkTill(r))}</small>${x.per ? `<small>${x.per}</small>` : ''}</span>${x.b ? `<i class="tkbst">${IC.check}${x.b}</i>` : ''}</button>`;
}
function tkListHtml() {
  const G = tkGroups(today()); if (!G.length) return '';
  return `<div class="sec"><h3>特売の食材（${G.length}）</h3><span class="muted">押すと直せます</span></div><div class="tkl">${G.map(g => { const c = tkCmp(g.xs); return `<div class="card tkg"><div class="tkh"><b>${esc(g.nm)}</b><span class="muted">${g.xs.length > 1 ? `${g.xs.length}件を比べる` : '1件'}</span></div>${c.xs.map(tkRow).join('')}${c.mix ? `<p class="tkmix">単位や税の書き方が違う（または書いていない）ので、全部をまとめては比べられません。</p>` : ''}</div>`; }).join('')}</div>`;
}
function tkSugHtml() {
  const ws = viewWs(), now = !S.foodWk, L = tkSug(ws), n = S.tkAll ? L.length : 6, sw = (planOf(ws).sw || []);
  const seg = `<div class="seg tkseg">${[[0, '今週'], [1, '来週']].map(([k, l]) => `<button data-act="foodWk" data-v="${k}" class="${(S.foodWk || 0) === k ? 'on' : ''}">${l}の献立（${mdS(addD(weekStart(), k * 7))}〜）</button>`).join('')}</div>`;
  const lost = tkLive(today()).length - tkLive(tkDay(ws)).length;
  return `<div class="sec" id="tkSug"><h3>${IC.chef}特売で作れる料理</h3>${L.length ? `<span class="muted">${L.length}品</span>` : ''}</div>${seg}
  ${tkSwHtml(ws)}
  ${lost > 0 ? `<p class="muted tkn">買い出しの日（${md(ws)}）までに終わる特売 ${lost}件は、ここでは使っていません。</p>` : ''}
  ${L.length ? `<div class="tkl">${L.slice(0, n).map(c => `<div class="card tkc"><div class="pad"><h4>${c.m.dish.map(esc).join('<br>')}</h4>
    <div class="row tkt">${c.min ? `<span class="tag">約${c.min}分</span>` : ''}${c.tag ? `<span class="tag">${c.tag}</span>` : ''}${c.in ? `<span class="tag pl">${now ? '今週' : '来週'}の${WD[c.in.d]}曜の${c.in.t}にある</span>` : ''}${c.next ? '<span class="tag">次の週の献立にもある</span>' : ''}</div>
    <div class="tkhit">${c.hit.map(g => { const x = tkCmp(g.xs), r = x.xs[0].r; return `<div><i class="tag sale">特売</i><span><b>${esc(g.nm)}</b> ${esc(r.shop || '店は未入力')} ${esc(tkPx(r) + tkUn(r))}${g.xs.length > 1 ? `<small class="muted">${x.mix ? ` ほか${g.xs.length - 1}件（比べられない）` : ` ほか${g.xs.length - 1}件`}</small>` : ''}</span></div>`; }).join('')}</div>
    <div class="row tkbt"><button class="btn sm" data-act="tkHow" data-k="${esc(c.key)}">${IC.chef}作り方</button>${c.in ? '' : `<button class="btn sm pri" data-act="tkPick" data-k="${esc(c.key)}">この週の献立に入れる</button>`}</div></div></div>`).join('')}</div>${L.length > n ? `<div class="tkmore"><button class="btn" data-act="tkMore">ほかの${L.length - n}品も見る</button></div>` : ''}`
    : `<div class="card"><div class="empty">${tkLive(today()).length ? 'いまの特売の食材を使う料理は、献立・レシピ・ストックに見つかりませんでした。' : '特売を入れると、その食材で作れる料理がここに出ます。'}</div></div>`}`;
}
function tkSwHtml(ws) {
  const pl = planOf(ws), b = WEEK_PLANS[planNo(ws)]; if (!pl.sw) return '';
  return `<div class="card tkswc">${pl.sw.map(i => { const m = pl.meals[i]; return `<div class="tksw"><span><b>${WD[m.d]}曜の${m.t}：${esc(m.dish[0])}</b><small>元は「${esc(b.meals[i].dish[0])}」</small></span><button class="btn sm" data-act="tkUndo" data-ws="${ws}" data-i="${i}">元に戻す</button></div>`; }).join('')}</div>`;
}
function tkShopHtml() {
  const L = tkShops(), N = S.tkNr || {}, has = n => L.some(s => norm(s.nm) === norm(n));
  const near = N.busy ? '<div class="empty">近くのスーパーを探しています…</div>' : N.err ? `<div class="tkerr"><b>${esc(N.err)}</b>${tkStaSel()}</div>`
    : N.xs ? `<div class="bg2">${esc(N.lab)}から近い順（${N.r / 1000}km以内・${N.xs.length}件）</div>${N.xs.length ? N.xs.slice(0, S.tkNrAll ? 60 : 8).map(x => `<div class="tkst"><span class="tkm"><b>${esc(x.nm)}</b><small>約${x.km < .975 ? Math.max(50, Math.round(x.km * 20) * 50) + 'm' : x.km.toFixed(1) + 'km'}</small></span><span class="tksb">${tkOut(tkTok(x.q), 'トクバイで探す')}${has(x.nm) ? '<span class="tag pl">いつもの店</span>' : `<button class="btn sm pri" data-act="tkFav" data-n="${esc(x.nm)}" data-q="${esc(x.q)}">いつもの店にする</button>`}</span></div>`).join('') : '<div class="empty">この範囲には見つかりませんでした</div>'}
      <div class="tkst row">${N.xs.length > 8 && !S.tkNrAll ? `<button class="btn sm" data-act="tkNrAll">ほかの${N.xs.length - 8}件も見る</button>` : ''}${N.r < 8000 ? '<button class="btn sm" data-act="tkWide">8kmまで広げる</button>' : ''}${tkOut(`https://www.shufoo.net/pntweb/shopListMap/${N.lng}/${N.lat}/?type=all`, 'Shufoo!の地図で見る')}<button class="lnk" data-act="tkNrX">閉じる</button></div>
      <p class="tkmix">店の情報は <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap の協力者</a>。載っていない店や、もう閉まった店もあります（ドラッグストアは出していません）。「Shufoo!の地図で見る」を押すと、同じ約1kmに丸めた位置がShufoo!にも伝わります。</p>` : '';
  return `<div class="sec"><h3>${IC.pin}いつもの店</h3><button class="lnk" data-act="tkShopEd">店を手で足す</button></div>
  <div class="card">${L.map(s => `<div class="tkst"><span class="tkm"><b>${esc(s.nm)}</b>${s.url ? '' : '<small>トクバイで店名を探します</small>'}</span><span class="tksb">${safeUrl(s.url) ? tkPgA(s.url) : tkOut(tkTok(s.q || s.nm), 'トクバイで探す')}<button class="icb" data-act="tkShopEd" data-id="${esc(s.id)}" aria-label="${esc(s.nm)}を直す">${IC.edit}</button></span></div>`).join('') || (N.xs || N.busy ? '' : '<div class="empty">よく行くスーパーを入れておくと、チラシをすぐ開けます</div>')}
    <div class="tkst row"><button class="btn pri" data-act="tkNear">${IC.nav}現在地から近くのスーパーを探す</button><p class="tknt">押したときだけ、約1kmに丸めたおおまかな位置だけを、OpenStreetMapのデータを使う外部の検索サーバー（ovp.dresel.systems、つながらないときは overpass.private.coffee）に送ります。くわしい現在地は、近い順に並べるためにこの端末の中だけで使い、どこにも残しません。</p></div>${near}
    <div class="tkst row">${tkOut('https://tokubai.co.jp/search_index', 'トクバイで見る')}${tkOut('https://www.shufoo.net/', 'Shufoo!で探す')}</div>
    <div class="tkst row"><button class="btn sm" data-act="tkKey">Museの専用の入口</button>${(get('food', 'cfg:tkmon') || {}).off ? '<button class="btn sm" data-act="tkMonOn">入らない朝の知らせを戻す</button>' : ''}</div></div>`;
}
const tkStaSel = () => `<label class="f"><span>駅の近くで探す</span><select data-tksta><option value="">駅を選ぶ</option>${Object.keys(STA).map(n => `<option>${esc(n)}</option>`).join('')}</select></label>`;
function tkView() {
  const n = tkLive(today()).length, old = tkAll().filter(r => tkOver(r)).sort((a, b) => (b.until || '').localeCompare(a.until || '')), g = tkGroups(today()).length;
  const top = `<div class="hero2"><div class="l">特売から決める</div><h2>${n ? `特売 ${n}件・食材 ${g}つ` : '今週の特売を入れる'}</h2><p class="tklead">${n ? '下の「特売で作れる料理」から選ぶと、献立と買い物リストに入ります。' : '店のチラシを見て、安い食材を入れると、作れる料理が出ます。'}</p>
    <div class="row"><button class="btn lime" data-act="tkPaste">${IC.list}まとめて貼る</button><button class="btn" data-act="tkEdit">${IC.plus}1品ずつ入れる</button></div></div>`;
  const oldH = old.length ? `<details class="madds"><summary>終わった特売 ${old.length}件</summary><div class="card tkold">${old.slice(0, 40).map(r => tkRow({ r, b: '', per: '' })).join('')}<div class="tkst row"><button class="btn sm del" data-act="tkClr">終わった特売を消す</button></div></div></details>` : '';
  return top + (n ? tkSugHtml() + tkListHtml() + tkShopHtml() : tkShopHtml() + tkSugHtml()) + oldH;
}
/* 買い物リストの上に出す入口 */
function tkEntry(ws) {
  const n = tkLive(tkDay(ws)).length, pl = planOf(ws), h = n ? new Set(pl.shop.flatMap(([, xs]) => xs.filter(Boolean).map(x => tkKey(ingParse(x.x || x).name)))) : 0, c = n ? tkGroups(tkDay(ws)).filter(g => h.has(g.k)).length : 0;
  return `<button class="tkent" data-act="tkTab">${IC.bag}<span><b>今週の特売${n ? ` ${n}件` : ''}</b><small>${n ? (c ? `買い物リストの材料のうち ${c}つが特売です` : '特売の食材で作れる料理を選べます') : '安い食材を入れて、献立を決められます'}</small></span>${IC.right}</button>`;
}
/* 土曜・日曜のホーム（「今週のまとめ」のところ）に出す入口 */
function tkHome() {
  const d = pd(today()).getDay(); if (d !== 0 && d !== 6) return ''; const G = tkGroups(d ? addD(today(), 1) : today());
  return `<button class="rvs tkhm" data-ht="home" data-act="tkOpen">${IC.bag}<span><b>今週の特売から献立を決める</b><span class="muted">${G.length ? `安い食材：${G.slice(0, 4).map(g => esc(g.nm)).join('・')}${G.length > 4 ? ' ほか' : ''}` : `${d ? '明日' : '今日'}の買い出しの前に、安い食材を見る`}</span></span>${IC.right}</button>`;
}

/* ----- 入れる・直す ----- */
const TK_EX = '店｜品名｜値段｜単位｜いつまで';
function tkPasteSheet() {
  const v = S.tkTx != null ? S.tkTx : '';
  openSheet(`${tkH('特売をまとめて貼る')}<p class="muted tkp0">1行に1品です。足りない項目は空けておけます。</p><div class="tkex"><b>${TK_EX}</b><br>見本スーパー｜豚こま切れ肉｜98円（税抜）｜100g｜12/31<br>見本スーパー｜キャベツ｜158円（税込）｜1玉｜</div>
  <label class="f"><span>ここに貼る</span><textarea id="tkTx" rows="8" data-tktx placeholder="${TK_EX}">${esc(v)}</textarea></label><p id="tkMsg" class="tkmsg" role="status"></p>
  <div class="row"><button class="btn pri" data-act="tkRead">${IC.check}入れる</button><button class="btn" data-act="tkAsk">${IC.copy || IC.list}Duetへの頼み方をコピー</button></div>
  <p class="muted tkp0" style="margin-top:12px">チラシの画像かトクバイのページをDuetに送ると、この形の文にして返せます。</p>`);
}
const TK_ASKTX = `このチラシ（またはページ）から、食材の特売を次の形で書き出してください。1行に1品、見出しなしでお願いします。\n${TK_EX}\n・値段には「税込」か「税抜」も付けてください。\n・単位は「100g」「1パック（300g）」「10個」のように、量が分かるように書いてください。\n・読み取れない項目は空けたままにして、推測で埋めないでください。`;
function tkEditSheet(id) {
  const r = id ? get('food', id) || {} : { shop: S.tkSh || '', dt: S.tkDt || '', until: S.tkDt || '', tax: 'in' }, names = [...new Set([...tkShops().map(s => s.nm), ...tkAll().map(x => x.shop)].filter(Boolean))], ks = [...new Set([...Object.keys(TK_U), ...TK_PAT.map(x => x[1])])].sort((a, b) => a.localeCompare(b, 'ja'));
  openSheet(`${tkH(id ? '特売を直す' : '特売を1品入れる')}<datalist id="tkSl">${names.map(n => `<option value="${esc(n)}">`).join('')}</datalist>
  <label class="f"><span>品名</span><input id="tkNm" maxlength="60" value="${esc(r.nm || '')}" placeholder="例 豚こま切れ肉"></label><label class="f"><span>店</span><input id="tkSh" list="tkSl" maxlength="60" value="${esc(r.shop || '')}" placeholder="例 見本スーパー"></label>
  <div class="tk2"><label class="f"><span>値段（円）</span><input id="tkPr" inputmode="decimal" maxlength="20" value="${esc(r.pr != null ? r.pr : r.px || '')}" placeholder="98"></label><label class="f"><span>税</span><select id="tkTa">${[['in', '税込'], ['ex', '税抜'], ['', '分からない']].map(([v, l]) => `<option value="${v}" ${(r.tax || '') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
  <label class="f"><span>単位</span><input id="tkUn" maxlength="40" value="${esc(r.un || '')}" placeholder="100g、1玉、10個"></label><label class="f"><span>いつまで</span><input id="tkDt" type="date" value="${esc(r.until || '')}"></label></div>
  ${id ? `<label class="f"><span>どの食材として比べるか</span><select id="tkG"><option value="">自動（${esc(tkIng(r.nm))}）</option>${ks.map(k => `<option ${r.g === k ? 'selected' : ''}>${esc(k)}</option>`).join('')}</select></label>` : ''}
  <p id="tkMsg" class="tkmsg" role="status"></p><div class="row"><button class="btn pri" data-act="tkOk" data-id="${esc(id || '')}">${IC.check}保存</button>${id ? `<button class="btn del" data-act="tkDel" data-id="${esc(id)}">消す</button>` : '<button class="btn" data-act="tkOk" data-more="1">保存して次の品へ</button>'}</div>`);
}
function tkShopSheet(id) {
  const s = id ? get('food', id) || {} : {};
  openSheet(`${tkH(id ? 'いつもの店を直す' : 'いつもの店を足す')}<label class="f"><span>店の名前</span><input id="tkSn" maxlength="60" value="${esc(s.nm || '')}" placeholder="例 見本スーパー 駅前店"></label><label class="f"><span>店のページのアドレス（なくてもよい）</span><input id="tkSu" inputmode="url" maxlength="400" value="${esc(s.url || '')}" placeholder="https://"></label>
  <p class="muted tkp0">アドレスを入れると、その店のチラシをすぐ開けます。空なら、トクバイで店の名前を探します。</p><div class="row"><button class="btn pri" data-act="tkShopOk" data-id="${esc(id || '')}">${IC.check}保存</button>${id ? `<button class="btn del" data-act="tkShopDel" data-id="${esc(id)}">消す</button>` : ''}</div>`);
}
function tkPickSheet(key) {
  const c = tkCand(key); if (!c) return; const ws = viewWs(), pl = planOf(ws), G = new Set(tkGroups(tkDay(ws)).map(g => g.k)), nd = tkNeeds(c.m, c.src), B = busyDin(ws, pl);
  openSheet(`${tkH('どの日と入れ替えますか')}<p class="tkp1"><b>${esc(c.m.dish[0])}</b>を、${S.foodWk ? '来週' : '今週'}（${md(ws)}〜）の献立に入れます。あとで元に戻せます。</p>
  <div class="card" style="margin:0">${pl.meals.map((m, i) => { const l = tkLock(ws, i, pl), hs = tkNeeds(m, m.sw ? m.from : WEEK_PLANS[planNo(ws)]).buy.filter(b => G.has(b.k)), bz = B.find(b => b.m === m); return `<button class="tksl" data-act="tkPut" data-k="${esc(key)}" data-i="${i}" ${l ? 'disabled' : ''}><span class="mt ${m.t === '昼' ? 'lu' : 'di'}">${WD[m.d]}${m.t}</span><span class="tkm"><b>${esc(m.dish[0])}</b><small>${esc([l || (hs.length ? `特売の${[...new Set(hs.map(b => b.nm))].join('・')}を使う` : '特売の食材なし'), bz ? `夜は予定あり（${bz.o.slice(0, 12)}）` : ''].filter(Boolean).join('・'))}</small></span>${l ? '' : IC.right}</button>`; }).join('')}</div>
  <p class="muted tkp0" style="margin-top:12px">買う材料：${esc([...new Set(nd.buy.map(b => b.lab))].join('・') || 'なし（材料が登録されていません）')}${nd.seas.length || nd.pan.length ? `<br>家にあるか確認：${esc([...nd.seas, ...nd.pan].join('・'))}` : ''}</p>`);
}
function tkHow(key) {
  const c = tkCand(key); if (!c) return; if (c.o.src === 'stock') return stockSheet(c.o.rid);
  if (c.m.rs) openSheet(`${tkH('作り方')}<div class="msheet">${c.m.rs.map(k => mealRecipeHtml(k, [])).join('')}</div>`);
  else { const r = RECIPES.find(x => x.id === c.o.rid); openSheet(`${tkH(esc(r.name))}<div class="msheet"><div class="mh">材料（1人分）</div><p>${esc(r.ing)}</p><div class="mh">作り方</div><ol class="ms">${r.steps.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol></div>`); }
}

/* ----- 近くのスーパー（OpenStreetMap の Overpass API。鍵なし・個人の小さな利用。1回押すごとに1回だけ聞く） ----- */
const TK_EP = ['https://ovp.dresel.systems/api-as/interpreter', 'https://overpass.private.coffee/api/interpreter'];
const tkRe = () => { if (route() === 'food' && S.foodTab === 'deal') render(); };
async function tkOsm(la, ln, r) {
  const q = `[out:json][timeout:15];nwr(around:${r},${la},${ln})[shop=supermarket];out tags center 200;`; let er;
  for (const u of TK_EP) { const ac = new AbortController(), t = setTimeout(() => ac.abort(), 18000);
    try { const x = await fetch(u, { method: 'POST', body: new URLSearchParams({ data: q }), signal: ac.signal }); if (!x.ok) throw new Error('HTTP ' + x.status); const j = await x.json(); if (!Array.isArray(j.elements) || (/error|timed out/i.test(j.remark || '') && !j.elements.length)) throw new Error('empty'); return j.elements; } catch (e) { er = e; } finally { clearTimeout(t); } }
  throw er;
}
function tkNearList(els, la, ln) {
  const L = els.map(e => { const t = e.tags || {}, p = e.center || e, b = String(t.name || t['name:ja'] || t.brand || '').trim(), br = String(t.branch || '').trim(); return { nm: tkCell(br && !b.includes(br) ? `${b} ${br}` : b), la: +p.lat, ln: +p.lon }; }).filter(x => x.nm && x.la && x.ln && !/フードコート|薬局|薬品|ドラッグ|ウエルシア/.test(x.nm)).map(x => ({ nm: x.nm, km: geoKm(la, ln, x.la, x.ln), la: x.la, ln: x.ln })).sort((a, b) => a.km - b.km);
  const out = []; L.forEach(x => { if (!out.some(y => norm(y.nm) === norm(x.nm) && geoKm(x.la, x.ln, y.la, y.ln) < .3)) out.push(x); }); return out.map(({ nm, km, la, ln }) => { const s = geoNear(la, ln); return { nm, km, q: /店$/.test(nm) || !s || s.d > 8 ? nm : `${nm} ${s.n}` }; });   // 支店名のない店は、いちばん近い駅の名前を添えてトクバイで探す（店名だけでは全国の店が出る）
}
async function tkFind(la, ln, lab, r) {
  const k = S.tkNk = (S.tkNk || 0) + 1, lat = +(+la).toFixed(2), lng = +(+ln).toFixed(2);   // 外へ出すのは約1kmに丸めた位置だけ。本当の位置（la・ln）は、この中で距離を計算したら捨てる
  S.tkNrAll = 0; S.tkNr = { busy: 1 }; tkRe();
  try { const xs = tkNearList(await tkOsm(lat, lng, r + 800), la, ln).filter(x => x.km <= r / 1000); if (S.tkNk === k) S.tkNr = { xs, lab, r, lat, lng }; }
  catch (e) { if (S.tkNk === k) S.tkNr = { err: navigator.onLine === false ? 'インターネットにつながっていません' : '店を探すサーバーが混んでいるようです。少し待って、もう一度押してください', lat, lng, lab }; }
  if (S.tkNk === k) tkRe();
}
function tkNear(r = 3000) {
  if (!navigator.geolocation) { S.tkNr = { err: 'この端末では現在地を使えません' }; tkRe(); return; }
  const k = S.tkNk = (S.tkNk || 0) + 1; S.tkNr = { busy: 1 }; tkRe();
  navigator.geolocation.getCurrentPosition(p => { if (S.tkNk === k) tkFind(p.coords.latitude, p.coords.longitude, '現在地', r); }, e => { if (S.tkNk !== k) return; S.tkNr = { err: e && e.code === 1 ? '現在地が許可されていません。設定で許可するか、下で駅を選んでください' : '現在地を取れませんでした。もう一度押すか、下で駅を選んでください' }; tkRe(); }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 });
}

/* app.js の起動の直前に1回だけ呼ぶ */
function tkInit() {
  const add = o => { S.tkSh = o.shop; S.tkDt = o.until; };
  setInterval(() => { if (route() === 'home' && !!tkMon() !== !!$('.tkmon')) bgRender(); }, 20000);   // 9時になったとき・同期で入ったとき
  Object.assign(ACT, {
    tkBy: a => { localStorage.setItem('hm_buyby', a.dataset.v === 'cat' ? 'cat' : 'shop'); render(); },
    tkMonOpen: () => tkMonSheet(), tkMonPaste: () => { closeSheet(); S.foodTab = 'deal'; go('food'); setTimeout(tkPasteSheet, 60); },
    tkMonX: () => { localStorage.setItem('hm_tkmon', today()); closeSheet(); render(); }, tkMonOff: () => { put('food', { id: 'cfg:tkmon', t: 'cfg', off: 1 }); closeSheet(); render(); toast('やめました。料理の「今週の特売」の下から戻せます'); }, tkMonOn: () => { put('food', { id: 'cfg:tkmon', t: 'cfg', off: 0 }); render(); toast('入らなかった朝だけ知らせます'); },
    tkKey: () => tkKeySheet(), tkKeyMk: async a => { if (a.dataset.re && !confirm('前の鍵は使えなくなります。作り直しますか？')) return; a.disabled = true; const k = tkKeyNew(); try { await api('dealKeySet', { h: await tkKeyH(k) }); tkKeySheet(k); } catch (e) { a.disabled = false; toast('作れませんでした：' + e.message); } },
    tkKeyCp: () => { const no = () => toast('コピーできませんでした。長押しで選んでください'); try { navigator.clipboard.writeText($('#tkKeyV').textContent).then(() => toast('コピーしました'), no); } catch (e) { no(); } },
    tkKeyDel: async () => { if (!confirm('鍵を取り消しますか？Museは特売を入れられなくなります。')) return; try { await api('dealKeyDel'); tkKeySheet(); toast('取り消しました'); } catch (e) { toast('取り消せませんでした：' + e.message); } },
    tkTab: () => { S.foodTab = 'deal'; render(); window.scrollTo(0, 0); },
    tkOpen: () => { S.foodTab = 'deal'; S.foodWk = pd(today()).getDay() === 0 ? 0 : 1; go('food'); },
    tkPaste: () => tkPasteSheet(), tkEdit: a => tkEditSheet(a.dataset.id || ''), tkMore: () => { S.tkAll = 1; render(); }, tkHow: a => tkHow(a.dataset.k), tkPick: a => tkPickSheet(a.dataset.k),
    tkRead: () => { const e = $('#tkTx'), m = $('#tkMsg'), v = e.value; if (!v.trim()) { m.textContent = '特売の文を貼ってください'; e.focus(); return; }
      const { ok, ng } = tkParse(v), s = tkSave(ok); S.tkTx = ng.length ? ng.join('\n') : null; const no = ok.filter(r => r.pr == null).length, sh = ok.filter(r => !r.shop).length;
      const t = `${s.n}件入れました${s.u ? `（${s.u}件は書き直し）` : ''}`; render();
      if (!ng.length) { closeSheet(); toast(t + (no ? `。値段のない品が${no}件あります` : sh ? `。店のない品が${sh}件あります` : '')); return; }
      e.value = S.tkTx; m.textContent = `${ok.length ? t + '。' : ''}${ng.length}行は読めませんでした。「｜」で区切って直し、もう一度押してください。`; },
    tkAsk: () => { const no = () => toast('コピーできませんでした'); try { navigator.clipboard.writeText(TK_ASKTX).then(() => toast('コピーしました。画像といっしょにDuetに送ってください'), no); } catch (e) { no(); } },
    tkOk: a => { const v = s => $(s).value.trim(), id = a.dataset.id, nm = v('#tkNm'); if (!nm) { $('#tkMsg').textContent = '品名を入れてください'; $('#tkNm').focus(); return; }
      const old = id ? get('food', id) || {} : {}, p = tkPrice(v('#tkPr')), dt = v('#tkDt'), o = { t: 'tk', nm: tkCell(nm), shop: tkCell(v('#tkSh')), px: tkCell(v('#tkPr')), pr: p.pr, tax: v('#tkTa'), un: tkCell(v('#tkUn')), dt, until: dt, from: old.until === dt ? old.from || '' : '', me: old.me || '', g: $('#tkG') ? $('#tkG').value : '' };
      if (id) put('food', { ...old, ...o, id, fix: 1, gone: '' }); else tkSave([o]); add(o); render(); if (a.dataset.more) { tkEditSheet(''); toast(`「${o.nm}」を入れました`); setTimeout(() => { const e = $('#tkNm'); if (e) e.focus(); }, 50); } else { closeSheet(); toast('保存しました'); } },
    tkDel: a => { const r = get('food', a.dataset.id); if (!r || !confirm(`「${r.nm}」を消しますか？`)) return; if (r.src === 'muse' && !tkOver(r)) put('food', { ...r, off: 1 }); else del('food', r.id); closeSheet(); render(); toast('消しました'); },
    tkClr: () => { const L = tkAll().filter(r => tkOver(r)); if (!L.length || !confirm(`終わった特売 ${L.length}件を消しますか？`)) return; L.forEach(r => del('food', r.id)); render(); toast('消しました'); },
    tkPut: a => { const c = tkCand(a.dataset.k), ws = viewWs(), i = +a.dataset.i; if (!c || tkLock(ws, i)) return; const m = planOf(ws).meals[i]; put('food', { id: `sw:${ws}:${i}`, t: 'sw', ...c.o, at: Date.now() }); closeSheet(); render(); toast(`${WD[m.d]}曜の${m.t}を「${c.m.dish[0].replace(/（.*/, '')}」にしました`); },
    tkUndo: a => { const ws = a.dataset.ws, i = +a.dataset.i, b = WEEK_PLANS[planNo(ws)].meals[i], pl = planOf(ws); if (mealDone(ws, i)) { toast('「作った」にした料理です。先に「作った」を外してください'); return; }
      const L = tkLeft(b); if (L && !pl.meals.some(m => (m.rs || []).includes(L))) { toast(`この料理は「${MEAL_RECIPES[L].name.replace(/（.*/, '')}」の残りで作ります。先にそちらを戻してください`); return; }
      const l = tkLock(ws, i, pl); if (l && l !== '過ぎた日') { toast(l + 'ので、先にそちらを戻してください'); return; } del('food', `sw:${ws}:${i}`); render(); toast(`${WD[b.d]}曜の${b.t}を「${b.dish[0].replace(/（.*/, '')}」に戻しました`); },
    tkNear: () => tkNear(), tkNrAll: () => { S.tkNrAll = 1; render(); }, tkNrX: () => { S.tkNr = null; S.tkNk = (S.tkNk || 0) + 1; render(); }, tkWide: () => { const N = S.tkNr || {}; if (N.lab === '現在地') tkNear(8000); else if (N.lab) { const s = STA[N.lab.replace(/駅$/, '')]; if (s) tkFind(s[0], s[1], N.lab, 8000); } },
    tkFav: a => { put('food', { id: uid('tks:'), t: 'tks', nm: a.dataset.n, q: a.dataset.q && a.dataset.q !== a.dataset.n ? a.dataset.q : '', url: '', at: Date.now() }); render(); toast(`「${a.dataset.n}」をいつもの店にしました`); },
    tkShopEd: a => tkShopSheet(a.dataset.id || ''),
    tkShopOk: a => { const nm = tkCell($('#tkSn').value), u = $('#tkSu').value.trim(), id = a.dataset.id; if (!nm) { toast('店の名前を入れてください'); $('#tkSn').focus(); return; } if (u && !safeUrl(u)) { toast('アドレスは https:// から入れてください'); $('#tkSu').focus(); return; } const o = id ? get('food', id) || {} : {}; put('food', { ...o, id: id || uid('tks:'), t: 'tks', nm, q: o.nm === nm ? o.q || '' : '', url: u, at: o.at || Date.now() }); closeSheet(); render(); toast('保存しました'); },
    tkShopDel: a => { const s = get('food', a.dataset.id); if (!s || !confirm(`「${s.nm}」をいつもの店から消しますか？`)) return; del('food', s.id); closeSheet(); render(); toast('消しました'); },
  });
  document.addEventListener('input', e => { if (e.target.dataset && e.target.dataset.tktx != null) S.tkTx = e.target.value; });   // 閉じても書きかけを残す
  document.addEventListener('change', e => { if (!e.target.dataset || e.target.dataset.tksta == null) return; const s = STA[e.target.value]; if (s) tkFind(s[0], s[1], e.target.value + '駅', 3000); });
}
