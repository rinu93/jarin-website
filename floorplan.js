// "Walk through the studio": the Studio page's signature scroll. The section holds in place while the
// visitor scrolls, and walks from the front door through each space, with its photo, a line about it
// and what's in it. Story-style bars on the photo show the route and jump to a stop when tapped.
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

export function floorSection(plates = '') {
  const n = STOPS.length;
  return `<section class="walk" id="equipment" style="--n:${n}"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>Walk through the studio</h2></div><p class="lede">3,000 sq ft on the first floor. Keep scrolling to walk from the front door to the refreshment bar, or tap a bar on the photo to jump.</p></div></div>
    <div class="walk-track"><div class="walk-stick"><div class="wrap walk-in">
      <figure class="walk-ph">${STOPS.map(img).join('')}
        <div class="walk-bars" role="group" aria-label="Stops in the studio">${STOPS.map((s, i) => `<button type="button" data-stop="${i}" aria-label="${esc(s.name)}, stop ${i + 1} of ${n}"><i></i></button>`).join('')}</div>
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

export function mountFloor() {
  const root = document.getElementById('equipment'); if (!root || root.dataset.fp) return; root.dataset.fp = '1';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const track = root.querySelector('.walk-track'), imgs = [...root.querySelectorAll('.walk-ph img')], bars = [...root.querySelectorAll('.walk-bars i')];
  const $ = id => root.querySelector('#' + id); const card = root.querySelector('.walk-card');
  const n = STOPS.length; let cur = 0, raf = 0;
  const stepPx = () => (track.offsetHeight - innerHeight) / n;           // scroll distance per stop
  const show = i => {
    if (i === cur) return; cur = i; const s = STOPS[i];
    imgs.forEach((im, k) => { im.classList.toggle('on', k === i); if (k !== i) im.style.transform = ''; });
    // load the next photo ahead of time so it never pops in
    const nx = imgs[i + 1]; if (nx && nx.loading === 'lazy') nx.loading = 'eager';
    $('walkStep').textContent = `Stop ${i + 1} of ${n}`; $('walkName').textContent = s.name; $('walkBlurb').textContent = s.blurb;
    $('walkKit').innerHTML = kitHtml(s.kit); $('walkNext').textContent = i < n - 1 ? `Next: ${STOPS[i + 1].name}` : 'End of the walk. Book a trial day to see it in person.';
    if (!reduced) { card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap'); }
  };
  const update = () => {
    raf = 0; if (!track.offsetParent) return;                            // Studio page not showing
    const st = stepPx(); const y = -track.getBoundingClientRect().top;
    const i = Math.max(0, Math.min(n - 1, Math.floor(y / st)));
    show(i);
    bars.forEach((b, k) => b.style.transform = `scaleX(${Math.max(0, Math.min(1, (y - k * st) / st)).toFixed(3)})`);
    // walking forward: the photo moves in a little as you go through each stop
    if (!reduced) { const local = Math.max(0, Math.min(1, y / st - i)); imgs[i].style.transform = `scale(${(1.02 + local * 0.07).toFixed(4)})`; }
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); addEventListener('hashchange', () => setTimeout(queue, 400));
  root.querySelector('.walk-bars').addEventListener('click', e => {
    const b = e.target.closest('[data-stop]'); if (!b) return;
    const top = track.getBoundingClientRect().top + scrollY + (+b.dataset.stop + 0.15) * stepPx();
    scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  });
  update();
}
