// "The floor": pick a space to look inside. Each one opens on a view from above, then a small gallery of the studio's AI concept
// photos (the big picture changes on its own, or tap a thumbnail) plus what equipment is there.
// Equipment comes from the Cult.fit order. No floor plan or layout details are shown on the site.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// photos: [file id, caption]
export const ZONES = {
  reception: { name: 'Reception', photos: [['top-reception', 'Reception from above'], ['floor-reception', 'Front desk'], ['reception', 'Welcome desk']],
    blurb: 'Check in at the front desk, relax in the lounge and talk plans with a coach.',
    kit: [['Front desk', 'Check-in and membership help'], ['Lounge seating', ''], ['Consultation room', 'BMI, diet and physio consultations']] },
  cardio: { name: 'Cardio', photos: [['top-cardio', 'Cardio deck from above'], ['treadmill', 'Treadmills'], ['elliptical', 'Elliptical'], ['stairmill', 'Stairmill'], ['spin-bikes', 'Spin bikes'], ['cardio-window', 'Treadmills by the window']],
    blurb: 'Commercial Cult cardio machines to warm up, build stamina or finish strong.',
    kit: [['Cult motorised treadmills', '4–8 HP AC motor · 0.8–22 km/h'], ['Cult elliptical with incline', '15 incline levels'], ['Cult commercial spin bikes', 'Belt drive, multi-grip bars'], ['Stairmill', 'Resistance 1–15 · heart-rate tracking']] },
  strength: { name: 'Machines', photos: [['top-machines', 'Machines from above'], ['machine-row', 'Strength machines'], ['functional-trainer', 'Dual-pulley functional trainer'], ['floor-strength', 'Strength floor'], ['machines', 'Selectorised machines']],
    blurb: 'A full line of Fuel Series machines, each with its own weight stack, for every muscle group.',
    kit: [['Multipress · chest & shoulder', 'Fuel Series'], ['Incline bench press', 'Fuel Series'], ['Assisted dip / chin', ''], ['High pulley / row', '100 kg stack'], ['Dual adjustable pulley', 'Functional trainer · 2 × 100 kg stacks'], ['45° leg press', 'Force Series · plate loaded'], ['Leg curl / extension', '100 kg stack'], ['Chest fly / rear delt', '100 kg stack'], ['Biceps / triceps', '80 kg stack'], ['Seated calf raise · hyperextension · draw muscle machine', '']] },
  free: { name: 'Free weights', photos: [['top-freeweights', 'Free weights from above'], ['rack-row', 'Power racks'], ['dumbbell-row', 'Dumbbell rack'], ['plates', 'Iron plates'], ['floor-freeweights', 'Free-weight zone'], ['barbell', 'Barbells and plates']],
    blurb: 'Dumbbells, barbells and racks for heavy compound lifts, with coaches on hand for form.',
    kit: [['Three-tier dumbbell racks', 'Black hex dumbbells'], ['Smith machine', 'Fuel Series'], ['Squat rack', ''], ['Flat Olympic bench press', 'Fuel Series'], ['400 kg three-grip plate set', 'With plate tree'], ['Adjustable benches', '']] },
  changing: { name: 'Changing rooms', photos: [['top-changing', 'Changing room from above'], ['lockers', 'Lockers'], ['washroom', 'Washrooms'], ['floor-changing', 'Changing area']],
    blurb: 'Clean, private changing rooms with washrooms and mirrors, so you can head straight to work after training.',
    kit: [['Private changing rooms', ''], ['Lockers', 'Personal lockers available monthly'], ['Washrooms', ''], ['Full-length mirrors', '']] },
  functional: { name: 'HIIT & functional', photos: [['top-hiit', 'HIIT space from above'], ['turf', 'Turf and sled lane'], ['kettlebells', 'Kettlebells and medicine balls'], ['battle-ropes', 'Battle ropes'], ['functional', 'Functional floor']],
    blurb: 'Turf, kettlebells and battle ropes for HIIT and small-group circuits, coached on the floor.',
    kit: [['Turf and sled lane', 'Pushes, pulls and sprints'], ['Kettlebells', '4, 8 and 12 kg'], ['Medicine balls', '4 to 12 lb'], ['Battle ropes', ''], ['Ab trainer', '']] },
  amenities: { name: 'Amenities', photos: [['top-amenities', 'Refreshment bar from above'], ['recovery', 'Refuel bar'], ['physio', 'Physiotherapy room'], ['mobility', 'Mobility corner']],
    blurb: 'Refuel after training, see our physio, and stretch out before you head home.',
    kit: [['Refreshment bar', 'Protein shakes and drinks'], ['Physiotherapy', 'Assessment and treatment on site'], ['Mobility corner', 'Mats, foam rollers and bands'], ['Bodybuilding gallery and magazines', '']] },
};
// The tabs follow the route through the studio, the same order as the walkthrough video.
const ORDER = ['reception', 'cardio', 'strength', 'free', 'changing', 'functional', 'amenities'];
const AUTO_MS = 5200;

