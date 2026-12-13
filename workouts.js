// Member portal: workout plans inside "Workouts & progress".
// Plans come from the member_workouts() function: unlocked plans arrive in full, locked plans only with Day 1
// (a free preview) and the names of the other days. Ticks are saved per exercise, per day, in workout_logs.
import { WORKOUT_LEVELS } from './content.js';
import { esc, today } from './lib.js';

const LOCK = '<svg viewBox="0 0 24 24" aria-hidden="true" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
const key = (plan, day, date = today()) => `${plan}|${day}|${date}`;
export const logMap = logs => { const m = new Map(); for (const l of logs) m.set(key(l.plan_id, l.day_no, l.done_on), l); return m; };

// date -> 'full' | 'part' for the calendar
export function workoutDays(logs) {
  const by = new Map();
  for (const l of logs) { if (!l.items || !l.items.length) continue; const full = l.total > 0 && l.items.length >= l.total; if (full || !by.has(l.done_on)) by.set(l.done_on, full ? 'full' : 'part'); }
  return by;
}

function unlockText(p) {
  if (p.unlocked) return p.reason === 'annual' ? '<span class="chip good">Free with Annual</span>' : p.reason === 'pick' ? '<span class="chip good">Your free plan</span>' : '<span class="chip good">Unlocked</span>';
  if (p.claimable) return `<span class="chip good">${LOCK} Free to unlock with your plan</span>`;
  return `<span class="chip neutral">${LOCK} ₹${Number(p.price).toLocaleString('en-IN')} · Day 1 free</span>`;
}

export function workoutsPanel({ plans, logs, ui, money, waUnlock }) {
  if (!plans.length) return '<section class="panel"><h2>Workout plans</h2><div class="empty">Workout plans from our trainers will appear here soon.</div></section>';
  const open = plans.find(p => p.id === ui.wpOpen);
  const lm = logMap(logs);
  const cards = plans.map(p => {
    const lv = WORKOUT_LEVELS[p.level] || { label: p.level };
    return `<button type="button" class="wp-card lv-${esc(p.level)} ${open && open.id === p.id ? 'on' : ''}" data-act="wpOpen" data-id="${esc(p.id)}" aria-expanded="${open && open.id === p.id}">
      <span class="wp-lv">${esc(lv.label)}</span><b>${esc(p.title)}</b>
      <span class="meta">${p.weeks ? `${p.weeks} weeks · ` : ''}${p.days_per_week ? `${p.days_per_week} days a week · ` : ''}${p.total_days} workouts</span>
      ${unlockText(p)}</button>`;
  }).join('');
  return `<section class="panel wp"><div class="panel-head"><h2>Workout plans</h2><span class="meta">Tick each exercise as you finish it. Your calendar fills in.</span></div>
    <div class="wp-cards">${cards}</div>${open ? planDetail(open, lm, ui, money, waUnlock) : ''}</section>`;
}

