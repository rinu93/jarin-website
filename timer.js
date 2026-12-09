// Workout timer for the member app: rest countdown, stopwatch and intervals (work/rest rounds).
// A floating button opens it from any page and shows the time left while it runs. It lives outside the
// app root, so page redraws never reset it. Times come from the clock, not from counting ticks, so it
// stays right when the phone locks or the tab sleeps. Ends with three beeps and a buzz on phones.
const PRESETS = [30, 45, 60, 90, 120, 180];
const COL = { rest: '#3FC1B4', stop: '#F2B544', work: '#F27A24', ease: '#3FC1B4', done: '#8BD649' };
const R = 54; const CIRC = 2 * Math.PI * R;
const S = { mode: 'rest', open: false, run: false, t0: 0, acc: 0, dur: 90, label: '', work: 40, rest: 20, rounds: 8, done: false, phase: '', pip: -1 };
let el = null; let tick = null; let ac = null;
let sound = true; try { sound = localStorage.getItem('jarin-timer-sound') !== 'off'; } catch { /* storage blocked */ }

const mmss = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const clock = ms => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
const elapsed = () => S.acc + (S.run ? Date.now() - S.t0 : 0);
const sec = n => (n >= 60 && n % 60 === 0 ? `${n / 60} min` : n >= 60 ? `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}` : `${n}s`);

// What the dial shows right now: big text, small line, ring share, colour key.
function now() {
  const e = elapsed();
  if (S.mode === 'stop') return { big: clock(e), sub: S.run ? 'Running' : e ? 'Paused' : 'Stopwatch', p: (e % 60000) / 60000, c: 'stop' };
  if (S.mode === 'rest') { const left = S.dur * 1000 - e; return { big: mmss(left), sub: S.done ? 'Rest over. Next set!' : S.label ? `Rest · ${S.label}` : 'Rest', p: S.done ? 0 : left / (S.dur * 1000), c: S.done ? 'done' : 'rest', left }; }
  const cyc = (S.work + S.rest) * 1000; const total = S.rounds * cyc - S.rest * 1000; if (e >= total) return { big: '00:00', sub: `All ${S.rounds} rounds done`, p: 0, c: 'done', end: true };
  const r = Math.floor(e / cyc); const w = e % cyc; const work = w < S.work * 1000; const len = (work ? S.work : S.rest) * 1000; const left = (work ? S.work * 1000 : cyc) - w;
  return { big: mmss(left), sub: `${work ? 'Work' : 'Rest'} · round ${r + 1} of ${S.rounds}`, p: left / len, c: work ? 'work' : 'ease', left, phase: `${r}${work ? 'w' : 'r'}` };
}

function beep(f = 880, ms = 140, when = 0) {
  if (!ac || !sound) return; const t = ac.currentTime + when; const o = ac.createOscillator(); const g = ac.createGain();
  o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + ms / 1000);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t + ms / 1000 + 0.02);
}
const finish = msg => { S.run = false; S.acc = 0; S.done = true; beep(988, 180); beep(988, 180, 0.28); beep(1318, 320, 0.56); try { navigator.vibrate && navigator.vibrate([220, 120, 220, 120, 400]); } catch { /* no vibration */ } say(msg); stopTick(); paint(); };
const say = t => { const l = el && el.querySelector('.tm-live'); if (l) l.textContent = t; };

function loop() {
  const n = now();
  if (S.mode === 'rest' && S.run) { const s = Math.ceil(n.left / 1000); if (s <= 3 && s >= 1 && s !== S.pip) { S.pip = s; beep(660, 90); } if (n.left <= 0) return finish('Rest over. Time for the next set.'); }
  if (S.mode === 'hiit' && S.run) { if (n.end) return finish(`All ${S.rounds} rounds done.`); if (n.phase !== S.phase) { if (S.phase) { beep(n.c === 'work' ? 1046 : 660, 220); say(n.sub); } S.phase = n.phase; } }
  draw(n);
}
const startTick = () => { stopTick(); tick = setInterval(loop, 200); };
const stopTick = () => { if (tick) clearInterval(tick); tick = null; };

