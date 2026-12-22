/* ===== AI管制室（#ai）=====
   AIごとの利用枠・リセット時刻・担当作業を、手で記録して1か所で見る。app.js より先に読み、app.js の起動前に aictlInit() で登録する。
   - 記録は健康データ（health）の t:'aiq'（枠）・'aia'（AIごとの設定）・'aij'（担当作業）。既存のパスワード付きの同期だけに載る
   - このファイルは公開されるので、本人のプラン・残量・作業は書かない。APIキーやトークンを入れる欄も作らない
   - 枠は「枠の持ち主（pool）」に1つだけ持つ。同じ枠を使うAIは参照するだけで、数えるときに重ねない
   - 残量を知るためにAIへ問い合わせることはしない */
const AIC_PER = { h5: ['5時間', 5 * 36e5], d1: ['1日', 864e5], wk: ['週間', 7 * 864e5], mo: ['月間', 31 * 864e5], ot: ['そのほか', 0] };
const AIC = [
  { k: 'chatgpt', nm: 'ChatGPT', c: '#10a37f', ab: 'G', uses: ['Chat', 'Work', 'Codex'], md: 'left', pl: ['無料', 'Go', 'Plus', 'Pro', 'Business'], w: [['h5', '5時間', 'h5'], ['wk', '週間', 'wk']],
    url: 'https://chatgpt.com/', path: '設定 → 使用量（Usage）', nt: 'Chat・Work・Codexは同じ枠を分け合います。Instantの文字の会話は枠を使いません。', src: 'https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits' },
  { k: 'dot', off: 1, nm: 'Dot', c: '#0d8a8a', ab: '●', uses: ['Dot'], md: 'left', pl: ['ChatGPTのプランに含まれる'], w: [],
    url: 'https://chatgpt.com/', path: '使用量の見かたは公式の説明にまだありません', nt: 'Dot本人の枠はChatGPTとは別です。DotがChatGPTやCodexで進めた作業は、ChatGPTの枠を使います。', src: 'https://help.openai.com/en/articles/20001625-understanding-chatgpt-and-codex-shared-usage-limits' },
  { k: 'claude', nm: 'Claude', c: '#d97757', ab: 'C', uses: ['Chat', 'Code', 'Duet'], md: 'used', pl: ['無料', 'Pro', 'Max', 'Ultra', 'Team'], w: [['h5', '5時間', 'h5'], ['wk', '週間', 'wk']],
    url: 'https://claude.ai/settings/usage', path: '設定 → 使用量', nt: 'Chat・Code・Duetは同じ枠を分け合います。Duetが自分から動く作業（朝のまとめなど）は、週間だけに数えます。', src: 'https://support.claude.com/en/articles/11647753-how-do-usage-and-length-limits-work' },
  { k: 'muse', nm: 'Muse', c: '#c98a00', ab: 'M', uses: ['Muse'], md: 'left', pl: ['無料', '有料プラン'], w: [['wk', '週間', 'wk']], q1: 1,
    url: 'https://muse.ai/', path: 'メニュー → 設定（プランのボタンの上）', nt: '週間の枠です。MuseはMetaのサービスなので、Claudeの枠とは分けています。', src: 'https://www.meta.com/help/subscriptions/28153473374286914/' },
  { k: 'gemp', off: 1, nm: 'Gemini（個人）', c: '#4285f4', ab: '✦', uses: ['Gemini'], md: 'left', pl: ['無料', 'Google AI Plus', 'Google AI Pro', 'Google AI Ultra'], w: [['h5', '5時間', 'h5'], ['wk', '週間', 'wk']],
    url: 'https://gemini.google.com/', path: '設定 → 使用量上限（個人のアカウントで開く）', nt: '5時間ごとに戻り、週間の上限に届くまで使えます。大学のアカウントとは別の枠です。', src: 'https://support.google.com/gemini/answer/16275805' },
  { k: 'gemu', off: 1, nm: 'Gemini（大学）', c: '#1a56b0', ab: '✦', uses: ['Gemini'], md: 'left', pl: ['Education', 'Google AI Pro for Education'], w: [['h5', '5時間', 'h5'], ['d1', '1日（画像などの機能）', 'd1']],
    url: 'https://gemini.google.com/', path: '設定 → 使用量上限（大学のアカウントで開く）', nt: '会話は5時間、画像などの機能は1日ごとの枠です。個人のアカウントとは別の枠です。', src: 'https://knowledge.workspace.google.com/admin/generative-ai/workspace-with-gemini/about-ai-usage-limits' },
  { k: 'agr', nm: 'Antigravity（Remote）', c: '#6d4bd8', ab: 'A', uses: ['Remote'], md: 'left', pl: ['無料', 'Google AI Plus', 'Google AI Pro', 'Google AI Ultra'], w: [['gh5', 'Gemini 5時間', 'h5', 'gem'], ['gwk', 'Gemini 週間', 'wk', 'gem'], ['oh5', 'Claude・GPT 5時間', 'h5', 'oth'], ['owk', 'Claude・GPT 週間', 'wk', 'oth']],
    url: 'https://antigravity.google/docs/plans.md', path: 'アプリの 設定 → Models（リンク先は公式の説明）', nt: 'Antigravityのプランの枠です。同じ組のモデルどうしは枠を分け合います。', src: 'https://antigravity.google/docs/cli/commands/usage/' },
  { k: 'agl', nm: 'Antigravity（This Computer）', c: '#8d74e0', ab: 'A', uses: ['This Computer'], md: 'left', pl: ['Gemini APIキー', 'プランの枠'], w: [], via: 1,
    url: 'https://aistudio.google.com/rate-limit', path: 'Google AI Studio → 使用量と上限', nt: 'APIキーを登録しているときはGemini APIの枠、登録していないときはAntigravityのプランの枠を使います。', src: 'https://antigravity.google/docs/plans.md' },
  { k: 'gapi', nm: 'Gemini API', c: '#0b7f5c', ab: '{ }', uses: ['API'], md: 'cnt', pl: ['無料枠', '従量課金'], w: [], api: 1,
    url: 'https://aistudio.google.com/rate-limit', path: 'Google AI Studio → 使用量と上限', nt: 'モデルごとに記録します。上限はキーごとではなくプロジェクトごとです。1日の回数は太平洋時間の0時に戻ります（日本時間で冬は17時、夏は16時）。', src: 'https://ai.google.dev/gemini-api/docs/rate-limits' },
  { k: 'grok', nm: 'Grok', c: '#555b66', ab: 'X', uses: ['Chat', 'Build', 'Imagine', 'Voice'], md: 'used', pl: ['無料', 'SuperGrok'], w: [['wk', '週間', 'wk']], q1: 1,
    url: 'https://grok.com/dashboard/usage', path: '使用量のページ（使った%と次のリセット日）', nt: '有料プランは、Chat・Build・Imagine・Voiceで週間の枠を分け合います。', src: 'https://grok.com/help/usage-and-limits/how-do-supergroks-weekly-usage-limits-work' },
];
const AIC_JS = [['run', '稼働中'], ['ask', '承認待ち'], ['wait', '順番待ち'], ['done', '完了']];
const AIC_ST = [['', '未確認'], ['idle', '待機中'], ['run', '稼働中'], ['stop', '停止中']];
const aicSv = k => AIC.find(s => s.k === k);
const aicCfg = k => get('health', 'aia:' + k) || {};
const aicOn = () => AIC.filter(s => !s.off && !aicCfg(s.k).hide);   // off：枠の消費がないので出さない（記録は消さない）
/* 時刻はどの端末でも日本時間で出す・受け取る */
const aicFmt = t => { const p = {}; new Intl.DateTimeFormat('ja-JP', { timeZone: 'Asia/Tokyo', month: 'numeric', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date(t)).forEach(x => { p[x.type] = x.value; }); return `${p.month}/${p.day}（${p.weekday}）${+p.hour}:${p.minute}`; };
const aicIn = t => t ? new Date(t + 9 * 36e5).toISOString().slice(0, 16) : '';
const aicOut = s => { const t = /^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(s || '') ? Date.parse(s.slice(0, 16) + ':00+09:00') : NaN; return isFinite(t) ? t : 0; };
const aicLeft = t => { const m = Math.max(0, Math.ceil((t - Date.now()) / 6e4)); return m < 60 ? `あと${m}分` : m < 1440 ? `あと${Math.floor(m / 60)}時間${m % 60 ? m % 60 + '分' : ''}` : `あと${Math.floor(m / 1440)}日${Math.floor(m % 1440 / 60) ? Math.floor(m % 1440 / 60) + '時間' : ''}`; };
/* 太平洋時間の次の0時（Gemini APIの1日の回数が戻る時刻） */
function aicPT(t) {
  const p = {}; new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', year: 'numeric', month: '2-digit', day: '2-digit', hourCycle: 'h23', hour: '2-digit' }).formatToParts(new Date(t)).forEach(x => { p[x.type] = +x.value; });
  const d = Date.UTC(p.year, p.month - 1, p.day + 1);
  for (const o of [7, 8]) { const c = d + o * 36e5; if (+new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hourCycle: 'h23', hour: '2-digit' }).format(new Date(c)) % 24 === 0) return c; }
  return d + 8 * 36e5;
}
/* 枠の一覧。決まった枠＋自分で足した枠（cu）。使うAIが違っても、枠は持ち主の下に1つだけ */
function aicWins(pool) {
  const s = aicSv(pool), fix = s.w.map(([w, lb, per, g]) => ({ id: `aiq:${pool}:${w}`, pool, lb, per, g: g || '', r: get('health', `aiq:${pool}:${w}`) }));
  const cu = recs('health').filter(r => r.t === 'aiq' && r.cu && r.pool === pool).sort((a, b) => (a.mk || 0) - (b.mk || 0)).map(r => ({ id: r.id, pool, lb: r.lb, per: r.per, g: s.api ? r.id : '', r, cu: 1 }));
  return [...fix, ...cu];
}
const aicVia = () => aicCfg('agl').via === 'plan' ? 'agr' : 'gapi';
const aicUse = s => s.via ? aicWins(aicVia()) : aicWins(s.k);
const aicReset = q => { const r = q.r; if (!r) return 0; if (r.reset) return r.reset; return aicSv(q.pool).api && q.per === 'd1' && r.at ? aicPT(r.at) : 0; };
/* いまの見え方：記録なし＝未確認。リセット時刻を過ぎた・記録が枠の長さより古いときも、前の値を今の残りとして数えない */
function aicQ(q) {
  const r = q.r, reset = aicReset(q);
  if (!r || r.left == null) return { st: 'unk', reset: reset > Date.now() ? reset : 0 };
  if (reset && reset <= Date.now()) return { st: 'over', reset, last: r.left };
  const len = (AIC_PER[q.per] || [0, 0])[1];
  if (!reset && len && Date.now() - r.at > len) return { st: 'old', reset: 0, last: r.left };
  return { st: 'ok', left: r.left, reset, lv: r.left <= 5 ? 'r' : r.left <= 20 ? 'y' : 'g' };
}
/* 使えるか：組（同じモデルの枠）の中に0%があればその組は使えない。1組でも使えれば使える */
function aicAvail(s) {
  if (aicCfg(s.k).st === 'stop') return 'stop';
  const G = {}; aicUse(s).forEach(q => { (G[q.g] = G[q.g] || []).push(aicQ(q)); });
  const v = Object.values(G).map(xs => xs.some(x => x.st === 'ok' && x.left <= 0) ? 'no' : xs.some(x => x.st === 'ok') ? 'yes' : 'unk');
  return v.includes('yes') ? 'yes' : v.length && v.every(x => x === 'no') ? 'no' : 'unk';
}
const aicJobs = () => recs('health').filter(r => r.t === 'aij').sort((a, b) => (b.up || 0) - (a.up || 0));
const aicState = (s, J) => J.some(j => j.svc === s.k && j.st === 'ask') ? ['ask', '承認待ち'] : J.some(j => j.svc === s.k && j.st === 'run') ? ['run', '稼働中'] : (x => [x[0] || 'unk', x[1]])(AIC_ST.find(x => x[0] === (aicCfg(s.k).st || '')) || AIC_ST[0]);
function aicSum() {
  const on = aicOn(), J = aicJobs(), pools = [...new Set(on.map(s => s.via ? aicVia() : s.k))];
  const low = pools.flatMap(p => aicWins(p).map(q => ({ q, s: aicSv(p), x: aicQ(q) }))).filter(o => o.x.st === 'ok' && o.x.lv !== 'g').sort((a, b) => a.x.left - b.x.left);
  const by = v => on.filter(s => aicAvail(s) === v);
  return { on, J, yes: by('yes'), unk: by('unk'), no: [...by('no'), ...by('stop')], low, run: J.filter(j => j.st === 'run'), ask: J.filter(j => j.st === 'ask') };
}
const aicPct = v => `${Math.round(v * 10) / 10}%`;
const aicNm = j => { const s = aicSv(j.svc); return s ? s.nm + (j.use && s.uses.length > 1 ? ' ' + j.use : '') : ''; };

