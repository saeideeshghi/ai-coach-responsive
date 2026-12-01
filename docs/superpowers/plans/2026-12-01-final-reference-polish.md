# RAYA final reference polish implementation plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Resolve the reviewed F01–F02 and V01–V24 findings in the current local app, validate all 90 supplied desktop frames and shared mobile flows, and leave the result local without GitHub publication.

**Architecture:** Keep the existing React flows and CSS Modules. Fix behavior at its owning feature, share counts/password rules instead of duplicating them, and adapt each desktop layout to its supplied reference while preserving shared state and mobile interaction. Parallel ownership is restricted to independent feature directories; the controller owns shared shell/components, actions, coach, program, App integration, and final verification.

**Tech Stack:** React 19, TypeScript, Vite, CSS Modules, Playwright Chromium/Firefox.

**Spec:** `C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/raya-review-2026-12-01/REVIEW-fa.md`; actual visual sources `C:/Users/Saeid/Desktop/GPT/Coach_AI/Doc/Desktop/Coach_Ai/01` through `09`; `docs/desktop-reference-map.json` maps 90 frames. The 199-row designer handoff distinguishes current, complementary, and conditional states; it does not authorize inventing bank, email, OAuth, voice or push services.

## Global constraints

- The user now explicitly authorizes applying the reviewed changes to this latest local version; the earlier read-only restriction is superseded.
- Do not push, publish, merge, or deploy. Do not commit unless explicitly requested. Preserve all earlier uncommitted changes.
- Work in the named app directory. A full local source/test/docs baseline was saved outside the repository before edits.
- Do not add dependencies or fabricate service capabilities, tracking data, payment amounts, document counts, or timestamps.
- Keep Persian RTL copy, semantic controls, keyboard access, reduced motion, narrow widths and short-height scrolling usable.
- Only the controller rebuilds `dist`; never rebuild it while preview-based tests are running. Feature workers use isolated Vite dev servers for live-source probes.
- Behavior changes require a meaningful regression test observed failing before the fix. Pure reversible visual adjustments are verified with real captures, not tests mirroring CSS rules.

## Review focus

- A next action after approval must be submittable and enter the same review lifecycle; direct access before unlocking remains guarded.
- Home and tracking must show a consistent denominator for the same subsystem and consistent completed counts after approval.
- Large/long Persian text and keyboard-open mobile forms must remain usable; visual fidelity must not be gained by clipping content.
- Summary/file controls must open actual available data; unavailable data must not be invented to imitate reference numbers.
- Modal close, Escape, focus return, viewport resize, payment unknown-state recovery and media progress must survive CSS/layout changes.

## Task 1 — Action behavior and shared progress (controller)

Files: `src/features/actions/ActionFlow.tsx`, `src/features/actions/action.ts`, `src/fixtures/actions.ts`, `src/features/program/ProgramHome.tsx`, `src/app/App.tsx`, focused `tests/final-action-behavior.browser.mjs`.

- [ ] Reproduce F01/F02 with a test: approved first action → next action → announce done → submitted/review → approval; check home/tracking denominator six and preserve guarding before unlock.
- [ ] Run RED against current code, then remove the preview-only completion dead end and share action count metadata through explicit props/feature helpers.
- [ ] Run GREEN and existing action/revision/home scenarios; record results.

## Task 2 — Opening, account access and profiling (feature worker)

Owned files: `src/components/OpeningSplash/**`, `src/features/onboarding/**`, `src/features/welcome/**`, `src/features/account/**`, `src/features/profile/**`, relevant profile assets, focused tests.

Interfaces: preserve existing exported page props. A shared password-rule helper may be introduced inside account; use it for signup and reset. Do not edit App, shared buttons, other feature fixtures or package scripts.

- [ ] Implement V04/V07/V08/V09/V10 using the actual original images/SVGs: correct slogan line, onboarding wrapping/control sizes, auth vertical rhythm/modals and profiling geometry/descriptions/icons/order.
- [ ] Unify client password rules with the five conditions already displayed in the original reset design; update visible signup guidance and meaningful validation tests RED→GREEN.
- [ ] Verify desktop and mobile flows against the current source, not stale dist; report precise files and evidence.

## Task 3 — Learning and lesson player (feature worker)

Owned files: `src/features/learning/**`, `src/fixtures/learning.ts`, `src/assets/learning/**`, learning desktop assets, focused tests.

Interfaces: preserve Course/LearningProgress callers; optional compatible resource/progress fields may be added after coordinating with records worker. Keep the actual local playable sample and progress storage.

