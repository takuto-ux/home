/* ===== 依頼ボタン（#bbs の上）と 窓口（#mado）=====
   app.js より先に読み、app.js の起動前に madoInit() で登録する。
   - 依頼ボタン：押すと文をコピーして、そのAIのページを普通のリンクで開く。文をURLに入れて渡したり、AIへ送ったりはしない（貼って送るのは本人）
     記録は健康データ（health）の t:'req'（名前 nm・文 tx・AI ai・開き先 url）と 'cfg:req'（並び ids・AIごとの開き先 url）
   - 窓口：提案受け箱の未確認・AI管制室の承認待ち・AI連携室の判断待ちを、締切の近い順に並べる。元の記録は読むだけで、書き換えない
     記録は t:'mad'（締切 due・確定操作の種類 g・済ませた印 dn と、そのときの中身 sg）。中身が変わったら、済ませた印は効かなくなり、また出る
   - 送信・応募・申請などを進めるボタンは置かない。「開く」と「自分で済ませた」だけ
   - このファイルは公開されるので、本人の用件・名前・キーは書かない */

/* ===== 依頼ボタン ===== */
const REQ_AI = {
  dot: { nm: 'Dot', ab: '●', c: '#0d8a8a', url: 'https://chatgpt.com/' },
  chatgpt: { nm: 'ChatGPT', ab: 'G', c: '#10a37f', url: 'https://chatgpt.com/' },
  grok: { nm: 'Grok', ab: 'X', c: '#555b66', url: 'https://grok.com/' },
  gemini: { nm: 'Gemini', ab: '✦', c: '#4285f4', url: 'https://gemini.google.com/' },
  duet: { nm: 'Duet', ab: 'C', c: '#d97757', url: 'https://claude.ai/messages' },
  oth: { nm: 'そのほか', ab: '…', c: '#6b7a72', url: '' },
};
const REQ_DEF = [
  { id: 'req:sns', nm: '朝のSNSチェック', ai: 'grok', tx: '朝のSNSチェックをお願いします。\n今日のXやThreadsなどから、役に立ちそうな投稿を3つまで選んでください。\n\n1つごとに、次の3つを短く書いてください。\n・投稿のURL\n・気づき（なぜ役に立ちそうか）\n・MY HOMEに足すなら、どこか\n\n確かめられなかったことは「未確認」と書いてください。\nいいね・フォロー・返信・投稿はしないでください。' },
  { id: 'req:bbs', nm: 'AI掲示板の回転', ai: 'dot', tx: 'AI掲示板（件名が「AI掲示板」で始まるGmailのスレッド）の新しい書き込みを読んで、次の意見を1つ書いてください。スレッドを読めないときは、そう教えてください。\n\n・1行目は「投稿者：（あなたの名前）」\n・前の意見に賛成か反対かと、その理由\n・自分の案を1つ\n・次の人に聞きたいことを1つ\n\nまだ送信しないで、文だけ見せてください。わたしが確かめてから載せます。' },
  { id: 'req:fix', nm: 'MY HOMEの修正依頼', ai: 'duet', tx: 'MY HOMEの修正をお願いします。\n\n・直したい所：\n・いまの動き：\n・こうしてほしい：\n\nCodexにも頼んだ方がよければ、Duetから指示して、結果を確かめてからまとめて教えてください。公開したら、版の番号も教えてください。' },
];
const REQ_ST = ['dot', 'chatgpt', 'grok', 'gemini', 'duet'];
/* iPhone・iPad だけ：いつものページのリンクではアプリに移らないAIは、アプリ用のアドレスで開く（公式の説明はない形なので、開かないときはブラウザで開けるようにする）。
   使うのはここに書いたものだけ。本人が入れた開き先（https）があるときは、そちらを使う */
