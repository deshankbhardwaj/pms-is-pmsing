// Feedback toolkit for the Review & Delivery "Feedback conversation" tab (M6):
// signals before the meeting, the appraisal-interview checklist, handling a defensive employee,
// delivering criticism (with a phrase check), and what the research says (Zenger & Folkman, Dessler, Meyer et al.).
// v0.6 adds the course's review-meeting material: Dessler's four interview types, preparing and running the
// interview, the development plan and formal written warning, the engagement guide, and emotional intelligence.
// Everything is built from the person's own data; nothing is invented about them.
import * as UI from './ui.js';
import { smart } from './modules/kpis.js';
const { esc } = UI;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const RATING = ['', 'Unsatisfactory', 'Developing', 'Solid', 'Strong', 'Outstanding'];

// The appraisal-interview checklist (Dessler, Human Resource Management, "appraisal interview" checklist).
export const CHECKLIST = [
  'Did you discuss the goals and objectives established for the employee?',
  'Are you and the employee clear on the areas of agreement and disagreement?',
  'Did you and the employee cover all the positive skills, traits and accomplishments?',
  'Did you give the employee a sense of duty?',
  'Are you both clear where improvement is required?',
  'What training or development recommendations did you agree on?',
  'Did you confirm what your part and your employee\'s part will be?',
  'Did you reset good objectives for the next appraisal period?',
  'Do the goals follow the SMART system (specific, measurable, achievable, relevant, time-bound)?',
];

// "Fair-selling compliance (no fake bookings…)" → "Fair-selling compliance" inside a sentence
const short = (n) => String(n || '').replace(/\s*\([^)]*\)\s*$/, '');
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const nums = (xs) => xs.map(Number).filter((x) => Number.isFinite(x));

// What the data says about this conversation before it starts.
export function signals(ctx, r) {
  const id = r.emp.emp_id;
  const fb = ctx.idx.fb.get(id) || [];
  const rel = (k) => nums(fb.filter((f) => f.relationship === k).map((f) => f.score));
  const self = mean(rel('self')), mgr = mean(rel('manager'));
  const cis = [...(ctx.idx.checkins.get(id) || [])].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const expected = Number(ctx.out.cadence.checkins_per_year) || 4;
  const gate = r.result.gates.find((g) => g.passed === false);
  const rating = r.result.rating;
  const proposal = mgr === null ? null : Math.max(1, Math.min(5, Math.round(mgr)));
  const manager = ctx.out.bias.managers.find((m) => m.manager_id === r.emp.manager_id);
  const kudos = (ctx.data.Recognition || []).filter((x) => x.to_emp_id === id);
  const reasons = [];
  if (gate) reasons.push(`the failed ${short(gate.name).toLowerCase()} gate`);
  if (rating && rating <= 2) reasons.push(`a rating of ${rating} (${RATING[rating]})`);
  if (proposal !== null && rating && proposal - rating >= 2) reasons.push(`your 360 scores for them average ${UI.fmt(mgr, 1)}, but the evidence says ${rating}`);
  if (self !== null && mgr !== null && self - mgr >= 0.75) reasons.push(`they rate themselves ${UI.fmt(self, 1)} against your ${UI.fmt(mgr, 1)}`);
  return {
    self, mgr, proposal, rating, gate, cis, expected, last: cis[cis.length - 1]?.date || null, manager, kudos,
    surprise: proposal !== null && rating ? proposal - rating >= 2 : false,
    fewCheckins: cis.length < Math.ceil(expected * 0.75),
    reasons, risk: reasons.length >= 2 ? 'high' : reasons.length === 1 ? 'some' : 'low',
  };
}

