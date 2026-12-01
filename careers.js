// Careers: open jobs (from the `jobs` table, edited in the Employee Dashboard → Hiring), an
// application form with an optional CV upload, a "talent pool" sign-up for future openings, and a
// status check where applicants sign in with their ID and the access code a manager gave them.
import { supabase, configured } from './supabase.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CV_TYPES = { 'application/pdf': 'pdf', 'application/msword': 'doc', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx', 'image/jpeg': 'jpg', 'image/png': 'png' };
const CV_MAX = 5 * 1024 * 1024;
const STATUS_TEXT = {
  New: 'Received. We will review it soon.', Screening: 'We are reviewing your profile.', Interview: 'You are invited to an interview.',
  Offer: 'We have an offer for you.', Hired: 'Welcome to the team!', 'On hold': 'On hold for now. We will get back to you.',
  Rejected: 'Not selected this time. We keep your details for future openings.', Withdrawn: 'Withdrawn.',
};
const STEPS = ['New', 'Screening', 'Interview', 'Offer', 'Hired'];

// Shown only when the site has no database connection (local previews).
const PREVIEW_JOBS = [
  { id: 'p1', title: 'Fitness Trainer', employment_type: 'Full-time', openings: 2, shift: 'Morning or evening shift', summary: 'Coach members on the floor, plan their training and keep them coming back. One of these two roles is for a female trainer.', responsibilities: ['Guide members on the floor and correct their form', 'Write workout plans for the members you coach', 'Run small-group HIIT and circuit sessions'], requirements: ['A recognised fitness certification', 'At least 1 year of gym coaching', 'Speaks Tamil and English'], perks: ['Free membership'] },
  { id: 'p2', title: 'Front Desk Receptionist', employment_type: 'Full-time', openings: 1, shift: 'Morning or evening shift', summary: 'Welcome visitors, handle check-ins and enquiries, and keep the front desk running smoothly.', responsibilities: ['Welcome members and handle check-ins', 'Book trial days and follow up on renewals'], requirements: ['Plus Two or a degree', 'Speaks Tamil and English'], perks: [] },
  { id: 'p3', title: 'Dietitian / Nutritionist', employment_type: 'Part-time', openings: 1, shift: 'Fixed consultation hours', summary: 'Run diet consultations and build meal plans around members’ goals.', responsibilities: ['Hold one-to-one diet consultations'], requirements: ['A degree in nutrition or dietetics'], perks: [] },
  { id: 'p4', title: 'Social Media & Marketing Creator', employment_type: 'Full-time', openings: 1, shift: 'Flexible', summary: 'Plan, shoot and post content and grow the JARIN community. Freelance creators and influencers are welcome.', responsibilities: ['Plan, shoot and edit reels and posts'], requirements: ['A portfolio or social profile that shows your content'], perks: [] },
];

let JOBS = configured ? [] : PREVIEW_JOBS;
let loaded = !configured;
const openCount = () => JOBS.reduce((n, j) => n + (Number(j.openings) || 1), 0);

