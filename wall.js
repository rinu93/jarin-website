// Member app backdrop: ChatGPT's JARIN workout wallpapers (black and copper, portrait, no text in the art).
// Workouts and the dashboard follow today's session (push day, grip, cardio, core); other pages have a fixed picture.
// The layer lives outside the app root, so page redraws don't reload it; a new picture crossfades in once
// it has decoded. Phones get a smaller file. Crop points come from the kit's wallpapers.json.
let box = null; let cur = '';
const POS = { 'shoulders-triceps': '62% 50%', 'forearms-grip': '58% 52%', 'show-up': '60% 46%', 'cardio-conditioning': '65% 54%', 'core-stability': '58% 55%' };
const PAGE = { dashboard: 'show-up', activity: 'cardio-conditioning', workouts: 'show-up', progress: 'shoulders-triceps', nutrition: 'core-stability', sleep: 'core-stability', health: 'core-stability', community: 'show-up', membership: 'forearms-grip', settings: 'forearms-grip' };

// Picks the wallpaper for a workout from its title, focus and exercise names; null when nothing matches.
export function wallFor(text) {
  const t = String(text || '').toLowerCase();
  if (/cardio|hiit|condition|circuit|interval|treadmill|\brun|cycl|bike|rowing|rower|skip|burpee|sprint|tabata/.test(t)) return 'cardio-conditioning';
  if (/core|\babs?\b|abdom|oblique|plank|stabil|crunch/.test(t)) return 'core-stability';
  if (/push|shoulder|delt|tricep|press|chest|\bdips?\b/.test(t)) return 'shoulders-triceps';
  if (/grip|forearm|carry|carries|farmer|wrist|pull|deadlift|\bback\b/.test(t)) return 'forearms-grip';
  return null;
}

const src = pic => `/media/wall/${pic}${innerWidth < 760 ? '-m' : ''}.webp`;

export function setWall(page, workout = '') {
  if (!box) {
    box = document.createElement('div'); box.className = 'ja-wall'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<i></i><i></i><b></b>'; document.body.prepend(box);
  }
  const pic = ((page === 'workouts' || page === 'dashboard') && wallFor(workout)) || PAGE[page] || 'show-up';
  if (pic === cur) return; cur = pic;
  const [a, b] = box.querySelectorAll('i'); const front = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null; const back = front === a ? b : a;
  const img = new Image(); img.src = src(pic);
  const show = () => { if (cur !== pic) return; back.style.backgroundImage = `url("${img.src}")`; back.style.setProperty('--pos', POS[pic]); back.classList.add('on'); if (front) front.classList.remove('on'); };
  (img.decode ? img.decode() : Promise.resolve()).then(show, show);
}
