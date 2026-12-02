# PRISM · a performance management system you can click through

> MDI Gurgaon · PGDM-HRM 2026–28 · performance management course project. **Every person, company and number in it is fictional.**

**Open the app:** [deshankbhardwaj.github.io/pms-is-pmsing](https://deshankbhardwaj.github.io/pms-is-pmsing/) · **Start with** the ▶ Tour button (11 stops) · **Read the method** on the last screen, *About & Method*.

## What PRISM is

PRISM is a working performance management system for one fictional EV maker, **VoltBridge Mobility**, with teams in India and China (256 people, 252 of them scored). One engine scores everyone; each of the 15 screens is a lens on the same results. Move a slider, switch a country or load your own workbook, and every screen recalculates.

It follows the performance cycle (adapted from Aguinis): **plan → coach → assess → review → reward → develop → renew**. The engines decide, role by role, which appraisal methods to blend, whether a pool may be ranked, what each rating pays, and what each person should learn next. Every rule lives in a plain JSON file, and every screen says *why* it shows what it shows. The signature idea is **Born 30 · Built 70**: about 30% of leadership role occupancy was found to be genetic (Arvey et al., 2006), so PRISM never measures that part and is built to grow the other 70%.

## The 15 screens

| Stage | Screen | What it answers |
|---|---|---|
| Start | Overview | The whole company on one page: ratings, pools, India vs China, the seven personas |
| Plan | Strategy DNA | Six company sliders (pace, innovation, cost focus, team orientation, risk appetite, customer intimacy) that set the defaults everywhere |
| Plan | Job Architecture | Job analysis, the JD and the parameters of each role |
| Plan | KPI & OKR Library | What each role is measured on: KPIs, OKRs, gates and weights |
| Assess | Method Mixer | Which appraisal methods fit each role, with the research, who uses each method and who moved away |
| Assess | Ranking Engine | Whether each pool may be ranked, and the tiers if so; India and China apart or pooled |
| Coach · Review | Review & Delivery | Check-ins, calibration, and the review conversation (interview types, action plan, criticism checker, EI card) |
| Reward | Rewards & Recognition | Bonus, merit, commission, gainsharing, pay-for-performance levels, recognition, and how it is delivered |
| Develop | Development & Training | 9-box, IDP, training needs → mechanism → Kirkpatrick |
| Develop | Leadership Forge | Born 30 · Built 70: the helix and the experience passport |
| Renew | PMS Consultant | Health check, rater bias, rollout plan, risks |
| Renew | Country Lens | India vs China: compare them, or run the whole app on one country's rules |
| | People | Everyone, searchable, with a full profile each |
| Data | Data Hub | Load the sample or your own Excel workbook, validate it, export the results |
| Data | About & Method | One rating worked out in full, every engine's rules, brief coverage, limits, glossary, references |

## Run it on your own computer

1. Double-click **`start-prism.command`** (Mac). It opens http://localhost:8000.
2. Or, in this folder, run `python3 -m http.server 8000` and open http://localhost:8000.

Opening `index.html` directly does not work: the browser blocks the data files. Everything it needs (GSAP, ExcelJS, fonts) is in `vendor/`, so it runs offline. There is no build step.

## Use your own data

Open the **Data Hub**, download the template (`data/templates/pms_input_template.xlsx`: a README sheet and 17 data sheets, from `Org` to `Country_Config`), fill it in and upload it. PRISM validates the file and shows what it could not use. The data stays in your browser: nothing is sent to a server. `data/templates/voltbridge_filled.xlsx` is the sample, filled in.

## Change the rules

| File | What it controls |
|---|---|
| `data/rules/dna.json` | What the Strategy DNA sliders switch: review rhythm by pace, OKR scoring, customer weighting, budget guard, gainsharing share, strict gates |
| `data/rules/methods.json` | The 12 appraisal methods, their coefficients per role trait, the top-3 blend |
| `data/rules/ranking.json` | Pool sizes, the rank / calibrate / absolute tests, tier shares, the gate cap, pooling India and China |
| `data/rules/rewards.json` | Rating multipliers, the bonus line, the merit matrix, sales commission and kicker, gainsharing, the learning wallet |
| `data/rules/built70.json` | Results / Behaviours / Growth weights, the ramp-up shield, the leadership track, the helix and passport |
| `data/rules/training.json` | The training-need cut-off, mechanism by gap type, Kirkpatrick levels |

Country rules (performance year, review window, bottom-tier action, the law in force) live in the workbook's `Country_Config` sheet and can be edited in the Country Lens.

## Checks

- `npm run check` (or `node scripts/check_engine.mjs`) runs the engine on VoltBridge and checks each persona's story.
- Browser checks were run while building: every screen at six screen sizes, the tour, uploads, print, and accessibility with axe. What was checked, and where the build differs from the spec, is in [docs/BUILD_LOG.md](docs/BUILD_LOG.md).

## Project status (2 Dec 2026)

| | |
|---|---|
| Live | [GitHub Pages](https://deshankbhardwaj.github.io/pms-is-pmsing/), served from the repo root of `deshankbhardwaj/pms-is-pmsing` |
| Phase | EV build (VoltBridge) complete: 15 screens and an 11-stop guided tour with "Show me" demos; runs on the sample or an uploaded workbook |
| Latest | 2 Dec: About & Method finished (one rating worked out in full, every engine's rules, course material map, limits, checked references). Tour: the "What changed" panel closes when a demo is put back |
| Presenting | A live demo by the group. Scripts for 4 and for 6 presenters: [PRISM live demo: presenter scripts](https://claude.ai/artifact/DaFsJeeg6384f8jUXo1JdP) |
| Next | Decide commission on a failed gate; add the Folkman video link; the pharma preset (Helixa) if time allows |
| Deadline | Not confirmed; working to 3 Dec 2026, buffer to 8 Dec |
| Countries | India and China only |
| Plan board | [PRISM: PMS app plan (whiteboard)](https://claude.ai/artifact/XAnkMVKevDwPAjMGCDgWg3) · [motion prototype](https://claude.ai/artifact/XoVf1GTvHF1S45PeWR8hMZ) (source in `prototypes/motion-lab/`) |

## How these docs work

- **Each version is a separate, frozen file** in `docs/versions/`, named `vX.Y_YYYY-MM-DD_topic.md`. Once a newer version exists, an older file is never edited.
- **Each version opens with "What changed"** and then holds the *complete* spec, so the newest file is all a builder needs.
- **A change = a new version file.** Copy the newest version, give it the next number, edit it, write its "What changed" block, then add a row to the table below.
- **Between versions, the build log carries the changes.** `docs/BUILD_LOG.md` is append-only; each entry names the spec it builds on.
- **This README changes in three places only:** the project status, the versions table, and the screen list if a screen is added.
- Older versions stay readable, so a dropped idea (e.g. the v0.1 live-deck plan) can always be recovered.

## Versions

| Version | Date | File | What it decided or changed |
|---|---|---|---|
| **v0.1** | 18 Nov | [v0.1_2026-11-18_brainstorm.md](docs/versions/v0.1_2026-11-18_brainstorm.md) | First brainstorm. Brief captured; "one core, many lenses" architecture; 13 modules; decision engines (Method Mixer, Ranking Engine); India–China lens; Excel data model; hosting (GitHub Pages + artifact mirror); prism landing; presentation plan; **EV sample org VoltBridge in full detail** |
| **v0.2** | 18 Nov | [v0.2_2026-11-18_built70-pharma.md](docs/versions/v0.2_2026-11-18_built70-pharma.md) | Added **Born 30 · Built 70** (Leadership Forge rules) and the Training Engine (TNA → method → Kirkpatrick). Dropped the presentation (app only, guided tour instead), the live poll and runtime AI. Recommended switching to pharma (Helixa) over the AI-convergence worry. Three-mode country lens; 15-day plan; whiteboard |
| **v0.3** | 18 Nov | [v0.3_2026-11-18_motion.md](docs/versions/v0.3_2026-11-18_motion.md) | Built and tested the **motion prototype**; full motion spec: art direction, principles, tokens, storyboards, per-module catalogue, presentability checklist |
| **v0.4** | 19 Nov | [v0.4_2026-11-19_ev-first.md](docs/versions/v0.4_2026-11-19_ev-first.md) | **EV first, then pharma** (Deshank). VoltBridge spec restored from v0.1 and updated (gates, Built-70 persona, "leaders built" KPI, 7th persona). Pharma kept as the second deep preset. Three.js proposed over Blender for 3D (not used in the build). Docs split into frozen versions + this index |
| **v0.5** | 23 Nov | [v0.5_2026-11-23_feedback-tour.md](docs/versions/v0.5_2026-11-23_feedback-tour.md) | **Feedback conversation toolkit** on the Review screen (Deshank): Dessler's nine-point appraisal-interview checklist filled from the data, rules for a defensive employee, rules for delivering criticism with a sentence checker, Zenger & Folkman research. **Tour v2:** welcome + 10 stops in cycle order, a Karan feedback stop, smooth transitions, scrolling never blocked. Build-log differences 1–22 folded into the spec (§8.7) |

Built since v0.5 (in the build log, spec v0.5): Country Lens *Built-in* and searchable dropdowns (26 Nov); India + China pooling, bonus eligibility and the results export (26 Nov); Methods in practice and the professor's Rewards & Recognition, Review Meetings and Emotional Intelligence decks (1 Dec); each method's justification and tour v3 with "Show me" demos (1 Dec); the finished About & Method screen (2 Dec). Live presenting (4 or 6 presenters) replaced "app only" on 2 Dec.

> Note on recovery (19 Nov): v0.1 had been overwritten by later edits, so it was restored word for word from the chat history. v0.2 was rebuilt from v0.3 by reversing the v0.3 changes (byte size matches the original). v0.3 was saved unchanged.

## Where to find things in the spec (v0.5)

| Topic | Section |
|---|---|
| The brief, word for word (all three messages) | §1 |
| Requirement → feature map | §2 |
| Architecture ("one core, many lenses") | §4 |
| Industry decision and differentiation | §5 |
| EV sample org VoltBridge (built) | §6.1 |
| Pharma sample org Helixa (not built yet) | §6.2 |
| Modules M0–M13 | §7 |
| Feedback conversation toolkit (checklist, defensive employees, criticism) | §7 M6 |
| Engine rules: methods, ranking, scoring, rewards, Built 70 | §8 |
| Build decisions folded in from the build log | §8.7 |
| India vs China | §9 |
| Excel template & data model | §10 |
| Hosting | §11 |
| Tech stack | §12 |
| Motion and visuals | §13 |
| Guided tour: stops, motion, scrolling (evaluator experience) | §14 |
| Plan & dates | §16 |
| Decisions | §18 |
| Sources | §21 |

## Folder map

```
PMS Project/
├── README.md                ← this file
├── index.html               ← the app (landing + app shell)
├── start-prism.command      ← double-click to run the app locally on a Mac
├── css/main.css             ← design system and every screen's styles
├── js/main.js               ← boot, state, routing, country lens, person drawer
├── js/landing.js · tour.js  ← prism landing · guided tour (11 stops, "Show me" demos)
├── js/feedback.js           ← feedback conversation toolkit (Review screen)
├── js/evidence.js           ← each appraisal method's research, users and sources (Method Mixer)
├── js/ui.js · charts.js     ← shared helpers, animated SVG charts
├── js/modules/              ← one file per screen (overview, dna, jobs, kpis, methods, ranking, review, rewards, develop, forge, consultant, lens, people, datahub, about)
├── js/engine/               ← the engines (scoring, methods, ranking, rewards, Built 70, bias, development, country, validation)
├── data/rules/              ← the six rule files above
├── data/presets/            ← country presets (India, China) and industry presets (EV)
├── data/sample-org/         ← voltbridge.json, the fictional sample
├── data/templates/          ← the Excel template and the filled sample
├── vendor/                  ← GSAP (+ ScrollTrigger, Flip, Draggable), ExcelJS, fonts: bundled so it works offline
├── scripts/                 ← generate_sample_data.py, check_engine.mjs
├── package.json             ← lets Node run the engine checks (no build step)
├── docs/versions/           ← v0.1 … v0.5 (frozen specs; newest = build reference)
├── docs/BUILD_LOG.md        ← what's built, how it was checked, where it differs from the spec
└── prototypes/motion-lab/   ← motion prototype (open index.html via a local server)
```