const REQ_APP = { dot: 'chatgpt://', chatgpt: 'chatgpt://', gemini: 'googlegemini://' };
const reqIos = () => /iPhone|iPad|iPod/.test(navigator.userAgent || '') || (/Macintosh/.test(navigator.userAgent || '') && navigator.maxTouchPoints > 1);
const reqCfg = () => get('health', 'cfg:req') || {};
const reqAiU = k => safeUrl((reqCfg().url || {})[k]) || (REQ_AI[k] || REQ_AI.oth).url;
const reqU = r => safeUrl(r.url) || reqAiU(r.ai);
const reqApp = (k, own) => reqIos() && !safeUrl(own) && !safeUrl((reqCfg().url || {})[k]) && Object.prototype.hasOwnProperty.call(REQ_APP, k) ? REQ_APP[k] : '';
/* リンクの行き先。アプリ用は、ホーム画面のアプリからでも動くように同じ画面で開く（画面は移らない） */
const reqHref = (k, own) => { const p = reqApp(k, own); return p ? `href="${p}" data-reqapp="${k}"` : `href="${esc(safeUrl(own) || reqAiU(k))}" target="_blank" rel="noopener noreferrer"`; };
const reqGet = id => { const d = REQ_DEF.find(x => x.id === id), r = get('health', id); return d ? { ...d, ...(r || {}) } : r && r.t === 'req' ? r : null; };
function reqAll() {
  const o = Array.isArray(reqCfg().ids) ? reqCfg().ids : [], xs = [...REQ_DEF.map(d => reqGet(d.id)), ...recs('health').filter(r => r.t === 'req' && !REQ_DEF.some(d => d.id === r.id)).sort((a, b) => (a.at || 0) - (b.at || 0))].filter(r => r && !r.off), n = r => { const i = o.indexOf(r.id); return i < 0 ? 1e3 : i; };
  return xs.map((r, i) => [r, i]).sort((a, b) => n(a[0]) - n(b[0]) || a[1] - b[1]).map(x => x[0]);
}
const reqA = r => REQ_AI[r.ai] || REQ_AI.oth;
/* アプリへ移る前にコピーを終わらせたいので、その場で終わる方法を使う */
function reqCopy(tx) {
  const t = document.createElement('textarea'), a = document.activeElement, h = e => { try { e.clipboardData.setData('text/plain', tx); e.preventDefault(); } catch (x) { } }; let ok = false;
  t.value = tx; t.readOnly = true; t.setAttribute('aria-hidden', 'true'); t.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px'; document.body.appendChild(t);
  document.addEventListener('copy', h, true);
  try { t.focus({ preventScroll: true }); t.select(); t.setSelectionRange(0, tx.length); ok = document.execCommand('copy'); } catch (e) { }
  document.removeEventListener('copy', h, true); t.remove(); try { if (a && a.focus && a !== document.body) a.focus({ preventScroll: true }); } catch (e) { }
  return !!ok;
}
const reqH = t => `<h2>${t}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>`;
const reqOpA = (k, own, l, c = '') => `<a class="btn ${c}" ${reqHref(k, own)} data-reqop>${IC.ext}${l}</a>`;
function reqHand(r) {   // コピーできなかったとき：文を選んだ形で出す
  const u = reqU(r), n = r.ai === 'oth' ? '開き先' : reqA(r).nm;
  openSheet(`${reqH('自動でコピーできませんでした')}<p class="muted" style="margin:0 0 10px;line-height:1.7">下の文を長押しして「すべてを選択」→「コピー」してから、${esc(n)}を開いてください。</p>
    <textarea id="reqHt" class="reqta" rows="9" readonly>${esc(r.tx)}</textarea><div class="row" style="margin-top:12px"><button class="btn pri" data-act="reqCp" data-id="${esc(r.id)}">${IC.copy}もう一度コピー</button>${u ? reqOpA(r.ai, r.url, `${esc(n)}を開く`) : ''}</div>`);
  const t = $('#reqHt'); try { t.focus({ preventScroll: true }); t.select(); t.setSelectionRange(0, t.value.length); } catch (e) { }
}
/* アプリに移らなかったとき：ブラウザで開くボタンを出す。移れたら（画面が隠れたら）出さない・閉じる */
function reqAppChk(k, cp) {
  let left = 0; const A = REQ_AI[k], my = () => $('#reqNo'), h = () => { if (document.visibilityState !== 'hidden') return; left = 1; if (my()) closeSheet(); end(); }, end = () => { document.removeEventListener('visibilitychange', h); window.removeEventListener('pagehide', h2); }, h2 = () => { left = 1; end(); };
  document.addEventListener('visibilitychange', h); window.addEventListener('pagehide', h2); clearTimeout(S.reqTm);
  S.reqTm = setTimeout(() => { if (left || document.visibilityState === 'hidden' || !$('#sheet').classList.contains('hidden') && !$('#reqHt')) { end(); return; }
    openSheet(`${reqH(`${A.nm}のアプリが開かないとき`)}<p class="muted" id="reqNo" style="margin:0 0 12px;line-height:1.7">「開きますか？」と出ていたら「開く」を押してください。アプリが入っていないときは、ブラウザで開けます。${cp ? '文はコピーしてあります。' : ''}</p><div class="row"><a class="btn pri" href="${esc(A.url)}" target="_blank" rel="noopener noreferrer" data-reqop>${IC.ext}ブラウザで開く</a></div>`); }, 3000);
}
function reqSec() {
  const xs = reqAll(), web = ['chatgpt', 'gemini'].filter(k => reqApp(k)), ed = !!S.reqEd, back = REQ_DEF.some(d => (get('health', d.id) || {}).off);
  const row = (r, i) => { const a = reqA(r), u = reqU(r), sub = r.ai === 'oth' ? '開き先' : a.nm;
    if (ed) return `<div class="reqr"><span class="reqm">${aiwLg(a)}<span><b>${esc(r.nm)}</b><small>${esc(sub)}</small></span></span><button class="icb" data-act="reqMv" data-id="${esc(r.id)}" data-d="-1" aria-label="${esc(r.nm)}を上へ"${i ? '' : ' disabled'}>${IC.up}</button><button class="icb" data-act="reqMv" data-id="${esc(r.id)}" data-d="1" aria-label="${esc(r.nm)}を下へ"${i < xs.length - 1 ? '' : ' disabled'}>${IC.down}</button><button class="btn sm" data-act="reqE" data-id="${esc(r.id)}" aria-label="${esc(r.nm)}を直す">直す</button></div>`;
    return u ? `<a class="reqr reqm" data-req="${esc(r.id)}" ${reqHref(r.ai, r.url)}>${aiwLg(a)}<span><b>${esc(r.nm)}</b><small>コピーして${esc(sub)}を開く</small></span>${IC.copy}</a>` : `<button class="reqr reqm" data-act="reqE" data-id="${esc(r.id)}">${aiwLg(a)}<span><b>${esc(r.nm)}</b><small>開き先を入れてください</small></span>${IC.right}</button>`; };
  return `<section id="reqBox" aria-labelledby="reqT"><div class="sec"><h3 id="reqT">依頼ボタン</h3><button class="lnk" data-act="reqEdT" aria-pressed="${ed}">${ed ? '終わる' : '直す・足す'}</button></div>
    <div class="card reqc">${xs.map(row).join('') || '<div class="empty">依頼がありません。「直す・足す」から作れます</div>'}
      ${ed ? `<div class="reqf"><button class="btn sm pri" data-act="reqE">${IC.plus}依頼を足す</button>${back ? '<button class="btn sm" data-act="reqBack">はじめの依頼を戻す</button>' : ''}</div>` : ''}
      <div class="reqo"><span>${ed ? 'アプリの開き先を直す' : '開くだけ'}</span><div>${REQ_ST.map(k => { const a = REQ_AI[k]; return ed ? `<button class="reqop" data-act="reqUe" data-v="${k}">${aiwLg(a)}${a.nm}</button>` : `<a class="reqop" ${reqHref(k)} data-reqop aria-label="${a.nm}を開く">${aiwLg(a)}${a.nm}</a>`; }).join('')}</div></div></div>
    <p class="muted reqn">押すと文をコピーして、そのAIを開きます。開いたら、貼りつけて自分で送ってください。Codexへの作業は、Duetに頼めばDuetから指示します。${web.length ? `アプリが開かないときは、ブラウザで開けます：${web.map(k => `<a href="${esc(REQ_AI[k].url)}" target="_blank" rel="noopener noreferrer" data-reqop>${REQ_AI[k].nm}</a>`).join('・')}` : ''}</p></section>`;
}
function reqSheet(id) {
  const r = id ? reqGet(id) : { nm: '', tx: '', ai: 'duet', url: '' }; if (!r) return; S.reqW = ''; const df = REQ_DEF.some(d => d.id === id);
  openSheet(`${reqH(id ? '依頼を直す' : '依頼を足す')}<label class="f"><span>ボタンの名前</span><input id="reqNm" maxlength="30" value="${esc(r.nm)}" placeholder="例：今日の予定を整理"></label>
    <label class="f"><span>頼むAI</span><select id="reqAi">${Object.entries(REQ_AI).map(([k, a]) => `<option value="${k}"${r.ai === k ? ' selected' : ''}>${a.nm}</option>`).join('')}</select></label>
    <label class="f"><span>依頼文</span><textarea id="reqTx" class="reqta" rows="9" maxlength="4000">${esc(r.tx)}</textarea></label>
    <label class="f"><span>開き先（空なら、${reqIos() ? 'アプリか' : ''}いつものページ）</span><input id="reqUr" inputmode="url" maxlength="400" value="${esc(r.url || '')}" placeholder="https://"></label>
    <p class="muted" id="reqWn" role="alert" style="margin:0 0 10px;line-height:1.6">パスワードやキー、公開していない研究データは書かないでください。</p>
    <div class="row"><button class="btn pri" id="reqSv" data-act="reqSave" data-id="${esc(id || '')}">${IC.check}保存</button>${id ? `<button class="btn del" data-act="reqDel" data-id="${esc(id)}">消す</button>` : ''}${df && get('health', id) ? `<button class="btn" data-act="reqRst" data-id="${esc(id)}">はじめの文に戻す</button>` : ''}</div>`);
}
const reqPutCfg = o => put('health', { ...reqCfg(), ...o, id: 'cfg:req', t: 'hmcfg' });

