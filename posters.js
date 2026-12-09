// Membership tab, "My card": two tall poster cards in the style of the member's reference (full-bleed art,
// a soft fade into a dark glass foot holding the details, thin progress line, pill actions).
//  1. Fitness ID: name, membership ID, plan, dates and how much of the current plan is left.
//  2. Track record: what the member has done since joining: check-ins, workouts, calories, streak.
// Art: short seamless loops made with HyperFrames (public/media/posters), male art or studio photos for female
// members. A still is shown instead when the member asks for less motion or for data saving.
import { esc, today, addDays, fmtDate } from './lib.js';
import { MARK } from './brand.js';
import { logBurn } from './nutrition.js';
import { streakWeeks } from './training.js';

const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
function art(kind, sex) {
  const f = `/media/posters/${kind}-${sex === 'female' ? 'female' : 'male'}`;
  return still() ? `<img class="pz-art" src="${f}.webp" alt="" decoding="async">`
    : `<video class="pz-art" autoplay muted loop playsinline disablepictureinpicture preload="auto" poster="${f}.webp" aria-hidden="true"><source src="${f}.webm" type="video/webm"><source src="${f}.mp4" type="video/mp4"></video>`;
}
const days = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
const fmtN = n => new Intl.NumberFormat('en-IN').format(Math.round(n));
const monthYear = d => new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
// "3 Months", "Annual", "1 month" → months in the plan (1 when unknown).
const planMonths = p => { const t = String(p || '').toLowerCase(); if (/year|annual|12/.test(t)) return 12; const n = t.match(/(\d+)/); return n ? Math.max(1, Math.min(24, Number(n[1]))) : 1; };

function status(m, t) {
  if (!m.expiry_date) return { label: 'No plan yet', cls: 'none', left: null };
  const left = days(t, m.expiry_date);
  return left < 0 ? { label: 'Ended', cls: 'end', left } : left <= 7 ? { label: `${left} day${left === 1 ? '' : 's'} left`, cls: 'soon', left } : { label: 'Active', cls: 'ok', left };
}

function idPoster({ m, sex }, t) {
  const st = status(m, t); const months = planMonths(m.plan);
  const end = m.expiry_date; const start = end ? addDays(new Date(new Date(end + 'T00:00:00').setMonth(new Date(end + 'T00:00:00').getMonth() - months)).toISOString().slice(0, 10), 1) : null;
  const span = start ? Math.max(1, days(start, end)) : 1; const p = start ? Math.max(0, Math.min(1, days(start, t) / span)) : 0;
  return `<article class="pz pz-id" aria-label="Fitness ID card">
    ${art('id', sex)}
    <div class="pz-shade" aria-hidden="true"></div>
    <header class="pz-top"><span class="pz-mark">${MARK}</span><span class="pz-brand"><b>JARIN</b><small>Fitness Studio</small></span><span class="pz-st ${st.cls}">${esc(st.label)}</span></header>
    <div class="pz-foot">
      <small class="pz-kick">Fitness ID</small>
      <h3 class="pz-name">${esc(m.name || 'Member')}</h3>
      <b class="pz-code">${esc(m.member_code || '')}</b>
      <dl class="pz-row"><div><dt>Plan</dt><dd>${esc(m.plan || '—')}</dd></div><div><dt>Valid till</dt><dd>${esc(end ? fmtDate(end) : '—')}</dd></div><div><dt>Member since</dt><dd>${esc(m.join_date ? monthYear(m.join_date) : '—')}</dd></div></dl>
      ${start ? `<div class="pz-line" style="--p:${p.toFixed(3)}" role="img" aria-label="${st.left >= 0 ? `${st.left} days left on this plan` : 'Plan ended'}"><span>${esc(fmtDate(start))}</span><i><em></em></i><span>${esc(fmtDate(end))}</span></div>` : ''}
      <div class="pz-act"><button type="button" class="pz-ghost" data-app="pzFull">Show at the desk</button>${st.cls !== 'ok' ? '<button type="button" class="pz-cta" data-nav="membership" data-tab="offers">Renew</button>' : '<button type="button" class="pz-cta" data-nav="membership" data-tab="payments">Payments</button>'}</div>
    </div></article>`;
}

