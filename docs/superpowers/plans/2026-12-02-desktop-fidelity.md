# Desktop reference fidelity — 2026-12-02

## Scope and evidence

Improve the current desktop implementation against all 90 supplied frames in `Doc/Desktop/Coach_Ai/01–09`. Preserve approved mobile styles, existing shared flows and service contracts. Keep this review local; publication of 0.1.5 does not publish later edits automatically.

Reference canvas is 1672×941, except frame 22, whose supplied canvas is 1920×941. Compare live captures with reference PNG/SVG geometry, typography, artwork and surfaces. A passing overflow test does not prove visual fidelity. Do not copy entire page exports as backgrounds or fabricate demo data to match design numbers.

Publication update: the user approved publishing 0.1.6 and subsequently approved the 0.1.7 snapshot on 2026-12-03. The latest upload request approves publishing the current records/learning refinements as 0.1.8. The unchecked fidelity-review tasks below remain distinct from those publication approvals.

## Work

- [ ] Measure and correct shared workspace header/sidebar, home hero/CTA/roadmap/activity surfaces, package/system/order layouts.
- [ ] Correct coach controls, chat/settings/completion and summary/correction typography, geometry and glass treatment.
- [ ] Correct account/onboarding/profile families from reference dimensions; preserve mobile and keyboard behavior.
- [ ] Correct learning/action/tracking families, artwork framing, player/roadmap/cards and dialogs.
- [ ] Correct records/calendar/session/account/report families, typography, proportions and surfaces.
- [ ] Capture all mapped states from final live source, review each family and record remaining differences explicitly.
- [ ] Verify desktop and tablet at multiple widths/heights in Chromium/Firefox; verify no outer-document overflow and no hidden/clipped primary content at reference sizes.
- [ ] Verify approved mobile layout/flows, build, lint and whitespace. Review code ownership, duplication and state/service boundaries before completion.

## Ownership

Controller owns app shell, coach, home/program and shared program sheets. Independent workers own account/profile/onboarding, learning/actions, and records respectively, following Superpowers parallel-agent dispatch guidance. Workers use live isolated dev servers; only the controller rebuilds production output after integration.

## Local continuation after 0.1.7 — 2026-12-03

These changes are local and are not included in the published 0.1.7 snapshot.

- Frames 67/67a: measured report banner, seven-row panel, footer and four detail panels against the supplied SVGs. Corrected the report's native-height overflow, card geometry, script-independent typography, completion badge, download icon, summary chevron and decorative detail icons. The new report regression test fails on published 0.1.7 specifically because its rows require scrolling behind the footer, then passes on the corrected build in Chromium and Firefox at eight sizes per engine. Existing report data, routes and download behavior remain shared.
- Frames 64/66: corrected notification gutters, list/filter/footer positions, type hierarchy and decorative source icons. Corrected account-editor panel/field/footer dimensions and font weights. Grouped the shared fields and replaced the desktop hint's negative margin with a grid cell and reserved panel padding; mobile retains the existing grid-item layout.
- Production build, lint and whitespace checks passed. `account-preferences.browser.mjs` verifies preference labels, keyboard toggling, persistence, invalid-email validation, profile save/cancel and notification read state in both engines at 390px/1672px. `report-layout.browser.mjs` verifies complete content at native desktop sizes, smaller-window access, details navigation and downloads. `desktop-populated.browser.mjs` passed 15 states at six sizes per engine.
- Mobile image comparison: report and details are pixel-identical to published 0.1.7 at 320px and 390px; editor and notifications are pixel-identical to the exact 0.1.7 deployment artifact served locally at those widths. The online account comparison encountered a navigation timeout, so the saved, previously verified deployment artifact was used for that comparison.
- Native visual captures: `outputs/raya-desktop-2026-12-03/records-final`, outside the source repository. Source icon provenance is recorded in `src/assets/desktop/sources.json`. Notification descriptions, timestamps and unread fixture state intentionally retain the actual application data, which differs from some reference examples.

- Frames 58–61: corrected completed-course hero/stats/panel geometry, shared session identity columns, card proportions, recording control placement, calendar heading/gutters, day grid and selected-day cards. The completed-course panel retains all nine real lessons in a keyboard-scrollable inner region. Playback still returns to its history entry point. The calendar derives its row count from actual month data, so both five- and six-week months fit the same desktop panel.
- Session colors use the exact source panel-gradient stops and a small source-derived decorative background (base gradient, blurred corner glow and upper shade only). `session-badge.svg` likewise contains only decorative source shapes. No text or screen controls were exported as images.
- Extended checks found a separate workspace-rail overflow at 1280×595 and 1024×500. The rail now adapts controls through an inline-size container query, retaining all destinations without sideways or vertical scrolling at the tested compact sizes. This preserves the native reference rail and leaves mobile navigation unchanged.
- `npm.cmd run test:records` runs the account, report, session/history and compact-rail suites. The integrated command passed in Chromium and Firefox. The session/history suite was extended and rerun after the six-week-month change. Its prior-release check reproduced the session-summary overflow on published 0.1.7. `desktop-populated.browser.mjs` also passed after adding rail overflow checks.
- Eight additional mobile image comparisons (completed history, calendar, morning session, afternoon session, each at 320px and 390px) are pixel-identical to the verified 0.1.7 deployment artifact served locally. The source counts, durations, completion dates and scheduled/recorded states remain actual fixture data rather than reference-example values.
- Latest family captures are in `outputs/raya-desktop-2026-12-03/history-session-final-v2` (58–61) and `session-colors-final` (60/61 after exact background colors), outside the repository. Both sets captured every requested state with no browser exceptions and a fixed 1672×941 document.

Remaining review includes shared workspace shell geometry/artwork, learning/player details and payment/settings glass treatment, followed by a fresh integrated capture/review. Two reference differences remain explicit: frame 61 shifts its cards 18.371px right and 2.04px upward relative to frame 60 while the implementation uses one shared session template; the completed-history screen retains its functional calendar entry although it is not drawn in frame 58. These need resolution in the final consistency review. The full-family checkboxes above remain open; targeted checks do not prove all 90 frames are finished.

## Learning refinements included in 0.1.8

- Frames 44–48: corrected native catalog gutters, card/image proportions, script typography, metadata alignment, lesson title/media grid, poster crop, syllabus rows and roadmap. Additional real courses remain reachable in an internal list; no fixture counts or times were changed to imitate reference examples.
- A responsive `picture` source was becoming an unintended grid item in both browser engines. Hiding that metadata element preserves responsive image selection and restores the original direct-image mobile placement from before the desktop artwork wrapper. Learning mobile therefore deliberately differs from the affected 0.1.7 layout; it is not claimed to be pixel-identical to that release.
- The shared lesson player now exposes functional desktop caption and speed settings, with outside-click/Escape dismissal and focus return. Existing mobile controls, actual media playback, progress storage and service boundaries remain shared. Long titles get a reserved grid row so playback does not shift or cover them; short tablet windows keep content reachable internally.
- `learning-layout.browser.mjs` verifies eight sizes in Chromium and Firefox, responsive artwork, all actual course entries, long titles, stable playback bounds, real caption modes, speed selection and settings dismissal. The integrated learning and media suites passed, as did the full opening/flow suite. The catalog layout regression also reproduces on published 0.1.7.
- Publication of this approved snapshot does not close the outstanding full-reference consistency review above, or represent live backend, payment or AI integration.
