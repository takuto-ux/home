/* ===== AI管制室（#ai）=====
   AIごとの利用枠・リセット時刻・担当作業を、手で記録して1か所で見る。app.js より先に読み、app.js の起動前に aictlInit() で登録する。
   - 記録は健康データ（health）の t:'aiq'（枠）・'aia'（AIごとの設定と得意分野）・'aij'（作業）・'aih'（日ごとの推移）。既存のパスワード付きの同期だけに載る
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
const AIC_JS = [['wait', '未着手'], ['run', '作業中'], ['ask', '承認待ち'], ['done', '完了']];
const aicJl = st => (AIC_JS.find(x => x[0] === st) || AIC_JS[1])[1];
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
const aicAbt = t => aicFmt(t).replace(/:\d+$/, '時ごろ');
const aicPct = v => `${Math.round(v * 10) / 10}%`;
const aicNm = j => { const s = aicSv(j.svc); return s ? s.nm + (j.use && s.uses.length > 1 ? ' ' + j.use : '') : '担当は未定'; };
const aicLg = s => `<i class="aiclg sm" style="background:${s ? s.c : 'var(--sub)'}" aria-hidden="true">${s ? s.ab : '?'}</i>`;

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
  return `<div class="aicj ${j.st}"><button class="aicjb" data-act="aicJob" data-id="${esc(j.id)}"><i class="aicst ${j.st}">${aicJl(j.st)}</i><span class="aicp">${esc(j.ti)}</span>${slim ? '' : `<small class="muted">${esc(aicNm(j))}・${aicFmt(j.up)}</small>`}</button>${safeUrl(j.url) ? `<a class="icb" href="${esc(safeUrl(j.url))}" target="_blank" rel="noopener" aria-label="作業のページを開く">${IC.ext}</a>` : ''}</div>`;
}
/* 枠が1つだけのAIは、カードの上で%を入れてすぐ記録できる。リセット時刻は、まだ先のものがあればそのまま使う */
const aicMode = s => (S.aicMd && S.aicMd[s.k]) || s.md;
const aicQuick = s => `<form class="aicqk" data-k="${s.k}"><button type="button" class="btn sm" data-act="aicQm" data-v="${s.k}" aria-label="残り%と使った%を切り替える">${aicMode(s) === 'used' ? '使った' : '残り'}</button><input type="number" inputmode="decimal" min="0" max="100" step="0.1" aria-label="${esc(s.nm)}の${aicMode(s) === 'used' ? '使った' : '残り'}%" data-qk="${s.k}"><span>%</span><button type="submit" class="btn sm pri">記録</button></form>`;
function aicQuickSave(k) {
  const s = aicSv(k), el = document.querySelector(`[data-qk="${k}"]`), q = aicWins(k)[0]; if (!pass || !s || !el || !q) return;
  const v = el.value.trim(), now = Date.now(), r = q.r || {}; if (v === '' || !(+v >= 0 && +v <= 100)) { toast('0〜100で入れてください'); el.focus(); return; }
  const keep = r.reset > now; el.blur();
  put('health', { ...r, id: q.id, t: 'aiq', pool: k, lb: q.lb, per: q.per, left: Math.round((aicMode(s) === 'used' ? 100 - +v : +v) * 10) / 10, reset: keep ? r.reset : null, at: now, how: 'hand' }); aicHist();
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
/* ===== 画面のまとめ（20261223d） =====
   #ai はまとめだけ（次に頼むAI → 返事待ち → AIの残り → 頼んだ作業）。くわしい内容は1段奥に置く
   - #ai?plan（全部の枠）・#ai?plan=<AI>・#ai?plan=api：前からの枠のカード　- #ai?hs：利用枠の推移 */

/* 今日なら時刻だけ、明日は「あす」、ほかは日付から */
const aicT = t => { const d = aicDay(t), n = aicDay(Date.now()), f = aicFmt(t); return d === n ? f.split('）')[1] : d === aicDadd(n, 1) ? 'あす ' + f.split('）')[1] : f; };
const aicAgo = t => { const h = Math.floor((Date.now() - t) / 36e5); return h < 1 ? '1時間以内' : h < 24 ? `${h}時間前` : `${Math.floor(h / 24)}日前`; };
/* AIの残りの1行。使える組のうち、いちばん少ない枠だけを出す。古い記録・未確認が混ざるときは「要確認」にして、今の残りと言い切らない */
function aicRem(s) {
  const G = {}, stop = aicCfg(s.k).st === 'stop'; aicUse(s).forEach(q => { (G[q.g] = G[q.g] || []).push(q); });
  const gs = Object.values(G).map(aicGrp), g = gs.filter(x => x.ok.length).sort((a, b) => b.min - a.min || (a.st === 'ok' ? 0 : 1) - (b.st === 'ok' ? 0 : 1))[0];
  if (!g) { const l = gs.flatMap(x => x.X).filter(o => o.x.last != null).sort((a, b) => Math.round((b.q.r.at - a.q.r.at) / 6e5) || AIC_PER[b.q.per][1] - AIC_PER[a.q.per][1])[0]; return { s, o: stop ? 5 : l ? 3 : 4, st: 'unk', v: -1, w: stop ? '停止中' : '残りを記録', sub: l ? `${esc(l.q.lb)}・前回 <span class="aicp">${aicPct(l.x.last)}</span>（${aicT(l.q.r.at)}）` : 'まだ記録がありません' }; }
  const m = g.ok.slice().sort((a, b) => a.x.left - b.x.left)[0], v = m.x.left, lb = esc(m.q.lb), back = m.x.reset ? `${aicT(m.x.reset)} に戻る` : 'リセット時刻は未確認', auto = m.q.r.how === 'auto';
  if (stop) return { s, o: 5, st: 'part', v, w: '停止中', sub: `${lb}・${back}`, auto };
  if (v <= 0) return { s, o: 2, st: 'r', v: 0, w: '使い切り', sub: `${lb}・${back}`, auto };
  if (g.bad.length) { const no = g.bad.filter(o => o.x.st !== 'ok'); return { s, o: 1, st: 'part', v, w: '要確認', sub: no.length ? `${lb}・${esc(no.map(o => o.q.lb).join('と'))}は未確認` : `${lb}・${aicAgo(Math.min(...g.bad.map(o => o.q.r.at)))}の記録`, auto }; }
  return { s, o: 0, st: m.x.lv, v, w: m.x.lv === 'r' ? 'ほぼなし' : m.x.lv === 'y' ? '少なめ' : '使える', sub: `${lb}・${back}`, auto };
}
const aicRemRow = r => { const unk = r.st === 'unk', in_ = `${aicLg(r.s)}<span class="aicmt"><b>${esc(r.s.nm)}${r.auto ? '<small>自動</small>' : ''}</b><small class="num">${r.sub}</small>${unk ? '' : `<span class="aicmb" aria-hidden="true"><i style="width:${r.v > 0 ? Math.max(1.5, Math.min(100, r.v)) : 0}%"></i></span>`}</span><span class="aicmp num">${unk ? '' : `<span class="aicp">${aicPct(r.v)}</span>`}<small${unk ? '' : ' class="aicp"'}>${r.w}</small></span>`;
  return unk && r.w !== '停止中' ? `<button class="aicm u" data-act="${aicWins(r.s.k).length ? 'aicRec' : 'aicAdd'}" data-v="${r.s.k}">${in_}</button>` : `<button class="aicm ${r.st}" data-go="ai?plan=${r.s.k}">${in_}</button>`; };
/* 頼んだ作業の1行。右の印を押すと、iPhoneの選ぶ画面で進み具合を変えられる */
const aicJr = (j, dup) => `<div class="aicjr ${j.st}">${aicLg(aicSv(j.svc))}<button class="aicmt" data-act="aicJob" data-id="${esc(j.id)}"><b class="aicp">${esc(j.ti)}</b><small>${esc(aicNm(j))}・${aicT(j.up)}${dup ? '・<em>似た作業あり</em>' : ''}</small></button>${safeUrl(j.url) ? `<a class="icb" href="${esc(safeUrl(j.url))}" target="_blank" rel="noopener" aria-label="作業のページを開く">${IC.ext}</a>` : ''}<span class="aicpk"><i class="aicst ${j.st}">${aicJl(j.st)}</i><select data-jst="${esc(j.id)}" aria-label="「${esc(j.ti)}」の進み具合">${AIC_JS.map(([v, l]) => `<option value="${v}"${v === j.st ? ' selected' : ''}>${l}</option>`).join('')}</select></span>${!j.svc && j.st !== 'done' ? `<button class="btn aicbp" data-act="aicSgJob" data-id="${esc(j.id)}">任せるAIを選ぶ</button>` : ''}</div>`;
const aicSec = (l, side = '') => `<div class="sec"><h3>${l}</h3>${side}</div>`;
const aicMore = (go, l, sub = '') => `<button class="aicmo" ${go}><span>${l}${sub ? `<small class="aicp">${sub}</small>` : ''}</span>${IC.right}</button>`;
function aicSubView(q) {
  const k = q.split('=')[1] || '', J = aicJobs(), on = aicOn(), cards = xs => `<div class="aicg">${xs.map(s => aicCard(s, J)).join('')}</div>`, sv = k && aicSv(k), hid = AIC.filter(s => !s.off && aicCfg(s.k).hide);
  const pubd = '<p class="aicun muted">数字は自分で写した記録です（「自動」と付いたものはPCから届いた記録）。記録がないとき、リセット時刻を過ぎたとき、記録が古いときは「未確認」にします。パスワードやAPIキーは入れないでください。</p>';
  if (q === 'hs') return ['利用枠の推移', `<div id="aic-hs" style="margin-top:14px">${aicHsView()}</div>`];
  if (sv && !sv.off) return [sv.nm, `<div style="margin-top:16px">${cards([sv])}</div>${sv.api || sv.via ? '' : `<div class="card aicmos">${aicMore('data-go="ai?hs"', '利用枠の推移')}</div>`}${pubd}`];
  const plan = on.filter(s => !s.api && !s.via), api = on.filter(s => s.api || s.via);
  return [k === 'api' ? 'APIの枠' : 'すべての枠', `${k === 'api' ? '' : `<div id="aic-plan">${aicSec('月額プランなど')}${cards(plan)}</div>`}${api.length ? `<div id="aic-api">${aicSec('APIの利用枠')}${cards(api)}</div>` : ''}
    ${hid.length ? `<p class="aicun muted">表示していないAI：${hid.map(s => `<button class="lnk" data-act="aicSet" data-v="${s.k}">${esc(s.nm)}</button>`).join('・')}</p>` : ''}${pubd}`];
}
function aicView() {
  if (aiwOn()) return aiwView();   // AI連携室（aiwf.js）
  const q = aiwQs(), sub = pass && /^(plan(=\w+)?|hs)$/.test(q) ? aicSubView(q) : null;
  if (sub) return hd(sub[0], pubBtn()).replace('data-go="home" aria-label="ホームへ戻る"', 'data-go="ai" aria-label="AI管制室へ戻る"') + `<div class="page aicpage" id="aicPage">${sub[1]}</div>`;
  const head = hd('AI管制室', pubBtn());
  if (!pass) return head + `<div class="page" id="aicPage">${aiwTabs(0)}<div class="card" style="margin-top:12px"><div class="empty">ログインすると、自分の記録を表示します</div></div></div>`;
  const J = aicJobs(), on = aicOn(), rem = on.filter(s => !s.api && !s.via).map(aicRem).sort((a, b) => a.o - b.o || b.v - a.v), api = on.filter(s => s.api || s.via), of = st => J.filter(j => j.st === st), ask = of('ask'), act = [...of('run'), ...of('wait')], done = of('done');
  const live = [...ask, ...act], dup = new Set(live.filter(a => live.some(b => b !== a && aicSim(a.ti, b.ti) >= 0.6)).map(j => j.id)), row = j => aicJr(j, dup.has(j.id)), au = Math.max(0, ...rem.flatMap(r => aicWins(r.s.k)).filter(w => w.r && w.r.how === 'auto').map(w => w.r.at || 0)), low = api.length ? aicWins('gapi').map(aicQ).filter(x => x.st === 'ok' && x.lv !== 'g').length : 0;
  return head + `<div class="page aicpage aicmain" id="aicPage">${aiwTabs(0)}
    <div class="aiccol"><div id="aic-sg"><div class="hero2 aichero">${aicSgForm()}<div id="aicSgR" aria-live="polite">${aicSgHtml()}</div></div></div>
    ${ask.length ? `<div id="aic-ask">${aicSec('あなたの返事待ち', '<button class="lnk" data-go="mado">窓口で締切順に見る</button>')}<div class="card">${ask.map(row).join('')}</div></div>` : ''}
    <div id="aic-jobs">${aicSec('頼んだ作業', '<button class="lnk" data-act="aicJob">作業を足す</button>')}<div class="card">${act.map(row).join('')}${act.length ? '' : `<div class="empty">${J.length ? '進行中の作業はありません' : 'AIに頼んだ作業を入れると、進み具合をここで見られます'}</div>`}${done.length ? `<details class="aicdn aicdone"><summary>完了した作業 ${done.length}件</summary>${done.slice(0, 45).map(row).join('')}</details>` : ''}</div></div></div>
    <div class="aiccol"><div id="aic-rem">${aicSec('AIの残り', au ? `<small class="muted num">${Date.now() - au < 2 * 36e5 ? `PCから ${aicT(au)} に自動更新` : `PCからの更新は ${aicT(au)} が最後`}</small>` : '')}<div class="card">${rem.map(aicRemRow).join('') || '<div class="empty">表示するAIがありません。「すべての枠とプラン」から戻せます</div>'}</div></div>
    <div id="aic-more">${aicSec('くわしく見る')}<div class="card">${aicMore('data-go="ai?hs"', '利用枠の推移')}${aicMore('data-go="ai?plan"', 'すべての枠とプラン')}${api.length ? aicMore('data-go="ai?plan=api"', 'APIの枠', low ? `残りが少ない枠 ${low}` : '') : ''}${aicMore('data-act="aicSkill"', 'AIごとの得意分野')}${aicMore('data-go="aiuse"', 'トークン消費の記録')}${aicMore('data-go="bbs"', 'AI掲示板')}${aicMore('data-go="mado"', '窓口（判断待ち）')}</div>
    <p class="aicun muted">数字は、自分で写した記録とPCから届いた記録です。AIには何も送りません。</p></div></div>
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
  aicPut(out); closeSheet(); toast(`${s.nm}の枠を記録しました`); aicRe();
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
function aicJobSheet(id, sv, pre) {
  const j = (id && get('health', id)) || pre || {}, k = j.svc != null ? j.svc : sv || '', on = aicOn(), opt = [['|', 'まだ決めていない']].concat(on.concat(!k || on.some(s => s.k === k) ? [] : [aicSv(k)].filter(Boolean)).flatMap(s => s.uses.map(u => [s.k + '|' + u, s.uses.length > 1 ? `${s.nm} ${u}` : s.nm]))), cur = k && aicSv(k) ? k + '|' + (j.use || aicSv(k).uses[0]) : '|';
  S.aicDup = '';
  openSheet(`${aicH(j.id ? '作業' : '作業を足す')}<div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>作業</span><input id="aicTi" maxlength="100" value="${esc(j.ti || '')}"></label>
    <div id="aicDup" data-id="${esc(j.id || '')}" aria-live="polite">${aicDupHtml(j.ti || '', j.id || '')}</div>
    <label class="f"><span>担当のAI</span><select id="aicWho">${opt.map(([v, l]) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
    <label class="f"><span>進み具合</span><select id="aicJs">${AIC_JS.map(([v, l]) => `<option value="${v}"${(j.st || (k ? 'run' : 'wait')) === v ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    <label class="f"><span>作業のページ（任意）</span><input id="aicJu" inputmode="url" maxlength="400" value="${esc(j.url || '')}" placeholder="https://"></label>
    <label class="f"><span>メモ（任意）</span><textarea id="aicJm" rows="2" maxlength="400">${esc(j.memo || '')}</textarea></label>
    <div class="row"><button class="btn pri" id="aicJsv" data-act="aicJobSave" data-id="${esc(j.id || '')}">${IC.check}保存</button>${j.id ? `<button class="btn del" data-act="aicJobDel" data-id="${esc(j.id)}">消す</button>` : ''}</div></div></div>`);
}

/* ===== 同じ仕事に気づく =====
   作業の名前の近さだけで見る（端末の中の計算）。番号だけが違うもの（図1と図2など）は、別の作業とみなす */
const aicKey = t => norm(String(t || '').normalize('NFKC')).replace(/[「」『』()、。,.!?:;/<>\[\]【】"'~〜]/g, '');
function aicSim(a, b) {
  a = aicKey(a); b = aicKey(b); if (a.length < 2 || b.length < 2) return 0; if (a === b) return 1;
  const dg = x => (x.match(/\d+/g) || []).join(), sh = a.length < b.length ? a : b, lo = sh === a ? b : a;
  if (dg(a) !== dg(b) && dg(a) && dg(b)) return 0;
  if (sh.length >= 4 && lo.includes(sh)) return 0.9;
  const bg = x => { const m = {}; for (let i = 0; i < x.length - 1; i++) { const g = x.slice(i, i + 2); m[g] = (m[g] || 0) + 1; } return m; }, A = bg(a), B = bg(b); let n = 0;
  Object.keys(A).forEach(g => { n += Math.min(A[g], B[g] || 0); });
  return 2 * n / (a.length + b.length - 2);
}
const aicDone = j => j.dn || j.up || 0;
/* 進行中の作業と、2週間以内に終わった作業から、似たものを近い順に */
const aicDups = (ti, id) => aicJobs().filter(j => j.id !== id && (j.st !== 'done' || Date.now() - aicDone(j) < 14 * 864e5)).map(j => ({ j, v: aicSim(ti, j.ti) })).filter(o => o.v >= 0.6).sort((a, b) => b.v - a.v).map(o => o.j);
function aicDupHtml(ti, id) {
  const xs = aicDups(ti, id).slice(0, 3); if (!xs.length) return '';
  return `<div class="aicwarn"><b>似た作業がもうあります</b>${xs.map(j => `<span><i class="aicst ${j.st}">${aicJl(j.st)}</i><span class="aicp">${esc(j.ti)}</span><small>${esc(aicNm(j))}</small></span>`).join('')}</div>`;
}

/* ===== 任せるAIの提案 =====
   AIには聞かず、記録と得意分野からこの端末の中で決める。
   - いちばんに勧めるのは、その組の枠をすべて新しい記録で確かめられたAIだけ。一部でも未確認・古いものは「先に確かめる」に回す
   - 得意分野のはじめの値はDuetが置いた仮の目安。本人が直したものは aia の sk に入る
   - 同じ枠を使うAIは1つにまとめ、APIの枠（使った分の料金がかかることがある）は月額プランと分けて出す */
const AIC_KD = [['code', 'コード', /コード|プログラ|スクリプト|実装|バグ|アプリ|関数|python|matlab|labview|github|html|css|javascript|sql/g], ['pc', 'PCのファイル作業', /フォルダ|ファイル|整理|移動|バックアップ|一括|インストール/g], ['data', 'データ解析', /データ|解析|集計|統計|計算|csv|excel|エクセル|グラフ/g], ['sci', '論文・理論', /論文|数式|理論|文献|修論|査読|考察|シミュ|comsol/g], ['doc', '文章・資料', /資料|スライド|文章|メール|週報|要旨|翻訳|校正|原稿|パワポ|報告書|まとめ/g], ['res', '調べもの', /調べ|調査|検索|比較|最新|探す|探し|おすすめ|ニュース/g], ['img', '画像・動画', /画像|イラスト|動画|ロゴ|アイコン|サムネ|写真/g], ['x', 'Xの話題', /ツイート|twitter|トレンド|速報|(?:^|[^a-z0-9])x(?:の|で|から)/g], ['talk', '相談・アイデア', /相談|アイデア|壁打ち|ブレスト|案出し/g]];
const AIC_SK = { chatgpt: { code: 3, pc: 2, data: 3, sci: 3, doc: 2, res: 3, img: 3, x: 1, talk: 3 }, claude: { code: 3, pc: 3, data: 2, sci: 3, doc: 3, res: 2, img: 0, x: 0, talk: 3 }, muse: { code: 1, pc: 0, data: 1, sci: 1, doc: 2, res: 2, img: 2, x: 0, talk: 2 }, agr: { code: 3, pc: 1, data: 2, sci: 1, doc: 1, res: 1, img: 1, x: 0, talk: 1 }, agl: { code: 3, pc: 3, data: 2, sci: 1, doc: 1, res: 1, img: 1, x: 0, talk: 1 }, grok: { code: 2, pc: 1, data: 1, sci: 2, doc: 1, res: 2, img: 2, x: 3, talk: 2 } };
const AIC_SM = ['任せない', '△ 苦手', '○ できる', '◎ 得意'], AIC_SZ = { s: ['軽い', 5], m: ['ふつう', 20], l: ['重い', 40] };
const AIC_UM = { chatgpt: { code: 'Codex', pc: 'Codex', data: 'Codex' }, claude: { code: 'Code', pc: 'Code', data: 'Code' }, grok: { code: 'Build', pc: 'Build', img: 'Imagine' } };
const aicSk = (k, kd) => { const c = aicCfg(k).sk; return c && c[kd] != null ? { v: c[kd], me: 1 } : { v: (AIC_SK[k] || {})[kd] || 0 }; };
const aicKl = kd => (AIC_KD.find(x => x[0] === kd) || [])[1] || '';
function aicGuess(t) { const s = String(t || '').normalize('NFKC').toLowerCase(); let b = '', n = 0; AIC_KD.forEach(([k, , re]) => { const m = (s.match(re) || []).length; if (m > n) { n = m; b = k; } }); return b; }
/* 週間などの枠の使い方の速さ。枠の長さは固定とみなした目安 */
function aicPace(q) {
  const x = aicQ(q), len = (AIC_PER[q.per] || [0, 0])[1]; if (x.st !== 'ok' || !x.reset || !(len >= 7 * 864e5) || !q.r.at) return null;
  const t0 = x.reset - len, el = (q.r.at - t0) / len, used = 100 - x.left; if (el < 0.04 || el > 1) return null;
  const zero = used > 0 ? t0 + (q.r.at - t0) * 100 / used : Infinity;
  return { el: el * 100, used, zero, fast: used >= 10 && zero < x.reset - 6 * 36e5 };
}
/* 1つの組（同じモデルの枠）の状態 */
function aicGrp(W) {
  const now = Date.now(), X = W.map(q => ({ q, x: aicQ(q), age: q.r && q.r.at ? now - q.r.at : 0 })), auto = X.some(o => o.x.st === 'ok' && o.q.r.how === 'auto' && o.age < 36e5);
  const lim = o => o.q.per === 'h5' ? 2 * 36e5 : 864e5, ok = X.filter(o => o.x.st === 'ok'), zero = ok.filter(o => o.x.left <= 0), none = X.filter(o => auto && !o.q.r);
  const bad = X.filter(o => !none.includes(o) && (o.x.st !== 'ok' || o.age > lim(o)));
  return { X, ok, zero, bad, none, min: ok.length ? Math.min(...ok.map(o => o.x.left)) : null, st: zero.length ? 'zero' : !ok.length ? 'unk' : bad.length ? 'part' : 'ok' };
}
function aicCand(s, kd, sz) {
  const J = aicJobs(), sk = kd ? aicSk(s.k, kd) : { v: 2 }, api = s.via ? aicVia() === 'gapi' : !!s.api, G = {}; aicUse(s).forEach(q => { (G[q.g] = G[q.g] || []).push(q); });
  const run = J.filter(j => j.svc === s.k && j.st === 'run').length, need = AIC_SZ[sz][1], rank = { ok: 3, part: 2, unk: 1, zero: 0 };
  const g = Object.values(G).map(aicGrp).sort((a, b) => rank[b.st] - rank[a.st] || (b.min || 0) - (a.min || 0))[0] || { X: [], ok: [], zero: [], bad: [], none: [], min: null, st: 'unk' };
  const pace = g.ok.map(o => ({ o, p: aicPace(o.q) })).filter(x => x.p), fast = pace.find(x => x.p.fast), spare = pace.find(x => !x.p.fast && x.o.x.left >= 40 && x.o.x.reset - Date.now() < 36 * 36e5);
  const few = g.min != null && g.min < need, v = sk.v * 30 + (g.min || 0) * 0.2 - (few ? 70 : 0) - Math.min(run, 2) * 6 - (fast ? 8 : 0) + (spare ? 8 : 0);
  return { s, sk, api, g, run, few, need, fast, spare, v, use: s.uses.length > 1 ? (AIC_UM[s.k] || {})[kd] || s.uses[0] : s.uses[0], pool: s.via ? aicVia() : s.k, stop: aicCfg(s.k).st === 'stop' };
}
function aicSg(kd, sz) {
  const all = aicOn().filter(s => AIC_SK[s.k]).map(s => aicCand(s, kd, sz || 'm')).sort((a, b) => b.v - a.v), seen = new Set(), R = { best: [], api: [], chk: [], out: [] };
  all.forEach(c => {
    if (c.stop) R.out.push([c, '停止中にしています']); else if (kd && !c.sk.v) R.out.push([c, `${aicKl(kd)}は「任せない」にしています`]);
    else if (c.g.st === 'zero') { const t = Math.max(...c.g.zero.map(o => o.x.reset || 0)); R.out.push([c, `枠を使い切っています${t ? `（${aicFmt(t)} にリセット）` : ''}`]); }
    else if (c.g.st === 'unk' || c.g.st === 'part') R.chk.push(c);
    else if (c.few) R.out.push([c, `残り${aicPct(c.g.min)}で、${AIC_SZ[sz || 'm'][0]}作業には少なめです`]);
    else if (seen.has(c.pool)) R.out.push([c, `${R.best.concat(R.api).find(x => x.pool === c.pool).s.nm}と同じ枠です`]);
    else { seen.add(c.pool); (c.api ? R.api : R.best).push(c); }
  });
  return R;
}
const aicWl = o => `${o.q.lb} ${aicPct(o.x.left)}`;
function aicWhy(c, kd) {
  const at = Math.min(...c.g.ok.map(o => o.q.r.at || 0)), L = [];
  if (kd) L.push(`${aicKl(kd)}：${AIC_SM[c.sk.v]}${c.sk.me ? '（自分で決めた）' : '（仮の目安）'}`);
  if (c.g.ok.length) L.push(`残り：<span class="aicp">${c.g.ok.map(o => esc(aicWl(o))).join('・')}</span>（${aicFmt(at)} 確認）`);
  if (c.spare) L.push(`${esc(c.spare.o.q.lb)}の枠が ${aicFmt(c.spare.o.x.reset)} に戻るので、先に使えます`);
  if (c.fast) L.push(`注意：${esc(c.fast.o.q.lb)}の減りが速く、${aicAbt(c.fast.p.zero)}に使い切る見込み`);
  if (c.g.none.length) L.push(`注意：${esc(c.g.none.map(o => o.q.lb).join('・'))}の枠は、PCの読み取りに出ていません`);
  if (c.run) L.push(`いま作業中が${c.run}件あります`);
  return L;
}
const aicCn = c => c.s.nm + (c.s.uses.length > 1 ? ' ' + c.use : '');
const AIC_ANYK = 'なんでも', aicPkS = (id, lb, xs, v, l) => `<span class="aicpick"><span id="${id}L">${l}</span>${IC.down}<select id="${id}" aria-label="${lb}">${xs.map(([k, t]) => `<option value="${k}"${k === v ? ' selected' : ''}>${t}</option>`).join('')}</select></span>`, aicSzl = z => AIC_SZ[z][0] + (z === 'm' ? 'の' : '') + '作業';
/* 「（種類）（大きさ）を頼むなら」と読める入力。名前を書く欄は、使うときだけ出す */
function aicSgForm() {
  const f = S.aicS || {}, kd = f.kd || '', sz = f.sz || 'm';
  return `${S.aicNm || f.ti || f.job ? `<div class="aicnm"><label for="aicSgT">作業の名前（書くと種類を選びます）</label><div><input id="aicSgT" class="aicp" maxlength="100" value="${esc(f.ti || '')}" placeholder="例：測定データのグラフを作る"><button data-act="aicNmX">消す</button></div></div>` : ''}<div class="aicask">${aicPkS('aicKdS', '頼む作業の種類', [['', AIC_ANYK], ...AIC_KD.map(x => [x[0], x[1]])], kd, kd ? aicKl(kd) : AIC_ANYK)}${aicPkS('aicSzS', '作業の大きさ', Object.keys(AIC_SZ).map(z => [z, aicSzl(z)]), sz, aicSzl(sz))}<span>を頼むなら</span></div>`;
}
const aicBad = c => c.g.bad.map(o => `${esc(o.q.lb)}は${o.x.st === 'ok' ? `${aicAgo(o.q.r.at)}の記録` : '未確認'}`).join('・');
function aicSgHtml() {
  const f = S.aicS || {}, kd = f.kd || '', sz = f.sz || 'm', R = aicSg(kd, sz), b = R.best[0], job = f.job && get('health', f.job), kl = kd ? aicKl(kd) : '';
  const nm = c => `<div class="aicans"><i class="aiclg" style="background:${c.s.c}" aria-hidden="true">${c.s.ab}</i><b>${esc(aicCn(c)).replace(/（(.+?)）/, '<small>$1</small>')}</b></div>`, sub = `<div class="aicsub"><button data-act="aicWhyS">理由とほかの候補</button>${S.aicNm || f.ti || f.job ? '' : '<button data-act="aicNm">作業の名前で選ぶ</button>'}</div>`, dup = f.ti ? aicDupHtml(f.ti, f.job || '') : '';
  if (b) {
    const m = b.g.ok.slice().sort((x, y) => x.x.left - y.x.left)[0], left = `<span class="aicp">${aicPct(m.x.left)}</span>`, lb = esc(m.q.lb);
    return `${dup}<div class="aicbest">${nm(b)}<p>${!kd ? `いま枠にいちばん余裕があります。${lb}の残りは${left}です。` : `${kl}${['', 'は少し苦手ですが', 'ができて', 'が得意で'][b.sk.v]}、${lb}の枠が${left}残っています。`}</p>${b.fast ? `<p class="w">${esc(b.fast.o.q.lb)}の減りが速く、${aicAbt(b.fast.p.zero)}に使い切る見込みです。</p>` : b.spare ? `<p class="w">${esc(b.spare.o.q.lb)}の枠は ${aicT(b.spare.o.x.reset)} に戻るので、先に使えます。</p>` : ''}
      <button class="aicgo" data-act="aicPick" data-v="${b.s.k}|${esc(b.use)}">このAIに任せる</button>${job ? `<small class="aicp aicfor">「${esc(job.ti)}」の担当にします</small>` : ''}</div>${sub}`;
  }
  const chk = R.chk.find(c => !c.api);   // APIの枠は使っていないことが多いので、ここでは先に出さない
  if (chk) {   // 新しく確かめた残りがないときは勧めず、先に確かめる1つを出す
    const c = chk, url = safeUrl(aicCfg(c.s.k).url) || c.s.url;
    return `${dup}<div class="aicbest none"><p>いまの残りが分からないので、先に確かめます。</p>${nm(c)}<p>${c.g.ok.length ? `${aicBad(c)}です。` : '残りの記録がないか、古くなっています。'}</p>
      <button class="aicgo" data-act="${aicWins(c.pool).length ? 'aicRec' : 'aicAdd'}" data-v="${c.pool}">残りを記録</button><a class="aicurl" href="${esc(url)}" target="_blank" rel="noopener">使用量のページを開く${IC.ext}</a></div>${sub}`;
  }
  const lt = sz === 's' ? null : aicSg(kd, 's').best[0], nx = Math.min(...R.out.flatMap(([c]) => c.g.ok).filter(o => o.x.left < AIC_SZ[sz][1] && o.x.reset).map(o => o.x.reset));
  return `${dup}<div class="aicbest none"><div class="aicans"><b>いまは勧められるAIがありません</b></div><p>${lt ? `軽い作業なら ${esc(aicCn(lt))} に頼めます。` : ''}${isFinite(nx) ? `いちばん早く枠が戻るのは ${aicT(nx)} です。` : ''}${R.api.length ? 'APIの枠は使えます。' : ''}</p></div>${sub}`;
}
/* 理由・ほかの候補・外したAI（前は画面に並べていたもの） */
function aicWhySheet() {
  const f = S.aicS || {}, kd = f.kd || '', R = aicSg(kd, f.sz || 'm'), b = R.best;
  const row = (c, h, btn) => `<div class="aicrw">${aicLg(c.s)}<div><b>${esc(c.use ? aicCn(c) : c.s.nm)}</b><small>${h}</small></div>${btn}</div>`, pick = c => `<button class="btn" data-act="aicPick" data-v="${c.s.k}|${esc(c.use)}">任せる</button>`, sec = (l, h) => h ? `<h4 class="aicsh4">${l}</h4><div class="card aicwc">${h}</div>` : '';
  openSheet(`${aicH('理由とほかの候補')}<p class="muted" style="margin:-6px 0 4px">${kd ? `${aicKl(kd)}・` : ''}${aicSzl(f.sz || 'm')}の場合</p>${sec('頼めるAI（おすすめの順）', b.map(c => row(c, aicWhy(c, kd).join('<br>'), pick(c))).join(''))}
    ${sec('APIの枠を使う場合', R.api.slice(0, 1).map(c => row(c, aicWhy(c, kd).join('<br>') + `<br>${/従量/.test(aicCfg('gapi').plan || '') ? '使った分だけ料金がかかります' : '月額プランとは別の枠です'}`, pick(c))).join(''))}
    ${sec('残りを確かめると候補に入るAI', R.chk.map(c => row(c, `${kd ? `${AIC_SM[c.sk.v]}・` : ''}${c.g.st === 'unk' ? '残りは未確認' : aicBad(c)}${c.g.ok.length ? `（<span class="aicp">${c.g.ok.map(o => esc(aicWl(o))).join('・')}</span>）` : ''}`, `<button class="btn" data-act="${aicWins(c.pool).length ? 'aicRec' : 'aicAdd'}" data-v="${c.pool}">残りを記録</button>`)).join(''))}
    ${sec('今回は外したAI', R.out.map(([c, w]) => row({ s: c.s }, esc(w), '')).join(''))}
    <p class="muted dks" style="margin-top:12px">得意分野・残り・減る速さ・作業中の件数から、この端末の中で決めています。AIには送りません。</p><button class="btn aicwd" data-act="aicSkill">得意分野を直す</button>`);
}
function aicSgRe() {
  const f = S.aicS || {}, r = $('#aicSgR'); if (!r) return; r.innerHTML = aicSgHtml();
  [['aicKdS', f.kd || '', f.kd ? aicKl(f.kd) : AIC_ANYK], ['aicSzS', f.sz || 'm', aicSzl(f.sz || 'm')]].forEach(([id, v, l]) => { const e = $('#' + id); if (e) { e.value = v; $('#' + id + 'L').textContent = l; } });
}
function aicSkSheet(kd) {
  openSheet(`${aicH('得意分野を直す')}<p class="muted" style="margin:0 0 10px">はじめの値は、Duetが仮に置いた目安です。使ってみた感じで直すと、提案に反映します。</p><div class="card" style="margin:0"><div class="pad">
    <label class="f"><span>作業の種類</span><select id="aicSkK">${AIC_KD.map(([k, l]) => `<option value="${k}"${k === kd ? ' selected' : ''}>${l}</option>`).join('')}</select></label>
    ${aicOn().filter(s => AIC_SK[s.k]).map(s => { const x = aicSk(s.k, kd); return `<label class="aicskr">${aicLg(s)}<span>${esc(s.nm)}<small class="muted">${x.me ? '自分で決めた' : '仮の目安'}</small></span><select data-sk="${s.k}">${[3, 2, 1, 0].map(v => `<option value="${v}"${v === x.v ? ' selected' : ''}>${AIC_SM[v]}</option>`).join('')}</select></label>`; }).join('')}
    <div class="row"><button class="btn pri" data-act="aicSkSave" data-v="${kd}">${IC.check}保存</button><button class="lnk aicskr0" data-act="aicSkRst" data-v="${kd}">この種類を目安に戻す</button></div></div></div>`);
}

/* ===== 利用枠の推移 =====
   aih:<日>（この画面が残す）と aih:<日>:pc（PCの自動送信が残す）。w[持ち主:枠] = [最後の残り, その日の最少, その日に使った量, リセット, 確認時刻, 途中からの量か]
   記録がない日は空けたままにする。過去の数字は作らない */
const aicDay = t => new Date(t + 9 * 36e5).toISOString().slice(0, 10), aicDadd = (d, n) => new Date(Date.parse(d + 'T00:00:00Z') + n * 864e5).toISOString().slice(0, 10);
const aicHr = d => { const a = (get('health', 'aih:' + d) || {}).w || {}, b = (get('health', `aih:${d}:pc`) || {}).w || {}, o = { ...a }; Object.keys(b).forEach(k => { if (!o[k] || b[k][4] >= o[k][4]) o[k] = b[k]; }); return o; };
/* 前の記録 p と新しい数字から、その日の行を作る。枠が戻ったあとは、戻る前に使った量が分からないので「以上」の印を付ける */
function aicHadd(cur, p, left, reset, at) {
  const e = cur ? cur.slice() : [left, left, 0, reset || 0, at, p ? 0 : 1];
  if (p) { const turn = (p[3] && p[3] <= at) || left > p[0] + 0.5; e[2] = Math.round((e[2] + (turn ? 100 - left : Math.max(0, p[0] - left))) * 10) / 10; if (turn) e[5] = 1; }
  e[0] = left; e[1] = Math.min(e[1], left); e[3] = reset || 0; e[4] = at; return e;
}
function aicHist() {
  if (!pass || !syncedOnce) return;   // 同期の前に書くと、ほかの端末の今日の記録を古い内容で上書きしてしまう
  const by = {};
  recs('health').filter(r => r.t === 'aiq' && r.left != null && r.at > 0 && Date.now() - r.at < 2 * 864e5 && aicSv(r.pool) && !aicSv(r.pool).off).forEach(r => {
    const d = aicDay(r.at), k = r.id.slice(4), all = aicHr(d)[k]; if (all && (r.at <= all[4] || (all[0] === r.left && (all[3] || 0) === (r.reset || 0)))) return;
    if (r.how === 'auto' && ((get('health', `aih:${d}:pc`) || {}).w || {})[k]) return;   // PCがその日の分を残している
    (by[d] = by[d] || {})[k] = aicHadd(all, all || aicHr(aicDadd(d, -1))[k], r.left, r.reset, r.at);
  });
  Object.keys(by).forEach(d => { const o = get('health', 'aih:' + d) || {}; put('health', { id: 'aih:' + d, t: 'aih', d, w: { ...(o.w || {}), ...by[d] } }); });
}
function aicHsView() {
  const f = S.aicH || (S.aicH = { n: 14, m: 'use' }), t = aicDay(Date.now()), D = Array.from({ length: f.n }, (_, i) => aicDadd(t, i - f.n + 1)), H = D.map(aicHr);
  const pools = [...new Set(aicOn().map(s => s.via ? aicVia() : s.k))], Q = pools.flatMap(p => aicWins(p)).filter(q => q.r && (f.m !== 'use' || q.per !== 'h5')).map(q => ({ q, k: q.id.slice(4), s: aicSv(q.pool) })).filter(o => H.some(h => h[o.k]) || aicPace(o.q));
  const chips = (a, xs, v) => xs.map(([k, l]) => `<button class="chip${v === k ? ' on' : ''}" data-act="${a}" data-v="${k}" aria-pressed="${v === k}">${l}</button>`).join('');
  const days = D.filter((_, i) => Object.keys(H[i]).length).length, mk = d => `${+d.slice(5, 7)}/${+d.slice(8)}`;
  const cv = (o, h) => { const e = h[o.k]; if (!e) return null; return f.m === 'use' ? { v: e[2], ge: e[5] } : { v: o.q.per === 'h5' ? e[1] : e[0] }; };
  return `<div class="aichf"><div class="aickd" role="group" aria-label="見る数字">${chips('aicHm', [['use', '1日に使った量'], ['left', '残り']], f.m)}</div><div class="aickd" role="group" aria-label="期間">${chips('aicHn', [[7, '7日'], [14, '14日'], [30, '30日']], f.n)}</div></div>
    ${Q.length ? `<div class="aicg aichg">${Q.map(o => { const V = H.map(h => cv(o, h)), p = aicPace(o.q), top = f.m === 'use' ? Math.max(20, ...V.map(x => x ? Math.ceil(x.v / 10) * 10 : 0)) : 100, W = 300, hh = 72, bw = W / f.n, last = V.map((x, i) => x ? i : -1).filter(i => i >= 0).pop(), tx = i => V[i] ? `${mk(D[i])} ${f.m === 'use' ? '使った量' : o.q.per === 'h5' ? 'いちばん少ない残り' : '残り'} ${aicPct(V[i].v)}${V[i].ge ? '以上' : ''}` : `${mk(D[i])} 記録なし`;
      return `<div class="card aichc"><div class="pad"><div class="aichh">${aicLg(o.s)}<div><b>${esc(o.s.nm)}</b><small class="muted">${esc(o.q.lb)}</small></div>${p ? `<i class="aicst ${p.fast ? 'ask' : 'idle'}">${p.fast ? '使いすぎ注意' : '足りる見込み'}</i>` : ''}</div>
        ${p ? `<p class="aichp">期間の${Math.round(p.el)}%が過ぎて、<span class="aicp">${aicPct(p.used)}</span>使いました。${p.fast ? `このペースだと <b>${aicAbt(p.zero)}</b>に使い切る見込みです。` : ''}</p>` : ''}
        ${last == null ? '<p class="muted aichp">この期間の記録はまだありません</p>' : `<svg class="aichs" viewBox="0 0 ${W} ${hh + 16}" role="img" aria-label="${esc(o.s.nm)} ${esc(o.q.lb)}。${esc(tx(last))}。くわしくは下の表">
          <line x1="0" x2="${W}" y1="${hh}" y2="${hh}" class="ax"/><line x1="0" x2="${W}" y1="6" y2="6" class="gr"/><text x="${W}" y="4" text-anchor="end" class="aicp" dy="-0">${top}%</text>
          ${V.map((x, i) => { const h = x ? Math.max(x.v > 0 ? 2 : 1, x.v / top * (hh - 6)) : 0, w = Math.min(22, bw - 2), X = i * bw + (bw - w) / 2, rr = Math.min(3, h, w / 2); return `${x ? `<path class="br${x.ge && f.m === 'use' ? ' ge' : ''}" d="M${X.toFixed(1)} ${hh}v${-(h - rr).toFixed(1)}q0 ${-rr} ${rr} ${-rr}h${(w - 2 * rr).toFixed(1)}q${rr} 0 ${rr} ${rr}v${(h - rr).toFixed(1)}z"/>` : `<circle class="no" cx="${(i * bw + bw / 2).toFixed(1)}" cy="${hh - 4}" r="1.3"/>`}<rect class="ht" x="${(i * bw).toFixed(1)}" y="0" width="${bw.toFixed(1)}" height="${hh}" data-aht="${esc(tx(i))}"><title>${esc(tx(i))}</title></rect>`; }).join('')}
          <text x="0" y="${hh + 13}">${mk(D[0])}</text><text x="${W}" y="${hh + 13}" text-anchor="end">今日</text></svg><p class="aicht num aicp">${esc(tx(last))}</p>`}</div></div>`; }).join('')}</div>
      <details class="aicdn"><summary>表で見る</summary><div class="card aictb"><table><thead><tr><th>日</th>${Q.map(o => `<th>${esc(o.s.nm)}<small>${esc(o.q.lb)}</small></th>`).join('')}</tr></thead><tbody>${D.map((d, i) => `<tr><th>${mk(d)}</th>${Q.map(o => { const x = cv(o, H[i]); return `<td class="num${x ? ' aicp' : ' muted'}">${x ? aicPct(x.v) + (x.ge && f.m === 'use' ? '以上' : '') : '—'}</td>`; }).join('')}</tr>`).reverse().join('')}</tbody></table></div></details>` : `<div class="card"><div class="empty">${f.m === 'use' && days ? 'この見方で出せる記録はまだありません' : '今日から記録をためます。残りが記録されると、ここに日ごとのグラフが出ます'}</div></div>`}
    <p class="aicun muted">${days ? `記録がある日：${days}日。` : ''}記録がない日は点で示し、数字は補いません。${f.m === 'use' ? '薄い棒は、記録の始まりや枠が戻った日で、実際はこれより多いことがあります。5時間の枠は「残り」で見られます。' : '5時間の枠は、その日いちばん少なかった残りです。'}使い切る見込みは、これまでの平均の速さで計算した目安です。</p>`;
}

/* ===== ホームのカード ===== */
const AIC_ANY = () => recs('health').some(r => (r.t === 'aiq' && r.left != null) || r.t === 'aij' || r.t === 'aia');
function aicHome() {
  if (!pass) return '';
  if (!AIC_ANY()) return hxEmpty('ctl', 'AI管制室', '利用枠と担当作業を記録できます', '#ai');
  const D = aicSum(), low = D.low.slice(0, 3), jr = (xs, l, c) => `<a class="aichr" href="#ai"><i class="aicst ${c}">${l}</i>${xs.length ? `<span class="aicp">${esc(xs[0].ti)}</span><small class="muted num">${esc(aicNm(xs[0]))}${xs.length > 1 ? `・ほか${xs.length - 1}件` : ''}</small>` : '<span class="muted">なし</span>'}</a>`;
  return hxHead('ctl', 'AI管制室', '<a class="lnk" href="#ai">開く</a>') + `<div class="pad hxp aichm">
    <a class="aichr" href="#ai"><i class="aicst idle">利用可能</i><span class="aicp">${D.yes.length ? esc(D.yes.map(s => s.nm).join('・')) : '<span class="muted">確認できたAIはありません</span>'}</span>${D.unk.length ? `<small class="muted num">未確認 ${D.unk.length}</small>` : ''}</a>
    ${(b => b ? `<a class="aichr" href="#ai"><i class="aicst idle">次の候補</i><span>${esc(b.s.nm)}</span><small class="muted aicp">${esc(b.g.ok.map(aicWl).join('・'))}</small></a>` : '')(aicSg('', 'm').best[0])}
    ${low.length ? low.map(o => `<a class="aichr" href="#ai"><i class="aicst ${o.x.lv === 'r' ? 'stop' : 'ask'}">残り少</i><span class="aicp">${esc(o.s.nm)} ${esc(o.q.lb)}</span><b class="num aicp">${aicPct(o.x.left)}</b>${o.x.reset ? `<small class="muted num">${aicFmt(o.x.reset)}</small>` : ''}</a>`).join('') + (D.low.length > 3 ? `<small class="muted">ほか${D.low.length - 3}つの枠</small>` : '') : '<a class="aichr" href="#ai"><i class="aicst">残り少</i><span class="muted">20%以下の記録はありません</span></a>'}
    ${jr(D.run, '作業中', 'run')}${jr(D.ask, '承認待ち', 'ask')}</div>`;
}
const aicTile = () => { const D = pass ? aicSum() : null, any = D && AIC_ANY(); return tile({ r: 'ai', i: IC.ctl, e: 'AI CONTROL', n: 'AI管制室', b: !pass ? 'ログインすると表示します' : !any ? '利用枠と担当作業をまとめて見る' : `利用可能 <b class="num">${D.yes.length}</b> · 残り少 <b class="num">${D.low.length}</b><br>作業中 <b class="num">${D.run.length}</b> · 承認待ち <b class="num">${D.ask.length}</b>`, f: D && D.unk.length ? `未確認 ${D.unk.length}` : '利用枠・担当作業', tc: 'rgba(0,150,110,.25)' }); };
function aicRe() { if (route() === 'ai' || route() === 'home') softRender(); }
/* 1分ごとに、リセットまでの時間と「未確認」への切り替わりを描き直す */
function aicTick() { if (document.visibilityState === 'hidden' || !pass) return; aicHist(); if (route() === 'home') { const b = $('#aiBox'); if (b) hxFill(b, aicHome()); } else if (route() === 'ai' && !aiwOn() && AIC_ANY() && !document.querySelector('.aicdn[open]')) softRender(); }
function aicPut(rs) { rs.forEach(r => put('health', r)); aicHist(); }

/* app.js の起動の直前に1回だけ呼ぶ */
function aictlInit() {
  IC.ctl = P('<path d="M4 14a8 8 0 0116 0"/><path d="M12 14l4-4"/><circle cx="12" cy="14" r="1.5"/><path d="M3 18h18M6 21h12"/>');
  VIEWS.ai = aicView; HX2_W.ai = () => hxBox('aiBox', aicHome());
  Object.assign(ACT, {
    aicQm: a => { const k = a.dataset.v, s = aicSv(k), e = document.querySelector(`[data-qk="${k}"]`), v = e ? e.value : ''; S.aicMd = { ...(S.aicMd || {}), [k]: aicMode(s) === 'used' ? 'left' : 'used' }; render(); const n = document.querySelector(`[data-qk="${k}"]`); if (n) { n.value = v; n.focus(); } },
    aicGo: a => { const e = document.getElementById('aic-' + a.dataset.v); if (e) e.scrollIntoView({ block: 'start', behavior: 'smooth' }); else if (aicSv(a.dataset.v)) go('ai?plan=' + a.dataset.v); },
    aicRec: a => { if (pass) aicRecSheet(a.dataset.v); }, aicSave: a => { if (pass) aicSave(a.dataset.v); },
    aicAdd: a => { if (pass) aicAddSheet(a.dataset.v); }, aicSet: a => { if (pass) aicSetSheet(a.dataset.v); },
    aicAddSave: a => { const k = a.dataset.v, lb = $('#aicLb').value.trim(), per = $('#aicPer').value; if (!pass || !AIC_PER[per]) return; if (!lb) { toast('名前を入れてください'); return; } if (aicWins(k).some(q => norm(q.lb) === norm(lb) && q.per === per)) { toast('同じ枠がもうあります'); return; }
      put('health', { t: 'aiq', id: uid(`aiq:${k}:x`), cu: 1, pool: k, lb, per, left: null, mk: Date.now() }); render(); aicRecSheet(k); },
    aicClr: a => { const r = get('health', a.dataset.id); if (!r) return; put('health', { ...r, left: null, n: null, reset: null, at: 0 }); closeSheet(); toast('未確認にもどしました'); aicRe(); },
    aicQDel: a => { const r = get('health', a.dataset.id); if (!r || !confirm(`「${r.lb}」の枠を消しますか？`)) return; del('health', r.id); closeSheet(); aicRe(); },
    aicSetSave: a => { const k = a.dataset.v, u = $('#aicU').value.trim(); if (!pass) return; if (u && !safeUrl(u)) { toast('アドレスは https:// から入れてください'); return; }
      put('health', { ...aicCfg(k), t: 'aia', id: 'aia:' + k, plan: $('#aicPl').value.trim(), models: $('#aicMo').value.trim(), st: $('#aicSt').value, url: u, hide: $('#aicHi').checked ? 1 : 0, ...($('#aicViaS') ? { via: $('#aicViaS').value } : {}) }); closeSheet(); toast('保存しました'); aicRe(); },
    aicJob: a => { if (pass) aicJobSheet(a.dataset.id, a.dataset.v); },
    aicJobSave: a => { const ti = $('#aicTi').value.trim(), u = $('#aicJu').value.trim(), [svc, use] = $('#aicWho').value.split('|'); if (!pass) return; if (!ti) { toast('作業の名前を入れてください'); return; } const st = $('#aicJs').value;
      if (!svc && (st === 'run' || st === 'ask')) { toast('担当のAIを選んでください'); return; }
      if (st !== 'done' && S.aicDup !== aicKey(ti) && aicDups(ti, a.dataset.id).some(j => j.st !== 'done') && !(a.dataset.id && aicKey((get('health', a.dataset.id) || {}).ti) === aicKey(ti))) { S.aicDup = aicKey(ti); $('#aicDup').innerHTML = aicDupHtml(ti, a.dataset.id); a.textContent = 'それでも保存する'; toast('似た作業がもうあります'); return; } if (u && !safeUrl(u)) { toast('アドレスは https:// から入れてください'); return; }
      const old = (a.dataset.id && get('health', a.dataset.id)) || {}, now = Date.now(); put('health', { ...old, t: 'aij', id: old.id || uid('aij:'), ti, svc, use, st, ...(st === 'done' ? { dn: old.st === 'done' && old.dn || now } : {}), url: u, memo: $('#aicJm').value.trim(), at: old.at || now, up: now }); if (S.aicS && (S.aicS.job || S.aicS.ti === ti)) { S.aicS = {}; S.aicNm = 0; } closeSheet(); toast('保存しました'); aicRe(); },
    aicWhyS: () => { if (pass) aicWhySheet(); },
    aicNm: () => { S.aicNm = 1; render(); const e = $('#aicSgT'); if (e) e.focus(); }, aicNmX: () => { S.aicNm = 0; S.aicS = { sz: (S.aicS || {}).sz }; render(); },
    aicSgJob: a => { const j = get('health', a.dataset.id); if (!j) return; S.aicS = { ti: j.ti, kd: aicGuess(j.ti), job: j.id, sz: (S.aicS || {}).sz }; render(); ACT.aicGo({ dataset: { v: 'sg' } }); },
    aicPick: a => { if (!pass) return; const [svc, use] = a.dataset.v.split('|'), f = S.aicS || {}, j = f.job && get('health', f.job); if (j) { put('health', { ...j, svc, use, up: Date.now() }); S.aicS = {}; S.aicNm = 0; closeSheet(); toast(`担当を${aicNm({ svc, use })}にしました`); render(); return; } aicJobSheet('', svc, { ti: f.ti || '', svc, use, st: 'wait' }); },
    aicSkill: () => { if (pass) aicSkSheet((S.aicS || {}).kd || 'code'); },
    aicSkSave: a => { const kd = a.dataset.v; if (!pass) return; let n = 0; document.querySelectorAll('[data-sk]').forEach(e => { const k = e.dataset.sk, v = +e.value; if (v === aicSk(k, kd).v) return; n++; const c = aicCfg(k); put('health', { ...c, t: 'aia', id: 'aia:' + k, sk: { ...(c.sk || {}), [kd]: v } }); }); closeSheet(); toast(n ? '得意分野を直しました' : '変わったところがありません'); aicRe(); },
    aicSkRst: a => { const kd = a.dataset.v; if (!pass) return; aicOn().forEach(s => { const c = aicCfg(s.k); if (!c.sk || c.sk[kd] == null) return; const sk = { ...c.sk }; delete sk[kd]; put('health', { ...c, t: 'aia', id: 'aia:' + s.k, sk }); }); closeSheet(); toast('目安に戻しました'); aicRe(); },
    aicHm: a => { S.aicH.m = a.dataset.v; render(); }, aicHn: a => { S.aicH.n = +a.dataset.v; render(); },
    aicJobDel: a => { const j = get('health', a.dataset.id); if (!j || !confirm(`「${j.ti}」を消しますか？`)) return; del('health', j.id); closeSheet(); aicRe(); },
  });
  document.addEventListener('submit', e => { const f = e.target.closest && e.target.closest('.aicqk'); if (f) { e.preventDefault(); aicQuickSave(f.dataset.k); } });
  document.addEventListener('input', e => { const t = e.target; if (!t) return;
    if (t.id === 'aicSgT') { const f = S.aicS || (S.aicS = {}); f.ti = t.value.trim(); f.job = ''; if (!f.me) f.kd = aicGuess(f.ti); clearTimeout(S.aicTm); S.aicTm = setTimeout(aicSgRe, 200); }
    if (t.id === 'aicTi') { const b = $('#aicDup'), v = $('#aicJsv'); if (b) b.innerHTML = aicDupHtml(t.value, b.dataset.id); if (v && S.aicDup) { S.aicDup = ''; v.innerHTML = `${IC.check}保存`; } } });
  document.addEventListener('change', e => { const t = e.target; if (!t || !pass) return;
    if (t.id === 'aicSkK') aicSkSheet(t.value);
    if (t.id === 'aicKdS' || t.id === 'aicSzS') { const f = S.aicS || (S.aicS = {}); if (t.id === 'aicSzS') f.sz = t.value; else { f.kd = t.value; f.me = !!t.value; } t.blur(); aicSgRe(); }
    if (t.dataset && t.dataset.jst) { const j = get('health', t.dataset.jst), st = t.value, now = Date.now(); if (!j) return; if (!j.svc && (st === 'run' || st === 'ask')) { t.value = j.st; toast('先に担当のAIを選んでください'); ACT.aicSgJob({ dataset: { id: j.id } }); return; } put('health', { ...j, st, up: now, ...(st === 'done' ? { dn: now } : {}) }); t.blur(); toast(`「${aicJl(st)}」にしました`); render(); } });
  ['pointerover', 'click'].forEach(ev => document.addEventListener(ev, e => { const t = e.target; if (t && t.dataset && t.dataset.aht) { const p = t.closest('.aichc').querySelector('.aicht'); if (p) p.textContent = t.dataset.aht; } }));
  setTimeout(aicHist, 8e3);
  setInterval(aicTick, 60e3);
}
