// M13 About & Method: what PRISM is, the cycle, one rating worked out in full, every engine's rules (read live),
// brief coverage, honest limits, glossary, references and the data notice.
import * as UI from '../ui.js';
import { interviewType } from '../feedback.js';
const { esc } = UI;

const BUILD = '2 December 2026';
const SPEC = 'v0.5';

// The cycle, adapted from Aguinis: what happens at each stage and where it lives.
const STAGES = [
  ['Plan', '#ff5a5f', 'Set the strategy, design each job and agree what it is measured on.', ['dna', 'jobs', 'kpis']],
  ['Coach', '#ff9f43', 'Check in through the year, so the review holds no surprises.', ['review']],
  ['Assess', '#e0a800', 'Choose how each role is judged, then score everyone.', ['methods', 'people']],
  ['Review', '#1dab84', 'Decide whether to rank, calibrate the ratings and hold the conversation.', ['ranking', 'review']],
  ['Reward', '#20b8e0', 'Turn the rating into pay, incentives and recognition.', ['rewards']],
  ['Develop', '#5f7cff', 'Close the gaps and grow the next leaders.', ['develop', 'forge']],
  ['Renew', '#a55eea', 'Check the system itself, and the country it runs in.', ['consultant', 'lens']],
];

const BRIEF = [
  ['KPIs, job analysis, JD and parameters', 'jobs', 'Job Architecture Studio + KPI & OKR Library'],
  ['Traditional vs contemporary appraisal tools, per role and sector', 'methods', 'Method Mixer, with each method\'s research, users and sources'],
  ['Rewards & recognition, and how they are delivered', 'rewards', 'Rewards & Recognition (calculator, pay-for-performance levels, recognition, delivery planner)'],
  ['Performance, and how to deliver it', 'review', 'Review & Delivery (check-ins, calibration, the feedback conversation)'],
  ['Consulting & planning on performance', 'consultant', 'PMS Consultant (health check, bias, rollout, risks)'],
  ['Development plan tied to the vision', 'develop', 'Development Studio (9-box, IDP, capability map)'],
  ['Room for development: 30% born, 70% built', 'forge', 'Leadership Forge + growth weight in every scorecard'],
  ['Training mechanisms', 'develop', 'Training Engine: three-level TNA → mechanism → Kirkpatrick'],
  ['Forced ranking: yes or no, per role', 'ranking', 'Ranking Decision Engine'],
  ['Vision and mission drive the decisions (cutthroat → faster)', 'dna', 'Strategy DNA'],
  ['India vs China, as an editable country PMS', 'lens', 'Country Lens (off / compare / built-in) + top-bar toggle'],
  ['A central PMS with smaller PMSs per industry', 'overview', 'One core, many lenses: industry presets (EV built first)'],
  ['An online app that explains itself', 'overview', 'Guided tour with "Show me" demos, "why" lines on every screen, this page'],
  ['Sample organisation and data ingestion', 'data', 'VoltBridge sample + Excel template + Data Hub'],
];
const COURSE = [
  ['Rewards & Recognition slides', 'rewards', 'Pay-for-performance levels, the social-loafing check, recognition programmes, motivation theory'],
  ['Performance Review Meetings slides', 'review', 'Interview types, the action plan, the engagement guide (Gallup)'],
  ['Emotional Intelligence slides', 'review', 'The manager\'s EI card and the Jason and Susan vignette'],
  ['Dessler, appraising performance', 'review', 'Appraisal-interview checklist, defensive employees, how to criticise'],
  ['Aguinis, the performance management process', 'about', 'The cycle that orders every screen and the guided tour'],
];

