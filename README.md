# The Quiet Ladder

A calm, five-step story through higher mathematics. Built for NBHM / CMI / TIFR preparation without required timers, streaks, red crosses, or anxiety. Practice stays untimed; an optional **Past papers** room faithfully simulates the full three-hour written test.

The archive now holds **the complete official NBHM 2023, 2024, 2025, and 2026 papers**, alongside six hand-authored rehearsal problems: **166 central problems and 830 levels**. Every level is playable end to end: mood entry → problem map → branch tree → five-step player → gentle feedback → Masterstroke gallery. The original 2025 Q21, Q31, and Q34 keep their hand-authored book drills. The bulk-imported archive questions use the official paper for the Masterstroke, share a subject-level warmup ladder, and rotate adjacent official or practice-bank questions as the scenes behind each angle. Each central problem names one concept-specific angle as its **next stage**, and a miss at any level opens those three follow-up questions. One rehearsal problem is the proof workshop, with a written-proof upload and self-check workflow.

> **Content notice.** Six seeded problems are synthetic practice material (`source_type: "placeholder"`, `is_real_past_paper: false`). The other 160 are real **NBHM 2023, 2024, 2025, and 2026** questions, marked **Archive**, quoted with attribution and linked to the official paper and key. Each official paper has 40 problems. 2025 Q21, Q31, and Q34 are the original hand-authored archive sets; the remaining 157 archive questions are imported by `scripts/generate-archive.ts` from `scripts/archive/`. Inside a ladder problem, the exam name stays behind the reveal until the final problem is solved; the explicit **Past papers** area is the one place where a real paper is named up front. Rehearsal problems are never presented as past papers.

After a miss, the app opens **one concept-specific next stage**, not another bank of sets. That next stage is one curated angle containing exactly three practice problems, a three-step nudge ladder, and one final micro-move. Q31 also carries a Lean-checked finite-group core. The original hand-authored angles are curated book exercises. The bulk archive angles rotate official questions and practice-bank drills from the same concept group, and name their source honestly, so they are not presented as book exercises.

---

## Stack

| Layer | Choice |
| --- | --- |
| App | SvelteKit 3 + Svelte 5 (runes) |
| Styling | Tailwind CSS 4 + KaTeX |
| Runtime / scripts | Bun |
| Database | libSQL locally, Turso in production (`@libsql/client`) |
| Content contract | JSON Schema 2020-12 + Ajv |
| Tests | Vitest |
| Verification | Lean 4 + mathlib (separate `verification/nbhm_verify` project) |
| Adapter | `@sveltejs/adapter-node` locally; `@sveltejs/adapter-vercel` when `VERCEL=1` |

TypeScript only for the slice. A future isolated `services/math/` Python service can handle SymPy symbolic grading and OCR ingestion behind the same JSON contract.

## Quick start

```bash
bun install
bun run setup      # create local.db, apply migrations, seed 166 problems / 830 levels
bun run dev        # http://localhost:1717
```

Useful checks:

```bash
bun run verify      # content validation + svelte-check + tests
bun run verify:lean # compile the Lean/mathlib proof and print its axioms
bun run build       # production build (Node adapter locally)
bun run start       # run the built Node server
```

