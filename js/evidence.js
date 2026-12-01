// Methods in practice (Method Mixer, v0.6): for each appraisal method PRISM scores, what the research says, real
// organisations that use it, real organisations that moved away from it (or its known limits), and how PRISM uses it.
// Every company example is a documented, public case with its source. Where PRISM does something no company is known
// to do, it is listed in NOVEL with the reason we chose it.
const S = {
  shrmMs: ['SHRM, "Stack ranking ends at Microsoft" (Nov 2013)', 'https://www.shrm.org/topics-tools/news/benefits-compensation/stack-ranking-ends-microsoft-generating-heated-debate'],
  cnbcGe: ['CNBC, "GE rethinks annual job reviews" (Aug 2015)', 'https://www.cnbc.com/2015/08/19/general-electric-rethinks-from-annual-job-reviews.html'],
  ttGe: ['TechTarget, "GE performance review software eliminates ratings"', 'https://www.techtarget.com/enterprise-software/feature/General-Electric-performance-review-software-eliminates-ratings'],
  infySec: ['Infosys analyst meet transcript, SEC Form 6-K (Aug 2016)', 'https://www.sec.gov/Archives/edgar/data/0001067491/000106749116000086/exv99w03.htm'],
  tcs: ['Business Standard, "TCS does away with Bell Curve model" (Apr 2016)', 'https://www.business-standard.com/article/companies/tcs-does-away-with-bell-curve-model-116041900657_1.html'],
  acn: ['Quartz, "Accenture is freeing 300,000-plus employees from performance reviews" (Jul 2015)', 'https://qz.com/461095/accenture-is-freeing-300000-plus-employees-from-performance-reviews'],
  ali: ['Fudan BRGG, "Alibaba\'s night of shame" (2021)', 'https://brgg.fudan.edu.cn/en/articleinfo_787_2.html'],
  aliEnd: ['ifeng Tech, Alibaba to cancel the compulsory "361" quota', 'https://tech.ifeng.com/c/82ZD3EcnJ6Q'],
  huawei: ['CnTechPost, "How Huawei manages its huge workforce" (Nov 2019)', 'https://cntechpost.com/2019/11/29/look-inside-how-huawei-manages-its-huge-workforce'],
  huawei2: ['Global Times, "Bottom 10% of Huawei managers face redundancy" (Nov 2020)', 'https://globaltimes.cn/content/1205345.shtml'],
  scullen: ['Newswise on Scullen, Bergey & Aiman-Smith (2005), Personnel Psychology', 'https://www.newswise.com/articles/view/510197/'],
  adobe: ['Adobe blog, "Lessons learned with Check-in" (Mar 2014)', 'https://blog.adobe.com/en/publish/2014/03/10/lessons-learned-with-check-in'],
  adobeCmi: ['CMI case study, "Why Adobe killed off the annual performance review"', 'https://www.managers.org.uk/knowledge-and-insights/case-study/why-adobe-killed-off-the-annual-performance-review/'],
  ceb: ['ATD, "Are performance reviews worth reviving?" on CEB\'s 2016 study', 'https://www.td.org/content/ctdo-article/are-performance-reviews-worth-reviving'],
  mbo: ['OpenStax, Principles of Management 17.7 (Rodgers & Hunter, 1991)', 'https://openstax.org/books/principles-management/pages/17-7-management-by-objectives-a-planning-and-control-technique'],
  okrIntel: ['Wikipedia, "Objectives and key results" (Grove, Intel)', 'https://en.wikipedia.org/wiki/OKR'],
  rework: ['Google re:Work, "Set goals with OKRs"', 'https://rework.withgoogle.com/en/guides/set-goals-with-okrs'],
  bscIvey: ['Ivey Business Journal, "Building a strategy-focused organization"', 'https://iveybusinessjournal.com/publication/building-a-strategy-focused-organization'],
  bscInfy: ['Infosys press release, Balanced Scorecard Hall of Fame (2007)', 'https://www.infosys.com/newsroom/press-releases/2007/balanced-scorecard-award-07.html'],
  bscCfo: ['CFO, "On balance" interview with Kaplan & Norton (2001)', 'https://www.cfo.com/strategy/2001/02/on-balance/'],
  smither: ['Smither, London & Reilly (2005), Personnel Psychology 58, 33–66', 'https://www.proquest.com/docview/220149152'],
  kluger: ['Kluger & DeNisi (1996), Psychological Bulletin 119, 254–284', 'https://cris.huji.ac.il/en/publications/the-effects-of-feedback-interventions-on-performance-a-historical/'],
  aliEsg: ['Alibaba Group, "Supporting our people"', 'https://www.alibabagroup.com/esg-employee-development'],
  bars: ['Wikipedia, "Behaviorally anchored rating scales" (Smith & Kendall 1963; Schwab et al. 1975)', 'https://en.wikipedia.org/wiki/Behaviorally_anchored_rating_scales'],
  barsPolice: ['NCJRS, "BARS for patrol officer performance appraisal"', 'https://ojp.gov/ncjrs/virtual-library/abstracts/behaviorally-anchored-rating-scales-patrol-officer-performance'],
  flanagan: ['Flanagan (1954), "The critical incident technique", Psychological Bulletin 51(4)', 'https://pubmed.ncbi.nlm.nih.gov/13177800'],
  flanaganAps: ['APS Observer, "John Clemans Flanagan, pioneering psychologist"', 'https://www.psychologicalscience.org/observer/john-clemans-flanagan-pioneering-psychologist-1916-1996'],
  iatf: ['Advisera, "How to ensure competence of your employees according to IATF 16949"', 'https://advisera.com/16949academy/blog/2017/10/04/how-to-ensure-competence-of-your-employees-according-to-iatf-16949/'],
  lincoln: ['University of Alberta course notes, Lincoln Electric', 'https://sites.ualberta.ca/~yreshef/orga432/lincolnelectric.htm'],
  goal: ['Mento, Steel & Karren (1987), goal-setting meta-analysis, OBHDP 39', 'https://zenodo.org/records/1258559/files/article.pdf'],
  icount: ['The Hans India, "Appraisal system in IT companies get a makeover" (Apr 2016)', 'https://www.thehansindia.com/posts/index/Technology/2016-04-22/Appraisal-system-in-IT-companies-get-a-makeover-Know-more/223418'],
  wf: ['Wells Fargo newsroom, "Wells Fargo to eliminate product sales goals for retail bankers" (Sep 2016)', 'https://newsroom.wf.com/news-releases/news-details/2016/Wells-Fargo-to-Eliminate-Product-Sales-Goals-for-Retail-Bankers/default.aspx'],
  amazon: ['Engadget on The Washington Post, Amazon warehouse games (May 2019)', 'https://www.engadget.com/2019/05/22/amazon-warehouse-games/'],
  hustle: ['The Hustle on The Washington Post\'s report, Amazon warehouse games (2019)', 'https://thehustle.co/amazon-fulfillment-gamification-employee-efficiency'],
  adobeOkr: ['What Matters, "Why Adobe killed performance reviews"', 'https://www.whatmatters.com/stories/why-adobe-killed-performance-reviews'],
  okrFail: ['O\'Reilly, "Introduction to OKRs"', 'https://www.oreilly.com/learning/introduction-to-okrs'],
  okrBonus: ['Betterworks, "Keys to OKR success: Q&A with John Doerr"', 'https://www.betterworks.com/keys-okr-success-qa-john-doerr/'],
  mboHp: ['Coda, "6 key moments that have shaped OKRs"', 'https://coda.io/solutions/scenario/okrs/guide/john-doerr-okrs'],
  wfProxy: ['Wells Fargo 2017 proxy statement (SEC)', 'https://www.sec.gov/Archives/edgar/data/0000072971/000119312517083591/d305364ddef14a.htm'],
  devdutt: ['Indian Kanoon, Dev Dutt v. Union of India (2008)', 'https://indiankanoon.org/doc/801705/'],
  dopt: ['DoPT Office Memorandum of 14 May 2009 on APAR disclosure', 'https://dpar.py.gov.in/Archives/APAR/14.05.2009.pdf'],
  tooNew: ['Gartner Peer Community, rating recent hires ("too new to rate")', 'https://www.gartner.com/peer-community/post/those-have-performance-rating-recent-new-hires-how-long-probationary-period-i-e-parameters-used-to-exclude-recent-hires-annual'],
  course: ['Course slides, "PMS: Rewards and Recognitions" (Dr. Subhendu Patnaik)', ''],
};
const src = (...keys) => keys.map((k) => S[k]);

