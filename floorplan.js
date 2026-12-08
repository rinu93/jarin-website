// "The floor": a tab for each space in the studio. Tap a space to see its photo and equipment list.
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
// Spaces follow the route through the studio; each tab shows a photo of that space.
const ORDER = ['reception', 'cardio', 'free', 'strength', 'changing', 'functional', 'amenities'];
const PHOTO = { reception: 'tour-reception', cardio: 'tour-cardio', free: 'tour-strength', strength: 'machine-row', changing: 'lockers', functional: 'tour-hiit', amenities: 'tour-bar' };
const img = (z, on) => `<img src="/photos/${PHOTO[z]}.webp" srcset="/photos/${PHOTO[z]}-sm.webp 800w, /photos/${PHOTO[z]}.webp 1536w" sizes="(max-width:900px) 100vw, 640px" alt="${esc(ZONES[z].name)} at JARIN" loading="lazy" decoding="async" data-fz="${z}"${on ? ' class="on"' : ''}>`;

export function floorSection(plates = '') {
  return `<section class="equipment floor" id="equipment"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>The floor</h2></div><p class="lede">3,000 sq ft on the first floor, fully air-conditioned. Tap a space to see it and what's in it.</p></div>
    <div class="fp-tabs" role="tablist" aria-label="Spaces in the studio">${ORDER.map((z, i) => `<button role="tab" data-fz="${z}" aria-selected="${i === 0}">${esc(ZONES[z].name)}</button>`).join('')}</div>
    <div class="fp-grid">
      <div class="fp-media">
        <figure class="fp-photo fp-shots glass">${ORDER.map((z, i) => img(z, i === 0)).join('')}</figure>
      </div>
      <div class="fp-view" role="tabpanel"><p class="fp-name" id="fpName"></p><p class="fp-blurb" id="fpBlurb"></p><ul class="fp-kit" id="fpKit"></ul></div>
    </div>
    <p class="fine">Powered by Cult equipment.</p>
  </div></section>`;
}

export function mountFloor() {
  const root = document.getElementById('equipment'); if (!root || root.dataset.fp) return; root.dataset.fp = '1';
  const $ = id => root.querySelector('#' + id);
  const name = $('fpName'), blurb = $('fpBlurb'), kit = $('fpKit'), tabs = root.querySelector('.fp-tabs'), shots = root.querySelector('.fp-shots');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let zone = null;
  function show(z) {
    if (!ZONES[z] || zone === z) return; zone = z; const Z = ZONES[z];
    tabs.querySelectorAll('[data-fz]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.fz === z)));
    shots.querySelectorAll('img').forEach(im => im.classList.toggle('on', im.dataset.fz === z));
    const on = tabs.querySelector(`[data-fz="${z}"]`);
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: on.offsetLeft - 16, behavior: reduced ? 'auto' : 'smooth' });
    name.textContent = Z.name; blurb.textContent = Z.blurb;
    kit.innerHTML = Z.kit.map(([k, s], i) => `<li style="--i:${i}"><b>${esc(k)}</b>${s ? `<span>${esc(s)}</span>` : ''}</li>`).join('');
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-fz]'); if (b) show(b.dataset.fz); });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return; const i = ORDER.indexOf(zone); const n = ORDER[(i + (e.key === 'ArrowRight' ? 1 : -1) + ORDER.length) % ORDER.length];
    show(n); tabs.querySelector(`[data-fz="${n}"]`).focus(); e.preventDefault();
  });
  show(ORDER[0]);
}
