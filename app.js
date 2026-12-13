// JARIN member app: sidebar shell and the Dashboard, Activity, Workouts, Nutrition, Sleep, Health, Progress,
// Community, Membership and Settings pages. Numbers come from the member's own logs; nothing is made up.
// Heart rate and sleep stages need a wearable, so they are left out. Steps and sleep are what the member logs.
import './app.css';
import { supabase } from './supabase.js';
import { esc, today, addDays, parse, mKey, curMonth, fmtShort, fmtDate, nowTime } from './lib.js';
import { BRAND, MARK } from './brand.js';
import { SITE, DAYS } from './site-config.js';
import { WORKOUT_LEVELS } from './content.js';
import { workoutsPanel } from './workouts.js';
import { body, progress, load, current, weekStart, streakWeeks, groupShare, todayProgress, musclesFor } from './training.js';
import { animate } from './app-anim.js';
import { fitCard, weekStats, afterFitCards } from './fitcard.js';
import './neon.css';
import { setWall, wallFor } from './wall.js';
import { setSession } from './breath.js';
import { posters, showIdFull } from './posters.js';
import { RULES, xpOf, levelOf, partsSince } from './levels.js';
import { mountTimer, startRest, restSeconds } from './timer.js';
import { FOODS, findFood, MEALS, ACTIVITY, GOALS, targets, logBurn, sumFood, nutritionScore, sleepMinutes } from './nutrition.js';
import { DEFS, rings, gauge, donut, bars, line, spark, mini, meter, heat } from './app-charts.js';

