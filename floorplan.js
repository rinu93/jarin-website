// "Walk through the studio": the Studio page's signature tour. It plays by itself like a story, from the
// front door through each space, with its photo, a line about it and what's in it. Bars on the photo show
// the route; arrows, swipes and a tap on a bar move it on at the visitor's own pace.
// Equipment is powered by Cult. No floor plan or layout details are shown on the site.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export const ZONES = {
  reception: { name: 'Reception',
    blurb: 'Check in at the front desk, relax in the lounge and talk plans with a coach.',
    kit: [['Front desk', 'Check-in and membership help'], ['Lounge seating', ''], ['Consultation room', 'BMI, diet and physio consultations']] },
  cardio: { name: 'Cardio',
    blurb: 'Commercial Cult cardio machines to warm up, build stamina or finish strong.',
    kit: [['Cult motorised treadmills', '4–8 HP AC motor · 0.8–22 km/h'], ['Cult elliptical with incline', '15 incline levels'], ['Cult commercial spin bikes', 'Belt drive, multi-grip bars'], ['Stairmill', 'Resistance 1–15 · heart-rate tracking']] },
  strength: { name: 'Machines',
    blurb: 'A full line of Fuel Series machines, each with its own weight stack, for every muscle group.',
    kit: [['Multipress · chest & shoulder', 'Fuel Series'], ['Incline bench press', 'Fuel Series'], ['Assisted dip / chin', ''], ['High pulley / row', '100 kg stack'], ['Dual adjustable pulley', 'Functional trainer · 2 × 100 kg stacks'], ['45° leg press', 'Force Series · plate loaded'], ['Leg curl / extension', '100 kg stack'], ['Chest fly / rear delt', '100 kg stack'], ['Biceps / triceps', '80 kg stack'], ['Seated calf raise · hyperextension · draw muscle machine', '']] },
  free: { name: 'Free weights',
    blurb: 'Dumbbells, barbells and racks for heavy compound lifts, with coaches on hand for form.',
    kit: [['Three-tier dumbbell racks', 'Black hex dumbbells'], ['Smith machine', 'Fuel Series'], ['Squat rack', ''], ['Flat Olympic bench press', 'Fuel Series'], ['400 kg three-grip plate set', 'With plate tree'], ['Adjustable benches', '']] },
  changing: { name: 'Changing rooms',
    blurb: 'Clean, private changing rooms with washrooms and mirrors, so you can head straight to work after training.',
    kit: [['Private changing rooms', ''], ['Lockers', 'Personal lockers available monthly'], ['Washrooms', ''], ['Full-length mirrors', '']] },
  functional: { name: 'HIIT & functional',
    blurb: 'Turf, kettlebells and battle ropes for HIIT and small-group circuits, coached on the floor.',
    kit: [['Turf and sled lane', 'Pushes, pulls and sprints'], ['Kettlebells', '4, 8 and 12 kg'], ['Medicine balls', '4 to 12 lb'], ['Battle ropes', ''], ['Ab trainer', '']] },
  amenities: { name: 'Amenities',
    blurb: 'Refuel after training, see our physio, and stretch out before you head home.',
    kit: [['Refreshment bar', 'Protein shakes and drinks'], ['Physiotherapy', 'Assessment and treatment on site'], ['Mobility corner', 'Mats, foam rollers and bands'], ['Bodybuilding gallery and magazines', '']] },
};
// The route through the studio, from the street to the refreshment bar.
const STOPS = [
  { id: 'arrive', name: 'Arrive', photo: 'tour-entrance-night', blurb: 'Find the lit steps on Main Road. The studio is on the first floor, fully air-conditioned.', kit: [] },
  ...['reception', 'cardio', 'free', 'strength', 'changing', 'functional', 'amenities'].map(id => ({ id, ...ZONES[id], photo: { reception: 'tour-reception', cardio: 'tour-cardio', free: 'tour-strength', strength: 'machine-row', changing: 'lockers', functional: 'tour-hiit', amenities: 'tour-bar' }[id] })),
];
const img = (s, i) => `<img src="/photos/${s.photo}-sm.webp" srcset="/photos/${s.photo}-sm.webp 800w, /photos/${s.photo}.webp 1536w" sizes="(max-width:900px) 100vw, 760px" alt="${esc(s.name)} at JARIN" ${i < 2 ? '' : 'loading="lazy" '}decoding="async" data-i="${i}"${i === 0 ? ' class="on"' : ''}>`;
// Phones show the first six items and a "+N more" chip; laptops show the whole list.
const kitHtml = kit => kit.map(([k, sub], i) => `<li style="--i:${i}"><b>${esc(k)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}</li>`).join('') + (kit.length > 6 ? `<li class="more"><b>+${kit.length - 6} more</b></li>` : '');

