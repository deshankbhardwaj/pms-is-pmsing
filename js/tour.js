// Guided tour ("Story mode", v0.5 §14; v0.6): a welcome card and eleven stops that follow the performance cycle
// (plan → assess → review → reward → develop → country → renew) through the VoltBridge personas. Each stop names the
// course idea it shows, and most have "Show me": one live change, put back when the tour moves on.
// Steps whose persona is not in the loaded data are skipped, so the tour also runs on an uploaded organisation.
//
// Motion: between stops the narrator card fades, the spotlight closes like an iris, the next screen loads under
// the dim, the page glides (never jumps) to the next highlight, and the iris opens onto it. Stops on the same
// screen skip the iris: the spotlight follows the content as it glides. Nothing blocks scrolling: the wheel,
// trackpad and touch scroll the page at any time and the spotlight follows. A click on the dimmed page pauses.
import { esc, gsap, RM, volty, avatar, toast, closeDrawer, fmt } from './ui.js';
import { signals } from './feedback.js';

const P = (ctx, key) => ctx.personaId(key);
const orgName = (c) => c.out.org.org_name || 'This organisation';
const short = (n) => String(n || '').replace(/\s*\([^)]*\)\s*$/, '');
// A stop's "demo" makes one change for the audience ("Show me") and puts it back when the tour moves on, closes or
// the presenter presses "Put it back": save() snapshots, run() acts through the screen's own controls and returns
// the selector to spotlight, result() describes what changed (read after the re-run), undo() restores the snapshot.
const setRange = (sel, v) => { const inp = document.querySelector(`#page ${sel}`); if (!inp) return; inp.value = String(v); inp.dispatchEvent(new Event('input', { bubbles: true })); inp.dispatchEvent(new Event('change', { bubbles: true })); };
const ruleUndo = (c, part, saved) => { const r = structuredClone(c.rules); Object.assign(r[part], saved); c.setRules(r); };
const txt = (sel) => (document.querySelector(`#page ${sel}`)?.textContent || '').replace(/\s+/g, ' ').trim();
const STEPS = [
  { id: 'welcome', route: null, target: null, chapter: 'Welcome', title: () => (real() >= 8 ? 'A four-minute tour of PRISM' : 'A quick tour of PRISM'),
    text: (c) => `${c.isSampleOrg() ? `You will follow ${orgName(c)}, a fictional EV maker with people in Pune and Shenzhen,` : `You will follow ${orgName(c)}`} once around the performance cycle: plan, assess, review, reward, develop, then the country rules and a health check. At most stops "Show me" makes a change for you and puts it back when you move on. Scroll freely, or press Esc to stop.`,
    why: 'Every number on every screen comes from one engine run on the loaded data. Change a rule anywhere and the whole app re-runs.' },
  { route: 'dna', target: '#dnaSliders', chapter: 'Plan', concept: 'Strategy sets the PMS', title: 'Vision sets the pace',
    text: (c) => {
      const p = Number(c.out.org.pace);
      return `${c.isSampleOrg() ? `${orgName(c)} sells EVs in a price war, so its Pace is ${p}${p >= 8 ? ' ("cutthroat")' : ''}.` : `${orgName(c)}'s Pace is ${p}.`} Pace decides how often people get feedback, how long an improvement plan runs and how sharp the reward tiers are: ${c.out.cadence.checkins} check-ins, ${c.out.cadence.reviews} reviews and ${c.out.cadence.pip_days} plans right now.`;
    },
    demo: { label: 'Show me: lower Pace to 5', save: (c) => c.state.data.Org[0].pace, run: () => { setRange('#s-pace', 5); return '#dnaSliders'; },
      result: (c) => `At Pace 5: ${c.out.cadence.checkins} check-ins, ${c.out.cadence.reviews} reviews, ${c.out.cadence.pip_days} improvement plans. "What changed" lists every effect.`,
      undo: (c, v) => { c.state.data.Org[0].pace = v; c.rerun(true); }, back: (c, v) => `Pace is back at ${v}.` },
    why: 'Pace ≥ 8 means monthly check-ins, quarterly reviews, sharper 15/75/10 reward tiers and shorter PIPs. The PMS follows the strategy, not habit.' },
  { route: 'jobs', need: ['ritu'], before: (c) => { c.state.sel.role = 'ASM'; }, target: '#jdFlip', who: 'ritu', chapter: 'Plan', concept: 'Job analysis', title: "Ritu's job, on one card",
    text: 'Ritu Deshmukh leads an assembly line in Pune. Her job description comes from observation, time study and critical incidents. Flip the card: her scorecard carries a high-voltage safety gate. Fail it and her rating is capped, whatever her output.',
    why: 'Standardised, safety-critical work is judged best against clear standards. A gate makes safety non-negotiable.' },
  { route: 'methods', needRole: 'BRD', before: (c) => { c.state.sel.mixRole = 'BRD'; c.state.sel.mixMethod = ''; }, target: '[data-mj="okr"]', chapter: 'Assess', concept: 'Traditional and contemporary methods', title: 'A different appraisal for every job',
    text: (c) => {
      const okr = c.out.pools.find((p) => p.role_id === 'BRD')?.methods.items.find((x) => x.id === 'okr')?.pct;
      return `Battery R&D is judged ${okr ? `${okr}% on OKRs` : 'mostly on OKRs'}, because its work is uncertain; Ritu's assembly line gets checklists, BARS and KPIs. Each method has one row: who uses it in industry, who moved away from it, and why PRISM uses it. "Where in PRISM now" is read live from the engine.`;
    },
    demo: { label: 'Show me: ranking', save: (c) => c.state.sel.mixMethod, run: (c) => { c.setSel('mixMethod', 'ranking'); return '[data-mj="ranking"]'; },
      result: () => `GE, Huawei and Alibaba ranked on a curve; Microsoft, Accenture, Infosys and TCS dropped it. PRISM ranks only ${(document.querySelector('#page [data-mj="ranking"] .mj-where')?.lastChild?.textContent || 'the pools that pass its tests').trim()}, for rewards only. The sources are under the row.`,
      undo: (c, v) => { c.state.sel.mixMethod = v; } },
    why: 'No method wins everywhere. Each role is scored on eight job traits plus the company\'s pace, and the three best-fitting methods are blended.' },
  { route: 'ranking', need: ['arjun', 'karan'], scope: 'country', before: (c) => { c.state.sel.pool = 'SAL|IN'; }, target: '#lbCard', who: 'arjun', chapter: 'Assess', concept: 'Forced distribution, for rewards only', title: 'Arjun leads. Karan is capped.',
    text: 'Sales India is a large pool of measurable, individual work, so forced tiers are allowed, for the bonus only. Arjun tops it and earns the Club trip. Karan is #2 on units but failed the fair-selling gate: no top tier, rating capped at 2. Remember Karan: his review is three stops away.',
    why: 'How matters as much as what. The gate is checked before anyone is ranked.' },
  { route: 'ranking', need: ['wang'], scope: 'country', before: (c) => { c.state.sel.pool = 'CSA|CN'; }, target: '#tree', who: 'wang', chapter: 'Assess', concept: 'Pool size and fairness', title: "Wang Fang's pool is too small",
    text: 'Same screen, another pool. Customer Support in Shenzhen has 8 people, so the engine refuses to rank them: in a pool this small, one bad month would decide a tier. They are judged against absolute standards instead.',
    demo: { label: 'Show me: rank pools of 8 or more', save: (c) => ({ min_pool_any_ranking: c.rules.ranking.min_pool_any_ranking, min_pool_forced_distribution: c.rules.ranking.min_pool_forced_distribution }),
      run: () => { setRange('#r-any', 8); return '#tree'; },
      result: (c) => { const p = c.out.pools.find((x) => x.key === 'CSA|CN'); const w = { relative: 'ranked against each other (calibration, no quotas)', forced: 'put into forced tiers', absolute: 'still judged on standards' }[p?.verdict] || 'ranked'; return `With the line at 8, Wang's 8-person pool is now ${w}. One bad month for one person can now move a tier, which is why PRISM's default is 20.`; },
      undo: (c, v) => ruleUndo(c, 'ranking', v), back: (c, v) => `Smallest pool to rank is back at ${v.min_pool_any_ranking}.` },
    why: 'Fewer than 20 comparable people → absolute standards. Fewer than 30 → calibration without quotas.' },
  { route: 'review', need: ['vikram'], before: (c) => { c.state.sel.reviewTab = 'calib'; c.state.sel.calibMgr = P(c, 'vikram'); }, target: '#calibCard', dock: 'left', who: 'vikram', chapter: 'Review', concept: 'Calibration and rater bias', title: 'Vikram rates everyone 4.6',
    // on a phone the five columns scroll sideways: show the 4 and 5 columns, where his team sits
    after: (t) => { const b = t.querySelector('#calib'); if (b && b.scrollWidth > b.clientWidth) b.scrollLeft = b.scrollWidth; },
    text: "Vikram Rao's 24-person team averages 4.65 against a company average of 3.16: a leniency flag. Each card sits where Vikram put it; the evidence may say otherwise. You can drag any card yourself.",
    demo: { label: 'Show me: calibrate to evidence', save: (c) => structuredClone(c.state.calib?.[P(c, 'vikram')] ?? null),
      run: () => { document.querySelector('#page #toEvidence')?.click(); return '#calibCard'; }, wait: 1300,
      result: () => `The cards moved to what the data supports. Board average now ${txt('#boardMean') || '—'}. In a real meeting, the big moves are what the room discusses.`,
      undo: (c, v) => { const m = P(c, 'vikram'); if (v) c.state.calib[m] = v; else delete c.state.calib[m]; if (c.state.route === 'review') c.rerender(); } },
    why: "Calibration is where the manager's view and the evidence meet. His \"leaders built\" score is low too, so the Consultant flags his team." },
  { route: 'review', need: ['karan'], before: (c) => { c.state.sel.reviewTab = 'talk'; c.state.sel.talkPerson = P(c, 'karan'); }, target: '#fbType', who: 'karan', chapter: 'Review', concept: 'Dessler: the appraisal interview', title: "Karan's review meeting",
    text: (c) => {
      const r = c.row(P(c, 'karan'));
      const s = r ? signals(c, r) : null;
      return `PRISM tells Karan's manager which of Dessler's four interview types this is: unsatisfactory but correctable${s?.gate ? `, because the ${short(s.gate.name).toLowerCase()} gate failed` : ''}. Then how to prepare and the four rules for running it. Scroll on: the development plan, what a written warning needs, the engagement guide and emotional intelligence for the manager.`;
    },
    demo: { label: 'Show me: check a sentence', save: (c) => c.state.talk?.[P(c, 'karan')]?.draft ?? '',
      run: () => { const ta = document.querySelector('#page #critText'); if (ta) { ta.value = 'You always miss your targets. Arjun never does.'; ta.dispatchEvent(new Event('input', { bubbles: true })); } return '#critTry'; },
      wait: 450,
      result: () => { const n = document.querySelectorAll('#page #critCheck li.no').length; return `"You always miss your targets. Arjun never does." fails ${n} checks, including "always" and comparing him with a colleague. Rewrite it in the box and the flags clear.`; },
      undo: (c, v) => { const ta = document.querySelector('#page #critText'); if (ta) { ta.value = v; ta.dispatchEvent(new Event('input', { bubbles: true })); } else { c.state.talk ||= {}; (c.state.talk[P(c, 'karan')] ||= {}).draft = v; } } },
    why: 'Dessler\'s four interview types, preparation and guidelines, with Zenger & Folkman\'s research: 57% of people prefer corrective feedback, and 92% say it improves performance when it is delivered well.' },
  { route: 'rewards', before: (c) => { const a = P(c, 'arjun'); if (a) c.state.sel.rewPerson = a; }, target: '#p4pCard', chapter: 'Reward', concept: 'Pay for performance at three levels', title: 'Rewards: individual, group, company',
    text: 'The course\'s three levels of pay for performance, with this year\'s numbers: commission and a kicker for individuals (only after the fair-selling gate), plant gainsharing for groups (paid only above standard and split by attendance, against social loafing), and the company factor for everyone. Scroll on: why pay plans fail, recognition programmes from Indian companies, and whether money alone motivates.',
    demo: { label: 'Show me: bonus only from rating 3', save: (c) => ({ min_rating_for_bonus: c.rules.rewards.min_rating_for_bonus }),
      run: () => { document.querySelector('#page #minRate [data-r="3"]')?.click(); return '#rwBonus'; },
      result: () => `${[...document.querySelectorAll('#page #rwBonus p.small b:first-child')].map((b) => b.textContent.trim()).join(' · ')} now get a bonus. A rating of 2 no longer pays, which answers "why does everyone get one?"`,
      undo: (c, v) => ruleUndo(c, 'rewards', v), back: (c, v) => `The bonus starts at rating ${v.min_rating_for_bonus} again.` },
    why: 'India pays with the April cycle and runs a Diwali sales contest; China pays a year-end bonus before Spring Festival and praises at team level.' },
  { route: 'forge', need: ['zhang'], before: (c) => { c.state.sel.forgePerson = P(c, 'zhang'); c.state.sel.forgeMonth = 0; c.state.forgeAutoplay = true; }, target: '#helix', who: 'zhang', chapter: 'Develop', concept: 'Born 30 · Built 70', title: 'Zhang Wei: 0.7 is a win',
    text: 'Zhang hit 0.7 on stretch OKRs, which counts as success. He is a first-time team lead on a stretch assignment, so the shield keeps him out of ranking. Watch his year build the helix: each stamp is an experience with a reflection and a feedback source.',
    why: 'Arvey et al. (2006): about 30% of the variance in leadership role occupancy was genetic. PRISM never measures that part. It is built to grow the other 70%.' },
  { route: 'lens', need: ['chen'], before: (c) => { c.state.sel.lensPerson = P(c, 'chen'); c.state.sel.lensMode = 'compare'; }, target: '.dark-card', who: 'chen', chapter: 'Country', concept: 'Country rules: India and China', title: 'Chen Jing, two rulebooks',
    text: 'Chen is in the bottom 10% of the China sales pool. The first line of the card is the next step: in China, training or reassignment, because a low rank alone is not a lawful exit ground.',
    demo: { label: 'Show me: the same data in India', save: () => null, run: () => { document.querySelector('#page #flipLens')?.click(); return '.dark-card'; }, wait: 900,
      result: () => 'In India the same data leads to a documented improvement plan. Same person, same numbers, a different lawful next step.', undo: () => {} },
    why: 'China: Labour Contract Law Art. 40(2) and SPC Guiding Case No. 18. Try the IN / CN buttons in the top bar: the whole app re-runs under that country.' },
  { route: 'consultant', target: '.mat', chapter: 'Renew', concept: 'Consulting on performance', title: "The consultant's report",
    text: (c) => `Last stop. A 12-question health check, pre-filled from the data, gives ${orgName(c)} a maturity level and a ranked list of fixes. Below it: the bias detector, the development-room audit, a rollout plan and a risk register. Print it as a consultant's report.`,
    why: 'Consulting and planning on performance, in one place. Change any answer and the radar redraws.' },
];

