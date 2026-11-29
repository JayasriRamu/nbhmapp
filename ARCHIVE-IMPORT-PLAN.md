# NBHM Archive Import Plan

Status: complete — 2023, 2024, 2025, and 2026 are authored, seeded, and verified.

## Rules

- Add one year at a time.
- Keep the official paper order, key, and marking scheme.
- Do not overwrite the existing 2025 content.
- Verify after every step with `bun run check` and `bun run test`.
- This file is the running checklist; no repeated confirmation is needed.

## Step 1 — 2023 data

- [x] Create `scripts/archive/questions-2023.ts`.
- [x] Author Q1–Q40.
- [x] Match all answers against `comb23key.txt`.
- [x] Confirm 40 unique IDs and numbers 1–40.

## Step 2 — Multi-year generator

- [x] Import `questions2023` into `scripts/generate-archive.ts`.
- [x] Use `question.year ?? 2025` in generated metadata.
- [x] Make source attribution year-aware.
- [x] Make angle-group selection year-aware.
- [x] Make feedback error IDs year-aware.
- [x] Preserve existing hand-finished problem files.

## Step 3 — 2023 paper definition

- [x] Add `nbhm-2023` to `src/lib/papers.ts`.
- [x] Use 29 April 2023.
- [x] Keep the four official sections and marking scheme.

## Step 4 — Generate and seed 2023

- [x] Generate 40 content files and append index entries.
- [x] Validate content.
- [x] Seed the database.
- [x] Verify 2023 appears in the paper list and practice route.

## Step 5 — Update tests for multiple papers

- [x] Change archive-count assertions from 40 to 80.
- [x] Keep 2025-specific assertions scoped to `nbhm-2025`.
- [x] Add 2023 paper structure, scoring, and content checks.
- [x] Confirm all tests pass.

## Step 6 — 2024

- [x] Author Q1–Q40 from the official paper and key.
  - [x] Q1–Q10 in `scripts/archive/questions-2024.ts`.
  - [x] Q11–Q20.
  - [x] Q21–Q25.
  - [x] Q26–Q35.
  - [x] Q36–Q40.
- [x] Add the paper definition.
- [x] Generate, validate, seed, and test.

## Step 7 — 2026

- [x] Author Q1–Q40 from the official paper and key.
- [x] Add the paper definition.
- [x] Generate, validate, seed, and test.

## Step 8 — Final pass

- [x] Update README/archive documentation.
- [x] Verify all three paper routes.
- [x] Run the full verification suite.