function planDetail(p, lm, ui, money, waUnlock) {
  const day = Math.min(Math.max(0, Number(ui.wpDay) || 0), p.total_days - 1);
  const avail = p.unlocked || day === 0; const d = avail ? p.days[day] : null;
  const tabs = p.day_titles.map((t, i) => `<button type="button" data-act="wpDay" data-v="${i}" aria-pressed="${i === day}">${!p.unlocked && i > 0 ? LOCK + ' ' : ''}${esc(t)}</button>`).join('');
  let body;
  if (d) {
    const log = lm.get(key(p.id, day)); const done = new Set(log ? log.items : []);
    const n = d.x.length; const c = d.x.filter((_, i) => done.has(i)).length;
    body = `<div class="wp-day-head"><div><b>${esc(d.t)}</b>${d.f ? `<div class="meta">${esc(d.f)}</div>` : ''}</div><span class="chip ${c === n ? 'good' : c ? 'warn' : 'neutral'}">${c === n ? 'Done today' : `${c} of ${n} done today`}</span><div class="wp-bar" aria-hidden="true"><i style="width:${Math.round(c / n * 100)}%"></i></div></div>
      ${d.c ? `<div class="wp-note">${esc(d.c)}</div>` : ''}
      <div class="wp-list">${d.x.map((x, i) => `<label class="wp-ex ${done.has(i) ? 'done' : ''}"><input type="checkbox" data-act="wpTick" data-plan="${esc(p.id)}" data-day="${day}" data-i="${i}" data-total="${n}" ${done.has(i) ? 'checked' : ''}>
        <span class="wp-tick" aria-hidden="true"></span>
        <span class="wp-main"><b>${esc(x.n)}</b><span class="wp-how">${esc(x.h || '')}</span></span>
        <span class="wp-spec"><span><small>Machine</small>${esc(x.m || '—')}</span><span><small>Sets × reps</small>${esc(x.s)} × ${esc(x.r)}</span><span><small>Rest</small>${esc(x.rest || '—')}</span></span></label>`).join('')}</div>
      <div class="meta">Not sure how a machine works? Follow the guide on the machine or ask a trainer on the floor.</div>`;
  } else {
    const fake = Array.from({ length: 5 }, (_, i) => `<div class="wp-ex fake"><span class="wp-tick"></span><span class="wp-main"><b>Exercise ${i + 1} with full set details</b><span class="wp-how">Step-by-step guidance, sets, reps and rest</span></span><span class="wp-spec"><span><small>Machine</small>Gym machine</span><span><small>Sets × reps</small>4 × 10</span><span><small>Rest</small>90s</span></span></div>`).join('');
    const annual = p.level === 'beginner' && !p.claimable ? '<div class="meta">Free for members on the Annual plan.</div>' : '';
    body = `<div class="wp-locked"><div class="wp-blur" aria-hidden="true">${fake}</div>
      <div class="wp-unlock glass"><b>${LOCK} Unlock ${esc(p.title)}</b><span>All ${p.total_days} workouts with sets, timing and the weekly schedule for ${esc(money(p.price))}.</span>${annual}
        <div class="actions">${p.claimable ? `<button type="button" class="btn primary" data-act="wpClaim" data-id="${esc(p.id)}" data-title="${esc(p.title)}">Unlock free with your plan</button><span class="meta">One plan of your choice, free every 12 months</span>` : `${waUnlock ? `<a class="btn primary" href="${waUnlock(p)}" target="_blank" rel="noopener">Unlock on WhatsApp</a>` : ''}<span class="meta">or pay at the front desk</span>`}</div></div></div>`;
  }
  const claim = p.claimable ? `<div class="wp-claim"><div><b>Free with your plan</b><span class="meta">Unlock one workout plan of your choice, free every 12 months.</span></div><button type="button" class="btn primary" data-act="wpClaim" data-id="${esc(p.id)}" data-title="${esc(p.title)}">Unlock ${esc(p.title)} free</button></div>` : '';
  return `<div class="wp-detail"><div class="wp-sum"><p>${esc(p.summary || '')}</p>${p.author ? `<span class="meta">By ${esc(p.author)}</span>` : ''}</div>${claim}
    <div class="seg wp-days" role="group" aria-label="Workout day">${tabs}</div>${body}</div>`;
}

// Save a tick. Returns the updated log row (or null when the day is cleared).
export async function saveTick(supabase, memberId, logs, { plan, day, i, total, on }) {
  const k = key(plan, day); const cur = logs.find(l => key(l.plan_id, l.day_no, l.done_on) === k);
  const items = new Set(cur ? cur.items : []); on ? items.add(i) : items.delete(i);
  const arr = [...items].sort((a, b) => a - b);
  if (!arr.length) { if (cur) await supabase.from('workout_logs').delete().eq('id', cur.id); return { remove: k }; }
  const row = { member_id: memberId, plan_id: plan, day_no: day, done_on: today(), items: arr, total, updated_at: new Date().toISOString() };
  const { data, error } = await supabase.from('workout_logs').upsert(row, { onConflict: 'member_id,plan_id,day_no,done_on' }).select().single();
  if (error) throw error; return { row: data };
}
