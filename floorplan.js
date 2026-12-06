// "The floor": the studio walkthrough video, with a chapter for each space. Tap a space to jump the
// video there; as the video plays, the space on screen lights up with its equipment list.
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
// Chapters follow the route through the studio. Each one starts at that space's first scene in the
// walkthrough video (public/videos), in seconds.
const ORDER = ['reception', 'cardio', 'free', 'strength', 'changing', 'functional', 'amenities'];
const AT = { reception: 0, cardio: 22.4, free: 37.8, strength: 45.6, changing: 53.4, functional: 60.8, amenities: 72 };
const LEAD = .7;   // land just after the dissolve, when the new space fills the screen
const play = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>';
const pause = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';

export function floorSection(plates = '') {
  return `<section class="equipment floor" id="equipment"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>The floor</h2></div><p class="lede">2,000 sq ft on the first floor, fully air-conditioned. Walk through the studio, or tap a space to jump straight to it.</p></div>
    <div class="fp-tabs" role="tablist" aria-label="Spaces in the walkthrough">${ORDER.map((z, i) => `<button role="tab" data-fz="${z}" aria-selected="${i === 0}">${esc(ZONES[z].name)}</button>`).join('')}</div>
    <div class="fp-grid">
      <div class="fp-media">
        <figure class="fp-photo fp-vid glass">
          <video id="fpVid" muted playsinline loop preload="none" poster="/videos/walkthrough-poster.webp" aria-label="Walkthrough video of the JARIN studio"></video>
          <button type="button" class="fp-pp" id="fpPP" aria-label="Play the walkthrough">${play}</button>
          <div class="fp-track" aria-hidden="true"><i id="fpProg"></i>${ORDER.slice(1).map(z => `<b data-at="${AT[z]}"></b>`).join('')}</div>
        </figure>
      </div>
      <div class="fp-view"><p class="fp-name" id="fpName"></p><p class="fp-blurb" id="fpBlurb"></p><ul class="fp-kit" id="fpKit"></ul></div>
    </div>
    <p class="fine">Powered by Cult equipment.</p>
  </div></section>`;
}

export function mountFloor() {
  const root = document.getElementById('equipment'); if (!root || root.dataset.fp) return; root.dataset.fp = '1';
  const $ = id => root.querySelector('#' + id);
  const vid = $('fpVid'), pp = $('fpPP'), prog = $('fpProg'), name = $('fpName'), blurb = $('fpBlurb'), kit = $('fpKit'), tabs = root.querySelector('.fp-tabs');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let zone = null, visible = false, wanted = !reduced, loaded = false;

  // Phones and small screens get the lighter 720p file.
  const load = () => { if (loaded) return; loaded = true; vid.src = `/videos/walkthrough-${innerWidth < 900 ? 720 : 1080}.mp4`; vid.preload = 'auto'; };
  const dur = () => vid.duration || 92.4;
  root.querySelectorAll('.fp-track b').forEach(b => { b.style.left = (b.dataset.at / 92.4 * 100) + '%'; });

  function show(z) {
    if (!ZONES[z] || zone === z) return; zone = z; const Z = ZONES[z];
    tabs.querySelectorAll('[data-fz]').forEach(b => b.setAttribute('aria-selected', String(b.dataset.fz === z)));
    const on = tabs.querySelector(`[data-fz="${z}"]`);
    if (tabs.scrollWidth > tabs.clientWidth) tabs.scrollTo({ left: on.offsetLeft - 16, behavior: reduced ? 'auto' : 'smooth' });
    name.textContent = Z.name; blurb.textContent = Z.blurb;
    kit.innerHTML = Z.kit.map(([k, s], i) => `<li style="--i:${i}"><b>${esc(k)}</b>${s ? `<span>${esc(s)}</span>` : ''}</li>`).join('');
  }
  const zoneAt = t => ORDER.reduce((cur, z) => (t + .05 >= AT[z] + (AT[z] ? LEAD - .1 : 0) ? z : cur), ORDER[0]);
  function setPP() { const on = !vid.paused; pp.innerHTML = on ? pause : play; pp.setAttribute('aria-label', on ? 'Pause the walkthrough' : 'Play the walkthrough'); root.querySelector('.fp-vid').classList.toggle('playing', on); }
  function start() { load(); const p = vid.play(); if (p) p.catch(() => {}); }
  function jump(z) {
    show(z); load(); wanted = true;
    const go = () => { vid.currentTime = AT[z] ? AT[z] + LEAD : 0; start(); };
    if (vid.readyState >= 1) go(); else vid.addEventListener('loadedmetadata', go, { once: true });
  }

  vid.addEventListener('timeupdate', () => { show(zoneAt(vid.currentTime)); prog.style.transform = `scaleX(${vid.currentTime / dur()})`; });
  vid.addEventListener('play', setPP); vid.addEventListener('pause', setPP);
  pp.addEventListener('click', () => { if (vid.paused) { wanted = true; start(); } else { wanted = false; vid.pause(); } });
  vid.addEventListener('click', () => pp.click());
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-fz]'); if (b) jump(b.dataset.fz); });
  tabs.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return; const i = ORDER.indexOf(zone); const n = ORDER[(i + (e.key === 'ArrowRight' ? 1 : -1) + ORDER.length) % ORDER.length];
    jump(n); tabs.querySelector(`[data-fz="${n}"]`).focus(); e.preventDefault();
  });
  // The video only downloads and plays while the section is on screen; it pauses when you scroll away.
  new IntersectionObserver(es => {
    visible = es[0].isIntersecting;
    if (visible && wanted) start(); else if (!visible && !vid.paused) vid.pause();
  }, { threshold: .4 }).observe(vid);
  document.addEventListener('visibilitychange', () => { if (document.hidden) vid.pause(); else if (visible && wanted) start(); });
  show(ORDER[0]); setPP();
}