const jobCard = (j, i) => `<article class="job glass" style="--i:${i}">
  <div class="job-top"><h3>${esc(j.title)}</h3><span class="job-n">${Number(j.openings) > 1 ? `${Number(j.openings)} openings` : '1 opening'}</span></div>
  <p class="job-meta">${[j.employment_type, j.shift].filter(Boolean).map(esc).join(' · ')}</p>
  ${j.summary ? `<p class="job-sum">${esc(j.summary)}</p>` : ''}
  <details class="job-more"><summary>What the role involves</summary>
    ${(j.responsibilities || []).length ? `<h4>You will</h4><ul>${j.responsibilities.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${(j.requirements || []).length ? `<h4>You have</h4><ul>${j.requirements.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${(j.perks || []).length ? `<h4>You get</h4><ul>${j.perks.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${j.salary ? `<p class="job-sal">Salary: ${esc(j.salary)}</p>` : ''}
  </details>
  <button class="btn btn-cu btn-sm" type="button" data-apply="${esc(j.id)}">Apply for this role</button>
</article>`;

function listHtml() {
  if (!loaded) return '<p class="job-empty">Loading open roles…</p>';
  return (JOBS.length ? JOBS.map(jobCard).join('') : '<p class="job-empty glass">No open roles right now. Join our talent pool below and we will contact you when one opens.</p>')
    + `<article class="job job-pool glass"><div class="job-top"><h3>Don’t see your role?</h3></div><p class="job-sum">Coaches, therapists, cleaners, sales and creators: send your details and we will keep them on file for future openings.</p><button class="btn btn-line btn-sm" type="button" data-apply="">Join the talent pool</button></article>`;
}

export const careersSection = (plates = '') => `<section class="careers" id="careers"><div class="wrap">
  <div class="sec-top"><div>${plates}<h2>Work at JARIN</h2></div><p class="lede" id="jobsLede">We are building the team for Thuckalay’s new digital gym. Apply online in two minutes and track your application here.</p></div>
  <div class="jobs" id="jobList">${listHtml()}</div>
  <div class="apply-wrap" id="applyWrap" hidden>
    <form class="form apply glass" id="applyForm" novalidate>
      <div class="apply-head"><h3 id="applyTitle">Apply</h3><button type="button" class="apply-x" data-apply-close aria-label="Close the application form">×</button></div>
      <input type="hidden" name="job">
      <label>Full name<input name="name" required maxlength="100" autocomplete="name"></label>
      <label>Phone<input name="phone" type="tel" required maxlength="30" autocomplete="tel" placeholder="+91"></label>
      <label>Email (optional)<input name="email" type="email" maxlength="200" autocomplete="email"></label>
      <label>Town or city<input name="city" maxlength="100" autocomplete="address-level2" placeholder="Thuckalay"></label>
      <label>Years of experience<input name="experience" type="number" inputmode="decimal" min="0" max="60" step="0.5" placeholder="0"></label>
      <label>Current or last role (optional)<input name="role" maxlength="120"></label>
      <label class="full">Qualifications and certifications<input name="qualifications" maxlength="1000" placeholder="For example: B.Sc Nutrition, ACE CPT, first-aid"></label>
      <label class="full" id="linksField">Portfolio, Instagram or LinkedIn link (optional)<input name="links" maxlength="500" inputmode="url" placeholder="https://"></label>
      <label class="full">About you (optional)<textarea name="about" maxlength="2000" placeholder="Why JARIN, when you can start, anything else we should know"></textarea></label>
      <label class="full cv">CV or resume (optional)<input name="cv" type="file" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"><span class="hint">PDF, Word or a photo, up to 5 MB.</span></label>
      <label class="full chk"><input type="checkbox" name="keep" checked> Keep my details on file for future openings at JARIN</label>
      <label class="hp" aria-hidden="true">Leave empty<input name="website" tabindex="-1" autocomplete="off"></label>
      <button class="btn btn-cu full" type="submit">Send my application</button>
      <div class="msg" id="applyMsg" role="status" aria-live="polite"></div>
    </form>
  </div>
  <form class="status glass" id="statusForm" novalidate>
    <div><h3>Already applied?</h3><p>Sign in with the ID and access code we sent you to see where your application is.</p></div>
    <label>Your ID<input name="id" required maxlength="20" placeholder="JFS-C-0001" autocapitalize="characters" autocomplete="username"></label>
    <label>Access code<input name="pin" required maxlength="6" inputmode="numeric" autocomplete="one-time-code" placeholder="6 digits"></label>
    <button class="btn btn-line btn-sm" type="submit">Check my status</button>
    <div class="status-out" id="statusOut" role="status" aria-live="polite"></div>
  </form>
</div></section>`;

function statusHtml(r) {
  const apps = (r.applications || []).map(a => {
    const step = STEPS.indexOf(a.status); const off = step < 0;
    const when = a.interview_at ? new Date(a.interview_at).toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
    return `<div class="st-app"><div class="st-top"><b>${esc(a.job)}</b><span>${esc(a.code)}</span></div>
      <ol class="st-steps ${off ? 'off' : ''}">${STEPS.map((s, k) => `<li class="${!off && k <= step ? 'on' : ''}">${esc(s === 'New' ? 'Received' : s)}</li>`).join('')}</ol>
      <p class="st-now"><b>${esc(a.status)}</b> · ${esc(STATUS_TEXT[a.status] || '')}</p>
      ${when ? `<p class="st-int">Interview: ${esc(when)}${a.interview_place ? ` · ${esc(a.interview_place)}` : ''}</p>` : ''}</div>`;
  }).join('');
  const msgs = (r.messages || []).map(m => `<li><span>${esc(new Date(m.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }))}</span>${esc(m.body)}</li>`).join('');
  return `<p class="st-hi">Hi ${esc(String(r.name || '').split(' ')[0])}, here is your application.</p>${apps || '<p>No applications yet.</p>'}${msgs ? `<h4>Messages from JARIN</h4><ul class="st-msgs">${msgs}</ul>` : ''}`;
}

export async function loadJobs() {
  if (!configured) return;
  const { data, error } = await supabase.from('jobs').select('id,title,employment_type,openings,shift,salary,summary,responsibilities,requirements,perks,sort').eq('status', 'Open').order('sort').order('created_at');
  if (error) return;
  JOBS = data || []; loaded = true;
  const el = document.getElementById('jobList'); if (el) el.innerHTML = listHtml();
  document.dispatchEvent(new CustomEvent('jfs:jobs', { detail: { roles: JOBS.length, openings: openCount(), titles: JOBS.map(j => j.title) } }));
}
export const jobsSummary = () => ({ roles: JOBS.length, openings: openCount(), titles: JOBS.map(j => j.title) });

export function mountCareers({ phone = '' } = {}) {
  const root = document.getElementById('careers'); if (!root) return;
  const wrap = root.querySelector('#applyWrap'), form = root.querySelector('#applyForm'), msg = root.querySelector('#applyMsg');
  const say = (cls, t) => { msg.className = 'msg ' + cls; msg.textContent = t; };
  function open(id) {
    const j = JOBS.find(x => String(x.id) === String(id));
    form.reset(); say('', ''); form.job.value = j ? j.id : '';
    root.querySelector('#applyTitle').textContent = j ? `Apply: ${j.title}` : 'Join the talent pool';
    root.querySelector('#linksField').firstChild.textContent = j && /social|market|creator|influenc/i.test(j.title) ? 'Portfolio or Instagram link (please share one) ' : 'Portfolio, Instagram or LinkedIn link (optional) ';
    wrap.hidden = false;
    wrap.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    setTimeout(() => form.name.focus({ preventScroll: true }), 450);
  }
  root.addEventListener('click', e => {
    const a = e.target.closest('[data-apply]'); if (a) { open(a.dataset.apply); return; }
    if (e.target.closest('[data-apply-close]')) { wrap.hidden = true; root.querySelector('#jobList').scrollIntoView({ block: 'nearest' }); }
  });
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]'); const v = Object.fromEntries(new FormData(form)); const file = form.cv.files[0];
    if (v.website) { form.reset(); say('ok', 'Thanks! We have your application.'); return; }
    if (!v.name.trim()) return say('err', 'Enter your name.');
    if (v.phone.replace(/\D/g, '').length < 8) return say('err', 'Enter a phone number with at least 8 digits so we can call you.');
    if (file && !CV_TYPES[file.type]) return say('err', 'Your CV must be a PDF, a Word file, or a JPG or PNG photo.');
    if (file && file.size > CV_MAX) return say('err', 'Your CV is larger than 5 MB. Send a smaller file, or apply without it and bring it to the interview.');
    if (!configured) return say('err', `Online applications aren’t set up yet. Call or WhatsApp us on ${phone}.`);
    btn.disabled = true; btn.textContent = file ? 'Uploading your CV…' : 'Sending…';
    try {
      let path = null;
      if (file) {
        path = `incoming/${crypto.randomUUID()}.${CV_TYPES[file.type]}`;
        const up = await supabase.storage.from('resumes').upload(path, file, { contentType: file.type, upsert: false });
        if (up.error) path = null;
      }
      btn.textContent = 'Sending…';
      const job = v.job && !String(v.job).startsWith('p') ? v.job : null;
      const { data, error } = await supabase.rpc('apply_for_job', { p_job: job, p_name: v.name.trim(), p_phone: v.phone.trim(), p_email: v.email.trim() || null, p_city: v.city.trim() || null,
        p_experience: v.experience === '' ? null : Number(v.experience), p_current_role: v.role.trim() || null, p_qualifications: v.qualifications.trim() || null,
        p_links: v.links.trim() || null, p_about: v.about.trim() || null, p_resume_path: path, p_keep: form.keep.checked });
      if (error) throw error;
      if (!data || !data.ok) {
        const why = { closed: 'This role has just closed. You can still join the talent pool.', busy: 'We are receiving a lot of applications right now. Try again in a little while.', phone: 'Enter a phone number with at least 8 digits.', name: 'Enter your name.' }[data && data.reason];
        return say('err', why || `That didn’t go through. Try again, or call us on ${phone}.`);
      }
      form.reset();
      say('ok', `Thank you, ${v.name.trim().split(' ')[0]}! Your application ID is ${data.application}${file && !path ? ' (your CV did not upload; bring it to the interview)' : ''}. Our manager will call you, and you can check your status here once we send you an access code.`);
    } catch {
      say('err', `That didn’t go through. Check your connection and try again, or call us on ${phone}.`);
    } finally { btn.disabled = false; btn.textContent = 'Send my application'; }
  });
  const sf = root.querySelector('#statusForm'), out = root.querySelector('#statusOut');
  sf.addEventListener('submit', async e => {
    e.preventDefault();
    const id = sf.id.value.trim().toUpperCase(), pin = sf.pin.value.trim();
    if (!/^JFS-[AC]-\d{1,6}$/.test(id) || !/^\d{6}$/.test(pin)) { out.className = 'status-out err'; out.textContent = 'Enter your ID (like JFS-C-0001 or JFS-A-0001) and the 6-digit access code.'; return; }
    if (!configured) { out.className = 'status-out err'; out.textContent = 'The status check isn’t set up yet.'; return; }
    const btn = sf.querySelector('button'); btn.disabled = true; btn.textContent = 'Checking…';
    const { data, error } = await supabase.rpc('candidate_portal', { p_id: id, p_pin: pin });
    btn.disabled = false; btn.textContent = 'Check my status';
    if (error || !data) { out.className = 'status-out err'; out.textContent = 'Could not check right now. Try again in a moment.'; return; }
    if (!data.ok) { out.className = 'status-out err'; out.textContent = data.reason === 'locked' ? 'Too many wrong codes. Wait 15 minutes and try again.' : 'That ID and access code don’t match. Check the message we sent you.'; return; }
    out.className = 'status-out ok'; out.innerHTML = statusHtml(data); sf.pin.value = '';
  });
}
