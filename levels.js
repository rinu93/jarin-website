// Member levels: XP from showing up, finishing workouts and eating to target, and eight levels, each with its
// own wallpaper. The server works out the same numbers for the monthly board (database.sql member_xp);
// this copy is the fallback when the board isn't available, and the rules shown to the member.
import { addDays } from './lib.js';

export const RULES = [
  ['visits', 'check', 'Check-in day', 10],
  ['weeks', 'calendar', 'Active week (2+ check-ins)', 20],
  ['workouts', 'workouts', 'Workout finished', 25],
  ['exercises', 'star', 'Exercise ticked', 2],
  ['logged', 'leaf', 'Day with 3+ meals logged', 5],
  ['balanced', 'target', 'Calories on target that day', 10],
];
export const xpOf = parts => RULES.reduce((t, [k, , , pts]) => t + (parts[k] || 0) * pts, 0);

// Level art follows the workout wallpapers, from first steps to the strongest picture.
const ART = {
  male: ['forearms-grip', 'core-stability', 'cardio-conditioning', 'shoulders-triceps', 'back-pull', 'chest-power', 'legs-squat', 'show-up'],
  female: ['f-kettlebell', 'f-core', 'f-runner', 'f-ropes', 'f-back', 'f-legs', 'f-deadlift', 'f-legend'],
};
const NAMES = ['Starter', 'Regular', 'Committed', 'Strong', 'Athlete', 'Elite', 'Iron', 'Legend'];
const AT = [0, 200, 600, 1200, 2000, 3200, 4800, 7000];
export const levels = sex => NAMES.map((name, i) => ({ n: i + 1, name, at: AT[i], art: ART[sex === 'female' ? 'female' : 'male'][i] }));

export function levelOf(total, sex) {
  const L = levels(sex); let i = 0; while (i < L.length - 1 && total >= L[i + 1].at) i++;
  const cur = L[i], next = L[i + 1] || null;
  return { ...cur, next, total, p: next ? (total - cur.at) / (next.at - cur.at) : 1, toGo: next ? next.at - total : 0, all: L };
}

// The member's own XP parts since a date, from the data the app already has.
export function partsSince({ visits, logs, food, kcalTarget }, since) {
  const vd = [...new Set(visits.map(v => v.visit_date).filter(d => d >= since))];
  const wk = {}; for (const d of vd) { const x = new Date(d + 'T00:00:00'); const k = addDays(d, -((x.getDay() + 6) % 7)); wk[k] = (wk[k] || 0) + 1; }
  const ls = logs.filter(l => l.done_on >= since);
  const byDay = {}; for (const f of food) { if (f.eaten_on < since) continue; const d = byDay[f.eaten_on] || (byDay[f.eaten_on] = { kcal: 0, meals: new Set() }); d.kcal += Number(f.kcal) || 0; d.meals.add(f.meal); }
  const days = Object.values(byDay).filter(d => d.meals.size >= 3);
  return {
    visits: vd.length, weeks: Object.values(wk).filter(n => n >= 2).length,
    workouts: ls.filter(l => l.total && (l.items || []).length >= l.total).length, exercises: ls.reduce((t, l) => t + (l.items || []).length, 0),
    logged: days.length, balanced: kcalTarget ? days.filter(d => d.kcal >= kcalTarget * 0.8 && d.kcal <= kcalTarget * 1.15).length : 0,
  };
}