let demo = null;       // the live "Show me" change on this stop: { d, saved }
let spot = null, card = null, steps = STEPS, i = 0, ctxRef = null, seq = 0, busy = false, target = null, expected = null, skipped = 0, box = null, gliding = false;
// Where the card sits for this stop: beside the highlight, under it, docked at the bottom (the spotlight stops above
// the card: phones, and wide targets too tall to leave room), or docked inside it at the left (calibration board).
let mode = 'beside';
let spacer = null;     // holds the page height while a same-screen stop redraws (see show)
const scroller = () => document.querySelector('#content');
const phone = () => innerWidth < 760;
const barBottom = () => Math.round(document.querySelector('.topbar')?.getBoundingClientRect().bottom || 56);   // two rows on phones
const wait = (ms) => new Promise((res) => setTimeout(res, ms));
const tween = (el, vars) => new Promise((res) => { if (!el) { res(); return; } gsap.to(el, { ...vars, duration: RM ? 0 : vars.duration, onComplete: res, onInterrupt: res }); });
const real = () => steps.filter((s) => s.id !== 'welcome').length;
const num = (k) => steps.slice(0, k + 1).filter((s) => s.id !== 'welcome').length;

/* ---------------- listeners ---------------- */
let rafScroll = 0, rafResize = 0;
const onScroll = () => {
  if (!card || gliding) return;                         // the tour's own glide moves the spotlight itself
  cancelAnimationFrame(rafScroll);
  rafScroll = requestAnimationFrame(() => follow(false));
};
const onResize = () => {
  cancelAnimationFrame(rafResize);
  rafResize = requestAnimationFrame(() => { if (!card || busy) return; if (target) mode = pickMode(target, steps[i]); follow(false); placeCard(box, false); });
};
// Navigation the tour did not start (a link, Back, a typed address) pauses it instead of leaving a stale card.
const onHash = () => { if (card && location.hash.slice(1) !== expected) pause('Tour paused because the page changed. Press <b>▶ Tour</b> to pick up where you left off.'); };
const onDrawer = () => { if (card) pause('Tour paused while you look at a profile. Press <b>▶ Tour</b> to pick up where you left off.'); };
const inSpot = (x, y) => box && x >= box.left && x <= box.left + box.width && y >= box.top && y <= box.top + box.height;
// Clicks on the dimmed page pause the tour; the highlighted part, the card and "What changed" stay usable.
// The tour's own "Show me" clicks (not trusted events) pass through.
// Scrolling is never blocked: nothing covers the page except the (click-through) spotlight.
const outside = (e) => !!card && e.isTrusted !== false && !card.contains(e.target) && !inSpot(e.clientX, e.clientY) && !e.target.closest?.('#toast, #changes, .cb-pop');
const onPointerDown = (e) => { if (outside(e)) e.stopPropagation(); };   // no drag can start under the dim
const onClick = (e) => {
  if (!outside(e)) return;
  e.preventDefault(); e.stopPropagation();
  pause('Tour paused. Press <b>▶ Tour</b> to pick up where you left off.');
};
const onKey = (e) => {
  if (!card || document.querySelector('.cb-pop')) return;      // Esc in an open dropdown closes the dropdown only
  if (e.key === 'Escape') { e.stopPropagation(); stop('Tour closed. Press <b>▶ Tour</b> to start again.'); return; }
  const typing = ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement?.tagName);
  if (typing || busy) return;
  if (e.key === 'ArrowRight') show(i + 1);
  if (e.key === 'ArrowLeft' && i > 0) show(i - 1);
};
// The card sits over the page: a wheel over it still scrolls the page (unless the card itself can scroll).
const onCardWheel = (e) => {
  const c = e.currentTarget;
  const canScroll = c.scrollHeight > c.clientHeight + 1 && ((e.deltaY > 0 && c.scrollTop + c.clientHeight < c.scrollHeight - 1) || (e.deltaY < 0 && c.scrollTop > 0));
  if (!canScroll) scroller()?.scrollBy({ top: e.deltaY, left: 0 });
};

