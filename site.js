import './site.css';
import { SITE, openStatus, waNumber, telNumber } from './site-config.js';
import { contentFromRows, applyToSite, livePlans, fromPrice, money as rupees, OFFER_KINDS, PAGE_PHOTOS, GYM_PHOTOS } from './content.js';
import { showLoader } from './loader.js';
import { MARK, TILE, BRAND } from './brand.js';
import { supabase, configured } from './supabase.js';
import { mountChat, openChat } from './chat.js';
import { marquee as marqueeFx, scrollFx, pointerFx } from './fx.js';
import { createBackdrop } from './photos.js';
import { floorSection, mountFloor } from './floorplan.js';
import { flashlight, reveal, revealSync } from './effects.js';
import { careersSection, mountCareers, loadJobs, jobsSummary } from './careers.js';
import { spotsSection, busySection, mountExtras, barbellButton } from './extras.js';
import { photoBand, faqSection, mountMotion } from './motion.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plates = '<span class="plates" aria-hidden="true"><i></i><i></i><i></i></span>';

/* ---------------- icons (24×24 line) ---------------- */
const I = {
  // Duotone line icons: a rounded 1.7px outline, with one part filled in soft copper (class "d").
  strength: '<path d="M8.5 12h7"/><rect class="d" x="4.5" y="5.5" width="4" height="13" rx="1.6"/><rect class="d" x="15.5" y="5.5" width="4" height="13" rx="1.6"/><path d="M2.5 9.5v5M21.5 9.5v5"/>',
  cardio: '<path class="d" d="M12 20s-7.5-4.6-9.2-9.2A5 5 0 0 1 12 6.6a5 5 0 0 1 9.2 4.2C19.5 15.4 12 20 12 20z"/><path d="M6.5 12.5h2.6l1.5-2.5 2.4 5 1.5-2.5h3"/>',
  hiit: '<circle class="d" cx="12" cy="13.5" r="7.5"/><path d="M10 2.5h4M12 2.5V6M18.4 6.6l1.6-1.6"/><path d="M13 9.5l-2.5 4h3L11 17.5"/>',
  pt: '<circle class="d" cx="10" cy="7" r="3.5"/><path d="M3.5 20.5v-1A5.5 5.5 0 0 1 9 14h2.5"/><path d="M14.5 17.5l2.2 2.2 4.3-4.4"/>',
  nutrition: '<path class="d" d="M12 7.5c-1.2-1.8-4.3-2.6-6.2-.8-3.1 3-1 10.3 2.2 12.4 1.5 1 2.6.6 4 0 1.4.6 2.5 1 4 0 3.2-2.1 5.3-9.4 2.2-12.4-1.9-1.8-5-1-6.2.8z"/><path d="M12 7.5c0-2.2 1.2-4.2 3.5-5"/>',
  diet: '<circle class="d" cx="14" cy="12" r="7"/><circle cx="14" cy="12" r="3.2"/><path d="M3.5 3.5v5a2 2 0 0 0 4 0v-5M5.5 3.5v17"/>',
  physio: '<rect class="d" x="9" y="2.5" width="6" height="4" rx="1.6"/><rect x="8.5" y="8.5" width="7" height="4" rx="1.6"/><rect class="d" x="9" y="14.5" width="6" height="4" rx="1.6"/><path d="M12 6.5v2M12 12.5v2M12 18.5v3M4.5 10.5h2.5M17 10.5h2.5"/>',
  bmi: '<path class="d" d="M3 17a9 9 0 0 1 18 0z"/><path d="M3 17h18M12 17l3.8-5.2"/><path d="M6.2 11.2l1.1 1M12 8v1.5M17.8 11.2l-1.1 1"/>',
  functional: '<path d="M8.5 10V8.5a3.5 3.5 0 0 1 7 0V10"/><path class="d" d="M6 15a6 6 0 0 1 12 0c0 2.4-1.1 4-1.1 4H7.1S6 17.4 6 15z"/>',
  transformation: '<path class="d" d="M3.5 20.5h17v-3l-5-5-4 4-5-5-3 3z" stroke="none"/><path d="M3.5 14.5l5-5 4 4 7.5-7.5"/><path d="M15 6h5v5"/>',
  ladies: '<circle class="d" cx="12" cy="8.5" r="5"/><path d="M12 13.5V21M9 18h6"/>',
  yoga: '<circle class="d" cx="12" cy="4.5" r="2"/><path d="M12 8v5M4.5 10.5l7.5 2.5 7.5-2.5M7.5 21l4.5-8 4.5 8"/>',
  boxing: '<path class="d" d="M7 9a5 5 0 0 1 10 0v4.5a5 5 0 0 1-5 5H9a2 2 0 0 1-2-2z"/><path d="M7 13H6a2 2 0 0 1 0-4h1M9 18.5V21h7v-2.5"/>',
  app: '<rect class="d" x="6.5" y="2.5" width="11" height="19" rx="3"/><path d="M10.5 18.5h3"/>',
  qr: '<rect class="d" x="3.5" y="3.5" width="6.5" height="6.5" rx="1.6"/><rect x="14" y="3.5" width="6.5" height="6.5" rx="1.6"/><rect x="3.5" y="14" width="6.5" height="6.5" rx="1.6"/><path d="M14 14h3v3M20.5 14v.5M14 20.5h6.5v-3"/>',
  chart: '<path class="d" d="M4 20l4-6 3.5 3 4.5-7 4 4v6z" stroke="none"/><path d="M4 20h16M4 4v16"/><path d="M4 20l4-6 3.5 3 4.5-7 4 4"/>',
  bell: '<path class="d" d="M6 16v-5a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  gift: '<rect class="d" x="3.5" y="9" width="17" height="11.5" rx="2"/><path d="M3.5 13h17M12 9v11.5M12 9c-1.5-3.5-6-4-6-1.5S10 9 12 9zm0 0c1.5-3.5 6-4 6-1.5S14 9 12 9z"/>',
  calendar: '<rect class="d" x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8.5 14.5l2.3 2.3 4.7-4.6"/>',
  clock: '<circle class="d" cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  snow: '<path d="M12 2.5v19M4 7l16 10M20 7L4 17"/><circle class="d" cx="12" cy="12" r="2.5"/>',
  locker: '<rect class="d" x="4.5" y="2.5" width="15" height="19" rx="2"/><path d="M12 2.5v19M8.5 8v2M15.5 8v2"/>',
  water: '<path class="d" d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  music: '<path d="M9 18V5.5l11-2V16"/><circle class="d" cx="6.5" cy="18" r="2.5"/><circle class="d" cx="17.5" cy="16" r="2.5"/>',
  shield: '<path class="d" d="M12 2.5l7.5 3v6c0 5-3.3 8.5-7.5 10-4.2-1.5-7.5-5-7.5-10v-6z"/><path d="M8.5 12l2.5 2.5 4.5-5"/>',
  coach: '<circle class="d" cx="12" cy="6.5" r="3.5"/><path d="M5 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2"/><path d="M12 13l1.2 2.5L12 18l-1.2-2.5z"/>',
  car: '<path class="d" d="M5 16v-5l2-5h10l2 5v5z"/><path d="M3 16h18v3H3zM7 19v2M17 19v2M5 11h14"/>',
  phone: '<path class="d" d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  chat: '<path class="d" d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M8.5 11.5h.01M12 11.5h.01M15.5 11.5h.01"/>',
  mail: '<rect class="d" x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  insta: '<rect class="d" x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
  pin: '<path class="d" d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  member: '<rect class="d" x="2.5" y="5" width="19" height="14" rx="3"/><circle cx="8.5" cy="11" r="2.2"/><path d="M5.5 16a3.2 3.2 0 0 1 6 0M14 10h4.5M14 13.5h3"/>',
  staff: '<rect class="d" x="3" y="7" width="18" height="13" rx="2.5"/><path d="M8.5 7V5a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M3 12.5h18M12 11.5v2"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  home: '<path class="d" d="M4 11 12 4.5 20 11v8.5a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19.5z"/>',
  moon: '<path class="d" d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  trophy: '<path class="d" d="M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M7 6H4v1.5A3.5 3.5 0 0 0 7.5 11M17 6h3v1.5a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8.5 20.5h7"/>',
  sq: '<rect class="d" x="3.5" y="3.5" width="17" height="17" rx="2.5"/><path d="M3.5 9.5h17M9.5 3.5v17"/>',
};
const icon = k => `<svg viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k] || I.strength}</svg>`;



