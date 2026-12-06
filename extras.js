// Small website touches, each tied to something a visitor does or needs to know:
// - plan prices count up once when the Membership plans first come into view
// - a glass shine runs across cards and outline buttons on hover or tap (CSS only, see site.css)
// - the gym photo behind the page drifts slightly slower than the page as you scroll
// - "What's on the floor": tap a glowing dot on the photo to see the machine's name
// - "When it's quiet": how busy each hour usually is, from recent check-ins (no personal data)
// - phones: pull down at the top of the page to refresh, with the JARIN barbell logo
// - the trial form's button loads like plates sliding onto a bar, then shows "Booked"
// Everything respects "reduce motion" and moves only transform and opacity.

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

/* ---------- What's on the floor ---------- */
// Positions are % of the photo (wall-overview, the whole floor from above).
const SPOTS = [
  ['Treadmills', 54, 26], ['Elliptical cross-trainer', 69, 31], ['Spin bikes', 82, 36],
  ['Power racks', 29, 31], ['Dumbbell rack', 55, 44], ['Adjustable bench', 72, 53],
  ['Medicine balls', 6, 33], ['Sled on the turf lane', 22, 74], ['Kettlebells', 39, 81], ['Battle ropes', 50, 90],
];
export const spotsSection = plates => `<section class="spots" id="spots"><div class="wrap">
  <div class="sec-top"><div>${plates}<h2>What's on the floor</h2></div><p class="lede">Tap a dot to see what it is.</p></div>
  <figure class="spot-fig">
    <img src="/photos/wall-overview-sm.webp" srcset="/photos/wall-overview-sm.webp 800w, /photos/wall-overview.webp 1536w" sizes="(max-width: 1180px) 100vw, 1100px" alt="The training floor from above: cardio by the windows, racks and dumbbells in the middle, a turf lane in front" loading="lazy" decoding="async">
    ${SPOTS.map(([name, x, y], i) => `<button type="button" class="spot${x > 72 ? ' end' : x < 18 ? ' start' : ''}${y > 80 ? ' up' : ''}" style="left:${x}%;top:${y}%;--i:${i}" aria-expanded="false"><i aria-hidden="true"></i><span>${esc(name)}</span></button>`).join('')}
  </figure>
</div></section>`;

/* ---------- When it's quiet ---------- */
const DAY = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const H0 = 6, H1 = 22;                                       // 6 AM to 10 PM, the hours the floor is open
const hourLabel = h => `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}`;
export const busySection = plates => `<section class="busy" id="busy" hidden><div class="wrap">
  <div class="sec-top"><div>${plates}<h2>When it's quiet</h2></div><p class="lede">How busy the floor usually is each hour, from the last two months of check-ins. Pick a quiet hour for your trial day.</p></div>
  <div class="busy-box">
    <div class="busy-days" role="tablist" aria-label="Day of the week">${DAY.map((d, i) => `<button type="button" role="tab" data-dow="${i + 1}" aria-selected="false">${d}</button>`).join('')}</div>
    <div class="busy-bars" aria-hidden="true"></div>
    <div class="busy-axis" aria-hidden="true">${[6, 9, 12, 15, 18, 21].map(h => `<span style="--h:${h - H0}">${hourLabel(h).replace(' ', '')}</span>`).join('')}</div>
    <p class="busy-note" role="status"></p>
  </div>
</div></section>`;

