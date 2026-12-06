// Two page effects for the website:
//  • Flashlight (Home): the page sits in shadow and a soft warm beam follows the cursor, lighting
//    up the JARIN building and the gym behind the glass. Mouse and trackpad only; touch screens and
//    reduced-motion get the normal, fully lit page.
//  • Pour (every page): as you scroll, each block pours into place: it fills downward from the
//    top edge like liquid filling a glass, settling with a slight stretch.
// Both only move layers (transform, opacity, clip) so they stay smooth on phones.
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

const CSS = `
.torch{position:fixed;left:0;top:0;width:300vmax;height:300vmax;margin:-150vmax 0 0 -150vmax;z-index:-1;pointer-events:none;opacity:0;transition:opacity .9s ease;
  will-change:transform;contain:strict;
  background:radial-gradient(circle 260px at 50% 50%,rgba(255,224,188,.14) 0,rgba(255,214,170,.06) 45px,rgba(10,10,10,0) 99px,rgba(10,10,10,.55) 187px,rgba(10,10,10,.82) 260px)}
html[data-page=home].torch-on .torch{opacity:1}
html.pour .pour-me{opacity:0;clip-path:inset(0 0 100% 0 round 28px);transform:translateY(-26px) scaleY(1.04);transform-origin:top center}
html.pour .pour-me.poured{opacity:1;clip-path:inset(0 0 0 0 round 0);transform:none;
  transition:clip-path 1.05s cubic-bezier(.65,0,.25,1) var(--pd,0s),transform 1.25s cubic-bezier(.22,1.25,.36,1) var(--pd,0s),opacity .45s ease var(--pd,0s)}
html.pour .pour-me.poured.settled{clip-path:none}
`;

export function flashlight() {
  if (reduced || !finePointer) return;
  const st = document.createElement('style'); st.textContent = CSS.split('html.pour')[0]; document.head.appendChild(st);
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
    const on = document.documentElement.dataset.page === 'home' && scrollY < innerHeight * 0.8;
    document.documentElement.classList.toggle('torch-on', on);
    clearTimeout(idle); idle = setTimeout(() => document.documentElement.classList.remove('torch-on'), 6000);
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });
  addEventListener('scroll', () => { if (scrollY > innerHeight * 0.8 && document.documentElement.classList.contains('torch-on')) document.documentElement.classList.remove('torch-on'); }, { passive: true });
  document.documentElement.addEventListener('mouseleave', () => document.documentElement.classList.remove('torch-on'));
}

let ready = false, pending = [], tick = 0;
function check() {
  tick = 0; if (!pending.length) return; const lim = innerHeight * 0.9;
  pending = pending.filter(t => {
    if (!t.isConnected) return false;
    const r = t.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return true;          // on a page that isn't showing
    if (r.top < lim && r.bottom > 0 || r.bottom <= 0) {           // in view, or already scrolled past
      t.classList.add('poured');
      setTimeout(() => t.classList.add('settled'), 1400 + parseFloat(t.style.getPropertyValue('--pd') || 0) * 1000);
      return false;
    }
    return true;
  });
}
const queue = () => { if (!tick) tick = requestAnimationFrame(check); };
export function pour() {
  if (reduced) return;
  if (!ready) {
    ready = true;
    const st = document.createElement('style'); st.textContent = 'html.pour' + CSS.split('html.pour').slice(1).join('html.pour'); document.head.appendChild(st);
    document.documentElement.classList.add('pour');
    addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue);
    addEventListener('hashchange', () => { setTimeout(queue, 60); setTimeout(queue, 500); setTimeout(queue, 1000); });
  }
  // everything below the Home hero, on every page; blocks in a row pour one after another
  document.querySelectorAll('.pg section:not(.hero) .wrap > *:not(.pour-me), .pg .mq:not(.pour-me), footer .wrap > *:not(.pour-me)').forEach(el => {
    const sib = [...el.parentElement.children].filter(c => c.classList.contains('pour-me') || c === el);
    el.style.setProperty('--pd', Math.min(0.45, sib.indexOf(el) * 0.12) + 's');
    el.classList.add('pour-me'); pending.push(el);
  });
  queue();
}