- [ ] Resolve V18/V19: original banner crop/art, hierarchy/English subtitle, cards/filters, closer lesson crop, readable controls/roadmap and title above locked preview.
- [ ] Preserve paid/unpaid distinction, active/completed/resume states, next-lesson behavior, media and captions.
- [ ] Validate state/interaction changes with meaningful tests and all learning reference states, using a local dev server; do not rebuild dist.

## Task 4 — Records, account and final report (feature worker)

Owned files: `src/features/records/**`, `src/components/Records/**`, `src/components/SettingsSwitch/**`, `src/fixtures/records.ts`, focused tests.

Interfaces: preserve RecordsFlow routing and actual source data. Coordinate Course/LessonProgress optional fields with learning worker. Shared PrimaryButton/SecondaryButton remain controller-owned.

- [ ] Resolve V01/V22/V23/V24: desktop button typography/width locally, calendar/day-list frames, session identity layout, account/report groups/icons/borders/spacing.
- [ ] Complete history's reference-shaped stats and summary control using actual available data; do not invent two hours/four files when the app has none. Summary must open usable real content and return focus. Add meaningful behavior tests RED→GREEN.
- [ ] Verify records mobile and desktop states, note editing and history replay; no dist rebuild.

## Task 5 — Shared shell, coach, actions and program visuals (controller)

Files: `src/app/WorkspaceShell.*`, shared button modules and `ProgramSheet`, `src/features/actions/**`, `src/features/coach/**`, `src/features/program/**`, related decorative assets.

- [ ] Resolve V02/V03/V05/V06/V13/V20/V21: CTA affordance, scaled chat/composer with real message time, feedback grid and integrated submit bar, description width, shell icons and exact header/side glow proportions, action/system layouts.
- [ ] Resolve V11/V12: room back/control positions, settings separators/control sizing, summary accent/cards, correction and completion panel styling.
- [ ] Resolve V14/V15/V16/V17: home crop/state-specific subtitles/progress geometry, page-wide preparation scrim, package icons/receipt, per-system one/two-column layout, payment panel typography/actions.
- [ ] Capture each family, compare reference and current at 1672×941, iterate beyond broad layout checks.

## Task 6 — Integrate and verify the full local version (controller)

- [ ] Review all worker diffs and interface changes; run a single build and lint after edits settle.
- [ ] Run relevant browser suites: opening, wide, desktop, responsive, display, media, summary and new regression tests. Inspect every result. Do not replace missing coverage with a passing unrelated suite.
- [ ] Re-capture the 90 reference states from the final build and compare every family, including matching selected/completed/resume fixture states.
- [ ] Request a fresh review under the skill-authorized reviewer workflow; resolve important findings with regression evidence.
- [ ] Produce a completion ledger mapping F01–F02/V01–V24 and the 90 frames to final evidence. Call the goal complete only when no required work remains. Leave code and artifacts local.

## Progress / decisions

- [x] Baseline saved: `C:/Users/Saeid/Documents/ChatGPT/Coach_Code--project 2/outputs/raya-finalization-baseline-2026-12-01.zip` (296 files).
- Decision: execute the user's explicit finalization request continuously; no additional design/plan approval round is needed. The supplied designs and reviewed findings are the specification.
- Decision: preserve the current checkout and its uncommitted work; no reset, worktree migration, commit or GitHub operation.
- Tasks 1–6 remain open until their evidence is recorded below.

### Evidence after resumed implementation

- Task 1 behavior: `tests/final-action-behavior.browser.mjs` failed RED for both the home denominator and next-action completion control before changes. After fixes, Chromium and Firefox at widths 390 and 1672 passed the completion/review/approval lifecycle, locked-route guard and shared progress counts.
- V03 timestamps: the same test then failed RED because no message time existed. New messages now persist actual `sentAt`; all four browser/width checks passed including reload stability.
- Shared shell: source SVG measurements differ by family (home 224.18px, learning/actions 208.2px, program/records 228.6px at reference viewport). A `data-layout` variant preserves these actual reference dimensions rather than choosing an arbitrary universal width. Added footer glyphs and extracted only decorative sidebar glow from the original SVG; no UI screenshot is used as layout.
- Saved art-only `home-scene.svg` from reference 41 (image + decorative gradients, excluding UI); wiring and final capture remain pending.
- Build + lint passed after the action/shell integration. This is an intermediate build, not final verification.
- Feature workers hit account usage limits and are terminal. Auth/profile worker saved its changes and reported 108 route/viewport checks + password/pre-coach flows passing before its last small visual changes. Controller must independently rerun final state. Learning and records work was not completed; controller owns their remaining tasks.
- Existing signup success fixtures now use a special character to match the unified five-condition password policy. Existing action revision flow now uses the normal Back control instead of expecting the removed return-only next-action CTA.