export const EVIDENCE = {
  checklist: {
    research: ['In factories, quality standards rather than studies drive checklists: IATF 16949 requires documented competence, including on-the-job training, for everyone whose work affects product quality (clause 7.2).'],
    uses: [
      'IATF 16949-certified automotive plants: skill matrices and station sign-offs record each operator\'s competence station by station.',
      'Lincoln Electric rates every factory employee twice a year on output, quality, dependability and cooperation, alongside its piecework pay.',
    ],
    away: ['Limit: a checklist records whether something was done, not how well, so PRISM never uses it alone for knowledge or creative work.'],
    prism: 'Plant and quality roles. The high-voltage safety gate is a checklist item that must be met before anything else counts.',
    sources: src('iatf', 'lincoln'),
  },
  bars: {
    research: [
      'Smith & Kendall (1963) built BARS with nurses: real examples of good and poor behaviour become the points on a 1–5 scale.',
      'Reviews since then (Schwab, Heneman & DeCotiis 1975; Kingstrom & Bass 1981) found BARS no clearly more accurate than simpler scales. Its value lies mostly in the careful job analysis behind it.',
    ],
    uses: ['US police departments: 58 departments helped build and field-test BARS for patrol officers (Journal of Applied Psychology, 1976), and a 124-officer department later replaced its trait ratings with BARS built from a task analysis of patrol work.'],
    away: ['Limit: with no clear accuracy advantage (Kingstrom & Bass), the cost of building anchors for every role is hard to justify, so PRISM keeps BARS to roles judged on observable behaviour.'],
    prism: 'Observable-behaviour roles such as Customer Support and Quality, where an example-anchored scale makes ratings consistent across sites.',
    sources: src('bars', 'barsPolice'),
  },
  incident: {
    research: ['Flanagan (1954) developed the critical incident technique in the US Army Air Forces Aviation Psychology Program in World War II, to record the specific behaviours that separate effective from ineffective work.'],
    uses: [
      'Its origin: selecting and training US Army Air Forces aircrew in World War II.',
      'The National Board of Medical Examiners has built its Part III examination on Flanagan\'s critical-incident model since 1960.',
    ],
    away: ['Limit: on its own it is a record, not a score, so incidents are hard to compare across people and PRISM uses it to support another method.'],
    prism: 'Safety-critical roles: incidents feed the safety gate and the evidence for the review conversation.',
    sources: src('flanagan', 'flanaganAps'),
  },
  ranking: {
    research: [
      'Scullen, Bergey & Aiman-Smith (2005) simulated forced distribution: it can lift workforce potential, but most of the gain comes in the first few years and then fades.',
      'Course slides (Dark Triad session): Welch\'s "vitality curve" bred internal competition and unethical risk-taking, with Enron as the extreme case.',
    ],
    uses: [
      'GE (Jack Welch) graded everyone on a "vitality curve": top 20%, middle 70%, bottom 10%.',
      'Huawei uses A/B/C/D grades of about 10/40/45/5%, and in 2020 said it would remove the bottom 10% of supervisors each year.',
      'Alibaba ran a "361" curve: 30% top, 60% middle, 10% bottom, who lost their bonus and promotion.',
    ],
    away: [
      'Microsoft ended stack ranking in November 2013 ("no more curve").',
      'Accenture ended rankings for about 330,000 people (announced 2015); GE replaced the annual rating with its PD@GE app (piloted 2014–15, company standard 2016).',
      'Infosys eased out its bell curve in 2015, and TCS dropped curve-fitting in 2016. Alibaba has reportedly made the 10% bottom quota optional.',
    ],
    prism: 'Only in large, measurable, individual pools, for rewards only, never for exits, and only after the compliance gate. The three tests and the pool sizes are PRISM\'s own (see "What is new in PRISM").',
    sources: src('cnbcGe', 'huawei', 'huawei2', 'ali', 'aliEnd', 'shrmMs', 'acn', 'ttGe', 'infySec', 'tcs', 'scullen'),
  },
  mbo: {
    research: ['Drucker named management by objectives in 1954. Rodgers & Hunter (1991) reviewed 70 studies: 68 showed productivity gains, and the gains were largest where top management was committed to it.'],
    uses: ['Intel and Hewlett-Packard both adopted MBO; at Intel it was called "iMBOs" before Andy Grove reshaped it into OKRs.'],
    away: ['Limit: objectives set once a year drift out of date in fast markets, which is why Grove turned Intel\'s MBO into OKRs reviewed every quarter.'],
    prism: 'Senior roles with clear annual objectives, cascaded from the Strategy DNA.',
    sources: src('mbo', 'mboHp', 'okrIntel'),
  },
  kpi: {
    research: ['Goal-setting research (Locke & Latham; Mento, Steel & Karren\'s 1987 meta-analysis) shows specific, hard goals with feedback beat vague "do your best" goals.'],
    uses: [
      'Infosys\'s iCount (2016) rewards individual performers against specific targets, replacing its bell curve.',
      'Course slides: IndianOil pays production incentives of up to 15% of base pay against parameters set at the start of the year.',
    ],
    away: ['Wells Fargo dropped all product sales goals for retail bankers in 2016, after staff opened unauthorised accounts to hit them. It moved to team goals and customer outcomes.'],
    prism: 'Measurable roles, weighted on a scorecard, always next to a "how" gate (fair selling, safety) so a target can\'t be hit the wrong way.',
    sources: src('goal', 'icount', 'course', 'wf'),
  },
  bsc: {
    research: ['Kaplan & Norton introduced the Balanced Scorecard in HBR in 1992: financial, customer, internal-process and learning measures side by side, linked to strategy.'],
    uses: [
      'Mobil\'s US Marketing & Refining division went from a $500 million negative cash flow in 1992 to $900 million positive in 1998 after adopting it; Cigna Property & Casualty is another early case.',
      'Infosys entered the Balanced Scorecard Hall of Fame in 2007 after more than six years of use.',
    ],
    away: ['Kaplan himself said firms should hesitate to tie the scorecard to pay before they are sure the measures are right.'],
    prism: 'Managers and leaders: their scorecards balance results, customers, process and people (including "leaders built").',
    sources: src('bscIvey', 'bscInfy', 'bscCfo'),
  },
  okr: {
    research: ['Andy Grove introduced OKRs at Intel in the 1970s, building on Drucker\'s MBO and on goal-setting research that hard goals drive performance.'],
    uses: [
      'Intel (Grove); Google since its early years, introduced by John Doerr. Google\'s guide puts the "sweet spot" at 0.6–0.7 and says OKRs are not the same as a performance evaluation.',
      'Adobe\'s Check-in uses quarterly "goals and expectations", its own form of OKRs.',
    ],
    away: ['Many companies adopt OKRs and then abandon them. Doerr\'s own advice is that OKRs should not be tied to bonuses.'],
    prism: 'Uncertain, creative work (R&D, stretch roles): 0.7 counts as success, as at Google, and an OKR score is never read as a failed target.',
    sources: src('okrIntel', 'rework', 'adobeOkr', 'okrFail', 'okrBonus'),
  },
  r360: {
    research: [
      'Smither, London & Reilly (2005), 24 longitudinal studies: improvement after 360° feedback is generally small. It is likelier when people accept the feedback, believe change is possible and set goals.',
      'Kluger & DeNisi (1996): feedback improves performance on average, but over a third of feedback interventions made performance worse.',
    ],
    uses: [
      'Course slides: the National Stock Exchange of India combines individual and group performance and builds it into 360° feedback.',
      'Alibaba\'s promotion system weighs performance, values, manager reviews and peer feedback.',
    ],
    away: ['Limit: Smither and colleagues advise practitioners not to expect large, widespread improvement from multi-source feedback alone.'],
    prism: 'Behaviours and leadership, anonymous, developmental first. In PRISM 360° shapes the behaviour score but never ranks anyone on its own.',
    sources: src('smither', 'kluger', 'course', 'aliEsg'),
  },
  checkins: {
    research: ['CEB\'s 2016 study of about 10,000 employees found that where ratings were simply removed, performance fell about 10% and conversations got worse: frequent check-ins work only with a clear rating behind them.'],
    uses: [
      'Adobe replaced the annual review with Check-in in 2012, saved about 80,000 manager hours a year and cut voluntary attrition by about 30%.',
      'GE (PD@GE, piloted from 2014), Accenture (2015), Deloitte (2015); in India, Infosys moved to continuous feedback and TCS to more regular appraisals.',
    ],
    away: ['The CEB finding above is the main caution: removing the rating without training managers made things worse.'],
    prism: 'Fast-moving roles. The rhythm comes from Strategy DNA pace (monthly at pace 9), and PRISM keeps a rating at the end, as CEB advises.',
    sources: src('adobe', 'adobeCmi', 'ttGe', 'acn', 'infySec', 'tcs', 'ceb'),
  },
  dashboard: {
    research: ['Gamification turns progress into points, badges and leaderboards. Critics cited in The Washington Post\'s report warn that games which seem fun can be used to push overworked staff harder.'],
    uses: ['Amazon piloted warehouse games (MissionRacer, PicksInSpace, Dragon Duel) at one site in 2017 and ran them in five US and UK warehouses by 2019. Play is optional and leaderboards are anonymous.'],
    away: ['Pay or discipline tied to a live leaderboard is where the criticism concentrates, so it stays a motivator, not an appraisal.'],
    prism: 'High-volume measurable work (Sales, Support). It shows progress only and never feeds the rating, so the gates stay in charge.',
    sources: src('amazon', 'hustle'),
  },
  acr: {
    research: ['India\'s Supreme Court held in Dev Dutt v. Union of India (2008), later confirmed by a larger bench in Sukhdev Singh (2013), that every entry in a public servant\'s confidential report must be shown to them.'],
    uses: ['Indian government services: the Annual Confidential Report became the Annual Performance Appraisal Report (APAR), disclosed to the officer from the 2008-09 reporting period (DoPT, May 2009).'],
    away: ['Limit: secrecy. The courts required disclosure because an entry the officer never sees cannot be answered or improved on.'],
    prism: 'Shown only for public-sector organisations, as a baseline that PRISM makes transparent.',
    sources: src('devdutt', 'dopt'),
  },
};