// One line of evidence per checklist item, from the person's data.
function evidence(ctx, r, s) {
  const first = String(r.emp.name).split(' ')[0];
  const ks = ctx.idx.kpisByRole.get(r.emp.role_id) || [];
  const goals = ctx.idx.devGoals.get(r.emp.emp_id) || [];
  const items = [...r.result.items].filter((i) => i.score !== null).sort((a, b) => b.score - a.score);
  const best = items.slice(0, 2), worst = items.filter((i) => i.score < 3).slice(-2).reverse();
  const fb = ctx.idx.fb.get(r.emp.emp_id) || [];
  const comps = new Map();
  for (const f of fb) {
    const c = comps.get(f.comp_id) || { self: [], others: [] };
    (f.relationship === 'self' ? c.self : c.others).push(Number(f.score));
    comps.set(f.comp_id, c);
  }
  const cname = (id) => ctx.idx.competency.get(id)?.name || id;
  const compRows = [...comps].map(([id, c]) => ({ id, self: mean(nums(c.self)), others: mean(nums(c.others)) }));
  const withSelf = compRows.filter((c) => c.self !== null && c.others !== null).sort((a, b) => Math.abs(b.self - b.others) - Math.abs(a.self - a.others));
  const bestComp = compRows.filter((c) => c.others !== null).sort((a, b) => b.others - a.others)[0];
  const role = ctx.idx.role.get(r.emp.role_id) || {};
  const gates = ks.filter((k) => k.type === 'Gate');
  const course = r.tna.gaps.flatMap((g) => g.courses.map((c) => ({ ...c, source: g.source }))).slice(0, 2);
  const cc = ctx.lensCountry(r.emp);
  const fyStart = Number(ctx.idx.country.fy_start_month?.[cc]) || (cc === 'IN' ? 4 : 1);
  const scored = ks.filter((k) => k.type !== 'Gate');
  const smartOk = scored.filter((k) => smart(k).every(([, , ok]) => ok));
  const misses = scored.filter((k) => !smart(k).every(([, , ok]) => ok)).map((k) => `${k.kpi_name} (missing ${smart(k).filter(([, , ok]) => !ok).map(([, t]) => t.toLowerCase()).join(', ')})`);
  const item = (i) => `${esc(i.name)}: ${esc(i.value)} (score ${UI.fmt(i.score, 1)})`;
  return [
    `${ks.length} measures on ${esc(first)}'s scorecard${ks.length ? `: ${esc(ks.slice(0, 3).map((k) => k.kpi_name).join(', '))}${ks.length > 3 ? '…' : ''}` : ''}. ${goals.length} development goal${goals.length === 1 ? '' : 's'} on file.`,
    withSelf.length
      ? `Furthest apart: ${esc(cname(withSelf[0].id))} (self ${UI.fmt(withSelf[0].self, 1)}, others ${UI.fmt(withSelf[0].others, 1)}). Closest: ${esc(cname(withSelf[withSelf.length - 1].id))}.${s.surprise ? ` Your own 360 scores average ${UI.fmt(s.mgr, 1)}; the evidence says ${s.rating}.` : ''}`
      : `No self-rating on file: ask ${esc(first)} to rate themselves first, so the agreements and disagreements are on the table.${s.surprise ? ` Your own 360 scores average ${UI.fmt(s.mgr, 1)}; the evidence says ${s.rating}.` : ''}`,
    `${best.length ? best.map(item).join('; ') : 'No KPI results yet'}${bestComp ? `. Strongest behaviour: ${esc(cname(bestComp.id))} (${UI.fmt(bestComp.others, 1)} from others)` : ''}. ${s.kudos.length} kud${s.kudos.length === 1 ? 'o' : 'os'} received this year${s.kudos.length ? ` (${esc([...new Set(s.kudos.map((k) => k.badge))].slice(0, 3).join(', '))})` : ''}.`,
    `${role.purpose ? `Why the role exists: ${esc(role.purpose)}` : 'Link each goal to the scorecard it feeds.'}${gates.length ? ` Non-negotiable: ${esc(gates.map((g) => g.kpi_name).join(', '))}.` : ''}`,
    `${s.gate ? `Gate not met: ${esc(s.gate.name)}${s.gate.failedPeriods?.length ? ` (${esc(s.gate.failedPeriods.join(', '))})` : ''}. ` : ''}${worst.length ? `Below target: ${worst.map(item).join('; ')}.` : s.gate ? '' : 'Nothing is below target: agree one stretch area instead.'}`,
    course.length ? course.map((c) => `${esc(c.source)} → ${esc(c.name)} (${esc(c.mode)}, ${esc(c.status)})`).join('; ') : `No training gap in the data: offer a stretch experience (Leadership Forge) or a coaching goal.`,
    `${esc(first)}: owns the plan for ${esc((worst[0] || s.gate || best[0])?.name?.toLowerCase() || 'the next goal')}. You: ${esc(ctx.out.cadence.checkins)} check-ins${course[0] ? `, book ${esc(course[0].name)}` : ''}, and clear the blockers you own.`,
    `The next performance year starts in ${MONTHS[(((fyStart - 1) % 12) + 12) % 12]} (${cc === 'IN' ? 'India' : 'China'} rules). Set next year's targets in the KPI & OKR Library.`,
    scored.length ? `${smartOk.length} of ${scored.length} of the role's measures pass all five SMART tests${misses.length ? `. Fix: ${esc(misses.slice(0, 2).join('; '))}` : ''}.` : 'No scored measures for this role yet.',
  ];
}

const DEFENSIVE = (first, s) => [
  ['Recognise defensive behaviour as normal', 'Denial, blaming others, anger or going quiet are normal ways to protect self-esteem. Don\'t take it personally and don\'t push harder.', `"It's natural to see this differently, ${first}. Let's look at the numbers together."`],
  ['Never attack a person\'s defences', 'Don\'t explain the person to themselves ("You\'re only saying that because…"). Stay on the specific behaviour and the evidence.', s.gate ? `"Let's stay with ${s.gate.failedPeriods?.length ? s.gate.failedPeriods.join(' and ') : 'the quarters'}, when the ${short(s.gate.name).toLowerCase()} check wasn't met."` : '"Let\'s stay with what happened and what we can change."'],
  ['Postpone action', 'If emotions run high, stop. Give the person time to think and meet again in a day or two. (Pause the decision, not the conversation: the talk itself should not be put off.)', '"Let\'s take a break and pick this up on Thursday, once we\'ve both had time to think."'],
  ['Recognise your own limitations', 'You are a manager, not a counsellor. If the problem is personal (health, family, stress), say so kindly and point to HR or an assistance programme.', '"That sounds hard. HR can put you in touch with someone who can help with that part."'],
];
const CRITICISM = [
  ['Let the person keep their dignity', 'Talk about the work, never the person: no labels such as lazy or careless.'],
  ['Criticise in private, and constructively', 'One-to-one, and always with what should happen next.'],
  ['Give daily feedback, so the review has no surprises', 'Nothing in the review should be news. If it is, the check-ins failed, not the employee.'],
  ['Never say the person is always wrong', '"Always" and "never" are rarely true and start an argument about the word, not the work.'],
  ['Be objective and free of bias', 'Cite numbers, dates and examples; check your own rating pattern first.'],
];