/* ===== 画面 ===== */
function aicRow(q) {
  const x = aicQ(q), r = q.r || {}, ok = x.st === 'ok';
  const sub = ok ? (x.reset ? `${aicFmt(x.reset)} にリセット（${aicLeft(x.reset)}）` : 'リセット時刻は未確認')
    : x.st === 'over' ? `${aicFmt(x.reset)} のリセットを過ぎました` : x.st === 'old' ? '記録が古くなりました' : x.reset ? `${aicFmt(x.reset)} にリセット` : '';
  const when = r.at && r.left != null ? `最終確認 ${aicFmt(r.at)}${r.how === 'auto' ? '・自動' : ''}` : '最終確認 なし';
  return `<div class="aicq ${ok ? x.lv : 'u'}"><div class="aicqh"><span>${esc(q.lb)}${q.cu ? `<small class="muted">（${AIC_PER[q.per][0]}）</small>` : ''}</span><b class="num aicp">${ok ? `残り ${aicPct(x.left)}` : '未確認'}</b></div>
    <div class="aicb" role="progressbar" aria-label="${esc(q.lb)}の残り" aria-valuemin="0" aria-valuemax="100" ${ok ? `aria-valuenow="${Math.round(x.left)}"` : 'aria-valuetext="未確認"'}>${ok ? `<i style="width:${Math.max(x.left > 0 ? 1.5 : 0, Math.min(100, x.left)).toFixed(1)}%"></i>` : ''}</div>
    <div class="aicqs num"><span>${sub}</span><span>${when}${!ok && x.last != null ? `・<span class="aicp">前回 ${aicPct(x.last)}</span>` : ''}${ok && r.cap > 0 ? `・<span class="aicp">${(+r.n || 0).toLocaleString()} / ${(+r.cap).toLocaleString()}回</span>` : ''}</span></div></div>`;
}
function aicJobRow(j, slim) {
  return `<div class="aicj ${j.st}"><button class="aicjb" data-act="aicJob" data-id="${esc(j.id)}"><i class="aicst ${j.st}">${(AIC_JS.find(x => x[0] === j.st) || AIC_JS[0])[1]}</i><span class="aicp">${esc(j.ti)}</span>${slim ? '' : `<small class="muted">${esc(aicNm(j))}・${aicFmt(j.up)}</small>`}</button>${safeUrl(j.url) ? `<a class="icb" href="${esc(safeUrl(j.url))}" target="_blank" rel="noopener" aria-label="作業のページを開く">${IC.ext}</a>` : ''}</div>`;
}
/* 枠が1つだけのAIは、カードの上で%を入れてすぐ記録できる。リセット時刻は、まだ先のものがあればそのまま使う */
const aicMode = s => (S.aicMd && S.aicMd[s.k]) || s.md;
const aicQuick = s => `<form class="aicqk" data-k="${s.k}"><button type="button" class="btn sm" data-act="aicQm" data-v="${s.k}" aria-label="残り%と使った%を切り替える">${aicMode(s) === 'used' ? '使った' : '残り'}</button><input type="number" inputmode="decimal" min="0" max="100" step="0.1" aria-label="${esc(s.nm)}の${aicMode(s) === 'used' ? '使った' : '残り'}%" data-qk="${s.k}"><span>%</span><button type="submit" class="btn sm pri">記録</button></form>`;
function aicQuickSave(k) {
  const s = aicSv(k), el = document.querySelector(`[data-qk="${k}"]`), q = aicWins(k)[0]; if (!pass || !s || !el || !q) return;
  const v = el.value.trim(), now = Date.now(), r = q.r || {}; if (v === '' || !(+v >= 0 && +v <= 100)) { toast('0〜100で入れてください'); el.focus(); return; }
  const keep = r.reset > now; el.blur();
  put('health', { ...r, id: q.id, t: 'aiq', pool: k, lb: q.lb, per: q.per, left: Math.round((aicMode(s) === 'used' ? 100 - +v : +v) * 10) / 10, reset: keep ? r.reset : null, at: now, how: 'hand' });
  toast(keep ? `${s.nm}を記録しました` : `${s.nm}を記録しました。リセット時刻は「くわしく記録」で入れられます`); aicRe();
}
function aicCard(s, J) {
  const c = aicCfg(s.k), W = aicUse(s), st = aicState(s, J), js = J.filter(j => j.svc === s.k && j.st !== 'done'), url = safeUrl(c.url) || s.url;
  const ref = s.via ? aicSv(aicVia()) : null, sh = !s.via && s.uses.length > 1 && s.w.length;
  const add = !s.via && (s.api || !s.w.length || W.some(q => q.cu));
  return `<div class="card aicc" id="aic-${s.k}"><div class="pad">
    <div class="aich"><i class="aiclg" style="background:${s.c}">${s.ab}</i><div class="aicn"><b>${esc(s.nm)}</b><small class="muted">${s.uses.length > 1 ? s.uses.join('・') : s.api ? '月額プランとは別の枠' : ref ? `${esc(ref.nm)}の枠を使う` : ''}</small></div><i class="aicst ${st[0]}">${st[1]}</i></div>
    <dl class="aicd"><dt>プラン</dt><dd class="aicp">${c.plan ? esc(c.plan) : '<span class="muted">未確認</span>'}</dd><dt>使えるモデル</dt><dd class="aicp">${c.models ? esc(c.models) : '<span class="muted">未確認</span>'}</dd></dl>
    ${sh ? `<div class="aicsh">${IC.link || ''}${s.uses.join('・')}で1つの枠</div>` : ref ? `<div class="aicsh">${IC.link || ''}${esc(ref.nm)}と同じ枠（ここでは数えません）</div>` : ''}
    ${W.length ? W.map(aicRow).join('') : `<div class="aicq u"><div class="aicqh"><span>${s.api || (ref && ref.api) ? 'モデルごとの枠' : '利用枠'}</span><b>未確認</b></div><div class="aicb"></div><div class="aicqs"><span>${s.api || (ref && ref.api) ? 'Gemini APIの「モデルを足す」で記録できます' : '画面に出ている枠を「枠を足す」で記録できます'}</span></div></div>`}
    ${s.q1 ? aicQuick(s) : ''}
    ${js.length ? `<div class="aicjs">${js.map(j => aicJobRow(j, 1)).join('')}</div>` : '<div class="aicno muted">担当作業はありません</div>'}
    <div class="aica">${s.via ? `<button class="btn sm" data-act="aicGo" data-v="${ref.k}">${esc(ref.nm)}の枠へ</button>` : W.length ? `<button class="btn sm${s.q1 ? '' : ' pri'}" data-act="aicRec" data-v="${s.k}">${s.q1 ? 'くわしく記録' : (IC.edit || '') + '残りを記録'}</button>` : ''}${add ? `<button class="btn sm" data-act="aicAdd" data-v="${s.k}">${IC.plus}${s.api ? 'モデルを足す' : '枠を足す'}</button>` : ''}
      <button class="btn sm" data-act="aicJob" data-v="${s.k}">${IC.plus}作業</button><button class="btn sm" data-act="aicSet" data-v="${s.k}">設定</button></div>
    <a class="aicl" href="${esc(url)}" target="_blank" rel="noopener">${IC.ext}<span>利用状況を確認する<small class="muted">${c.url ? '自分で決めたページ' : esc(s.path)}</small></span></a>
    <p class="aicnt muted">${esc(s.nt)} <a href="${s.src}" target="_blank" rel="noopener">公式の説明</a></p>
  </div></div>`;
}
const aicBox = (n, l, sub, cls, tgt) => `<button class="aics ${cls}" data-act="aicGo" data-v="${tgt}"><b class="num">${n}</b><span>${l}</span><small class="aicp">${sub}</small></button>`;
function aicView() {
  const head = hd('AI管制室', pubBtn()), hero = heroX('AI CONTROL CENTER', 'AI管制室', '利用枠・リセット時刻・担当作業');
  if (!pass) return head + `<div class="page" id="aicPage">${hero}<div class="card" style="margin-top:12px"><div class="empty">ログインすると、自分の記録を表示します</div></div></div>`;
  const D = aicSum(), J = D.J, act = J.filter(j => j.st !== 'done'), done = J.filter(j => j.st === 'done'), ns = xs => xs.map(s => s.nm).join('・');
  const sec = (l, side = '') => `<div class="sec"><h3>${l}</h3>${side}</div>`, plan = D.on.filter(s => !s.api && !s.via), api = D.on.filter(s => s.api || s.via), hid = AIC.filter(s => !s.off && aicCfg(s.k).hide);
  return head + `<div class="page aicpage" id="aicPage">${hero}
    <div class="aicsum">${aicBox(D.yes.length, '利用可能', D.yes.length ? esc(ns(D.yes)) : `未確認 ${D.unk.length}`, 'g', 'plan')}${aicBox(D.low.length, '残りが少ない枠', D.low.length ? esc(D.low.map(o => o.s.nm).filter((x, i, a) => a.indexOf(x) === i).join('・')) : '20%以下の記録なし', D.low.some(o => o.x.lv === 'r') ? 'r' : D.low.length ? 'y' : '', D.low[0] ? D.low[0].s.k : 'plan')}${aicBox(D.run.length, '稼働中の作業', D.run[0] ? esc(D.run[0].ti) : 'なし', '', 'jobs')}${aicBox(D.ask.length, '承認待ち', D.ask[0] ? esc(D.ask[0].ti) : 'なし', D.ask.length ? 'y' : '', 'jobs')}</div>
    ${D.unk.length || D.no.length ? `<p class="aicun muted">${[D.no.length ? `使えない・停止中：${esc(ns(D.no))}` : '', D.unk.length ? `未確認：${esc(ns(D.unk))}` : ''].filter(Boolean).join('　')}</p>` : ''}
    <div id="aic-jobs">${sec('担当作業', `<button class="lnk" data-act="aicJob">作業を足す</button>`)}
    <div class="card">${act.length ? act.map(j => aicJobRow(j)).join('') : '<div class="empty">AIに頼んでいる作業を入れると、ここに並びます</div>'}</div>
    ${done.length ? `<details class="aicdn"><summary>完了した作業 ${done.length}件</summary><div class="card">${done.slice(0, 30).map(j => aicJobRow(j)).join('')}</div></details>` : ''}</div>
    <div id="aic-plan">${sec('月額プランなど')}<div class="aicg">${plan.map(s => aicCard(s, J)).join('')}</div></div>
    ${api.length ? `<div id="aic-api">${sec('APIの利用枠')}<div class="aicg">${api.map(s => aicCard(s, J)).join('')}</div></div>` : ''}
    ${hid.length ? `<p class="aicun muted">表示していないAI：${hid.map(s => `<button class="lnk" data-act="aicSet" data-v="${s.k}">${esc(s.nm)}</button>`).join('・')}</p>` : ''}
    <p class="aicun muted">数字は自分で写した記録です（「自動」と付いたものはPCから届いた記録）。記録がないとき、リセット時刻を過ぎたとき、記録が古いときは「未確認」にします。パスワードやAPIキーは入れないでください。<br><a href="#aiuse">トークン消費の記録</a>・<a href="#bbs">AI掲示板</a></p>
  </div>`;
}