const GLOSS = [
  ['360° feedback', 'Ratings from the manager, peers, reports and customers. PRISM weights them 50/20/20/10; self-ratings count 0.'],
  ['70-20-10', 'Development mix: experience, exposure (coaching), education.'],
  ['9-box', 'Performance × potential grid used to choose a development track.'],
  ['ACR / APAR', 'Annual confidential report used in India\'s public sector. PRISM offers it only in a public-sector preset.'],
  ['Appraisal interview', 'The review meeting itself. A nine-point checklist keeps it complete, from goals to SMART objectives for next year.'],
  ['Appraisal interview types', 'Dessler\'s four: satisfactory-promotable, satisfactory-not promotable, unsatisfactory-correctable, unsatisfactory-uncorrectable.'],
  ['Balanced scorecard', 'Goals in four perspectives: financial, customer, internal process, learning and growth. Fits senior roles.'],
  ['BARS', 'Behaviourally anchored rating scale: each score has a concrete example.'],
  ['Born 30 · Built 70', 'PRISM\'s name for Arvey et al.\'s finding that about 30% of leadership role occupancy was genetic. PRISM measures and grows only the built 70%.'],
  ['Built-70 shield', 'New in role (under six months) or on a stretch assignment: out of ranking pools, scored on ramp-up weights.'],
  ['Calibration', 'Managers compare ratings across teams to make them consistent.'],
  ['Check-in', 'A short, frequent performance conversation between reviews.'],
  ['Compa-ratio', 'Pay divided by the midpoint of the pay range.'],
  ['Composite', 'The 1–5 score made from Results, Behaviours and Growth. It rounds to the rating.'],
  ['Corrective feedback', 'Feedback on what to change. Most people want it when it is delivered well (Zenger & Folkman).'],
  ['Critical incident', 'A log of specific good and bad events, used as evidence in the review.'],
  ['Emotional intelligence', 'Noticing your own emotions, reading other people\'s, and using both to guide behaviour (Salovey & Mayer). Contested as a measure.'],
  ['Forced distribution', 'Fixed shares of a pool placed in top, core and bottom tiers. PRISM uses tiers for rewards only, and only where the Ranking Engine allows.'],
  ['Gainsharing', 'A team shares part of the savings when it beats standard.'],
  ['Gate', 'A pass/fail compliance check. Fail it and the rating is capped.'],
  ['Helix and passport', 'Leadership Forge visual: 3 grey "born" rungs, never measured, and 7 built rungs filled by stamped experiences, coaching and a course.'],
  ['KPI', 'Key performance indicator: a measured result with threshold, target and stretch.'],
  ['KRA', 'Key result area: a broad area of the job (e.g. Quality).'],
  ['Kirkpatrick levels', 'Four checks on training: reaction, learning, behaviour, results.'],
  ['Learning wallet', 'A yearly learning budget per person, topped up for high potential and capability gaps.'],
  ['MBO', 'Management by objectives: goals agreed at the start of the year and reviewed at the end.'],
  ['Merit matrix', 'The merit raise read from rating × compa-ratio band.'],
  ['OKR', 'Objectives and key results: ambitious goals where 0.7 counts as success.'],
  ['Pay for performance', 'Pay linked to results at individual, group or organisation level.'],
  ['PIP', 'Performance improvement plan.'],
  ['Pool', 'The people someone is compared with: same role, same country, or India and China together.'],
  ['Rater bias', 'Leniency, severity, central tendency and halo: patterns in how one manager rates a whole team.'],
  ['Social loafing', 'People pull less hard in a bigger group (Ringelmann). Group pay needs individual accountability too.'],
  ['Strategy DNA', 'Six 1–10 company sliders (pace, innovation, cost focus, team orientation, risk appetite, customer intimacy) that set defaults everywhere.'],
  ['TNA', 'Training needs analysis at organisation, task and person level.'],
  ['Two-factor theory', 'Herzberg: pay prevents dissatisfaction; recognition and growth create satisfaction.'],
];

const REFS = [
  ['Performance management and appraisal', [
    'Aguinis, H. (2023). Performance management (5th ed.). Sage. (Earlier editions: Chicago Business Press.)',
    'Dessler, G., & Varkkey, B. (2024). Human resource management (17th ed.). Pearson Education.',
    'Meyer, H. H., Kay, E., & French, J. R. P. (1965). Split roles in performance appraisal. Harvard Business Review, 43(1), 123–129.',
    "O'Boyle, E., & Aguinis, H. (2012). The best and the rest: Revisiting the norm of normality of individual performance. Personnel Psychology, 65(1), 79–119.",
  ]],
  ['Feedback and the review conversation', [
    'Brown, N. J. L., Sokal, A. D., & Friedman, H. L. (2013). The complex dynamics of wishful thinking: The critical positivity ratio. American Psychologist, 68(9), 801–813.',
    'Gallup. (2024). State of the global workplace: 2024 report. Gallup.',
    'Goleman, D. (1995). Emotional intelligence: Why it can matter more than IQ. Bantam Books.',
    'Losada, M., & Heaphy, E. (2004). The role of positivity and connectivity in the performance of business teams: A nonlinear dynamics model. American Behavioral Scientist, 47(6), 740–765.',
    'Salovey, P., & Mayer, J. D. (1990). Emotional intelligence. Imagination, Cognition and Personality, 9(3), 185–211.',
    'Zenger, J., & Folkman, J. (2013, March 15). The ideal praise-to-criticism ratio. Harvard Business Review.',
    'Zenger, J., & Folkman, J. (2014, January 15). Your employees want the negative feedback you hate to give. Harvard Business Review.',
    'Zenger, J., & Folkman, J. (2015). Feedback: The powerful paradox (white paper). Zenger Folkman.',
  ]],
  ['Rewards and motivation', [
    'Hackman, J. R., & Oldham, G. R. (1976). Motivation through the design of work: Test of a theory. Organizational Behavior and Human Performance, 16(2), 250–279.',
    'Herzberg, F., Mausner, B., & Snyderman, B. B. (1959). The motivation to work. Wiley.',
    'Katz, N. (2001). Sports teams as a model for workplace teams: Lessons and liabilities. Academy of Management Executive, 15(3), 56–69.',
    'Kravitz, D. A., & Martin, B. (1986). Ringelmann rediscovered: The original article. Journal of Personality and Social Psychology, 50(5), 936–941.',
    'Maslow, A. H. (1943). A theory of human motivation. Psychological Review, 50(4), 370–396.',
    'Pearson, S. D., Schneider, E. C., Kleinman, K. P., Coltin, K. L., & Singer, J. A. (2008). The impact of pay-for-performance on health care quality in Massachusetts, 2001–2003. Health Affairs, 27(4), 1167–1176.',
  ]],
  ['Leadership and development', [
    'Arvey, R. D., Rotundo, M., Johnson, W., Zhang, Z., & McGue, M. (2006). The determinants of leadership role occupancy: Genetic and personality factors. The Leadership Quarterly, 17(1), 1–20.',
    'Arvey, R. D., Zhang, Z., Avolio, B. J., & Krueger, R. F. (2007). Developmental and genetic determinants of leadership role occupancy among women. Journal of Applied Psychology, 92(3), 693–706.',
    'Charan, R., Drotter, S., & Noel, J. (2001). The leadership pipeline. Jossey-Bass.',
    'DeRue, D. S., & Wellman, N. (2009). Developing leaders via experience. Journal of Applied Psychology, 94(4), 859–875.',
    'Kirkpatrick, D. L., & Kirkpatrick, J. D. (2006). Evaluating training programs: The four levels (3rd ed.). Berrett-Koehler.',
    'McCall, M. W., Lombardo, M. M., & Morrison, A. M. (1988). The lessons of experience. Lexington Books.',
    'McGehee, W., & Thayer, P. W. (1961). Training in business and industry. Wiley.',
  ]],
  ['Country and law', [
    'Supreme People\'s Court of China. (2013, November 8). Guiding Case No. 18: ZTE (Hangzhou) Company Limited v. Wang Peng, a labor contract dispute. English translation: China Guiding Cases Project, Stanford Law School (2014).',
  ]],
  ['Course material', [
    'Course slides provided by the professor: Rewards & Recognition; Performance Review Meetings & Managing Difficult Appraisal Discussions; Emotional Intelligence for Performance Review Meetings. The Indian company examples (Schneider Electric India, HPCL, Honeywell India, NTPC, Tata Motors, JSPL, IBM, Maruti Suzuki, Dabur, IndianOil, IL&FS) are taken from them.',
    'Hollis and Yakhou (2008), on pay-for-performance and unethical behaviour, is cited only as it appears in the Rewards & Recognition slides: we could not trace the original.',
  ]],
];

