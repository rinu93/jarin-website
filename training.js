// Member portal training helpers: muscles trained, the body map, the plan being followed and weekly streaks.
// Everything is worked out from data the portal already loads: visits, workout ticks and the member's plans.
import { today, addDays } from './lib.js';
import { ART } from './fitcard.js';

export const GROUPS = ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core'];
// Muscles on the body figure, and the words in a workout day's title or focus that train them.
const MUSCLES = {
  chest: /chest|push|upper strength/i, shoulders: /shoulder|push|upper strength/i, triceps: /tricep|arms|push/i, biceps: /bicep|arms|pull/i,
  forearms: /forearm|grip/i, back: /back|lats|pull|upper strength/i, core: /core|abs/i, quads: /leg|quad|thigh|lower/i,
  hamstrings: /hamstring|leg|lower/i, glutes: /glute|leg|lower/i, calves: /calves|calf|leg/i,
};
const WHOLE = /whole body|full body|hiit|conditioning|circuit|stamina/i;
export const GROUP_OF = { chest: 'Chest', shoulders: 'Shoulders', triceps: 'Arms', biceps: 'Arms', forearms: 'Arms', back: 'Back', core: 'Core', quads: 'Legs', hamstrings: 'Legs', glutes: 'Legs', calves: 'Legs' };

export const weekStart = (d = today()) => { const x = new Date(d + 'T00:00:00'); return addDays(d, -((x.getDay() + 6) % 7)); };
export function musclesFor(day) {
  const txt = `${day.t || ''} ${day.f || ''}`; const out = new Set();
  for (const [k, re] of Object.entries(MUSCLES)) if (re.test(txt)) out.add(k);
  if (WHOLE.test(txt) || !out.size) Object.keys(MUSCLES).forEach(k => out.add(k));
  return out;
}
// Muscles one exercise works, from its name; falls back to the whole day's muscles. First match wins, so specific names come first.
const EX = [
  [/leg curl|romanian|\brdl\b|good morning|nordic/i, ['hamstrings', 'glutes']],
  [/hip thrust|glute|bridge|kickback.*(glute|cable)|abduct/i, ['glutes']],
  [/deadlift/i, ['hamstrings', 'glutes', 'back']],
  [/calf|calves/i, ['calves']],
  [/leg press|squat|lunge|step.?up|leg extension|wall sit|hack/i, ['quads', 'glutes']],
  [/burpee|thruster|clean|swing|jumping jack|mountain climber/i, ['quads', 'shoulders', 'core']],
  [/treadmill|run|jog|walk|cycl|bike|skipping|rope|stair|elliptical|rower/i, ['quads', 'calves']],
  [/bench|chest|push.?up|fly|flye|pec|dip/i, ['chest', 'triceps']],
  [/overhead|shoulder|military|lateral|front raise|rear delt|face pull|arnold|upright/i, ['shoulders']],
  [/pull.?up|chin.?up|pulldown|lat |row|pullover|shrug|back extension|hyperext/i, ['back', 'biceps']],
  [/tricep|pushdown|skull|close.?grip|kickback/i, ['triceps']],
  [/curl/i, ['biceps', 'forearms']],
  [/plank|crunch|sit.?up|leg raise|russian|\babs?\b|core|dead bug|bird dog|hollow|twist|v.?up/i, ['core']],
  [/farmer|carry|wrist|grip/i, ['forearms']],
];
export function exerciseMuscles(x, day) {
  for (const [re, list] of EX) if (re.test(x.n || '')) return new Set(list);
  return musclesFor(day);
}
// Today's workout on the body: overall share done (p) and, per muscle it targets, the share of its exercises done.
export function todayProgress(day, done) {
  const tot = {}, got = {}; const n = day.x.length;
  day.x.forEach((x, i) => { for (const k of exerciseMuscles(x, day)) { tot[k] = (tot[k] || 0) + 1; if (done.has(i)) got[k] = (got[k] || 0) + 1; } });
  const m = {}; for (const k of Object.keys(tot)) m[k] = Math.round((got[k] || 0) / tot[k] * 100) / 100;
  return { p: n ? day.x.filter((_, i) => done.has(i)).length / n : 0, k: day.x.filter((_, i) => done.has(i)).length, n, m, title: day.t };
}

// Exercises ticked per muscle since a date.
export function load(plans, logs, since) {
  const byId = new Map(plans.map(p => [p.id, p])); const m = {};
  for (const l of logs) {
    if (l.done_on < since) continue; const p = byId.get(l.plan_id); const day = p && p.days && p.days[l.day_no]; if (!day) continue;
    const n = (l.items || []).length; for (const k of musclesFor(day)) m[k] = (m[k] || 0) + n;
  }
  return m;
}

