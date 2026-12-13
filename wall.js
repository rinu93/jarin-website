// Member app backdrop: black-and-copper workout wallpapers (portrait, no text in the art). The first five are
// ChatGPT's JARIN set; chest, back and legs, and the female set, were added later in the same style.
// Workouts and the dashboard follow today's session (legs, chest, push, back, grip, cardio, core); other pages
// have a fixed picture. Food and Sleep have no photo: a dark background with slow glows in the app's palette
// (ember, amber and lime for Food; violet and sky for Sleep), so the cards stay easy to read. The layer lives outside the app root, so page redraws don't reload it; a new picture
// crossfades in once it has decoded. Phones get a smaller file.
let box = null; let cur = '';
const POS = {
  'shoulders-triceps': '62% 50%', 'forearms-grip': '58% 52%', 'show-up': '60% 46%', 'cardio-conditioning': '65% 54%', 'core-stability': '58% 55%',
  'chest-power': '45% 58%', 'back-pull': '50% 55%', 'legs-squat': '45% 62%',
  'f-deadlift': '62% 50%', 'f-runner': '58% 55%', 'f-core': '50% 50%', 'f-ropes': '45% 55%', 'f-kettlebell': '45% 50%', 'f-back': '50% 50%', 'f-legs': '55% 58%',
};
const PAGE = { dashboard: 'show-up', activity: 'cardio-conditioning', workouts: 'show-up', progress: 'back-pull', nutrition: 'glow-food', sleep: 'glow-sleep', health: 'legs-squat', community: 'chest-power', membership: 'forearms-grip', settings: 'forearms-grip' };

// Picks the wallpaper for a workout from its title, focus and exercise names; null when nothing matches.
export function wallFor(text) {
  const t = String(text || '').toLowerCase();
  if (/cardio|hiit|condition|circuit|interval|treadmill|\brun|cycl|bike|rowing|rower|skip|burpee|sprint|tabata/.test(t)) return 'cardio-conditioning';
  if (/core|\babs?\b|abdom|oblique|plank|stabil|crunch/.test(t)) return 'core-stability';
  if (/\blegs?\b|squat|lunge|quad|glute|hamstring|calf|calves|leg press|step-?up/.test(t)) return 'legs-squat';
  if (/chest|bench|\bpecs?\b|\bfly|flye|push-?ups?/.test(t)) return 'chest-power';
  if (/push|shoulder|delt|tricep|press|\bdips?\b/.test(t)) return 'shoulders-triceps';
  if (/\bback\b|\blats?\b|\brows?\b|pull-?ups?|pulldown|chin-?up|\bpull\b/.test(t)) return 'back-pull';
  if (/grip|forearm|carry|carries|farmer|wrist|deadlift/.test(t)) return 'forearms-grip';
  return null;
}

// Female members get the female set in the same slots.
const FEM = { 'show-up': 'f-deadlift', 'cardio-conditioning': 'f-runner', 'core-stability': 'f-core', 'shoulders-triceps': 'f-ropes', 'chest-power': 'f-ropes', 'forearms-grip': 'f-kettlebell', 'back-pull': 'f-back', 'legs-squat': 'f-legs' };
const src = pic => `/media/wall/${pic}${innerWidth < 760 ? '-m' : ''}.webp`;

export function setWall(page, workout = '', sex = 'male') {
  if (!box) {
    box = document.createElement('div'); box.className = 'ja-wall'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<i></i><i></i><b></b>'; document.body.prepend(box);
  }
  const art = ((page === 'workouts' || page === 'dashboard') && wallFor(workout)) || PAGE[page] || 'show-up'; const pic = sex === 'female' ? FEM[art] || art : art;
  if (pic === cur) return; cur = pic;
  const [a, b] = box.querySelectorAll('i'); const front = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null; const back = front === a ? b : a;
  if (pic.startsWith('glow-')) {
    back.style.backgroundImage = 'none'; back.dataset.glow = pic.slice(5); back.classList.add('on'); if (front) front.classList.remove('on');
    return;
  }
  delete back.dataset.glow;
  const img = new Image(); img.src = src(pic);
  const show = () => { if (cur !== pic) return; back.style.backgroundImage = `url("${img.src}")`; back.style.setProperty('--pos', POS[pic] || 'center'); back.classList.add('on'); if (front) front.classList.remove('on'); };
  (img.decode ? img.decode() : Promise.resolve()).then(show, show);
}