const REL = [['manager', 'Manager'], ['peer', 'Peers'], ['report', 'Reports'], ['customer', 'Customers'], ['self', 'Self']];
const REL_W = { manager: 50, peer: 20, report: 20, customer: 10, self: 0 };
const ITYPE = { sp: 'Satisfactory, promotable', sn: 'Satisfactory, not promotable', uc: 'Unsatisfactory, correctable' };
const f1 = (v) => UI.fmt(v, 1), f2 = (v) => UI.fmt(v, 2);
const lc1 = (t) => (/^[A-Z][a-z]/.test(String(t)) ? String(t)[0].toLowerCase() + String(t).slice(1) : String(t));

// One person once round the cycle: every number on the way to their rating, pool, pay and plan.
function working(ctx) {
  const ps = ctx.out.personas.filter((p) => p.row);
  const pid = ctx.pickPerson('aboutPerson', ctx.personaId('karan') || ps[0]?.emp_id);
  const r = ctx.row(pid);
  if (!r) return '';
  const e = r.emp, res = r.result, w = res.track.weights, rw = r.rewards, first = esc(String(e.name).split(' ')[0]);
  const cur = rw?.currency || e.currency;

  const its = res.items.filter((i) => i.score !== null);
  const resMath = its.length ? its.map((i) => `${esc(i.name)} <b>${f1(i.score)}</b> × ${i.weight}%${i.boosted ? ' (×customer)' : ''}`).join(' · ') : 'No KPI results in the data';
  const none = res.items.length - its.length;

  const byRel = REL.filter(([k]) => res.behaviourByRelationship[k] != null);
  const relW = byRel.reduce((s, [k]) => s + REL_W[k], 0);
  const raters = byRel.filter(([k]) => REL_W[k] > 0).map(([k, l]) => (k === 'manager' ? 'the manager' : l.toLowerCase()));
  const behMath = byRel.length ? `${byRel.map(([k, l]) => `${l} <b>${f1(res.behaviourByRelationship[k])}</b> × ${REL_W[k]}%`).join(' · ')}${relW !== 100 && raters.length ? ` (only ${raters.length === 1 ? raters[0] : `${raters.slice(0, -1).join(', ')} and ${raters.at(-1)}`} rated, so ${raters.length === 1 ? 'that weight scales' : 'their weights scale'} up to 100%)` : ''}` : 'No 360° ratings in the data';

  const goals = ctx.idx.devGoals.get(pid) || [];
  const prog = goals.length ? goals.reduce((s, g) => s + Math.min(100, Math.max(0, Number(g.progress_pct) || 0)), 0) / goals.length : null;
  const allFb = goals.length && goals.every((g) => g.feedback_source_id);
  const pg = prog === null ? '' : Math.abs(prog - Math.round(prog)) < 0.05 ? String(Math.round(prog)) : UI.fmt(prog, 1);
  const groMath = goals.length ? `${goals.length} development goal${goals.length > 1 ? 's' : ''}, average progress ${pg}% → 1 + ${pg} ÷ 25${allFb ? ' + 0.25 (every goal names a feedback source)' : ''}${1 + prog / 25 + (allFb ? 0.25 : 0) > 5 ? ', capped at 5' : ''}` : 'No development goals in the data';

  const parts = [['Results', res.results, w.results], ['Behaviours', res.behaviours, w.behaviours], ['Growth', res.growth, w.growth]].filter(([, v, wt]) => v !== null && wt > 0);
  const pw = parts.reduce((s, [, , wt]) => s + wt, 0);
  const shown = pw ? parts.reduce((s, [, v, wt]) => s + v * wt, 0) / pw : null;
  const approx = shown !== null && res.composite !== null && Math.abs(shown - res.composite) >= 0.005;
  const trackName = { standard: 'standard', leadership: 'leadership track', rampup: 'ramp-up' }[res.track.track] || res.track.track;
  const compMath = parts.length ? `(${parts.map(([l, v, wt]) => `${l} ${f2(v)} × ${wt}`).join(' + ')}) ÷ ${pw}. ${res.track.why ? esc(res.track.why) : `On ${trackName} weights`}.` : 'Nothing to combine';

  const failed = res.gates.filter((g) => g.passed === false), missing = res.gates.filter((g) => g.passed === null);
  const gateMath = !res.gates.length ? `No gate for this role. Composite ${f2(res.composite)} rounds to ${res.rating}.`
    : failed.length ? `${failed.map((g) => esc(g.name)).join('; ')} failed${failed[0].failedPeriods?.length ? ` (${esc(failed[0].failedPeriods.join(', '))})` : ''}. ${res.capped ? `The rating ${Math.round(res.composite)} is capped at ${res.gateCap}.` : `The rating is already at or below the cap of ${res.gateCap}.`}`
      : `${res.gates.length === 1 ? 'Gate' : `All ${res.gates.length} gates`} passed${missing.length ? `; no data for ${missing.map((g) => esc(g.name)).join(', ')} (no penalty)` : ''}. Composite ${f2(res.composite)} rounds to ${res.rating}.`;

  const pool = ctx.out.pools.find((p) => p.key === r.poolKey);
  const poolMath = !pool ? 'Not in a pool' : `${esc(r.title)}, ${pool.homeCountry === 'ALL' ? 'India + China together' : esc(pool.homeCountry === 'IN' ? 'India' : 'China')}: ${pool.poolSize} comparable. ${esc(pool.label)} (${esc(lc1(pool.reason))}).${r.shielded ? ' Shielded (Built-70): kept out of the pool.' : ''}${r.tier ? ` Position ${r.tier.position} of ${r.tier.of}.${r.tier.note ? ` ${esc(r.tier.note)}.` : ''}` : ''}${r.bottomTierAction?.text ? ` Next step: ${esc(r.bottomTierAction.text)}.` : ''}`;
  const poolOut = r.tier ? UI.tier(r.tier.tier) : `<span class="tag">${esc(r.shielded ? 'Shielded' : UI.VERDICT_SHORT[pool?.verdict] || '—')}</span>`;

  const t = interviewType(r);
  const talkMath = `Rating ${res.rating}${failed.length ? ' with a failed gate' : ''} → ${t === 'uc' ? 'unsatisfactory' : 'satisfactory'}${t === 'uc' ? '' : `; 9-box track ${esc(r.nineBox?.track || '—')} → ${t === 'sp' ? 'promotable' : 'not promotable'}`}. ${t === 'uc' ? 'The talk sets an action plan with steps, a measure and a date.' : t === 'sp' ? 'The talk is about the next job.' : 'The talk keeps performance where it is and rewards what matters to the person.'}`;

  const extras = (rw?.extras || []).filter((x) => x.amount !== null);
  // two decimals, or three when rounding would put the ratio on a band edge (0.899 shows as 0.899, not 0.90)
  const crRaw = rw ? rw.base / (Number(e.pay_range_mid) > 0 ? Number(e.pay_range_mid) : rw.base) : null;
  const cr = crRaw === null ? '—' : [0.9, 1.1].includes(Math.round(crRaw * 100) / 100) && Math.abs(crRaw - Math.round(crRaw * 100) / 100) > 1e-9 ? UI.fmt(crRaw, 3) : f2(crRaw);
  const payMath = !rw ? 'No pay data' : `${rw.bonusEligible ? '' : `Rating ${res.rating} is below the bonus line (${rw.minRating}), so the multiplier is 0. `}${UI.money(rw.base, cur)} × ${rw.targetBonusPct}% × ${rw.companyFactor} × ${rw.multiplier}${rw.guardFactor !== 1 ? ` × budget guard ${UI.fmt(rw.guardFactor, 3)}` : ''} = <b>${UI.money(rw.bonus, cur)}</b> bonus. Merit +${rw.meritPct}% (compa-ratio ${cr}, ${esc(rw.compaBand)} band).${extras.length ? ` ${extras.map((x) => (x.amount ? `${esc(x.name)}: ${UI.money(x.amount, cur)}` : `${esc(x.name)} ${esc(String(x.detail)[0].toLowerCase() + String(x.detail).slice(1))}`)).join('; ')}.` : ''}`;

  const gaps = r.tna?.gaps?.length || 0;
  const devMath = `9-box: ${esc(r.nineBox?.label || '—')} (performance ${esc(r.nineBox?.performance || '—')}, potential ${r.nineBox?.potential ?? '—'}) → ${esc(r.nineBox?.track || '—')} track. ${gaps ? `${gaps} training need${gaps > 1 ? 's' : ''} (a score under ${ctx.rules.training.gap_score_below})` : 'No training need'}. Helix ${r.helix?.built ?? 0} of 7 built rungs.`;

  const steps = [
    ['Results', '#e0a800', `${resMath}${none ? ` · ${none} with no data (dropped, weights re-scaled)` : ''}`, f2(res.results), 'methods'],
    ['Behaviours', '#e0a800', behMath, f2(res.behaviours), 'review'],
    ['Growth', '#e0a800', groMath, f2(res.growth), 'forge'],
    ['Composite', '#e0a800', compMath, `${approx ? '≈ ' : ''}${f2(res.composite)}`, 'people'],
    ['Gates → rating', '#1dab84', gateMath, `${UI.rate(res.rating, res.capped)}`, 'kpis'],
    ['Pool and tier', '#1dab84', poolMath, poolOut, 'ranking'],
    ['The conversation', '#1dab84', talkMath, `<span class="tag">${esc(ITYPE[t] || '—')}</span>`, 'review'],
    ['Pay', '#20b8e0', payMath, rw ? `<b>${UI.money(rw.total, cur)}</b>` : '—', 'rewards'],
    ['Development', '#5f7cff', devMath, `<span class="tag purple">${esc(r.nineBox?.track || '—')}</span>`, 'develop'],
  ];
  const chips = ps.map((p) => `<button class="chipbtn${p.emp_id === pid ? ' on' : ''}" data-who="${esc(p.emp_id)}" aria-pressed="${p.emp_id === pid}">${esc(String(p.row.emp.name).split(' ')[0])}</button>`).join('');
  const all = ctx.out.employees.slice().sort((a, b) => String(a.emp.name).localeCompare(String(b.emp.name)));
  return `<div class="card mt" id="abWork"><div class="row between"><div><h2 class="s" style="margin:0">One rating, worked out in full</h2><p class="why">Every number on the way from ${first}'s data to the rating, the pool, the pay and the plan. It is the same engine every screen runs; pick anyone.</p></div>
      <button class="btn light sm" id="abOpen" data-id="${esc(pid)}">${first}'s full profile →</button></div>
    <div class="row mt">${chips ? `<div class="chips" role="group" aria-label="Personas">${chips}</div>` : ''}<label class="sr-only" for="abWho">Anyone</label><select class="sel" id="abWho">${all.map((x) => `<option value="${esc(x.emp.emp_id)}"${x.emp.emp_id === pid ? ' selected' : ''}>${esc(x.emp.name)} · ${esc(x.title)}</option>`).join('')}</select></div>
    <ol class="ws mt">${steps.map(([h, c, m, out, go], i) => `<li style="--c:${c}"><span class="ws-n" aria-hidden="true">${i + 1}</span><div class="ws-b"><b>${h}</b><p>${m}</p></div><div class="ws-o">${out}</div><button class="ws-go" data-go="${go}" aria-label="Open ${esc(ctx.module(go)?.name || go)}" title="Open ${esc(ctx.module(go)?.name || go)}">→</button></li>`).join('')}</ol>
    <p class="why mt">Scores are 1–5 and kept unrounded until the end, so a sum of the rounded numbers above can differ by 0.01.</p></div>`;
}