// Body render (AI-generated anatomy statue, front and back) with a traced muscle map on top.
// Each region is [cx, cy, rx, ry] in the render's 1536×1024 pixel space; trained muscles glow in the member's accent colour.
const REGIONS = {"shoulders":[[345,222,40,48],[592,222,40,48],[945,228,40,46],[1180,228,40,46]],"chest":[[420,255,52,36],[518,255,52,36]],"biceps":[[322,305,22,48],[615,305,22,48]],"triceps":[[922,312,22,50],[1203,312,22,50]],"forearms":[[296,415,19,60],[642,415,19,60],[893,425,19,60],[1233,425,19,60]],"core":[[469,335,40,72],[407,365,16,48],[531,365,16,48],[1062,385,36,34]],"back":[[1062,210,66,50],[1000,305,48,80],[1125,305,48,80]],"quads":[[412,560,46,105],[528,560,46,105]],"glutes":[[1015,458,44,48],[1110,458,44,48]],"hamstrings":[[1005,595,40,88],[1120,595,40,88]],"calves":[[397,765,27,78],[543,765,27,78],[995,765,33,75],[1133,765,33,75]]};
// Female members: the same bronze look, built from the front and back statues with each muscle's own cut-out
// lit by this week's work and today's workout (same states as the male figure: lit, part done, still to do).
function femaleBody(m, td, label) {
  const max = Math.max(1, ...Object.values(m));
  const face = side => { const v = `female-${side}`;
    const parts = Object.entries(ART[v]).map(([k, [x, y, w, h]]) => { const f = td && td.m[k] != null ? td.m[k] : null; const wk = m[k] || 0;
      if (f == null && !wk) return '';
      const cls = f == null ? 'wk' : f >= 1 ? 'lit' : f > 0 ? 'part' : 'todo'; const o = f == null ? (td ? 0.12 : 0.2) + (td ? 0.25 : 0.55) * wk / max : f >= 1 ? 1 : f > 0 ? 0.35 + 0.5 * f : 0.16;
      return `<img class="${cls}" ${f != null ? `data-m="${k}" data-f="${f}"` : ''} src="/media/body/${v}-${k}.webp" alt="" decoding="async" draggable="false" style="left:${x}%;top:${y}%;width:${w}%;height:${h}%;opacity:${o.toFixed(2)}">`; }).join('');
    return `<div class="trf-face"><img class="trf-base" src="/media/body/hero-female-${side}.webp" alt="" width="512" height="768" loading="lazy" decoding="async">${parts}</div>`; };
  return `<figure class="tr-body tr-fem${td ? ' tr-live' : ''}${td && td.p >= 1 ? ' is-done' : ''}" ${td ? `data-p="${td.p.toFixed(3)}"` : ''} role="img" aria-label="${label}">
    <div class="trf tr-today">${face('front')}${face('back')}</div><figcaption><span>Front</span><span>Back</span></figcaption></figure>`;
}
export function body(m, { today: td = null, week = null, sex = 'male' } = {}) {
  const max = Math.max(1, ...Object.values(m));
  const glow = Object.entries(REGIONS).filter(([k]) => m[k]).map(([k, list]) => { const a = ((td ? 0.12 : 0.25) + (td ? 0.3 : 0.5) * m[k] / max).toFixed(2);
    return list.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill-opacity="${a}"/>`).join(''); }).join('');
  const ell = list => list.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`).join('');
  const live = td ? Object.entries(td.m).filter(([k]) => REGIONS[k]).map(([k, f]) => `<g data-m="${k}" data-f="${f}" class="${f >= 1 ? 'lit' : f > 0 ? 'part' : 'todo'}" style="--f:${f}"><g class="tm-glow">${ell(REGIONS[k])}</g>${f < 1 ? `<g class="tm-ring">${ell(REGIONS[k])}</g>` : ''}</g>`).join('') : '';
  const wkTxt = week && week.goal ? `${week.done} of ${week.goal} workout${week.goal === 1 ? '' : 's'} this week` : '';
  const label = td ? `Today's workout: ${td.k} of ${td.n} exercises done. Planned exercises completed for: ${Object.entries(td.m).filter(([, f]) => f >= 1).map(([k]) => k).join(', ') || 'no muscle group yet'}.${wkTxt ? ` ${wkTxt}.` : ''}` : 'Muscles you trained, front and back';
  if (sex === 'female') return femaleBody(m, td, label);
  return `<figure class="tr-body${td ? ' tr-live' : ''}${td && td.p >= 1 ? ' is-done' : ''}" ${td ? `data-p="${td.p.toFixed(3)}" style="--p:${td.p.toFixed(3)}"` : ''} role="img" aria-label="${label}">
    <img src="/media/body/body.webp" alt="" width="856" height="800" loading="lazy" decoding="async">
    <svg class="tr-glow" viewBox="230 0 1070 1000" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="muG"><stop offset="0" style="stop-color:var(--acc-2);stop-opacity:.95"/><stop offset=".7" style="stop-color:var(--acc);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--acc-3);stop-opacity:0"/></radialGradient>
      <radialGradient id="muH"><stop offset="0" style="stop-color:#FFE0C2;stop-opacity:.85"/><stop offset=".5" style="stop-color:var(--acc-2);stop-opacity:.6"/><stop offset="1" style="stop-color:var(--acc);stop-opacity:0"/></radialGradient>
      <filter id="muB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs><g fill="url(#muG)" filter="url(#muB)">${glow}</g></svg>
    ${td ? `<svg class="tr-today" viewBox="230 0 1070 1000" preserveAspectRatio="none" aria-hidden="true">${live}</svg>` : ''}
    <figcaption><span>Front</span><span>Back</span></figcaption></figure>`;
}

// Completion, kept beside the figure rather than on it: a ring for today's exercises and one bar segment per
// workout in the weekly goal. app-anim.js grows the ring and lights new segments from their last shown values.
export function progress(td, week) {
  if (!td) return '';
  const p = Math.max(0, Math.min(1, td.p)); const n = week && week.goal ? Math.max(1, Math.min(7, week.goal)) : 0;
  const r = 26; const L = (2 * Math.PI * r).toFixed(2);
  return `<div class="tp${p >= 1 ? ' is-done' : ''}" data-p="${p.toFixed(3)}" style="--p:${p.toFixed(3)};--L:${L}">
    <div class="tp-ring" role="img" aria-label="Today's workout ${Math.round(p * 100)}% done"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="tp-t" cx="32" cy="32" r="${r}"/><circle class="tp-a" cx="32" cy="32" r="${r}" pathLength="${L}" stroke-dasharray="${L}"/></svg><b>${Math.round(p * 100)}<small>%</small></b></div>
    <div class="tp-x"><b>${p >= 1 ? 'Workout complete' : "Today's workout"}</b><small>${td.k} of ${td.n} exercises done</small>
    ${n ? `<div class="tp-wk" data-wk="${week.done}" aria-label="${week.done} of ${week.goal} workouts this week">${Array.from({ length: n }, (_, i) => `<i data-i="${i}" class="${i < week.done ? 'on' : ''}"></i>`).join('')}</div><small>${week.done} of ${week.goal} workout${week.goal === 1 ? '' : 's'} this week</small>` : ''}</div></div>`;
}

// The plan the member is following: the unlocked plan they ticked most recently, else their first unlocked plan.
export function current(plans, logs) {
  const open = plans.filter(p => p.unlocked && p.days && p.days.length); if (!open.length) return null;
  const last = logs.filter(l => open.some(p => p.id === l.plan_id)).sort((a, b) => (a.done_on + a.day_no).localeCompare(b.done_on + b.day_no)).pop();
  if (!last) return { plan: open[0], day: 0, log: null };
  const plan = open.find(p => p.id === last.plan_id);
  if (last.done_on === today()) return { plan, day: last.day_no, log: last };
  return { plan, day: (last.day_no + 1) % plan.days.length, log: null };
}

// Weeks in a row with at least two visits (this week counts once it reaches two).
export function streakWeeks(visits) {
  const ws = weekStart(); const vdates = new Set(visits.map(v => v.visit_date)); let streak = 0;
  for (let w = 0; w < 52; w++) { const s = addDays(ws, -7 * w); let n = 0; for (let d = 0; d < 7; d++) if (vdates.has(addDays(s, d))) n++; if (n >= 2) streak++; else if (w > 0) break; }
  return streak;
}
// Share of ticked exercises per muscle group since a date: [{ g, i, v }].
export function groupShare(plans, logs, since) {
  const m = load(plans, logs, since);
  return GROUPS.map((g, i) => ({ g, i, v: Object.entries(m).filter(([k]) => GROUP_OF[k] === g).reduce((t, [, v]) => t + v, 0) }));
}