const ICON = {
  prev: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  next: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6v12M15 6v12"/></svg>',
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" class="fill"/></svg>',
};
const DUR = 4500;                                                     // time at each stop, in ms

export function floorSection(plates = '') {
  const n = STOPS.length;
  return `<section class="walk" id="equipment" style="--n:${n};--dur:${DUR}ms"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>Walk through the studio</h2></div><p class="lede">3,000 sq ft on the first floor, from the front door to the refreshment bar. The tour moves on by itself; use the arrows or swipe the photo to go at your own pace.</p></div></div>
    <div class="walk-track"><div class="walk-stick"><div class="wrap walk-in">
      <figure class="walk-ph">${STOPS.map(img).join('')}
        <div class="walk-bars" role="group" aria-label="Stops in the studio">${STOPS.map((s, i) => `<button type="button" data-stop="${i}" aria-label="${esc(s.name)}, stop ${i + 1} of ${n}"><i></i></button>`).join('')}</div>
        <div class="walk-ctl">
          <button type="button" data-walk="prev" aria-label="Previous stop">${ICON.prev}</button>
          <button type="button" data-walk="play" aria-label="Pause the walk-through">${ICON.pause}</button>
          <button type="button" data-walk="next" aria-label="Next stop">${ICON.next}</button>
        </div>
      </figure>
      <div class="walk-card" aria-live="polite">
        <p class="walk-step" id="walkStep">Stop 1 of ${n}</p>
        <h3 class="walk-name" id="walkName">${esc(STOPS[0].name)}</h3>
        <p class="walk-blurb" id="walkBlurb">${esc(STOPS[0].blurb)}</p>
        <ul class="walk-kit" id="walkKit">${kitHtml(STOPS[0].kit)}</ul>
        <p class="walk-next" id="walkNext">Next: ${esc(STOPS[1].name)}</p>
      </div>
    </div></div></div>
    <div class="wrap"><p class="fine">Powered by Cult equipment.</p></div>
  </section>`;
}