function draw(n = now()) {
  if (!el) return; const col = COL[n.c]; el.style.setProperty('--tc', col);
  const off = String((CIRC * (1 - Math.max(0, Math.min(1, n.p)))).toFixed(1));
  el.querySelectorAll('.tm-arc').forEach(a => a.setAttribute('stroke-dashoffset', off));
  const big = el.querySelector('.tm-big'); if (big) big.textContent = n.big; const sub = el.querySelector('.tm-sub'); if (sub) sub.textContent = n.sub;
  const ft = el.querySelector('.tm-ft'); ft.textContent = S.run || elapsed() ? n.big : 'Timer'; el.classList.toggle('live', S.run); el.classList.toggle('fin', S.done);
}

const ring = (r, w, cls) => `<svg viewBox="${-w / 2} ${-w / 2} ${2 * r + 2 * w} ${2 * r + 2 * w}" aria-hidden="true"><circle cx="${r + w / 2}" cy="${r + w / 2}" r="${r}" fill="none" stroke-width="${w}" class="tm-trk"/>
  <circle cx="${r + w / 2}" cy="${r + w / 2}" r="${r}" fill="none" stroke-width="${w * 2.2}" class="tm-arc tm-halo ${cls}" stroke-dasharray="${(2 * Math.PI * r).toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 ${r + w / 2} ${r + w / 2})" pathLength="${CIRC.toFixed(1)}"/>
  <circle cx="${r + w / 2}" cy="${r + w / 2}" r="${r}" fill="none" stroke-width="${w}" class="tm-arc ${cls}" stroke-dasharray="${(2 * Math.PI * r).toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 ${r + w / 2} ${r + w / 2})" pathLength="${CIRC.toFixed(1)}"/></svg>`;
const step = (k, label, v, unit) => `<div class="tm-step"><small>${label}</small><div><button type="button" data-tm="dec" data-k="${k}" aria-label="Less ${label.toLowerCase()}">−</button><b>${v}${unit}</b><button type="button" data-tm="inc" data-k="${k}" aria-label="More ${label.toLowerCase()}">+</button></div></div>`;

function paint() {
  if (!el) return; const p = el.querySelector('.tm-p'); const fab = el.querySelector('.tm-fab');
  fab.setAttribute('aria-expanded', String(S.open)); p.hidden = !S.open; el.classList.toggle('open', S.open);
  const tabs = [['rest', 'Rest'], ['stop', 'Stopwatch'], ['hiit', 'Intervals']];
  const opts = S.mode === 'rest' ? `<div class="tm-pre">${PRESETS.map(s => `<button type="button" data-tm="pre" data-v="${s}" aria-pressed="${S.dur === s}">${sec(s)}</button>`).join('')}</div>
      <div class="tm-adj"><button type="button" data-tm="adj" data-v="-15">−15s</button><span>${sec(S.dur)} rest</span><button type="button" data-tm="adj" data-v="15">+15s</button></div>`
    : S.mode === 'hiit' ? `<div class="tm-steps">${step('work', 'Work', S.work, 's')}${step('rest', 'Rest', S.rest, 's')}${step('rounds', 'Rounds', S.rounds, '')}</div>`
    : '<p class="tm-note">Counts up from zero. Pause and carry on any time.</p>';
  const e = elapsed();
  p.querySelector('.tm-body').innerHTML = `<div class="tm-tabs" role="group" aria-label="Timer type">${tabs.map(([k, l]) => `<button type="button" data-tm="mode" data-v="${k}" aria-pressed="${S.mode === k}">${l}</button>`).join('')}</div>
    <div class="tm-dial">${ring(R, 9, '')}<div><b class="tm-big">00:00</b><small class="tm-sub"></small></div></div>
    ${opts}
    <div class="tm-act"><button type="button" class="tm-go" data-tm="go">${S.run ? 'Pause' : e && !S.done ? 'Resume' : 'Start'}</button><button type="button" class="tm-reset" data-tm="reset" ${!e && !S.done ? 'disabled' : ''}>Reset</button>${S.mode !== 'stop' && (S.run || e) && !S.done ? '<button type="button" class="tm-reset" data-tm="skip">Skip</button>' : ''}</div>
    <div class="tm-opt"><button type="button" class="tm-snd" data-tm="sound" aria-pressed="${sound}">${sound ? 'Sound on' : 'Sound off'}</button></div>
    <button type="button" class="tm-br" data-br="open"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8.5" opacity=".45"/></svg>Breathing guide</button>`;
  draw();
}