function mountBusy(supabase) {
  const sec = document.getElementById('busy'); if (!sec) return;
  supabase.rpc('busy_hours').then(({ data, error }) => {
    if (error || !Array.isArray(data) || !data.length) return;            // no data yet: the section stays hidden
    const lv = {}; data.forEach(r => { lv[r.dow + ':' + r.hour] = r.level; });
    const bars = sec.querySelector('.busy-bars'), note = sec.querySelector('.busy-note');
    const now = new Date(), todayDow = ((now.getDay() + 6) % 7) + 1;
    const draw = dow => {
      sec.querySelectorAll('.busy-days button').forEach(b => b.setAttribute('aria-selected', String(+b.dataset.dow === dow)));
      const hrs = []; for (let h = H0; h <= H1; h++) hrs.push([h, lv[dow + ':' + h] || 0]);
      bars.innerHTML = hrs.map(([h, l], i) => `<i class="${l >= 70 ? 'hi' : l >= 35 ? 'mid' : 'lo'}${dow === todayDow && h === now.getHours() ? ' now' : ''}" style="--l:${Math.max(4, l)};--i:${i}" title="${hourLabel(h)}"></i>`).join('');
      // the quietest hour that still has some people, so the advice is real, not "the gym is empty at 6 AM"
      const open = hrs.filter(([, l]) => l > 0); const busiest = open.reduce((a, b) => (b[1] > a[1] ? b : a), [0, -1]);
      // quietest two-hour stretch between 9 AM and 9 PM (early mornings and late nights are always quiet)
      let q = 9, qs = Infinity; for (let h = 9; h <= 19; h++) { const sum = (lv[dow + ':' + h] || 0) + (lv[dow + ':' + (h + 1)] || 0); if (sum < qs) { qs = sum; q = h; } }
      note.textContent = open.length ? `${DAY[dow - 1]}: busiest around ${hourLabel(busiest[0])}, quietest between ${hourLabel(q)} and ${hourLabel(q + 2)}.` : `${DAY[dow - 1]}: not enough check-ins yet.`;
      if (!reduced) bars.querySelectorAll('i').forEach(b => b.animate([{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], { duration: 700, delay: +b.style.getPropertyValue('--i') * 28, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    };
    sec.hidden = false;
    sec.querySelector('.busy-days').addEventListener('click', e => { const b = e.target.closest('[data-dow]'); if (b) draw(+b.dataset.dow); });
    // bars rise the first time the chart comes into view
    const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); draw(todayDow); } }, { threshold: 0.35 });
    io.observe(bars);
  });
}

/* ---------- Plan prices count up ---------- */
function mountCountUp(money) {
  if (reduced) return;
  let done = false;
  const io = new IntersectionObserver(es => {
    if (done || !es.some(x => x.isIntersecting)) return; done = true; io.disconnect();
    const prices = [...document.querySelectorAll('.plan .price')];
    prices.forEach((el, k) => {
      const node = [...el.childNodes].find(n => n.nodeType === 3 && /\d/.test(n.textContent)); if (!node) return;
      const final = node.textContent, target = Number(final.replace(/[^\d]/g, '')); if (!target) return;
      const t0 = performance.now() + k * 120, dur = 900;
      const step = t => { const p = Math.min(1, Math.max(0, (t - t0) / dur)); const e = 1 - Math.pow(1 - p, 3);
        node.textContent = p < 1 ? money(Math.round(target * e / 10) * 10) : final; if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
    // the "Most chosen" tag drops onto its card once the numbers settle
    const tag = document.querySelector('.plan.pop .tag');
    if (tag) tag.animate([{ opacity: 0, transform: 'translateY(-16px) scale(.85)' }, { opacity: 1, transform: 'translateY(2px) scale(1.04)', offset: .7 }, { opacity: 1, transform: 'none' }],
      { duration: 650, delay: 900 + prices.length * 120, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
  }, { threshold: 0.3 });
  const grid = document.querySelector('.plan-grid'); if (grid) io.observe(grid);
}

/* ---------- Photo drift ---------- */
function mountDrift() {
  if (reduced) return;
  let raf = 0;
  const run = () => { raf = 0; const bd = document.querySelector('.bd'); if (bd) bd.style.transform = `translate3d(0,${-Math.min(scrollY * 0.08, 70)}px,0)`; };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(run); }, { passive: true });
  run();
}

/* ---------- Floor dots ---------- */
function mountSpots() {
  const fig = document.querySelector('.spot-fig'); if (!fig) return;
  const close = except => fig.querySelectorAll('.spot.open').forEach(s => { if (s !== except) { s.classList.remove('open'); s.setAttribute('aria-expanded', 'false'); } });
  fig.addEventListener('click', e => {
    const s = e.target.closest('.spot'); close(s); if (!s) return;
    const on = s.classList.toggle('open'); s.setAttribute('aria-expanded', String(on));
  });
  document.addEventListener('click', e => { if (!e.target.closest('.spot-fig')) close(); });
  const io = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) { io.disconnect(); fig.classList.add('in'); } }, { threshold: 0.3 });
  io.observe(fig);
}