function attach() {
  detach();
  scroller()?.addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', onResize);
  addEventListener('keydown', onKey, true);
  addEventListener('hashchange', onHash);
  document.addEventListener('prism:drawer-open', onDrawer);
  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('click', onClick, true);
  document.body.classList.add('touring');
}
function detach() {
  scroller()?.removeEventListener('scroll', onScroll);
  removeEventListener('resize', onResize); removeEventListener('keydown', onKey, true); removeEventListener('hashchange', onHash);
  document.removeEventListener('prism:drawer-open', onDrawer);
  document.removeEventListener('pointerdown', onPointerDown, true);
  document.removeEventListener('click', onClick, true);
  document.body.classList.remove('touring');
}

function els() {
  if (card) return;
  spot = document.createElement('div'); spot.className = 'tour-spot';
  card = document.createElement('div'); card.className = 'tour-card'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-labelledby', 'tourTitle'); card.tabIndex = -1;
  card.addEventListener('wheel', onCardWheel, { passive: true });
  document.body.append(spot, card);
  gsap.set(spot, { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0, opacity: 0 });
  gsap.set(card, { autoAlpha: 0, left: (innerWidth - Math.min(380, innerWidth * 0.92)) / 2, top: innerHeight / 2 - 120 });
  box = null; mode = 'beside';
}
// Close with local references, so a tour started again straight away gets fresh elements that nothing removes later.
function close(msg) {
  if (!card) return;
  undoDemo(false);
  const s = spot, c = card;
  spot = card = null; target = null; expected = null; box = null; seq++; busy = false; gliding = false;
  spacer?.remove(); spacer = null;
  detach();
  gsap.killTweensOf([s, c]);
  gsap.to([s, c], { opacity: 0, duration: RM ? 0 : 0.25, onComplete: () => { s.remove(); c.remove(); } });
  if (msg) toast(msg, 4200);
}
const pause = (msg) => close(msg);                    // keeps the step: ▶ Tour resumes it
function stop(msg) { i = 0; close(msg); }             // Esc and the last card start from the welcome next time
export function closeTour() { close(); }

