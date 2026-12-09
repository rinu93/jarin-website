// Motion for the member app. The app re-renders whole pages as HTML, so this remembers each chart's last value
// and animates from it to the new one: ticking an exercise or adding food moves the rings, bars and numbers
// from where they were instead of jumping. The first time a page opens in a visit, everything grows from zero once;
// coming back to a page starts from the values it showed last time, so saved progress never looks erased.
const prev = new Map();
const seen = new Set();
const EASE = 'cubic-bezier(.16,1,.3,1)';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const NUM = /^[−-]?\d{1,3}(,\d{2,3})*(\.\d+)?$|^[−-]?\d+(\.\d+)?$/;

// Set a style from its old value to its new one with a CSS transition.
function tween(el, prop, from, to, ms = 1000, delay = 0) {
  if (from === to) return;
  el.style.transition = 'none'; el.style[prop] = from; void el.getBoundingClientRect();
  el.style.transition = `${prop.replace(/[A-Z]/g, c => '-' + c.toLowerCase())} ${ms}ms ${EASE} ${delay}ms`; el.style[prop] = to;
}

function countUp(node, to, from, decimals) {
  const fmt = new Intl.NumberFormat('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
  const neg = node.data.trim().startsWith('−'); const t0 = performance.now(); const ms = 900;
  const step = now => { const k = Math.min(1, (now - t0) / ms); const e = 1 - (1 - k) ** 3; const v = from + (to - from) * e;
    node.data = (neg ? '−' : '') + fmt.format(Math.abs(v)); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

export function animate(root, fresh) {
  const pg = root.querySelector('#pg'); if (!pg) return; const page = pg.dataset.page || '';
  const still = reduced(); const key = (kind, i) => `${page}:${kind}:${i}`;
  const first = fresh && !seen.has(page); seen.add(page);
  const remember = (k, v) => { const p = prev.get(k); prev.set(k, v); return first ? undefined : p; };

  // Rings, gauges and donut segments.
  pg.querySelectorAll('circle.c-arc, circle.c-seg').forEach((el, i) => {
    const [len, circ] = (el.getAttribute('stroke-dasharray') || '0 0').split(' ').map(Number); const off = Number(el.getAttribute('stroke-dashoffset') || 0);
    const p = remember(key('arc', i), [len, off]); if (still) return;
    const [l0, o0] = p || [0, off];
    tween(el, 'strokeDasharray', `${l0} ${circ}`, `${len} ${circ}`, 1100, first ? 200 + i * 60 : 0);
    if (o0 !== off) tween(el, 'strokeDashoffset', String(o0), String(off), 1100);
  });
  // Bars, meters and mini bar strips.
  pg.querySelectorAll('.c-col i, .c-mini i').forEach((el, i) => {
    const h = el.style.height; const p = remember(key('bar', i), h); if (still) return;
    tween(el, 'height', p ?? '0%', h, 950, first ? 250 + (i % 12) * 40 : 0);
  });
  pg.querySelectorAll('.c-meter i').forEach((el, i) => {
    const w = el.style.width; const p = remember(key('meter', i), w); if (still) return;
    tween(el, 'width', p ?? '0%', w, 900, first ? 250 : 0);
  });
  // Lines draw left to right the first time a page opens; the dots follow.
  if (first && !still) {
    pg.querySelectorAll('.c-line:not(.ghost)').forEach(el => { el.setAttribute('pathLength', '1'); el.style.strokeDasharray = '1'; tween(el, 'strokeDashoffset', '1', '0', 1300, 250); });
    pg.querySelectorAll('.c-lc').forEach(lc => lc.querySelectorAll('.c-dot').forEach((d, i, all) => { d.style.animation = `dotIn .45s ${EASE} ${300 + 1100 * i / Math.max(1, all.length - 1)}ms both`; }));
  }
  // Big numbers count from their last value.
  let n = 0;
  const walker = document.createTreeWalker(pg, NodeFilter.SHOW_TEXT, { acceptNode: t => {
    const p = t.parentElement; if (!p || !NUM.test(t.data.trim())) return NodeFilter.FILTER_REJECT;
    return p.matches('b, text.c-big, .c-big') && !p.closest('label, button, .tw, .meals, .fl, small') ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const raw = t.data.trim(); const to = Number(raw.replace(/[−,]/g, '').replace('-', '')); const dec = (raw.split('.')[1] || '').length;
    const p = remember(key('num', n++), to); if (still || !Number.isFinite(to)) continue;
    const from = p ?? 0; if (from !== to && (first ? to >= 10 : true)) countUp(t, to, from, dec);
  }
  // Water glasses: the newly filled ones pour in.
  pg.querySelectorAll('.cups').forEach((c, i) => {
    const on = c.querySelectorAll('i.on'); const p = remember(key('cups', i), on.length); if (still || p == null) return;
    on.forEach((g, k) => { if (k >= p) { g.classList.add('pour'); g.style.animationDelay = `${(k - p) * 90}ms`; } });
  });
  // Body figure: a muscle lights up when its exercises are all done; the whole figure sweeps once when the workout is finished.
  pg.querySelectorAll('.tr-body.tr-live').forEach((fig, i) => {
    const pNow = Number(fig.dataset.p || 0); const p0 = remember(key('fig', i), pNow);
    const groups = [...fig.querySelectorAll('.tr-today [data-m]')]; const done0 = prev.get(key('figm', i)) || {}; const doneNow = {};
    groups.forEach(g => { doneNow[g.dataset.m] = Number(g.dataset.f); });
    prev.set(key('figm', i), doneNow);
    if (still || fresh) return;
    groups.forEach(g => { const m = g.dataset.m; if (Number(g.dataset.f) > (done0[m] ?? 0)) g.classList.add('burst'); });
    if (pNow >= 1 && (p0 ?? 0) < 1) fig.classList.add('celebrate');
  });
  // Completion ring and weekly bar beside the figure: the ring grows from its last value, new week segments light up in turn.
  pg.querySelectorAll('.tp').forEach((tp, i) => {
    const pNow = Number(tp.dataset.p || 0); const p0 = remember(key('tp', i), pNow);
    const bar = tp.querySelector('.tp-wk'); const wk = bar ? Number(bar.dataset.wk) : NaN; const wk0 = bar ? remember(key('tpw', i), wk) : null;
    if (still) return;
    tp.style.setProperty('--p', String(p0 ?? 0)); void tp.getBoundingClientRect();
    requestAnimationFrame(() => tp.style.setProperty('--p', String(pNow)));
    if (bar && wk0 != null && wk > wk0) bar.querySelectorAll('i.on').forEach(s => { const n = Number(s.dataset.i); if (n >= wk0) { s.classList.add('ignite'); s.style.animationDelay = `${(n - wk0) * 160}ms`; } });
  });
  // After an edit, totals that changed show the difference for a moment, such as "+210 kcal" or "+18 g protein".
  if (!fresh) pg.querySelectorAll('.dv[data-dv]').forEach((m, i) => {
    const v = Number(m.dataset.v); const k = `${page}:dv:${m.dataset.dv}:${i}`; const p = prev.get(k); prev.set(k, v);
    if (p == null || p === v) return; const d = v - p;
    const chip = document.createElement('span'); chip.className = 'dchip' + (still ? ' still' : ''); chip.setAttribute('role', 'status');
    chip.textContent = `${d > 0 ? '+' : '−'}${new Intl.NumberFormat('en-IN').format(Math.abs(d))} ${m.dataset.u}`;
    m.appendChild(chip); setTimeout(() => chip.remove(), still ? 3500 : 2600);
  });
  else pg.querySelectorAll('.dv[data-dv]').forEach((m, i) => prev.set(`${page}:dv:${m.dataset.dv}:${i}`, Number(m.dataset.v)));
}