export function floorSection(plates = '') {
  return `<section class="equipment floor" id="equipment"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>The floor</h2></div><p class="lede">2,000 sq ft on the first floor, fully air-conditioned. Follow the route from reception, or pick a space: each one opens from above, then up close.</p></div>
    <div class="fp-tabs" role="tablist" aria-label="Gym zones">${ORDER.map((z, i) => `<button role="tab" data-fz="${z}" aria-selected="${i === 0}">${esc(ZONES[z].name)}</button>`).join('')}</div>
    <div class="fp-grid">
      <div class="fp-media">
        <figure class="fp-photo glass"><img id="fpImg" alt="" decoding="async"><figcaption><b id="fpName"></b><span id="fpCap"></span></figcaption><i class="fp-bar" aria-hidden="true"></i></figure>
        <div class="fp-thumbs" id="fpThumbs" aria-label="More photos of this zone"></div>
      </div>
      <div class="fp-view"><p class="fp-blurb" id="fpBlurb"></p><ul class="fp-kit" id="fpKit"></ul></div>
    </div>
    <p class="fine">Photos are AI concept images of the JARIN studio. Equipment is from our Cult.fit order.</p>
  </div></section>`;
}

export function mountFloor() {
  const root = document.getElementById('equipment'); if (!root || root.dataset.fp) return; root.dataset.fp = '1';
  const $ = id => root.querySelector('#' + id);
  const img = $('fpImg'), name = $('fpName'), cap = $('fpCap'), blurb = $('fpBlurb'), kit = $('fpKit'), thumbs = $('fpThumbs'), tabs = root.querySelector('.fp-tabs'), fig = root.querySelector('.fp-photo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const small = () => innerWidth < 700 && (devicePixelRatio || 1) < 1.5;
  let zone = null, idx = 0, timer = 0, visible = false;

  function photo(i, animate = true) {
    const Z = ZONES[zone]; idx = (i + Z.photos.length) % Z.photos.length; const [id, c] = Z.photos[idx];
    const src = `/photos/${id}${small() ? '-sm' : ''}.webp`;
    const set = () => { img.src = src; img.alt = `${c} at JARIN (AI concept image)`; cap.textContent = `${c} · AI concept image`; };
    if (animate && !reduced && img.src) {
      img.animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(12px)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }).onfinish = () => {
        set(); const go = () => { img.getAnimations().forEach(a => a.cancel()); img.animate([{ opacity: 0, transform: 'scale(1.05)', filter: 'blur(12px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 800, easing: 'cubic-bezier(.16,1,.3,1)' }); };
        img.decode().then(go, go);
      };
    } else set();
    thumbs.querySelectorAll('button').forEach((b, k) => b.setAttribute('aria-pressed', String(k === idx)));
    fig.classList.remove('run'); void fig.offsetWidth; if (visible && !reduced && Z.photos.length > 1) fig.classList.add('run');
    schedule();
  }
  function schedule() { clearTimeout(timer); if (visible && !reduced && !document.hidden && ZONES[zone].photos.length > 1) timer = setTimeout(() => photo(idx + 1), AUTO_MS); }
  function show(z) {
    if (!ZONES[z] || zone === z) return; const Z = ZONES[z]; const first = zone === null; zone = z;
    tabs.querySelectorAll('[data-fz]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.fz === z)));
    const on = tabs.querySelector(`[data-fz="${z}"]`);
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: on.offsetLeft - 16, behavior: reduced ? 'auto' : 'smooth' });
    thumbs.innerHTML = Z.photos.map(([id, c], k) => `<button type="button" data-k="${k}" aria-pressed="${k === 0}" aria-label="Show ${esc(c)}"><img src="/photos/${id}-sm.webp" alt="" loading="lazy" decoding="async"><span>${esc(c)}</span></button>`).join('');
    name.textContent = Z.name; blurb.textContent = Z.blurb;
    kit.innerHTML = Z.kit.map(([k, s], i) => `<li style="--i:${i}"><b>${esc(k)}</b>${s ? `<span>${esc(s)}</span>` : ''}</li>`).join('');
    photo(0, !first);
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-fz]'); if (b) show(b.dataset.fz); });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return; const i = ORDER.indexOf(zone); const n = ORDER[(i + (e.key === 'ArrowRight' ? 1 : -1) + ORDER.length) % ORDER.length];
    show(n); tabs.querySelector(`[data-fz="${n}"]`).focus(); e.preventDefault();
  });
  thumbs.addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b && +b.dataset.k !== idx) photo(+b.dataset.k); });
  // Only rotate while the gallery is on screen; pause while the pointer rests on the photo.
  new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) photo(idx, false); else { clearTimeout(timer); fig.classList.remove('run'); } }, { threshold: .35 }).observe(fig);
  fig.addEventListener('pointerenter', () => { clearTimeout(timer); fig.classList.remove('run'); });
  fig.addEventListener('pointerleave', () => { fig.classList.remove('run'); void fig.offsetWidth; if (visible && !reduced && ZONES[zone].photos.length > 1) fig.classList.add('run'); schedule(); });
  document.addEventListener('visibilitychange', schedule);
  show(ORDER[0]);
}
