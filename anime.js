
/* ===== アニメ（#media の「アニメ」）=====
   作品のメモは、ドラマメモと同じ画面（app.js の dr*）を使い、記録は健康データ（health）の t:'anm'。ここには中身を書かない。
   このファイルは「新作アニメの一覧」と「放送時間を選ぶ」、いちばん下で「映画」の「いま上映中」を受け持つ。
   - 元は Wikipedia 日本語版の公開 API（鍵なし・CC BY-SA 4.0）。一覧は「日本のテレビアニメ作品一覧」、放送時間と声優は作品の記事
   - 読むのは画面を開いたときだけ。一覧は12時間この端末にためて、読めないときは前の一覧を出す。画像とあらすじは取りこまない
   - 書き方がちがう記事は読めないことがある。合わない時期の放送は出さず、「見つからない」と出す（推測で埋めない）
   - 外から来た文字は、必ず esc() で文字として出す */
const AN = { d: null, err: '', busy: 0, s: '', q: '', all: 0, pk: null };
const AN_API = 'https://ja.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&redirects=1&action=parse&prop=wikitext&page=';
const AN_CH = { TX: 'テレビ東京', EX: 'テレビ朝日', CX: 'フジテレビ', NTV: '日本テレビ', TBS: 'TBS', KTV: '関西テレビ', YTV: '読売テレビ', ABC: 'ABCテレビ', CBC: 'CBCテレビ', THK: '東海テレビ', CTV: '中京テレビ', NBN: 'メ〜テレ', TVA: 'テレビ愛知', TVO: 'テレビ大阪', GTV: '群馬テレビ', GYT: 'とちぎテレビ', SUN: 'サンテレビ', KBS: 'KBS京都', TSK: '山陰中央テレビ' };
const anLs = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } return null; };
const anTi = s => String(s || '').slice(0, 120), anPage = y => `日本のテレビアニメ作品一覧 (${Math.floor(y / 10) * 10}年代 ${y % 10 < 5 ? '前半' : '後半'})`;
const anWiki = t => 'https://ja.wikipedia.org/wiki/' + encodeURIComponent(String(t).replace(/ /g, '_'));
const anMd = s => { const d = s && new Date(s + 'T00:00:00'); return d && !isNaN(d) ? `${d.getMonth() + 1}/${d.getDate()}（${'日月火水木金土'[d.getDay()]}）` : ''; };