function recordPoster({ m, sex, visits, logs, plans, kg }, t) {
  const byId = new Map(plans.map(p => [p.id, p]));
  const full = logs.filter(l => l.total && (l.items || []).length >= l.total).length;
  const burn = logs.reduce((s, l) => s + logBurn(l, byId.get(l.plan_id), kg).kcal, 0);
  const sets = logs.reduce((s, l) => s + (l.items || []).length, 0);
  const vd = new Set(visits.map(v => v.visit_date)); const streak = streakWeeks(visits);
  // Last 8 weeks, oldest first: lit when the member came in at least twice that week.
  const ws = addDays(t, -((new Date(t + 'T00:00:00').getDay() + 6) % 7));
  const weeks = Array.from({ length: 8 }, (_, i) => { const s = addDays(ws, -7 * (7 - i)); let n = 0; for (let d = 0; d < 7; d++) if (vd.has(addDays(s, d))) n++; return n; });
  const first = visits.map(v => v.visit_date).sort()[0];
  const since = [m.join_date, first].filter(Boolean).sort()[0]; const sinceDays = since ? Math.max(0, days(since, t)) : 0;
  return `<article class="pz pz-rec" aria-label="Your track record">
    ${art('rec', sex)}
    <div class="pz-shade" aria-hidden="true"></div>
    <header class="pz-head"><small>So far${since ? `, since ${esc(monthYear(since))}` : ''}</small><h3>Your track record</h3><i aria-hidden="true"></i></header>
    <div class="pz-foot">
      <div class="pz-big"><div><b>${fmtN(visits.length)}</b><small>check-ins<br>at the studio</small></div><div><b>${fmtN(full)}</b><small>workouts<br>finished</small></div></div>
      <div class="pz-wk" role="img" aria-label="${weeks.filter(n => n >= 2).length} of the last 8 weeks with two or more visits">${weeks.map((n, i) => `<i class="${n >= 2 ? 'on' : n ? 'half' : ''}" style="--i:${i}"></i>`).join('')}<span>${streak} week${streak === 1 ? '' : 's'} streak</span></div>
      <dl class="pz-row"><div><dt>Burnt</dt><dd>${fmtN(burn)} kcal</dd></div><div><dt>Exercises ticked</dt><dd>${fmtN(sets)}</dd></div><div><dt>Days a member</dt><dd>${fmtN(sinceDays)}</dd></div></dl>
      <div class="pz-line done" style="--p:1"><span>Joined</span><i><em></em></i><span>Today</span></div>
      <div class="pz-act"><button type="button" class="pz-ghost" data-nav="progress">See progress</button><button type="button" class="pz-cta" data-app="pzShare" data-text="${esc(`I've checked in ${visits.length} times and finished ${full} workouts at JARIN Fitness Studio${streak ? `, ${streak} weeks in a row` : ''}. 💪`)}">Share</button></div>
    </div></article>`;
}

export function posters(d) { const t = today(); return `<div class="pzs">${idPoster(d, t)}${recordPoster(d, t)}</div>`; }

// "Show at the desk": the ID card large on its own, with a bright border so staff can read it.
export function showIdFull(btn) {
  const card = btn.closest('.pz-id'); if (!card) return;
  const dlg = document.createElement('dialog'); dlg.className = 'pz-dlg'; dlg.setAttribute('aria-label', 'Fitness ID');
  const copy = card.cloneNode(true); copy.querySelector('.pz-act')?.remove(); dlg.append(copy);
  const x = document.createElement('button'); x.type = 'button'; x.className = 'pz-x'; x.textContent = 'Close'; x.addEventListener('click', () => dlg.close()); dlg.append(x);
  dlg.addEventListener('close', () => { dlg.remove(); btn.focus(); }); dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
  document.body.append(dlg); dlg.showModal(); x.focus();
}