/* ---------------- geometry ---------------- */
// The part of the target that is on screen, between the top bar and (on phones) the docked card.
function visible(t) {
  if (!t?.isConnected) return { box: null, off: null };
  const vw = innerWidth, vh = innerHeight, pad = 10, top0 = barBottom() + 4;
  const ch = card?.offsetHeight || 300;
  const limit = mode === 'dock' ? vh - ch - 18 : vh - 8;
  const r = t.getBoundingClientRect();
  const top = Math.max(r.top - pad, top0), bottom = Math.min(r.bottom + pad, limit);
  if (bottom - top > 24) return { box: { left: Math.max(r.left - pad, 6), top, width: Math.min(r.width + pad * 2, vw - 12), height: bottom - top }, off: null };
  return { box: null, off: r.bottom < top0 ? 'above' : 'below' };
}
function setSpot(b, dur = 0) {
  if (!spot) return;
  box = b;
  const to = b ? { left: b.left, top: b.top, width: b.width, height: b.height } : { left: innerWidth / 2, top: innerHeight / 2, width: 0, height: 0 };
  gsap.to(spot, { ...to, opacity: 1, duration: RM ? 0 : dur, ease: 'power3.inOut', overwrite: 'auto' });
}
// Keep the spotlight on the target while the user scrolls; say where it went when it leaves the screen.
function follow(animate) {
  const v = visible(target);
  if (target) setSpot(v.box, animate ? 0.35 : 0.12);
  const back = card?.querySelector('.tour-return');
  if (back) {
    back.hidden = !target || !!v.box;
    if (v.off) back.textContent = v.off === 'above' ? '↑ Back to the highlight' : '↓ Back to the highlight';
  }
}
function placeCard(b, animate = true) {
  if (!card) return;
  const vw = innerWidth, vh = innerHeight;
  const ch = card.offsetHeight || 300, cw = card.offsetWidth || Math.min(380, vw * 0.92);
  let x, y;
  if (mode === 'dock') { x = phone() || !b ? (vw - cw) / 2 : Math.min(vw - cw - 14, Math.max(14, b.left + (b.width - cw) / 2)); y = vh - ch - 10; }
  else if (!b) { x = (vw - cw) / 2; y = (vh - ch) / 2; }
  else if (mode === 'left') { x = Math.max(14, b.left + 12); y = vh - ch - 14; }
  else if (b.left + b.width + cw + 24 < vw) { x = b.left + b.width + 16; y = Math.min(Math.max(barBottom() + 14, b.top), vh - ch - 14); }
  else if (b.left - cw - 24 > 0) { x = b.left - cw - 16; y = Math.min(Math.max(barBottom() + 14, b.top), vh - ch - 14); }
  else if (b.top + b.height + ch + 20 < vh) { x = Math.min(vw - cw - 14, Math.max(14, b.left)); y = b.top + b.height + 12; }
  else if (b.top - ch - 12 > barBottom()) { x = Math.min(vw - cw - 14, Math.max(14, b.left)); y = b.top - ch - 12; }
  else { x = vw - cw - 18; y = vh - ch - 18; }
  gsap.to(card, { left: x, top: Math.max(8, y), duration: animate && !RM ? 0.45 : 0, ease: 'power3.out', overwrite: 'auto' });
}
// Pick the card's place for a stop from the target's size, once the card holds the stop's words.
function pickMode(t, s) {
  if (phone()) return 'dock';
  if (s?.dock === 'left') return 'left';
  if (!t) return 'beside';
  const r = t.getBoundingClientRect(), cw = card?.offsetWidth || 380, ch = card?.offsetHeight || 300;
  if (r.right + cw + 34 < innerWidth || r.left - cw - 34 > 0) return 'beside';
  return r.height + 20 + ch + 24 < innerHeight - barBottom() ? 'below' : 'dock';
}
// Where the page should scroll: a target with the card beside it is centred when it fits; otherwise it goes just
// under the top bar, so the card fits underneath (or docks below the part that shows) instead of covering it.
function scrollGoal(t) {
  const sc = scroller();
  if (!t?.isConnected || !sc) return null;
  const r = t.getBoundingClientRect();
  const top = barBottom() + 14;
  let delta;
  if (mode !== 'beside') delta = r.top - top;
  else {
    const free = innerHeight - top - 8;
    delta = r.height > free ? r.top - top : r.top - top - (free - r.height) / 2;
  }
  return Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + delta));
}
// A glide, not a jump. While it runs the spotlight chases the target (stops on the same screen) or stays closed.
function glideTo(t, chase) {
  const sc = scroller(), goal = scrollGoal(t);
  if (goal === null || Math.abs(goal - sc.scrollTop) < 4) return Promise.resolve();
  const o = { y: sc.scrollTop };
  const dist = Math.abs(goal - o.y);
  gliding = true;
  return new Promise((res) => {
    gsap.to(o, {
      y: goal, duration: RM ? 0 : Math.min(0.9, 0.35 + dist / 2400), ease: 'power2.inOut',
      onUpdate: () => {
        sc.scrollTop = o.y;
        if (chase && spot) { const v = visible(t); if (v.box) { gsap.set(spot, { left: v.box.left, top: v.box.top, width: v.box.width, height: v.box.height }); box = v.box; } }
      },
      onComplete: () => { gliding = false; res(); }, onInterrupt: () => { gliding = false; res(); },
    });
  });
}
async function find(sel) {
  for (let k = 0; k < 40; k++) { const e = document.querySelector(`#page ${sel}`); if (e) return e; await wait(50); }
  return null;
}
async function pageSwap(old) {
  for (let k = 0; k < 40; k++) { const p = document.querySelector('#page'); if (p && p !== old) return p; await wait(30); }
  return document.querySelector('#page');
}
// The page's entrance motion (cards rising in) runs under the closed iris; finish it before measuring the target.
function finishEntrance(page) {
  if (!page) return;
  gsap.getTweensOf([page, ...page.querySelectorAll('.card, .ph .wi, .ph .eyebrow, .ph .sub')]).forEach((t) => t.progress(1));
}
function closeMenu() {
  document.querySelector('#side')?.classList.remove('open');
  document.querySelector('#sideScrim')?.classList.remove('on');
  document.querySelector('#menuBtn')?.setAttribute('aria-expanded', 'false');
}