/* ---------------- content (live from the dashboard, defaults until it loads) ---------------- */
let C = contentFromRows([]);
let OFFERS = [];
applyToSite(SITE, C);
const perkPlans = () => livePlans(C).filter(p => p.freePlan).map(p => p.name);

/* ---------------- sections ----------------
   The public site is about the studio: Home (the feel, key facts, health check), Studio (training, amenities,
   the floor), App (the JARIN Fitness app) and Visit (join, offers, trial booking, location, questions, careers).
   Only the starting membership price is public; exact prices live in the member app and on the team's call back. */
const dashUrl = SITE.dashboardUrl || '#';
const header = () => `<header class="top" id="top"><div class="wrap top-in">
  <a class="logo glass" href="#home" aria-label="${esc(BRAND)} home">${TILE}<span class="wm"><b>JARIN</b><small>FITNESS STUDIO</small></span></a>
  <div class="logins glass" role="group" aria-label="Sign in">
    <a href="${esc(dashUrl)}" aria-label="Employee login">${icon('staff')}<span>Employee</span></a>
    <a class="member" href="/member" aria-label="Member login">${icon('member')}<span>Member</span></a>
  </div>
</div></header>`;

/* ---------------- four pages, one glass dock ---------------- */
// [page, label, icon, its own studio photo]
const PAGES = [['home', 'Home', 'home'], ['studio', 'Studio', 'strength'], ['app', 'App', 'app'], ['visit', 'Visit', 'pin']];
// Older links (#membership, #train, #plans …) still land on the page that now holds that content.
const SECTION_PAGE = { careers: 'visit', health: 'home', start: 'home', facts: 'home', membership: 'visit', plans: 'visit', join: 'visit', offers: 'visit', terms: 'visit', faq: 'visit', trial: 'visit', busy: 'visit', train: 'studio', training: 'studio', amenities: 'studio', benefits: 'studio', extras: 'studio', equipment: 'studio', spots: 'studio', digital: 'app', features: 'app' };
const dock = () => `<nav class="dock glass" id="dock" aria-label="Pages"><span class="dock-lens" aria-hidden="true"></span>${PAGES.map(([id, label, ic]) => `<a href="#${id}" data-page="${id}" aria-label="${label}" title="${label}">${icon(ic)}<span>${label}</span></a>`).join('')}</nav>`;
const pg = (id, html) => `<div class="pg" data-page="${id}">${html}</div>`;

const FACT_ICONS = ['sq', 'calendar', 'strength', 'coach'];
const facts = () => `<div class="facts" id="facts">${C.facts.slice(0, 4).map((f, i) => `<div class="fact glass">${icon(FACT_ICONS[i] || 'check')}<div><b>${esc(f.value)}</b><span>${esc(f.label)}</span></div></div>`).join('')}</div>`;

// "Today at JARIN": the few things a visitor needs first, kept beside the headline.
function today() {
  const st = openStatus(); const low = fromPrice(C); const f = C.fees;
  return `<aside class="today glass" id="today" aria-label="Today at JARIN">
    <p class="open ${st.open ? 'on' : ''}" id="openNow"><i></i><span>${esc(st.label)}</span></p>
    <dl>${low ? `<dt>Membership</dt><dd>from ${esc(rupees(low))} a month</dd>` : ''}<dt>One-day trial pass</dt><dd>${f.trialPass ? esc(rupees(f.trialPass)) : 'Free'}</dd><dt>JARIN Fitness app</dt><dd>Free for members</dd></dl>
    <div class="today-links"><a href="#join">Join &amp; offers<small>Visit page</small></a><a href="#visit">Find us<small>${esc(SITE.landmark || 'Main Road, Thuckalay')}</small></a></div>
  </aside>`;
}
const embers = () => `<div class="embers" aria-hidden="true">${Array.from({ length: 22 }, (_, i) => `<i style="left:${(i * 37) % 100}%;--x:${((i * 53) % 60) - 30}px;--d:${5 + (i % 5) * .9}s;--w:${(i % 9) * .5}s"></i>`).join('')}</div>`;
const hireChip = () => { const j = jobsSummary(); return `<a class="hire-chip" id="hireChip" href="#careers" ${j.roles ? '' : 'hidden'}>${icon('staff')}We’re hiring · ${j.openings} ${j.openings === 1 ? 'opening' : 'openings'}</a>`; };
function hero() {
  return `<section class="hero">${embers()}<div class="wrap">
    <div class="hero-grid">
      <div class="hero-copy">
        <div class="hero-top">${C.fees.banner ? `<span class="banner" id="banner">${esc(C.fees.banner)}</span>` : '<span id="banner" hidden></span>'}${hireChip()}</div>
        <h1><span>Glow up.</span><span>Lift up.</span><span>Level up.</span></h1>
        <p class="lede">${esc(SITE.intro)}</p>
        <div class="cta"><a class="btn btn-cu" href="#trial">Book a trial day</a><a class="btn btn-line" href="#studio">See the studio</a></div>
      </div>
      ${today()}
    </div>
    ${facts()}
  </div></section>`;
}