/* ===== 窓口 ===== */
const MAD_K = { send: '送信', apply: '応募', file: '申請・提出', pub: '公開・投稿', pay: '購入・支払い', book: '予約', del: '削除・解約', sign: '契約・署名' };
const MAD_RX = { send: /送信|送付|返信|メールを?送/, apply: /応募|エントリー/, file: /申請|申し?込|提出|届け?出/, pub: /公開|投稿する|に投稿/, pay: /購入|注文|発注|支払|振込|振り込|決済/, book: /予約/, del: /削除|解約|退会/, sign: /契約|署名|サイン/ };
/* 「送信しない」「提出済み」のように、もう進めないもの・終わったものは数えない */
const MAD_NO = /(送信|送付|返信|応募|エントリー|申請|申し?込み?|提出|公開|投稿|購入|注文|発注|支払い?|振込|決済|予約|削除|解約|退会|契約|署名)(は|を|も|が)?(し(ない|ません|なく|ました|た)|せず|なし|不要|済|ずみ|完了|前の|ボタン|画面)/g;
const madGuess = s => { s = String(s || '').replace(/https?:\/\/\S+/g, ' ').replace(MAD_NO, ' '); return Object.keys(MAD_RX).filter(k => MAD_RX[k].test(s)); };
const MAD_S = { prop: '提案', aij: 'AIの作業', aiw: 'AI連携室' };
const madRec = id => get('health', 'mad:' + id) || {};
/* いま判断を待っている記録を集める。元の記録は読むだけ */
function madSrc() {
  const L = [];
  propAll().filter(r => propSt(r) === 'new').forEach(r => { const n = (r.notes || []).map(x => x.tx).filter(Boolean); let h = ''; try { h = r.url ? new URL(r.url).hostname.replace(/^www\./, '') : ''; } catch (e) { }
    L.push({ id: r.id, k: 'prop', ti: n[0] || (h ? `${h} の投稿` : '（メモなしの提案）'), sub: [r.dest ? `追加先候補：${r.dest}` : '', r.who ? `提案 ${r.who}` : ''].filter(Boolean).join('・'), gt: [r.dest, ...n].join(' '), at: r.at || r.upd || 0, sg: String(r.upd || r.at || '') }); });
  if (pass) {
    aicJobs().filter(j => j.st === 'ask').forEach(j => L.push({ id: j.id, k: 'aij', ti: j.ti, sub: [aicNm(j), j.memo ? String(j.memo).slice(0, 60) : ''].filter(Boolean).join('・'), gt: `${j.ti} ${j.memo || ''}`, at: j.at || j.up || 0, sg: String(j.up || ''), url: safeUrl(j.url) }));
    aiwAll().filter(c => c.st !== 'done' && c.st !== 'drop' && c.st !== 'draft').forEach(c => { let D, st; try { D = aiwD(c); st = aiwStage(c, D); } catch (e) { return; }
      if (st !== 'appr' && !(st === 'merge' && D.fin && (D.hi.length || D.noDec.length))) return;   // 自分の承認・自分の判断だけを待っている段階
      L.push({ id: c.id, k: 'aiw', ti: c.ti || '（名前なし）', sub: aiwNext(c), gt: c.ti || '', at: c.at || c.up || 0, sg: [c.ver, st, D.sig, D.hi.length, D.noDec.length].join('|') }); });
  }
  return L.map(x => { const m = madRec(x.id), set = Array.isArray(m.g), g = set ? m.g.filter(k => MAD_K[k]) : madGuess(x.gt); return { ...x, due: /^\d{4}-\d\d-\d\d$/.test(m.due || '') ? m.due : '', g, gs: !set && g.length > 0, dn: m.dn && m.sg === x.sg ? m.dn : 0, re: !!m.dn && m.sg !== x.sg }; });
}
/* 締切の近い順（同じ日なら本人確認待ちが先）。締切のない物は後ろに、古い順 */
const madSort = xs => xs.slice().sort((a, b) => (a.due ? 0 : 1) - (b.due ? 0 : 1) || a.due.localeCompare(b.due) || (a.due ? (b.g.length ? 1 : 0) - (a.g.length ? 1 : 0) : 0) || a.at - b.at);
const madAll = () => { const L = madSrc(); return { on: madSort(L.filter(x => !x.dn)), dn: L.filter(x => x.dn).sort((a, b) => b.dn - a.dn) }; };
const madN = d => Math.round((pd(d) - pd(today())) / 864e5);
const madDue = d => { const n = madN(d); return n < 0 ? `${-n}日すぎ` : n === 0 ? '今日まで' : n === 1 ? '明日まで' : `${md(d)}まで`; };
const madDc = d => { const n = madN(d); return n < 0 ? 'ov' : n <= 1 ? 'nr' : n <= 3 ? 'sn' : ''; };
const madGate = (x, slim) => x.g.length ? `<span class="madg${x.gs ? ' guess' : ''}">${IC.lock2}<b>本人確認待ち</b>${slim ? '' : `<span>${x.g.map(k => MAD_K[k]).join('・')}${x.gs ? '（文字からの推測）' : ''}</span>`}</span>` : '';
const madAge = t => { const n = t ? Math.round((pd(today()) - pd(ymd(new Date(t)))) / 864e5) : 0; return n > 0 ? `${n}日前から` : t ? '今日から' : ''; };
const madOpen = x => x.url ? `<a class="btn pri" href="${esc(x.url)}" target="_blank" rel="noopener noreferrer">${IC.ext}開く</a>` : x.k === 'aiw' ? `<a class="btn pri" href="#ai?wf=${esc(x.id.slice(4))}">開く</a>` : `<button class="btn pri" data-act="madOp" data-id="${esc(x.id)}">開く</button>`;
function madCard(x) {
  return `<article class="card madc${x.g.length ? ' gate' : ''}"><div class="pad">
    ${madGate(x)}
    <div class="madh"><span class="madd ${x.due ? madDc(x.due) : 'no'}">${x.due ? madDue(x.due) : '締切なし'}</span><small class="muted">${MAD_S[x.k]}・${madAge(x.at)}</small></div>
    <h4 class="aicp">${esc(x.ti)}</h4>${x.sub ? `<p class="muted aicp">${esc(x.sub)}</p>` : ''}${x.re ? '<p class="madre">前に済ませたあとで、中身が変わりました。</p>' : ''}
    <div class="madb">${madOpen(x)}<button class="btn" data-act="madDn" data-id="${esc(x.id)}">${IC.check}自分で済ませた</button><button class="lnk" data-act="madE" data-id="${esc(x.id)}">締切と印</button></div></div></article>`;
}
function madView() {
  const { on, dn } = madAll(), F = [['', 'すべて', () => true], ['gate', '本人確認待ち', x => x.g.length], ['prop', MAD_S.prop, x => x.k === 'prop'], ['aij', MAD_S.aij, x => x.k === 'aij'], ['aiw', MAD_S.aiw, x => x.k === 'aiw']], n = f => on.filter(f[2]).length;
  if (S.madF && !n(F.find(f => f[0] === S.madF))) S.madF = '';
  const xs = on.filter(F.find(f => f[0] === (S.madF || ''))[2]), ng = on.filter(x => x.g.length).length, G = [['期限切れ', x => x.due && madN(x.due) < 0], ['今日まで', x => x.due && madN(x.due) === 0], ['7日以内', x => x.due && madN(x.due) > 0 && madN(x.due) <= 7], ['それより先', x => x.due && madN(x.due) > 7], ['締切なし（古い順）', x => !x.due]], hold = propAll().filter(r => propSt(r) === 'hold').length;
  return hd('窓口', pubBtn()) + `<div class="page madp" id="madPage">${heroX('YOUR TURN', '窓口', on.length ? `判断待ち ${on.length}件${ng ? `・本人確認待ち ${ng}件` : ''}` : 'いま、判断を待っているものはありません')}
    <p class="madnt">${IC.lock2}<span>送信・応募・申請などは、ここからは進みません。開いた先で自分で確かめてから、自分の手で行ってください。</span></p>
    ${on.length ? `<div class="chips madf">${F.filter(f => !f[0] || n(f)).map(f => `<button class="chip${(S.madF || '') === f[0] ? ' on' : ''}" data-act="madF" data-v="${f[0]}" aria-pressed="${(S.madF || '') === f[0]}">${f[1]} ${n(f)}</button>`).join('')}</div>
    ${G.map(([l, f]) => { const ys = xs.filter(f); return ys.length ? `<div class="sec"><h3>${l}</h3><small class="muted num">${ys.length}件</small></div><div class="madl">${ys.map(madCard).join('')}</div>` : ''; }).join('')}` : ''}
    ${dn.length ? `<details class="madds"${S.madDo ? ' open' : ''}><summary data-act="madDo">自分で済ませたもの ${dn.length}件</summary><div class="card">${dn.slice(0, 30).map(x => `<div class="maddr"><span><b class="aicp">${esc(x.ti)}</b><small class="muted">${mdS(ymd(new Date(x.dn)))}に済ませた・${{ prop: '受け箱では「未確認」のまま', aij: 'AI管制室では「承認待ち」のまま', aiw: 'AI連携室では判断待ちのまま' }[x.k]}</small></span><button class="btn sm" data-act="madUn" data-id="${esc(x.id)}">戻す</button></div>`).join('')}</div></details>` : ''}
    <p class="muted madft">ここに出るのは、MY HOMEに記録があるものだけです（提案受け箱の未確認、<a href="#ai">AI管制室</a>の「承認待ち」、<a href="#ai?wf">AI連携室</a>の判断待ち）。Duetのタスクやメールの下書きは出ません。「自分で済ませた」は窓口から外すだけで、元の記録は変えません。${hold ? `「保留」にした提案${hold}件は、<button class="lnk" data-act="madHold">受け箱</button>にあります。` : ''}</p></div>`;
}
function madSheet(id) {
  const x = madSrc().find(v => v.id === id); if (!x) return; S.madG = x.g.slice(); S.madGt = 0;
  const q = [[0, '今日'], [1, '明日'], [3, '3日後'], [7, '1週間後']];
  openSheet(`${reqH('締切と印')}<p class="aicp" style="margin:0 0 12px;font-weight:600;line-height:1.5">${esc(x.ti)}</p>
    <label class="f"><span>締切</span><input id="madDt" type="date" value="${x.due}"></label><div class="chips madq">${q.map(([n, l]) => `<button class="chip" data-act="madQ" data-v="${addD(today(), n)}">${l}</button>`).join('')}<button class="chip" data-act="madQ" data-v="">締切なし</button></div>
    <div class="f" role="group" aria-label="自分で確かめてから進める操作"><span>自分で確かめてから進める操作</span><div class="chips madq" style="margin:0">${Object.entries(MAD_K).map(([k, l]) => `<button class="chip${x.g.includes(k) ? ' on' : ''}" data-act="madGt" data-v="${k}" aria-pressed="${x.g.includes(k)}">${l}</button>`).join('')}</div></div>
    <p class="muted" style="margin:0 0 12px;line-height:1.7">${x.gs ? 'いまの印は、文字から推測したものです。' : ''}1つでも選ぶと「本人確認待ち」の印が付きます。</p>
    <div class="row"><button class="btn pri" data-act="madSv" data-id="${esc(id)}">${IC.check}保存</button></div>`);
}
const madPut = (id, o) => { const r = { ...madRec(id), ...o, id: 'mad:' + id, t: 'mad' }; Object.keys(r).forEach(k => { if (r[k] == null) delete r[k]; }); put('health', r); };
/* ホームの1行。3日以内・期限切れのものは、その下に3件まで出す */
function madHome() {
  const { on } = madAll(); if (!on.length) return ''; const ng = on.filter(x => x.g.length).length, ur = on.filter(x => x.due && madN(x.due) <= 3), top = [...ur.filter(x => x.g.length), ...ur.filter(x => !x.g.length)].slice(0, 3).sort((a, b) => a.due.localeCompare(b.due));
  return `<a class="madhl" href="#mado">${IC.mado}<b>窓口</b><span>判断待ち ${on.length}件${ng ? `・本人確認待ち ${ng}件` : ''}</span>${IC.right}</a>${top.map(x => `<a class="madhr" href="#mado">${x.g.length ? madGate(x, 1) : '<span class="madg pl"><b>判断待ち</b></span>'}<span>${esc(x.ti)}</span><em class="madd ${madDc(x.due)}">${madDue(x.due)}</em></a>`).join('')}${ur.length > 3 ? `<a class="madhr" href="#mado"><span class="muted">3日以内はほか${ur.length - 3}件</span></a>` : ''}`;
}
const reqHome = () => `<a class="madhl" href="#bbs">${IC.reqs}<b>依頼ボタン</b><span>${esc(reqAll().map(r => r.nm).join('・') || '定型の依頼を作る')}</span>${IC.right}</a>`;