// Plays like a story: each stop shows for DUR, its bar fills, then the next stop comes in, and after
// the last it starts again. It only runs while it's on screen and the tab is open; it waits while the
// pointer is over the photo, and Pause stops it. With reduced motion it starts paused.
export function mountFloor() {
  const root = document.getElementById('equipment'); if (!root || root.dataset.fp) return; root.dataset.fp = '1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fig = root.querySelector('.walk-ph'), imgs = [...fig.querySelectorAll('img')], bars = [...root.querySelectorAll('.walk-bars i')];
  const $ = id => root.querySelector('#' + id); const card = root.querySelector('.walk-card');
  const playBtn = root.querySelector('[data-walk="play"]');
  const n = STOPS.length; let cur = 0, elapsed = 0, last = 0, raf = 0;
  let paused = reduced, hover = false, onScreen = false;
  const running = () => !paused && !hover && onScreen && !document.hidden;

  const fill = () => bars.forEach((b, k) => b.style.transform = `scaleX(${k < cur ? 1 : k > cur ? 0 : Math.min(1, elapsed / DUR).toFixed(3)})`);
  const fillCard = (box, i) => {
    const s = STOPS[i];
    box.querySelector('.walk-step').textContent = `Stop ${i + 1} of ${n}`; box.querySelector('.walk-name').textContent = s.name;
    box.querySelector('.walk-blurb').textContent = s.blurb; box.querySelector('.walk-kit').innerHTML = kitHtml(s.kit);
    box.querySelector('.walk-next').textContent = i < n - 1 ? `Next: ${STOPS[i + 1].name}` : 'End of the walk. Book a trial day to see it in person.';
  };
  const show = (i, user) => {
    i = (i + n) % n; elapsed = 0;
    if (i !== cur) {
      const old = imgs[cur];
      // the photo that fades out keeps its zoom, so it doesn't jump back while it fades
      old.style.transform = getComputedStyle(old).transform; setTimeout(() => { if (!old.classList.contains('on')) old.style.transform = ''; }, 600);
      cur = i; imgs.forEach((im, k) => im.classList.toggle('on', k === i));
      const nx = imgs[(i + 1) % n]; if (nx.loading === 'lazy') nx.loading = 'eager';   // load the next photo ahead of time
      fillCard(card, i);
      if (!reduced) { card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); }
    }
    fill(); if (user) last = performance.now();
  };
  const tick = t => {
    raf = 0; const dt = last ? Math.min(100, t - last) : 0; last = t;
    if (running()) { elapsed += dt; if (elapsed >= DUR) show(cur + 1); else fill(); }
    fig.classList.toggle('hold', !running());
    if (onScreen) raf = requestAnimationFrame(tick);
  };
  const loop = () => { if (!raf) { last = 0; raf = requestAnimationFrame(tick); } };
  const setPaused = p => {
    paused = p; root.classList.toggle('paused', p);
    playBtn.innerHTML = p ? ICON.play : ICON.pause; playBtn.setAttribute('aria-label', p ? 'Play the walk-through' : 'Pause the walk-through');
    fig.classList.toggle('hold', !running());
  };

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-stop],[data-walk]'); if (!b) return;
    const w = b.dataset.walk;
    if (w === 'play') return setPaused(!paused);
    show(w === 'prev' ? cur - 1 : w === 'next' ? cur + 1 : +b.dataset.stop, true);
  });
  root.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault(); show(cur + (e.key === 'ArrowRight' ? 1 : -1), true);
  });
  // laptop: wait while the pointer is over the photo
  if (matchMedia('(hover: hover)').matches) {
    fig.addEventListener('pointerenter', () => { hover = true; }); fig.addEventListener('pointerleave', () => { hover = false; });
  }
  // phone: swipe the photo left or right
  let sx = 0, sy = 0;
  fig.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  fig.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) show(cur + (dx < 0 ? 1 : -1), true);
  }, { passive: true });
  new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; if (onScreen) loop(); fig.classList.toggle('hold', !running()); }, { threshold: 0.35 }).observe(fig);
  document.addEventListener('visibilitychange', () => { last = 0; });

  // keep the card as tall as its longest stop so the page below never jumps
  const measure = () => {
    if (!card.offsetParent) return;
    const probe = card.cloneNode(true); probe.removeAttribute('id'); probe.removeAttribute('aria-live'); probe.classList.remove('swap');
    probe.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    Object.assign(probe.style, { position: 'absolute', visibility: 'hidden', left: '0', top: '0', width: card.offsetWidth + 'px', minHeight: '0' });
    card.parentNode.appendChild(probe);
    let h = 0; STOPS.forEach((_, i) => { fillCard(probe, i); h = Math.max(h, probe.offsetHeight); });
    probe.remove(); card.style.minHeight = h + 'px';
  };
  let rt = 0; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(measure, 150); });
  addEventListener('hashchange', () => setTimeout(measure, 120));
  if (document.fonts) document.fonts.ready.then(measure);
  measure(); setPaused(paused); fill();
}
