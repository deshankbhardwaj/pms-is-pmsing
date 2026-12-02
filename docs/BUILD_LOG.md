# PRISM build log (append only)

> What has actually been built, against which part of the spec, how it was checked, and where it differs from the spec. The spec itself lives in `docs/versions/` (newest = build reference). Differences listed here get absorbed into the next spec version.

---

## 2026-11-19 · Sprint days 1–2, plus the engines from days 3–6 (spec: v0.4)

### Built
| Area | Files | Spec |
|---|---|---|
| Rules (editable JSON) | `data/rules/methods.json`, `ranking.json`, `rewards.json`, `built70.json`, `training.json` | §8.1–8.6, §7 M8 |
| Presets | `data/presets/industries/ev-auto.json`; `data/presets/countries/india.json`, `china.json` | §4.1, §9 |
| Sample-data generator | `scripts/generate_sample_data.py` (seeded; one source of truth for everything below) | §10.3 |
| VoltBridge sample org | `data/sample-org/voltbridge.json`: 256 people, exactly the §6.1 headcount; 5,736 KPI rows; 1,892 feedback rows; 1,089 check-ins; dev goals, passport experiences, training records, reward policy, recognition, country config | §6.1, §10.2 |
| Excel | `data/templates/pms_input_template.xlsx` (README sheet + 17 sheets, drop-downs, one example row each) and `voltbridge_filled.xlsx` (same layout, full data) | §10.2 |
| Engines | `js/engine/`: `scoring`, `built70`, `methods`, `ranking`, `rewards`, `bias`, `development` (9-box, TNA, Kirkpatrick), `country`, `index` (`runAll`) | §8, §9, §7 |
| Checks | `scripts/check_engine.mjs` | §6.1 personas |

### How to run
```
python3 scripts/generate_sample_data.py   # rebuilds every data file and both workbooks
node scripts/check_engine.mjs             # runs the engine on VoltBridge and checks each persona's story
```

### Checks: 24 of 24 pass
- Sales India (31 comparable) and China (32) → forced distribution for reward tiers; pace 9 → cutthroat tiers 15/75/10
- Customer Support India (22 comparable) → relative calibration; China (8) → ranking refused (**Wang Fang**)
- Assembly, Quality, Charging, Battery R&D, Software → absolute standards + calibration
- Method Mixer: Assembly → traditional-heavy (Checklist 35 / BARS 35 / KPI 30); R&D and Software → contemporary (OKRs lead); Sales → hybrid (Ranking 40 / KPI 35 / Dashboard 25)
- **Ritu:** safety index scores below 2.5 while output is on target; never ranked; TNA suggests the HV-safety refresher (assigned, not yet done)
- **Zhang Wei:** OKRs average 0.7 → results 3.5 (met); stretch shield → ramp-up weights 40/30/30 and out of ranking pools; helix 7/7 (5 stamps + 6 coaching sessions + a course)
- **Arjun:** top tier + Club trip; 9-box Star → Accelerate
- **Karan:** #2 on units in India but failed the fair-selling gate in Q3 → rating capped at 2, kept out of the top tier, kicker withheld
- **Chen Jing:** bottom tier in China → training/reassignment first; the same data under the India lens → documented PIP
- **Vikram:** team rated 4.65 on average against a company average of 3.16 → leniency flag; "leaders built" KPI below 2
- Pace 9 → protected learning time reduced to 3% (never 0)
- Budget guard: bonuses use 92% (India) and 95% (China) of the target pool

### Where the build differs from v0.4 (to fold into v0.5)
1. **Supply Chain (3 + 3) and People Managers (8 + 6)** come out as *absolute standards + calibration*, not the *relative calibration* that §6.1 expected. Their pools are under 20, and the §8.2 rule wins.
2. **"Ranking" as a method** is also allowed when the verdict is *relative calibration*, because calibration compares people without quotas. This makes Customer Support India *hybrid*, as §6.1 expects. Customer Support China (8 people) stays *contemporary*.
3. **Balanced Scorecard** coefficients were raised so managers come out "360° + Balanced Scorecard", as §6.1 expects.
4. **Reward_Policy** holds two kinds of row (grade rows; rating × compa-band rows) so the §10.2 column list is kept as written. The engine reads it first and falls back to `rules/rewards.json`.
5. **Sales recent movers capped** (1 in India, 2 in China) so both sales pools stay at 30 or more after the ramp-up shield.
6. **Leadership_Profile** ships without the optional trait fields (never scored anyway).
7. **New rule file** `data/rules/training.json` (KPI/competency → course map, mechanism by gap type) for the TNA.
8. **Charging Technicians** blend comes out *contemporary* (KPI 40 / Checklist 30 / Dashboard 30); §6.1 did not specify it.

### Next (sprint days 3–6)
App shell (`index.html`, `css/`, `js/main.js`, `js/store.js`), `#hash` routing, Data Hub (load sample, upload Excel, validate, export), and the first screens on VoltBridge: M1 Strategy DNA, M2 Job Architecture, M3 KPI & OKR Library.


---

## 2026-11-19 (session 2) · EV app complete, local build