function reset() { S.run = false; S.acc = 0; S.done = false; S.phase = ''; S.pip = -1; stopTick(); }
function go() {
  if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { ac = null; } } else if (ac.state === 'suspended') ac.resume();
  if (S.run) { S.acc = elapsed(); S.run = false; stopTick(); say('Paused'); }
  else { if (S.done) reset(); S.t0 = Date.now(); S.run = true; startTick(); say(S.mode === 'stop' ? 'Stopwatch started' : 'Timer started'); }
  paint();
}

// For the breathing guide: is a timer running, and is it a recovery moment (rest) or effort (stopwatch, work rounds)?
export function timerInfo() { if (!S.run) return { run: false }; const n = now(); return { run: true, mode: S.mode, ease: S.mode === 'rest' || n.c === 'ease' }; }

// Opens the timer on a rest countdown (from a workout's rest time) and starts it.
export function startRest(seconds, label = '') {
  mountTimer(); reset(); S.mode = 'rest'; S.dur = Math.max(5, Math.min(600, Math.round(seconds) || 90)); S.label = label; S.open = true; go();
}
// "90s", "60-90 sec", "2 min", "1:30" → seconds (the longer end of a range).
export function restSeconds(txt) {
  const t = String(txt || '').toLowerCase(); let m = t.match(/(\d+):(\d{2})/); if (m) return Number(m[1]) * 60 + Number(m[2]);
  const nums = (t.match(/\d+(\.\d+)?/g) || []).map(Number); if (!nums.length) return 0; const n = Math.max(...nums);
  return /min|m\b/.test(t) ? Math.round(n * 60) : n;
}

export function mountTimer() {
  if (el) return;
  el = document.createElement('div'); el.className = 'tm';
  el.innerHTML = `<button type="button" class="tm-fab" aria-controls="tmPanel" aria-expanded="false" aria-label="Workout timer">${ring(22, 4, 'sm')}<svg class="tm-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5M12 2.5V5"/></svg><span class="tm-ft">Timer</span></button>
    <section class="tm-p" id="tmPanel" role="dialog" aria-label="Workout timer" hidden><div class="tm-h"><b>Timer</b><button type="button" class="tm-x" data-tm="close" aria-label="Close timer">✕</button></div><div class="tm-body"></div><p class="tm-live" aria-live="polite"></p></section>`;
  document.body.appendChild(el);
  el.addEventListener('click', e => {
    if (e.target.closest('.tm-fab')) { S.open = !S.open; paint(); if (S.open) el.querySelector('.tm-go')?.focus(); return; }
    const b = e.target.closest('[data-tm]'); if (!b) return; const a = b.dataset.tm; const v = Number(b.dataset.v);
    if (a === 'close') { S.open = false; paint(); el.querySelector('.tm-fab').focus(); return; }
    if (a === 'go') return go();
    if (a === 'reset') { reset(); say('Reset'); }
    if (a === 'sound') { sound = !sound; try { localStorage.setItem('jarin-timer-sound', sound ? 'on' : 'off'); } catch { /* storage blocked */ } }
    if (a === 'skip') { const n = now(); if (S.mode === 'rest') return finish('Rest skipped. Time for the next set.'); if (n.left > 0) { S.acc += n.left; loop(); } }
    if (a === 'mode' && b.dataset.v !== S.mode) { reset(); S.mode = b.dataset.v; S.label = ''; }
    if (a === 'pre') { reset(); S.dur = v; S.label = ''; }
    if (a === 'adj') { S.dur = Math.max(15, Math.min(600, S.dur + v)); if (S.done) reset(); }
    if (a === 'inc' || a === 'dec') { const k = b.dataset.k; const d = a === 'inc' ? 1 : -1; reset();
      if (k === 'rounds') S.rounds = Math.max(1, Math.min(30, S.rounds + d)); else S[k] = Math.max(5, Math.min(300, S[k] + d * 5)); }
    paint();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && S.open) { S.open = false; paint(); } });
  paint();
}
