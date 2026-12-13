// Three calm motions: photo bands with parallax, cards that arrive one after another,
// and questions that open and close smoothly. All of them stay still when the visitor
// has asked their phone or computer for less motion.
import { GYM_PHOTOS } from './content.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- 1. Parallax photo band ---------- */
export const photoBand = (id, caption, pos = '50% 50%') => `<figure class="pband wrap-in"><div class="pband-in">
  <img src="/photos/${id}.webp" srcset="/photos/${id}-sm.webp 800w, /photos/${id}.webp 1536w" sizes="(max-width:760px) 100vw, 1180px" alt="${esc(GYM_PHOTOS[id] || '')}" loading="lazy" decoding="async" style="object-position:${pos}"></div>
  ${caption ? `<figcaption>${esc(caption)}</figcaption>` : ''}</figure>`;

/* ---------- 3. Questions (expand and collapse) ---------- */
// Cheapest plan per month, for the one public price line.
const fromPriceOf = C => { const ps = (C.plans || []).filter(p => p.enabled !== false); return ps.length ? Math.min(...ps.map(p => Math.round(p.price / Math.max(1, p.months)))) : 0; };
export function faqSection(C, SITE, rupees, plates) {
  const fmt = t => { const [h, m] = t.split(':').map(Number); return `${((h + 11) % 12) + 1}${m ? ':' + String(m).padStart(2, '0') : ''} ${h >= 12 ? 'PM' : 'AM'}`; };
  const closed = C.hours.closed || [];
  const trainer = (C.facts || []).find(f => /trainer/i.test(f.value + f.label));
  const qa = [
    ['When are you open?', `${fmt(C.hours.open)} to ${fmt(C.hours.close)}, ${closed.length ? `every day except ${closed.join(', ')}` : 'every day of the week'}.${C.hours.note ? ' ' + C.hours.note : ''}`],
    ['Can I try the gym before I join?', C.fees.trialPass ? `Yes. A one-day trial pass is ${rupees(C.fees.trialPass)}. A coach shows you the floor, takes a body composition reading and trains with you.` : 'Yes, your trial day is free. A coach shows you the floor and trains with you.'],
    ['How much is membership?', `${fromPriceOf(C) ? `Membership starts from ${rupees(fromPriceOf(C))} a month, plus a one-time registration. ` : ''}Book a trial day or ask for a call and a coach shares the exact price of each plan and this month's offer. Members see their own prices in the JARIN Fitness app.`],
    C.fees.ptMonthly && ['Can I get a personal trainer?', 'Yes, on any plan, with one-to-one coaching and a plan of your own. Ask the team for the price.'],
    ['Is there an app?', 'Yes. The JARIN Fitness app is free for every member: workout plans, food and calories, sleep, progress, levels and your Fitness ID card. It works on any phone or computer today, and Android and iPhone apps are coming soon.'],
    trainer && ['Who will coach me?', `${trainer.value.charAt(0) + trainer.value.slice(1).toLowerCase()} ${trainer.label.charAt(0).toLowerCase() + trainer.label.slice(1)}.`],
    C.fees.locker && ['Is there a locker for my things?', 'Yes. Personal lockers are available by the month; ask at the front desk.'],
    SITE.parking && ['Where do I park?', SITE.parking],
  ].filter(Boolean);
  return `<section id="faq"><div class="wrap">
    <div class="sec-top"><div>${plates}<h2>Questions before you come</h2></div><p class="lede">Tap a question to see the answer. Anything else, ask the assistant or call us.</p></div>
    <div class="faq">${qa.map(([q, a]) => `<details class="qa"><summary><span>${esc(q)}</span><i aria-hidden="true"></i></summary><div class="qa-a"><p>${esc(a)}</p></div></details>`).join('')}</div>
  </div></section>`;
}

export function mountMotion() {
  /* 2. Stagger: when a group of cards scrolls into view, they arrive one after another. */
  const groups = document.querySelectorAll('.plan-grid, .train-list, .ex-grid, .dig-list');
  groups.forEach(g => [...g.children].forEach((c, i) => c.style.setProperty('--i', i)));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.18, rootMargin: '0px 0px -6% 0px' });
    groups.forEach(g => { g.classList.add('stag'); io.observe(g); });
  }

  /* 3. Smooth open and close where the browser can't animate to the answer's height on its own. */
  if (CSS.supports('interpolate-size', 'allow-keywords')) return;
  document.querySelectorAll('details.qa').forEach(d => {
    const sum = d.querySelector('summary'); const body = d.querySelector('.qa-a');
    let anim = null;
    sum.addEventListener('click', ev => {
      if (still() || !body.animate) return;
      ev.preventDefault();
      const opening = !d.open || d.classList.contains('closing');
      const from = d.open ? body.offsetHeight : 0;
      anim?.cancel();
      d.open = true;
      const to = opening ? body.scrollHeight : 0;
      d.classList.toggle('closing', !opening);
      anim = body.animate([{ height: from + 'px', opacity: from ? 1 : 0 }, { height: to + 'px', opacity: opening ? 1 : 0 }], { duration: 380, easing: 'cubic-bezier(.2,.7,.2,1)' });
      anim.onfinish = () => { if (!opening) d.open = false; d.classList.remove('closing'); anim = null; };
    });
  });
}