The Lean check needs [elan](https://github.com/leanprover/elan) and the mathlib
cache. If Lean is not installed, the TypeScript app still works; `verify:lean`
is intentionally separate from `verify`.

## Appearance

The top appearance bar switches between light and dark mode and lets each mode keep its own **background** and **accent** colors. The reset button restores the current mode's defaults. Choices are saved in `localStorage` under `quiet-ladder-theme`.

Text, card, border, and soft-accent tokens are derived from the chosen colors and checked for contrast, so a custom palette stays readable instead of simply swapping hex values. A small inline script in `src/app.html` applies the saved tokens before hydration, which avoids a light flash when a dark or custom theme is reloaded.

Each question carries a small hand-drawn study buddy beside the prompt. After a short pause it switches to a thinking pose with a `?` bubble; tapping it opens the same clue panel. It also blossoms into flowers with a thumbs-up when the answer is correct. The celebration is decorative and CSS-only; it does not change grading, progress, or the clue/answer rules.

## Scripts

| Script | What it does |
| --- | --- |
| `bun run dev:fresh` | Reset all progress, then start the dev server |
| `bun run setup` | `db:migrate` then `db:seed` |
| `bun run content:validate` | Ajv schema validation, cross-field rules, banned-word copy lint |
| `bun run db:migrate` | Apply everything in `db/migrations/` |
| `bun run db:seed` | Upsert content into `problems` / `ladder_levels`, preserving progress |
| `bun run db:reset` | Clear attempts, progress, angle notes, sparks, gallery notes, proof uploads, test sessions, paper plans, saved custom practice sets, and custom timed-run records; keep seeded content |
| `bun run check` | SvelteKit sync + `svelte-check` |
| `bun run test` | Vitest (grading, database-backed ladder, paper sessions, paper plans, custom practice sets, and the January exam-cycle target) |
| `bun run verify` | All of the above |
| `bun run verify:lean` | Compile `verification/nbhm_verify` and print the theorem's axioms |

The map shows the five broad phases first; choosing a phase reveals only that phase's topics, and choosing a topic reveals its problems. The map and footer also include a **Start over** button with a confirmation prompt. It resets all progress but leaves the seeded problems untouched.

## Past papers

**Past papers** is a separate main navigation area, kept apart from the rehearsal archive. It holds real previous-year papers year by year: the complete **NBHM 2023, 2024, 2025, and 2026** papers. Every year uses the same hub, practice, test, and report routes. The preparation target moves with the calendar: NBHM is held in January, so the app points at the current year during January and at the next January from February onward.

- `/papers` is the year-wise timeline. Year chips filter the visible papers, and each paper offers practice, real-test, and report entry points. A **By topic** switch shows a searchable subject card grid with year counts; tapping one opens the custom builder with that year and subject pre-filled, and subtopics can be narrowed there.
- `/papers/nbhm-2025` (and `/papers/nbhm-2024`, `/papers/nbhm-2023`) is the compact paper hub: title, official marking, recent test attempts, and four tabs — **Overview**, **Practice**, **Real test**, and **Report**. The tab bar stays close to the top so a long question list never traps the learner.
- `/papers/nbhm-2025/practice` holds an octagonal question map in official order **Q1–Q40**. Filters are **All 40**, **Part M** (Q1–Q25), and **Part D** (Q26–Q40). One octagon shows eight numbers at its corners, and page buttons move through the remaining groups (`1–8`, `9–16`, …). Each number opens the existing ladder directly at its first question (`/problem/[id]?entry=practice&paper=nbhm-2025`), skipping the ungraded Door so the learner lands on a question rather than a concept page. Numbers use teal for fully solved questions, amber for in-progress questions, and a faint outline for questions not started; hovering or focusing a number reveals its topic. Inside a practice question, the paper navigation bar links back to the full question map, offers previous/next question links, and keeps a floating **Questions / Report** pill available while scrolling. The pill opens the same octagon with the current question’s page selected, so the learner can jump directly to any question without losing ladder progress. The Door stays available on the phase rail, and warmups, clues, angles, and the reveal behave exactly as they do elsewhere. The first recorded practice answer settles the Door in the background so later map visits stay coherent. A **Finish practice** action is always available and opens the report.
- `/papers/nbhm-2025/test` is the real-test room. It uses the full 40-question paper, the official three-hour window, a server-owned `expires_at` timer, autosave, resume after refresh, and automatic submission when time runs out. A sticky **Finish test** button opens a styled in-app confirmation dialog with the answered count, unanswered count, and time left; confirming submits and opens the report from any question. Hints, ladder branches, correctness feedback, and answer keys stay closed until submission.
- `/papers/nbhm-2025/report` is the dashboard-style report tab. It shows summary tiles, an overall **pie/donut** for solved, attempted-only, and untouched questions, and stacked subject bars. A **Chart / Table** switch keeps the table hidden until it is requested; the table adds question numbers and expandable subtopics. A question is solved in practice when all five ladder steps are cleared, attempted when at least one answer is recorded, and untouched when no answer has been recorded. Recent real-test reports link from the same tab.
- The result page returns section scores, **M-Score**, **D-Score**, attempted counts, the same chart-and-table **Paper report**, and a question-by-question review with the official answer and explanation. It also links back into the ladder for a calmer pass.

### Custom practice

Custom practice is additive. It draws from the same 160 real archive questions but does not change the official paper practice, the real-test room, or any paper report.

- `/practice/custom` is the builder. Choose any mix of years, **Part M** / **Part D**, subjects or subtopics, whether to include already-solved questions, a size (10, 20, 40, or all), and one mix mode.
- Mix modes are deterministic: **Balanced** rotates across subjects, **Topic focus** rotates across subtopics, **Year spread** takes one question from each chosen year, **Weak-first** starts with attempted gaps and unfinished questions, **Gentle** opens with earlier questions, and **Stretch** opens with later, unattempted questions.
- After mixing, two adjacent questions from the same subtopic are nudged apart when another subtopic is available.
- `/practice/sets/[id]` shows the saved snapshot, progress, and the ordered question list. Starting or resuming opens the normal untimed ladder with a set-specific previous/next bar (`?entry=practice&set=<id>`).
- Saved sets live in the additive `practice_sets` table. The set is a snapshot: changing filters later never rewrites an existing set. **Start over** removes saved sets along with the other progress data.

### Custom timed runs

A saved custom set can also be attempted as a timed run. This is a practice estimate, never an official M-Score or D-Score, and it does not change ladder progress.

- `/practice/sets/[id]/timed` chooses the run shape: **Masterstroke only** (the default, closest to a paper test) or **Warmups + Masterstroke** (Levels 1–4; the ungraded Door is skipped).
- The start screen recommends a duration and offers presets. The timer is server-owned, so leaving the page or refreshing does not pause it. Answers autosave, and the run submits automatically when time runs out.
- `/practice/runs/[runId]` is the player. It uses the same answer input as the paper room, shows a question map grouped by problem, and keeps hints and answer checks closed until submission.
- `/practice/runs/[runId]/result` shows correct/attempted/total, accuracy, a level breakdown, a subject/subtopic breakdown, and a grouped review with the correct answer and explanation. Completed results survive deletion of the set.
- Timed runs live in the additive `practice_runs` table. They are isolated from `paper_sessions`, `PaperResult`, and the official scoring code. **Start over** removes timed-run records too.

### Paper plan

The main front page carries a **Paper plan** card beside the mood-based climb. It asks only for the days available and the pace for a study day, then opens the focused preparation page. If a plan already exists, the card shows the next session, progress, and the strong-topic checks instead.

- `/papers/nbhm-2025/prepare` walks through four small steps: days and pace, up to four strong topics, a two-question pulse check per strong topic, and a preview of the whole plan.
- The pulse check uses the first open question’s **Spark** and **Concept** steps. It is read-only: nothing is written to `attempts`, `progress`, `angle_progress`, sparks, ladder state, or test sessions. Only the resulting outcome is kept with the plan.
- A strong topic that is **gentle** or **almost** gets one or two related-subject foundations at the Spark before returning to that topic. A confirmed strong topic gets at most one keep-warm question. Weak subjects keep the first slots, and questions that do not fit stay open on the paper map.
- Pace means one, two, or three questions per study day. A plan of two or more days ends with the real three-hour test; longer plans include one deliberate light day. Sessions are self-paced and never expire.
- The plan preview and the saved plan show one session at a time in a horizontal tab strip. The arrow buttons, `ArrowLeft` / `ArrowRight`, and `Home` / `End` move between sessions, so the whole path does not become a long vertical scroll. The target year is calculated from today's date and appears on the front-page card, the papers timeline, and the preparation page.
- Plans live in the additive `paper_plans` table, one active plan per paper. Session checkmarks are stored there, and **Start over** clears only the plan after a styled confirmation dialog; ladder progress and test history are untouched. The compact plan card on the paper **Overview** links back to the same page.

### Pass-score readiness

While choosing strong topics, the plan shows **pass-score readiness** beside the picker. The topic cards are compact chips, and on a wide screen the live estimate sits in a **sticky right rail** so it stays visible while topics are chosen; on a phone the same summary becomes a **sticky bottom bar** that opens a bottom sheet. It combines the two-question pulse check per strong topic with current ladder progress to estimate the M-Score the plan can reach, compared with a configurable target. The default target is **64 of 160** (40%), and the learner can raise or lower it in the wizard or the rail.

- The estimate shows **strong topics alone**, the **whole paper with this plan**, and the D-Score estimate.
- When the plan falls short, the card offers up to three **ladder suggestions**: the topic with the most untapped marks, one specific open question, and the step to start from (Spark, Concept, or Technique).
- Readiness is recomputed from current progress on the saved plan page and the paper plan card, so it does not go stale. It is read-only: it never writes attempts, ladder progress, angles, sparks, or test sessions.
- The target is a personal planning aid, not an official NBHM cutoff. The projection uses the positive-mark ceiling per question and does not model negative marking in the true/false sections.

The official test room and custom timed runs are the only countdowns in the app. Normal practice, the map, the ladder, and the angles remain untimed; custom timed runs report a practice estimate rather than an official score.

### Official marking

| Section | Questions | Marks | Maximum |
| --- | --- | --- | --- |
| Part M · Section 1 | Q1–Q20 | +4 / 0 | 80 |
| Part M · Section 2 | Q21–Q25 | +2 / −2 / 0 per assertion | 20 |
| Part D · Section 1 | Q26–Q35 | +4 / 0 | 40 |
| Part D · Section 2 | Q36–Q40 | +2 / −2 / 0 per assertion | 20 |

- **M-Score** = `m1 + m2 + d1 + d2`, maximum **160**.
- **D-Score** = `m1 + m2 + 1.5 × (d1 + d2)`, maximum **190**.

Test sessions live in their own `paper_sessions` table. Starting, saving, resuming, submitting, or reviewing a test never changes `attempts`, `progress`, `portfolio_entries`, `angle_progress`, sparks, or ladder state.

## How the ladder works

Every problem has exactly five levels:

| Level | Kind | Purpose |
| --- | --- | --- |
| 0 | `choice_bridge` | The Door: a one-line intuition check with a 10-second refresher, an optional clip, or “I’ve got this”. Ungraded. |
| 1 | `true_false` | The Spark: a book-sourced prerequisite intuition. |
| 2 | `mcq` | The Concept: a book-sourced step in the dependency chain. |
| 3 | `mcq` or `short_answer` | The Technique: the book-sourced bridge into the final problem. |
| 4 | `mcq`, `short_answer`, `true_false_pair`, or `proof` | The Masterstroke: the final problem and reveal, in the original paper's answer format. |

Level 0 starts open. A correct Door opens Levels 1–3 as three independent branches. The learner can take any branch first, and a miss keeps that branch open with no lockout, penalty, or timer. Clearing all three opens Level 4. The “I’ve got this” door opens Levels 1–4 immediately while leaving the warmups available as optional review.

After the Door, the learner lands on `/problem/[id]/branches`: the crossroads view that holds the three warmups and the Masterstroke together. Clearing the final problem reveals the next unfinished problem so the story keeps moving without a separate “what now?” step.

The reveal keeps the same problem navigation: the numbered phase rail stays at the top on small screens and the ladder stays in the side column on larger screens. Once the finale is cleared, its phase becomes **Reveal**; selecting it opens the reveal directly instead of replaying the final question, and the page scrolls to the reveal headline. The reveal itself is a compact, fixed-height card deck: **The reveal**, **The problem you solved**, **Your note**, **Practice angles**, and **The next problem**. The `‹` / `›` buttons, arrow keys, and horizontal swipes move one card at a time, and only the active card body scrolls. The full angle path and Lean note stay unchanged on `/problem/[id]/practice`; the deck links to that page instead of embedding it.

Warmup levels carry `concept_md` (the dependency), `source_md` (an independent book source such as Gallian, Dummit & Foote, or Hatcher), and an authored `clue_md`. The UI shows the concept as a small prerequisite chip, so the learner can see why a branch exists without seeing the final question early. Before answering, a **Need a clue?** button opens a substantive nudge from `clue_md`, with the concept and source kept as a secondary anchor (plus the optional clinic where one exists). The Masterstroke gets its own authored nudge and also offers links back to the three warmups. The clue never exposes `support_md` or the answer.

Some warmups also carry an optional, concept-keyed **prerequisite clinic**. Opening it shows a short teaching note, a hand-authored diagram, and two or three contrast/counterexample probes with immediate repair feedback. It is not a gate: the learner can close it, skip a probe, or carry only the note back. Pilot clinics cover maximum versus supremum (real analysis), cyclic subgroups, and the covering-space correspondence (Q31). Clinic completion is deliberately ephemeral in this pilot and never touches sparks, rank, warmup answers, or the reveal.

If a level misses, the response carries one public `practiceSet`: the problem’s concept-specific next stage. On the finale it also carries a `remedy` pointing at one warmup that matches the error class. The learner can take the short warmup, work the next stage’s three questions, and return to the Masterstroke; the Masterstroke stays open. A wrong question opens guidance first. The next stage ends with one small move (“one bit to finish”), not another set of questions. If it still does not settle, the learner can switch to another follow-up set without repeating the same three questions.

Warmups are independent of the Level 4 statement, so the masterstroke still lands fresh. Every level also carries one `thread_md` line that connects it to the next step.

### Sparks and ranks

Cleared levels add curiosity sparks; a Masterstroke adds the largest share. The home, map, and problem headers show a quiet running total and a rank label (First light, Problem opener, Cartographer, and so on). Sparks are a record of curiosity, not a score: there are no streaks, multipliers, or expiration dates.

## The feedback contract

Every graded branch returns three parts:

1. **Validation** — name what the learner saw correctly.
2. **Gentle refinement** — sharpen the idea without ever saying “wrong”, “incorrect”, “error”, “failed”, or “bad”.
3. **Guiding question** — hand the next move back to the learner.

Each MCQ option carries its own feedback, so the response is specific to the reasoning that produced it. The correct option has `error_class: null` and `refinement: null`.

The client never receives the answer key before an attempt. Page data and `GET /api/problems/[id]` expose only prompts, public options, labels, thread lines and progress. `answer`, per-option `feedback`, `support_md`, `reveal_md`, `portfolio_prompt_md`, exam metadata and provenance are withheld until `POST /api/attempts` grades a response. A correct Level 4 response returns the `revelation` used by the reveal. Once the finale is cleared, a page load may reopen that same reveal so the phase rail can revisit it; the reveal still never enters a pre-finale payload.

The next-problem suggestion follows the same rule. Page loads do not carry a `nextScene` before the final problem is cleared. A correct Level 4 `POST /api/attempts` response returns it with the `revelation`; the branches page and a cleared-reveal page load compute it only when the finale is already cleared.

`scripts/content.ts` enforces the copy lint and the structural rules JSON Schema cannot express:

- `levels[i].level === i`
- exactly one correct MCQ option, matching `answer.value`
- unique option ids
- L3 is either `short_answer` or `mcq`, never both
- L4 preserves the paper's format: `mcq`, `short_answer` (numeric, text, expression, set, or multi-select), paired `true_false_pair`, or `proof`
- a proof level has a rubric, a reference key, and at least one honest note about what Lean does and does not check
- every problem has two or three angles, each with exactly three unique practice problems, a full nudge ladder, and one finish move
- every problem names a `next_stage.angle_id` that resolves to one of its angles, so a miss always has a concept follow-up
- every related question belongs to exactly one angle, and every `angle_id` named by feedback exists
- every `prerequisite_id` resolves to the shared clinic file, and a clinic has two or three well-formed probes
- every `visual_id` belongs to the hand-authored visual registry
- the Door has one visual refresher, exactly one ready option, and at most one video
- every level has a `thread_md` connective line
- video URLs are whitelisted
- no harsh words in user-facing copy
- the exam name never appears in pre-reveal copy

## Lean verification and verified practice

The algebraic-topology archive problem carries a `meta.verification` record. It is deliberately
honest about scope:

- **Formalised:** the finite-group core of NBHM 2025 Q31. Lean proves that
  $\mathbb{Z}/6\mathbb{Z}$ has exactly four subgroups, and that the order-2,
  order-3, index-2, and index-3 subgroups are each unique.
- **Cited, not formalised:** the classification of path-connected covering
  spaces by subgroups of the fundamental group (Hatcher, *Algebraic Topology*,
  §1.3, Theorem 1.38).
- **Axioms:** the recorded `#print axioms` output is `propext`,
  `Classical.choice`, and `Quot.sound`. `sorryAx` is absent.

The proof lives in `verification/nbhm_verify/NbhmVerify/CoveringSpaces.lean`
and is pinned to `leanprover/lean4:v4.35.0` with mathlib `v4.35.0`. Run
`bun run verify:lean` to compile it and print the axiom lists.

Only problems with a `meta.verification` record show the **Lean-checked core**
badge on the problem header. It is not shown for the other archive questions,
whose solutions use the official key and authored explanations.

The Q31 JSON file alone holds nine `related_questions` anchored to Dummit & Foote
§2.3, Gallian Ch. 4, and Hatcher §1.3. They are related exercises, not
reproduced past papers, and they deliberately mix single-choice, numeric, and
multi-select formats. Each question records a concept name, a book source, and
(where available) the exact Lean theorem behind it. The bulk-imported archive
sets use six adjacent official or practice-bank questions instead, grouped by
concept and labelled honestly. One of the two angles is selected as that
problem’s `next_stage`; the other remains an alternative on the post-reveal
practice page.

Practice is adaptive without an LLM, and the unit of remediation is the
**next stage**, not a set count:

- **One central problem, two or three angles.** Every angle holds exactly
  three problems. The original Q21/Q31/Q34 and the rehearsal sets have bespoke
  angle copy. The bulk archive sets rotate adjacent official or practice-bank
  questions within two concept groups and keep the angle copy honest about that
  source. Each problem’s `next_stage.angle_id` chooses the concept-closest of
  those angles for a miss.
- **Before the reveal:** a miss at any level returns the next stage through
  `POST /api/attempts`. The public payload contains the three problem prompts,
  the angle label, the nudge ladder, and the final-move prompt, but never an
  answer key, explanation, or Lean theorem name. Problem answers are checked by
  `/api/practice/check`. A different set comes from
  `/api/practice/next` with `excludeAngleIds` or `excludeIds`, and the final move
  is checked by `/api/practice/finish`. The next-stage and check routes require a
  recorded miss for that level; the finish route requires a recorded miss on the
  problem.
- **Guidance before switching.** A wrong problem opens a “Take a nudge” ladder
  and a “Show me the last bit” card. The learner can retry the problem or solve
  the single finishing move. The completion note distinguishes “on your own”
  from “with a nudge,” so guided progress is visible and still counts.
- **Optional rating.** After an angle, the learner may choose “Not for me,”
  “It helped,” “I enjoyed it,” or “Skip.” The rating is stored in
  `angle_progress` for pedagogical feedback only; it never changes sparks,
  rank, or progression.
- **After the reveal:** the finale response and `/problem/[id]/practice` expose
  the full set of angles because the answer is already on the table. The UI
  still shows one angle and three problems at a time, labelled as concept
  follow-ups with their archive or practice-bank source.

The pre-reveal angle panel is deliberately one problem at a time with `<` / `>`
controls, so a phone at 320px does not get a long scrolling list.

### Written proofs

The rehearsal proof workshop (`placeholder-06-proof-workshop`) uses a `proof`
Masterstroke. The learner uploads a PDF, PNG, or JPEG (up to 10 MB) with an
optional note. The server stores the file under `data/proofs/`, records its
SHA-256, and returns the rubric and reference solution only after the upload.
The learner then compares their own proof and records an explicit self-check.
That self-check is what clears the level. Set `PROOF_DIR` to move the upload
directory; `bun run db:reset` clears both the rows and that workspace.

This distinction is intentional:

- **Self-check:** the learner compares their writing with a rubric and key.
- **Lean-checked core:** the finite subgroup count is formalised, and the page
  shows the exact theorem name and axiom list.
- **Not claimed:** Lean does not read handwriting, and the app does not pretend
  that a self-check is a machine proof. A human review queue and a sandboxed
  formal `.lean` upload check are separate future modes.

The proof table keeps the upload metadata and the `submitted` / `self_checked`
state. A forged `proofId` cannot clear a proof level through `/api/attempts`:
the server checks that the submission belongs to that level and has been
explicitly self-checked.

## Content authoring

One JSON file per problem under `content/problems/`, listed in `content/index.json`. The contract lives in `content/schema/problem.schema.json`.

```bash
content/
  index.json
  prerequisites.json
  schema/problem.schema.json
  problems/placeholder-01-real-analysis.json
  problems/nbhm-2025-q21-ode-pair.json
  problems/nbhm-2025-q31-covering-spaces.json
  problems/nbhm-2025-q34-singularities.json
  ...
```

The archive problems are sourced from the official IMSc repository:

- 2023: [paper](https://www.imsc.res.in/~nbhm/qp/comb23.pdf) · [key](https://www.imsc.res.in/~nbhm/qp/comb23key.pdf), 29 April 2023.
- 2024: [paper](https://www.imsc.res.in/~nbhm/qp/comb24.pdf) · [key](https://www.imsc.res.in/~nbhm/qp/comb24key.pdf), 20 January 2024.
- 2025: [paper](https://www.imsc.res.in/~nbhm/qp/comb25.pdf) · [key](https://www.imsc.res.in/~nbhm/qp/comb25key.pdf), 25 January 2025.
- 2026: [paper](https://www.imsc.res.in/~nbhm/qp/comb26.pdf) · [key](https://www.imsc.res.in/~nbhm/qp/comb26key.pdf), 24 January 2026.
- 2025 Q21, Q31, Q34: the original hand-authored archive sets.
- Q1–Q40 for each year: the complete official papers, including the 157 bulk-imported sets.

Each question is quoted once, the source and key are linked in the reveal, and the app adds a takedown/contact note for the archive. Figures should be redrawn rather than copied when a future question needs one.

The 157-question multi-year expansion is reproducible from:

```bash
bun run scripts/generate-archive.ts
bun run content:validate
bun run db:seed
```

The source data and subject kits live under `scripts/archive/`. The importer
keeps the original 2025 Q21/Q31/Q34 files untouched, adds the 157 new problem files,
and appends them to `content/index.json`. The generated angle scenes are drawn
from adjacent official questions in the same broad subject, not from new
book exercises; the angle copy labels them as archive practice.

After editing content:

```bash
bun run content:validate
bun run db:seed
```

Seeding is idempotent and does **not** reset existing learner progress. It does
prune problems that are no longer listed in `content/index.json`, so removing a
placeholder from the map also removes its stale levels.

Prerequisite clinics live once in `content/prerequisites.json` and are referenced
by `prerequisite_id` from warmup levels 1–3. The loader resolves the shared
clinic into the stored level payload, so the server can serve it without a
second lookup. A clinic needs `label_md`, `teach_md`, `source_md`, an optional
`visual_id`, and two or three probes. Probe answers and explanations stay
server-side until `POST /api/prerequisite/check`.

Question and clinic diagrams are hand-authored SVGs in
`src/lib/components/visuals/`, named through `src/lib/visual-registry.ts` and
rendered by `VisualAnchor.svelte`. The registry is the allow-list: content
using an unknown `visual_id` fails validation. Every diagram is theme-aware,
has a text label for assistive technology, and must not show a pre-reveal
answer.

## Data model

| Table | Role |
| --- | --- |
| `problems` | Rendered problem payload plus searchable metadata |
| `ladder_levels` | One row per level, with the full level payload |
| `attempts` | Every response, correctness, and error class |
| `progress` | `locked` / `available` / `cleared`, attempt counts, clear time |
| `angle_progress` | Per-angle hints used, independent/guided solves, finish status, optional rating |
| `energy_sessions` | Mood entry events |
| `portfolio_entries` | One reflection per cleared Masterstroke |
| `proof_submissions` | Uploaded proof files, hashes, notes, and self-check status |
| `paper_sessions` | Real-test attempts: server timer, saved answers, submission time, and score/review JSON; never touches ladder progress |
| `hint_cache` | Reserved for the later edge-hint pass; unused in the deterministic slice |

No login. A single implicit local learner.

## API

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | Database connectivity + problem count |
| `GET` | `/api/problems` | Public summaries with cleared counts |
| `GET` | `/api/problems/[id]` | Public problem + per-level progress; no answer keys |
| `POST` | `/api/attempts` | Grade `{ levelId, response }`, persist, unlock; returns feedback, support, the reveal, the post-solve `nextScene`, and (after any miss) one public next stage with three questions |
| `POST` | `/api/prerequisite/check` | `{ problemId, level, probeId, optionId?, value? }` → correctness and repair explanation for one optional clinic probe; never records progress |
| `POST` | `/api/practice/next` | `{ problemId, level, angleId?, excludeAngleIds?, excludeIds? }` → another public next stage; requires a recorded miss for that level |
| `POST` | `/api/practice/check` | `{ problemId, level, questionId, optionId?, value? }` → correctness, explanation, concept, source; handles mixed answer formats; requires a recorded miss for that level |
| `POST` | `/api/practice/finish` | `{ problemId, angleId, optionId?, value?, hintsUsed?, independentCorrect?, guidedCorrect? }` → checks the one final micro-move and records angle progress; requires a recorded miss on the problem |
| `POST` | `/api/practice/rating` | `{ problemId, angleId, rating }` with `1`–`3` or `null` → optional next-stage note; never affects rank or sparks |
| `POST` | `/api/proofs` | Multipart proof upload (`problemId`, `level`, `file`, `note`) → proof metadata plus rubric/key; only for a `proof` level |
| `POST` | `/api/proofs/[id]/check` | `{ selfCheck: true }` → records the explicit self-check and returns the normal attempt result |
| `POST` | `/api/session` | `{ mood }` → energy-aware plan |
| `GET` | `/api/progress` | Summaries, portfolio, totals |
| `POST` | `/api/portfolio/[id]` | Save a reflection |
| `POST` | `/api/papers/[paperId]/sessions` | Start a paper session, or return the open session so the timer resumes |
| `PUT` | `/api/papers/[paperId]/sessions/[sessionId]` | Autosave `{ answers }` for an open test session |
| `POST` | `/api/papers/[paperId]/sessions/[sessionId]/submit` | Grade `{ answers? }` with the official section rules and return the result/review; answer keys appear only after this call |
| `POST` | `/api/practice-sets` | `{ title?, filters, mixMode, size }` → save a deterministic custom set and return its id |
| `DELETE` | `/api/practice-sets/[id]` | Delete one saved custom practice set |
| `POST` | `/api/practice-sets/[id]/runs` | `{ includeWarmups?, durationMinutes? }` → start or resume a custom timed run and return its id |
| `PUT` | `/api/practice-runs/[runId]` | Autosave `{ answers }` for an open custom timed run |
| `POST` | `/api/practice-runs/[runId]/submit` | Grade `{ answers? }` with the ladder matcher and return a practice-estimate result/review; no M-Score or D-Score |
| `DELETE` | `/api/practice-runs/[runId]` | Discard an open custom timed run so a fresh one can start |

## Design constraints

- No streaks, leaderboards, or red error states. The optional real-test room and custom timed runs are the only countdowns; normal practice stays untimed. Custom timed results are practice estimates, not official scores.
- Mood entry changes the plan, not the difficulty of the mathematics.
- `prefers-reduced-motion` is respected globally.
- Keyboard-operable controls, visible focus rings, and 44px minimum tap targets.
- A compact icon top bar below `sm`, and an accessible horizontal phase rail on small screens.
- Hand-authored SVG diagrams are labelled, theme-aware, and scale from a 320px viewport upward.
- KaTeX display math scrolls instead of breaking the layout.
- Content is pre-computed and served locally at zero model-runtime cost. Any future LLM edge hint must be cached in `hint_cache`.

## What is deliberately not here yet

- Problem-specific hand-authored angle drills for the 37 bulk-imported archive sets. Each has a concept-selected next stage, but the drills still rotate adjacent official or practice-bank questions within two concept groups; the original Q21/Q31/Q34 sets have bespoke book drills.
- A formalised covering-space classification. The finite subgroup count is Lean-checked; the topology is cited from Hatcher rather than formalised.
- A human proof-review queue and sandboxed compilation of learner-uploaded `.lean` files. The current proof workshop is an explicit self-check plus a cited/Lean-checked reference core.
- Prerequisite clinics for every topic. The pilot covers maximum versus supremum, cyclic subgroups, and the covering-space correspondence; completion is intentionally not persisted yet.
- Diagrams for every problem. The registry and renderer are in place, with pilot visuals on real analysis, Q31, and linear algebra.
- Formal dependency extraction for every problem; launch uses curated dependency metadata and book sources. Only the algebraic-topology archive problem and the proof workshop currently carry a Lean verification record.
- Automatic LLM question generation. The angle path is curated and tagged by concept and topic; some questions carry a book source, while archive and practice-bank drills name their actual source.
- OCR ingestion (the sibling `math-ocr-engine` is the future batch pipeline).
- Symbolic grading (future Python service behind the same contract).
- Accounts, sync across devices, and durable proof storage for Vercel.
- LLM-generated hints (only after the deterministic slice is stable).

## Environment

Copy `.env.example` to `.env` if you want to point at a remote database. With no variables set, the app uses `file:local.db` in the project root.

## Deployment

### Turso

Production uses a hosted Turso database. `local.db` is gitignored and will not be deployed.

1. Create a Turso database.
2. Put the URL and token in your local `.env`:
   ```bash
   TURSO_DATABASE_URL=libsql://your-database.turso.io
   TURSO_AUTH_TOKEN=your-token
   ```
3. Apply the schema and seed the content once:
   ```bash
   bun run db:migrate
   bun run db:seed
   ```

### Vercel

`vite.config.ts` selects `adapter-vercel` when Vercel sets `VERCEL=1`; local builds keep using `adapter-node`, so `bun run build && bun run start` still works on a normal host.

1. Import the repository into Vercel.
2. Use `bun install` as the install command and `bun run build` as the build command.
3. Add `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` in the project’s environment variables for Production, Preview, and Development.
4. Deploy. Vercel supplies `VERCEL=1` automatically, so the correct adapter is selected during its build.

Proof uploads are written to `/tmp/nbhm-proofs` on Vercel because the project filesystem is read-only. That keeps an upload usable for the current function instance, but it is not durable storage. Move proofs to Vercel Blob, S3, or Cloudflare R2 before relying on them across deployments.

### Normal Node host

```bash
bun run build
bun run start
```

Reads are typically tens of milliseconds at the edge, not literally 0 ms; the near-zero cost comes from pre-computed content and caching, not from a magic runtime.