**Asked:** "Let's do all the steps in one go for just the EV and see the final product. I will run it locally before we discuss about pushing it to github."

### How to run
Double-click `start-prism.command` in the project folder (it finds a free port from 8000 and opens the browser). Or run `python3 -m http.server 8000` in the folder and open http://localhost:8000. ES modules do not load from `file://`, so opening `index.html` directly shows a help message instead.

### What was built
| File | Screen / role |
|---|---|
| `index.html`, `css/main.css` | Landing + app shell; design system; print and phone layouts |
| `js/main.js` | Boot, state, `#hash` routing, IN / CN / home lens with a "what changed" panel, person drawer, "Next: …" footer on every screen |
| `js/landing.js` | M0 prism: beam, spectrum, scroll shatter → 8 module cards; industry lens picker (EV built, pharma next) |
| `js/tour.js` | 9-step guided tour (v0.4 §14) with spotlight, narrator card, "Why?", "Try it yourself", resume, keyboard |
| `modules/overview.js` | M12 dashboard: counts, real distribution vs bell curve, talent snapshot, IN vs CN, personas |
| `modules/dna.js` | M1 sliders re-run the engine; live "PMS personality"; DNA radar; vision → BSC → departments → KPIs cascade |
| `modules/jobs.js` | M2 JD flip card (JD, KSAOs ↔ KPIs, gate, role-profile radar, BARS); role-profile sliders feed M4/M5 live |
| `modules/kpis.js` | M3 KPI/OKR table, SMART ticks, live weight donut (apply & re-score), scoring curve, gates |
| `modules/methods.js` | M4 mixer board (11 faders), gauge, why per method, affinity bars, all-roles table |
| `modules/ranking.js` | M5 pool matrix, lit decision path, histogram, leaderboard + tiers, editable rules |
| `modules/review.js` | M6 calendar per country, SBI / GROW / feed-forward script from the data, drag-and-drop calibration board, check-ins, appeals |
| `modules/rewards.js` | M7 coins-into-jar bonus, formula, merit heatmap, company factor + budget guard, gainsharing what-if, sales tiers, total-rewards wheel, delivery planner, recognition wall |
| `modules/develop.js` | M8 9-box, IDP 70-20-10, vision capability map, three-level TNA, gap → mechanism, Kirkpatrick L1–L4 |
| `modules/forge.js` | M8b helix (canvas) + passport filled from real stamps, "Play the year", five room-to-grow switches that re-run the engine, pipeline, bench strength |
| `modules/consultant.js` | M9 12-question health check (pre-filled from data), maturity radar, recommendations, bias detector, development-room audit, 16-week rollout, risk register, print report |
| `modules/lens.js` | M10 off / compare / built-in; flip card per person; same role IN vs CN; editable country config |
| `modules/people.js` | Directory with filters and search |
| `modules/datahub.js` | M11 template download, Excel/CSV upload (ExcelJS, in the browser), §10.2 validation with sheet + row, commit, JSON / results-workbook export |
| `modules/about.js` | M13 cycle, rules in plain English (read live from the rule files), brief coverage with links, glossary, references, fictional-data notice |

Engine change: `built70.js` accepts two switches (`shield_enabled`, `stamp_needs_feedback`) for the Forge toggles and returns each person's experience list. `node scripts/check_engine.mjs` still passes 24/24.

### How it was checked
- Headless Chrome (Playwright) opened every route at 1440×900 and 390×844: no console errors, no screen errors.
- Interaction run: landing shatter; full tour (9 steps + final card); Pace 9 → 4 changes review rhythm, PIP length, tiers and learning time; CN lens lists every changed rule; calibration moves Vikram's team from 4.79 to 3.17 and a dragged card lands in its column; shield off → 18 people re-enter pools; bonus release counts up to ₹2,41,050 for Arjun; `voltbridge_filled.xlsx` uploads with 0 errors and re-scores the same 252 people; the blank template shows 3 errors with sheet and row; results workbook downloads.

### Where the build differs from v0.4 (to fold into v0.5)
9. **Calibration board** uses the manager's own average rating of each person as "the proposal" and the engine rating as "the evidence".
10. **Gainsharing** for Ritu's line is ₹0 this year (output 98% of standard), so the screen adds a "what if output were…" slider.
11. **Bench strength:** ready now = top-three 9-box with 3+ built rungs; 1–2 years = top-three box or 2+ rungs.
12. **Development-room audit** flags: under 50% of the team with a growth goal; "leaders built" score ≤ 1.8; teams of 10+ with no one on a stretch.
13. **Appeals path** (4 steps) and the India grievance note are generic and marked ⚠️ until checked against the Labour Codes.
14. **Three.js** is not used yet: the prism and helix are the 2D/canvas prototype versions (§13.7 rule: keep 2D unless 3D holds 60 fps).

### Next
Deshank runs it locally and reviews. Then: GitHub (private repo + Pages), the ⚠️ source checks, and the pharma (Helixa) preset.

---

## 2026-11-20 · QA fix pass (PRISM_QA_report.pdf)

Worked through every item in the QA report: the 106 numbered bugs (C1–C3, H1–H11, M1–M35, L1–L47, X1–X10), the vision-slider section, the "suspected" list and the motion-lab notes P1–P3. The app was already live on GitHub Pages; this entry is the fix pass on top of it.

