// Two page effects for the website:
//  • Flashlight (Home): a soft warm beam follows the cursor over the JARIN building and the gym behind
//    the glass. It stays off the headline and the text column, so the first look is fully lit.
//    Mouse and trackpad only; touch screens and reduced motion get the normal page.
//  • Reveal (every page): the site's one scroll-in style. Blocks below the fold fade and rise into
//    place the first time they come into view; cards in a set follow one another. Content is visible
//    by default: only blocks that are still out of view are held back, and only while this script runs.
// Both only move layers (transform, opacity) so they stay smooth on phones.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

const CSS = `
.torch{position:fixed;left:0;top:0;width:300vmax;height:300vmax;margin:-150vmax 0 0 -150vmax;z-index:-1;pointer-events:none;opacity:0;transition:opacity .9s ease;
  will-change:transform;contain:strict;
  background:radial-gradient(circle 260px at 50% 50%,rgba(255,224,188,.12) 0,rgba(255,214,170,.05) 70px,rgba(255,214,170,0) 220px)}
html[data-page=home].torch-on .torch{opacity:1}
html.rv-on .rv:not(.in){opacity:0;transform:translateY(18px)}
html.rv-on .rv.in{transition:opacity .55s ease var(--rd,0s),transform .7s cubic-bezier(.16,1,.3,1) var(--rd,0s)}
html.rv-on .rv.in.now{transition:none}
`;

export function flashlight() {
  if (reduced || !finePointer) return;
  const st = document.createElement('style'); st.textContent = CSS.split('html.rv-on')[0]; document.head.appendChild(st);
  const el = document.createElement('div'); el.className = 'torch'; el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el);
  let x = innerWidth * 0.7, y = innerHeight * 0.4, tx = x, ty = y, raf = 0, idle = 0;
  el.style.transform = `translate3d(${x}px,${y}px,0)`;
  const step = () => {
    x += (tx - x) * 0.14; y += (ty - y) * 0.14;
    el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;   // moving a layer: no repaint
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
  };
  addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    tx = e.clientX; ty = e.clientY;
    // only while the Home hero is on screen, so reading further down stays fully lit
    // ...and never over the headline: the torch lights the building, to the right of the text column
    const copy = document.querySelector('.hero-copy'); const r = copy && copy.getBoundingClientRect();
    const onText = r && e.clientX < r.right + 60 && e.clientY > r.top - 40 && e.clientY < r.bottom + 40;
    const on = document.documentElement.dataset.page === 'home' && scrollY < innerHeight * 0.8 && !onText;
    document.documentElement.classList.toggle('torch-on', on);
    clearTimeout(idle); idle = setTimeout(() => document.documentElement.classList.remove('torch-on'), 6000);
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });
  addEventListener('scroll', () => { if (scrollY > innerHeight * 0.8 && document.documentElement.classList.contains('torch-on')) document.documentElement.classList.remove('torch-on'); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => document.documentElement.classList.remove('torch-on'));
}

// Sets of cards: each card reveals on its own, a little after the one before it.
const GROUPS = '.train-list, .ex-grid, .amen, .faq, .jsteps, .facts';
// The sticky walk-through and the App page tour have their own motion.
const BLOCKS = '.pg section:not(.hero):not(.walk):not(.app-tour) .wrap > *, footer .wrap > *';
let io = null;
const finish = el => setTimeout(() => el.classList.remove('rv', 'in', 'now'), 1300 + parseFloat(el.style.getPropertyValue('--rd') || 0) * 1000);
const shown = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.top < innerHeight && r.bottom > 0; };
export function reveal() {
  if (reduced || !('IntersectionObserver' in window)) return;
  if (!io) {
    const st = document.createElement('style'); st.textContent = 'html.rv-on' + CSS.split('html.rv-on').slice(1).join('html.rv-on'); document.head.appendChild(st);
    io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); e.target.classList.add('in'); finish(e.target); }), { rootMargin: '0px 0px -8% 0px' });
  }
  const targets = [];
  document.querySelectorAll(BLOCKS).forEach(el => {
    if (el.matches(GROUPS)) [...el.children].forEach((c, i) => { c.style.setProperty('--rd', Math.min(i, 6) * 0.07 + 's'); targets.push(c); });
    else targets.push(el);
  });
  targets.forEach(el => {
    if (el.classList.contains('rv')) return;
    if (shown(el)) return;                           // already on screen: leave it visible, no animation
    el.classList.add('rv'); io.observe(el);
  });
  document.documentElement.classList.add('rv-on');
}
// After a page change: whatever is on screen right away just appears; the page transition is its motion.
export function revealSync() {
  document.querySelectorAll('.pg.on .rv:not(.in)').forEach(el => { if (shown(el)) { io && io.unobserve(el); el.classList.add('in', 'now'); finish(el); } });
}