/* ===== 入力 ===== */
const aicH = t => `<h2>${t}<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2>`;
function aicRecSheet(k) {
  const s = aicSv(k), W = aicWins(k), cnt = s.md === 'cnt', md = aicMode(s);
  openSheet(`${aicH(`${esc(s.nm)}の残りを記録`)}<p class="muted" style="margin:0 0 10px">${esc(s.path)} の数字を写します。空欄の枠は変えません。時刻は日本時間です。</p>
    ${cnt ? '' : `<div class="chips aicmd" role="radiogroup" aria-label="数字の種類"><label class="chip"><input type="radio" name="aicM" value="left"${md !== 'used' ? ' checked' : ''}>残り%を入れる</label><label class="chip"><input type="radio" name="aicM" value="used"${md === 'used' ? ' checked' : ''}>使った%を入れる</label></div>`}
    ${W.map((q, i) => { const r = q.r || {}, x = aicQ(q), rs = r.reset > Date.now() ? r.reset : 0; return `<div class="card aicf" data-i="${i}"><div class="pad"><div class="aicfh"><b>${esc(q.lb)}</b><span class="muted num aicp">${x.st === 'ok' ? `いま 残り ${aicPct(x.left)}` : '未確認'}</span></div>
      ${cnt ? `<div class="aicf2"><label class="f"><span>使った回数</span><input data-f="n" type="number" inputmode="numeric" min="0" step="1"></label><label class="f"><span>上限の回数</span><input data-f="cap" type="number" inputmode="numeric" min="1" step="1" value="${esc(r.cap || '')}"></label></div>`
        : `<label class="f"><span>数字（%）</span><input data-f="v" type="number" inputmode="decimal" min="0" max="100" step="0.1"></label>`}
      <label class="f"><span>次のリセット（日時）</span><input data-f="rs" type="datetime-local" value="${aicIn(rs)}"></label>
      <div class="aicf2"><label class="f"><span>または あと何時間</span><input data-f="hh" type="number" inputmode="numeric" min="0" max="800"></label><label class="f"><span>何分</span><input data-f="mm" type="number" inputmode="numeric" min="0" max="59"></label></div>
      ${s.api && q.per === 'd1' ? '<p class="muted dks">リセットを空けると、太平洋時間の0時（日本時間で冬は17時、夏は16時）として計算します。</p>' : ''}
      <div class="row">${r.left != null ? `<button class="lnk" data-act="aicClr" data-id="${esc(q.id)}" data-v="${k}">未確認にもどす</button>` : ''}${q.cu ? `<button class="lnk aicdel" data-act="aicQDel" data-id="${esc(q.id)}">この枠を消す</button>` : ''}</div></div></div>`; }).join('')}
    <label class="f"><span>確認した日時</span><input id="aicAt" type="datetime-local" value="${aicIn(Date.now())}"></label>
    <div class="row"><button class="btn pri" data-act="aicSave" data-v="${k}">${IC.check}記録する</button></div>`);
}
function aicSave(k) {
  const s = aicSv(k), W = aicWins(k), now = Date.now(), at = Math.min(now, aicOut($('#aicAt').value) || now), used = ($('input[name="aicM"]:checked') || {}).value === 'used', out = [];
  for (const el of $$('.aicf')) {
    const q = W[+el.dataset.i], f = n => { const e = el.querySelector(`[data-f="${n}"]`); return e ? e.value.trim() : ''; }, r = q.r || {};
    if ([...el.querySelectorAll('input')].some(e => e.validity && e.validity.badInput)) { toast(`${q.lb}：数字を確かめてください`); return; }
    const hh = f('hh'), mm = f('mm'), rs = hh !== '' || mm !== '' ? at + ((+hh || 0) * 60 + (+mm || 0)) * 6e4 : aicOut(f('rs')), v = s.md === 'cnt' ? f('n') : f('v');
    const cap = +f('cap') || 0, rs0 = r.reset > now ? aicOut(aicIn(r.reset)) : 0;
    if (v === '' && rs === rs0 && !(s.md === 'cnt' && cap !== (+r.cap || 0))) continue;
    if (rs && rs <= (v !== '' ? at : now)) { toast(`${q.lb}：リセットは確認した日時より後にしてください`); return; }
    let left = r.left == null ? null : r.left, n = r.n == null ? null : r.n, keepAt = r.at || 0;
    if (v !== '') {
      if (s.md === 'cnt') { if (!(cap > 0)) { toast(`${q.lb}：上限の回数も入れてください`); return; } if (!(+v >= 0)) { toast(`${q.lb}：0以上で入れてください`); return; } n = Math.round(+v); left = Math.max(0, (1 - n / cap) * 100); }
      else { if (!(+v >= 0 && +v <= 100)) { toast(`${q.lb}：0〜100で入れてください`); return; } left = used ? 100 - +v : +v; }
      left = Math.round(left * 10) / 10; keepAt = at;
    } else if (r.left != null && aicQ(q).st !== 'ok') { left = null; n = null; }   // 前の枠の値に、新しいリセット時刻だけを付けて生き返らせない
    else if (s.md === 'cnt' && cap > 0 && n != null) left = Math.round(Math.max(0, (1 - n / cap) * 100) * 10) / 10;
    out.push({ ...r, id: q.id, t: 'aiq', pool: k, lb: q.lb, per: q.per, left, n, cap: cap || r.cap || null, reset: rs || null, at: keepAt, how: 'hand' });
  }
  if (!out.length) { toast('変わったところがありません'); return; }
  if (s.md !== 'cnt') S.aicMd = { ...(S.aicMd || {}), [k]: used ? 'used' : 'left' };
  out.forEach(r => put('health', r)); closeSheet(); toast(`${s.nm}の枠を記録しました`); aicRe();
}
function aicAddSheet(k) {
  const s = aicSv(k);
  openSheet(`${aicH(s.api ? 'モデルを足す' : `${esc(s.nm)}の枠を足す`)}<div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>${s.api ? 'モデルの名前（画面のとおりに）' : '枠の名前（画面のとおりに）'}</span><input id="aicLb" maxlength="60"></label>
    <label class="f"><span>どの長さの枠か</span><select id="aicPer">${Object.entries(AIC_PER).map(([v, x]) => `<option value="${v}"${v === 'd1' ? ' selected' : ''}>${x[0]}</option>`).join('')}</select></label>
    <div class="row"><button class="btn pri" data-act="aicAddSave" data-v="${k}">${IC.check}足して記録へ</button></div></div></div>`);
}
function aicSetSheet(k) {
  const s = aicSv(k), c = aicCfg(k);
  openSheet(`${aicH(`${esc(s.nm)}の設定`)}<div class="card" style="margin:0"><div class="pad">
    ${s.via ? `<label class="f"><span>どの枠を使うか</span><select id="aicViaS"><option value="key"${c.via !== 'plan' ? ' selected' : ''}>Gemini APIの枠（APIキーを登録している）</option><option value="plan"${c.via === 'plan' ? ' selected' : ''}>Antigravityのプランの枠</option></select></label>` : ''}
    <label class="f"><span>契約プラン</span><input id="aicPl" list="aicPls" maxlength="60" value="${esc(c.plan || '')}" placeholder="例：${esc(s.pl[0])}"><datalist id="aicPls">${s.pl.map(p => `<option value="${esc(p)}">`).join('')}</datalist></label>
    <label class="f"><span>使えるモデル</span><textarea id="aicMo" rows="2" maxlength="300" placeholder="画面のモデル一覧から">${esc(c.models || '')}</textarea></label>
    <label class="f"><span>いまの状況（作業を入れているときは作業が優先）</span><select id="aicSt">${AIC_ST.map(([v, l]) => `<option value="${v}"${(c.st || '') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="f"><span>確認ページのアドレス（空けると標準のページ）</span><input id="aicU" inputmode="url" maxlength="400" value="${esc(c.url || '')}" placeholder="https://"></label>
    <label class="aicck"><input type="checkbox" id="aicHi"${c.hide ? ' checked' : ''}>このAIを管制室に出さない</label>
    <p class="muted dks">パスワード・APIキー・トークンは入れないでください。</p>
    <div class="row"><button class="btn pri" data-act="aicSetSave" data-v="${k}">${IC.check}保存</button></div></div></div>`);
}
function aicJobSheet(id, sv) {
  const j = (id && get('health', id)) || {}, k = j.svc || sv || 'chatgpt', opt = aicOn().concat(aicOn().some(s => s.k === k) ? [] : [aicSv(k)].filter(Boolean)).flatMap(s => s.uses.map(u => [s.k + '|' + u, s.uses.length > 1 ? `${s.nm} ${u}` : s.nm])), cur = k + '|' + (j.use || (aicSv(k) || AIC[0]).uses[0]);
  openSheet(`${aicH(j.id ? '担当作業' : '担当作業を足す')}<div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>作業</span><input id="aicTi" maxlength="100" value="${esc(j.ti || '')}"></label>
    <label class="f"><span>担当のAI</span><select id="aicWho">${opt.map(([v, l]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
    <label class="f"><span>状況</span><select id="aicJs">${AIC_JS.map(([v, l]) => `<option value="${v}"${(j.st || 'run') === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="f"><span>作業のページ（任意）</span><input id="aicJu" inputmode="url" maxlength="400" value="${esc(j.url || '')}" placeholder="https://"></label>
    <label class="f"><span>メモ（任意）</span><textarea id="aicJm" rows="2" maxlength="400">${esc(j.memo || '')}</textarea></label>
    <div class="row"><button class="btn pri" data-act="aicJobSave" data-id="${esc(j.id || '')}">${IC.check}保存</button>${j.id ? `<button class="btn del" data-act="aicJobDel" data-id="${esc(j.id)}">消す</button>` : ''}</div></div></div>`);
}

/* ===== ホームのカード ===== */
const AIC_ANY = () => recs('health').some(r => (r.t === 'aiq' && r.left != null) || r.t === 'aij' || r.t === 'aia');
function aicHome() {
  if (!pass) return '';
  if (!AIC_ANY()) return hxEmpty('ctl', 'AI管制室', '利用枠と担当作業を記録できます', '#ai');
  const D = aicSum(), low = D.low.slice(0, 3), jr = (xs, l, c) => `<a class="aichr" href="#ai"><i class="aicst ${c}">${l}</i>${xs.length ? `<span class="aicp">${esc(xs[0].ti)}</span><small class="muted num">${esc(aicNm(xs[0]))}${xs.length > 1 ? `・ほか${xs.length - 1}件` : ''}</small>` : '<span class="muted">なし</span>'}</a>`;
  return hxHead('ctl', 'AI管制室', '<a class="lnk" href="#ai">開く</a>') + `<div class="pad hxp aichm">
    <a class="aichr" href="#ai"><i class="aicst idle">利用可能</i><span class="aicp">${D.yes.length ? esc(D.yes.map(s => s.nm).join('・')) : '<span class="muted">確認できたAIはありません</span>'}</span>${D.unk.length ? `<small class="muted num">未確認 ${D.unk.length}</small>` : ''}</a>
    ${low.length ? low.map(o => `<a class="aichr" href="#ai"><i class="aicst ${o.x.lv === 'r' ? 'stop' : 'ask'}">残り少</i><span class="aicp">${esc(o.s.nm)} ${esc(o.q.lb)}</span><b class="num aicp">${aicPct(o.x.left)}</b>${o.x.reset ? `<small class="muted num">${aicFmt(o.x.reset)}</small>` : ''}</a>`).join('') + (D.low.length > 3 ? `<small class="muted">ほか${D.low.length - 3}つの枠</small>` : '') : '<a class="aichr" href="#ai"><i class="aicst">残り少</i><span class="muted">20%以下の記録はありません</span></a>'}
    ${jr(D.run, '稼働中', 'run')}${jr(D.ask, '承認待ち', 'ask')}</div>`;
}
const aicTile = () => { const D = pass ? aicSum() : null, any = D && AIC_ANY(); return tile({ r: 'ai', i: IC.ctl, e: 'AI CONTROL', n: 'AI管制室', b: !pass ? 'ログインすると表示します' : !any ? '利用枠と担当作業をまとめて見る' : `利用可能 <b class="num">${D.yes.length}</b> · 残り少 <b class="num">${D.low.length}</b><br>稼働中 <b class="num">${D.run.length}</b> · 承認待ち <b class="num">${D.ask.length}</b>`, f: D && D.unk.length ? `未確認 ${D.unk.length}` : '利用枠・担当作業', tc: 'rgba(0,150,110,.25)' }); };
function aicRe() { if (route() === 'ai' || route() === 'home') softRender(); }
/* 1分ごとに、リセットまでの時間と「未確認」への切り替わりを描き直す */
function aicTick() { if (document.visibilityState === 'hidden' || !pass) return; if (route() === 'home') { const b = $('#aiBox'); if (b) hxFill(b, aicHome()); } else if (route() === 'ai' && AIC_ANY() && !document.querySelector('.aicdn[open]')) softRender(); }

/* app.js の起動の直前に1回だけ呼ぶ */
function aictlInit() {
  IC.ctl = P('<path d="M4 14a8 8 0 0116 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.5"/><path d="M3 18h18M6 21h12"/>');
  VIEWS.ai = aicView; HX2_W.ai = () => hxBox('aiBox', aicHome());
  Object.assign(ACT, {
    aicQm: a => { const k = a.dataset.v, s = aicSv(k), e = document.querySelector(`[data-qk="${k}"]`), v = e ? e.value : ''; S.aicMd = { ...(S.aicMd || {}), [k]: aicMode(s) === 'used' ? 'left' : 'used' }; render(); const n = document.querySelector(`[data-qk="${k}"]`); if (n) { n.value = v; n.focus(); } },
    aicGo: a => { const e = document.getElementById('aic-' + a.dataset.v); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); },
    aicRec: a => { if (pass) aicRecSheet(a.dataset.v); }, aicSave: a => { if (pass) aicSave(a.dataset.v); },
    aicAdd: a => { if (pass) aicAddSheet(a.dataset.v); }, aicSet: a => { if (pass) aicSetSheet(a.dataset.v); },
    aicAddSave: a => { const k = a.dataset.v, lb = $('#aicLb').value.trim(), per = $('#aicPer').value; if (!pass || !AIC_PER[per]) return; if (!lb) { toast('名前を入れてください'); return; } if (aicWins(k).some(q => norm(q.lb) === norm(lb) && q.per === per)) { toast('同じ枠がもうあります'); return; }
      put('health', { t: 'aiq', id: uid(`aiq:${k}:x`), cu: 1, pool: k, lb, per, left: null, mk: Date.now() }); render(); aicRecSheet(k); },
    aicClr: a => { const r = get('health', a.dataset.id); if (!r) return; put('health', { ...r, left: null, n: null, reset: null, at: 0 }); closeSheet(); toast('未確認にもどしました'); aicRe(); },
    aicQDel: a => { const r = get('health', a.dataset.id); if (!r || !confirm(`「${r.lb}」の枠を消しますか？`)) return; del('health', r.id); closeSheet(); aicRe(); },
    aicSetSave: a => { const k = a.dataset.v, u = $('#aicU').value.trim(); if (!pass) return; if (u && !safeUrl(u)) { toast('アドレスは https:// から入れてください'); return; }
      put('health', { t: 'aia', id: 'aia:' + k, plan: $('#aicPl').value.trim(), models: $('#aicMo').value.trim(), st: $('#aicSt').value, url: u, hide: $('#aicHi').checked ? 1 : 0, ...($('#aicViaS') ? { via: $('#aicViaS').value } : {}) }); closeSheet(); toast('保存しました'); aicRe(); },
    aicJob: a => { if (pass) aicJobSheet(a.dataset.id, a.dataset.v); },
    aicJobSave: a => { const ti = $('#aicTi').value.trim(), u = $('#aicJu').value.trim(), [svc, use] = $('#aicWho').value.split('|'); if (!pass) return; if (!ti) { toast('作業の名前を入れてください'); return; } if (u && !safeUrl(u)) { toast('アドレスは https:// から入れてください'); return; }
      const old = (a.dataset.id && get('health', a.dataset.id)) || {}, now = Date.now(); put('health', { ...old, t: 'aij', id: old.id || uid('aij:'), ti, svc, use, st: $('#aicJs').value, url: u, memo: $('#aicJm').value.trim(), at: old.at || now, up: now }); closeSheet(); toast('保存しました'); aicRe(); },
    aicJobDel: a => { const j = get('health', a.dataset.id); if (!j || !confirm(`「${j.ti}」を消しますか？`)) return; del('health', j.id); closeSheet(); aicRe(); },
  });
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('.aicqk'); if (f) { e.preventDefault(); aicQuickSave(f.dataset.k); } });
  setInterval(aicTick, 60e3);
}
