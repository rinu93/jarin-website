// Member portal: food list, calorie target, calories burnt in workouts, and the daily scores.
// Food values are approximate, per serving, from Indian food composition tables. Members can add their own foods too.

// [name, serving, kcal, protein g, carbs g, fat g, tag]
// tag: b breakfast, m meals, s snack, d drink, f fruit, p protein-rich
const F = [
  ['Idli', '1 piece', 58, 2, 12, 0.4, 'b'], ['Plain dosa', '1 dosa', 135, 3, 19, 5, 'b'], ['Masala dosa', '1 dosa', 250, 5, 36, 9, 'b'],
  ['Ghee roast dosa', '1 dosa', 300, 5, 35, 15, 'b'], ['Ragi dosa', '1 dosa', 110, 3, 20, 2, 'b'], ['Wheat dosa', '1 dosa', 120, 4, 20, 3, 'b'],
  ['Pesarattu', '1 dosa', 160, 8, 22, 4, 'bp'], ['Uttapam', '1 piece', 200, 5, 32, 5, 'b'], ['Appam', '1 appam', 120, 2, 24, 1.5, 'b'],
  ['Puttu', '1 cup', 170, 3, 37, 1, 'b'], ['Idiyappam', '2 pieces', 150, 3, 33, 0.5, 'b'], ['Upma', '1 cup', 250, 6, 38, 8, 'b'],
  ['Ven pongal', '1 cup', 280, 8, 40, 10, 'b'], ['Poori', '1 poori', 100, 1.5, 12, 5, 'b'], ['Chapati', '1 chapati', 110, 3, 18, 3, 'bm'],
  ['Kerala parotta', '1 parotta', 260, 5, 34, 11, 'bm'], ['Oats with milk', '1 bowl', 220, 9, 32, 6, 'b'], ['Brown bread', '1 slice', 70, 3, 12, 1, 'b'],
  ['Sambar', '1 cup', 130, 6, 18, 4, 'bm'], ['Coconut chutney', '2 tbsp', 70, 1, 3, 6, 'b'], ['Tomato chutney', '2 tbsp', 45, 1, 5, 2.5, 'b'],
  ['Kadala curry', '1 cup', 220, 10, 28, 7, 'bp'], ['Boiled egg', '1 egg', 78, 6.3, 0.6, 5.3, 'bp'], ['Egg white', '1 egg', 17, 3.6, 0.2, 0, 'bp'],
  ['Omelette (2 eggs)', '1 omelette', 190, 13, 2, 14, 'bp'], ['Egg bhurji (2 eggs)', '1 plate', 220, 13, 4, 17, 'bp'],
  ['White rice', '1 cup cooked', 200, 4, 44, 0.4, 'm'], ['Kerala matta rice', '1 cup cooked', 190, 4.5, 40, 1, 'm'], ['Brown rice', '1 cup cooked', 215, 5, 45, 1.8, 'm'],
  ['Curd rice', '1 cup', 250, 7, 38, 7, 'm'], ['Lemon rice', '1 cup', 280, 5, 45, 9, 'm'], ['Rice kanji', '1 bowl', 160, 3, 35, 0.5, 'm'],
  ['Kappa (tapioca)', '1 cup', 200, 1.5, 48, 0.3, 'm'], ['Veg biryani', '1 plate', 420, 9, 65, 13, 'm'], ['Chicken biryani', '1 plate', 600, 28, 70, 22, 'mp'],
  ['Fish curry (Kerala)', '1 cup', 220, 22, 6, 12, 'mp'], ['Fish fry', '1 piece', 230, 20, 6, 14, 'mp'], ['Chicken curry', '1 cup', 280, 25, 8, 16, 'mp'],
  ['Grilled chicken breast', '100 g', 165, 31, 0, 3.6, 'mp'], ['Chicken 65', '100 g', 290, 20, 12, 18, 'mp'], ['Mutton curry', '1 cup', 340, 26, 6, 23, 'mp'],
  ['Egg curry', '2 eggs', 260, 14, 8, 19, 'mp'], ['Dal', '1 cup', 180, 10, 26, 4, 'mp'], ['Rasam', '1 cup', 60, 2, 9, 2, 'm'],
  ['Avial', '1 cup', 180, 4, 14, 12, 'm'], ['Thoran', '1 cup', 120, 3, 10, 8, 'm'], ['Mixed veg curry', '1 cup', 150, 4, 15, 8, 'm'],
  ['Paneer', '100 g', 265, 18, 3.6, 20, 'mp'], ['Paneer butter masala', '1 cup', 400, 15, 14, 32, 'm'], ['Chana masala', '1 cup', 240, 12, 35, 6, 'mp'],
  ['Rajma', '1 cup', 230, 13, 36, 4, 'mp'], ['Soya chunks', '50 g dry', 170, 26, 16, 0.3, 'mp'], ['Tofu', '100 g', 145, 15, 3, 8.5, 'mp'],
  ['Curd', '1 cup', 120, 7, 9, 6, 'sp'], ['Greek yogurt', '1 cup', 150, 20, 8, 4, 'sp'], ['Buttermilk', '1 glass', 40, 2, 5, 1, 'd'],
  ['Milk (toned)', '1 glass', 145, 8, 12, 7.5, 'dp'], ['Tea with milk and sugar', '1 cup', 60, 1.5, 9, 2, 'd'], ['Coffee with milk and sugar', '1 cup', 70, 2, 10, 2.5, 'd'],
  ['Black coffee', '1 cup', 2, 0.3, 0, 0, 'd'], ['Tender coconut water', '1 glass', 45, 0.5, 11, 0, 'd'], ['Fresh lime soda (sweet)', '1 glass', 80, 0, 20, 0, 'd'],
  ['Sugarcane juice', '1 glass', 180, 0, 45, 0, 'd'], ['Whey protein', '1 scoop', 120, 24, 3, 1.5, 'sp'], ['Peanut butter', '1 tbsp', 95, 4, 3, 8, 's'],
  ['Banana', '1 medium', 105, 1.3, 27, 0.4, 'f'], ['Nendran banana', '1 banana', 160, 1.5, 40, 0.4, 'f'], ['Apple', '1 medium', 95, 0.5, 25, 0.3, 'f'],
  ['Orange', '1 medium', 62, 1.2, 15, 0.2, 'f'], ['Papaya', '1 cup', 62, 0.7, 16, 0.4, 'f'], ['Guava', '1 medium', 68, 2.6, 14, 1, 'f'],
  ['Mango', '1 cup', 100, 1.4, 25, 0.6, 'f'], ['Watermelon', '1 cup', 46, 0.9, 11, 0.2, 'f'], ['Dates', '3 dates', 70, 0.6, 19, 0, 'f'],
  ['Almonds', '10 almonds', 70, 2.5, 2.5, 6, 'sp'], ['Roasted peanuts', '30 g', 170, 7, 5, 14, 'sp'], ['Sprouts salad', '1 cup', 100, 8, 17, 1, 'sp'],
  ['Boiled chana', '1 cup', 270, 15, 45, 4, 'sp'], ['Banana chips', '30 g', 160, 0.7, 17, 10, 's'], ['Pazham pori', '1 piece', 180, 2, 28, 7, 's'],
  ['Parippu vada', '1 vada', 130, 4, 12, 7, 's'], ['Medu vada', '1 vada', 140, 4, 14, 8, 's'], ['Samosa', '1 samosa', 260, 4, 30, 14, 's'],
  ['Bonda', '1 bonda', 150, 3, 18, 7, 's'], ['Murukku', '30 g', 150, 2.5, 18, 8, 's'], ['Marie biscuits', '2 biscuits', 60, 1, 10, 1.5, 's'],
  ['Payasam', '1 cup', 300, 6, 50, 9, 's'], ['Ice cream', '1 scoop', 140, 2.5, 16, 7, 's'], ['Chocolate bar', '40 g', 210, 3, 24, 12, 's'],
  ['Ghee', '1 tsp', 45, 0, 0, 5, 'x'], ['Coconut oil', '1 tsp', 40, 0, 0, 4.5, 'x'], ['Sugar', '1 tsp', 16, 0, 4, 0, 'x'],
  // More everyday and gym foods
  ['Neer dosa', '2 dosas', 140, 2, 30, 1, 'b'], ['Rava dosa', '1 dosa', 180, 4, 26, 7, 'b'], ['Set dosa', '2 dosas', 220, 5, 38, 5, 'b'],
  ['Poha', '1 cup', 250, 5, 42, 7, 'b'], ['Aloo paratha', '1 paratha', 290, 6, 40, 12, 'b'], ['Muesli with milk', '1 bowl', 280, 10, 44, 7, 'b'],
  ['Peanut butter toast', '1 slice', 165, 7, 15, 9, 'bs'], ['Egg sandwich', '1 sandwich', 280, 14, 28, 12, 'bp'], ['Puttu with kadala', '1 plate', 390, 13, 65, 8, 'b'],
  ['Ghee rice', '1 cup', 330, 5, 45, 14, 'm'], ['Jeera rice', '1 cup', 240, 4, 42, 6, 'm'], ['Fried rice', '1 plate', 450, 10, 65, 16, 'm'],
  ['Kerala meals (rice, sambar, sides)', '1 plate', 650, 16, 110, 15, 'm'], ['Moru curry', '1 cup', 90, 3, 7, 5, 'm'], ['Olan', '1 cup', 110, 2, 10, 7, 'm'],
  ['Kootu curry', '1 cup', 180, 6, 22, 7, 'm'], ['Beef fry (Kerala)', '1 cup', 380, 32, 6, 25, 'mp'], ['Beef curry', '1 cup', 320, 28, 8, 19, 'mp'],
  ['Chicken roast (Kerala)', '1 cup', 330, 28, 9, 20, 'mp'], ['Tandoori chicken', '2 pieces', 260, 32, 4, 12, 'mp'], ['Prawn curry', '1 cup', 220, 22, 7, 11, 'mp'],
  ['Sardine fry (mathi)', '2 fish', 200, 18, 4, 12, 'mp'], ['Grilled fish', '100 g', 140, 24, 0, 4.5, 'mp'], ['Egg roast (Kerala)', '2 eggs', 280, 14, 10, 20, 'mp'],
  ['Palak paneer', '1 cup', 280, 14, 10, 20, 'mp'], ['Dal tadka', '1 cup', 200, 10, 26, 6, 'mp'], ['Moong dal (sprouted, cooked)', '1 cup', 150, 11, 25, 1, 'mp'],
  ['Chicken shawarma', '1 roll', 450, 26, 40, 20, 'm'], ['Porotta and beef', '1 plate', 750, 34, 72, 36, 'm'], ['Pizza', '1 slice', 285, 12, 36, 10, 's'],
  ['Burger', '1 burger', 400, 18, 40, 18, 's'], ['French fries', '1 medium', 340, 4, 44, 16, 's'], ['Unniyappam', '2 pieces', 160, 2, 26, 5, 's'],
  ['Ela ada', '1 piece', 150, 2, 28, 3.5, 's'], ['Kozhukattai', '2 pieces', 180, 3, 34, 4, 's'], ['Achappam', '3 pieces', 150, 2, 16, 9, 's'],
  ['Protein bar', '1 bar', 200, 20, 20, 7, 'sp'], ['Mass gainer', '1 scoop', 380, 15, 70, 4, 'sp'], ['Chia seeds', '1 tbsp', 60, 2, 5, 4, 'sp'],
  ['Mixed nuts', '30 g', 180, 5, 6, 16, 'sp'], ['Makhana (roasted)', '1 cup', 110, 3.5, 20, 1.5, 's'], ['Cashews', '10 cashews', 90, 3, 5, 7, 'sp'],
  ['Pineapple', '1 cup', 82, 0.9, 22, 0.2, 'f'], ['Pomegranate', '1 cup', 145, 3, 33, 2, 'f'], ['Grapes', '1 cup', 105, 1, 27, 0.2, 'f'],
  ['Jackfruit', '1 cup', 155, 2.8, 38, 1, 'f'], ['Chikoo (sapota)', '1 medium', 95, 0.5, 24, 1.3, 'f'], ['Banana shake', '1 glass', 230, 8, 38, 5, 'd'],
  ['Mango lassi', '1 glass', 260, 7, 45, 6, 'd'], ['Sweet lassi', '1 glass', 210, 7, 34, 5, 'd'], ['Fresh orange juice', '1 glass', 110, 2, 26, 0.5, 'd'],
  ['Soft drink (cola)', '1 can', 140, 0, 39, 0, 'd'], ['Horlicks with milk', '1 glass', 230, 10, 34, 6, 'd'], ['Green tea', '1 cup', 2, 0, 0, 0, 'd'],
];
export const FOODS = F.map(([n, unit, kcal, p, c, f, tag]) => ({ n, unit, kcal, p, c, f, tag }));
export const findFood = name => FOODS.find(x => x.n.toLowerCase() === String(name || '').trim().toLowerCase());