/* ---------------- health check: BMI, diet and physio consultations, on Home ---------------- */
// Suggestions are general guidance only; a coach plans the real programme on the trial day.
// [upper BMI, label, advice, programmes to try, consultations to suggest]
const BMI_BANDS = [
  [18.5, 'Under the healthy range', 'Strength training with a diet plan that adds healthy weight.', ['Strength Training', 'Body Transformation'], ['diet']],
  [25, 'In the healthy range', 'Keep it there and get stronger: mix strength days with cardio.', ['Strength Training', 'Cardio Zone'], []],
  [30, 'Above the healthy range', 'Circuits and cardio burn the most, with strength work to protect your muscle.', ['HIIT & Group Circuits', 'Cardio Zone'], ['diet']],
  [Infinity, 'Well above the healthy range', 'Start steady with guided cardio, a diet plan and joint-friendly training.', ['Body Transformation', 'Cardio Zone'], ['diet', 'physio']],
];
// The two consultations. Prices and notes come from Website content (Diet / Physio services).
const CONSULTS = {
  diet: { match: /diet|nutrition/i, title: 'Diet consultation', icon: 'diet', photo: 'recovery', alt: 'Refuel bar with shakes and fruit',
    text: 'A plan built around your goal and the food you already eat, with follow-ups to keep it working.',
    points: ['Body composition reading', 'Meal plan for your goal', 'Supplement advice, only if you need it'] },
  physio: { match: /physio/i, title: 'Physiotherapy consultation', icon: 'physio', photo: 'physio', alt: 'Physiotherapy room with a treatment table',
    text: 'Assessment and treatment for back, knee and shoulder pain, sports injuries and stiffness.',
    points: ['Posture and movement check', 'Hands-on treatment', 'Mobility work you can do on the floor'] },
};
const serviceFor = k => C.services.find(s => CONSULTS[k].match.test(s.title));
function consult(k) {
  const c = CONSULTS[k]; const sv = serviceFor(k); const items = (sv && sv.items) || [];
  const wa = `https://wa.me/${waNumber()}?text=${encodeURIComponent(`Hi JARIN, I'd like to book a ${c.title.toLowerCase()}.`)}`;
  return `<article class="hc glass" id="hc-${k}">
    <figure class="hc-ph"><img src="/photos/${c.photo}-sm.webp" srcset="/photos/${c.photo}-sm.webp 800w, /photos/${c.photo}.webp 1600w" sizes="(max-width:880px) 100vw, 33vw" alt="${esc(c.alt)}" loading="lazy" decoding="async"><span class="hc-ic">${icon(c.icon)}</span></figure>
    <div class="hc-body"><h3>${esc(c.title)}</h3><p>${esc(c.text)}</p>
      <ul class="hc-pts">${c.points.map(x => `<li>${icon('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
      ${items.length ? `<ul class="hc-price">${items.map(([n, p]) => `<li><span>${esc(n)}</span><b>${esc(rupees(p))}</b></li>`).join('')}</ul>` : ''}
      <div class="cta"><a class="btn btn-cu btn-sm" href="#trial" data-consult="${esc(sv ? sv.title : c.title)}">Book a consultation</a><a class="btn btn-line btn-sm" href="${wa}" target="_blank" rel="noopener">${icon('chat')}WhatsApp</a></div>
    </div></article>`;
}
const health = () => `<section class="health" id="health"><div class="wrap">
  <div class="sec-top"><div>${plates}<h2>Health check</h2></div><p class="lede">Know your numbers, eat for your goal and train without pain. Check your BMI here, then book time with our diet and physio experts.</p></div>
  <div class="hc-grid">
    <form class="bmi glass" id="bmiForm" novalidate aria-labelledby="bmiTitle">
      <div class="bmi-head"><span class="hc-ic">${icon('bmi')}</span><h3 id="bmiTitle">BMI calculator</h3></div>
      <div class="bmi-in"><label>Height<span class="unit"><input id="bmi_h" type="number" inputmode="decimal" min="100" max="230" step="any" placeholder="170"><i>cm</i></span></label>
        <label>Weight<span class="unit"><input id="bmi_w" type="number" inputmode="decimal" min="25" max="250" step="any" placeholder="72"><i>kg</i></span></label></div>
      <div class="bmi-out" id="bmiOut" role="status" aria-live="polite"><div class="bmi-scale" aria-hidden="true"><i style="--l:0"></i><span id="bmiPin"></span></div>
        <div class="bmi-legend" aria-hidden="true"><span>Under 18.5</span><span>18.5–25</span><span>25–30</span><span>30+</span></div>
        <p class="meta">Enter your height and weight to see where you start.</p><div class="bmi-next" id="bmiNext"></div></div>
      <p class="fine">BMI is a rough guide. On your trial day a coach takes a full body composition reading.</p>
    </form>
    ${consult('diet')}
    ${consult('physio')}
  </div>
</div></section>`;

function marquee() {
  const set = ['Strength', 'HIIT', 'Cardio', 'Functional', 'Bodybuilding', 'Personal training'].map(w => `<span>${esc(w)}</span><i></i>`).join('');
  const alt = ['Push day', 'Pull day', 'Leg day', 'Core', 'Mobility', 'Morning grind', 'Evening pump'].map(w => `<span>${esc(w)}</span><i></i>`).join('');
  return `<div class="mq" aria-hidden="true"><div class="mq-row"><div>${set}</div><div>${set}</div></div><div class="mq-row out"><div>${alt}</div><div>${alt}</div></div></div>`;
}

// Visit page, first: how joining works, with only the starting price. Exact prices come on the call back.
function join() {
  const low = fromPrice(C); const perk = perkPlans();
  return `<section id="join"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>Join JARIN</h2></div><p class="lede">${low ? `Membership from ${esc(rupees(low))} a month, ` : ''}with monthly to annual plans and a one-time registration. Book a trial day or ask for a call, and a coach shares the exact price and this month's offer.</p></div>
    <ol class="jsteps">
      <li class="pstep"><span class="pnum">Step 1</span><div><h3>Try a day</h3><p>Tour the floor, get a body composition reading and train with a coach.</p></div></li>
      <li class="pstep"><span class="pnum">Step 2</span><div><h3>Pick your plan</h3><p>${esc(livePlans(C).map(p => p.name).join(', '))}. Longer plans cost less per month${perk.length ? `, and ${esc(perk.join(' or ').toLowerCase())} includes one workout plan of your choice free` : ''}.</p></div></li>
      <li class="pstep"><span class="pnum">Step 3</span><div><h3>Train with the app</h3><p>Your membership card, workouts, food and progress go live in the JARIN Fitness app the day you join.</p></div></li>
    </ol>
    <div class="cta"><a class="btn btn-cu" href="#trial">Book a trial day</a><a class="btn btn-line" href="https://wa.me/${waNumber()}?text=${encodeURIComponent('Hi JARIN, please share your membership prices and this month\'s offer.')}" target="_blank" rel="noopener">${icon('chat')}Ask for prices</a></div>
  </div></section>`;
}

// Studio page: what every member gets on the floor.
function amenities() {
  const all = C.benefits.filter(b => b.who === 'all'); const extra = C.benefits.filter(b => b.who !== 'all'); const perk = perkPlans();
  return `<section id="amenities"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>What every member gets</h2></div><p class="lede">Every plan opens the full floor at all opening hours, with the JARIN Fitness app from day one.</p></div>
    <ul class="amen">${all.map(b => `<li class="glass">${icon('check')}<span>${esc(b.text)}</span></li>`).join('')}<li class="glass">${icon('app')}<span>The JARIN Fitness app</span></li></ul>
    ${extra.length && perk.length ? `<p class="note">On the ${esc(perk.join(' or ').toLowerCase())} plan: ${esc(extra.map(b => b.text.charAt(0).toLowerCase() + b.text.slice(1)).join('; '))}.</p>` : ''}
  </div></section>`;
}

const offers = () => `<section id="offers" hidden><div class="wrap">
  <div class="sec-top"><div>${plates}<h2>Offers</h2></div><p class="lede">Seasonal deals, student rates and rewards for bringing friends. Ask about one and a coach calls you with the price.</p></div>
  <div class="tabs" role="tablist" aria-label="Offer types" id="offerTabs"></div>
  <div class="offer-grid" id="offerList" role="tabpanel"></div>
</div></section>`;

function trial() {
  const interests = ['Membership enquiry', ...livePlans(C).map(p => `${p.name} plan`), 'Personal trainer', ...SITE.services.map(s => s.title), ...C.services.map(s => s.title)];
  const pass = C.fees.trialPass ? `The one-day pass is ${rupees(C.fees.trialPass)}.` : 'Your trial day is free.';
  return `<section class="trial" id="trial"><div class="wrap tg">
    <div>
      ${plates}
      <h2>Try a day at JARIN</h2>
      <p class="lede" id="trialLede">Send your details and a coach calls to fix your trial day. ${esc(pass)}</p>
      <ol class="steps">
        <li><b>1</b><div><h3>Book a slot</h3><p>Send the form, or ask the assistant in the corner of the page.</p></div></li>
        <li><b>2</b><div><h3>Tour and body check</h3><p>See the floor, meet a coach and get a body composition reading.</p></div></li>
        <li><b>3</b><div><h3>Train with a coach</h3><p>A guided workout planned around your goal. No obligation to join.</p></div></li>
      </ol>
    </div>
    <form class="form" id="trialForm" novalidate>
      <h3>Book a trial day</h3>
      <label>Full name<input id="t_name" name="name" required maxlength="100" autocomplete="name"></label>
      <label>Phone<input id="t_phone" name="phone" type="tel" required maxlength="30" autocomplete="tel" placeholder="+91"></label>
      <label class="full">Email (optional)<input id="t_email" name="email" type="email" maxlength="200" autocomplete="email"></label>
      <label>Interested in<select id="t_interest" name="interest">${[...new Set(interests)].map(x => `<option>${esc(x)}</option>`).join('')}</select></label>
      <label>Best time<select id="t_time" name="preferred_time"><option>Morning (6 – 10 AM)</option><option>Midday (10 AM – 4 PM)</option><option>Evening (4 – 10:30 PM)</option><option>Weekend</option></select></label>
      <label class="full">Your goal (optional)<textarea id="t_msg" name="message" maxlength="1000" placeholder="For example: lose 8 kg before March"></textarea></label>
      <label class="hp" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <button class="btn btn-cu full" type="submit">Book my trial day</button>
      <div class="msg" id="trialMsg" role="status"></div>
      <p class="alt">Rather chat? <button type="button" data-open-chat>Ask the JARIN assistant</button></p>
    </form>
  </div></section>`;
}

const training = () => `<section id="training"><div class="wrap">
  <div class="sec-top"><div>${plates}<h2>Train your way</h2></div><p class="lede">From your first squat to your next personal best, our trainers plan the work and keep you accountable.</p></div>
  <div class="train-list tcards">${SITE.services.map(s => `<article class="hc glass tcard">
    ${s.photo ? `<figure class="hc-ph"><img src="/photos/${s.photo}-sm.webp" srcset="/photos/${s.photo}-sm.webp 800w, /photos/${s.photo}.webp 1600w" sizes="(max-width:680px) 100vw, (max-width:1080px) 50vw, 33vw" alt="${esc(GYM_PHOTOS[s.photo] || s.title)}" loading="lazy" decoding="async"><span class="hc-ic">${icon(s.icon)}</span></figure>` : ''}
    <div class="hc-body">${s.photo ? '' : `<span class="hc-ic">${icon(s.icon)}</span>`}<h3>${esc(s.title)}</h3><p>${esc(s.text)}</p></div></article>`).join('')}</div>
</div></section>`;

// App page: the JARIN Fitness app, our own member app. The phone holds in place while the visitor
// scrolls past each feature, and its screen scrolls to that part of the app. Sample member, not real data.
const SCREENS = [
  // 0 Fitness ID card
  () => `<div class="ph-hi">${MARK}Hi, Anjali</div>
    <div class="card"><div class="card-top">${MARK}<i>Active</i></div><b>JFS-0042</b><span>Anjali Menon</span><div class="row"><div><small>PLAN</small>Annual</div><div><small>VALID TILL</small>28 Feb</div></div></div>
    <div class="sc-row"><span>Renews in</span><b>74 days</b></div><div class="sc-bar"><i style="--v:.8"></i></div>
    <div class="ph-cal">${Array.from({ length: 28 }, (_, i) => `<span class="${[1, 2, 4, 5, 7, 8, 9, 11, 12, 14, 15, 16, 18, 19, 21, 22, 23, 25, 26].includes(i + 1) ? 'on' : ''}">${i + 1}</span>`).join('')}</div>`,
  // 1 today's workout
  () => `<p class="sc-h">Today<small>Push day · week 2</small></p>
    <div class="sc-ring"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><circle class="v" cx="40" cy="40" r="34" pathLength="100" style="--v:67"/></svg><b>4<small>/6</small></b><span>exercises done</span></div>
    <ul class="sc-ex">${[['Bench press', '4 × 8'], ['Incline dumbbell press', '3 × 10'], ['Shoulder press', '3 × 10'], ['Lateral raise', '3 × 15'], ['Triceps pushdown', '3 × 12'], ['Dips', '3 × max']].map(([n, r], i) => `<li class="${i < 4 ? 'done' : ''}" style="--i:${i}"><i></i><span>${n}</span><small>${r}</small></li>`).join('')}</ul>`,
  // 2 food and calories
  () => `<p class="sc-h">Food<small>Today</small></p>
    <div class="sc-ring kcal"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><circle class="v" cx="40" cy="40" r="34" pathLength="100" style="--v:65"/></svg><b>660</b><span>kcal left of 1,900</span></div>
    <div class="sc-mac">${[['Protein', '82 of 110 g', .75, 'var(--n-teal,#3FC1B4)'], ['Carbs', '160 of 230 g', .7, 'var(--n-amber,#F2B544)'], ['Fat', '38 of 60 g', .63, 'var(--n-sky,#3A8FD9)']].map(([n, v, f, c]) => `<div><span>${n}<small>${v}</small></span><div class="sc-bar"><i style="--v:${f};background:${c}"></i></div></div>`).join('')}</div>
    <ul class="sc-meals"><li><span>Idli and sambar</span><b>320</b></li><li><span>Chicken curry and rice</span><b>610</b></li><li><span>Banana and peanuts</span><b>310</b></li></ul>`,
  // 3 sleep and recovery
  () => `<p class="sc-h">Recovery<small>Ready to train</small></p>
    <div class="sc-tile"><span>Sleep last night</span><b>7 h 20 m</b><div class="sc-bar"><i style="--v:.92;background:var(--n-violet,#7A5CF0)"></i></div></div>
    <div class="sc-tile"><span>Water</span><b>6 of 8 glasses</b><div class="sc-glass">${Array.from({ length: 8 }, (_, i) => `<i class="${i < 6 ? 'on' : ''}" style="--i:${i}"></i>`).join('')}</div></div>
    <div class="sc-tile"><span>Muscles</span><div class="sc-chips"><em class="ok">Legs ready</em><em class="ok">Back ready</em><em>Chest 30 h</em><em>Shoulders 30 h</em></div></div>`,
  // 4 progress
  () => `<p class="sc-h">Progress<small>Last 90 days</small></p>
    <div class="sc-tile"><span>Weight</span><b style="color:var(--n-teal,#3FC1B4)">−4.2 kg</b><svg class="sc-line" viewBox="0 0 200 70" preserveAspectRatio="none"><path pathLength="100" d="M0 12 L22 15 L44 14 L66 24 L88 27 L110 33 L132 38 L154 44 L176 52 L200 56"/></svg></div>
    <div class="sc-tile"><span>Workouts</span><div class="sc-wk"><div><i style="--v:.75"></i><small>This week · 3</small></div><div><i style="--v:.5" class="last"></i><small>By this day last week · 2</small></div></div></div>`,
  // 5 levels and the board
  () => `<p class="sc-h">Community<small>Last 30 days</small></p>
    <div class="sc-lvl"><b>Level 4</b><span>Grinder · 1,240 XP</span><div class="sc-bar"><i style="--v:.62"></i></div><small>360 XP to Level 5</small></div>
    <ol class="sc-board"><li><span>1</span>JARIN member<b>2,980</b></li><li><span>2</span>JARIN member<b>2,410</b></li><li><span>3</span>JARIN member<b>2,050</b></li><li class="me"><span>6</span>You<b>1,240</b></li></ol>`,
];
const phone = () => `<div class="tour-phone" aria-hidden="true"><div class="phone"><div class="notch"></div><div class="screen"><div class="scr-track">${SCREENS.map((f, i) => `<div class="scr${i === 0 ? ' on' : ''}" data-s="${i}">${f()}</div>`).join('')}</div>
  <div class="sc-nav">${['Card', 'Train', 'Food', 'Rest', 'Stats', 'Levels'].map((t, i) => `<span${i === 0 ? ' class="on"' : ''}>${t}</span>`).join('')}</div></div></div></div>`;
// [icon, title, text, phone screen]
const APP_FEATURES = [
  ['member', 'Fitness ID card', 'Your digital membership card, with your renewal date, visit calendar, invoices and offers made just for you.', 0],
  ['strength', 'Workout plans', 'Plans written by our trainers. Tick each exercise on the floor and watch your day fill up.', 1],
  ['nutrition', 'Food and calories', 'Log meals from a South Indian food list and see calories and protein against your own targets.', 2],
  ['moon', 'Sleep and recovery', 'Sleep, water and steps, plus which muscles are rested and ready to train today.', 3],
  ['chart', 'Progress', 'Your weight trend, and this week’s training against the same point last week.', 4],
  ['trophy', 'Levels and the board', 'Earn XP for showing up and training. Eight levels, each unlocking a new wallpaper.', 5],
];
const appPage = () => `<section class="digital app-tour" id="digital"><div class="wrap"><div class="tour">
    <div class="tour-intro">
      ${plates}
      <h2>The JARIN Fitness app</h2>
      <p class="lede">Free for every JARIN member. Your training, food and progress in one place, built around our floor and our trainers.</p>
      <ul class="app-avail"><li>${icon('check')}Works on any phone or computer today</li><li>${icon('app')}Android and iPhone apps coming soon</li></ul>
      <div class="cta"><a class="btn btn-cu btn-sm" href="/member">${icon('member')}Open the JARIN app</a><a class="btn btn-line btn-sm" href="#trial">Book a trial day</a></div>
    </div>
  ${phone()}
  <div class="tour-steps">
    <div id="features" class="tour-feats">${APP_FEATURES.map(([ic, t, d, sc]) => `<article class="tour-step" data-s="${sc}"><span class="hc-ic">${icon(ic)}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
    ${perkPlans().length ? `<p class="note">On the ${esc(perkPlans().join(' or ').toLowerCase())} plan, pick one workout plan from our trainers and unlock it free, every year.</p>` : ''}
  </div>
</div></div></section>`;
// The phone shows the screen of the step nearest the middle of the window.
function mountAppTour() {
  const tour = document.querySelector('.tour'); if (!tour) return;
  const steps = [...tour.querySelectorAll('.tour-step')], track = tour.querySelector('.scr-track'), scr = [...tour.querySelectorAll('.scr')];
  let cur = 0, raf = 0;
  const update = () => {
    raf = 0; if (!tour.offsetParent) return;
    const mid = innerHeight * 0.55; let best = steps[0], bd = Infinity;
    steps.forEach(s => { const r = s.getBoundingClientRect(); const d = Math.abs(r.top + Math.min(r.height, 160) / 2 - mid); if (d < bd) { bd = d; best = s; } });
    steps.forEach(s => s.classList.toggle('on', s === best));
    const i = +best.dataset.s; if (i === cur) return; cur = i;
    track.style.transform = `translateY(${-i * 100 / SCREENS.length}%)`;
    scr.forEach((el, k) => el.classList.toggle('on', k === i));
    tour.querySelectorAll('.sc-nav span').forEach((el, k) => el.classList.toggle('on', k === i));
  };
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };
  addEventListener('scroll', queue, { passive: true }); addEventListener('resize', queue); addEventListener('hashchange', () => setTimeout(queue, 400));
  update();
}

const extras = () => `<section id="extras"><div class="wrap">
  <div class="sec-top"><div>${plates}<h2>Go further</h2></div><p class="lede">Shakes, gear and everything you need on the floor. Ask at the front desk.</p></div>
  <div class="ex-grid">${C.services.filter(s => !Object.values(CONSULTS).some(c => c.match.test(s.title))).map(s => `<article class="ex"><h3>${esc(s.title)}</h3><ul>${(s.items || []).map(([n, p]) => `<li><span>${esc(n)}</span><b>${esc(rupees(p))}</b></li>`).join('')}</ul>${s.note ? `<p>${esc(s.note)}</p>` : ''}</article>`).join('')}</div>
</div></section>`;

const equipment = () => floorSection(plates);

function visit() {
  const dir = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(SITE.mapQuery)}`;
  const closed = C.hours.closed || [];
  return `<section id="visit"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>Visit the studio</h2></div><p class="lede">${esc(SITE.landmark ? `Find us ${SITE.landmark.charAt(0).toLowerCase() + SITE.landmark.slice(1)}, on Main Road, Thuckalay.` : SITE.addressLines.join(', '))}</p></div>
    <div class="vg">
      <div class="box">
        <ul class="contact">
          <li>${icon('pin')}<div>${SITE.addressLines.map(esc).join('<br>')}</div></li>
          ${closed.length ? `<li>${icon('calendar')}<span>Closed on ${esc(closed.join(', '))}</span></li>` : ''}
          ${C.hours.note ? `<li>${icon('calendar')}<span>${esc(C.hours.note)}</span></li>` : ''}
          ${SITE.parking ? `<li>${icon('car')}<span>${esc(SITE.parking)}</span></li>` : ''}
          <li>${icon('phone')}<a href="tel:${esc(telNumber())}">${esc(SITE.phone)}</a></li>
          <li>${icon('chat')}<a href="https://wa.me/${waNumber()}" target="_blank" rel="noopener">WhatsApp +${esc(waNumber())}</a></li>
          <li>${icon('mail')}<a href="mailto:${esc(SITE.email)}">${esc(SITE.email)}</a></li>
          ${SITE.instagram ? `<li>${icon('insta')}<a href="https://instagram.com/${esc(SITE.instagram)}" target="_blank" rel="noopener">@${esc(SITE.instagram)}</a></li>` : ''}
        </ul>
        <div class="cta"><a class="btn btn-cu btn-sm" href="${dir}" target="_blank" rel="noopener">Get directions</a><a class="btn btn-line btn-sm" href="https://wa.me/${waNumber()}?text=${encodeURIComponent('Hi JARIN, I would like to know about your latest offers.')}" target="_blank" rel="noopener">Ask about offers</a></div>
      </div>
      <div class="map"><a class="map-fb" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(SITE.mapQuery)}" target="_blank" rel="noopener">${icon('pin')}<b>${esc(SITE.name)}</b><span>Open in Google Maps</span></a>
        <iframe title="Map of ${esc(SITE.name)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed"></iframe></div>
    </div>
  </div></section>`;
}

const terms = () => `<section id="terms" class="terms"><div class="wrap"><h2>Good to know</h2><ul>${C.terms.map(t => `<li>${esc(t)}</li>`).join('')}<li>${esc(C.fees.gstNote)}</li></ul></div></section>`;

const footer = () => `<footer><div class="wrap">
  <div class="fg">
    <div><a class="logo" href="#home" aria-label="${esc(BRAND)} home">${TILE}<span class="wm"><b>JARIN</b><small>FITNESS STUDIO</small></span></a></div>
    <div><h4>Explore</h4><ul><li><a href="#studio">The studio</a></li><li><a href="#app">JARIN Fitness app</a></li><li><a href="#join">Join &amp; offers</a></li><li><a href="#trial">Trial day</a></li><li><a href="#health">BMI, diet &amp; physio</a></li><li><a href="#careers">Careers</a></li></ul></div>
    <div><h4>Sign in</h4><ul><li><a href="/member">JARIN Fitness app</a></li><li><a href="${esc(dashUrl)}">Employee dashboard</a></li></ul></div>
  </div>
  <div class="legal"><span>© ${new Date().getFullYear()} ${esc(BRAND)}</span><span>Thuckalay, Tamil Nadu</span></div>
</div></footer>`;

/* ---------------- render ---------------- */
showLoader();
document.getElementById('app').innerHTML = header() + '<main>'
  + pg('home', hero() + health() + marquee())
  + pg('studio', equipment() + training() + amenities() + spotsSection(plates) + extras())
  + pg('app', appPage())
  + pg('visit', join() + offers() + trial() + photoBand('tour-entrance-elevated', 'Find the lit steps on Main Road') + visit() + faqSection(C, SITE, rupees, plates) + busySection(plates) + careersSection(plates) + terms())
  + '</main>' + footer() + dock();
const backdrop = createBackdrop('website');
backdrop.setConfig(C);
mountChat();
marqueeFx(); scrollFx(); pointerFx(); mountFloor(); mountAppTour(); flashlight(); mountCareers({ phone: SITE.phone }); mountMotion(); mountExtras({ supabase, configured }); reveal();
document.addEventListener('jfs:jobs', () => { const el = document.getElementById('hireChip'); if (el) el.outerHTML = hireChip(); SITE.jobs = jobsSummary(); });
SITE.jobs = jobsSummary();
loadJobs().catch(() => {});

const top = document.getElementById('top');
let lastY = scrollY;
const onScroll = () => {
  const y = scrollY; top.classList.toggle('solid', y > 10);
  if (Math.abs(y - lastY) > 6) { top.classList.toggle('compact', y > lastY && y > 240 && !top.classList.contains('open')); lastY = y; }
};
addEventListener('scroll', onScroll, { passive: true }); onScroll();

/* router: #home, #studio, #app, #visit, and older links such as #membership, #plans or #trial */
let page = null, turn = 0;
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
function placeLens(animate = true) {
  const a = document.querySelector(`#dock a[data-page="${page}"]`); const lens = document.querySelector('.dock-lens'); if (!a || !lens) return;
  if (!animate) lens.style.transition = 'none';
  const moved = animate && lens.style.width && lens.style.transform !== `translateX(${a.offsetLeft}px)`;
  lens.style.transform = `translateX(${a.offsetLeft}px)`; lens.style.width = a.offsetWidth + 'px';
  // menu to menu: the lens flows across like a drop of liquid (stretches, then settles with a wobble)
  if (moved && !reduceMotion) lens.animate([{ scale: '1 1' }, { scale: '1.18 .78', offset: .35 }, { scale: '.94 1.08', offset: .7 }, { scale: '1 1' }], { duration: 750, easing: 'ease-out' });
  if (!animate) requestAnimationFrame(() => { lens.style.transition = ''; });
}
// Two separate effects, one per action:
// - menu to menu: tapping a menu button sends a small ripple through that button, like a drop in water,
//   and the highlight flows across to it (placeLens);
// - page to page: a sheet of frosted glass pours down the screen with a liquid edge, the page swaps
//   behind the glass, then the sheet drains away below.
// Only transform and opacity move, so it stays smooth on phones.
document.addEventListener('pointerdown', e => {
  const a = e.target.closest('#dock a'); if (!a || reduceMotion) return;
  const r = a.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
  const size = Math.hypot(Math.max(x, r.width - x), Math.max(y, r.height - y)) * 2;
  const w = document.createElement('span'); w.className = 'dock-ripple'; w.setAttribute('aria-hidden', 'true');
  w.style.cssText = `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`;
  a.appendChild(w);
  w.animate([{ transform: 'scale(0)', opacity: .9 }, { transform: 'scale(1)', opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.2,.7,.3,1)' }).onfinish = () => w.remove();
}, { passive: true });
// Page change: a band of frosted glass with a lit edge sweeps across the screen in the
// direction of the tapped tab, while the old page slides out and the new one glides in.
document.body.insertAdjacentHTML('beforeend', '<div class="pgs" aria-hidden="true"><i></i></div>');
function pageSlide(run, swap, out, dir) {
  const band = document.querySelector('.pgs i');
  band.getAnimations().forEach(an => an.cancel());
  const from = dir > 0 ? '110vw' : '-60vw', to = dir > 0 ? '-60vw' : '110vw';
  band.animate([{ transform: `translateX(${from}) skewX(-12deg)`, opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .7 }, { transform: `translateX(${to}) skewX(-12deg)`, opacity: 0 }],
    { duration: 820, delay: 120, easing: 'cubic-bezier(.45,.05,.3,1)' });
  out.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 5}vw)` }], { duration: 300, delay: 120, easing: 'cubic-bezier(.5,0,.75,0)', fill: 'forwards' })
    .onfinish = () => { if (run === turn) swap(); };
}
function setPage(id, first, after) {
  if (id === page) return false;
  const prev = page; page = id;
  const out = prev && document.querySelector(`.pg[data-page="${prev}"]`); const inn = document.querySelector(`.pg[data-page="${id}"]`);
  document.querySelectorAll('#dock a').forEach(a => a.toggleAttribute('aria-current', a.dataset.page === id));
  document.querySelectorAll('#dock a[aria-current]').forEach(a => a.setAttribute('aria-current', 'page'));
  const label = PAGES.find(p => p[0] === id)[1];
  document.title = id === 'home' ? `${BRAND}, Thuckalay · Air-conditioned digital gym` : `${label} · ${BRAND}`;
  // Smooth, see-through page change: the old page fades into the photo behind it and stays
  // hidden, the scroll resets while nothing is visible, then the new page settles in through
  // soft glass. Quick repeat taps cancel the previous change instead of stacking up.
  const run = ++turn;
  const idx = p => PAGES.findIndex(x => x[0] === p), dir = prev && idx(id) < idx(prev) ? -1 : 1;
  document.querySelectorAll('.pg').forEach(p => p.getAnimations().forEach(a => a.cancel()));
  const swap = () => {
    if (run !== turn) return;
    document.querySelectorAll('.pg.on').forEach(p => { if (p !== inn) { p.classList.remove('on'); p.getAnimations().forEach(a => a.cancel()); } });
    window.scrollTo({ top: 0, behavior: 'instant' });
    inn.classList.add('on');
    if (!first && !reduceMotion) {
      inn.animate([{ opacity: 0, transform: `translateX(${dir * 6}vw)` }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.25,1)', fill: 'backwards' });
    }
    pointerFx(); requestAnimationFrame(revealSync);
    if (after) requestAnimationFrame(after);
  };
  if (out && !first && !reduceMotion && out.classList.contains('on')) pageSlide(run, swap, out, dir);
  else swap();
  document.documentElement.dataset.page = id;
  backdrop.useSet(PAGE_PHOTOS[id], { mode: 'fade' });
  placeLens(!first);
  return true;
}
function route(first = false) {
  const h = decodeURIComponent(location.hash.slice(1));
  const id = PAGES.some(p => p[0] === h) ? h : (SECTION_PAGE[h] || 'home');
  const toSection = () => document.getElementById(h)?.scrollIntoView({ behavior: first || reduceMotion ? 'auto' : 'smooth' });
  const changed = setPage(id, first, SECTION_PAGE[h] ? toSection : null);
  if (SECTION_PAGE[h] && !changed) setTimeout(toSection, 30);
}
addEventListener('hashchange', () => route());
// The logo is the Home button: from any page it opens Home, and on Home it goes back to the top.
document.addEventListener('click', e => {
  const a = e.target.closest('a.logo');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  if (location.hash !== '#home') location.hash = 'home';
  scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
});
addEventListener('resize', () => placeLens(false));
route(true);
// The photo reel keeps turning during the logo intro; when the intro ends, Home starts again on the
// JARIN building so it is always the first thing a visitor sees.
if (document.documentElement.classList.contains('jl-on')) {
  const mo = new MutationObserver(() => { if (document.documentElement.classList.contains('jl-on')) return; mo.disconnect(); if (page === 'home') backdrop.go(PAGE_PHOTOS.home[0], { mode: 'fade' }); });
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
}
document.addEventListener('click', e => {
  if (e.target.closest('[data-open-chat]')) { openChat(); return; }
  const go = e.target.closest('[data-go]');
  if (go) { e.preventDefault(); document.getElementById(go.dataset.go)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' }); return; }
  const cs = e.target.closest('[data-consult]');
  if (cs) { const sel = document.getElementById('t_interest'); if ([...sel.options].some(o => o.value === cs.dataset.consult)) sel.value = cs.dataset.consult; const m = document.getElementById('t_msg'); if (!m.value) m.value = `I'd like to book a ${(cs.closest('.hc')?.querySelector('h3')?.textContent || 'consultation').toLowerCase()}.`; }
  const plan = e.target.closest('[data-plan]');
  if (plan) { const sel = document.getElementById('t_interest'); const want = `${plan.dataset.plan} plan`; if ([...sel.options].some(o => o.value === want)) sel.value = want; const m = document.getElementById('t_msg'); if (!m.value) m.value = `I'm interested in the ${plan.dataset.plan} plan.`; }
  const claim = e.target.closest('[data-claim]');
  if (claim) { document.getElementById('t_interest').value = 'Membership enquiry'; const m = document.getElementById('t_msg'); m.value = `I'd like the "${claim.dataset.claim}" offer.`; }
  const tab = e.target.closest('[data-kind]');
  if (tab) { offerKind = tab.dataset.kind; drawOffers(); }
});
const refreshOpen = () => { const st = openStatus(); const el = document.getElementById('openNow'); el.classList.toggle('on', st.open); el.querySelector('span').textContent = st.label; };
setInterval(refreshOpen, 60000);

/* ---------------- BMI check ---------------- */
function bmiUpdate() {
  const h = Number(document.getElementById('bmi_h').value), w = Number(document.getElementById('bmi_w').value); const out = document.getElementById('bmiOut'); const next = document.getElementById('bmiNext');
  document.querySelectorAll('.hc').forEach(x => x.classList.remove('pick'));
  if (!(h >= 100 && h <= 230 && w >= 25 && w <= 250)) { out.querySelector('p').textContent = h || w ? 'Enter a height between 100 and 230 cm and a weight between 25 and 250 kg.' : 'Enter your height and weight to see where you start.'; out.classList.remove('has'); next.innerHTML = ''; return; }
  const b = w / ((h / 100) ** 2); const band = BMI_BANDS.find(x => b < x[0]);
  const pos = Math.max(0, Math.min(100, (b - 14) / (40 - 14) * 100)); document.getElementById('bmiPin').style.left = pos + '%';
  out.classList.add('has');
  out.querySelector('p').innerHTML = `<b class="bmi-v">${b.toFixed(1)}</b> <span>${esc(band[1])}</span><br>${esc(band[2])}`;
  next.innerHTML = `<span>Try</span>${band[3].map(t => `<a href="#training">${esc(t)}</a>`).join('')}${band[4].map(k => `<a class="hc-go" href="#hc-${k}" data-go="hc-${k}">${esc(CONSULTS[k].title)}</a>`).join('')}`;
  band[4].forEach(k => document.getElementById('hc-' + k)?.classList.add('pick'));
}
document.getElementById('bmiForm').addEventListener('input', bmiUpdate);
document.getElementById('bmiForm').addEventListener('submit', e => { e.preventDefault(); bmiUpdate(); });

/* ---------------- offers ---------------- */
let offerKind = 'seasonal';
const fmtD = d => new Date(d + 'T00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
function drawOffers() {
  const kinds = Object.keys(OFFER_KINDS).filter(k => OFFERS.some(o => (o.kind || 'seasonal') === k));
  if (!kinds.includes(offerKind)) offerKind = kinds[0];
  document.getElementById('offerTabs').innerHTML = kinds.length > 1 ? kinds.map(k => `<button role="tab" data-kind="${k}" aria-selected="${k === offerKind}">${esc(OFFER_KINDS[k])}</button>`).join('') : '';
  const today = new Date().toISOString().slice(0, 10);
  document.getElementById('offerList').innerHTML = OFFERS.filter(o => (o.kind || 'seasonal') === offerKind).map(o => {
    const soon = o.starts_on && o.starts_on > today;
    return `<article class="offer">
      <div class="offer-top">${o.tag ? `<div class="big">${esc(o.tag)}</div>` : ''}${o.highlight ? `<span class="hl">${esc(o.highlight)}</span>` : ''}</div>
      <h3>${esc(o.title)}</h3>
      ${o.details && !/₹|rs\.?\s*\d/i.test(o.details) ? `<p>${esc(o.details)}</p>` : ''}
      ${soon ? `<small>Starts ${esc(fmtD(o.starts_on))}</small>` : o.valid_until ? `<small>Valid till ${esc(fmtD(o.valid_until))}</small>` : ''}
      <div class="cta" style="margin-top:auto;padding-top:18px"><a class="btn btn-line btn-sm" href="#trial" data-claim="${esc(o.title)}">${soon ? 'Reserve this offer' : 'Ask about this offer'}</a></div></article>`;
  }).join('');
}

/* ---------------- live content and offers ---------------- */
function refreshContent() {
  const swap = (id, html) => { const el = document.getElementById(id); if (el) el.outerHTML = html; };
  swap('facts', facts()); swap('today', today());
  const b = document.getElementById('banner'); if (b) { b.hidden = !C.fees.banner; b.textContent = C.fees.banner || ''; }
  swap('join', join()); swap('amenities', amenities()); swap('extras', extras()); swap('hc-diet', consult('diet')); swap('hc-physio', consult('physio')); swap('visit', visit()); swap('terms', terms());
  const lede = document.getElementById('trialLede'); if (lede) lede.textContent = `Send your details and a coach calls to fix your trial day. ${C.fees.trialPass ? `The one-day pass is ${rupees(C.fees.trialPass)}.` : 'Your trial day is free.'}`;
  const sel = document.getElementById('t_interest'); if (sel) { const cur = sel.value; const list = [...new Set(['Membership enquiry', ...livePlans(C).map(p => `${p.name} plan`), 'Personal trainer', ...SITE.services.map(s => s.title), ...C.services.map(s => s.title)])]; sel.innerHTML = list.map(x => `<option>${esc(x)}</option>`).join(''); if (list.includes(cur)) sel.value = cur; }
  refreshOpen(); pointerFx(); backdrop.setConfig(C);
}
async function loadLive() {
  if (!configured) return;
  const [c, o] = await Promise.all([
    supabase.from('site_content').select('key,value'),
    supabase.from('offers').select('title,details,tag,valid_until,kind,starts_on,highlight,sort,audience').order('sort'),
  ]);
  if (!c.error && c.data && c.data.length) { C = contentFromRows(c.data); applyToSite(SITE, C); refreshContent(); }
  if (!o.error && o.data) {
    OFFERS = o.data.slice().sort((x, y) => (x.sort ?? 0) - (y.sort ?? 0)); SITE.offers = OFFERS;
    const has = OFFERS.length > 0; document.getElementById('offers').hidden = !has;
    if (has) drawOffers();
  }
}
loadLive().catch(() => { /* defaults stay */ });
if (configured) {
  let t = 0; const again = () => { clearTimeout(t); t = setTimeout(() => loadLive().catch(() => {}), 400); };
  supabase.channel('jfs-content').on('postgres_changes', { event: '*', schema: 'public', table: 'site_content' }, again).on('postgres_changes', { event: '*', schema: 'public', table: 'offers' }, again).subscribe();
}

/* trial form → enquiries */
const form = document.getElementById('trialForm');
form.addEventListener('submit', async e => {
  e.preventDefault();
  const msg = document.getElementById('trialMsg'); const btn = form.querySelector('[type=submit]');
  const v = Object.fromEntries(new FormData(form));
  const say = (cls, t) => { msg.className = 'msg ' + cls; msg.textContent = t; };
  if (v.website) { form.reset(); say('ok', 'Thanks! We will call you shortly.'); return; }
  if (!v.name.trim()) return say('err', 'Enter your name.');
  if (v.phone.replace(/\D/g, '').length < 8) return say('err', 'Enter a phone number with at least 8 digits so we can call you.');
  if (!configured) return say('err', `Online booking isn't set up yet. Call us on ${SITE.phone}.`);
  const finish = barbellButton(btn);
  const { error } = await supabase.from('enquiries').insert({ name: v.name.trim(), phone: v.phone.trim(), email: v.email.trim() || null, interest: v.interest, preferred_time: v.preferred_time, message: v.message.trim() || null, source: 'Website form' });
  await finish(!error);
  if (error) return say('err', `That didn't go through. Try again, or call us on ${SITE.phone}.`);
  form.reset(); say('ok', `Thanks, ${v.name.trim().split(' ')[0]}. A JARIN coach will call you within one working day.`);
});
