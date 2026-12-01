# Complete the supplied desktop references

**Goal:** Finish desktop presentation against `Doc/Desktop/Coach_Ai/01–09` while preserving the working mobile app, shared services and route identity.

**Authorization:** The user supplied final desktop designs and explicitly requested continuing implementation on the current version. No new visual concept or replacement app is required.

**Architecture:** Keep React/TypeScript and colocated CSS modules. Adapt existing semantic components at `min-width: 600px`; use existing height units and independent content scrolling. Extract only illustration layers from SVG exports, never render whole screen exports as app UI. Do not duplicate domain state by viewport. No dependency installation or deployment is needed.

## Constraints and acceptance

- Existing mobile behavior below 600px remains intact, including draft and session identity on rotation.
- Outer document stays viewport-sized, without horizontal overflow; short windows retain reachable controls through intentional internal scrolling.
- Reference viewport is 1672×941; tablet uses adaptive columns instead of stretching a fixed canvas.
- Actual controls, messages, fields, playback and state transitions remain interactive.
- All reference families are mapped and visually inspected, not merely passed through an overflow test.

## Tasks

- [x] Map supplied desktop references and extract illustration layers with provenance.
- [x] Replace desktop coach-room deferral with ready, active, chat, settings and completion layouts. Test wide entry, message sending, settings, rotation draft retention, and short-window dialogs.
- [x] Finish system, checkout, receipt and payment-state presentation against folder 04.
- [x] Finish home preparing/active/review/revision/resume/completed states against folder 05.
- [x] Finish course cards, lesson player, syllabus and progress layouts against folder 06.
- [x] Finish tracking, action detail/chat/feedback/status panels and system progress against folder 07.
- [x] Finish history, calendar and session detail against folder 08; notifications, account/edit and reports against folder 09. Preserve mobile-only notes functionality where no desktop frame was supplied.
- [x] Review early desktop families 01–03 against latest exports and update material differences.
- [x] Run build/lint, targeted browser flows, responsive sweep and mobile regression; inspect rendered desktop reference captures and record coverage and limitations.

## Review focus

1. Wide room must use the same mounted session on resize, without duplicate media or clearing draft.
2. Dialog controls remain reachable at 600×540 and 1440×300.
3. Large Persian strings and filenames wrap without horizontal scrolling.
4. Paid, unpaid, preparing and all action review states retain existing service decisions.
5. Route screenshot coverage includes populated states, not just empty fallbacks.

Execution is local and in-place on the user-requested current app; no commit, push or deployment is implied.

## Decisions from source inspection

- The new SVG exports supersede old dialog geometry: account-created/password-changed 698.095px, recovery-sent 618.488px, session-start 833px, correction-saved 849.145px at 1672×941. Update the old geometry tests to these measured references rather than retaining superseded widths.
- No landscape coach footage was supplied. Desktop uses the exported ready/active illustration layers while the same demo video's audio/clock and service events drive playback. The portrait movie remains the mobile presentation; no second session/player is created.
- Completed-course history is driven by actual lesson completion data, not viewport-dependent synthetic completion. Save an optional completion timestamp on real completion, preserving old progress records without inventing their dates.
- The latest action-chat reference is a standalone conversation with an action-context column, without workspace navigation. Keep this route's shared messages and composer; change only its presentation shell.
- Retire the old wide-only free-session completion bypass now that the room is implemented. Both viewports derive home state from the same completion/payment data. A focused test was observed failing against the prior build before this removal.

## Final verification

Build and lint passed. Full mobile flows, display/density and lesson-media checks passed. Wide workspace/access/profile/correction checks passed. Final shared-session, actual room playback/completion and dialog-layer/focus checks passed. The final responsive sweep completed successfully in Chromium and Firefox: 63 routes × eight sizes plus 24 first-view routes × seven compact sizes (1,344 layout checks). Populated coverage, including standalone action chat, passed on 15 routes × six sizes × two engines (180 checks). Fifty desktop state captures were generated and reviewed, with PDF chat replies and completed-history interactions exercised. All 90 reference frames and illustration provenance were validated. See `docs/DESKTOP-COMPLETION-2026-11-29.md` for scope and deliberate media/backend boundaries.