export const MEALS = [['breakfast', 'Breakfast', '08:00'], ['lunch', 'Lunch', '13:00'], ['snack', 'Snack', '16:30'], ['dinner', 'Dinner', '20:00']];
export const ACTIVITY = [['sedentary', 'Desk job, little walking', 1.2], ['light', 'On my feet some of the day', 1.375], ['moderate', 'On my feet most of the day', 1.55], ['active', 'Physical work all day', 1.725]];
export const GOALS = [['lose', 'Lose fat', -500], ['maintain', 'Stay as I am', 0], ['gain', 'Build muscle', 300]];

const num = v => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : null; };
const year = () => new Date().getFullYear();

// Daily calorie target (Mifflin-St Jeor). Workouts are added on top, so the activity level is life outside the gym.
// Returns { ready, missing[], bmr, tdee, kcal, protein, carbs, fat, weight }.
export function targets(h = {}, member = {}, weight) {
  const cm = v => { v = num(v); return v && v >= 100 && v <= 250 ? v : null; };
  const w = num(weight) || num(member.weight_kg); const ht = cm(member.height_cm) || cm(h.height_cm);
  const age = h.birth_year ? year() - Number(h.birth_year) : null; const sex = h.sex;
  const missing = [!sex && 'sex', !age && 'birth year', !ht && 'height', !w && 'weight'].filter(Boolean);
  const out = { ready: !missing.length, missing, weight: w, height: ht, age, sex };
  if (!out.ready) { if (h.kcal_override) Object.assign(out, macros(Number(h.kcal_override), w || 65, h.goal_kind), { kcal: Number(h.kcal_override) }); return out; }
  const bmr = Math.round(10 * w + 6.25 * ht - 5 * age + (sex === 'male' ? 5 : -161));
  const f = (ACTIVITY.find(a => a[0] === h.activity) || ACTIVITY[1])[2];
  const tdee = Math.round(bmr * f);
  const adj = (GOALS.find(g => g[0] === h.goal_kind) || GOALS[1])[2];
  let kcal = Math.round((tdee + adj) / 10) * 10; kcal = Math.max(kcal, sex === 'male' ? 1500 : 1200);
  if (h.kcal_override) kcal = Number(h.kcal_override);
  return Object.assign(out, { bmr, tdee, kcal }, macros(kcal, w, h.goal_kind));
}
function macros(kcal, w, goal) {
  const protein = Math.round(w * (goal === 'lose' ? 2 : goal === 'gain' ? 1.8 : 1.6));
  const fat = Math.round(kcal * 0.25 / 9);
  const carbs = Math.max(0, Math.round((kcal - protein * 4 - fat * 9) / 4));
  return { protein, fat, carbs };
}

