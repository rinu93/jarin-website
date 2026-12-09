// Member app backdrop: ChatGPT's workout wallpapers (strength floor, squat rack, cardio, HIIT turf, dumbbells;
// face-free, no overhead or floor-plan views), one per page.
// The layer lives outside the app root, so page redraws don't reload it; a new page crossfades in once
// its picture has decoded. Phones get a smaller file.
let box = null; let cur = '';
const PIC = { dashboard: 'strength', activity: 'cardio', workouts: 'rack', progress: 'hiit', nutrition: 'dumbbells', sleep: 'cardio', health: 'strength', community: 'hiit', membership: 'dumbbells', settings: 'rack' };
const src = page => `/media/wall/${PIC[page] || 'strength'}${innerWidth < 760 ? '-m' : ''}.webp`;

export function setWall(page) {
  if (!box) {
    box = document.createElement('div'); box.className = 'ja-wall'; box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<i></i><i></i><b></b>'; document.body.prepend(box);
  }
  if (PIC[page] === PIC[cur] && cur) { cur = page; return; } cur = page;
  const [a, b] = box.querySelectorAll('i'); const front = a.classList.contains('on') ? a : b.classList.contains('on') ? b : null; const back = front === a ? b : a;
  const img = new Image(); img.src = src(page);
  const show = () => { if (cur !== page) return; back.style.backgroundImage = `url("${img.src}")`; back.classList.add('on'); if (front) front.classList.remove('on'); };
  (img.decode ? img.decode() : Promise.resolve()).then(show, show);
}