// Each engine's rules, read from the rule files and the loaded data, so the cards change when they do.
function ruleCards(ctx) {
  const R = ctx.rules, o = ctx.out, b = R.built70, rk = R.ranking, D = R.dna || {}, W = R.rewards, T = R.training;
  const wt = (k) => `${b.weights[k].results}/${b.weights[k].behaviours}/${b.weights[k].growth}`;
  const ranked = o.pools.filter((p) => p.verdict === 'forced').length;
  const tiers = (o.cadence.pace >= rk.cutthroat_pace_at_least ? rk.tiers_cutthroat : rk.tiers_default).map((x) => x.pct).join('/');
  const mult = Object.entries(W.rating_multiplier).sort(([a], [c]) => a - c).map(([, v]) => v).join(' / ');
  const gs = o.gainsharing && Object.values(o.gainsharing)[0] ? Object.values(o.gainsharing)[0].sharePct : W.gainsharing?.pool_share_of_savings_pct;
  const pl = b.protected_learning_pct || {};
  const cards = [
    ['Scoring', 'Strategy DNA + KPIs sheet', 'kpis', [
      `KPIs: threshold = 1, target = 3, stretch = 5, a straight line in between (lower-is-better KPIs run the other way).`,
      `Key results score as OKRs (0.7 = 3.5) when innovation is ${D.innovation?.okr_scoring_at_least ?? 7} or more, otherwise like KPIs. Now: <b>${o.mode?.okr ? 'as OKRs' : 'like KPIs'}</b>.`,
      `Customer KPIs weigh ×${D.customer_intimacy?.weight_multiplier ?? 1.5} when customer intimacy is ${D.customer_intimacy?.boost_at_least ?? 8} or more. Now: <b>${o.mode?.customerBoost !== 1 ? 'on' : 'off'}</b>.`,
      'Missing data is never a fail: a KPI with no data drops out and the other weights re-scale.']],
    ['Composite and gates', 'built70.json + ranking.json', 'people', [
      `Results / Behaviours / Growth = ${wt('standard')} standard, ${wt('leadership')} leadership track, ${wt('rampup')} ramp-up.`,
      'Behaviours: 360° weighted manager 50%, peers 20%, reports 20%, customers 10%, self 0%.',
      'Growth = 1 + average goal progress ÷ 25, plus 0.25 when every goal names a feedback source.',
      `The composite rounds to a 1–5 rating. A failed gate caps it at ${rk.gate_fail_rating_cap} (at ${D.risk_appetite?.strict_gate_rating_cap ?? 1} when risk appetite is ${D.risk_appetite?.strict_at_most ?? 4} or less). No gate data means no penalty.`]],
    ['Method Mixer', 'methods.json', 'methods', [
      `Each role has 8 traits (1–5); the company adds its pace. Affinity = bias + Σ coefficient × (trait − 3), with pace entering as (pace − 5.5) ÷ 2.25.`,
      `The top ${R.methods.top_n} methods are blended, shares rounded to ${R.methods.round_to}%. 65% or more contemporary reads "Contemporary"; 35% or less, "Traditional-heavy".`,
      'Ranking joins a blend only where the Ranking Engine allows it; ACR/APAR only in a public-sector preset.',
      `${R.methods.methods.length} methods, each with its research, who uses it and who moved away.`]],
    ['Ranking Engine', 'ranking.json', 'ranking', [
      `Pools: ${rk.pool_scope === 'together' ? 'one per role, India and China together' : 'same role, same country'} (now). Shielded people are left out.`,
      `Under ${rk.min_pool_any_ranking} comparable → absolute standards. Innovation ≥ ${rk.block_if_innovation_at_least} or interdependence ≥ ${rk.block_if_interdependence_at_least} → absolute.`,
      `Measurability ≥ ${rk.measurability_at_least} and pool ≥ ${rk.min_pool_forced_distribution} → forced tiers, for rewards only; else relative calibration.`,
      `Tiers ${tiers} at pace ${o.cadence.pace}. A failed gate keeps a person out of the top tier. Now <b>${ranked} of ${o.pools.length}</b> pools are ranked.`]],
    ['Born 30 · Built 70', 'built70.json', 'forge', [
      `Shield: under ${b.rampup_months} months in role (to ${esc(o.asOf)}) or on a stretch assignment → out of ranking pools, ramp-up weights.`,
      `Leadership track: ${esc(b.leadership_track)}. The 9-box is judged on standard weights first, so the track cannot flip itself.`,
      `Helix: ${b.helix.born_rungs} grey "born" rungs, never measured. ${b.helix.built_rungs} built rungs: up to ${b.helix.experience_rungs} passport stamps (finished + reflection + feedback source), coaching × ${b.helix.coaching_sessions_for_rung}, one course.`,
      `Protected learning time ${pl.default ?? 5}% (${pl.reduced_to ?? 3}% when pace is ${pl.when_pace_at_least ?? 8} or more, never below ${pl.never_below ?? 1}%). Now: <b>${o.protectedLearningPct}%</b>.`]],
    ['Review and the conversation', 'dna.json + feedback rules', 'review', [
      `Rhythm: pace ${o.cadence.pace} → ${esc(o.cadence.checkins)} check-ins, ${esc(o.cadence.reviews)} reviews, a ${esc(o.cadence.pip_days)} improvement plan in India.`,
      'Interview type: rating 3+ with no failed gate is satisfactory; promotable when the 9-box track is Accelerate. Otherwise unsatisfactory, correctable. PRISM never marks anyone uncorrectable: that is the manager\'s call.',
      'Rater bias (managers with 4+ reports): average 0.5 above or below the company → leniency or severity; spread under 0.4 → central tendency; the same score on every competency → halo.',
      'The criticism checker flags labels, "always/never" and comparisons with colleagues.']],
    ['Rewards', 'rewards.json + Reward_Policy sheet', 'rewards', [
      `Bonus = base × target % × company factor (${W.company_factor}) × rating multiplier (${mult} for ratings 1–5). No annual bonus below rating ${W.min_rating_for_bonus ?? 1}.`,
      'Merit = merit budget × a multiple read from rating × compa-ratio band (below 0.9, 0.9–1.1, above 1.1).',
      `Sales: commission per unit, plus a kicker of ${W.sales?.top_tier_kicker_pct_of_commission ?? 20}% of commission for the top ${W.sales?.kicker_top_pct ?? 20}% who passed the gate. Assembly: gainsharing, ${gs}% of the saving above standard.`,
      `Learning wallet from Reward_Policy, topped up for high potential and gaps. Budget guard strict (bonuses rescaled to the pool) when cost focus is ${D.cost_focus?.strict_budget_guard_at_least ?? 8} or more.`]],
    ['Development and training', 'training.json', 'develop', [
      '9-box performance: high at a composite of 3.75+, mid at 2.5+, low below that or with a failed gate. Potential (1–3) comes from the data.',
      `A KPI or competency under ${T.gap_score_below} is a training need, matched by gap type: knowledge → ${esc(T.mechanism_by_gap.knowledge.join(', '))}; skill → ${esc(T.mechanism_by_gap.skill.join(', '))}; behaviour → ${esc(T.mechanism_by_gap.behaviour.join(', '))}.`,
      'Compliance gaps get certified training with records.',
      `Kirkpatrick's four levels (${Object.values(T.kirkpatrick_levels).join(', ').toLowerCase()}) check whether it worked.`]],
    ['Country Lens', 'Country_Config sheet', 'lens', [
      'Changes six things: performance year, review window, year-end reward, bottom-tier action, feedback style and the law in force.',
      'Never changes who is compared with whom, and pay stays in each person\'s own currency and policy.',
      `Bottom tier in India: a documented improvement plan (${esc(o.cadence.pip_days)}). In China: training or reassignment first, because a low rank alone is not a lawful ground to dismiss (Guiding Case No. 18).`,
      'Each country row carries a ✅ verified or ⚠️ to-check status.']],
  ];
  return cards.map(([h, file, go, lis]) => `<article class="rc"><h3>${h}</h3><ul class="dots small">${lis.map((l) => `<li>${l}</li>`).join('')}</ul>
    <div class="rc-foot"><span class="small muted">${esc(file)}</span><button class="btn light sm" data-go="${go}">${esc(ctx.module(go)?.name || go)} →</button></div></article>`).join('');
}