// Calories and minutes for one exercise from a workout plan: { kcal, min, kind }.
// Time = sets × (reps × 3 s, or the timed interval) + rest between sets. kcal = MET × body weight × hours.
const avg = s => { const m = String(s).match(/(\d+(?:\.\d+)?)(?:\s*-\s*(\d+(?:\.\d+)?))?/); if (!m) return 0; return m[2] ? (Number(m[1]) + Number(m[2])) / 2 : Number(m[1]); };
const secs = s => { s = String(s || ''); if (!/\d/.test(s)) return 0; const v = avg(s); return /min/.test(s) ? v * 60 : v; };
const CARDIO = /treadmill|bike|cycle|cross-?trainer|elliptical|rower|rowing|skipping|rope|stair|run|walk|jog/i;
export function exerciseBurn(x, kg) {
  const sets = Math.max(1, Number(x.s) || 1); const r = String(x.r || ''); let work;
  const parts = r.match(/\d+\s*s\b/g);
  if (/min/.test(r)) work = avg(r) * 60;
  else if (parts && /\+/.test(r)) work = parts.reduce((t, p) => t + avg(p), 0);
  else if (/\d+\s*s\b/.test(r)) work = avg(r) * (/each/.test(r) ? 2 : 1);
  else work = avg(r) * 3 * (/each|\+/.test(r) ? 2 : 1);
  const rest = secs(x.rest);
  const total = sets * work + (sets - 1) * rest + 20;
  const txt = `${x.n} ${x.m || ''} ${r}`;
  const kind = CARDIO.test(txt) || /all-out|hard|fast|sprint|interval/i.test(r) ? 'cardio' : /stretch|mobility|plank|hold|warm|cool/i.test(txt) ? 'mobility' : 'strength';
  const met = kind === 'cardio' ? (/all-out|sprint|hard|fast/i.test(r) ? 8.5 : /warm|cool/i.test(txt) ? 3.5 : 6.5) : kind === 'mobility' ? 3 : 5;
  const min = total / 60;
  return { kcal: met * kg * min / 60, min, kind };
}
// Totals for one workout log row: { kcal, min, sets, byKind }.
export function logBurn(log, plan, kg) {
  const day = plan && plan.days && plan.days[log.day_no]; const out = { kcal: 0, min: 0, sets: 0, byKind: { strength: 0, cardio: 0, mobility: 0 } };
  if (!day) return out;
  for (const i of log.items || []) { const x = day.x[i]; if (!x) continue; const b = exerciseBurn(x, kg); out.kcal += b.kcal; out.min += b.min; out.sets += Number(x.s) || 1; out.byKind[b.kind] += b.min; }
  out.kcal = Math.round(out.kcal); out.min = Math.round(out.min); return out;
}