### What changed
- **Engine.** The leadership track now includes the top three 9-box boxes (judged on standard weights first, so the track can't flip itself). Scores come from unrounded item scores; ties sort on the unrounded composite, then results, then ID. A missing gate is "no data" with no penalty. Compa 0.90 is mid. The kicker goes to the top 20% who passed the gate. The learning wallet is fixed by grade plus top-ups, and is counted in total rewards. The bottom-tier step reads Country_Config (one source of truth), and pace adds the PIP length. The bottom tier can't swallow a whole pool when it rounds to 0.
- **Strategy DNA does what it says** (new `data/rules/dna.json`). Innovation ≥ 7 scores key results as OKRs, otherwise straight-line on the sheet's thresholds. Cost focus ≥ 8 rescales bonuses to the pool (strict guard), otherwise it only warns. Team orientation ≥ 7 raises the gainsharing share to 40%. Risk appetite ≤ 4 caps a failed gate at 1. Customer intimacy ≥ 8 weights "Customer" KPIs ×1.5. Pace sets the check-in/review rhythm and the India PIP length, and every screen uses that one rhythm. "What changed" lists effects across the whole app.
- **Data Hub.** Uploads of other organisations work: the sample personas are kept only when the organisation and the people match. The review date for a new organisation is the end of its latest KPI_Actuals period. The validator, now in `js/engine/validate.js` so Node can test it, checks:
  - potential 1/2/3
  - base pay and range midpoint, and a compa-ratio of 0.5–2.0
  - each grade against Reward_Policy, and currency against country
  - numeric actuals; KR actuals 0–1; gate actuals 0/1; values far out of range
  - progress 0–100, and dates not after the review date
  - every reference on the optional sheets, own-manager and reporting loops
  - weights to 0.01

  Errors carry real Excel row numbers.
  
  Other Data Hub changes:
  - Unreadable files, 0-byte files, semicolon CSVs, the blank template and the Results workbook each get one plain message.
  - CSV names match sheets loosely (employees.csv, Employees (1).csv).
  - JSON import added: the "Data as JSON" export loads back in.
  - The Results export adds commission, kicker, total variable pay, gainsharing, learning wallet, total rewards, the bottom-tier step and a Settings sheet.
  - Work is saved in this browser, with "Forget saved work"; reloading the sample clears it.
  - "Use this data" can't leave the app half-switched.
- **Screens.**
  - Drawer links go where they say: Review conversation opens the conversation tab, Forge shows the clicked person (tagged if off the track), and Country Lens shows that person.
  - The drawer is a proper dialog (Esc, focus trap, URL in sync).
  - Country Lens: "Off" really applies India's rules, and edits are checked and reach Ranking.
  - Smaller fixes: the KPI gate row shows a pass/fail card, and out-of-range weights can't be applied. Listeners and tweens are cleaned up between screens, and Play the year ends on Dec. The Consultant skips executive rows and builds its advice from pace. People search trims spaces and says "No matches". Uploaded values are escaped everywhere (XSS).
- **Tour.**
  - Clear panes block the dimmed page, and a click there pauses the tour, as does any navigation.
  - Double-clicks can't skip a step. Esc closes it, "↺ Start over" is on every step, and ▶ Tour resumes straight after closing.
  - On phones the card docks under the target. Step 7 docks left of the board, and step 8 shows gainsharing, sales tiers and recognition.
  - The final card is undimmed, with "Switch industry". Steps whose persona isn't in the data are skipped.
- **Layout, accessibility, print.**
  - No inline grid columns left; the phone and tablet fixes for H9–H11 and M24–M35.
  - The top bar wraps to two rows on phones, and the side menu has a scrim.
  - The landing's hidden cards and buttons can't be clicked or tabbed to. Its header turns solid past the hero, and the spectrum labels fit narrow screens.
  - One `<main>` and an `<h1>` per screen; labelled controls; AA contrast (darker accent text and rating chips); 44 px touch targets; a print layout (the Consultant's report is 3 A4 pages).
  - The parked drawer and "What changed" panel are fully hidden.
- **Data.** Arjun's story says "9-box Star". Ritu's line averages 104.2% of standard output, so plant gainsharing pays ₹51,617 on the sample (a no-random post-step in the generator: only those 76 actuals change). Template drop-downs run to row 5,000, Departments and Reward_Policy have country lists, and the README sheet explains pay, potential, review date and gate data.
- **Fonts** are bundled in `vendor/fonts/` (Fraunces and Manrope, SIL OFL): no font CDN, same look offline.
- **Motion lab** (`prototypes/motion-lab/`) P1–P3: a solid phone header, spectrum labels that fit, and the bundled fonts.

### How it was checked
- `node scripts/check_engine.mjs`: 37/37 pass (24 persona checks + 13 validator checks).
- Headless Chrome (Playwright), against `python3 -m http.server`:
  - **Data tests:** C1 (3-role Acme, VoltBridge without Sales, 1 employee), C2, H5, M3 (script injected in every text field, none ran), M21, M22, L26, L28–L30, the filled and blank templates, the H7 round trip (export → import, reload restores, Results workbook refused) and H8.
  - **UI tests:** C3, X5, M4, M10, L1, M11, H2–H4, L6, M8, L8, M1, M2, M12, M14, M15, M16, the full tour (M6, M7, L2, L3, X3, X4, X6), L12 (no listener or tween build-up after 30 screen visits), L13, L34, X1, L43 and L44.
  - **Layout tests** at 844×390, 390, 360, 768 and 1024: H9–H11, M23–M35, L38, L40, L41, X7–X9, and no screen scrolls sideways.
  - **Smoke test:** every screen at six sizes, with no console errors and no NaN, undefined or `${` in the text.
  - **Accessibility and print:** axe-core found no serious or critical issues on the 15 screens or the drawer. The Consultant's report prints on 3 A4 pages, and Forge prints dark-on-white.

### Differences from v0.4 (to fold into v0.5)
15. The Strategy DNA thresholds above, from `data/rules/dna.json`. Risk appetite was specified as "gates on by default". It is built as a stricter gate cap instead, so no gates are invented for roles that have none.
16. Leadership track = people managers, anyone flagged, and the top three 9-box boxes (judged on standard weights).
17. Missing gate data means no penalty: shown as "no data", plus a Data Hub warning.
18. The learning wallet is a grade amount plus 50% for high potential plus 25% per training gap (max 2), and is counted in total rewards.
19. Work is kept in this browser's storage (spec §10.1 "Saved in this browser"); the JSON export loads back in.
20. The review date of an uploaded organisation is the end of its latest KPI_Actuals period, or an optional Org `review_date` column.
21. Item 10 above is superseded: Ritu's line now beats standard (104.2%), and the pool is ₹51,617.
22. The tour skips steps whose persona isn't in the loaded data.

### Open decision
- **Commission on a failed gate:** Karan still gets full commission on his bookings. The spec removes only the top-tier reward and the kicker, so this was left as it is. Decide whether a failed fair-selling gate should also hold back commission.

---

## 2026-11-23 · Feedback conversation toolkit and tour v2 (spec: v0.5)

**Asked:** check whether the app covers feedback and performance reviews and add or improve it with Deshank's appraisal-interview checklist, the rules for a defensive employee and for delivering criticism, and "Falkman's" research; update the README; fix the tour's transitions, the scroll lock ("if I scroll up I can't scroll down during the tour") and its flow, and bring the feedback work into it.

### What was there
The Review & Delivery screen already had an SBI / GROW / feed-forward script built from each person's data, the calibration board, the review calendar, check-ins and appeals. It had no appraisal-interview checklist, nothing on defensive employees, no rules for criticism and no feedback research. So the tab was extended, not replaced.

### What changed
- **New `js/feedback.js`**, mounted under the script on the conversation tab (renamed "Feedback conversation"):
  - *Before the meeting:* four signals from the data (no surprises, defensiveness, objective/free of bias, in private), with reasons.
  - *Appraisal-interview checklist:* the nine questions with evidence from the data for each; item 9 uses the KPI library's SMART check (`smart()` is now exported from `modules/kpis.js`). Ticks are saved per person (`state.talk`, kept with the rest of the browser save).
  - *If [name] gets defensive:* the four rules with a sentence to say; highlighted with the reasons when defensiveness is likely.
  - *Delivering criticism:* the five rules, plus a sentence checker (labels, "always/never", no next step, no fact, comparisons, two Folkman habits), starting from a draft written from the failed gate or weakest KPI.
  - *What the research says:* Zenger & Folkman (2013, 2014, 2015), Losada & Heaphy with the Brown et al. (2013) caveat, Meyer, Kay & French.
- **About & Method:** brief line, two glossary entries (appraisal interview, corrective feedback) and seven references (Dessler marked ⚠️ edition to confirm).
- **Tour v2 (`js/tour.js` rewritten):**
  - *Flow:* a welcome card, then ten stops in cycle order (plan → assess → review → reward → develop → country → renew) with chapter labels. Stop 6 is new: Karan's feedback conversation. Stops call back to each other (Karan at stop 3 → stop 6).
  - *Scroll lock fixed:* the four clear panes that blocked the dimmed page are gone. They caught wheel and touch events, and when the highlight scrolled off screen they covered everything, so the page could not scroll back. Clicks on the dim are now caught by a document listener instead, so nothing blocks scrolling; a wheel over the narrator card scrolls the page too.
  - *Transitions:* card out → iris closes → next screen loads under the dim → its entrance animation is finished → the page glides to the highlight → iris opens → card in. Stops on the same screen skip the iris and the spotlight follows the glide. "↑/↓ Back to the highlight" appears when the highlight is scrolled away.
  - *Placement:* beside, under, or docked at the bottom with the spotlight ending above the card (wide, tall highlights and phones), so the card never covers what it is talking about.
- **CSS:** feedback toolkit styles (screen, phone, print); `.tour-return`; "What changed" sits above the dim on desktop so stop 1 can show it; the `.tour-block` panes are removed.

### How it was checked
- `node scripts/check_engine.mjs`: all persona checks pass.
- **New tour test** at 1440×900, 1024×768 and 390×844 (phone): every stop's spotlight sits on its target; the page glides (no single frame jumps more than about a third of the distance); each stop settles in under 2.5 s; the card doesn't cover the highlight (except at stop 5, where it docks in the board's empty columns by design); scrolling up and then down mid-tour works, over the dim and over the card; "Back to the highlight" appears and glides back; ten stops in order; the final card is undimmed; no page errors.
- **New feedback test** at 1440 and 390: the toolkit renders for Karan with no NaN/undefined; nine items; the signals; ticks and the draft survive a reload; "lazy" and "always" are flagged and a good sentence passes every check; another person renders cleanly; no sideways overflow.
- **Updated UI test:** the tour block now covers the welcome card, double-click, a click on the dim (pauses and doesn't reach the page), resume, navigation pause, Start over, stops 3–7 and the final card. All UI, data, layout and smoke tests pass; axe-core finds no issues on the feedback tab or the tour card; the conversation tab prints on 4 A4 pages.

### Spec
The 22 differences from v0.4 recorded above are folded into **v0.5 §8.7**, so they are no longer open differences.

### Notes
- "Falkman" is read as **Joseph Folkman** (Zenger Folkman). The YouTube video wasn't identified, so the toolkit uses his written research; the link is an open question (v0.5 §19).
- Open decision (unchanged): commission on a failed fair-selling gate (v0.5 D-13).

---

## 2026-11-26 · Country Lens Built-in rebuilt; searchable dropdowns (spec: v0.5)

**Asked:** "Built-in · edit the rules" on the Country Lens seems redundant and doesn't work; the person dropdown is too long to scroll, so it needs a search, and so does every other dropdown.

### Why Built-in looked broken
Built-in showed exactly the Compare page, and the only difference was that the configuration table at the very bottom turned into text boxes. Of its 19 rows, only two feed the engine (the bottom-tier step and the performance-year start month), and the bottom-tier code was hidden from the table. Editing any other row changed wording on another screen and nothing on this one, so it looked as if nothing happened.

### What Built-in is now
1. **Which rulebook runs the whole app?** Three choices: each person's home country, India for everyone, China for everyone. This is the same as the top-bar Home · IN · CN switch, now explained where the choice lives.
2. **What this rulebook does right now:** the bottom-tier people grouped by their next step (names open the profile), each group's performance year, and the feedback tip reviewers get.
3. **Edit the rules the engine uses:** the bottom-tier step per country as a two-way switch (improvement plan or training/reassignment first; its wording follows) and the performance-year start month per country. The improvement-plan length is shown as set by Pace in Strategy DNA. A change re-runs the app at once: section 2 updates on the spot and "What changed" counts whose next step moved. Reset brings back the loaded rules.
4. **Wording shown on other screens** (folded away): the remaining 17 text rows, each with the screens it appears on. Wording only, so no numbers change.

Compare is now read-only and points to Built-in ("Run the whole app on one rulebook →", "Edit these rules →").

### Searchable dropdowns
All 10 existing dropdowns (the top-bar persona jump, Country Lens person and role, Rewards person and gainsharing manager, Review person and calibration manager, Development, Leadership Forge and People) and the two new month pickers open a list with a search box. All typed words must match, accents are ignored, and the search also covers the group label and site, so "support shenzhen" finds the Shenzhen support team. Arrow keys, Enter, Esc and a click outside all work; the native select stays in the page, hidden, so every screen's own logic is unchanged.

### How it was checked
- New test at 1440 and 390 (phone): every dropdown is searchable; typing filters (single and multi-word, no-match message); Enter picks and the page follows; Esc and a click outside close it; the persona jump opens the profile and resets. Built-in: four sections, clean text; "China for everyone" puts all 6 bottom-tier people on training/reassignment; switching India's step moves India's 3, reaches the Ranking Engine and is counted in "What changed"; a July start makes India's year "July to June" in the Review calendar; edited wording shows on Rewards; Reset restores everything; edits survive a reload; no sideways overflow.
- The UI, data, layout, smoke, tour, feedback and engine checks all pass. axe-core finds nothing new (the only finding is the existing top-bar "region" note, outside the page).

### Differences from v0.5 (to fold into v0.6)
1. Country Lens Built-in has the four sections above; Compare is read-only.
2. Every `select.sel` is a searchable list (`enhanceSelects` in `js/ui.js`).

---

## 2026-11-26 (later) · Pools, the sliders, "everyone gets a bonus", results export (spec: v0.5)

**Asked:** the results Excel shows "1 of 31", "1 of 32" as if typed into the data, and the pool slider seems not to work; pools should be more inclusive, with India and China together, and a dropdown for it; explain why pools were kept per country; keep the dashboard easy to read without redundancy. Then: why does almost everyone get a bonus? And a short guide for a live slider demo in front of 65 people.

### What was going on
- **"1 of 31" is output, not input.** The uploaded data has no ranks. The engine works them out on every run; the text came from the `pool_position` column of the Results workbook export.
- **The sliders did work**, but they sat at the bottom of the page, below a leaderboard of up to 31 rows, while the pools they change were at the top. Most pools are also decided by the teamwork/innovation test, not by size, so the size sliders only move Sales and Customer Support. Nothing on screen said that.
- **Bonus:** 251 of 252 people got a bonus because a rating of 2 earns half the target, and only one person is rated 1. India's bonus is 11.9% of payroll (92% of the target pool), China's 11.5% (94%).

### What changed
- **Ranking Engine:** the rules now sit beside the pools ("drag one and watch the pools"), and a pool whose verdict changes flashes. Each pool cell says what decided it ("too small: 8 < 20", "teamwork role", "31 people, measurable"). A legend counts the verdicts. A fourth slider sets the teamwork/innovation level that blocks ranking (6 = never). The bullet list at the bottom was removed; the gate rule moved into the decision path.
- **India and China together:** a rule (`ranking.pool_scope`: `country` | `together`) with a dropdown, "Compare people within". Together gives one pool per role: Customer Support (22 + 8 = 30) gets forced tiers, Sales becomes one pool of 63. Each person still gets their own country's bottom-tier step, and pay stays in their own currency and policy. Every screen follows (profiles, Rewards, Country Lens, exports), "What changed" reports changes per role and country, and the tour skips its two country-pool stops when pooled. The default stays per country because pay, targets and exit law differ.
- **Rewards:** "Who gets a bonus · rating needed" (Any / 2+ / 3+ / 4+, rule `rewards.min_rating_for_bonus`, default 2) with a live line per country: how many get a bonus and what it costs as a share of payroll. At 3+: 192 of 252 (India 10.3% of payroll). The calculator says when the threshold removes a bonus.
- **Results export:** `pool_position` is replaced by `pool` (role · country, or role · IN + CN), `pool_rank` and `pool_size` as numbers; every sheet has filter dropdowns; Settings records the pool scope and the bonus threshold.
- **Tour:** a same-screen stop holds the page height while it redraws, so a shorter leaderboard no longer makes the page jump.
- **Demo guide:** a Docs artifact, "PRISM live demo guide": nine slider/switch moves with what the room sees, what to say and how to put each back, plus answers to likely pushback.

### How it was checked
- New test at 1440 and 390: 16 pools with a reason each; the forced-tier slider at 35 turns Sales to relative calibration; the block slider at "never" ranks Assembly India; pooling gives 9 role pools with Customer Support forced and a 63-row leaderboard with country chips; Rewards, Country Lens and Chen Jing's profile follow; the tour shows 8 stops; the export has number columns, filters on every sheet and the scope in Settings; switching back restores the 16 pools; 3+ gives 109 of 139 and 83 of 113 and the calculator explains Karan's zero.
- Every number in the demo guide was taken from the app by doing the move.
- UI, data, layout, smoke, feedback, dropdown, tour and engine checks all pass; axe-core finds nothing new.

### Differences from v0.5 (to fold into v0.6)
3. Ranking Engine layout as above; `ranking.pool_scope` rule.
4. `rewards.min_rating_for_bonus` rule and its control.
5. Results export columns `pool`, `pool_rank`, `pool_size` with filters.


---

## 2026-12-01 · Methods in practice, and the professor's R&R, review-meeting and EI decks (spec: v0.5)

**Asked:** add a section to the methods: the studies and industry examples, who uses each method and who does not. Examples should be real; anything novel should say so and say why it was chosen. Then apply the professor's Rewards & Recognition deck (which also holds the Performance Review Meetings slides) and the Emotional Intelligence deck.

### What changed
- **Method Mixer · Methods in practice** (new `js/evidence.js`, read by `js/modules/methods.js`). One chip per method in the blend (12), showing its weight. Each method has three columns: what the research says, who uses it, and who moved away or where it fails, then one line on how PRISM uses it and linked sources. Examples are all real and sourced: GE's vitality curve and its end, Microsoft 2013, Accenture 2015, Infosys and TCS (2016), Alibaba 361, Huawei, Adobe Check-in, CEB 2016, Rodgers & Hunter on MBO, Intel and Google on OKRs, Mobil and Infosys on the balanced scorecard, Smither on 360, Kluger & DeNisi, BARS and critical incidents, IATF 16949, Lincoln Electric, Wells Fargo 2016, and India's ACR to APAR change. The old "traditional / contemporary toolkit" cards were folded in.
- **What PRISM made up** (same screen): 8 novel choices, each with what is real underneath and why PRISM chose it (the trait-based blend, the 20/30 pool sizes, tiers for rewards only, the Built-70 shield, gates that cap the rating, Strategy DNA sliders, the learning-wallet formula, gainsharing split by attendance).
- **Rewards, from the R&R deck:**
  - *Pay for performance at three levels* (individual, group, organisational): where each PRISM component sits, with this year's numbers (commission ₹44,32,500 + ¥468,600; kicker paid to 12 and withheld from 2; 1 of 3 Assembly lines shares a ₹51,617 pool) and the deck's company examples.
  - *Social loafing check* on the selected Assembly line: the deck's remedies (group goal, rewards by individual effort, accountability, peer evaluation, team size) checked against the data.
  - *Why pay for performance fails, and PRISM's guard* (Hollis & Yakhou 2008; Pearson et al. 2008; the deck's remedial points).
  - *Recognition programmes*: the deck's Indian company examples (Honeywell India, IBM, Dabur, HPCL, JSPL, Schneider Electric India, NTPC, Maruti Suzuki, Tata Motors) against what PRISM runs, including a live "Line of the month" (Kiran Bose's line, Pune, 104.2% of standard). A fairness check: 112 of 252 people (44%) got a kudo; the top 10% of recipients got 23% of the points.
  - *Does money alone motivate?* Herzberg, Maslow, Hackman & Oldham, where intrinsic motivation matters, and the course's performance formula.
- **Review & Delivery · Feedback conversation, from the review-meeting slides and the EI deck:**
  - *Which appraisal interview this is*: Dessler's four types with counts (44 satisfactory-promotable, 148 satisfactory-not promotable, 60 unsatisfactory-correctable); the person's type is computed from rating, gates and the nine-box. "Uncorrectable" is never set from data. Below it: preparation (notice, length, privacy, documents) and the four conduct guidelines, each with this person's facts.
  - *Development plan*: the deck's template filled from the data (key objectives, core competencies, gaps, how to close them, target date, R/Y/G status that cycles on click, Copy). For unsatisfactory people, the four elements of a formal written warning, each checked against the data.
  - *Use the talk to build engagement*: Dessler's eight findings applied to the person.
  - *Jason and Susan* worked example (paraphrased) inside the defensive card, tagged with the EI dimension each move shows.
  - *Emotional intelligence in the review*: Salovey & Mayer and Goleman; the four dimensions with the manager's own data (their team's 360 against their self-rating, coaching sessions logged); the case for and against EI; how to build it.
  - Research card: Gallup 2024 (14% of Indian employees thriving, 86% struggling or suffering, 32% engaged against 23% globally; 17% thriving in Gallup's 2026 India data).
- **About & Method:** 4 glossary terms and 9 references added (Gallup, Goleman, Hackman & Oldham, Herzberg, Kravitz & Martin on Ringelmann, Maslow, Pearson et al., Salovey & Mayer, the course slides); Hollis & Yakhou and Katz are marked ⚠️ until the full references are confirmed.

### How it was checked
- New `course_test.py` at 1440 and 390: 12 method chips switch content with sources; 8 novel tiles; three P4P levels with live numbers; the loafing check follows the selected line; 4 failure guards; 8 recognition programmes; the fairness arithmetic; 4 interview types whose counts add to 252, with Karan correctly unsatisfactory-correctable; prepare + 4 guidelines; the warning's 4 elements, absent for a satisfactory person; 8 engagement points; 4 EI dimensions; the plan status cycles; no NaN, overflow or page errors.
- 40 random people checked on the feedback tab: no empty or undefined text.
- UI, data, layout, smoke, feedback, tour, dropdown and pools suites all pass. axe-core finds nothing new (at 390 px the existing sidebar skip-link note remains).

### Differences from v0.5 (to fold into v0.6)
6. Method Mixer: "Methods in practice" and "What PRISM made up" replace the toolkit cards (`js/evidence.js`).
7. Rewards: P4P levels, social loafing check, failure guards, recognition programmes, motivation card.
8. Feedback tab: interview type, development plan and written warning, engagement guide, Jason and Susan, EI card.


---

## 2026-12-01 (later) · Each method's justification on view, and tour v3 (spec: v0.5)

**Asked:** is the justification there for each method (where in industry it is used, and why we used it)? And make the dashboard tour better.

### What was wrong
- Each method had research, users and leavers, but only one method showed at a time, and its "In PRISM" line said *where* PRISM uses it, not *why*.
- Two of those lines did not match the engine: critical incident was said to feed the safety gate (it is in no blend; the gate is a KPI), and MBO was said to be used for senior roles (at pace 9 it ranks seventh for the best-fitting role and is in no blend).
- The tour skipped the Method Mixer and still described the Review and Rewards screens as they were before the course material went in.

### What changed
- **Method Mixer:** "Why each method" lists all 12 methods at once. Each row shows who uses it, who moved away or its limit, why PRISM uses it (the reasoning from the evidence to the choice), and "Where in PRISM now", read live from the engine: the roles and percentages, split by country where they differ, or, for a method in no blend, its best-fitting role and where it ranked there. Clicking a row opens the research and sources. The reasons are written for any loaded organisation ({org}, {pace} and {checkins} are filled in).
- **Tour v3 (11 stops):** a new Method Mixer stop (Battery R&D's OKR blend and the justification rows); Karan's stop opens on Dessler's interview type; the Rewards stop opens on pay for performance at three levels. Every stop names its course idea ("Course link"). Seven stops have **Show me**: lower Pace to 5, open the ranking evidence, rank pools of 8, calibrate Vikram's team to evidence, test a sentence in the criticism checker, pay the bonus only from rating 3, flip Chen's card to India. Each shows its live result in the card and is put back when the tour moves on or closes, or by "Put it back". The tour's own clicks no longer count as "clicked outside".

### How it was checked
- New `tour_demo_test.py` at 1440 and 390: 11 stops, each with a course link; all 7 demos show a result with no blank or undefined text, keep the spotlight on screen and do not pause the tour; "Put it back" restores pace 9; after the tour, pace is 9, the smallest pool 20, the bonus threshold 2+, Vikram's board is back to his proposal and the test sentence is gone.
- `course_test.py` updated: 12 rows, each with all four parts and no unfilled placeholders; an unused method says why; a row opens to its sources and closes again.
- Tour, tour-extra, UI, data, layout, smoke, feedback, dropdown and pools suites pass (step numbers updated for the new stop). axe-core finds nothing new.

### Differences from v0.5 (to fold into v0.6)
9. Method Mixer "Why each method" rows (`usedBy`, `notBy`, `why` in `js/evidence.js`; live "Where in PRISM now").
10. Tour v3: Method Mixer stop, course links, Show me demos with automatic undo.

---

## 2026-12-02 · Tour fix found while writing the presenter scripts (spec: v0.5)

**Asked:** presenter scripts for 4 and 6 people that follow the tour (written as a separate doc, not in the repo).

### What changed
- **Tour:** when a "Show me" change is put back (Next, close, or "Put it back"), the tour now also closes the "What changed" panel. Before, the panel from the Pace demo stayed open over the next stops and still read "Pace → 5" after Pace was back at 9.

### How it was checked
- `tour_demo_test.py` now checks, at the stop after every demo, that the panel is closed: 14 new checks at 1440 and 390, all pass.

---

## 2026-12-02 (later) · About & Method finished; README rewritten (spec: v0.5)

**Asked:** the last page (About & Method) looks unfinished; the README looks unfinished too.

### What was wrong
- **About & Method:** the rules were one long list that stopped at the v0.4 engines (nothing on the review conversation, pay-for-performance, bonus eligibility, pooling or the Country Lens). The Glossary sat beside a much longer References list, leaving a large empty block. "Open →" wrapped onto two lines. Four references still carried ⚠️ marks. The notice and the sidebar said "spec v0.4".
- **README:** it never said what PRISM is or linked the live app. Its status was one run-on cell, it still said "no live presentation" and "Three.js in the app" (neither is true), and three of its open questions had been answered.

### What changed
- **About & Method**, in this order:
  - **What PRISM is:** a short description, live counts (screens, people scored, pools, methods, rule files) and buttons for the tour, the personas and the Data Hub.
  - **The cycle:** seven stages, each with one line and links to its screens, mapped to Aguinis's process, plus the "one core, many lenses" layers with live values.
  - **One rating, worked out in full:** pick a persona (or anyone). Nine steps, each with its arithmetic, read from the engine: results, behaviours, growth, composite, gates → rating, pool and tier, interview type, pay, development. Opens Karan by default.
  - **The rules, engine by engine:** nine cards (scoring, composite and gates, Method Mixer, ranking, Born 30 · Built 70, review and the conversation, rewards, development and training, Country Lens), each read live from its rule file, naming the file and linking its screen.
  - **Brief coverage**, a new **Course material, applied** table, and **What PRISM does not claim** (invented data, rules as starting points, not legal advice, pharma not built, this year only, EI never a score, data stays in the browser).
  - **Glossary:** 36 terms with a search box.
  - **References:** 28 entries in six groups, two columns.
- **References checked:** Aguinis is now the 5th edition (Sage, 2023; earlier editions were Chicago Business Press). Dessler is Dessler & Varkkey, 17th ed. (Pearson, 2024). Katz (2001) found in full: *Sports teams as a model for workplace teams*, Academy of Management Executive, 15(3), 56–69. Guiding Case No. 18 confirmed: Supreme People's Court, released 8 November 2013; English title from Stanford's China Guiding Cases Project. Hollis & Yakhou (2008) could not be traced, so it is cited only as it appears in the course slides, and the page says so.
- **Sidebar and notice:** "spec v0.5", and the build date.
- **README** rewritten: what PRISM is, the live link, the 15 screens by cycle stage, how to run it, how to load your own data, the rule files, the checks, a status table, and a note on what was built since v0.5. The docs rules, versions table, spec map and folder map are kept and corrected. The open questions section is dropped (Deshank). No roll numbers anywhere: the group adds those.

### How it was checked
- New `about_test.py`: all 7 personas and every 37th person in the picker render with no blank, NaN or undefined text; the arithmetic for Karan, Arjun, Zhang and Chen was checked by hand against the engine (for example Karan: 3.94 × 70 + 4.67 × 20 + 3.87 × 10 = 4.08, capped at 2 by the gate); the glossary search finds, empties and restores; "full profile" opens the drawer; the tour button starts the tour.
- The About page with three uploaded files (Acme xlsx, one employee, VoltBridge without Sales): no blank text, no errors.
- Screenshots at 1440 and 390 looked at. Smoke (six sizes), UI, data, layout, feedback, dropdown, pools, course, tour, tour-extra and tour-demo suites pass; axe-core finds nothing; `check_engine.mjs` passes.

### Differences from v0.5 (to fold into v0.6)
11. About & Method: worked rating, nine live rule cards, course material map, limits, searchable glossary, grouped references.