export default {
  nextNote: 'Back to the start',
  render(ctx) {
    const o = ctx.out, R = ctx.rules;
    const sampleName = ctx.state.sample.Org?.[0]?.org_name || 'VoltBridge Mobility';
    const sample = ctx.isSampleOrg() && ctx.state.baseIsSample !== false;
    const ranked = o.pools.filter((p) => p.verdict === 'forced').length;
    const nRefs = REFS.reduce((s, [, l]) => s + l.length, 0);
    const glance = [[15, 'Screens', 'one engine behind them all'], [o.employees.length, 'People scored', `${o.employees.filter((x) => x.emp.country === 'IN').length} India · ${o.employees.filter((x) => x.emp.country === 'CN').length} China`],
      [o.pools.length, 'Pools', `${ranked} ranked, the rest absolute or calibrated`], [R.methods.methods.length, 'Appraisal methods', 'blended per role'], [6, 'Rule files', 'plain JSON, editable']];
    const layers = [['Industry', o.org.industry === 'ev-auto' ? 'EV / automotive' : (o.org.industry || '—')], ['Organisation', o.org.org_name], ['Role', `${ctx.roles().length} roles`], ['Country', 'India · China'], ['Person', `${o.employees.length} people`]];
    const go = (id) => `<button class="lk" data-go="${id}">${esc(ctx.module(id)?.name || id)}</button>`;
    return `
      ${UI.pageHead({ eyebrow: 'M13 · About & Method', title: 'How PRISM works, <em>in plain English.</em>', sub: 'For the evaluator: what PRISM is, the cycle it follows, one rating worked out in full, every rule each engine runs, where each part of the brief lives, what PRISM does not claim, and the sources.' })}
      <div class="card ab-intro"><div class="ab-lede"><h2 class="s">What PRISM is</h2>
          <p>A working performance management system for one fictional EV maker, ${esc(sampleName)}, with plants and teams in India and China. One core engine scores everyone; each screen is a lens on the same results. Move a slider or switch a country and every screen recalculates.${sample ? '' : ` Right now it is running on <b>${esc(o.org.org_name)}</b>, loaded from your file.`}</p>
          <div class="row mt"><button class="btn pri sm" id="abTour">▶ Take the guided tour</button><button class="btn light sm" data-go="overview">Meet the personas</button><button class="btn light sm" data-go="data">Load your own data</button></div></div>
        <div class="ab-glance">${glance.map(([v, l, d]) => `<div class="stat"><div class="v">${v}</div><div class="l">${esc(l)}</div><div class="d">${esc(d)}</div></div>`).join('')}</div></div>

      <div class="card mt"><h2 class="s">The performance cycle</h2>
        <p class="why">Adapted from Aguinis: prerequisites and planning → execution → assessment → review → renewal and recontracting. PRISM splits what the review decides into Reward and Develop, because the brief asks for both. The sidebar, the guided tour and the "Next" button follow this order.</p>
        <ol class="ab-cycle mt">${STAGES.map(([n, c, d, ids], i) => `<li style="--c:${c}"><span class="ab-n">${i + 1}</span><b>${n}</b><p>${esc(d)}</p><div class="ab-go">${ids.map(go).join('')}</div></li>`).join('')}</ol>
        <h3 class="h4 mt">One core, many lenses</h3>
        <div class="ab-layers">${layers.map(([k, v]) => `<div><span>${esc(k)}</span><b>${esc(v)}</b></div>`).join('<i aria-hidden="true">→</i>')}</div>
        <p class="why mt">Each layer sets defaults for the next. Strategy DNA tunes the organisation, the role's traits pick its methods and its ranking verdict, the country sets the law and the rhythm, and the person's own data does the rest.</p></div>

      ${working(ctx)}

      <div class="card mt"><h2 class="s">The rules, engine by engine</h2><p class="why">Read live from the rule files (data/rules/*.json) and the loaded data, so these cards change when they do. Every number is a starting point that can be edited.</p>
        <div class="ab-rules mt">${ruleCards(ctx)}</div></div>

      <div class="grid g2 mt">
        <div class="card"><h2 class="s">Brief coverage</h2><p class="why">Each requirement of the brief, and where it lives.</p><div class="tbl-wrap"><table class="tbl ab-brief"><tbody>${BRIEF.map(([req, m, where]) => `<tr class="click" data-go="${m}"><td><span class="tick" aria-hidden="true">✓</span></td><td><b>${esc(req)}</b><div class="small muted">${esc(where)}</div></td><td class="small ab-open">Open →</td></tr>`).join('')}</tbody></table></div></div>
        <div class="ab-col">
          <div class="card"><h2 class="s">Course material, applied</h2><p class="why">Where the course's ideas show up in the app.</p><div class="tbl-wrap"><table class="tbl ab-brief"><tbody>${COURSE.map(([what, m, where]) => `<tr${m === 'about' ? '' : ` class="click" data-go="${m}"`}><td><span class="tick" aria-hidden="true">✓</span></td><td><b>${esc(what)}</b><div class="small muted">${esc(where)}</div></td><td class="small ab-open">${m === 'about' ? 'Above' : 'Open →'}</td></tr>`).join('')}</tbody></table></div></div>
          <div class="card mt"><h2 class="s">What PRISM does not claim</h2><ul class="dots small">
            <li>Every person and number is invented. Money figures are placeholders, not market benchmarks.</li>
            <li>The weights, cut-offs and tier shares are starting points drawn from the literature and the course, not tested on a real workforce. Each one sits in a rule file so it can be tuned.</li>
            <li>Country rows summarise practice and law for a course project. They are not legal advice.</li>
            <li>Only the EV preset (${esc(sampleName)}) is built. The pharma preset is designed in the spec but not built.</li>
            <li>PRISM holds this year only, so recency bias and year-on-year trends are not computed.</li>
            <li>Emotional intelligence is used as a guide for the conversation, never as a score.</li>
            <li>The data never leaves this browser: no server, no account, no tracking.</li></ul></div>
        </div>
      </div>

      <div class="card mt"><div class="row between"><h2 class="s" style="margin:0">Glossary</h2><label class="sr-only" for="abFind">Find a term</label><input class="sel ab-find" id="abFind" type="search" placeholder="Find a term…" autocomplete="off"></div>
        <dl class="ab-gloss mt">${GLOSS.map(([t, d]) => `<div><dt>${esc(t)}</dt><dd>${esc(d)}</dd></div>`).join('')}</dl><p class="why hidden" id="abNone">No term matches. Try a shorter word.</p></div>

      <div class="card mt"><h2 class="s">References</h2><p class="why">APA 7th edition, ${nRefs} entries. The companies and studies behind each appraisal method are cited beside it in the ${go('methods')} ("Methods in practice").</p>
        <div class="ab-refs mt">${REFS.map(([h, l]) => `<section><h3 class="h4">${esc(h)}</h3><ul>${l.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`).join('')}</div></div>

      <div class="card mt notice"><h2 class="h4">${sample ? 'Fictional data' : 'Data loaded now'}</h2>
        ${sample ? '' : `<p class="why"><b>${esc(o.org.org_name)}</b> (${esc(ctx.state.source)}): ${o.employees.length} scored people, loaded in this browser from your file. Its names and numbers are yours; PRISM has not changed them.</p>`}
        <p class="why">${sample ? '' : 'The built-in sample, '}${esc(sampleName)}, its ${ctx.state.sample.Employees.length} people (${o.employees.length} scored, the rest executives), their names and every number are invented for an MDI Gurgaon PGDM-HRM performance management course project. Any resemblance to a real company or person is a coincidence.</p>
        <p class="why">Build of ${BUILD} · spec ${SPEC} and the build log · a static web app (HTML, ES modules, GSAP, ExcelJS) that works offline; nothing is sent to a server.</p></div>`;
  },
  mount(root, ctx) {
    root.querySelector('#abTour')?.addEventListener('click', () => document.getElementById('tourBtn')?.click());
    root.querySelectorAll('[data-who]').forEach((b) => b.addEventListener('click', () => ctx.setSel('aboutPerson', b.dataset.who)));
    root.querySelector('#abWho')?.addEventListener('change', (e) => ctx.setSel('aboutPerson', e.target.value));
    root.querySelector('#abOpen')?.addEventListener('click', (e) => ctx.openPerson(e.currentTarget.dataset.id));
    const find = root.querySelector('#abFind'), items = [...root.querySelectorAll('.ab-gloss > div')], none = root.querySelector('#abNone');
    find?.addEventListener('input', () => {
      const q = find.value.trim().toLowerCase();
      let n = 0;
      for (const it of items) { const hit = !q || it.textContent.toLowerCase().includes(q); it.hidden = !hit; if (hit) n++; }
      none.classList.toggle('hidden', n > 0);
    });
  },
};