/* Wikipediaの書式を、ただの文字にする */
function anTx(s) {
  let t = String(s || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/gi, '').replace(/<ref[\s\S]*?<\/ref>/gi, '');
  for (let i = 0; i < 8 && /\{\{/.test(t); i++) t = t.replace(/\{\{([^{}]*)\}\}/g, (m, b) => {
    const p = b.replace(/\[\[[^\]]*\]\]/g, x => x.replace(/\|/g, '\u0001')).split('|').map(x => x.replace(/\u0001/g, '|')), n = p[0].trim().toLowerCase(), v = p.slice(1).filter(x => !/^\s*[\w-]+\s*=/.test(x));
    if (/^(nobr|nowrap|small|smaller|big|bold|color|lang|仮リンク)$/.test(n)) return v[/^(lang|color)$/.test(n) ? v.length - 1 : 0] || '';
    if (/^(ruby|読み仮名|読み仮名 ruby不使用|補助漢字フォント|jis2004フォント)$/.test(n)) return v[0] || '';
    if (/^(flatlist|plainlist|hlist|ubl|unbulleted list)$/.test(n)) return v.join('\n*').split(/\n\s*\*+/).map(x => x.trim()).filter(Boolean).join('、');
    return ''; });
  return t.replace(/\[\[(?:[^\[\]|]*\|)?([^\[\]|]*)\]\]/g, '$1').replace(/\[https?:\S+\s*([^\]]*)\]/g, '$1').replace(/'{2,}/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}
/* {{ }} と [[ ]] の外にある区切りだけで分ける */
function anCut(s, re) {
  const out = []; let d = 0, a = 0;
  for (let i = 0; i < s.length; i++) { const c = s.slice(i, i + 2); if (c === '{{' || c === '[[') { d++; i++; continue; } if (c === '}}' || c === ']]') { d = Math.max(0, d - 1); i++; continue; }
    if (!d) { re.lastIndex = i; const m = re.exec(s); if (m && m.index === i) { out.push(s.slice(a, i)); i += m[0].length - 1; a = i + 1; } } }
  out.push(s.slice(a)); return out;
}
const anYmd = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
const anCh = s => anTx(s).split(/([・、])/).map(x => { const m = x.trim().match(/^([A-Za-z]+)(ほか)?$/); return (m && AN_CH[m[1].toUpperCase()] || (m ? m[1] : x.replace(/ほか$/, ''))) + (/ほか$/.test(x) ? ' ほか' : ''); }).join('');
/* 一覧の記事 → { '2027-01': [作品…] } */
function anParse(wt) {
  const out = {}, ps = String(wt || '').split(/^===\s*(\d{4})年\s*(\d{1,2})月\s*-\s*\d{1,2}月\s*===\s*$/m);
  for (let i = 1; i + 2 < ps.length; i += 3) {
    const y = +ps[i], xs = [], body = ps[i + 2].split(/^==/m)[0];
    body.split(/^\|-.*$/m).slice(1).forEach(r => { if (/^\s*!/.test(r)) return;
      const c = anCut('\n' + r.replace(/^\|\}[\s\S]*$/m, '').trim(), /\n\||\|\|/g).slice(1).map(x => x.replace(/^\s*(?:(?:style|rowspan|colspan|class|align)\s*=\s*"?[^|"]*"?\s*)+\|/, '')); if (c.length < 4) return;
      const dt = anTx(c[0]), m = dt.match(/^(\d{1,2})月(\d{1,2})日/), ti = anTi(anTx(c[1])); if (!m || !ti) return;
      const e = dt.match(/-\s*(?:(\d{4})年)?(\d{1,2})月(\d{1,2})日/), one = !/-/.test(dt), wk = (c[1].match(/\[\[([^\[\]|#]+)/) || [])[1] || ''; let [stu, ch] = [c[2], c[3]];
      if (/\b(MX|BS\d*|AT-X|NHK|TBS|MBS|TX|EX|CX|NTV)\b/.test(anTx(stu)) && !/\b(MX|BS\d*|AT-X|NHK|TBS|MBS|TX|EX|CX|NTV)\b/.test(anTx(ch))) [stu, ch] = [ch, stu];   // 列が入れ替わっている行
      xs.push({ ti, wk: wk.trim().slice(0, 200), st: anYmd(y, m[1], m[2]), en: e ? anYmd(+e[1] || (+e[2] < +m[1] ? y + 1 : y), e[2], e[3]) : one ? anYmd(y, m[1], m[2]) : '', ch: anCh(ch).slice(0, 60), stu: anTx(stu).slice(0, 80), eps: +((anTx(c[4]).match(/全(\d+)話/) || [])[1] || 0) }); });
    if (xs.length) out[`${y}-${String(+ps[i + 1]).padStart(2, '0')}`] = xs;
  }
  return out;
}
const anKey = (d, n = 0) => { const q = Math.floor(d.getMonth() / 3) + n, y = d.getFullYear() + Math.floor(q / 4); return `${y}-${String(((q % 4) + 4) % 4 * 3 + 1).padStart(2, '0')}`; };
const anKeys = () => { const d = new Date(); return [anKey(d), anKey(d, 1)]; };
/* はじめに出すのは今期。次の期まで14日を切ったら来期 */
const anSel = () => { const [a, b] = anKeys(); return [a, b].includes(AN.s) ? AN.s : (new Date(b + '-01T00:00:00') - Date.now() < 14 * 864e5 ? b : a); };
async function anGet(page) {
  const r = await fetchT(AN_API + encodeURIComponent(page), {}, 15000); if (!r.ok) throw new Error('Wikipediaが返事をしませんでした（' + r.status + '）');
  const j = await r.json(); if (!j || !j.parse || !j.parse.wikitext) throw new Error(j && j.error && j.error.code === 'missingtitle' ? '記事がまだありません' : '読み取れませんでした'); return { t: j.parse.title, w: String(j.parse.wikitext) };
}
async function anLoad(force) {
  if (!AN.d) AN.d = anLs('hm_anls'); const ks = anKeys(), ok = AN.d && AN.d.at && Date.now() - AN.d.at < 12 * 36e5 && Date.now() >= AN.d.at && AN.d.k === ks.join();
  if (AN.busy || (!force && (ok || AN.err))) return; AN.busy = 1; AN.err = '';
  try { const S0 = {}; let pg = [];
    for (const p of [...new Set(ks.map(k => anPage(+k.slice(0, 4))))]) { try { const a = await anGet(p); Object.assign(S0, anParse(a.w)); pg.push(a.t); } catch (e) { if (!pg.length) throw e; } }
    const s = Object.fromEntries(ks.filter(k => S0[k]).map(k => [k, S0[k]])); if (!Object.keys(s).length) throw new Error('今期・来期の表が見つかりませんでした');
    AN.d = { at: Date.now(), k: ks.join(), pg, s }; anLs('hm_anls', AN.d);
  } catch (e) { AN.err = toMsg(e); }
  AN.busy = 0; const b = $('#anBox'); if (b && S.mdk === 'anime') b.innerHTML = anBody();
}
const anMine = x => recs('health').find(r => r.t === 'anm' && (norm(r.ti) === norm(x.ti)));
function anRows() {
  const xs = ((AN.d && AN.d.s) || {})[anSel()] || [], q = norm(AN.q), h = xs.map((x, i) => [x, i]).filter(([x]) => !q || norm(x.ti + x.ch + x.stu).includes(q)), v = AN.all || q ? h : h.slice(0, 12);
  return (v.map(([x, i]) => { const r = anMine(x); return `<div class="mdr"><div class="memt"><b>${esc(x.ti)}</b><span class="muted">${[anMd(x.st) + (x.en === x.st ? '' : 'から'), x.ch, x.eps ? `全${x.eps}話` : ''].filter(Boolean).map(esc).join(' · ')}</span></div><div class="mdb">${r ? `<button class="btn sm" data-act="drOpen" data-id="${esc(r.id)}">${IC.check}追加ずみ</button>` : `<button class="btn sm" data-act="anAdd" data-i="${i}" aria-label="${esc(x.ti)}を追加">${IC.plus}追加</button>`}</div></div>`; }).join('') || `<div class="empty">${xs.length ? '当てはまる作品がありません。' : 'この期の一覧は、まだありません。'}</div>`)
    + (h.length > v.length ? `<button class="lnk anmore" data-act="anAll">ほか${h.length - v.length}作品を見る</button>` : '');
}
function anBody() {
  const d = AN.d, sel = anSel(), n = k => ((d && d.s) || {})[k], [a, b] = anKeys(), nm = k => `${+k.slice(5)}月から`;
  if (!d || !d.s) return `<div class="empty">${AN.err ? `一覧を読めませんでした（${esc(AN.err)}）。<div style="margin-top:8px"><button class="btn sm" data-act="anRe">もう一度読む</button></div>` : '一覧を読みこんでいます…'}</div>`;
  return `<div class="pad anhd"><div class="chips">${[[a, '今期'], [b, '来期']].map(([k, t]) => `<button class="chip${sel === k ? ' on' : ''}" data-act="anS" data-v="${k}">${t}・${nm(k)}${n(k) ? ` ${n(k).length}` : ''}</button>`).join('')}</div>
    <label class="f"><span class="ansr">一覧から探す</span><input id="anQ" type="search" value="${esc(AN.q)}" placeholder="題名・放送局・制作会社で探す" aria-label="一覧から探す"></label></div>
    <div id="anRows">${anRows()}</div>
    <div class="pad anft muted">${AN.err ? `新しい一覧を読めなかったので、前の一覧です（${esc(AN.err)}）。<br>` : ''}出典：Wikipedia ${(d.pg || []).map(p => `<a href="${esc(anWiki(p))}" target="_blank" rel="noopener">「${esc(p)}」</a>`).join('')}（<a href="https://creativecommons.org/licenses/by-sa/4.0/deed.ja" target="_blank" rel="noopener">CC BY-SA 4.0</a>、局名を読みやすく直しています）。${new Date(d.at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' })}に読みました。誰でも書ける百科事典なので、日にちは公式サイトでも確かめてください。</div>`;
}
const anCard = () => { setTimeout(() => anLoad(), 0); return `<div class="sec"><h3>新作アニメ</h3><span class="muted">選んでメモに追加</span></div><div class="card" id="anBox">${anBody()}</div>`; };

/* 作品の記事 → 放送の一覧・配信・声優。st（初回の日）から45日より離れた期の放送は使わない */
const anDay = s => { const m = String(s || '').match(/(\d{4})年(\d{1,2})月(\d{1,2})日/); return m ? anYmd(m[1], m[2], m[3]) : ''; };
function anTables(wt) {
  const w = String(wt || '').replace(/<!--[\s\S]*?-->/g, ''), out = []; let i = 0;
  const add = (hd, rows, web) => { const f = re => hd.findIndex(h => re.test(h)), a = f(/期間|開始日|配信日|放送日/), t = f(/時間|時刻/), c = f(/放送局|配信サイト|配信先|サイト|チャンネル/), g = f(/地域/); if (c < 0) return;
    let pd0 = '', pt = ''; const xs = rows.map(r => { const v = r.map(anTx); if (v.length < 2) return null; if (a >= 0 && v[a]) { pd0 = v[a]; pt = ''; } if (t >= 0 && v[t]) pt = v[t]; if (!v[c] && web && /、/.test(v[c + 1] || '')) v[c] = v[c + 1]; return v[c] ? { d: anDay(pd0), pr: pd0, tm: pt, ch: v[c].replace(/（[^）]*(?:協力|参加|幹事)[^）]*）/g, '').slice(0, 200), ar: g >= 0 ? (v[g] || '').slice(0, 40) : '' } : null; }).filter(Boolean); if (xs.length) out.push({ web: web || c >= 0 && /配信|サイト/.test(hd[c]), xs }); };
  while ((i = w.indexOf('{{放送期間', i)) >= 0) {
    let d = 0, j = i; for (; j < w.length; j++) { const c = w.slice(j, j + 2); if (c === '{{') { d++; j++; } else if (c === '}}') { d--; j++; if (!d) { j++; break; } } }
    const rs = anCut(w.slice(i + 6, j - 2), /\n\s*\|/g).slice(1), par = rs.filter(r => /^\s*[\w\-]+\s*=|^\s*[ぁ-んァ-ヶ一-龠ー]+\s*=/.test(r)), rows = rs.filter(r => !par.includes(r)).map(r => anCut(r, /\|/g)); i = j;
    if (rows.length > 1) add(rows[0].map(anTx), rows.slice(1), par.some(p => /^\s*media\s*=\s*(インターネット|配信)/.test(p)));
  }
  (w.match(/^\{\|[\s\S]*?^\|\}/gm) || []).forEach(t => { const rs = t.replace(/^\|\}$/m, '').split(/^\|-.*$/m), hr = rs.find(r => /^\s*!/m.test(r) && /放送時間/.test(r) && /放送局/.test(r)); if (!hr) return;
    const hd = hr.slice(hr.search(/^\s*!/m)).split(/\n\s*!|!!|^\s*!/).filter(x => x.trim()).map(x => anTx(x.replace(/^[^|\[{]*=[^|]*\|/, '')));
    add(hd, rs.slice(rs.indexOf(hr) + 1).map(r => anCut('\n' + r.trim(), /\n\||\|\|/g).slice(1)).filter(c => c.length === hd.length && !c.some(x => /^\s*\w+span/.test(x)))); });
  return out;
}
function anArt(wt, st) {
  const ts = anTables(wt), t0 = st ? +new Date(st + 'T00:00:00') : 0, near = t => t.xs.some(x => x.d && Math.abs(new Date(x.d + 'T00:00:00') - t0) < 45 * 864e5), top = t => t.xs.reduce((a, x) => x.d > a ? x.d : a, '');
  let use = ts.filter(t => t0 ? near(t) : top(t)); if (!t0 && use.length) { const m = use.map(top).sort().pop(); use = use.filter(t => new Date(m) - new Date(top(t)) < 60 * 864e5); }
  const air = use.filter(t => !t.web).flatMap(t => t.xs).filter(x => x.tm && !(t0 && x.d && Math.abs(new Date(x.d + 'T00:00:00') - t0) >= 45 * 864e5)).map(x => { const m = x.tm.match(/([月火水木金土日])曜日?\s*(\d{1,2}):(\d{2})/), n = x.tm.match(/（[^）]*深夜[^）]*）/); return { air: (m ? `${m[1]}曜 ${m[2]}:${m[3]}${n ? n[0] : ''}` : x.tm).slice(0, 40), ch: x.ch.slice(0, 60), ar: x.ar, d: x.d }; }).slice(0, 60);
  const vod = [...new Set(use.filter(t => t.web).flatMap(t => t.xs).flatMap(x => x.ch.split(/[、・,]\s*/)).map(x => x.replace(/（.*$/, '').trim()).filter(Boolean))].slice(0, 20);
  const cast = []; let nm = ''; String(wt || '').split('\n').forEach(l => { let m = l.match(/^;\s*(.+?)(?:\s*[:：]\s*声(?:優)?\s*[-－–―：:]\s*(.+))?$/); if (m) { nm = anTx(m[1]).replace(/（[^）]*）$/, ''); if (!m[2]) return; } else m = l.match(/^[:*]+\s*()声(?:優)?\s*[-－–―：:]\s*(.+)$/); if (!m || !nm || cast.length >= 12) return; const v = anTx(m[2]).slice(0, 40); if (v && nm.length <= 40 && !/[：:]/.test(nm)) cast.push(`${nm}：${v}`); nm = ''; });
  return { air, vod, cast };
}
function anPick(id) {
  const r = get('health', id); if (!r) return; const wk = r.wk || r.ti;
  openSheet(`<h2>どの放送で観ますか<button class="icb" data-close aria-label="閉じる">${IC.x}</button></h2><p class="muted dks anpt">${esc(r.ti)}</p><div class="card" style="margin:0" id="anPk" data-id="${esc(id)}"><div class="empty">放送時間を探しています…</div></div>`);
  const put0 = h => { const b = $('#anPk'); if (b && b.dataset.id === id) b.innerHTML = h; }, end = `<div class="pad"><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-act="drEdit" data-id="${esc(id)}">${IC.edit}自分で入れる</button><button class="btn sm" data-close>あとで決める</button></div>`;
  return anGet(wk).then(a => { const o = anArt(a.w, r.st), last = anLs('hm_anch') || []; o.air.forEach((x, i) => { x.i = i; }); const xs = o.air.slice().sort((p, q) => (last.includes(q.ch) - last.includes(p.ch)) || p.i - q.i); AN.pk = { id, o, t: a.t };
    if (o.vod.length || o.cast.length) { const c = get('health', id); if (c) put('health', { ...c, ...(o.vod.length ? { vod: o.vod.join('・').slice(0, 200) } : {}), ...(o.cast.length && !c.cast ? { cast: o.cast.join('\n'), castN: c.castN || o.cast.length } : {}), wk: a.t }); }
    put0(`${xs.length ? xs.map(x => `<button class="anp" data-act="anAir" data-i="${x.i}"><b class="num">${esc(x.air)}</b><span>${esc(x.ch)}</span><span class="muted">${[x.ar, x.d ? anMd(x.d) + 'から' : ''].filter(Boolean).map(esc).join(' · ')}</span></button>`).join('') : `<div class="empty">この作品の放送時間は、Wikipediaの記事から読み取れませんでした。</div>`}
      ${o.vod.length ? `<div class="pad dks"><b>配信：</b>${esc(o.vod.join('・'))}</div>` : ''}${end}<p class="muted anft" style="margin:8px 0 0">出典：Wikipedia <a href="${esc(anWiki(a.t))}" target="_blank" rel="noopener">「${esc(a.t)}」</a>（CC BY-SA 4.0）。休みの週や時間の変更は、公式サイトで確かめてください。</p></div>`);
  }).catch(e => put0(`<div class="empty">放送時間を読めませんでした（${esc(toMsg(e))}）。作品は追加してあります。</div>${end}</div>`));
}
function animeInit() {
  Object.assign(ACT, {
    anS: a => { AN.s = a.dataset.v; AN.all = 0; const b = $('#anBox'); if (b) b.innerHTML = anBody(); },
    anAll: () => { AN.all = 1; const b = $('#anRows'); if (b) b.innerHTML = anRows(); },
    anRe: () => { const p = anLoad(1), b = $('#anBox'); if (b) b.innerHTML = anBody(); return p; },
    anAdd: a => { if (!pass) return; const x = (((AN.d && AN.d.s) || {})[anSel()] || [])[+a.dataset.i]; if (!x || anMine(x)) return; const now = Date.now(), id = 'anm:' + now + ':' + Math.random().toString(36).slice(2, 6);
      put('health', { t: 'anm', id, ti: x.ti, yr: x.st.slice(0, 4), ch: x.ch, st: x.st, en: x.en === x.st ? '' : x.en, eps: x.eps, stu: x.stu, wk: x.wk, seen: 0, notes: [], links: [], src: `Wikipedia（CC BY-SA 4.0）の一覧から追加（${new Date(now).getMonth() + 1}/${new Date(now).getDate()}）`, at: now, up: now });
      render(); return anPick(id); },
    anTime: a => anPick(a.dataset.id),
    anAir: a => { const k = AN.pk, r = k && get('health', k.id), x = k && k.o.air[+a.dataset.i]; if (!r || !x) return; put('health', { ...r, air: x.air, ch: x.ch, ...(x.d ? { st: x.d } : {}), airS: `Wikipedia「${k.t}」`, up: Date.now() });
      anLs('hm_anch', [x.ch, ...(anLs('hm_anch') || []).filter(c => c !== x.ch)].slice(0, 5)); closeSheet(); toast(`${x.ch} ${x.air} で入れました`); render(); },
  });
  document.addEventListener('input', e => { const t = e.target; if (t && t.id === 'anQ') { AN.q = t.value; const b = $('#anRows'); if (b) b.innerHTML = anRows(); } });
}

/* ===== いま上映中（#media の「映画」）=====
   本人が何もしなくても新しくなる。画面を開いたとき、前に読んでから1日たっていれば読み直す（控えは端末の hm_mvnow。同期しない）。
   - 週末の1位：Wikipedia 日本語版「○○年日本週末興行成績1位の映画の一覧」（観客動員の1位。毎週月曜ごろに書き足される）
   - 話題の順：「○○年の日本公開映画」にある公開8週以内の作品を、その記事が7日間に読まれた回数（Wikipediaの閲覧数、CC0）で並べる。興行収入の順位ではないので、画面にもそう書く
   - 映画.com・興行通信社などの順位表は、無断の複製が禁止なので読みに行かない（リンクだけ）
   - 読めなかったときは前の控え、控えもなければ app.js の MD_REC.now（手で入れた分）を、いつの分かと「古くなっています」を付けて出す */
const MV = { d: null, err: '', busy: 0 }, MV_DAYS = 56, MV_EIGA = 'https://eiga.com/ranking/jp/';
const mvBoxP = y => `${y}年日本週末興行成績1位の映画の一覧`, mvRelP = y => `${y}年の日本公開映画`;
const mvLink = s => { const m = String(s).match(/\[\[\s*([^\[\]|]+?)\s*(?:\|([^\[\]]*))?\]\]/); return m ? { wk: m[1].split('#')[0].trim(), ti: anTi(anTx(m[2] || m[1].replace(/#.*$/, ''))), br: m[1].includes('#') ? 1 : 0 } : null; };
const mvNum = s => anTx(s).replace(/[,，\s]/g, '').replace(/([億万])0+(?=[円人])/, '$1').replace(/億0+万/, '億').replace(/億0+(?=\d)/, '億');
/* 一覧の表 → [{ f:'2026-12-18'（金）, ti, wk, pe:'91万9900人', yn:'15億6700万円' }]。同じ作品が続く週は rowspan で題名が省かれる */
function mvBox(wt) {
  const out = []; let cur = null;
  String(wt || '').split(/^\|-.*$/m).forEach(r => {
    const c = anCut('\n' + r.replace(/^\|\}[\s\S]*$/m, '').trim(), /\n\|/g).slice(1), i = c.findIndex(x => /\{\{\s*sort\s*\|\s*\d{8}\s*\|/i.test(x)); if (i < 0) return;
    const f = c[i].match(/\|\s*(\d{4})(\d{2})(\d{2})\s*\|/), v = c.slice(i + 1); if (!v.length) return;
    if (!/^[約\d億万]+人$/.test(mvNum(v[0]))) { const t = v.shift(), k = mvLink(t), x = anTi(anTx(t.replace(/^[^|{\[]*\|(?!\|)/, '').replace(/\{\{\s*sort\s*\|[^|{}]*\|([\s\S]*)\}\}/i, '$1'))); cur = k ? { ti: k.ti, wk: k.wk } : x ? { ti: x, wk: '' } : null; }
    const pe = mvNum(v[0] || ''), yn = mvNum(v[1] || ''); if (cur && f) out.push({ f: anYmd(f[1], f[2], f[3]), ...cur, pe: /人$/.test(pe) ? pe.slice(0, 20) : '', yn: /円$/.test(yn) ? yn.slice(0, 20) : '' });
  });
  return out.sort((a, b) => b.f.localeCompare(a.f));
}
/* 公開作品の一覧 → [{ d, ti, wk, br }]（記事のある作品だけ。同時上映の *** は入れない） */
function mvRel(wt, y) {
  const out = [], ps = String(wt || '').split(/^===\s*(\d{1,2})月\s*===\s*$/m);
  for (let i = 1; i + 1 < ps.length; i += 2) { let d = 0; ps[i + 1].split(/^==[^=]/m)[0].split('\n').forEach(l => { const m = l.match(/^\*\s*(\d{1,2})日/); if (m) { d = +m[1]; return; } if (/^\*(?!\*)/.test(l)) { d = 0; return; } if (!d || !/^\*\*(?!\*)/.test(l)) return; const k = mvLink(l.replace(/<ref[\s\S]*$/, '')); if (k && k.ti) out.push({ d: anYmd(y, ps[i], d), ...k }); }); }
  return out;
}
/* 記事ごとの閲覧数。25件ずつ、1つずつ順番に聞く → { 題名: { 日付: 回数 } } */
async function mvViews(ts) {
  const V = {}, api = 'https://ja.wikipedia.org/w/api.php?format=json&formatversion=2&origin=*&redirects=1&action=query&prop=pageviews&pvipdays=10&titles=';
  for (let i = 0; i < ts.length; i += 25) {
    const b = ts.slice(i, i + 25), to = {}, br = {}, P = {}; let c = '';
    for (let n = 0; n < 12; n++) {
      const r = await fetchT(api + encodeURIComponent(b.join('|')) + c, {}, 15000); if (!r.ok) throw new Error('Wikipediaが返事をしませんでした（' + r.status + '）');
      const j = await r.json(), q = j && j.query; if (!q) throw new Error('閲覧数を読み取れませんでした');
      (q.normalized || []).forEach(x => { to[x.from] = x.to; }); (q.redirects || []).forEach(x => { to[x.from] = x.to; if (x.tofragment) br[x.from] = 1; });
      (q.pages || []).forEach(p => {   // 記事のない題名にも、空の回数が付いてくる
         if (p.pageviews && !p.missing) P[p.title] = { ...P[p.title], ...p.pageviews }; });
      if (!j.continue) break; c = Object.entries(j.continue).map(([k, v]) => '&' + encodeURIComponent(k) + '=' + encodeURIComponent(v)).join('');
    }
    b.forEach(t => { let k = t, f = 0; for (let n = 0; n < 4 && to[k]; n++) { f = f || br[k]; k = to[k]; } if (P[k]) V[t] = { v: P[k], k, br: f ? 1 : 0 }; });
  }
  return V;
}
const mvUse = () => { if (!MV.d) { const d = anLs('hm_mvnow'); MV.d = d && Array.isArray(d.wk) && Array.isArray(d.xs) ? d : { wk: [], xs: [] }; } return MV.d; };
async function mvLoad(force) {
  const D = mvUse(), t = today(), y = +t.slice(0, 4), jan = +t.slice(5, 7) <= 2, fresh = D.at && Date.now() - D.at < 864e5 && Date.now() >= D.at;
  if (MV.busy || (!force && (fresh || MV.err))) return; MV.busy = 1; MV.err = ''; mvPaint();
  // 年のはじめは前の年の記事も見る。片方だけまだ無いのはふつうのこと
  const pages = async f => { const L = []; let er; for (const Y of jan ? [y, y - 1] : [y]) { try { L.push([(await anGet(f(Y))).w, Y]); } catch (e) { er = e; if (!/記事がまだ/.test(e.message)) throw e; } } if (!L.length) throw er; return L; };
  const N = { ...D }; let e1 = '', e2 = '';
  try { const wk = (await pages(mvBoxP)).flatMap(([w]) => mvBox(w)).filter(x => x.f <= t).sort((a, b) => b.f.localeCompare(a.f)).slice(0, 12); if (!wk.length) throw new Error('週末の1位を読み取れませんでした'); N.wk = wk; } catch (e) { e1 = toMsg(e); }
  try {
    const lo = addD(t, -MV_DAYS), seen = new Set(), L = (await pages(mvRelP)).flatMap(([w, Y]) => mvRel(w, Y)).filter(x => x.d <= t && x.d > lo && !seen.has(x.wk) && seen.add(x.wk));
    if (L.length < 5) throw new Error('公開作品の一覧を読み取れませんでした');
    const V = await mvViews(L.map(x => x.wk)), days = [...new Set(Object.values(V).flatMap(x => Object.keys(x.v).filter(d => x.v[d] != null)))].sort();
    // 集計の途中の日は使わない：よく読まれる10本のうち9割に数が入っている、いちばん新しい日まで
    const sum = x => Object.values(x.v).reduce((a, v) => a + (+v || 0), 0), top = Object.values(V).sort((a, b) => sum(b) - sum(a)).slice(0, 10), full = days.filter(d => top.filter(x => x.v[d] != null).length >= top.length * .9), to = full[full.length - 1], from = to && addD(to, -6); if (!to) throw new Error('閲覧数を読み取れませんでした');
    const one = new Set(), xs = L.map(x => ({ ...x, n: V[x.wk] ? Object.entries(V[x.wk].v).reduce((a, [d, v]) => a + (d >= from && d <= to ? +v || 0 : 0), 0) : 0, k: V[x.wk] ? V[x.wk].k : '', br: x.br || (V[x.wk] ? V[x.wk].br : 0) })).filter(x => x.n > 0).sort((a, b) => b.n - a.n).filter(x => !one.has(x.k) && one.add(x.k)).slice(0, 10).map(({ d, ti, wk, br, n }) => ({ d, ti, wk, br, n }));
    if (xs.length < 5) throw new Error('閲覧数を読み取れませんでした'); Object.assign(N, { xs, from, to });
  } catch (e) { e2 = toMsg(e); }
  if (!e1 || !e2) { if (!e1 && !e2) N.at = Date.now(); N.seen = Date.now(); MV.d = N; anLs('hm_mvnow', N); }
  MV.err = e1 || e2; MV.wh = e1 && e2 ? '最新' : e1 ? '新しい「週末の1位」' : '新しい「話題の上映作」'; MV.busy = 0; mvPaint();
}
const mvPaint = () => { const b = $('#mvBox'); if (b && S.mdk === 'movie' && route() === 'media') b.innerHTML = mvBody(); };
const mvSpan = (a, b) => { const f = s => `${+s.slice(5, 7)}/${+s.slice(8)}`; return a.slice(5, 7) === b.slice(5, 7) ? `${f(a)}〜${+b.slice(8)}` : `${f(a)}〜${f(b)}`; };
const mvRow = (o, hd, sub) => `<div class="mdr"><div class="memt"><b>${hd}${esc(o.ti)}</b>${sub ? `<span class="muted">${sub}</span>` : ''}${mdLinks({ ti: o.ti, w: o.wk }, 'movie')}</div><div class="mdb">${mdHas('movie', o.ti) ? '<span class="muted">リストにあり</span>' : `<button class="btn sm" data-act="mdRec" data-t="${esc(o.ti)}" data-b="">${IC.plus}${MD_L.movie[1]}</button>`}</div></div>`;
const mvSrc = (t, l) => `<a href="${esc(anWiki(t))}" target="_blank" rel="noopener">${esc(l || t)}</a>`;
function mvBody() {
  const D = mvUse(), a = D.wk[0], y = s => s.slice(0, 4), wkN = d => Math.floor(Math.round((pd(today()) - pd(d)) / 864e5) / 7) + 1;
  const st = MV.busy ? '<p class="muted mvst">新しい分を読んでいます…</p>' : MV.err ? `<p class="mvst mver">${MV.wh}を読めませんでした（${esc(MV.err)}）。${(/1位/.test(MV.wh) ? a : /話題/.test(MV.wh) ? D.xs.length : a || D.xs.length) ? '前に読んだ分を出しています。' : ''} <button class="lnk" data-act="mvRe">もう一度読む</button></p>` : '';
  if (!a && !D.xs.length) return `${st ? `<div class="mvs0">${st}</div>` : ''}${mdRecCard(MD_REC.now, 'movie')}`;   // 一度も読めていない：手で入れた分（古ければその印つき）
  const same = a ? D.wk.filter((x, i) => D.wk.slice(0, i + 1).every(z => z.ti === a.ti)).length : 0, pv = D.wk.slice(same, same + 1)[0];
  return `<div class="card">${a ? `<div class="pad mvh"><b>週末の1位</b><span class="muted">${mvSpan(a.f, addD(a.f, 2))}の観客動員</span></div>${mvRow(a, '', [a.pe && '動員 ' + a.pe, a.yn && '興行収入 ' + a.yn, same > 1 ? `${same}週連続` : ''].filter(Boolean).map(esc).join(' · '))}${pv ? `<div class="mvp muted">その前の1位：${esc(pv.ti)}（${mvSpan(pv.f, addD(pv.f, 2))}）</div>` : ''}<div class="pad mvo">${mdOld({ dt: addD(a.f, 2) })}</div>` : ''}</div>
  ${D.xs.length ? `<div class="card" style="margin-top:12px"><div class="pad mvh"><b>いま話題の上映作</b><span class="muted">${mvSpan(D.from, D.to)}にWikipediaで読まれた順</span></div>
    ${D.xs.map((x, i) => mvRow(x, `<span class="num muted">${i + 1}位</span> `, [`公開${wkN(x.d)}週目`, `${x.n.toLocaleString()}回`, x.br ? '原作などと同じ記事' : ''].filter(Boolean).join(' · '))).join('')}<div class="pad mvo">${mdOld({ dt: D.to })}</div></div>` : ''}
  <div class="mvf muted">${st}開いたときに自動で新しくします。「話題の上映作」は公開8週以内の作品で、興行収入の順位ではありません。興行の上位10本は <a href="${MV_EIGA}" target="_blank" rel="noopener">映画.com</a> で見られます。<br>出典：Wikipedia「${mvSrc(mvBoxP(a ? y(a.f) : y(today())))}」「${mvSrc(mvRelP(y(D.to || today())))}」（CC BY-SA 4.0）と閲覧数（CC0）</div>`;
}
const mvHtml = () => { setTimeout(() => mvLoad(), 0); return `<div class="sec"><h3>いま上映中</h3><span class="muted">自動で更新</span></div><div id="mvBox">${mvBody()}</div>`; };