/* ---------------- icons ---------------- */
const P = {
  dashboard: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
  activity: '<path d="M3 12h4l2.5-6 5 12 2.5-6H21"/>',
  workouts: '<path d="M6.5 6.5v11M17.5 6.5v11M3.5 9v6M20.5 9v6M6.5 12h11"/>',
  nutrition: '<path d="M12 7c-1.5-2.5-6-2.5-7 1.5-1 4 1.5 11.5 4.5 11.5 1.2 0 1.6-.6 2.5-.6s1.3.6 2.5.6c3 0 5.5-7.5 4.5-11.5-1-4-5.5-4-7-1.5zM12 7c0-2 1-3.5 3-4"/>',
  sleep: '<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>',
  health: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>',
  progress: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  community: '<circle cx="9" cy="8" r="3"/><path d="M3.5 19c.5-3 2.7-5 5.5-5s5 2 5.5 5"/><circle cx="17" cy="9" r="2.3"/><path d="M16 14c2.6 0 4.3 1.7 4.7 4.5"/>',
  membership: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 15.5c.6-1.4 1.7-2 3-2s2.4.6 3 2M14 10h4M14 13.5h3"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z"/>',
  out: '<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l5-5-5-5M15 12H3"/>',
  web: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
  side: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  flame: '<path d="M12 21c-3.9 0-7-2.8-7-6.6 0-3.2 2.2-5 3.5-7.4.4 1.6 1.4 2.6 2.4 3 .2-2.6 1.4-5.2 3.6-7 .3 3 3.5 5.3 3.5 10.5 0 4.4-2.8 7.5-6 7.5z"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/>',
  steps: '<path d="M7 16.5c-1.8 0-3-1.4-3-3.5 0-2.6 1-6 3.2-6 1.8 0 2.3 2.3 2.3 4.3 0 2.4-.8 5.2-2.5 5.2zM6 19.5h3M16.5 12.5c1.8 0 3-1.4 3-3.5 0-2.6-1-6-3.2-6-1.8 0-2.3 2.3-2.3 4.3 0 2.4.8 5.2 2.5 5.2zM15 15.5h3"/>',
  drop: '<path d="M12 3s6 6.3 6 10.5a6 6 0 0 1-12 0C6 9.3 12 3 12 3z"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
  scale: '<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><path d="M8.5 9.5a5 5 0 0 1 7 0L12 12.5z"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  chev: '<path d="M9 6l6 6-6 6"/>', chevl: '<path d="M15 6l-6 6 6 6"/>', down: '<path d="M6 9l6 6 6-6"/>',
  bolt: '<path d="M13 2.5L5 13.5h6l-1 8 8-11h-6z"/>', leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14zM5 19l7-7"/>', run: '<circle cx="14" cy="4.5" r="1.8"/><path d="M6 20l3.5-5 3 2 1-5.5 3 3.5H20M9 10.5l3-2.5 3 .5"/>',
  quote: '<path d="M9.5 7C6.5 8 5 10.3 5 13.5V17h4.5v-4.5H7c0-2 .9-3.4 2.5-4zM18.5 7c-3 1-4.5 3.3-4.5 6.5V17h4.5v-4.5H16c0-2 .9-3.4 2.5-4z"/>',
  bed: '<path d="M3 18v-8M21 18v-5a3 3 0 0 0-3-3h-7v5M3 15h18M7 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5"/>', target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>', crown: '<path d="M4 17.5 3 7.5l5 4 4-6 4 6 5-4-1 10zM4.5 20.5h15"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>', shield: '<path d="M12 3.5 5 6v5.5c0 4.3 3 7.6 7 9 4-1.4 7-4.7 7-9V6z"/><path d="m9 12 2 2 4-4"/>',
};
const ic = (k, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${P[k] || ''}</svg>`;

/* ---------------- pages ---------------- */
const PAGES = [['dashboard', 'Dashboard'], ['activity', 'Activity'], ['workouts', 'Workouts'], ['nutrition', 'Nutrition'], ['sleep', 'Sleep'], ['health', 'Health'], ['progress', 'Progress'], ['community', 'Community'], ['membership', 'Membership'], ['settings', 'Settings']];
const TABS = {
  workouts: [['overview', 'Overview'], ['plans', 'Plans']],
  nutrition: [['overview', 'Overview'], ['log', 'Food log'], ['calc', 'Calorie calculator']],
  progress: [['overview', 'Overview'], ['calendar', 'Calendar']],
  membership: [['card', 'My card'], ['prices', 'Plans & prices'], ['payments', 'Payments'], ['offers', 'Offers'], ['details', 'Details & hours']],
};
// Neon Glass colours (first is the default). Older saved choices such as bronze still work.
export const ACCENTS = [['ember', '#F27A24', 'Ember'], ['flame', '#E8452C', 'Flame'], ['amber', '#F2B544', 'Amber'], ['lime', '#8BD649', 'Lime'], ['teal', '#3FC1B4', 'Teal'], ['sky', '#3A8FD9', 'Sky'], ['violet', '#7A5CF0', 'Violet'], ['rose', '#FF4F9A', 'Rose'], ['bronze', '#C98A5B', 'Bronze']];
export function applyAccent(name) {
  const a = ACCENTS.find(x => x[0] === name) || ACCENTS[0]; document.documentElement.style.setProperty('--acc', a[1]); document.documentElement.dataset.accent = a[0];
  try { localStorage.setItem('jarin-accent', a[0]); } catch { /* private mode */ }
  return a[0];
}
try { applyAccent(localStorage.getItem('jarin-accent') || 'ember'); } catch { applyAccent('ember'); }

/* ---------------- data ---------------- */
// Extra member data for the app. Each read falls back to empty so the portal still works if a table is missing.
export async function loadExtras(mid) {
  const safe = p => Promise.resolve(p).then(r => (r && !r.error ? r.data : null), () => null);
  const [health, food, daily, community, board] = await Promise.all([
    safe(supabase.from('member_health').select('*').eq('member_id', mid).maybeSingle()),
    safe(supabase.from('food_logs').select('*').eq('member_id', mid).gte('eaten_on', addDays(today(), -70)).order('created_at')),
    safe(supabase.from('daily_logs').select('*').eq('member_id', mid).gte('day', addDays(today(), -180))),
    safe(supabase.rpc('community_stats')),
    safe(supabase.rpc('community_board')),
  ]);
  if (health && health.accent) applyAccent(health.accent);
  return { health: health || {}, food: food || [], daily: daily || [], community: community || null, board: board || null };
}

let C = null;     // { D, me, session, ui, V, first, rerender, toast, friendly }
const WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const dow = iso => (parse(iso).getDay() + 6) % 7;
const fmtN = n => Math.round(Number(n) || 0).toLocaleString('en-IN');
const hm = min => { min = Math.round(min || 0); return `${Math.floor(min / 60)}<i>h</i> ${min % 60}<i>m</i>`; };
const hmTxt = min => { min = Math.round(min || 0); return min >= 60 ? `${Math.floor(min / 60)}h ${min % 60}m` : `${min}m`; };
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const t12 = t => { if (!t) return ''; const [h, m] = String(t).split(':').map(Number); return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };
const greet = () => { const h = new Date().getHours(); return h < 5 ? 'Good night' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
const photo = (id, sm = true) => `/photos/${id}${sm ? '-sm' : ''}.webp`;
const LEVEL_PHOTO = { beginner: 'machines', intermediate: 'floor-strength', intense: 'battle-ropes' };

// Everything the pages need, worked out once per render.
function build() {
  const { D } = C; const m = D.member; const X = D.x || { health: {}, food: [], daily: [], community: null }; const t = today();
  const daily = new Map(X.daily.map(r => [r.day, r]));
  const wlog = X.daily.filter(r => r.weight_kg).sort((a, b) => a.day.localeCompare(b.day));
  const kg = Number((wlog[wlog.length - 1] || {}).weight_kg) || Number(m.weight_kg) || 70;
  const plans = new Map(D.plans.map(p => [p.id, p]));
  const burn = new Map();
  for (const l of D.logs) { const b = logBurn(l, plans.get(l.plan_id), kg); const cur = burn.get(l.done_on) || { kcal: 0, min: 0, sets: 0, byKind: { strength: 0, cardio: 0, mobility: 0 }, logs: [] };
    cur.kcal += b.kcal; cur.min += b.min; cur.sets += b.sets; for (const k in b.byKind) cur.byKind[k] += b.byKind[k]; cur.logs.push(l); burn.set(l.done_on, cur); }
  const food = new Map(); for (const f of X.food) { if (!food.has(f.eaten_on)) food.set(f.eaten_on, []); food.get(f.eaten_on).push(f); }
  const H = X.health || {};
  const T = targets(H, m, wlog.length ? kg : null);
  const ws = weekStart(); const week = WD.map((_, i) => addDays(ws, i)); const lastWeek = week.map(d => addDays(d, -7));
  const last7 = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6));
  const visits = new Set(D.visits.map(v => v.visit_date));
  const goals = { water: H.water_goal_ml || 2500, steps: H.step_goal || 8000, sleep: H.sleep_goal_min || 480, move: 300, exercise: 45, days: Number((D.plans.find(p => p.unlocked) || {}).days_per_week) || 4 };
  const fullDay = d => (burn.get(d) || { logs: [] }).logs.some(l => l.total && (l.items || []).length >= l.total);
  const b0 = { kcal: 0, min: 0, sets: 0, byKind: { strength: 0, cardio: 0, mobility: 0 }, logs: [] };
  return { m, X, H, T, sex: H.sex === 'female' ? 'female' : 'male', t, kg, kgKnown: !!(wlog.length || m.weight_kg), wlog, daily, burn: d => burn.get(d) || b0, food: d => food.get(d) || [], plans, ws, week, lastWeek, last7, visits, goals, fullDay,
    day: d => daily.get(d) || {}, cur: current(D.plans, D.logs) };
}

/* ---------------- shell ---------------- */
const card = (cls, inner, i = 0) => `<section class="c ${cls}" style="--i:${i}">${inner}</section>`;
const head = (title, right = '') => `<div class="ch"><h3>${title}</h3>${right}</div>`;
const pill = (txt, icon = 'calendar') => `<span class="pill">${ic(icon)}${esc(txt)}</span>`;
const go = (page, label, tab = '', cls = 'lnk') => `<button type="button" class="${cls}" data-nav="${page}"${tab ? ` data-tab="${tab}"` : ''}>${esc(label)}</button>`;
const stat = (icon, label, val, unit, note, cls = '') => `<div class="st ${cls}"><span class="st-ic">${ic(icon)}</span><small>${esc(label)}</small><b>${val}${unit ? `<i>${esc(unit)}</i>` : ''}</b>${note ? `<span>${note}</span>` : ''}</div>`;
// Marks a total whose change after an edit shows as a short "+210 kcal" chip (see app-anim.js).
const dv = (k, v, u) => `<i class="dv" data-dv="${k}" data-v="${Math.round(v || 0)}" data-u="${u}" aria-hidden="true"></i>`;
// Calories left against the day's budget (target plus workout burn), and the words for it.
const kcalState = left => { const l = Math.round(left); return l > 0 ? ['left today', l] : l === 0 ? ['Target reached', 0] : ['over target', -l]; };
const kcalBar = (eaten, budget) => `<div class="kbar${eaten > budget ? ' over' : ''}">${meter(Math.min(eaten, budget), budget || 1)}<small>Eaten ${fmtN(eaten)}${dv('kcal', eaten, 'kcal')} of ${fmtN(budget)} kcal${eaten > budget ? `, ${fmtN(eaten - budget)} over` : ''}</small></div>`;
const empty = (txt, page, label, tab) => `<div class="mt"><p>${esc(txt)}</p>${page ? go(page, label, tab, 'btn-a sm') : ''}</div>`;

function sidebar(S) {
  const ui = C.ui; const sw = streakWeeks(C.D.visits);
  return `<aside class="sb" id="sb" aria-label="Member app">
    <a class="sb-brand" href="/" aria-label="${esc(BRAND)} website"><span class="sb-mark">${MARK}</span><span><b>JARIN</b><small>FITNESS STUDIO</small></span></a>
    <nav class="sb-nav">${PAGES.map(([k, l]) => `<button type="button" data-nav="${k}" ${ui.page === k ? 'aria-current="page"' : ''} title="${l}">${ic(k)}<span>${l}</span></button>`).join('')}</nav>
    <div class="sb-streak"><div><small>Current streak</small><b>${sw}<i> week${sw === 1 ? '' : 's'}</i></b></div>
      <div class="sb-dots">${S.week.map((d, i) => `<span class="${S.visits.has(d) ? 'on' : ''} ${d === S.t ? 'now' : ''}"><i></i>${'MTWTFSS'[i]}</span>`).join('')}</div>
      <p>Two or more visits a week keeps it going.</p></div>
    <button type="button" class="sb-out" data-act="signOut">${ic('out')}<span>Sign out</span></button>
  </aside>`;
}
function topbar(S) {
  const ui = C.ui; const tabs = TABS[ui.page] || []; const m = S.m;
  const initials = (m.name || '').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return `<header class="tb">
    <button type="button" class="tb-btn tb-side" data-app="collapse" aria-label="Collapse menu">${ic('side')}</button>
    <button type="button" class="tb-btn tb-menu" data-app="drawer" aria-label="Open menu" aria-controls="sb">${ic('menu')}</button>
    <a class="tb-brand" href="/" aria-label="${esc(BRAND)} website"><b>JARIN</b><small>FITNESS STUDIO</small></a>
    ${tabs.length ? `<nav class="tb-tabs" aria-label="${esc(PAGES.find(p => p[0] === ui.page)[1])} sections">${tabs.map(([k, l]) => `<button type="button" data-tab="${k}" ${(ui.tab[ui.page] || tabs[0][0]) === k ? 'aria-current="true"' : ''}>${l}</button>`).join('')}</nav>` : '<span class="tb-fill"></span>'}
    <div class="tb-r">
      <span class="tb-date">${ic('calendar')}${esc(new Date().toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }))}</span>
      <div class="pm"><button type="button" class="pm-btn" data-app="pm" aria-expanded="${!!ui.pm}" aria-haspopup="true"><span class="av">${esc(initials || '•')}</span>${ic('down')}</button>
        ${ui.pm ? `<div class="pm-menu" role="menu">
          <div class="pm-who"><span class="av">${esc(initials)}</span><div><b>${esc(m.name)}</b><small>${esc(m.member_code)}</small></div></div>
          <button type="button" role="menuitem" data-nav="settings">${ic('user')}Profile and goals</button>
          <button type="button" role="menuitem" data-nav="membership">${ic('membership')}Membership</button>
          <div class="pm-acc"><small>Accent colour</small><div>${ACCENTS.map(([k, hex, l]) => `<button type="button" data-acc="${k}" style="--c:${hex}" aria-label="${l}" aria-pressed="${document.documentElement.dataset.accent === k}"></button>`).join('')}</div></div>
          <a role="menuitem" href="/">${ic('web')}Website</a>
          <button type="button" role="menuitem" data-act="signOut">${ic('out')}Sign out</button></div>` : ''}</div>
    </div></header>`;
}
const pageHead = (title, sub, right = '') => `<div class="ph"><div><h1>${title}</h1><p>${esc(sub)}</p></div>${right}</div>`;
const dayPicker = () => { const d = C.ui.day; return `<div class="dp">${`<button type="button" data-app="day" data-v="-1" aria-label="Previous day">${ic('chevl')}</button>`}<span>${ic('calendar')}${d === today() ? 'Today' : d === addDays(today(), -1) ? 'Yesterday' : esc(fmtDate(d))}</span><button type="button" data-app="day" data-v="1" aria-label="Next day" ${d >= today() ? 'disabled' : ''}>${ic('chev')}</button></div>`; };

/* ---------------- shared cards ---------------- */
function macroCard(S, d, i, span = 's3') {
  const s = sumFood(S.food(d)); const parts = [{ v: s.c * 4, label: 'Carbs' }, { v: s.p * 4, label: 'Protein' }, { v: s.f * 9, label: 'Fats' }]; const tot = parts.reduce((t, p) => t + p.v, 0) || 1;
  const g = [s.c, s.p, s.f]; const tg = [S.T.carbs, S.T.protein, S.T.fat];
  return card(`${span} k-macro`, `${head('Calories & macros', pill(d === S.t ? 'Today' : fmtShort(d)))}
    <div class="mac">${donut(parts, { big: fmtN(s.kcal), sub: S.T.kcal ? `of ${fmtN(S.T.kcal)} kcal` : 'kcal' })}</div>
    <ul class="leg3">${parts.map((p, k) => `<li><i class="s${k}"></i><b>${pct(p.v, tot)}%</b><span>${p.label}</span><small>${Math.round(g[k])}${tg[k] ? ` of ${tg[k]}` : ''} g</small></li>`).join('')}</ul>
    ${s.kcal ? '' : go('nutrition', 'Log a meal', 'log', 'btn-a sm')}`, i);
}
function summaryCard(S, i, span = 's4') {
  const T = S.T; const d = S.t; const eaten = sumFood(S.food(d)).kcal; const burnt = S.burn(d).kcal;
  if (!T.kcal) return card(`${span} k-sum`, `${head('Calories summary')}${empty(`Add your ${T.missing.join(', ')} to work out your daily calorie target.`, 'nutrition', 'Open calorie calculator', 'calc')}`, i);
  const left = T.kcal - eaten + burnt;
  const inn = S.last7.map(x => sumFood(S.food(x)).kcal || null); const out = S.last7.map(x => (T.tdee || T.kcal) + S.burn(x).kcal);
  return card(`${span} k-sum`, `${head('Calories summary', pill('Today'))}
    <div class="sum"><div class="sum-big"><b>${fmtN(kcalState(left)[1])}</b><span>${Math.round(left) === 0 ? kcalState(left)[0] : `kcal ${kcalState(left)[0]}`}</span></div>
      <dl><div><dt>Target</dt><dd>${fmtN(T.kcal)}</dd></div><div><dt>Eaten</dt><dd>− ${fmtN(eaten)}</dd></div><div><dt>Workouts</dt><dd>+ ${fmtN(burnt)}</dd></div></dl></div>
    ${kcalBar(eaten, T.kcal + burnt)}
    ${line([{ vals: inn }, { vals: out, cls: 'ghost' }], S.last7.map(x => WD[dow(x)].slice(0, 2)), { h: 120 })}
    <div class="leg2"><span><i></i>Eaten</span><span><i class="ghost"></i>Burnt in a day, with workouts</span></div>`, i);
}
function stepsCard(S, i, span = 's5') {
  const st = Number(S.day(S.t).steps) || 0; const g = S.goals.steps; const wk = S.week.reduce((t, d) => t + (Number(S.day(d).steps) || 0), 0);
  const trend = S.last7.map(d => Number(S.day(d).steps) || 0);
  return card(`${span} k-steps`, `${head(`${ic('steps')} Daily steps`, `<span class="spark">${spark(trend, 40)}</span>`)}
    <div class="big-n"><b>${fmtN(st)}</b><span>/ ${fmtN(g)} steps</span></div>
    <div class="mrow">${meter(st, g)}<b>${pct(st, g)}%</b></div>
    <div class="trio"><div><small>Distance</small><b>${(st * 0.00075).toFixed(1)} km</b></div><div><small>Active calories</small><b>${fmtN(st * 0.04)} kcal</b></div><div><small>This week</small><b>${fmtN(wk)}</b></div></div>
    <form class="inl" data-form="steps"><label class="sr" for="stepsIn">Steps today</label><input id="stepsIn" name="steps" type="number" min="0" max="100000" inputmode="numeric" placeholder="Steps from your phone" value="${st || ''}"><button class="btn-a sm" type="submit">Save steps</button></form>`, i);
}
// Words that describe a plan day, for picking its wallpaper and breathing rhythm: the title and focus,
// or the exercises when the title says nothing about the kind of training.
function workoutText(d) {
  if (!d) return ''; const head = `${d.t || ''} ${d.f || ''}`;
  return wallFor(head) ? head : (d.x || []).map(x => `${x.n} ${x.m || ''}`).join(' ');
}
function upcoming(S) {
  const c = S.cur; if (!c) return [];
  const open = d => (SITE.hours[DAYS[dow(d)]] || []).length > 0; const out = []; let day = c.day, d = S.t;
  if (c.log && c.log.total && c.log.items.length >= c.log.total) { day = (day + 1) % c.plan.days.length; d = addDays(d, 1); }
  for (let k = 0; out.length < 4 && k < 14; k++, d = addDays(d, 1)) { if (!open(d)) continue; out.push({ d, day, x: c.plan.days[day] }); day = (day + 1) % c.plan.days.length; }
  return out;
}
const whenLabel = d => d === today() ? 'Today' : d === addDays(today(), 1) ? 'Tomorrow' : new Date(d + 'T00:00:00').toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
function burnOf(S, plan, day) { return logBurn({ day_no: day, items: plan.days[day].x.map((_, j) => j) }, plan, S.kg); }

/* ---------------- Dashboard ---------------- */
function vDashboard(S) {
  const m = S.m; const C7 = load(C.D.plans, C.D.logs, addDays(S.t, -6));
  const wkBurn = S.week.reduce((t, d) => t + S.burn(d).kcal, 0); const vm = C.D.visits.filter(v => mKey(v.visit_date) === curMonth()).length;
  const left = m.expiry_date ? Math.round((parse(m.expiry_date) - parse(S.t)) / 864e5) : null;
  const trained = Object.keys(C7).length;
  const bt = S.burn(S.t); const st = Number(S.day(S.t).steps) || 0;
  const sl = S.last7.map(d => Number(S.day(d).sleep_min) || 0); const last = [...S.last7].reverse().find(d => S.day(d).sleep_min); const lastS = last ? S.day(last) : null;
  const slAvg = sl.filter(Boolean).length ? sl.filter(Boolean).reduce((a, b) => a + b, 0) / sl.filter(Boolean).length : 0;
  const up = upcoming(S);
  return `<div class="g">
    ${card('s6 hero', `<div class="hero-t"><span class="hi">${greet()}, ${esc(C.first)}</span><h2>Fitness overview <span class="hero-ic">${ic('activity')}</span></h2>
      <p>${trained ? 'You are doing great. Keep pushing your limits and stay consistent.' : 'Tick off a workout and the muscles you train light up on the body map.'}</p>
      ${progress(S.today, S.wk)}<div class="sts">${stat('flame', 'Burnt', fmtN(wkBurn), 'kcal', 'this week')}${stat('check', 'Visits', vm, '', 'this month')}${stat('membership', 'Membership', left == null ? '—' : Math.max(0, left), left == null ? '' : 'days', left == null ? 'no plan yet' : left < 0 ? 'ended' : 'left', left != null && left <= 7 ? 'warn' : '')}</div></div>${body(C7, { today: S.today, sex: S.sex })}`, 0)}
    ${card('s3 k-act', `${head('Activity progress', pill('Today'))}<div class="ring-c">${rings([{ v: bt.kcal, of: S.goals.move, label: 'Move' }, { v: bt.min, of: S.goals.exercise, label: 'Exercise' }, { v: st, of: S.goals.steps, label: 'Steps' }], { size: 150 })}<span class="ring-mid">${ic('run')}</span></div>
      <ul class="leg3">${[['flame', 'Move', bt.kcal, S.goals.move, 'kcal'], ['timer', 'Exercise', bt.min, S.goals.exercise, 'min'], ['steps', 'Steps', st, S.goals.steps, '']].map(([i, l, v, of, u], k) => `<li class="a${k}"><span class="st-ic">${ic(i)}</span><span>${l}</span><b>${fmtN(v)}<small> / ${of >= 1000 ? fmtN(of / 1000) + 'k' : of}</small></b><small>${u || 'steps'}</small></li>`).join('')}</ul>`, 1)}
    ${macroCard(S, S.t, 2)}
    ${card('s4 k-sleep', `${head(`${ic('sleep')} Sleep tracking`, pill('Week'))}
      ${lastS ? `<div class="sl-top"><div class="big-n"><b>${hm(lastS.sleep_min)}</b><span>${last === S.t ? 'last night' : fmtShort(last)}</span></div><div class="q"><small>Avg this week</small><b>${hmTxt(slAvg)}</b>${lastS.sleep_quality ? `<span class="chip-a">${['', 'Poor', 'Fair', 'Okay', 'Good', 'Great'][lastS.sleep_quality]}</span>` : ''}</div></div>
      ${bars(S.last7.map((d, k) => ({ label: WD[dow(d)].slice(0, 3), v: sl[k] / 60, on: d === last })), { h: 120, target: S.goals.sleep / 60, fmt: v => v.toFixed(1), unit: ' h' })}` : empty('Log when you went to bed and woke up to see your sleep here.', 'sleep', 'Log sleep')}`, 3)}
    ${summaryCard(S, 4)}
    ${card('s4 k-up', `${head('Upcoming workouts', go('workouts', 'View all', 'plans'))}
      ${up.length ? `<ul class="up">${up.map(u => { const b = burnOf(S, S.cur.plan, u.day); return `<li><img src="${photo(LEVEL_PHOTO[S.cur.plan.level] || 'machines')}" alt="" loading="lazy"><span class="up-ic">${ic('workouts')}</span><div><b>${esc(u.x.t)}</b><small>${b.min} min · ${fmtN(b.kcal)} kcal</small></div><em>${esc(whenLabel(u.d))}</em></li>`; }).join('')}</ul>` : empty('Unlock a workout plan and your next sessions line up here.', 'workouts', 'See plans', 'plans')}`, 5)}
    ${stepsCard(S, 6)}
    ${card('s7 k-push', `<img src="${photo('in-strength', false)}" alt="" loading="lazy"><div><h3>Stronger every visit.<br>Better every week.</h3><p>Your progress is built one rep, one choice, one day at a time.</p>${go('workouts', S.cur ? "Start today's workout" : 'See workout plans', S.cur ? 'overview' : 'plans', 'btn-a')}</div>`, 7)}
  </div>`;
}

/* ---------------- Activity ---------------- */
function vActivity(S) {
  const k = d => S.burn(d); const st = d => Number(S.day(d).steps) || 0; const t = S.t; const y = addDays(t, -1);
  const kpi = (icon, label, v, unit, series, note) => `<div class="kp">${ic(icon, 'kp-ic')}<div><small>${label}</small><b>${v}${unit ? `<i>${unit}</i>` : ''}</b><span>${note}</span></div>${mini(series)}</div>`;
  const delta = (a, b, u = '') => { const d = Math.round(a - b); return `${d >= 0 ? '+' : '−'}${fmtN(Math.abs(d))}${u} vs yesterday`; };
  const thisW = S.week.map(d => d > t ? null : k(d).kcal); const lastW = S.lastWeek.map(d => k(d).kcal);
  const vThis = S.week.filter(d => S.visits.has(d)).length, vLast = S.lastWeek.slice(0, dow(t) + 1).filter(d => S.visits.has(d)).length, vLastAll = S.lastWeek.filter(d => S.visits.has(d)).length;
  const r = [k(t).kcal / S.goals.move, k(t).min / S.goals.exercise, st(t) / S.goals.steps].map(v => Math.min(1, v)); const ringPct = (r[0] + r[1] + r[2]) / 3;
  const closed = S.week.filter(d => k(d).kcal >= S.goals.move && k(d).min >= S.goals.exercise).length;
  const kinds = S.week.reduce((a, d) => { const b = k(d).byKind; a.strength += b.strength; a.cardio += b.cardio; a.mobility += b.mobility; return a; }, { strength: 0, cardio: 0, mobility: 0 }); const ktot = kinds.strength + kinds.cardio + kinds.mobility;
  // When the member usually checks in, last 90 days: rows = time slots, cols = weekdays.
  const slots = [[5, 7], [7, 9], [9, 11], [11, 14], [14, 17], [17, 19], [19, 21], [21, 23]]; const grid = slots.map(() => WD.map(() => 0));
  for (const v of C.D.visits) { if (v.visit_date < addDays(t, -90) || !v.visit_time) continue; const h = Number(String(v.visit_time).slice(0, 2)); const si = slots.findIndex(([a, b]) => h >= a && h < b); if (si >= 0) grid[si][dow(v.visit_date)]++; }
  const gm = Math.max(1, ...grid.flat());
  const recent = [...C.D.logs].sort((a, b) => b.done_on.localeCompare(a.done_on) || b.day_no - a.day_no).slice(0, 5);
  const better = vThis >= vLast;
  return `${pageHead('Activity', 'Track your daily movement and keep the momentum going.', pill(`${fmtShort(S.week[0])} – ${fmtShort(S.week[6])}`))}
  <div class="g">
    <div class="s12 kps" style="--i:0">${kpi('steps', 'Steps', fmtN(st(t)), '', S.last7.map(st), delta(st(t), st(y)))}${kpi('timer', 'Active time', k(t).min, 'min', S.last7.map(d => k(d).min), delta(k(t).min, k(y).min, ' min'))}${kpi('flame', 'Calories burnt', fmtN(k(t).kcal), 'kcal', S.last7.map(d => k(d).kcal), delta(k(t).kcal, k(y).kcal))}${kpi('pin', 'Distance', (st(t) * 0.00075).toFixed(1), 'km', S.last7.map(d => st(d)), 'from your steps')}</div>
    ${card('s5 k-ov', `${head('Activity overview', '<span class="leg2"><span><i></i>This week</span><span><i class="ghost"></i>Last week</span></span>')}
      ${line([{ vals: thisW }, { vals: lastW, cls: 'ghost' }], WD.map(w => w.slice(0, 3)), { h: 170 })}
      <div class="note">${ic('activity')}<span>You checked in <b>${vThis}</b> time${vThis === 1 ? '' : 's'} this week, ${vThis === vLast ? 'the same as' : `${Math.abs(vThis - vLast)} ${better ? 'more than' : 'fewer than'}`} by this day last week.</span></div>`, 1)}
    ${card('s3 k-ins', `<img src="${photo('cardio-window')}" alt="" loading="lazy"><div><span class="tag">${ic('star')}Performance insight</span><h3>${better ? 'Consistency is your superpower' : 'Every visit counts'}</h3><p>${better ? `You are matching or beating last week. ${vThis ? 'Keep the same days and the habit sticks.' : ''}` : `Last week you came in ${vLastAll} times. One more visit this week gets you back on track.`}</p>${go('workouts', 'Keep going', 'overview', 'btn-a sm')}</div>`, 2)}
    ${card('s4 k-rings', `${head('Activity rings')}<div class="rg-row">${gauge(ringPct, { big: `${Math.round(ringPct * 100)}%`, sub: 'Today', size: 150 })}
      <ul class="rg-leg">${[['flame', 'Move', `${fmtN(k(t).kcal)} / ${S.goals.move} kcal`], ['timer', 'Exercise', `${k(t).min} / ${S.goals.exercise} min`], ['steps', 'Steps', `${fmtN(st(t))} / ${fmtN(S.goals.steps)}`]].map(([i, l, v]) => `<li>${ic(i)}<div><b>${l}</b><small>${v}</small></div></li>`).join('')}</ul></div>
      <div class="note">${ic('star')}<span>${closed ? `You hit your move and exercise goals on <b>${closed}</b> day${closed === 1 ? '' : 's'} this week.` : 'Hit your move and exercise goals on the same day to close your rings.'}</span></div>`, 3)}
    ${card('s4 k-brk', `${head('Activity breakdown', '<small class="muted">this week</small>')}${ktot ? `<ul class="brk">${[['workouts', 'Strength', kinds.strength], ['run', 'Cardio', kinds.cardio], ['leaf', 'Mobility', kinds.mobility]].map(([i, l, v]) => `<li><span class="st-ic">${ic(i)}</span><div><b>${l}</b><small>${hmTxt(v)}</small></div>${meter(v, ktot)}<em>${pct(v, ktot)}%</em></li>`).join('')}</ul>` : empty('Tick exercises in your workout to see how your time splits.', 'workouts', 'Open workout')}`, 4)}
    ${card('s4 k-heat', `${head('When you train', '<small class="muted">last 90 days</small>')}${heat(grid.map(r => r.map(v => v / gm)), slots.map(([a]) => t12(`${a}:00`).replace(':00', '')), WD.map(w => w[0]))}`, 5)}
    ${card('s4 k-rec', `${head('Recent activities', go('progress', 'View all', 'calendar'))}${recent.length ? `<ul class="rec">${recent.map(l => { const p = S.plans.get(l.plan_id); const d = p && p.days[l.day_no]; const b = logBurn(l, p, S.kg); return `<li><img src="${photo(LEVEL_PHOTO[p && p.level] || 'machines')}" alt="" loading="lazy"><div><b>${esc(d ? d.t : 'Workout')}</b><small>${esc(fmtShort(l.done_on))} · ${l.items.length}/${l.total} exercises</small></div><div class="r"><b>${fmtN(b.kcal)} kcal</b><small>${b.min} min</small></div></li>`; }).join('')}</ul>` : empty('Your finished workouts show up here.')}`, 6)}
  </div>`;
}

/* ---------------- Workouts ---------------- */
function vWorkouts(S) {
  const tab = C.ui.tab.workouts || 'overview';
  if (tab === 'plans') return `${pageHead('Workout plans', 'Pick a plan from our trainers. Tick each exercise as you finish it.')}${workoutsPanel({ plans: C.D.plans, logs: C.D.logs, ui: C.ui, money: C.money, waUnlock: C.waUnlock })}`;
  const c = S.cur; const month = C.D.logs.filter(l => mKey(l.done_on) === curMonth());
  const full = new Set(month.filter(l => l.total && l.items.length >= l.total).map(l => l.done_on)).size;
  const mins = month.reduce((t, l) => t + logBurn(l, S.plans.get(l.plan_id), S.kg).min, 0);
  let todayCard;
  if (c) {
    const d = c.plan.days[c.day]; const done = new Set(c.log ? c.log.items : []); const n = d.x.length; const k = d.x.filter((_, i) => done.has(i)).length;
    todayCard = `${head("Today's workout", `<button type="button" class="lnk" data-act="trOpen" data-id="${esc(c.plan.id)}" data-day="${c.day}">View full plan</button>`)}
      <div class="tw-h"><div><b>${esc(d.t)}</b><small>${esc(d.f || c.plan.title)}</small></div><span class="chip-a">${k} of ${n} done</span></div>
      ${(() => { const so = c.log ? logBurn(c.log, c.plan, S.kg) : { kcal: 0, min: 0 }; const all = logBurn({ plan_id: c.plan.id, day_no: c.day, items: d.x.map((_, i) => i), total: n }, c.plan, S.kg);
        return `<div class="tw-burn"><span>${ic('check')}<b>${k}</b> of ${n} exercises done</span>${meter(k, n || 1)}<small>${ic('flame')}Estimated burn: about ${fmtN(so.kcal)} of ${fmtN(all.kcal)} kcal · ${so.min} of ${all.min} min</small></div>
        <p class="tw-key"><i class="k-lit"></i>Lit on the figure: planned exercises done<i class="k-todo"></i>Still to do</p>`; })()}
      <ul class="tw">${d.x.map((x, i) => `<li class="${done.has(i) ? 'done' : ''}"><label><input type="checkbox" data-act="wpTick" data-plan="${esc(c.plan.id)}" data-day="${c.day}" data-i="${i}" data-total="${n}" ${done.has(i) ? 'checked' : ''}><span class="tw-n"><b>${esc(x.n)}</b><small>${esc(x.m || '')}</small></span><span class="tw-s">${esc(x.s)} × ${esc(x.r)}</span><span class="tw-c" aria-hidden="true">${ic('check')}</span></label>${restSeconds(x.rest) ? `<button type="button" class="tw-rest" data-rest="${restSeconds(x.rest)}" data-for="${esc(x.n)}" aria-label="Start ${esc(x.rest)} rest after ${esc(x.n)}"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>${esc(String(x.rest).replace(/\s*sec(onds?)?/i, 's'))}</button>` : ''}</li>`).join('')}</ul>`;
  } else todayCard = `${head("Today's workout")}${empty('Unlock a workout plan and today\'s session appears here, ready to tick off on the floor.', 'workouts', 'See plans', 'plans')}`;
  const plan = c && c.plan;
  const split = plan ? plan.days.map((d, i) => ({ t: d.t, done: C.D.logs.some(l => l.plan_id === plan.id && l.day_no === i && l.done_on >= S.ws), next: i === c.day })) : [];
  const weeks = Array.from({ length: 8 }, (_, i) => { const s = addDays(S.ws, -7 * (7 - i)); let n = 0; for (let k = 0; k < 7; k++) n += S.burn(addDays(s, k)).sets; return { label: i === 7 ? 'Now' : (fmtShort(s).split(' ').find(t => /^\d+$/.test(t)) || fmtShort(s)), v: n, on: i === 7 }; });
  const wNow = weeks[7].v; let wPrev = 0; for (let k = 0; k <= dow(S.t); k++) wPrev += S.burn(addDays(S.ws, k - 7)).sets;
  const share = groupShare(C.D.plans, C.D.logs, addDays(S.t, -29)); const stot = share.reduce((t, x) => t + x.v, 0);
  const recent = [...C.D.logs].sort((a, b) => b.done_on.localeCompare(a.done_on)).slice(0, 4);
  return `<div class="g">
    ${card('s6 hero hero-w', `<div class="hero-t"><span class="hi">Let's train, ${esc(C.first)}</span><h2>Workout plan <span class="hero-ic">${ic('workouts')}</span></h2><p>${plan ? esc(plan.title + (plan.summary ? '. ' + plan.summary : '')) : 'Stay consistent. Train smart. Build strength that lasts.'}</p>
      ${progress(S.today, S.wk)}<div class="sts">${stat('workouts', 'Workouts done', full, '', 'this month')}${stat('timer', 'Training time', hm(mins), '', 'this month')}${stat('check', 'Exercises', month.reduce((t, l) => t + l.items.length, 0), '', 'ticked this month')}</div></div>${S.today ? body(load(C.D.plans, C.D.logs, addDays(S.t, -6)), { today: S.today, sex: S.sex }) : `<div class="hero-img"><img src="${photo(LEVEL_PHOTO[plan && plan.level] || 'dumbbell-row', false)}" alt="" loading="lazy"></div>`}`, 0)}
    ${card('s6 k-tw', todayCard, 1)}
    ${muscleCard(S, 'me', 's12 k-fx', 2)}
    ${card('s3 k-split', `${head('Weekly split')}${split.length ? `<ul class="split">${split.map(x => `<li class="${x.done ? 'done' : ''} ${x.next ? 'next' : ''}"><i></i><span>${esc(x.t)}</span>${x.done ? ic('check') : x.next ? '<em>Next</em>' : ''}</li>`).join('')}</ul>` : empty('Your plan days appear here.')}`, 2)}
    ${card('s3 k-vol', `${head('Weekly sets', pill('8 weeks'))}<div class="big-n sm"><b>${fmtN(wNow)}</b><span>sets this week</span></div>${wPrev ? `<span class="delta ${wNow >= wPrev ? 'up' : 'dn'}">${wNow >= wPrev ? '+' : '−'}${Math.abs(pct(wNow - wPrev, wPrev))}% vs this point last week</span>` : ''}${bars(weeks, { h: 130, unit: ' sets' })}`, 3)}
    ${card('s3 k-focus', `${head('Muscle focus', pill('30 days'))}${stot ? `<div class="mac">${donut(share.map(x => ({ v: x.v, label: x.g })), { big: share.slice().sort((a, b) => b.v - a.v)[0].g, sub: 'most trained', size: 140, w: 16 })}</div><ul class="leg6">${share.map((x, k) => `<li><i class="s${k}"></i><b>${pct(x.v, stot)}%</b><span>${x.g}</span></li>`).join('')}</ul>` : empty('Your split by muscle group appears after your first ticked workout.')}`, 4)}
    ${card('s3 k-rec', `${head('Recent sessions', go('progress', 'View all', 'calendar'))}${recent.length ? `<ul class="rec sm">${recent.map(l => { const p = S.plans.get(l.plan_id); const d = p && p.days[l.day_no]; const b = logBurn(l, p, S.kg); return `<li><div><b>${esc(d ? d.t : 'Workout')}</b><small>${esc(fmtShort(l.done_on))}</small></div><div class="r"><b>${b.min} min</b><small>${fmtN(b.kcal)} kcal</small></div></li>`; }).join('')}</ul>` : empty('Finished workouts show up here.')}`, 5)}
  </div>`;
}

/* ---------------- Nutrition ---------------- */
function healthForm(S, compact = false) {
  const H = S.H; const m = S.m; const opt = (list, v) => list.map(([k, l]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${esc(l)}</option>`).join('');
  return `<form class="frm" data-form="health">
    <label>Sex<select name="sex" required><option value="">Choose</option>${opt([['male', 'Male'], ['female', 'Female']], H.sex)}</select></label>
    <label>Year of birth<input name="birth_year" type="number" min="1920" max="2020" required value="${esc(H.birth_year || '')}" inputmode="numeric"></label>
    <label>Height (cm)${Number(m.height_cm) >= 100 ? `<input value="${esc(m.height_cm)}" disabled title="Recorded by the gym">` : `<input name="height_cm" type="number" min="100" max="230" step="0.5" required value="${esc(H.height_cm || '')}" inputmode="decimal">`}</label>
    <label>Weight (kg)<input name="weight_kg" type="number" min="25" max="250" step="0.1" required value="${S.kgKnown ? esc(S.kg) : ''}" inputmode="decimal"></label>
    <label class="w2">Daily life outside the gym<select name="activity">${opt(ACTIVITY, H.activity || 'light')}</select></label>
    <label>Goal<select name="goal_kind">${opt(GOALS, H.goal_kind || 'maintain')}</select></label>
    <label>Target weight (kg)<input name="target_kg" type="number" min="25" max="250" step="0.5" value="${esc(H.target_kg || '')}" inputmode="decimal"></label>
    ${compact ? '' : `<label>Water goal (litres)<input name="water_goal" type="number" min="0.5" max="8" step="0.25" value="${(S.goals.water / 1000)}" inputmode="decimal"></label>
    <label>Steps goal<input name="step_goal" type="number" min="1000" max="50000" step="500" value="${S.goals.steps}" inputmode="numeric"></label>
    <label>Sleep goal (hours)<input name="sleep_goal" type="number" min="4" max="12" step="0.5" value="${S.goals.sleep / 60}" inputmode="decimal"></label>
    <label>Own calorie target<input name="kcal_override" type="number" min="1000" max="6000" step="10" value="${esc(H.kcal_override || '')}" placeholder="Leave empty to use ours" inputmode="numeric"></label>`}
    <div class="w-all frm-f"><button class="btn-a" type="submit">Save profile</button><small>Height and weight recorded at the gym are used first.</small></div></form>`;
}
// BMI calculator: starts from the member's height and latest weight and recalculates as they type.
// WHO adult bands; the note covers the lower cut-offs Indian guidance uses for South Asian adults.
const BMI_BANDS = [[18.5, 'Underweight', 'under'], [25, 'Healthy', 'ok'], [30, 'Overweight', 'over'], [99, 'Obese', 'high']];
function bmiOf(kg, cm) { if (!(kg > 20 && kg < 350 && cm >= 100 && cm <= 250)) return null; const v = kg / ((cm / 100) ** 2); const b = BMI_BANDS.find(([max]) => v < max); return { v: Math.round(v * 10) / 10, label: b[1], cls: b[2], lo: Math.round(18.5 * (cm / 100) ** 2), hi: Math.round(24.9 * (cm / 100) ** 2) }; }
function bmiOut(r) {
  if (!r) return '<p class="muted">Enter your height and weight to see your BMI.</p>';
  const at = Math.max(0, Math.min(100, (r.v - 15) / 25 * 100));
  return `<div class="bmi-top"><b class="bmi-v">${r.v}</b><span class="bmi-c ${r.cls}">${r.label}</span></div>
    <div class="bmi-scale" role="img" aria-label="BMI ${r.v}, ${r.label}"><i class="z under"></i><i class="z ok"></i><i class="z over"></i><i class="z high"></i><em style="--at:${at.toFixed(1)}%"></em></div>
    <div class="bmi-ax"><span>15</span><span>18.5</span><span>25</span><span>30</span><span>40</span></div>
    <p>A healthy weight for your height is about <b>${r.lo}–${r.hi} kg</b>.</p>`;
}
function bmiCard(S) {
  const cm = [S.m.height_cm, S.H.height_cm].map(Number).find(v => v >= 100 && v <= 250) || ''; const kg = S.kgKnown ? Math.round(S.kg * 10) / 10 : '';
  return `<form class="bmi" data-bmi autocomplete="off" onsubmit="return false"><div class="bmi-in"><label>Height (cm)<input name="cm" type="number" min="100" max="250" step="0.5" inputmode="decimal" value="${cm}"></label>
    <label>Weight (kg)<input name="kg" type="number" min="20" max="350" step="0.1" inputmode="decimal" value="${kg}"></label></div>
    <div class="bmi-out" aria-live="polite">${bmiOut(bmiOf(Number(kg), Number(cm)))}</div>
    <p class="muted bmi-note">BMI is a quick guide and doesn't tell muscle from fat, so strong members can read high. For South Asian adults, Indian guidelines treat 23 and over as overweight.</p></form>`;
}
document.addEventListener('input', e => { const f = e.target.closest('form[data-bmi]'); if (!f) return; f.querySelector('.bmi-out').innerHTML = bmiOut(bmiOf(Number(f.kg.value), Number(f.cm.value))); });