export const sumFood = list => list.reduce((t, f) => ({ kcal: t.kcal + Number(f.kcal || 0), p: t.p + Number(f.protein || 0), c: t.c + Number(f.carbs || 0), f: t.f + Number(f.fat || 0) }), { kcal: 0, p: 0, c: 0, f: 0 });

// 0–100 for a day with food logged: calories near target, enough protein, water, meals, fat share.
export function nutritionScore(food, waterMl, T, waterGoal) {
  if (!food.length || !T.kcal) return null; const s = sumFood(food);
  const kc = Math.max(0, 1 - Math.abs(s.kcal - T.kcal) / (T.kcal * 0.35));
  const pr = Math.min(1, s.p / (T.protein || 1));
  const wa = Math.min(1, (waterMl || 0) / (waterGoal || 2500));
  const ml = Math.min(1, new Set(food.map(f => f.meal)).size / 3);
  const fs = s.kcal ? s.f * 9 / s.kcal : 0; const fa = fs <= 0.35 ? 1 : Math.max(0, 1 - (fs - 0.35) / 0.2);
  return Math.round(30 * kc + 25 * pr + 20 * wa + 15 * ml + 10 * fa);
}

// Sleep minutes from bed and wake times ("22:30", "06:10").
export function sleepMinutes(bed, wake) {
  if (!bed || !wake) return null; const [bh, bm] = bed.split(':').map(Number); const [wh, wm] = wake.split(':').map(Number);
  let m = (wh * 60 + wm) - (bh * 60 + bm); if (m <= 0) m += 1440; return m;
}
