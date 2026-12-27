/* ===== アプリのアイコンの色と光 =====
   カードとクイックアクションのアイコンをアプリごとの色にし、触れている間だけ持ち上げて下に光を出す。隣のアイコンも少しだけ動く。
   並び・大きさ・飛び先は変えない。設定 → 表示 →「アプリのアイコン」で前の緑のアイコンに戻せる（端末の hm_appfx）。動かすのは触れたときだけ */
const afxOn = () => { try { return localStorage.getItem('hm_appfx') !== '0'; } catch (e) { return true; } };
const afxApply = () => { document.documentElement.dataset.afx = afxOn() ? '1' : '0'; };
const afxSet = () => `<div class="muted">アプリのアイコン</div><div class="blm-set" role="group" aria-label="アプリのアイコン">${[['1', 'アプリごとの色と光'], ['0', '緑（前の見た目）']].map(([k, l]) => `<button data-act="afxSet" data-v="${k}" class="${(afxOn() ? '1' : '0') === k ? 'on' : ''}">${l}</button>`).join('')}</div>`;
function afxInit() {
  afxApply(); let cur = null, tm = 0; const still = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion:reduce)').matches, S0 = '#home .tile,#home .qab';
  const off = () => { clearTimeout(tm); if (!cur) return; document.querySelectorAll('.afl,.afn').forEach(e => e.classList.remove('afl', 'afn')); cur = null; };
  const on = t => { if (cur === t) return; off(); cur = t; t.classList.add('afl'); const a = t.getBoundingClientRect(), k = t.classList.contains('tile') ? '#home .tile' : '#home .qab';
    document.querySelectorAll(k).forEach(e => { if (e === t) return; const b = e.getBoundingClientRect(), dx = Math.max(0, b.left - a.right, a.left - b.right), dy = Math.max(0, b.top - a.bottom, a.top - b.bottom); if (b.width && dx < 24 && dy < 24 && (!dx || !dy)) e.classList.add('afn'); }); };
  const hit = e => afxOn() && e.target && e.target.closest ? e.target.closest(S0) : null;
  document.addEventListener('pointerdown', e => { const t = hit(e); if (!t) return; clearTimeout(tm); if (e.pointerType === 'touch') tm = setTimeout(() => on(t), 45); else on(t); }, { passive: true });   // 指で流し始めただけのときは光らせない
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const t = hit(e); if (t) on(t); else off(); }, { passive: true });
  document.addEventListener('pointercancel', off, { passive: true }); document.addEventListener('pointerup', e => { clearTimeout(tm); if (e.pointerType !== 'mouse') setTimeout(off, 220); }, { passive: true });
  // 同じページの中へ移るカードは、持ち上がりが見えるように少しだけ（0.13秒）待ってから移る
  document.addEventListener('click', e => { const a = hit(e); if (!a || still() || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.target.closest('button')) return; const h = a.getAttribute('href') || ''; if (!/^#\w/.test(h) || !a.classList.contains('tile')) return; e.preventDefault(); on(a); setTimeout(() => { off(); location.hash = h; }, 130); });
}