/* ---------------- Show me ---------------- */
// Put back the stop's live change. Called before the tour moves on or closes, and by "Put it back".
function undoDemo(quiet) {
  if (!demo || !ctxRef) return false;
  const { d, saved } = demo;
  demo = null;
  try { d.undo(ctxRef, saved); } catch (e) { console.warn('tour undo', e); }
  // the demo's "What changed" panel describes a change that is now undone: close it
  document.getElementById('changesX')?.click();
  const msg = d.back?.(ctxRef, saved);
  if (msg && !quiet) toast(esc(msg), 2600);
  return true;
}
async function runDemo() {
  const s = steps[i], d = s?.demo, ctx = ctxRef;
  if (!d || demo || busy || !card) return;
  const token = seq;
  busy = true;
  card.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  demo = { d, saved: d.save(ctx) };
  const sel = d.run(ctx);
  await wait(RM ? 80 : (d.wait ?? 380));
  if (token !== seq || !card) return;
  const t = sel ? await find(sel) : target;
  if (token !== seq || !card) return;
  if (t) target = t;
  const res = card.querySelector('.tres');
  if (res) { res.textContent = d.result(ctx); res.hidden = false; }
  const btn = card.querySelector('[data-a="demo"]');
  if (btn) { btn.dataset.a = 'undo'; btn.textContent = '↺ Put it back'; btn.classList.add('done'); }
  mode = pickMode(target, s);
  if (target) await glideTo(target, true);
  if (token !== seq || !card) return;
  const v = visible(target);
  setSpot(v.box, 0.45);
  placeCard(v.box, true);
  follow(false);
  card.querySelectorAll('button').forEach((b) => { b.disabled = false; });
  busy = false;
}