/* ---------- Pull to refresh (phones) ---------- */
function mountPull() {
  if (!matchMedia('(pointer: coarse)').matches) return;
  document.documentElement.classList.add('ptr-on');           // turns off the browser's own pull-to-refresh
  const tile = document.querySelector('.logo .tile');
  const el = document.createElement('div'); el.className = 'ptr'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = `<div class="ptr-ball">${tile ? tile.outerHTML : ''}</div><span>Pull to refresh</span>`;
  document.body.appendChild(el);
  const label = el.querySelector('span');
  let y0 = null, d = 0, ready = false, busy = false;
  const set = v => { el.style.transform = `translate3d(-50%,${v - 80}px,0)`; el.style.opacity = Math.min(1, v / 50); el.querySelector('.ptr-ball').style.transform = `rotate(${v * 3}deg)`; };
  addEventListener('touchstart', e => {
    if (busy || scrollY > 0 || e.touches.length > 1 || e.target.closest('.chat, .chat-panel, dialog, input, textarea, select, .busy-days, .fp-tabs')) { y0 = null; return; }
    y0 = e.touches[0].clientY; d = 0; ready = false; el.style.transition = 'none';
  }, { passive: true });
  addEventListener('touchmove', e => {
    if (y0 === null) return;
    const dy = e.touches[0].clientY - y0; if (dy <= 0 || scrollY > 0) { if (d) set(0); d = 0; return; }
    d = Math.min(130, dy * 0.5); set(d);
    const r = d > 75; if (r !== ready) { ready = r; label.textContent = r ? 'Release to refresh' : 'Pull to refresh'; el.classList.toggle('ready', r); }
  }, { passive: true });
  addEventListener('touchend', () => {
    if (y0 === null) return; y0 = null;
    el.style.transition = 'transform .35s cubic-bezier(.2,.8,.2,1), opacity .35s';
    if (!ready) { set(0); return; }
    busy = true; set(90); label.textContent = 'Refreshing…'; el.classList.add('go');
    setTimeout(() => location.reload(), 650);
  }, { passive: true });
}

/* ---------- Trial form button ---------- */
// Call when the form starts sending; await the returned function with true or false when it finishes.
export function barbellButton(btn) {
  const text = btn.textContent;
  btn.classList.add('bb-loading'); btn.disabled = true;
  btn.innerHTML = '<span class="bb-load" aria-hidden="true"><i class="bar"></i><i class="pl l"></i><i class="pl l2"></i><i class="pl r"></i><i class="pl r2"></i></span><span>Booking…</span>';
  const started = performance.now();
  return async ok => {
    const wait = reduced ? 0 : Math.max(0, 1300 - (performance.now() - started));   // let the plates finish loading
    await new Promise(r => setTimeout(r, wait));
    btn.classList.remove('bb-loading'); btn.disabled = false;
    if (!ok) { btn.textContent = text; return; }
    btn.classList.add('bb-done');
    btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg><span>Booked</span>';
    setTimeout(() => { btn.classList.remove('bb-done'); btn.textContent = text; }, 4000);
  };
}

export function mountExtras({ supabase, configured, money }) {
  mountCountUp(money); mountDrift(); mountSpots(); mountPull();
  if (configured) mountBusy(supabase);
}