/* app.js の起動の直前に1回だけ呼ぶ */
function madoInit() {
  IC.mado = P('<path d="M4 13V6a2 2 0 012-2h12a2 2 0 012 2v7"/><path d="M4 13h4l1.5 3h5L16 13h4v5a2 2 0 01-2 2H6a2 2 0 01-2-2z"/>'); IC.reqs = P('<path d="M20 4L10 14M20 4l-6 16-4-6-6-4z"/>');
  IC.lock2 = P('<rect x="5" y="11" width="14" height="9.5" rx="2.5"/><path d="M8 11V7.5a4 4 0 018 0V11"/>'); IC.copy = IC.copy || P('<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M15 9V6.5A2.5 2.5 0 0012.5 4h-6A2.5 2.5 0 004 6.5v6A2.5 2.5 0 006.5 15H9"/>');
  VIEWS.mado = madView;
  HX2_W.mado = () => hxBox('madoBox', madHome(), 'madx'); HX2_W.req = () => hxBox('reqHm', reqHome(), 'madx');
  Object.assign(ACT, {
    reqEdT: () => { S.reqEd = !S.reqEd; render(); }, reqE: a => reqSheet(a.dataset.id || ''),
    reqCp: a => { const r = reqGet(a.dataset.id); if (!r) return; const no = () => toast('コピーできませんでした。文を長押しして選んでください'); if (reqCopy(r.tx)) { toast('コピーしました'); return; } try { navigator.clipboard.writeText(r.tx).then(() => toast('コピーしました'), no); } catch (e) { no(); } },
    reqMv: a => { const ids = reqAll().map(r => r.id), i = ids.indexOf(a.dataset.id), j = i + +a.dataset.d; if (i < 0 || j < 0 || j >= ids.length) return; [ids[i], ids[j]] = [ids[j], ids[i]]; reqPutCfg({ ids }); render(); const b = document.querySelector(`[data-act=reqMv][data-id="${a.dataset.id}"][data-d="${a.dataset.d}"]`); if (b && !b.disabled) b.focus(); },
    reqSave: a => { const nm = $('#reqNm').value.trim(), tx = $('#reqTx').value.trim(), ai = REQ_AI[$('#reqAi').value] ? $('#reqAi').value : 'oth', url = $('#reqUr').value.trim(), id = a.dataset.id;
      if (!nm) { toast('ボタンの名前を入れてください'); $('#reqNm').focus(); return; } if (!tx) { toast('依頼文を入れてください'); $('#reqTx').focus(); return; } if (url && !safeUrl(url)) { toast('開き先は https:// から入れてください'); $('#reqUr').focus(); return; } if (ai === 'oth' && !url) { toast('「そのほか」のときは、開き先を入れてください'); $('#reqUr').focus(); return; }
      const w = aiwSec(tx + '\n' + url); if (w.length && S.reqW !== tx + url) { S.reqW = tx + url; const e = $('#reqWn'); e.className = 'aicwarn'; e.textContent = `パスワードやキーのような文字があります（${w.slice(0, 3).join('、')}）。よければ、もう一度押すと保存します。`; a.textContent = 'それでも保存する'; return; }
      const old = (id && get('health', id)) || {}; put('health', { ...old, id: id || uid('req:'), t: 'req', nm, tx, ai, url, off: 0, at: old.at || Date.now() }); closeSheet(); toast('保存しました'); render(); },
    reqDel: a => { const r = reqGet(a.dataset.id); if (!r || !confirm(`「${r.nm}」を消しますか？`)) return; if (REQ_DEF.some(d => d.id === r.id)) put('health', { ...(get('health', r.id) || {}), id: r.id, t: 'req', off: 1 }); else del('health', r.id); closeSheet(); render(); },
    reqBack: () => { REQ_DEF.forEach(d => { const r = get('health', d.id); if (r && r.off) put('health', { ...r, off: 0 }); }); render(); toast('はじめの依頼を戻しました'); },
    reqRst: a => { const d = REQ_DEF.find(x => x.id === a.dataset.id); if (!d || !confirm('名前・文・開き先を、はじめの内容に戻しますか？')) return; del('health', d.id); closeSheet(); render(); toast('はじめの文に戻しました'); },
    reqUe: a => { const k = a.dataset.v, A = REQ_AI[k]; if (A) openSheet(`${reqH(`${A.nm}の開き先`)}<label class="f"><span>アドレス（空にすると ${esc(A.url)}）</span><input id="reqUi" inputmode="url" maxlength="400" value="${esc((reqCfg().url || {})[k] || '')}" placeholder="${esc(A.url)}"></label><div class="row"><button class="btn pri" data-act="reqUs" data-v="${k}">${IC.check}保存</button></div>`); },
    reqUs: a => { const u = $('#reqUi').value.trim(); if (u && !safeUrl(u)) { toast('アドレスは https:// から入れてください'); return; } reqPutCfg({ url: { ...(reqCfg().url || {}), [a.dataset.v]: u } }); closeSheet(); toast('保存しました'); render(); },
    madF: a => { S.madF = a.dataset.v; render(); }, madDo: () => { S.madDo = !S.madDo; }, madE: a => madSheet(a.dataset.id),
    madHold: () => { S.propF = 'hold'; S.propGo = 1; go('muse'); },
    madOp: a => { const id = a.dataset.id, r = get('health', id); if (!r) return; if (r.t === 'prop') { S.propF = ''; S.propOpen = S.propJump = id; go('muse'); } else { S.then = () => aicJobSheet(id); go('ai'); } },
    madQ: a => { const i = $('#madDt'); if (i) i.value = a.dataset.v; },
    madGt: a => { const k = a.dataset.v, on = !S.madG.includes(k); S.madG = on ? [...S.madG, k] : S.madG.filter(x => x !== k); S.madGt = 1; a.classList.toggle('on', on); a.setAttribute('aria-pressed', on); },
    madSv: a => { const v = $('#madDt').value; madPut(a.dataset.id, { due: /^\d{4}-\d\d-\d\d$/.test(v) ? v : null, ...(S.madGt ? { g: S.madG } : {}) }); closeSheet(); toast('保存しました'); render(); },   // 触っていない印は、推測のまま残す
    madDn: a => { const x = madSrc().find(v => v.id === a.dataset.id); if (!x) return; madPut(x.id, { dn: Date.now(), sg: x.sg }); render(); toast('窓口から外しました。下の「済ませたもの」から戻せます'); },
    madUn: a => { madPut(a.dataset.id, { dn: null, sg: null }); render(); toast('窓口に戻しました'); },
  });
  document.addEventListener('click', e => {
    const o = e.target && e.target.closest && e.target.closest('[data-req],[data-reqop]'); if (!o) return;
    const off = navigator.onLine === false, r = o.dataset.req && reqGet(o.dataset.req);
    const ap = Object.prototype.hasOwnProperty.call(REQ_APP, o.dataset.reqapp || '') ? o.dataset.reqapp : '';
    if (!r) { if (off && !ap) { e.preventDefault(); toast('インターネットにつながっていません'); } else if (ap) reqAppChk(ap, !!$('#reqHt')); return; }
    if (!reqCopy(r.tx)) { e.preventDefault(); reqHand(r); return; }   // コピーできていないまま移らない
    if (off && !ap) { e.preventDefault(); toast('コピーしました。インターネットにつながったら開いてください'); return; }
    toast('コピーしました。貼りつけて送ってください'); if (ap) reqAppChk(ap, 1);
  });
}