// What PRISM does that no company is documented as doing in this form, and why we chose it.
export const NOVEL = [
  { what: 'A different method blend for every role, scored from job traits', real: 'Companies already mix methods by job family: piecework for Lincoln Electric\'s factory workers, team-only goals for Wells Fargo tellers (2017).', why: 'The cases above show firms picking one method for everyone and then abandoning it. Scoring each role on nine traits makes "it depends on the job" explicit and auditable.' , sources: src('lincoln', 'wfProxy') },
  { what: 'Three tests before anyone is ranked, with pools of 20 and 30', real: 'Forced ranking is real (GE, Huawei, Alibaba), and so are its documented failures (Microsoft, Accenture).', why: 'Ranking gains fade after a few years (Scullen et al., 2005), and harm grows in small or collaborative pools. The thresholds 20 and 30 are PRISM\'s own judgement, not a research finding, which is why they are sliders.' , sources: src('cnbcGe', 'shrmMs', 'scullen') },
  { what: 'Tiers for rewards only, never for exits', real: 'GE, Huawei and Alibaba linked the bottom tier to exits or lost bonuses.', why: 'In China a low rank alone is not a lawful exit ground (Guiding Case No. 18), and tying tiers to exits is the part of "rank and yank" the course slides criticise most.' , sources: src('cnbcGe', 'huawei2', 'ali') },
  { what: 'The Built-70 shield', real: '"Too new to rate" for recent hires is common practice.', why: 'PRISM extends it to people on stretch assignments, so taking on a hard job never costs a rating. The name comes from Arvey et al.: about 70% of leadership is developed, not inherited.' , sources: src('tooNew') },
  { what: 'Compliance gates that cap the rating', real: 'Wells Fargo dropped sales goals in 2016 after they drove fake accounts.', why: 'PRISM keeps targets but makes the "how" (fair selling, high-voltage safety) a gate: fail it and the rating is capped and there is no top tier or kicker.' , sources: src('wf') },
  { what: 'Strategy DNA sliders that re-tune the whole PMS', real: 'The course notes that pay for performance fails when it is not aligned with strategy and structure; Kaplan & Norton link measures to strategy.', why: 'Making strategy the input (pace, cost focus, innovation…) shows the alignment instead of asserting it.' , sources: src('course', 'bscIvey') },
  { what: 'A learning wallet sized by potential and training gaps', real: 'Development rewards are real: NTPC and HPCL fund higher education (course slides).', why: 'The formula (grade amount, +50% for high potential, +25% per gap) is PRISM\'s, so development money follows the gaps the data finds.' , sources: src('course') },
  { what: 'Gainsharing split by attendance', real: 'Scanlon\'s 1938 plan (course slides).', why: 'The course\'s remedy for social loafing is to distribute group rewards by individual effort. Attendance is the effort measure PRISM has for every line worker.' , sources: src('course') },
];