/* ---------------- steps ---------------- */
function fill(s, ctx) {
  const whoRow = s.who ? ctx.row(P(ctx, s.who)) : null;
  const text = typeof s.text === 'function' ? s.text(ctx) : s.text;
  const title = typeof s.title === 'function' ? s.title(ctx) : s.title;
  const n = real(), k = num(i), welcome = s.id === 'welcome';
  card.classList.remove('final');
  card.innerHTML = `<div class="who">${whoRow ? avatar(whoRow.emp.name) : volty('happy')}<div><div class="step">${welcome ? `Welcome · ${n} stops` : `Step ${k} of ${n} · ${esc(s.chapter)}`}</div><h2 class="h5" id="tourTitle">${esc(title)}</h2></div></div>
    ${s.concept ? `<div class="tconcept"><span>Course link</span>${esc(s.concept)}</div>` : ''}
    <p>${esc(text)}</p>${s.demo ? `<button class="btn sm tour-demo" data-a="demo">▶ ${esc(s.demo.label)}</button><p class="tres" aria-live="polite" hidden></p>` : ''}${welcome && skipped ? `<p class="small muted">${skipped} ${skipped === 1 ? 'stop does' : 'stops do'} not fit the loaded data or the current settings and ${skipped === 1 ? 'is' : 'are'} skipped.</p>` : ''}<div class="why-tip" hidden>${esc(s.why)}</div>
    <button class="tour-return" type="button" hidden>↑ Back to the highlight</button>
    ${welcome ? '' : `<div class="tdots" aria-hidden="true">${steps.filter((x) => x.id !== 'welcome').map((_, j) => `<i class="${j === k - 1 ? 'on' : j < k - 1 ? 'done' : ''}"></i>`).join('')}</div>`}
    <div class="row between tour-btns"><div class="row" style="gap:6px">${welcome ? '' : '<button class="btn light sm" data-a="back" aria-label="Previous step">←</button>'}<button class="btn light sm" data-a="why" aria-expanded="false">Why?</button>${k > 1 ? '<button class="btn ghost sm" data-a="restart">↺ Start over</button>' : ''}</div>
    <div class="row" style="gap:6px">${welcome ? '' : '<button class="btn ghost sm" data-a="try">Try it yourself</button>'}<button class="btn pri sm" data-a="next">${welcome ? 'Start the tour →' : i === steps.length - 1 ? 'Finish' : 'Next →'}</button></div></div>`;
  wire();
}

