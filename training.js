// Member portal training helpers: muscles trained, the body map, the plan being followed and weekly streaks.
// Everything is worked out from data the portal already loads: visits, workout ticks and the member's plans.
import { today, addDays } from './lib.js';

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
export function body(m) {
  const max = Math.max(1, ...Object.values(m));
  const glow = Object.entries(REGIONS).filter(([k]) => m[k]).map(([k, list]) => { const a = (0.25 + 0.5 * m[k] / max).toFixed(2);
    return list.map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill-opacity="${a}"/>`).join(''); }).join('');
  return `<figure class="tr-body" role="img" aria-label="Muscles you trained, front and back">
    <img src="/media/body/body.webp" alt="" width="856" height="800" loading="lazy" decoding="async">
    <svg class="tr-glow" viewBox="230 0 1070 1000" preserveAspectRatio="none" aria-hidden="true"><defs><radialGradient id="muG"><stop offset="0" style="stop-color:var(--acc-2);stop-opacity:.95"/><stop offset=".7" style="stop-color:var(--acc);stop-opacity:.55"/><stop offset="1" style="stop-color:var(--acc-3);stop-opacity:0"/></radialGradient>
      <filter id="muB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter></defs><g fill="url(#muG)" filter="url(#muB)">${glow}</g></svg>
    <figcaption><span>Front</span><span>Back</span></figcaption></figure>`;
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