// Plain-language check of a sentence a manager plans to say (one row per rule, plus two Folkman habits).
export function checkPhrase(text) {
  const t = String(text || '');
  const has = (re) => re.test(t);
  const label = t.match(/\b(lazy|careless|useless|hopeless|stupid|incompetent|sloppy|attitude problem|bad attitude|unprofessional|disappointment|a failure|clueless)\b/i);
  const youAre = t.match(/\byou(?:'re| are) (?:so |too |really |just )?(?:a |an )?(\w+)/i);
  const abs = t.match(/\b(always|never|every time|constantly|all the time|nothing right|everything wrong)\b/i);
  const fact = has(/\d/) || has(/\b(Q[1-4]|quarter|month|week|target|kpi|gate|check|units|score|percent|%)\b/i);
  const next = has(/\b(next|going forward|from now|let's|let us|could you|can we|will you|plan|by the|try|aim|agree)\b/i);
  const compare = t.match(/\b(unlike|compared (?:to|with)|why can't you be like|as good as)\b/i);
  const ask = has(/\?/);
  const sentences = t.split(/[.!?]+/).filter((x) => x.trim().length > 3).length;
  return [
    [1, !label && !(youAre && /^(lazy|careless|useless|hopeless|stupid|incompetent|sloppy|unprofessional|failure|clueless|wrong)$/i.test(youAre[1] || '')), label ? `Drop the label "${label[1]}": describe what happened instead.` : 'Talks about the work, not the person.'],
    [2, next, next ? 'Says what should happen next.' : 'Add what should happen next ("Next quarter, let\'s…").'],
    [4, !abs, abs ? `"${abs[1]}" turns one gap into a verdict on the person. Name the specific times.` : 'No "always" or "never".'],
    [5, fact && !compare, compare ? 'Don\'t compare them with colleagues: compare with the target.' : fact ? 'Cites a fact (a number, a period, a target).' : 'Add a fact: a number, a quarter or the target.'],
    ['F', ask, ask ? 'Asks for their view (Folkman: asking rather than telling shows respect).' : 'Ask for their view before you describe the change you want.'],
    ['F', sentences <= 4, sentences <= 4 ? 'Short enough: one or two issues.' : 'Long: keep it to one or two issues per conversation (Folkman).'],
  ];
}

function draftFor(r, s) {
  const items = [...r.result.items].filter((i) => i.score !== null).sort((a, b) => a.score - b.score);
  if (s.gate) return `In ${s.gate.failedPeriods?.join(' and ') || 'this year'}, the ${short(s.gate.name).toLowerCase()} check was not met, so the rating is capped this year. What got in the way? Next quarter, let's agree how every deal passes the check.`;
  if (items[0] && items[0].score < 3) return `On ${items[0].name.toLowerCase()} you averaged ${items[0].value} this year, below the target. What would help? Let's aim for the target by the next review.`;
  return 'Your results are on target. Which one area do you want to stretch next year, and how can I help?';
}


// ---- v0.6: the course's review-meeting material ----
// Dessler's four types of appraisal interview, each with its own objective.
const TYPES = [
  ['sp', 'Satisfactory, promotable', 'Talk about career plans and agree a specific plan for the education and experience the next job needs.'],
  ['sn', 'Satisfactory, not promotable', 'Keep performance where it is. Find out what matters to the person (time off, a small bonus, more responsibility) and reward that instead of a promotion.'],
  ['uc', 'Unsatisfactory, correctable', 'Lay out an action plan to correct the performance: steps to take, a measure of success and a date.'],
  ['uu', 'Unsatisfactory, uncorrectable', 'Often no interview: the choice is to tolerate the performance for now or to let the person go.'],
];
const unsat = (r) => !(r.result.rating >= 3) || r.result.gates.some((g) => g.passed === false);
export function interviewType(r) {
  if (unsat(r)) return 'uc';
  return r.nineBox?.track === 'Accelerate' ? 'sp' : 'sn';
}
const lc = (t) => (/^[A-Z][a-z]/.test(String(t)) ? String(t)[0].toLowerCase() + String(t).slice(1) : String(t));
const unq = (t) => String(t || '').replace(/[.\s]+$/, '');
const unit = (k) => (k?.unit ? (/^%/.test(k.unit) ? k.unit : ` ${k.unit}`) : '');
const addDays = (iso, n) => { const d = new Date(`${iso}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const nice = (iso) => { const [y, m, d] = String(iso).split('-').map(Number); return y ? `${d} ${MONTHS[m - 1]} ${y}` : String(iso || ''); };
const kpiOf = (ctx, r, id) => (ctx.idx.kpisByRole.get(r.emp.role_id) || []).find((k) => k.kpi_id === id);
// The one thing this talk is about: a failed gate first, then the weakest scored measure.
function focusOf(ctx, r, s) {
  if (s.gate) { const k = kpiOf(ctx, r, s.gate.kpi_id); return { name: short(s.gate.name), fact: `${short(s.gate.name)} not met in ${s.gate.failedPeriods?.length ? s.gate.failedPeriods.join(' and ') : 'this year'}`, std: 'the rule that every period must pass', below: true }; }
  const i = [...r.result.items].filter((x) => x.score !== null).sort((a, b) => a.score - b.score)[0];
  if (!i) return null;
  const k = kpiOf(ctx, r, i.kpi_id);
  return { name: i.name, fact: `${i.name}: ${UI.fmt(i.value, 1)}${unit(k)}${k ? ` against a target of ${k.target}` : ''}`, std: k ? `the target of ${k.target}${unit(k)}` : 'the target', below: i.score < 3 };
}

function typeCard(ctx, r, s, first) {
  const t = interviewType(r);
  const count = { sp: 0, sn: 0, uc: 0 };
  for (const x of ctx.out.employees) count[interviewType(x)]++;
  const leads = (ctx.data.Employees || []).some((e) => e.manager_id === r.emp.emp_id);
  const role = ctx.idx.role.get(r.emp.role_id) || {};
  const nStd = (ctx.idx.kpisByRole.get(r.emp.role_id) || []).length;
  const f = focusOf(ctx, r, s);
  const pip = Math.max(...(String(ctx.out.cadence.pip_days).match(/\d+/g) || ['60']).map(Number));
  const why = t === 'sp' ? `Rating ${s.rating} with every gate passed, and the nine-box says ${esc(r.nineBox.label)} → Accelerate.`
    : t === 'sn' ? `Rating ${s.rating} with every gate passed; the nine-box says ${esc(r.nineBox?.label || '—')} → ${esc(r.nineBox?.track || '—')}, not Accelerate.`
      : s.gate ? `The ${esc(short(s.gate.name).toLowerCase())} gate was not met, so the rating is capped.` : `Rating ${s.rating} (${RATING[s.rating]}), below the standard of 3.`;
  return `<div class="card mt" id="fbType"><h2 class="s">Which appraisal interview this is</h2>
    <p class="why">Dessler: a manager meets four kinds of appraisal interview, each with its own objective. Bars show how many of the ${ctx.out.employees.length} people fall in each.</p>
    <div class="itypes mt">${TYPES.map(([k, h, obj]) => `<div class="it${k === t ? ' on' : ''}"${k === t ? ' aria-current="true"' : ''}><b>${esc(h)}</b><p>${esc(obj)}</p>
      <span class="it-n">${k === 'uu' ? 'Manager\'s call, never the data' : `${count[k]} people`}</span>${k === 'uu' ? '' : `<i style="width:${(100 * count[k]) / Math.max(1, ctx.out.employees.length)}%"></i>`}</div>`).join('')}</div>
    <p class="it-why mt"><b>${esc(first)}: ${esc(TYPES.find(([k]) => k === t)[1].toLowerCase())}.</b> ${why}${t === 'uc' ? ` PRISM never marks anyone uncorrectable: that is a judgement after a ${pip}-day improvement plan has failed, recorded in a written warning.` : ''}</p>
    <div class="moves mt">
      <div><span class="lab">Prepare</span><p>Review the job description (${role.purpose ? `"${esc(unq(role.purpose))}"` : 'role purpose'}), compare results with the ${nStd} standards on the scorecard, and read previous appraisals (PRISM holds this year only). Give at least a week's notice; book ${leads ? '1 to 2 hours (manages people)' : 'under an hour'}, in private, with no interruptions.</p></div>
      <div><span class="lab">1 · Use objective work data</span><p>${f ? esc(f.fact) : 'No KPI results yet: use attendance and output records.'}</p></div>
      <div><span class="lab">2 · Don't get personal</span><p>Compare with ${f ? esc(f.std) : 'the standard'}, never with colleagues ("He's quicker than you").</p></div>
      <div><span class="lab">3 · Encourage ${esc(first)} to talk</span><p>"What do you think we can do about ${esc(lc(f?.name || 'this'))}?" Then "Go on." Restate the last point as a question: "You don't think the target is reachable?"</p></div>
      <div><span class="lab">4 · Get agreement</span><p>${esc(first)} leaves knowing what is going right, what is not, and the plan below with targets and dates.</p></div>
    </div></div>`;
}

function planRows(ctx, r, s) {
  const pip = Math.max(...(String(ctx.out.cadence.pip_days).match(/\d+/g) || ['60']).map(Number));
  const rev = ctx.out.cadence.reviews === 'quarterly' ? 91 : /half/.test(String(ctx.out.cadence.reviews)) ? 182 : 365;
  const due = addDays(ctx.out.asOf || '2026-12-31', unsat(r) ? pip : rev);
  const rag = (st) => (st === 'done' ? 'G' : st === 'assigned' ? 'Y' : 'R');
  const rows = r.tna.gaps.slice(0, 3).map((g) => {
    const c = g.courses[0];
    return { gap: short(g.source), how: c ? `${c.name} (${c.mode})${g.courses.length > 1 ? `, then ${g.courses[1].name}` : ''}; practise it in check-ins` : 'Coaching in monthly check-ins', date: due, st: rag(c?.status) };
  });
  if (!rows.length) for (const g of (ctx.idx.devGoals.get(r.emp.emp_id) || []).slice(0, 2)) rows.push({ gap: 'Development goal', how: g.goal, date: g.due, st: Number(g.progress_pct) >= 100 ? 'G' : Number(g.progress_pct) > 0 ? 'Y' : 'R' });
  return rows;
}
function planCard(ctx, r, s, first) {
  const saved = ctx.state.talk?.[r.emp.emp_id]?.rag || {};
  const ks = (ctx.idx.kpisByRole.get(r.emp.role_id) || []).filter((k) => k.type !== 'Gate').sort((a, b) => b.weight_pct - a.weight_pct).slice(0, 3);
  const comps = (ctx.data.Competencies || []).filter((c) => String(c.role_ids || '').split(';').includes(r.emp.role_id)).map((c) => c.name);
  const rows = planRows(ctx, r, s);
  const RAG = { R: 'Red', Y: 'Yellow', G: 'Green' };
  const f = focusOf(ctx, r, s);
  const cis = s.cis.length, goals = (ctx.idx.devGoals.get(r.emp.emp_id) || []).length;
  const k0 = s.gate ? kpiOf(ctx, r, s.gate.kpi_id) : f && kpiOf(ctx, r, [...r.result.items].filter((x) => x.score !== null).sort((a, b) => a.score - b.score)[0]?.kpi_id);
  const role = ctx.idx.role.get(r.emp.role_id) || {};
  const warn = unsat(r) ? [
    ['Identify the standard', !!k0, k0 ? `${short(k0.kpi_name)}: ${k0.type === 'Gate' ? 'must pass every period' : `target ${k0.target}${unit(k0)}, threshold ${k0.threshold}`}.` : 'No measure on file to point to.'],
    ['Show the person knew it', cis > 0, `On the ${role.title || r.emp.role_id} scorecard; ${cis} check-in${cis === 1 ? '' : 's'} this year${s.last ? `, last on ${nice(s.last)}` : ''}.`],
    ['Specify the shortfall', !!f, f ? `${f.fact}.` : 'No result to cite.'],
    ['Show a prior chance to correct', cis >= 2 && (goals > 0 || rows.some((x) => x.st !== 'R')), cis >= 2 && (goals > 0 || rows.some((x) => x.st !== 'R')) ? `${goals} development goal${goals === 1 ? '' : 's'} on file and ${cis} check-ins.` : 'Not yet: agree and run the plan above first. A warning without it is weak.'],
  ] : null;
  return `<div class="card" id="fbPlan"><div class="row between"><h2 class="s" style="margin:0">Development plan</h2><button class="btn light sm" id="copyPlan">Copy</button></div>
    <p class="why">The course's template, filled from ${esc(first)}'s data. Agree it in the meeting; click a status to change it.</p>
    <div class="plan-a mt"><div><span class="lab">Key objectives this year</span><ol>${ks.map((k) => `<li>${esc(k.kpi_name)} <small>(target ${esc(k.target)}${esc(unit(k))})</small></li>`).join('') || '<li>None on file</li>'}</ol></div>
      <div><span class="lab">Core competencies for the role</span><ol>${comps.map((c) => `<li>${esc(c)}</li>`).join('') || '<li>None on file</li>'}</ol></div></div>
    <div class="tbl-wrap mt"><table class="tbl plan"><thead><tr><th>Gap</th><th>How to close it</th><th>Target date</th><th>Status</th></tr></thead><tbody>
      ${rows.map((x, i) => { const st = saved[i] || x.st; return `<tr><td>${esc(x.gap)}</td><td>${esc(x.how)}</td><td>${esc(nice(x.date))}</td><td><button class="rag ${st}" data-rag="${i}" aria-label="Status: ${RAG[st]}. Click to change.">${RAG[st]}</button></td></tr>`; }).join('') || `<tr><td colspan="4">No gap in the data: agree one stretch goal.</td></tr>`}</tbody></table></div>
    <p class="small muted mt">Green: done · Yellow: plan in place · Red: not achieved or no plan yet.</p>
    ${warn ? `<h3 class="h4 mt2">If it comes to a formal written warning</h3><p class="why">Two purposes: to shake the person out of bad habits, and to defend the rating to your own manager and, if needed, a court. A warning should:</p>
      <ul class="loaf mt" id="fbWarn">${warn.map(([t, ok, why]) => `<li class="${ok ? 'ok' : 'no'}"><b>${ok ? '✓' : '!'} ${esc(t)}</b> <span>${esc(why)}</span></li>`).join('')}</ul>
      <p class="small muted mt">A warning is a record, not an exit. PRISM's tiers set rewards only.</p>` : ''}</div>`;
}

function engageCard(ctx, r, s, first) {
  const role = ctx.idx.role.get(r.emp.role_id) || {};
  const best = [...r.result.items].filter((i) => i.score !== null).sort((a, b) => b.score - a.score)[0];
  const fb = (ctx.idx.fb.get(r.emp.emp_id) || []).filter((f) => f.relationship !== 'self');
  const by = new Map(); for (const f of fb) { const a = by.get(f.comp_id) || []; a.push(Number(f.score)); by.set(f.comp_id, a); }
  const top = [...by].map(([id, xs]) => [id, mean(nums(xs))]).sort((a, b) => b[1] - a[1])[0];
  const nb = r.nineBox || {};
  const rw = r.rewards || {};
  const cur = rw.currency || r.emp.currency;
  const career = nb.track === 'Accelerate' ? 'talk about the next role and the Leadership Forge' : nb.track === 'Specialist' ? 'talk about depth: becoming the go-to expert' : nb.track === 'Stabilise' ? 'talk about getting back to standard first, then the next step' : 'talk about the next skill to build in this role';
  const pay = rw.bonusEligible === false ? `no bonus this year (bonus starts at rating ${rw.minRating})` : `a bonus of ${UI.money(rw.bonus || 0, cur)} and a ${rw.meritPct ?? 0}% merit increase`;
  const items = [
    ['The big picture', role.purpose ? `Show how "${unq(role.purpose)}" feeds the team's and the company's results.` : 'Show how the role feeds the team\'s and the company\'s results.'],
    ['Meaningful work', best ? `Say what the company gets from ${lc(best.name)} (${UI.fmt(best.value, 1)}).` : 'Say what the company gets from the work.'],
    ['Psychological safety', `Be candid but supportive, without hurting ${first}'s self-image. Defensiveness risk: ${s.risk}.`],
    ['What they need to do the job', 'Ask what is missing: tools, time, training (checklist item 6).'],
    ['Strengths first', `Gallup found about three times as many engaged employees when managers focused on strengths. Start with ${top ? `${ctx.idx.competency.get(top[0])?.name || top[0]} (${UI.fmt(top[1], 1)} from others)` : 'what they do best'}.`],
    ['Their voice', 'Ask for one idea on how the work could run better, and act on it.'],
    ['Their career', `Nine-box: ${nb.label || '—'} → ${nb.track || '—'}: ${career}.`],
    ['Fairness', `${first} gets ${pay}. Explain the rule behind it, not just the result: people judge both what they get and what they are told.`],
  ];
  return `<div class="card" id="fbEngage"><h2 class="s">Use the talk to build engagement</h2>
    <p class="why">Dessler's eight research findings for managers, applied to ${esc(first)}.</p>
    <ol class="eng mt">${items.map(([h, t]) => `<li><b>${esc(h)}</b><span>${esc(t)}</span></li>`).join('')}</ol></div>`;
}

function eiCard(ctx, r, s, first) {
  const mid = r.emp.manager_id;
  const mgr = mid ? ctx.idx.emp.get(mid) : null;
  const fb = mid ? ctx.idx.fb.get(mid) || [] : [];
  const by = new Map();
  for (const f of fb) { const c = by.get(f.comp_id) || { self: [], rep: [] }; if (f.relationship === 'self') c.self.push(Number(f.score)); if (f.relationship === 'report') c.rep.push(Number(f.score)); by.set(f.comp_id, c); }
  const gaps = [...by].map(([id, c]) => ({ id, self: mean(nums(c.self)), rep: mean(nums(c.rep)) })).filter((x) => x.self !== null && x.rep !== null).sort((a, b) => (b.self - b.rep) - (a.self - a.rep));
  const g = gaps[0];
  const coach = mid ? (ctx.idx.checkins.get(mid) || []).filter((c) => c.type === 'coaching').length : 0;
  const flags = s.manager?.flags || [];
  const c = ctx.lensCountry(r.emp);
  const who = mgr ? esc(String(mgr.name).split(' ')[0]) : 'the manager';
  const dims = [
    ['Self-awareness', 'Know what you bring into the room: your mood and your rating habits.', mgr ? (g ? `${who}, your team rates you ${UI.fmt(g.rep, 1)} on ${esc(ctx.idx.competency.get(g.id)?.name || g.id)}; you rate yourself ${UI.fmt(g.self, 1)}.${flags.length ? ` Your ratings carry a flag: ${esc(flags[0].type)}.` : ''}` : `No 360 on ${who} yet.`) : 'No manager on file.'],
    ['Self-management', `If ${esc(first)} blames others or goes quiet, don't argue back. Pause and come back (defensive rule 3).`, s.risk === 'low' ? 'Low risk of a hard conversation here.' : `Expect it: ${esc(s.reasons[0])}.`],
    ['Social awareness', 'Read the signals: crossed arms, short answers, silence. Name the feeling, then return to the facts.', c === 'CN' ? 'China rules: protect face; criticism one-to-one only.' : 'India rules: direct and data-led; public praise is welcome.'],
    ['Social skill', 'Open questions, "Go on", restate, then agree the plan with dates.', mgr ? `${coach} coaching session${coach === 1 ? '' : 's'} logged for you (${who}) this year.` : 'No manager on file.'],
  ];
  return `<div class="card mt" id="fbEI"><h2 class="s">Emotional intelligence in the review</h2>
    <p class="why">The ability to notice your own emotions, read other people's, and use both to guide what you say and do (Salovey & Mayer, 1989; popularised by Goleman, 1995). Four dimensions, applied to this meeting:</p>
    <div class="ei4 mt">${dims.map(([h, d, data]) => `<div class="p4p-col"><h3 class="h4">${h}</h3><p class="small">${d}</p><p class="p4p-prism">${data}</p></div>`).join('')}</div>
    <div class="grid g2 mt"><div><h3 class="h4">Is EI real?</h3><p class="small">It is contested. <b>For:</b> intuitive appeal, it predicts outcomes that matter, and it has a biological basis in the brain's limbic system. <b>Against:</b> too vague a concept, hard to measure, and its validity is questioned. PRISM uses it as a checklist for the manager, never as a score for the employee.</p></div>
      <div><h3 class="h4">How to build it</h3><p class="small">Keep a journal; take a 360 (PRISM already runs one for every manager); practise active listening; mindfulness; coaching. If it goes beyond what you can handle, ask for professional help.</p></div></div></div>`;
}

const VIGNETTE = `<details class="vign mt"><summary>Worked example: Jason and Susan (Dessler)</summary>
  <p class="small">Susan met two of her five objectives this quarter. When her manager Jason raised the other three, she blamed her team and sat back with crossed arms. Jason did not argue. He said the meeting was about next quarter, not blame; agreed it is hard to balance every objective and admitted he had struggled at first; then asked what training or resources would help. Susan named an online course on prioritising that she felt too busy to take. Jason told her to take it and offered to cover her meetings while she did.</p>
  <ul class="dots small"><li><b>Social awareness:</b> he noticed the crossed arms.</li><li><b>Self-management:</b> he did not react to the blame.</li><li><b>Empathy:</b> he shared his own early struggle.</li><li><b>Social skill:</b> he asked for her input and offered help.</li><li><b>Preparation:</b> a private room, and a talk about the future, not punishment.</li></ul></details>`;

export function feedbackHtml(ctx, r) {
  const s = signals(ctx, r);
  const first = String(r.emp.name).split(' ')[0];
  const saved = ctx.state.talk?.[r.emp.emp_id] || {};
  const ticks = Array.isArray(saved.checks) ? saved.checks : [];
  const done = CHECKLIST.filter((_, i) => ticks[i]).length;
  const ev = evidence(ctx, r, s);
  const c = ctx.lensCountry(r.emp);
  const flags = s.manager?.flags || [];
  const draft = typeof saved.draft === 'string' ? saved.draft : draftFor(r, s);
  const tile = (ok, title, body) => `<div class="sig ${ok ? 'ok' : 'warn'}"><b>${ok ? '✓' : '!'} ${title}</b><p>${body}</p></div>`;
  return `${typeCard(ctx, r, s, first)}
    <div class="card mt fb-before"><h2 class="s">Before the meeting</h2><div class="sigs">
      ${tile(!s.fewCheckins && !s.surprise, 'No surprises', `${s.cis.length} check-in${s.cis.length === 1 ? '' : 's'} logged this year (${s.expected} expected at pace ${esc(ctx.out.cadence.pace)})${s.last ? `, last on ${esc(s.last)}` : ''}.${s.surprise ? ` <b>The rating will land well below what your 360 scores signalled: tell ${esc(first)} before the review, not in it.</b>` : ''}`)}
      ${tile(s.risk === 'low', `Defensiveness: ${s.risk}`, s.reasons.length ? `Expect push-back: ${esc(s.reasons.join('; '))}. Read the four rules below.` : 'Nothing in the data points to a hard conversation.')}
      ${tile(!flags.length, 'Objective, free of bias', flags.length ? `Your ratings carry a flag: ${esc(flags.map((f) => `${f.type} (${f.text})`).join('; '))}. Check your view against the evidence first.` : `The evidence rating is ${s.rating ? `${s.rating} (${RATING[s.rating]})` : 'not set'}; no rater flag on ${esc(s.manager?.name || 'the manager')}.`)}
      ${tile(true, 'In private', `${UI.code(c)} ${c === 'CN' ? 'One-to-one only; any praise for the team can be public.' : 'One-to-one, direct and data-led; public praise is welcome.'}`)}
    </div></div>
    <div class="grid g21 mt">
      <div class="card" id="fbChecklist"><div class="row between"><h2 class="s" style="margin:0">Appraisal interview checklist</h2><span class="ck-count" id="ckCount" aria-live="polite"><b>${done}</b> of ${CHECKLIST.length}</span></div>
        <div class="ck-bar mt" aria-hidden="true"><i style="width:${(done / CHECKLIST.length) * 100}%"></i></div>
        <ol class="cklist mt">${CHECKLIST.map((q, i) => `<li class="${ticks[i] ? 'on' : ''}"><label><input type="checkbox" data-ck="${i}" ${ticks[i] ? 'checked' : ''}><span>${esc(q)}</span></label><p class="ev">${ev[i]}</p>${i === 7 || i === 8 ? `<button class="btn ghost sm" data-kpirole="${esc(r.emp.role_id)}">Open the KPI & OKR Library →</button>` : ''}</li>`).join('')}</ol>
        <div class="row mt"><button class="btn light sm" id="ckClear">Clear the ticks</button><span class="small muted">Ticks are kept for ${esc(first)} in this browser.</span></div></div>
      <div class="card${s.risk === 'low' ? '' : ' hot'}" id="fbDefensive"><h2 class="s">If ${esc(first)} gets defensive</h2>${s.risk === 'low' ? '' : `<p class="likely">Likely here: ${esc(s.reasons.join('; '))}.</p>`}
        <ol class="rules mt">${DEFENSIVE(first, s).map(([t, why, say]) => `<li><b>${esc(t)}</b><p>${esc(why)}</p><p class="say">${esc(say)}</p></li>`).join('')}</ol>${VIGNETTE}</div>
    </div>
    <div class="grid g2 mt">${planCard(ctx, r, s, first)}${engageCard(ctx, r, s, first)}</div>
    <div class="grid g2 mt">
      <div class="card" id="fbCriticism"><h2 class="s">Delivering criticism</h2>
        <ol class="rules">${CRITICISM.map(([t, why], i) => `<li><b>${esc(t)}</b><p>${esc(why)}${i === 2 ? ` <span class="${s.fewCheckins ? 'bad-t' : 'ok-t'}">${esc(first)}: ${s.cis.length} of ${s.expected} check-ins.</span>` : ''}${i === 4 && flags.length ? ' <span class="bad-t">Your ratings carry a flag (see above).</span>' : ''}</p></li>`).join('')}</ol>
        <div id="critTry"><h3 class="h4 mt2"><label for="critText">Try the sentence you plan to say</label></h3>
        <textarea class="inp crit" id="critText" rows="3">${esc(draft)}</textarea>
        <ul class="critcheck mt" id="critCheck" aria-live="polite"></ul></div></div>
      <div class="card" id="fbResearch"><h2 class="s">What the research says</h2>
        <ul class="research">
          <li><b>People want corrective feedback.</b> In Zenger & Folkman's 2014 survey (about 2,700 people, reported in HBR), 57% preferred corrective feedback to praise, 72% said their performance would improve if their manager gave it, and 92% agreed that negative feedback, delivered appropriately, improves performance.</li>
          <li><b>Managers avoid giving it.</b> The same research found leaders about twice as likely to give positive feedback as corrective feedback, while 94% of people said corrective feedback helps when it is presented well.</li>
          <li><b>How Folkman says to give it.</b> Signal the tone at once; describe the behaviour briefly, ask for their view, then describe the change you want; one or two issues per talk; rehearse the serious ones; ask rather than tell.</li>
          <li><b>What not to do.</b> Don't bundle a backlog of grievances, play down a serious issue, deliver it coldly, or keep putting the talk off.</li>
          <li><b>Mostly praise.</b> Zenger & Folkman cite Heaphy & Losada: the best-performing teams made about 5.6 positive comments for every negative one (1.9 for medium teams, 0.36 for the weakest). The maths behind that model was later challenged (Brown, Sokal & Friedman, 2013), so read 5.6 as a pattern, not a rule. ${esc(first)} received ${s.kudos.length} kud${s.kudos.length === 1 ? 'o' : 'os'} this year.</li>
          <li><b>Why engagement matters here.</b> Gallup's 2024 State of the Global Workplace: only 14% of Indian employees called themselves thriving and 86% struggling or suffering, even though 32% were engaged at work (global average 23%). Gallup's 2026 India data puts thriving at 17%.</li>
          <li><b>Keep the rating and the development talk apart.</b> Meyer, Kay & French (1965): criticism in the rating talk made people defensive and blocked improvement, so PRISM books the development talk ${esc(ctx.rules.built70.split_conversation_min_weeks)}+ weeks later.</li>
        </ul>
        <p class="small muted mt">Sources: J. Zenger & J. Folkman, "Your Employees Want the Negative Feedback You Hate to Give" (HBR, Jan 2014), "The Ideal Praise-to-Criticism Ratio" (HBR, Mar 2013) and "Feedback: The Powerful Paradox" (white paper); M. Losada & E. Heaphy (2004); G. Dessler, <i>Human Resource Management</i> (Pearson), appraisal-interview checklist, defensive employees and criticism; H. Meyer, E. Kay & J. French, HBR 1965; Gallup, State of the Global Workplace 2024 and India country data 2026.</p></div>
    </div>
    ${eiCard(ctx, r, s, first)}`;
}

export function feedbackMount(root, ctx, r) {
  const id = r.emp.emp_id;
  const store = () => { ctx.state.talk ||= {}; return (ctx.state.talk[id] ||= {}); };
  const boxes = [...root.querySelectorAll('#fbChecklist [data-ck]')];
  const sync = () => {
    const ticks = boxes.map((b) => b.checked);
    store().checks = ticks;
    boxes.forEach((b) => b.closest('li').classList.toggle('on', b.checked));
    const n = ticks.filter(Boolean).length;
    root.querySelector('#ckCount b').textContent = n;
    root.querySelector('.ck-bar i').style.width = `${(n / CHECKLIST.length) * 100}%`;
    ctx.markDirty();
    if (n === CHECKLIST.length) UI.toast(`Checklist complete for <b>${esc(r.emp.name)}</b>. Book the development talk next.`);
  };
  boxes.forEach((b) => b.addEventListener('change', sync));
  root.querySelector('#ckClear')?.addEventListener('click', () => { boxes.forEach((b) => { b.checked = false; }); sync(); });
  root.querySelectorAll('[data-kpirole]').forEach((b) => b.addEventListener('click', () => { ctx.state.sel.role = b.dataset.kpirole; ctx.go('kpis'); }));
  root.querySelectorAll('[data-rag]').forEach((b) => b.addEventListener('click', () => {
    const next = { R: 'Y', Y: 'G', G: 'R' }[b.textContent.trim()[0]] || 'R';
    const names = { R: 'Red', Y: 'Yellow', G: 'Green' };
    b.className = `rag ${next}`; b.textContent = names[next]; b.setAttribute('aria-label', `Status: ${names[next]}. Click to change.`);
    (store().rag ||= {})[b.dataset.rag] = next; ctx.markDirty();
  }));
  root.querySelector('#copyPlan')?.addEventListener('click', () => {
    const p = root.querySelector('#fbPlan');
    const t = [`Development plan: ${r.emp.name} (${r.title})`, ...[...p.querySelectorAll('.plan-a > div')].map((d) => `${d.querySelector('.lab').textContent}: ${[...d.querySelectorAll('li')].map((li) => li.textContent).join('; ')}`),
      ...[...p.querySelectorAll('tbody tr')].map((tr) => [...tr.children].map((td) => td.textContent.trim()).join(' | '))].join('\n');
    navigator.clipboard?.writeText(t).then(() => UI.toast('Plan copied.'), () => UI.toast('Copy is blocked here; select the text instead.'));
  });
  const ta = root.querySelector('#critText'), out = root.querySelector('#critCheck');
  if (!ta || !out) return;
  const paint = () => {
    out.innerHTML = checkPhrase(ta.value).map(([rule, ok, msg]) => `<li class="${ok ? 'ok' : 'no'}"><span class="rn">${rule === 'F' ? 'Folkman' : `Rule ${rule}`}</span>${ok ? '✓' : '!'} ${esc(msg)}</li>`).join('');
  };
  let t = 0;
  ta.addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { paint(); store().draft = ta.value; ctx.markDirty(); }, 180); });
  ctx.onCleanup(() => clearTimeout(t));
  paint();
}