async function show(n) {
  const ctx = ctxRef;
  if (!card || !ctx) return;
  undoDemo(false);
  const token = ++seq;
  const live = () => token === seq && !!card;
  busy = true;
  card.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  i = Math.max(0, n);
  if (i >= steps.length) { busy = false; final(); return; }
  const s = steps[i];
  closeMenu();
  closeDrawer({ silent: true });
  const here = !s.route || (ctx.state.appOpen && ctx.state.route === s.route && !!document.querySelector('#page'));
  // 1 · out: the card fades; between screens the spotlight closes like an iris
  const shown = Number(gsap.getProperty(card, 'opacity')) > 0.05;
  await Promise.all([
    shown ? tween(card, { autoAlpha: 0, y: 8, duration: 0.2, ease: 'power2.in' }) : null,
    !here && box ? tween(spot, { left: box.left + box.width / 2, top: box.top + box.height / 2, width: 0, height: 0, duration: 0.3, ease: 'power2.in' }) : null,
  ]);
  if (!live()) return;
  if (!here) box = null;
  // 2 · the screen
  s.before?.(ctx);
  if (s.route) {
    expected = s.route;
    if (here) {
      // same screen: redraw in place, keep the scroll. A shorter redraw (fewer leaderboard rows, say) would clamp
      // the scroll and jump, so a spacer holds the old height until the glide has landed.
      const sc = scroller(), top = sc.scrollTop, h = sc.scrollHeight;
      ctx.rerender();
      const short = h - sc.scrollHeight;
      if (short > 0) { spacer?.remove(); spacer = document.createElement('div'); spacer.className = 'tour-spacer'; spacer.style.height = `${short}px`; sc.append(spacer); sc.scrollTop = top; }
    }
    else {
      const old = document.querySelector('#page');
      ctx.go(s.route);
      const page = await pageSwap(old);
      await wait(RM ? 0 : 320);                            // a moment of the page arriving under the dim
      if (!live()) return;
      finishEntrance(page);
    }
  }
  if (!live()) return;
  // 3 · the target, the card's words, the glide
  const t = s.target ? await find(s.target) : null;
  if (!live()) return;
  target = t;
  fill(s, ctx);
  card.querySelectorAll('button').forEach((b) => { b.disabled = true; });
  mode = pickMode(t, s);
  if (t) { s.after?.(t); await glideTo(t, here && !!box); }
  if (!live()) return;
  if (spacer) { const sp = spacer; spacer = null; gsap.to(sp, { height: 0, duration: RM ? 0 : 0.3, ease: 'power2.out', onComplete: () => sp.remove() }); }
  // 4 · in: the iris opens on the target (or the spotlight settles on it) and the card slides in beside it
  const v = visible(t);
  if (!box && v.box) gsap.set(spot, { left: v.box.left + v.box.width / 2, top: v.box.top + v.box.height / 2, width: 0, height: 0, opacity: 1 });
  setSpot(v.box, 0.5);
  placeCard(v.box, false);
  gsap.fromTo(card, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: RM ? 0 : 0.38, delay: RM ? 0 : 0.12, ease: 'power3.out' });
  follow(false);
  card.querySelectorAll('button').forEach((b) => { b.disabled = false; });
  card.querySelector('[data-a="next"]')?.focus({ preventScroll: true });
  busy = false;
}
async function final() {
  if (!card) return;
  const ctx = ctxRef;
  const token = ++seq;
  busy = true;
  target = null; expected = location.hash.slice(1);
  await Promise.all([tween(card, { autoAlpha: 0, y: 8, duration: 0.2 }), tween(spot, { opacity: 0, duration: 0.35 })]);
  if (token !== seq || !card) return;
  box = null; mode = 'beside';                          // the page is no longer dimmed and stays usable behind the last card
  card.classList.add('final');
  card.innerHTML = `<div class="who">${volty('happy')}<div><div class="step">Tour complete</div><h2 class="h5" id="tourTitle">One engine, one industry so far</h2></div></div>
    <p>You have seen ${esc(orgName(ctx))}'s PMS from vision to payout. Switch the industry and the same engine produces a different PMS: different roles, gates, ranking verdicts and country rules. Pharma (Helixa) is the next build.</p>
    <div class="why-tip">Explore freely: every number opens a "why". The Data Hub takes your own organisation's workbook.</div>
    <div class="row between tour-btns"><button class="btn light sm" data-a="industry">Switch industry →</button><div class="row" style="gap:6px"><button class="btn light sm" data-a="data">Use my data</button><button class="btn pri sm" data-a="end">Explore freely</button></div></div>`;
  wire();
  gsap.set(card, { left: (innerWidth - card.offsetWidth) / 2, top: Math.max(8, (innerHeight - card.offsetHeight) / 2) });
  gsap.fromTo(card, { autoAlpha: 0, scale: 0.92, y: 0 }, { autoAlpha: 1, scale: 1, duration: RM ? 0 : 0.5, ease: 'back.out(1.6)' });
  card.querySelector('[data-a="end"]')?.focus({ preventScroll: true });
  busy = false;
  const b = card.getBoundingClientRect();
  import('./ui.js').then((u) => u.confetti?.(b.left + b.width / 2, b.top));
}
function wire() {
  card.querySelector('.tour-return')?.addEventListener('click', async () => { if (busy || !target) return; await glideTo(target, false); follow(true); });
  card.querySelectorAll('[data-a]').forEach((b) => b.addEventListener('click', () => {
    if (busy) return;                                   // a double-click must not skip a step
    const a = b.dataset.a;
    if (a === 'demo') runDemo();
    else if (a === 'undo') { undoDemo(true); show(i); }
    else if (a === 'next') show(i + 1);
    else if (a === 'back') show(Math.max(0, i - 1));
    else if (a === 'restart') show(steps[0]?.id === 'welcome' ? 1 : 0);
    else if (a === 'why') { const w = card.querySelector('.why-tip'); w.hidden = !w.hidden; b.setAttribute('aria-expanded', String(!w.hidden)); placeCard(box, true); }
    else if (a === 'try') pause('Tour paused. Press <b>▶ Tour</b> in the top bar to pick up where you left off.');
    else if (a === 'end') stop();
    else if (a === 'industry') { const c = ctxRef; stop(); c.go('home'); setTimeout(() => document.querySelector('#lensPick')?.scrollIntoView({ behavior: RM ? 'auto' : 'smooth', block: 'center' }), RM ? 0 : 500); }
    else if (a === 'data') { const c = ctxRef; stop(); c.go('data'); }
  }));
}

export function startTour(ctx) {
  ctxRef = ctx;
  // a stop is skipped when its persona is not in the data, or when it tells a country-pool story and the Ranking
  // Engine pools India and China together
  const scope = ctx.rules.ranking.pool_scope === 'together' ? 'together' : 'country';
  steps = STEPS.filter((s) => (!s.need || s.need.every((k) => P(ctx, k))) && (!s.needRole || ctx.out.pools.some((p) => p.role_id === s.needRole)) && (!s.scope || s.scope === scope));
  skipped = STEPS.length - steps.length;
  const resume = card ? i : (i > 0 && i < steps.length ? i : 0);
  els();
  attach();
  show(resume);
}
