// Breathing guide for the member app: an orb that grows as you breathe in and shrinks as you breathe out,
// with a countdown for each breath and the time since the session started.
// It appears by itself while a session is active: a timer is running, or today's workout has been started
// and isn't finished yet. Effort (cardio, stopwatch, work rounds) uses a steady rhythm; rest uses a longer
// out-breath to bring the heart rate down. Tapping the orb switches the pattern; ✕ hides it until the next session.
// Times come from the clock, so the rhythm stays right after the tab sleeps. Lives outside the app root.
import { timerInfo } from './timer.js';

const PAT = {
  steady: { name: 'Steady', note: 'In 3, out 3', steps: [['in', 3], ['out', 3]] },
  recover: { name: 'Recover', note: 'In 4, out 6', steps: [['in', 4], ['out', 6]] },
  box: { name: 'Box', note: 'In 4, hold 4, out 4, hold 4', steps: [['in', 4], ['hold', 4], ['out', 4], ['hold', 4]] },
};
const ORDER = ['steady', 'recover', 'box'];
const WORD = { in: 'Breathe in', out: 'Breathe out', hold: 'Hold' };
const R = 27; const CIRC = 2 * Math.PI * R;
const B = { el: null, tick: null, on: false, hidden: false, manual: false, pick: '', t0: 0, c0: 0, last: '', workout: null };

const clock = ms => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };

// What the session wants right now: null (no session), or 'steady' / 'recover'.
function want() {
  const t = timerInfo();
  if (t.run) return t.ease ? 'recover' : 'steady';
  if (B.workout) return B.workout.cardio ? 'steady' : 'recover';
  return B.manual ? 'recover' : null;
}

function mount() {
  if (B.el) return;
  const el = document.createElement('section'); el.className = 'br'; el.hidden = true; el.setAttribute('aria-label', 'Breathing guide');
  el.innerHTML = `<button type="button" class="br-orb" data-br="next" aria-label="Switch breathing pattern">
      <svg viewBox="0 0 64 64" aria-hidden="true"><circle class="br-trk" cx="32" cy="32" r="${R}"/><circle class="br-arc" cx="32" cy="32" r="${R}" stroke-dasharray="${CIRC.toFixed(2)}" stroke-dashoffset="${CIRC.toFixed(2)}" transform="rotate(-90 32 32)"/></svg>
      <i class="br-ball"></i><b class="br-n">3</b></button>
    <div class="br-t"><div class="br-r"><b class="br-w">Breathe in</b><span class="br-s" aria-label="Session time">00:00</span></div><small class="br-p">Steady</small></div>
    <button type="button" class="br-x" data-br="close" aria-label="Hide breathing guide">✕</button>`;
  document.body.appendChild(el); B.el = el;
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-br]'); if (!b) return; const a = b.dataset.br;
    if (a === 'open') { B.manual = true; B.hidden = false; update(); }
    if (a === 'close') { B.hidden = true; B.manual = false; update(); }
    if (a === 'next') { const cur = B.pick || want() || 'recover'; B.pick = ORDER[(ORDER.indexOf(cur) + 1) % ORDER.length]; B.c0 = Date.now(); B.last = ''; frame(); }
  });
}

function frame() {
  const el = B.el; if (!el || !B.on) return;
  const key = B.pick || want() || 'recover'; const pat = PAT[key]; const cyc = pat.steps.reduce((t, [, s]) => t + s, 0) * 1000;
  let t = (Date.now() - B.c0) % cyc; let i = 0; while (t >= pat.steps[i][1] * 1000) { t -= pat.steps[i][1] * 1000; i++; }
  const [ph, len] = pat.steps[i]; const left = Math.ceil((len * 1000 - t) / 1000);
  const id = `${key}${Math.floor((Date.now() - B.c0) / cyc)}:${i}`;
  if (id !== B.last) {
    // A new breath: set the orb's target size and the ring's sweep, and let CSS run them over the breath's length.
    B.last = id; const ms = len * 1000 - t;
    el.dataset.ph = ph; el.style.setProperty('--ms', `${ms}ms`);
    const arc = el.querySelector('.br-arc'); arc.style.transition = 'none'; arc.setAttribute('stroke-dashoffset', (CIRC * (1 - t / (len * 1000))).toFixed(2));
    void arc.getBoundingClientRect(); arc.style.transition = ''; arc.setAttribute('stroke-dashoffset', '0');
    el.querySelector('.br-w').textContent = WORD[ph];
    el.querySelector('.br-p').textContent = `${pat.name}: ${pat.note.toLowerCase()}`;
    el.querySelector('.br-orb').setAttribute('aria-label', `${pat.name} breathing, ${pat.note.toLowerCase()}. Tap to switch pattern.`);
  }
  el.querySelector('.br-n').textContent = String(left);
  el.querySelector('.br-s').textContent = clock(Date.now() - B.t0);
}

function update() {
  mount(); const w = want(); const on = !!w && !B.hidden;
  if (!w) { B.hidden = false; B.pick = ''; }
  if (on && !B.on) { B.on = true; B.t0 = Date.now(); B.c0 = Date.now(); B.last = ''; B.el.hidden = false; requestAnimationFrame(() => B.el.classList.add('show')); B.tick = setInterval(() => { if (!want() || B.hidden) update(); else frame(); }, 200); frame(); }
  if (!on && B.on) { B.on = false; clearInterval(B.tick); B.tick = null; B.el.classList.remove('show'); B.el.hidden = true; }
}

// Called after each app render with today's workout state; also polls for timers started from anywhere.
export function setSession(workout) {
  B.workout = workout && workout.active ? workout : null; mount(); update();
  if (!B.poll) B.poll = setInterval(() => { if (!B.on) update(); }, 1000);
}