function calcResult(S) {
  const T = S.T; if (!T.kcal) return `<div class="mt"><p>Add your ${esc(T.missing.join(', '))} to work out your daily target.</p></div>`;
  return `<div class="calc">
    <div class="calc-big"><small>Daily target</small><b>${fmtN(T.kcal)}<i>kcal</i></b><span>${esc((GOALS.find(g => g[0] === (S.H.goal_kind || 'maintain')) || GOALS[1])[1])}${S.H.kcal_override ? ', your own number' : ''}</span></div>
    ${T.bmr ? `<dl class="calc-dl"><div><dt>Body at rest (BMR)</dt><dd>${fmtN(T.bmr)} kcal</dd></div><div><dt>Normal day without workouts</dt><dd>${fmtN(T.tdee)} kcal</dd></div><div><dt>Workouts</dt><dd>added on the day</dd></div></dl>` : ''}
    <div class="calc-m">${[['Protein', T.protein, 4], ['Carbs', T.carbs, 4], ['Fats', T.fat, 9]].map(([l, g, k], i) => `<div><i class="s${i}"></i><small>${l}</small><b>${g} g</b><span>${fmtN(g * k)} kcal</span></div>`).join('')}</div>
    <p class="muted">Worked out with the Mifflin-St Jeor formula from your age, sex, height and weight. It is an estimate. Your trainer can fine-tune it.</p></div>`;
}
function vNutrition(S) {
  const tab = C.ui.tab.nutrition || 'overview'; const d = tab === 'log' ? C.ui.day : S.t; const T = S.T;
  const list = S.food(d); const s = sumFood(list); const water = Number(S.day(d).water_ml) || 0; const score = nutritionScore(list, water, T, S.goals.water);
  if (tab === 'calc') return `${pageHead('Calorie calculator', 'Your daily calorie and macro targets, from your body and your goal.')}
    <div class="g">${card('s7', `${head('About you')}${healthForm(S, true)}`, 0)}${card('s5', `${head('Your targets')}${calcResult(S)}`, 1)}${card('s12 k-bmi', `${head('BMI calculator', '<small class="muted">body mass index</small>')}${bmiCard(S)}`, 2)}</div>`;
  if (tab === 'log') {
    const meals = MEALS.map(([k, l]) => { const rows = list.filter(f => f.meal === k); const t = sumFood(rows);
      return `<div class="fl-meal"><div class="fl-h"><b>${l}</b><span>${fmtN(t.kcal)} kcal</span></div>${rows.length ? `<ul>${rows.map(f => `<li><div><b>${esc(f.food)}</b><small>${esc(Number(f.qty))} × ${esc(f.unit || 'serving')}${f.eaten_at ? ' · ' + t12(f.eaten_at) : ''}</small></div><span>${fmtN(f.kcal)} kcal<small>P ${Math.round(f.protein)} · C ${Math.round(f.carbs)} · F ${Math.round(f.fat)}</small></span><button type="button" class="x" data-app="foodDel" data-id="${esc(f.id)}" aria-label="Remove ${esc(f.food)}">${ic('x')}</button></li>`).join('')}</ul>` : '<p class="muted">Nothing logged.</p>'}</div>`; }).join('');
    const mealNow = (() => { const h = new Date().getHours(); return h < 11 ? 'breakfast' : h < 15 ? 'lunch' : h < 18 ? 'snack' : 'dinner'; })();
    return `${pageHead('Food log', 'Log what you eat. Pick a food from the list or type your own.', dayPicker())}
    <div class="g">
      ${card('s5 k-add', `${head('Add food')}<form class="frm" data-form="food" autocomplete="off">
        <label>Meal<select name="meal">${MEALS.map(([k, l]) => `<option value="${k}" ${(C.ui.meal || mealNow) === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label>Time<input name="eaten_at" type="time" value="${d === S.t ? nowTime() : ''}"></label>
        <label class="w-all">Food<input name="food" list="foodList" required maxlength="80" placeholder="Start typing: idli, chapati, fish curry…"></label>
        <div class="w-all fa-row"><label class="fa-sw"><input type="checkbox" name="auto" ${autoFill() ? 'checked' : ''}><i aria-hidden="true"></i>Fill calories from the library</label><button type="button" class="lnk fa-reset" data-app="foodReset" hidden>Use library values</button></div>
        <datalist id="foodList">${FOODS.map(f => `<option value="${esc(f.n)}">${esc(f.unit)} · ${f.kcal} kcal</option>`).join('')}</datalist>
        <label>Servings<input name="qty" type="number" min="0.25" max="50" step="0.25" value="1" required inputmode="decimal"></label>
        <label>Serving<input name="unit" maxlength="30" placeholder="1 cup"></label>
        <label>Calories per serving<input name="kcal" type="number" min="0" max="5000" step="1" required inputmode="numeric"></label>
        <label>Protein (g)<input name="protein" type="number" min="0" max="500" step="0.1" value="0" inputmode="decimal"></label>
        <label>Carbs (g)<input name="carbs" type="number" min="0" max="800" step="0.1" value="0" inputmode="decimal"></label>
        <label>Fats (g)<input name="fat" type="number" min="0" max="400" step="0.1" value="0" inputmode="decimal"></label>
        <p class="w-all fa-tot" aria-live="polite"></p>
        <div class="w-all frm-f"><button class="btn-a" type="submit">Add to ${d === S.t ? 'today' : esc(fmtShort(d))}</button><small>Library values are typical home portions. Change any number if yours differ.</small></div></form>`, 0)}
      ${card('s7 k-fl', `${head(`Day total ${fmtN(s.kcal)} kcal${dv('kcal', s.kcal, 'kcal')}`, T.kcal ? `<small class="muted">target ${fmtN(T.kcal)}</small>` : '')}<div class="fl-mac">${[['Protein', s.p, T.protein], ['Carbs', s.c, T.carbs], ['Fats', s.f, T.fat]].map(([l, v, of], i) => `<div><small>${l}</small><b>${Math.round(v)}<i> / ${of || '—'} g</i></b>${meter(v, of || 1, 's' + i)}</div>`).join('')}</div>${meals}`, 1)}
    </div>`;
  }
  const meals = MEALS.map(([k, l, dt], i) => { const rows = list.filter(f => f.meal === k); const t = sumFood(rows); const at = rows.map(r => r.eaten_at).filter(Boolean).sort()[0];
    return `<li class="${rows.length ? 'done' : ''}"><button type="button" data-nav="nutrition" data-tab="log" data-meal="${k}"><span class="ml-ic s${i}">${ic(['sun', 'nutrition', 'leaf', 'sleep'][i])}</span><div><b>${l}</b><small>${rows.length ? esc(rows.slice(0, 2).map(r => r.food).join(', ') + (rows.length > 2 ? ` +${rows.length - 2}` : '')) : 'Not logged yet'}</small></div><em>${rows.length ? `${fmtN(t.kcal)} kcal` : t12(at || dt)}</em><span class="tk">${rows.length ? ic('check') : ic('plus')}</span></button></li>`; }).join('');
  const glasses = Math.max(4, Math.round(S.goals.water / 250)); const filled = Math.floor(water / 250);
  const wk = S.week.map(x => ({ label: WD[dow(x)].slice(0, 3), v: sumFood(S.food(x)).kcal, on: x === S.t })); const wkTot = wk.reduce((t, x) => t + x.v, 0); const lwTot = S.lastWeek.slice(0, dow(S.t) + 1).reduce((t, x) => t + sumFood(S.food(x)).kcal, 0);
  const remP = (T.protein || 0) - s.p;
  const picks = FOODS.filter(f => (remP > 15 ? /p/.test(f.tag) && f.p / f.kcal > 0.06 : /f/.test(f.tag))).sort((a, b) => (remP > 15 ? b.p / b.kcal - a.p / a.kcal : a.kcal - b.kcal)).slice(0, 4);
  const eatenBurn = S.burn(S.t).kcal; const left = T.kcal ? T.kcal - s.kcal + eatenBurn : null;
  return `<div class="g">
    ${card('s7 hero hero-n', `<div class="hero-t"><span class="hi">Good choices, ${esc(C.first)}</span><h2>Nutrition overview <span class="hero-ic">${ic('leaf')}</span></h2><p>Fuel your body. Nourish your goals. Eat smart, feel strong, perform better.</p>
      <div class="sts">${stat('flame', 'Daily calories', fmtN(s.kcal) + dv('kcal', s.kcal, 'kcal'), 'kcal', T.kcal ? `${pct(s.kcal, T.kcal)}% of goal` : 'set a target')}${stat('drop', 'Water intake', (water / 1000).toFixed(1), 'L', `${pct(water, S.goals.water)}% of goal`)}${stat('star', 'Nutrition score', score == null ? '—' : score, score == null ? '' : '/100', score == null ? 'log a meal' : score >= 80 ? 'Great' : score >= 60 ? 'Good' : 'Room to improve')}</div></div>
      <div class="hero-img food"><img src="/media/food/bowl.webp" alt="" loading="lazy" onerror="this.remove()"></div>`, 0)}
    ${card('s5 k-macro wide', `${head('Calories & macros', pill('Today'))}<div class="mac-row">${donut([{ v: s.c * 4, label: 'Carbs' }, { v: s.p * 4, label: 'Protein' }, { v: s.f * 9, label: 'Fats' }], { big: fmtN(s.kcal), sub: 'kcal', size: 160 })}
      <ul class="leg-v">${[['Carbs', s.c, 4], ['Protein', s.p, 4], ['Fats', s.f, 9]].map(([l, g, k], i) => `<li><i class="s${i}"></i><div><b>${l}</b><small>${fmtN(g * k)} kcal · ${Math.round(g)} g</small></div><em>${pct(g * k, s.kcal)}%</em></li>`).join('')}</ul></div>`, 1)}
    ${card('s4 k-meals', `${head("Today's meals", go('nutrition', 'Food log', 'log'))}<ul class="meals">${meals}</ul>`, 2)}
    ${card('s4 k-water', `${head(`${ic('drop')} Hydration`, pill('Today'))}<div class="ring-c">${gauge(water / S.goals.water, { big: `${(water / 1000).toFixed(1)} L`, sub: `of ${(S.goals.water / 1000).toFixed(1)} L`, size: 150 })}</div>
      <div class="cups" aria-label="${filled} of ${glasses} glasses">${Array.from({ length: glasses }, (_, i) => `<i class="${i < filled ? 'on' : ''}"></i>`).join('')}</div>
      <div class="wbtn"><button type="button" class="btn-g sm" data-app="water" data-v="-250" ${water ? '' : 'disabled'} aria-label="Remove a glass">${ic('minus')}</button><button type="button" class="btn-a sm" data-app="water" data-v="250">${ic('plus')}250 ml</button><button type="button" class="btn-g sm" data-app="water" data-v="500">${ic('plus')}500 ml</button></div>`, 3)}
    ${card('s4 k-wk', `${head('Weekly calorie intake', pill('Week'))}<div class="big-n sm"><b>${fmtN(wkTot)}</b><span>kcal</span>${lwTot ? `<span class="delta">${wkTot >= lwTot ? '+' : '−'}${Math.abs(pct(wkTot - lwTot, lwTot))}% vs this point last week</span>` : ''}</div>${bars(wk, { h: 140, target: T.kcal || null, unit: ' kcal' })}`, 4)}
    ${card('s4 k-bal', `${head('Macro balance', pill('Today'))}${T.kcal ? `<ul class="bal">${[['Protein', s.p, T.protein], ['Carbs', s.c, T.carbs], ['Fats', s.f, T.fat]].map(([l, v, of], i) => `<li><div><b>${l}</b><small>${Math.round(v)} of ${of} g${l === 'Protein' ? dv(l, v, 'g protein') : ''}</small></div>${meter(v, of, 's' + i)}</li>`).join('')}</ul>` : empty(`Add your ${T.missing.join(', ')} to get macro targets.`, 'nutrition', 'Open calculator', 'calc')}`, 5)}
    ${card('s4 k-sum2', `${head('Calories summary', pill('Today'))}${T.kcal ? `<div class="sum-big ctr"><b>${fmtN(kcalState(left)[1])}</b><span>${Math.round(left) === 0 ? kcalState(left)[0] : `kcal ${kcalState(left)[0]}`}</span></div>${kcalBar(s.kcal, T.kcal + eatenBurn)}<dl class="eq"><div><dt>Target</dt><dd>${fmtN(T.kcal)}</dd></div><div><dt>Eaten</dt><dd>− ${fmtN(s.kcal)}</dd></div><div><dt>Burnt in workouts</dt><dd>+ ${fmtN(eatenBurn)}</dd></div></dl>` : empty('Set up the calorie calculator first.', 'nutrition', 'Open calculator', 'calc')}`, 6)}
    ${card('s4 k-pick', `${head('Healthy choices for you')}<p class="muted">${remP > 15 ? `${Math.round(remP)} g of protein to go today. Local foods that help:` : 'Light, fresh picks for the rest of the day:'}</p><ul class="picks">${picks.map(f => `<li><div><b>${esc(f.n)}</b><small>${esc(f.unit)} · ${f.kcal} kcal · ${f.p} g protein</small></div><button type="button" class="btn-g sm" data-app="quick" data-food="${esc(f.n)}" aria-label="Add ${esc(f.n)} as a snack">${ic('plus')}Add</button></li>`).join('')}</ul>`, 7)}
  </div>`;
}

/* ---------------- Sleep ---------------- */
function vSleep(S) {
  const nights = S.last7.map(d => S.day(d)); const logged = nights.filter(n => n.sleep_min);
  const avg = logged.length ? logged.reduce((t, n) => t + n.sleep_min, 0) / logged.length : 0;
  const sc = n => n && n.sleep_min ? Math.round(Math.min(1, n.sleep_min / S.goals.sleep) * 70 + (n.sleep_quality || 3) / 5 * 30) : null;
  const scores = nights.map(sc).filter(v => v != null); const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const tm = key => { const v = logged.map(n => n[key]).filter(Boolean).map(t => { const [h, m] = t.split(':').map(Number); let x = h * 60 + m; if (key === 'bed_time' && x < 720) x += 1440; return x; }); if (!v.length) return null; const a = Math.round(v.reduce((p, q) => p + q, 0) / v.length) % 1440; return `${String(Math.floor(a / 60)).padStart(2, '0')}:${String(a % 60).padStart(2, '0')}`; };
  const last = [...S.last7].reverse().find(d => S.day(d).sleep_min); const L = last ? S.day(last) : {};
  const qual = ['', 'Poor', 'Fair', 'Okay', 'Good', 'Great'];
  const bed = tm('bed_time'), wake = tm('wake_time');
  const spread = (() => { const v = logged.map(n => n.bed_time).filter(Boolean).map(t => { const [h, m] = t.split(':').map(Number); let x = h * 60 + m; if (x < 720) x += 1440; return x; }); return v.length > 1 ? Math.max(...v) - Math.min(...v) : null; })();
  return `<div class="g">
    ${card('s5 hero hero-s', `<div class="hero-t"><span class="hi">${greet()}, ${esc(C.first)}</span><h2>Sleep overview <span class="hero-ic">${ic('sleep')}</span></h2><p>Rest well. Recover better. Quality sleep fuels your progress.</p>
      <div class="sts">${stat('sleep', 'Avg sleep', avg ? hm(avg) : '—', '', 'last 7 nights')}${stat('star', 'Sleep score', avgScore ?? '—', avgScore == null ? '' : '/100', avgScore == null ? 'log a night' : avgScore >= 80 ? 'Good' : 'Fair')}${stat('target', 'Goal', S.goals.sleep / 60, 'h', 'a night')}</div></div>`, 0)}
    <div class="s7 sl4" style="--i:1">
      ${[['sleep', 'Sleep duration', L.sleep_min ? hm(L.sleep_min) : '—', L.sleep_min ? (last === S.t ? 'last night' : fmtShort(last)) : 'no nights yet', mini(nights.map(n => n.sleep_min || 0))],
        ['star', 'Sleep score', sc(L) ?? '—', L.sleep_quality ? `felt ${qual[L.sleep_quality].toLowerCase()}` : 'duration and how you felt', mini(nights.map(n => sc(n) || 0))],
        ['bed', 'Bedtime', bed ? t12(bed) : '—', spread != null ? `varies by ${hmTxt(spread)}` : 'average', ''],
        ['sun', 'Wake time', wake ? t12(wake) : '—', 'average', '']].map(([i, l, v, n, ch]) => `<div class="c sm"><div class="ch"><h3>${ic(i)} ${l}</h3></div><b class="v">${v}</b><small class="muted">${esc(n)}</small>${ch}</div>`).join('')}</div>
    ${card('s7 k-slw', `${head('Sleep this week', `<small class="muted">goal ${S.goals.sleep / 60} h</small>`)}${logged.length ? bars(S.last7.map(d => ({ label: WD[dow(d)].slice(0, 3), v: (S.day(d).sleep_min || 0) / 60, on: d === last })), { h: 270, target: S.goals.sleep / 60, fmt: v => v.toFixed(1), unit: ' h' }) : empty('Log your first night with the form and your week fills in here.')}`, 2)}
    ${card('s5 k-sll', `${head('Log a night')}<form class="frm" data-form="sleep">
      <label class="w-all">Morning of<input name="day" type="date" max="${S.t}" value="${S.t}" required></label>
      <label>Went to bed<input name="bed_time" type="time" value="${esc((S.day(S.t).bed_time || '22:30').slice(0, 5))}" required></label>
      <label>Woke up<input name="wake_time" type="time" value="${esc((S.day(S.t).wake_time || '06:00').slice(0, 5))}" required></label>
      <fieldset class="w-all qual"><legend>How did you feel?</legend>${qual.slice(1).map((l, i) => `<label><input type="radio" name="sleep_quality" value="${i + 1}" ${Number(S.day(S.t).sleep_quality || 4) === i + 1 ? 'checked' : ''}><span>${l}</span></label>`).join('')}</fieldset>
      <div class="w-all frm-f"><button class="btn-a" type="submit">Save night</button></div></form>`, 3)}
  </div>`;
}

/* ---------------- Health ---------------- */
function healthAreas(S) {
  const days = S.last7; const out = [];
  const v = days.filter(d => S.visits.has(d)).length; out.push({ k: 'training', l: 'Training', icon: 'workouts', v: Math.min(1, v / S.goals.days), txt: `${v} visit${v === 1 ? '' : 's'} in 7 days`, tip: 'Book your next sessions for the week, even short ones count.', page: 'workouts' });
  const sl = days.map(d => S.day(d).sleep_min).filter(Boolean); if (sl.length) out.push({ k: 'sleep', l: 'Sleep', icon: 'sleep', v: Math.min(1, sl.reduce((a, b) => a + b, 0) / sl.length / S.goals.sleep), txt: `${hmTxt(sl.reduce((a, b) => a + b, 0) / sl.length)} a night`, tip: 'A fixed bedtime helps more than a long lie-in.', page: 'sleep' });
  const wa = days.map(d => S.day(d).water_ml).filter(Boolean); if (wa.length) out.push({ k: 'water', l: 'Hydration', icon: 'drop', v: Math.min(1, wa.reduce((a, b) => a + b, 0) / wa.length / S.goals.water), txt: `${(wa.reduce((a, b) => a + b, 0) / wa.length / 1000).toFixed(1)} L a day`, tip: 'Keep a bottle at your desk and finish one before lunch.', page: 'nutrition' });
  const ns = days.map(d => nutritionScore(S.food(d), S.day(d).water_ml, S.T, S.goals.water)).filter(v => v != null); if (ns.length) out.push({ k: 'food', l: 'Eating', icon: 'leaf', v: ns.reduce((a, b) => a + b, 0) / ns.length / 100, txt: `Nutrition score ${Math.round(ns.reduce((a, b) => a + b, 0) / ns.length)}`, tip: 'Add a protein food to every meal: egg, dal, curd, fish or chicken.', page: 'nutrition' });
  const st = days.map(d => S.day(d).steps).filter(Boolean); if (st.length) out.push({ k: 'steps', l: 'Daily steps', icon: 'steps', v: Math.min(1, st.reduce((a, b) => a + b, 0) / st.length / S.goals.steps), txt: `${fmtN(st.reduce((a, b) => a + b, 0) / st.length)} a day`, tip: 'A 10-minute walk after dinner adds about 1,200 steps.', page: 'activity' });
  return out;
}
const TIPS = ['Start your day with a glass of water before tea or coffee.', 'Fill half your plate with vegetables at lunch and dinner.', 'Warm up for 5 minutes before lifting. It protects your joints.', 'Swap one fried snack a day for fruit or roasted chana.', 'Put your phone away 30 minutes before bed.', 'Walk for 10 minutes after your biggest meal.', 'Rest days help muscles grow. Take at least one a week.'];
function vHealth(S) {
  const areas = healthAreas(S); const score = Math.round(areas.reduce((t, a) => t + a.v, 0) / areas.length * 100);
  const focus = [...areas].sort((a, b) => a.v - b.v).slice(0, 3);
  const water = Number(S.day(S.t).water_ml) || 0;
  const ess = [['drop', 'Hydration', `${(water / 1000).toFixed(1)} / ${(S.goals.water / 1000).toFixed(1)} L`, water, S.goals.water, `<div class="ess-q"><button type="button" class="btn-g sm" data-app="water" data-v="250">${ic('plus')}250 ml</button></div>`],
    ['sleep', 'Sleep', S.day(S.t).sleep_min ? `${hmTxt(S.day(S.t).sleep_min)} / ${S.goals.sleep / 60}h` : `— / ${S.goals.sleep / 60}h`, S.day(S.t).sleep_min || 0, S.goals.sleep, `<div class="ess-q">${go('sleep', 'Log sleep', '', 'btn-g sm')}</div>`],
    ['steps', 'Steps', `${fmtN(S.day(S.t).steps || 0)} / ${fmtN(S.goals.steps)}`, Number(S.day(S.t).steps) || 0, S.goals.steps, `<div class="ess-q">${go('activity', 'Add steps', '', 'btn-g sm')}</div>`],
    ['workouts', 'Workouts', `${S.week.filter(d => S.visits.has(d)).length} / ${S.goals.days} days`, S.week.filter(d => S.visits.has(d)).length, S.goals.days, `<div class="ess-q">${go('workouts', 'Today\'s plan', '', 'btn-g sm')}</div>`]];
  const tipStart = new Date().getDate() % TIPS.length;
  return `${pageHead('Health', 'How ready your body is today, what it needs, and where to put your effort.', go('progress', 'Log a reading', 'overview', 'btn-g'))}
  <div class="g">
    ${card('s4 k-hs', `${head('Your health score')}<div class="ring-c">${gauge(score / 100, { big: String(score), sub: '/100', size: 150 })}</div><b class="hs-l">${score >= 80 ? 'Great' : score >= 60 ? 'Good' : score >= 40 ? 'Getting there' : 'Needs attention'}</b><p class="muted ctr">From your last 7 days of ${esc(areas.map(a => a.l.toLowerCase()).join(', '))}.</p>`, 0)}
    ${readyCard(S, 1)}
    ${maintCard(S, 2)}
    ${recoveryCard(S, 3)}
    ${card('s4 k-fo', `${head('Focus on what matters')}<ul class="fo">${focus.map(a => `<li><button type="button" data-nav="${a.page}"><span class="st-ic">${ic(a.icon)}</span><div><b>${a.v >= 0.9 ? `Keep up your ${a.l.toLowerCase()}` : `Improve your ${a.l.toLowerCase()}`}</b><small>${esc(a.txt)}. ${esc(a.tip)}</small></div>${ic('chev')}</button></li>`).join('')}</ul>`, 4)}
    ${card('s8 k-ess', `${head('Daily health essentials', pill('Today'))}<div class="ess">${ess.map(([i, l, txt, v, of, q]) => `<div><span class="ess-ic">${ic(i)}</span><b>${l}</b><small>${txt}</small>${meter(v, of)}${q}</div>`).join('')}</div>`, 5)}
    ${card('s4 k-tips', `${head('Health tips')}<ul class="tips">${[0, 1, 2].map(k => `<li>${ic('leaf')}<p>${esc(TIPS[(tipStart + k) % TIPS.length])}</p></li>`).join('')}</ul>`, 6)}
  </div>`;
}

// Ready to train: last night's sleep, the last two days' training and how many days in a row the member came in.
function readyCard(S, i) {
  const y = addDays(S.t, -1); const sl = Number(S.day(S.t).sleep_min) || Number(S.day(y).sleep_min) || 0;
  const loadMin = S.burn(S.t).min + S.burn(y).min; let run = 0; for (let d = S.t; S.visits.has(d) && run < 14; d = addDays(d, -1)) run++;
  const fSleep = sl ? Math.min(1, sl / S.goals.sleep) : 0.75; const fLoad = Math.max(0, 1 - Math.max(0, loadMin - 60) / 120); const fRun = run >= 5 ? 0.35 : run >= 3 ? 0.7 : 1;
  const r = Math.round((fSleep * 0.45 + fLoad * 0.35 + fRun * 0.2) * 100);
  const [word, cls, adv] = r >= 75 ? ['Go hard', 'hi', 'Your body is fresh. A good day for heavy lifts or a personal best.'] : r >= 55 ? ['Train steady', 'mid', 'Train as planned but keep the last set or two in reserve.'] : ['Take it easy', 'lo', 'Choose mobility, a walk or a light session, and sleep early tonight.'];
  const rows = [['bed', 'Sleep', sl ? `${hmTxt(sl)} last night` : 'Not logged, counted as average', fSleep], ['flame', 'Recent training', loadMin ? `${Math.round(loadMin)} min in 2 days` : 'Rested for 2 days', fLoad], ['calendar', 'Days in a row', run ? `${run} day${run === 1 ? '' : 's'} at the studio` : 'Not in yet today', fRun]];
  return card('s4 k-ready', `${head('Ready to train?', pill('Today'))}<div class="rd rd-${cls}"><div class="rd-top"><b style="--v:${(r / 100).toFixed(2)}">${r}</b><div><strong>${word}</strong><small>${esc(adv)}</small></div></div>
    <ul>${rows.map(([icn, l, txt, f]) => `<li><span class="st-ic">${ic(icn)}</span><div><b>${l}</b><small>${esc(txt)}</small></div>${meter(Math.round(f * 100), 100)}</li>`).join('')}</ul></div>`, i);
}

// Calorie maintenance: what keeps the member's weight steady, their target, and what they've actually eaten.
function maintCard(S, i) {
  const T = S.T; if (!T.tdee) return card('s4 k-maint', `${head('Calorie maintenance')}${empty(`Add your ${(T.missing || []).join(', ') || 'details'} to see the calories that keep your weight steady.`, 'settings', 'Open settings')}`, i);
  const days = S.last7.filter(d => S.food(d).length >= 2); const avg = days.length ? days.reduce((t, d) => t + S.food(d).reduce((a, f) => a + (Number(f.kcal) || 0), 0), 0) / days.length : null;
  const lo = Math.min(T.kcal, T.tdee, avg || T.kcal) * 0.85, hi = Math.max(T.kcal, T.tdee, avg || T.tdee) * 1.1; const at = v => ((v - lo) / (hi - lo) * 100).toFixed(1);
  const diff = avg != null ? Math.round(avg - T.tdee) : null; const kgWk = diff != null ? Math.round(Math.abs(diff) * 7 / 7700 * 10) / 10 : 0;
  const msg = diff == null ? 'Log your meals for a few days to compare what you eat with what you need.' : Math.abs(diff) < 100 ? 'You are eating at maintenance. Your weight should hold steady.'
    : diff < 0 ? `You eat about ${fmtN(-diff)} kcal a day below maintenance: roughly ${kgWk} kg a week down.` : `You eat about ${fmtN(diff)} kcal a day above maintenance: roughly ${kgWk} kg a week up.`;
  const goal = (GOALS.find(g => g[0] === S.H.goal_kind) || GOALS[1])[1];
  return card('s4 k-maint', `${head('Calorie maintenance', pill('7 days'))}<div class="mt-n"><div><small>Maintenance</small><b>${fmtN(T.tdee)}<i> kcal</i></b></div><div><small>Your target</small><b>${fmtN(T.kcal)}<i> kcal</i></b><em>${esc(goal)}</em></div></div>
    <div class="mt-scale" role="img" aria-label="Maintenance ${T.tdee} kcal, target ${T.kcal} kcal${avg ? `, you average ${Math.round(avg)} kcal` : ''}"><i class="mt-tg" style="left:${at(T.kcal)}%"></i><i class="mt-mn" style="left:${at(T.tdee)}%"></i>${avg ? `<i class="mt-you" style="left:${at(avg)}%"><span>You ${fmtN(avg)}</span></i>` : ''}</div>
    <div class="mt-leg"><span><i class="mt-tg"></i>Target</span><span><i class="mt-mn"></i>Maintenance</span>${avg ? '<span><i class="mt-you"></i>Your average</span>' : ''}</div><p class="muted">${esc(msg)}</p>`, i);
}

// Muscle recovery: hours since each group was last trained (a group needs about 48 to 72 hours).
const REC_GROUPS = [['Chest', ['chest']], ['Shoulders', ['shoulders']], ['Arms', ['biceps', 'triceps', 'forearms']], ['Back', ['back']], ['Core', ['core']], ['Legs', ['quads', 'hamstrings', 'glutes', 'calves']]];
function recoveryCard(S, i) {
  const last = {}; const byId = C.D.plans.reduce((m, p) => m.set(p.id, p), new Map());
  for (const l of C.D.logs) { if (!(l.items || []).length) continue; const p = byId.get(l.plan_id); const day = p && p.days && p.days[l.day_no]; if (!day) continue;
    for (const k of musclesFor(day)) if (!last[k] || l.done_on > last[k]) last[k] = l.done_on; }
  const ago = d => d ? Math.round((parse(S.t) - parse(d)) / 864e5) : null;
  const rows = REC_GROUPS.map(([g, ks]) => { const d = ks.map(k => last[k]).filter(Boolean).sort().pop(); const n = ago(d);
    const st = n == null ? ['ready', 'Ready', 'Not trained lately'] : n === 0 ? ['fresh', 'Just trained', 'Trained today'] : n === 1 ? ['rec', 'Recovering', 'Trained yesterday'] : n === 2 ? ['near', 'Almost ready', '2 days ago'] : ['ready', 'Ready', `${n} days ago`];
    return { g, n, st }; });
  const ready = rows.filter(r => r.st[0] === 'ready').map(r => r.g); const rest = rows.filter(r => r.st[0] === 'fresh' || r.st[0] === 'rec').map(r => r.g);
  const m = {}; for (const [k, d] of Object.entries(last)) { const n = ago(d); if (n != null && n <= 2) m[k] = 3 - n; }
  const tip = ready.length ? `Ready today: ${ready.join(', ')}.${rest.length ? ` Give ${rest.join(' and ')} another day.` : ''}` : 'Everything is still recovering. A light day or mobility work fits best.';
  return card('s8 k-rec', `${head('Muscle recovery', '<small class="muted">48 to 72 hours between hard sessions</small>')}<div class="mr">${body(m, { sex: S.sex })}
    <div><ul class="mr-l">${rows.map(r => `<li class="rc-${r.st[0]}"><b>${r.g}</b><span>${r.st[1]}</span><small>${r.st[2]}</small></li>`).join('')}</ul><p class="mr-tip">${ic('bolt')}${esc(tip)}</p></div></div>`, i);
}

/* ---------------- Progress ---------------- */
function vProgress(S) {
  const tab = C.ui.tab.progress || 'overview';
  if (tab === 'calendar') return `${pageHead('Visits and workouts', 'Every check-in and every workout you ticked, month by month.')}<div class="g"><div class="s12 legacy" style="--i:0">${C.V.calendar}</div></div>`;
  const thisW = S.week.map(d => d > S.t ? null : S.burn(d).min); const lastW = S.lastWeek.map(d => S.burn(d).min);
  const lwSoFar = S.lastWeek.slice(0, dow(S.t) + 1);
  const wN = S.week.filter(d => S.fullDay(d)).length, wL = lwSoFar.filter(d => S.fullDay(d)).length;
  const mN = S.week.reduce((t, d) => t + S.burn(d).min, 0), mL = lwSoFar.reduce((t, d) => t + S.burn(d).min, 0);
  // Body readings: the member's own logs plus weights recorded by the gym.
  const series = key => { const pts = S.X.daily.filter(r => r[key]).map(r => ({ d: r.day, v: Number(r[key]) }));
    if (key === 'weight_kg') for (const h of C.D.history) { const c = h.changes && h.changes.weight_kg; if (c && c[1] != null) pts.push({ d: String(h.changed_at).slice(0, 10), v: Number(c[1]) }); }
    return pts.sort((a, b) => a.d.localeCompare(b.d)); };
  const ht = [S.m.height_cm, S.H.height_cm].map(Number).find(v => v >= 100 && v <= 250);
  const metrics = [['scale', 'Weight', 'weight_kg', 'kg'], ['target', 'Waist', 'waist_cm', 'cm'], ['flame', 'Body fat', 'body_fat', '%']].map(([i, l, k, u]) => { const s = series(k); const last = s[s.length - 1]; const first = s.find(p => p.d >= addDays(S.t, -30)) || s[0];
    return { i, l, u, last, d: last && first && last !== first ? Math.round((last.v - first.v) * 10) / 10 : null, s }; });
  const w = metrics[0].last; const bmiV = w && ht ? Math.round(w.v / ((ht / 100) ** 2) * 10) / 10 : null;
  const share = groupShare(C.D.plans, C.D.logs, addDays(S.t, -29)); const stot = share.reduce((t, x) => t + x.v, 0);
  const goalKg = Number(S.H.target_kg);
  return `${pageHead('Progress', 'Track your journey and see how far you have come.', `<button type="button" class="btn-g" data-app="bodyForm">${ic('plus')}Log a reading</button>`)}
  ${C.ui.bodyForm ? `<div class="g">${card('s12 k-body', `${head('Log a body reading', `<button type="button" class="lnk" data-app="bodyForm">Close</button>`)}<form class="frm row" data-form="body">
    <label>Date<input name="day" type="date" max="${S.t}" value="${S.t}" required></label><label>Weight (kg)<input name="weight_kg" type="number" min="20" max="300" step="0.1" inputmode="decimal"></label>
    <label>Waist (cm)<input name="waist_cm" type="number" min="30" max="250" step="0.5" inputmode="decimal"></label><label>Body fat (%)<input name="body_fat" type="number" min="2" max="70" step="0.1" inputmode="decimal"></label>
    <div class="frm-f"><button class="btn-a" type="submit">Save reading</button></div></form>`, 0)}</div>` : ''}
  <div class="g">
    ${card('s8 k-perf', `${head('Performance overview', pill('Week'))}<div class="perf"><div>${stat('workouts', 'Workouts', wN, '', `${wN - wL >= 0 ? '+' : '−'}${Math.abs(wN - wL)} vs this point last week`)}${stat('timer', 'Training time', hm(mN), '', `${mN - mL >= 0 ? '+' : '−'}${hmTxt(Math.abs(mN - mL))} vs this point last week`)}
      <div class="cmp" role="img" aria-label="${wN} workouts this week, ${wL} by this day last week">${[['This week', wN, ''], ['By this day last week', wL, 'ghost']].map(([l, v, c]) => `<div class="${c}"><small>${l}</small>${meter(v, Math.max(wN, wL, S.goals.days, 1), c)}<em>${v}</em></div>`).join('')}</div></div>
      <div class="perf-c">${line([{ vals: thisW }, { vals: lastW, cls: 'ghost' }], WD.map(x => x.slice(0, 3)), { h: 190, fmt: v => `${Math.round(v)} min` })}<div class="leg2"><span><i></i>This week</span><span><i class="ghost"></i>Last week</span></div></div></div>`, 1)}
    ${card('s4 k-map', `${head('Muscles trained', pill('30 days'))}${body(load(C.D.plans, C.D.logs, addDays(S.t, -29)), { sex: S.sex })}`, 2)}
    ${muscleCard(S, 'me', 's12 k-fx', 2)}
    ${card('s6 k-bm', `${head('Body metrics', '<small class="muted">change in 30 days</small>')}<ul class="bm">${metrics.map(x => `<li><span class="st-ic">${ic(x.i)}</span><b>${x.l}</b><span class="v">${x.last ? `${x.last.v}<i> ${x.u}</i>` : '—'}</span><span class="dlt ${x.d == null ? '' : x.d <= 0 ? 'dn' : 'up'}">${x.d == null ? '' : `${x.d > 0 ? '+' : '−'}${Math.abs(x.d)} ${x.u}`}</span><span class="spark">${x.s.length > 1 ? spark(x.s.slice(-12).map(p => p.v)) : ''}</span></li>`).join('')}
      <li><span class="st-ic">${ic('user')}</span><b>BMI</b><span class="v">${bmiV ?? '—'}</span><span class="dlt">${bmiV ? (bmiV < 18.5 ? 'Under' : bmiV < 25 ? 'Healthy' : bmiV < 30 ? 'Over' : 'High') : ''}</span><span></span></li></ul>
      ${goalKg && w ? (() => { const start = metrics[0].s[0].v; const togo = Math.round(Math.abs(w.v - goalKg) * 10) / 10; const span = Math.abs(start - goalKg) || 1;
        return `<div class="goal"><small>From ${start} kg to ${goalKg} kg</small>${meter(Math.max(0, span - Math.abs(w.v - goalKg)), span)}<span>${togo ? `${togo} kg to go` : 'Target reached'}</span></div>`; })() : ''}`, 3)}
    ${card('s6 k-cat', `${head('Progress by category', pill('30 days'))}${stot ? `<div class="mac-row">${donut(share.map(x => ({ v: x.v, label: x.g })), { big: `${share.filter(x => x.v).length}/6`, sub: 'groups', size: 160 })}<ul class="leg-v">${share.map((x, i) => `<li><i class="s${i}"></i><div><b>${x.g}</b><small>${x.v} exercises</small></div><em>${pct(x.v, stot)}%</em></li>`).join('')}</ul></div>` : empty('Tick exercises in your plan to see which muscle groups you work most.', 'workouts', 'Open workouts')}`, 4)}
    <div class="s12 legacy" style="--i:5">${C.V.weight}</div>
  </div>`;
}


// Weekly overview card: figure behind frosted tiles, numbers from standard training formulas (see fitcard.js).
const muscleCard = (S, id, cls, i) => card(cls, fitCard({ id, sex: S.sex, who: 'you', s: weekStats(C.D.plans, C.D.logs, { plan: S.cur && S.cur.plan, today: S.t, kg: S.kg }) }), i);

/* ---------------- Community ---------------- */
function vCommunity(S) {
  const cs = S.X.community; const dl = (a, b) => { if (!b) return ''; const d = pct(a - b, b); return d ? `${d > 0 ? '+' : '−'}${Math.abs(d)}% vs the 7 days before` : ''; };
  const month = curMonth(); const vm = C.D.visits.filter(v => mKey(v.visit_date) === month).length;
  const waterDays = S.week.filter(d => (S.day(d).water_ml || 0) >= S.goals.water).length; const mealDays = S.week.filter(d => new Set(S.food(d).map(f => f.meal)).size >= 3).length; const fullW = S.week.filter(d => S.fullDay(d)).length;
  const ch = [['check', `16 visits in ${new Date().toLocaleDateString('en-IN', { month: 'long' })}`, vm, 16, 'visits'], ['workouts', '3 full workouts this week', fullW, 3, 'workouts'], ['drop', 'Water goal on 5 days this week', waterDays, 5, 'days'], ['leaf', 'Log 3 meals a day, 4 days this week', mealDays, 4, 'days']];
  const plans = (cs && cs.plans) || C.D.plans.map(p => ({ id: p.id, title: p.title, level: p.level, n: null }));
  // XP: the server's numbers when the board is on, else the same rules worked out here.
  const B = S.X.board; const src = { visits: C.D.visits, logs: C.D.logs, food: S.X.food, kcalTarget: S.T.kcal || null };
  const parts = (B && B.me && B.me.parts) || partsSince(src, addDays(S.t, -29)); const monthXp = B && B.me ? B.me.xp : xpOf(parts);
  const total = B && B.total != null ? B.total : xpOf(partsSince(src, '2024-01-01')); const L = levelOf(total, S.sex);
  return `${pageHead('Community', 'Level up by showing up. Every check-in, workout and well-planned meal counts.')}
  <div class="g">
    ${card('s8 k-lvl', `<div class="lv"><div class="lv-hero"><img src="/media/wall/${L.art}-m.webp" alt="" decoding="async"><div class="lv-txt"><small>Level ${L.n} of 8</small><h2>${esc(L.name)}</h2>
      <b class="lv-xp">${fmtN(total)}<i> XP</i></b><div class="lv-bar" style="--p:${L.p.toFixed(3)}" role="img" aria-label="${L.next ? `${L.toGo} XP to ${L.next.name}` : 'Top level reached'}"><i></i></div>
      <span>${L.next ? `${fmtN(L.toGo)} XP to <b>${esc(L.next.name)}</b>` : 'Top level reached. Respect.'}</span></div></div>
      <ol class="lv-ladder">${L.all.map(x => `<li class="${x.n < L.n ? 'got' : x.n === L.n ? 'now' : 'locked'}" title="${esc(x.name)}: ${fmtN(x.at)} XP"><span class="lv-th"><img src="/media/wall/${x.art}-m.webp" alt="" loading="lazy" decoding="async">${x.n > L.n ? ic('lock') : ''}</span><b>${esc(x.name)}</b><small>${x.at ? `${fmtN(x.at)} XP` : 'Start'}</small></li>`).join('')}</ol></div>`, 0)}
    ${card('s4 k-board', `${head('Top members', pill('30 days'))}${boardList(B, S, monthXp)}`, 1)}
    ${card('s4 k-earn', `${head('Your XP', `<small class="muted">${fmtN(monthXp)} in 30 days</small>`)}<ul class="earn">${RULES.map(([k, icn, l, pts]) => `<li class="${parts[k] ? '' : 'zero'}"><span class="st-ic">${ic(icn)}</span><div><b>${esc(l)}</b><small>${pts} XP each</small></div><em>${parts[k] || 0} × ${pts}</em><strong>${fmtN((parts[k] || 0) * pts)}</strong></li>`).join('')}</ul>`, 2)}
    ${card('s4 k-ch', `${head('Challenges', '<small class="muted">this week and month</small>')}<ul class="chl">${ch.map(([i, l, v, of, u]) => `<li class="${v >= of ? 'won' : ''}"><span class="st-ic">${ic(v >= of ? 'star' : i)}</span><div><b>${esc(l)}</b><small>${Math.min(v, of)} of ${of} ${u}${v >= of ? ', done' : ''}</small></div>${meter(v, of)}</li>`).join('')}</ul>`, 3)}
    ${card('s4 k-glance', `${head('Studio at a glance')}${cs ? `<div class="gl">${[['community', 'Active members', cs.active, ''], ['check', 'Check-ins, last 7 days', cs.week, dl(cs.week, cs.week_prev)], ['workouts', 'Workouts logged, 7 days', cs.workouts, dl(cs.workouts, cs.workouts_prev)], ['activity', 'In today', cs.today, '']].map(([i, l, v, d]) => `<div><span class="st-ic">${ic(i)}</span><b>${fmtN(v)}</b><small>${l}</small>${d ? `<em class="${d[0] === '+' ? 'up' : 'dn'}">${d}</em>` : ''}${l === 'Check-ins, last 7 days' && cs.days ? mini(cs.days.map(x => x.n)) : ''}</div>`).join('')}</div>` : '<p class="muted">Studio numbers appear here once the gym turns them on.</p>'}`, 4)}
    ${card('s8 k-groups', `${head('Popular plans', go('workouts', 'View all', 'plans'))}<div class="grp">${plans.map(p => `<article><img src="${photo(LEVEL_PHOTO[p.level] || 'machines')}" alt="" loading="lazy">${p.n ? `<span class="cnt">${p.n} member${p.n === 1 ? '' : 's'}</span>` : ''}<div><small>${esc((WORKOUT_LEVELS[p.level] || {}).label || '')}</small><b>${esc(p.title)}</b><p>${p.n ? `${p.n} member${p.n === 1 ? '' : 's'} trained with it in the last 30 days.` : 'Be one of the first to train with it.'}</p><button type="button" class="btn-g sm" data-act="trOpen" data-id="${esc(p.id)}" data-day="0">Open plan</button></div></article>`).join('')}</div>`, 5)}
    ${card('s4 k-off', `${head('Studio offers', go('membership', 'View all', 'offers'))}${C.D.offers.length ? `<ul class="offs">${C.D.offers.slice(0, 3).map(o => `<li>${o.tag ? `<small>${esc(o.tag)}</small>` : ''}<b>${esc(o.title)}</b>${o.valid_until ? `<span>Till ${esc(fmtShort(o.valid_until))}</span>` : ''}</li>`).join('')}</ul>` : '<p class="muted">No offers right now.</p>'}`, 6)}
  </div>`;
}

// The 30-day board: rank, name (only for members who chose to show it), level and XP. The member's own row stands out.
function boardList(B, S, monthXp) {
  if (!B) return `<p class="muted">The studio board appears here once the gym turns it on. Your level and XP already count.</p>`;
  const row = (r, me) => { const L = levelOf(r.total || 0, me ? S.sex : 'male'); const nm = me ? 'You' : r.name || 'JARIN member';
    return `<li class="${me ? 'me' : ''}${r.rank <= 3 ? ` top${r.rank}` : ''}"><span class="lb-r">${r.rank === 1 ? ic('crown') : r.rank}</span><span class="lb-av">${esc(String((me ? S.m.name : r.name) || 'J').trim().split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase())}</span><div><b>${esc(nm)}</b><small>${esc(L.name)}</small></div><em>${fmtN(r.xp)}<i> XP</i></em></li>`; };
  const top = B.top || []; const inTop = top.some(r => r.me);
  const shown = !!(S.H.show_on_board);
  return `${top.length ? `<ol class="lb">${top.map(r => row(r, r.me)).join('')}${!inTop && B.me ? `<li class="gap" aria-hidden="true">…</li>${row({ ...B.me, name: null }, true)}` : ''}</ol>` : '<p class="muted">Nobody has earned XP in the last 30 days yet. Be the first.</p>'}
    <p class="lb-me">${B.me ? `You are <b>#${B.me.rank}</b> of ${fmtN(B.members)} this month.` : monthXp ? '' : 'Check in or finish a workout to get on the board.'}</p>
    <label class="sw"><input type="checkbox" data-app="boardName" ${shown ? 'checked' : ''}><span></span>Show my first name on the board</label>`;
}

/* ---------------- Membership and Settings ---------------- */
function vMembership(S) {
  const tab = C.ui.tab.membership || 'card';
  return `${pageHead({ card: 'My card', prices: 'Plans and prices', payments: 'Payments', offers: 'Offers', details: 'Details and hours' }[tab], { card: 'Your membership card, plan and renewal.', prices: 'Every plan, what you pay to renew, and the extras.', payments: 'Every payment with its invoice.', offers: 'Offers from the studio and ones just for you.', details: 'What the gym has on file, and studio hours.' }[tab])}${tab === 'card' ? posters({ m: S.m, sex: S.sex, visits: C.D.visits, logs: C.D.logs, plans: C.D.plans, kg: S.kg }) : ''}<div class="legacy${tab === 'card' ? ' after-pz' : ''}">${C.V[tab]}</div>`;
}
function vSettings(S) {
  return `${pageHead('Settings', 'Your profile, goals and how the app looks.')}
  <div class="g">${card('s8', `${head('Profile and goals')}${healthForm(S)}`, 0)}
    ${card('s12', `${head('Glass theme', '<small class="muted">saved on this device</small>')}<div class="gl-pick">${GLASS.map(([k, l, sub, sw, sg]) => `<button type="button" data-gl="${k}" style="--sw:${sw};--sg:${sg}" aria-pressed="${glass() === k}"><i></i><b>${l}</b><small>${sub}</small></button>`).join('')}</div>`, 3)}
    <div class="s4 col" style="--i:1">${card('', `${head('Accent colour')}<div class="acc-big">${ACCENTS.map(([k, hex, l]) => `<button type="button" data-acc="${k}" style="--c:${hex}" aria-pressed="${document.documentElement.dataset.accent === k}"><i></i>${l}</button>`).join('')}</div>`, 1)}
      ${card('', `${head('Account')}<dl class="calc-dl"><div><dt>Membership ID</dt><dd>${esc(S.m.member_code)}</dd></div><div><dt>Email</dt><dd>${esc(C.me.email || S.m.email || '—')}</dd></div></dl>${C.V.password || ''}<div class="row-b"><a class="btn-g" href="/">${ic('web')}Website</a><button type="button" class="btn-g" data-act="signOut">${ic('out')}Sign out</button></div>`, 2)}</div></div>`;
}

const VIEWS = { dashboard: vDashboard, activity: vActivity, workouts: vWorkouts, nutrition: vNutrition, sleep: vSleep, health: vHealth, progress: vProgress, community: vCommunity, membership: vMembership, settings: vSettings };

// First sign-in: the member picks the body the app shows them (figures, muscle card, wallpapers).
// Saved to their health profile; they can change it later under Settings, Profile and goals.
function sexPicker() {
  const opt = (v, l) => `<button type="button" data-app="sex" data-v="${v}"><img src="/media/body/hero-${v === 'female' ? 'female-front' : 'male-front'}.webp" alt="" width="256" height="384"><b>${l}</b></button>`;
  return `<div class="sx" role="dialog" aria-modal="true" aria-labelledby="sxT"><div class="sx-in"><h2 id="sxT">Welcome to JARIN, ${esc(C.first)}</h2>
    <p>Which body should your app show? We use it for your muscle map, workout figures and calorie estimates.</p>
    <div class="sx-o">${opt('male', 'Male')}${opt('female', 'Female')}</div><small>You can change this any time in Settings.</small></div></div>`;
}

// Glass themes (styles in neon.css): frosted panels, glossy sheen, lightly neon borders, tinted background.
const GLASS = [['ember', 'Ember', 'Orange fire, teal edge', 'linear-gradient(120deg,#F27A24,#F2B544,#3FC1B4,#3A8FD9)', '#F27A24'],
  ['volt', 'Volt', 'Electric lime', 'linear-gradient(120deg,#C6F25B,#8BD649,#3FC1B4)', '#8BD649'],
  ['blaze', 'Blaze', 'Red-hot intensity', 'linear-gradient(120deg,#FFC24A,#F27A24,#E8452C)', '#E8452C'],
  ['aurora', 'Aurora', 'Teal into violet', 'linear-gradient(120deg,#5EE6D6,#3FC1B4,#7A5CF0)', '#7A5CF0'],
  ['pulse', 'Pulse', 'Pink power', 'linear-gradient(120deg,#FF8A5B,#FF4F9A,#A05CF0)', '#FF4F9A'],
  ['ice', 'Ice', 'Cool and clear', 'linear-gradient(120deg,#E6F6FF,#8CD2FF,#3A8FD9)', '#8CD2FF']];
function glass(v) { try { if (v) localStorage.setItem('jarin-glass', v); const g = localStorage.getItem('jarin-glass'); return GLASS.some(x => x[0] === g) ? g : 'ember'; } catch { return v || 'ember'; } }
function applyGlass(v) { const g = glass(v); if (g === 'ember') delete document.documentElement.dataset.glass; else document.documentElement.dataset.glass = g; return g; }

/* ---------------- render ---------------- */
let lastPage = null;
export function renderApp(root, ctx) {
  C = ctx; const ui = C.ui;
  ui.page = ui.page || 'dashboard'; ui.tab = ui.tab || {}; ui.day = ui.day || today();
  const S = build(); S.today = S.cur ? todayProgress(S.cur.plan.days[S.cur.day], new Set(S.cur.log ? S.cur.log.items : [])) : null; S.wk = { done: S.week.filter(d => d <= S.t && S.fullDay(d)).length, goal: S.goals.days }; const fresh = lastPage !== `${ui.page}|${ui.tab[ui.page] || ''}`; lastPage = `${ui.page}|${ui.tab[ui.page] || ''}`;
  document.body.classList.add('in-app'); applyGlass();
  root.innerHTML = `<div class="ja ${ui.collapsed ? 'collapsed' : ''} ${ui.drawer ? 'drawer' : ''}">${DEFS}${sidebar(S)}<div class="scrim" data-app="drawer"></div>
    <div class="ja-main">${topbar(S)}<main class="pg ${fresh ? 'enter' : ''}" id="pg" data-page="${ui.page}">${VIEWS[ui.page](S)}</main>
    <footer class="ja-f"><span>© ${new Date().getFullYear()} ${esc(BRAND)}</span><span>Calories, distance and sleep scores are estimates.</span></footer></div></div>${S.H.sex ? '' : sexPicker()}`;
  const wt = S.cur ? workoutText(S.cur.plan.days[S.cur.day]) : '';
  animate(root, fresh); afterFitCards(root); setWall(ui.page, wt, S.sex); mountTimer();
  setSession({ active: !!(S.cur && S.cur.log && S.today && S.today.p > 0 && S.today.p < 1), cardio: wallFor(wt) === 'cardio-conditioning' });
}

/* ---------------- actions ---------------- */
const rerender = (keepScroll = true) => { const y = scrollY; C.rerender(); if (keepScroll) scrollTo(0, y); };
async function saveDaily(day, patch) {
  const X = C.D.x; const cur = X.daily.find(r => r.day === day) || {};
  const row = { ...cur, ...patch, member_id: C.D.member.id, day, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from('daily_logs').upsert(row, { onConflict: 'member_id,day' }).select().single(); if (error) throw error;
  X.daily = X.daily.filter(r => r.day !== day).concat(data || row);
}
async function saveHealth(patch) {
  const X = C.D.x; const row = { ...X.health, ...patch, member_id: C.D.member.id, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from('member_health').upsert(row, { onConflict: 'member_id' }).select().single(); if (error) throw error;
  X.health = data || row;
}
const num = v => (v === '' || v == null ? null : Number(v));

document.addEventListener('click', async e => {
  if (!C) return;
  const ui = C.ui;
  if (ui.pm && !e.target.closest('.pm')) { ui.pm = false; rerender(); }
  const rest = e.target.closest('[data-rest]'); if (rest) { startRest(Number(rest.dataset.rest), rest.dataset.for || ''); return; }
  const nav = e.target.closest('[data-nav]');
  if (nav) { e.preventDefault(); ui.page = nav.dataset.nav; if (nav.dataset.tab) ui.tab[ui.page] = nav.dataset.tab; if (nav.dataset.meal) ui.meal = nav.dataset.meal; ui.pm = false; ui.drawer = false; if (ui.page === 'nutrition' && nav.dataset.tab === 'log') ui.day = today(); C.rerender(); scrollTo(0, 0); document.getElementById('pg')?.focus?.({ preventScroll: true }); return; }
  const tab = e.target.closest('.tb-tabs [data-tab]'); if (tab) { ui.tab[ui.page] = tab.dataset.tab; C.rerender(); scrollTo(0, 0); return; }
  // A theme also sets its matching accent (the member can still pick another accent afterwards).
  const gl = e.target.closest("[data-gl]"); if (gl) { const g = applyGlass(gl.dataset.gl); const k = applyAccent({ ember: 'ember', volt: 'lime', blaze: 'flame', aurora: 'violet', pulse: 'rose', ice: 'sky' }[g]); rerender(); try { await saveHealth({ accent: k }); } catch { /* still applies on this device */ } return; }
  const acc = e.target.closest('[data-acc]');
  if (acc) { const k = applyAccent(acc.dataset.acc); rerender(); try { await saveHealth({ accent: k }); } catch { /* the colour still applies on this device */ } return; }
  const el = e.target.closest('[data-app]'); if (!el) return; const a = el.dataset.app;
  try {
    if (a === 'collapse') { ui.collapsed = !ui.collapsed; rerender(); }
    if (a === 'drawer') { ui.drawer = !ui.drawer; rerender(); }
    if (a === 'pm') { ui.pm = !ui.pm; rerender(); }
    if (a === 'bodyForm') { ui.bodyForm = !ui.bodyForm; rerender(); }
    if (a === 'pzFull') showIdFull(el);
    if (a === 'pzShare') { const text = el.dataset.text; try { if (navigator.share) await navigator.share({ title: 'My JARIN track record', text }); else { await navigator.clipboard.writeText(text); C.toast('Copied. Paste it anywhere to share.'); } } catch (err) { if (err && err.name !== 'AbortError') C.toast('Could not share from this browser.'); } }
    if (a === 'foodReset') { const f = el.closest('form'); const x = findFood(f.dataset.lib); if (x) fillFood(f, x); }
    if (a === 'sex') { el.closest('.sx').querySelectorAll('button').forEach(b => { b.disabled = true; }); await saveHealth({ sex: el.dataset.v === 'female' ? 'female' : 'male' }); C.toast(el.dataset.v === 'female' ? 'Showing the female figure' : 'Showing the male figure'); rerender(); }
    if (a === 'day') { const n = addDays(ui.day, Number(el.dataset.v)); if (n <= today()) { ui.day = n; rerender(); } }
    if (a === 'water') { const d = today(); const cur = Number((C.D.x.daily.find(r => r.day === d) || {}).water_ml) || 0; el.disabled = true; await saveDaily(d, { water_ml: Math.max(0, Math.min(10000, cur + Number(el.dataset.v))) }); rerender(); }
    if (a === 'foodDel') { el.disabled = true; const { error } = await supabase.from('food_logs').delete().eq('id', el.dataset.id); if (error) throw error; C.D.x.food = C.D.x.food.filter(f => f.id !== el.dataset.id); C.toast('Removed'); rerender(); }
    if (a === 'quick') { const f = findFood(el.dataset.food); if (!f) return; el.disabled = true; await addFood({ meal: 'snack', food: f.n, qty: 1, unit: f.unit, kcal: f.kcal, protein: f.p, carbs: f.c, fat: f.f, eaten_at: nowTime() }, today()); C.toast(`${f.n} added to snacks`); rerender(); }
  } catch (err) { el.disabled = false; C.toast(C.friendly(err)); }
});
async function addFood(r, day) {
  const row = { member_id: C.D.member.id, eaten_on: day, meal: r.meal, food: r.food.trim().slice(0, 80), qty: r.qty, unit: r.unit || null, kcal: Math.round(r.kcal * r.qty * 10) / 10, protein: Math.round(r.protein * r.qty * 10) / 10, carbs: Math.round(r.carbs * r.qty * 10) / 10, fat: Math.round(r.fat * r.qty * 10) / 10, eaten_at: r.eaten_at || null };
  const { data, error } = await supabase.from('food_logs').insert(row).select().single(); if (error) throw error;
  C.D.x.food.push(data || row);
}
// Food form: with "Fill calories from the library" on, picking a food fills its serving, calories and macros;
// the member can still change any number before adding. A filled field glows until edited; the total updates live.
const FA = ['unit', 'kcal', 'protein', 'carbs', 'fat'];
function autoFill(v) { try { if (v != null) localStorage.setItem('jarin-food-auto', v ? 'on' : 'off'); return localStorage.getItem('jarin-food-auto') !== 'off'; } catch { return v ?? true; } }
function fillFood(f, x) { const val = { unit: x.unit, kcal: x.kcal, protein: x.p, carbs: x.c, fat: x.f }; FA.forEach(k => { f[k].value = val[k]; f[k].classList.add('fa-on'); }); f.dataset.lib = x.n; foodTotal(f); }
function foodTotal(f) {
  const q = num(f.qty.value) || 0; const k = num(f.kcal.value) || 0; const out = f.querySelector('.fa-tot'); const x = f.dataset.lib && findFood(f.dataset.lib);
  const edited = x && FA.some(n => !f[n].classList.contains('fa-on'));
  f.querySelector('.fa-reset').hidden = !(x && edited);
  if (out) out.innerHTML = k ? `<b>${fmtN(Math.round(q * k))} kcal</b> for ${q} × ${esc(f.unit.value || 'serving')} · P ${Math.round(q * (num(f.protein.value) || 0))} g · C ${Math.round(q * (num(f.carbs.value) || 0))} g · F ${Math.round(q * (num(f.fat.value) || 0))} g${x ? (edited ? ' <em>· your numbers</em>' : ' <em>· from the library</em>') : ''}` : '';
}
function findFoodLoose(name) { const t = String(name || '').trim().toLowerCase(); if (t.length < 3) return null; return findFood(t) || FOODS.find(x => x.n.toLowerCase().startsWith(t)) || null; }
document.addEventListener('input', e => {
  const f = e.target.closest('form[data-form="food"]'); if (!f) return; const n = e.target.name;
  if (n === 'food') { const x = findFood(e.target.value); if (x && f.auto.checked) fillFood(f, x); else if (!x) { delete f.dataset.lib; FA.forEach(k => f[k].classList.remove('fa-on')); } foodTotal(f); return; }
  if (FA.includes(n)) e.target.classList.remove('fa-on');
  foodTotal(f);
});
document.addEventListener('change', async e => {
  // Community board: show or hide the member's first name, then reload the board.
  if (e.target.matches('[data-app="boardName"]') && C) { const on = e.target.checked; e.target.disabled = true;
    try { await saveHealth({ show_on_board: on }); const r = await supabase.rpc('community_board'); if (!r.error) C.D.x.board = r.data; C.toast(on ? 'Your first name now shows on the board' : 'Your name is hidden on the board'); }
    catch (err) { e.target.checked = !on; C.toast(C.friendly ? C.friendly(err) : 'Could not save. Try again.'); }
    C.rerender(); return; }
  const f = e.target.closest('form[data-form="food"]'); if (!f) return;
  if (e.target.name === 'auto') { autoFill(e.target.checked); const x = findFood(f.food.value); if (e.target.checked && x) fillFood(f, x); return; }
  // Leaving the food box with a partial name ("chapa") picks the first library match.
  if (e.target.name === 'food' && f.auto.checked && !findFood(e.target.value)) { const x = findFoodLoose(e.target.value); if (x) { f.food.value = x.n; fillFood(f, x); } }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('form[data-form]'); if (!f || !C) return; e.preventDefault(); e.stopImmediatePropagation();
  const v = Object.fromEntries(new FormData(f)); const btn = f.querySelector('[type=submit]'); if (btn) btn.disabled = true;
  try {
    const kind = f.dataset.form;
    if (kind === 'steps') { await saveDaily(today(), { steps: Math.round(num(v.steps) || 0) }); C.toast('Steps saved'); }
    if (kind === 'food') { await addFood({ ...v, qty: num(v.qty) || 1, kcal: num(v.kcal) || 0, protein: num(v.protein) || 0, carbs: num(v.carbs) || 0, fat: num(v.fat) || 0 }, C.ui.day); C.ui.meal = v.meal; C.toast(`${v.food} added`); }
    if (kind === 'sleep') { const min = sleepMinutes(v.bed_time, v.wake_time); await saveDaily(v.day, { bed_time: v.bed_time, wake_time: v.wake_time, sleep_min: min, sleep_quality: num(v.sleep_quality) }); C.toast(`Saved ${hmTxt(min)} of sleep`); }
    if (kind === 'body') { const p = {}; for (const k of ['weight_kg', 'waist_cm', 'body_fat']) if (v[k] !== '') p[k] = num(v[k]); if (!Object.keys(p).length) throw new Error('Enter at least one reading.'); await saveDaily(v.day, p); C.ui.bodyForm = false; C.toast('Reading saved'); }
    if (kind === 'health') {
      const p = { sex: v.sex || null, birth_year: num(v.birth_year), activity: v.activity, goal_kind: v.goal_kind, target_kg: num(v.target_kg) };
      if ('height_cm' in v) p.height_cm = num(v.height_cm);
      if ('water_goal' in v) Object.assign(p, { water_goal_ml: Math.round((num(v.water_goal) || 2.5) * 1000), step_goal: Math.round(num(v.step_goal) || 8000), sleep_goal_min: Math.round((num(v.sleep_goal) || 8) * 60), kcal_override: num(v.kcal_override) });
      await saveHealth(p);
      const w = num(v.weight_kg); const cur = C.D.x.daily.filter(r => r.weight_kg).sort((a, b) => a.day.localeCompare(b.day)).pop();
      if (w && (!cur || Number(cur.weight_kg) !== w) && Number(C.D.member.weight_kg) !== w) await saveDaily(today(), { weight_kg: w });
      C.toast('Profile saved');
    }
    rerender();
  } catch (err) { C.toast(C.friendly(err)); if (btn) btn.disabled = false; }
}, true);
