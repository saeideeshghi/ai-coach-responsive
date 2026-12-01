# Desktop completion — 2026-11-29

## Implemented scope

The supplied final desktop handoff is `Doc/Desktop/Coach_Ai/01–09`. Its 90 PNG/SVG page/state exports are mapped in `desktop-reference-map.json`. Existing routes, TypeScript service interfaces, CSS modules and the working mobile presentation remain the codebase; no replacement application or extra frontend dependencies were introduced.

- Desktop coach room: ready/active landscape scene, shared chat, two-column voice settings, completion panel, playback/draft retention on resize. Removed the deferred-room placeholder.
- Home: supplied hero/header composition, active/preparing/review/revision/returning/completed content. Removed the wide-only synthetic free-session completion policy, so initial desktop and mobile home now read the same real session state.
- Systems/orders: subsystem columns, payment panels, receipt row and explicit preparation notice. Latest SVG modal measurements replace superseded 2026-11-26 geometry.
- Learning: featured card, desktop artwork and catalog cards, adjacent lesson syllabus/player, progression and locked/resume/completed states.
- Actions: tracking cards/list, detail columns, feedback/resubmission, system completion and standalone action conversation/context layout. Existing submission/payment/access decisions are shared.
- Records: calendar/results columns, session cards, full-width notifications, account/edit grids and two-column report details. Completed-course history now consumes completed lessons with optional actual timestamps, and opens replay/calendar.
- Notes retain their existing adaptive presentation: no new note-page exports were included in this desktop handoff.

Only illustration layers were extracted; texts, fields, messages, navigation and media controls remain live UI. Every extracted asset has a source-image identifier and dimensions in `src/assets/desktop/sources.json`.

## Verification evidence

- TypeScript/Vite build and Oxlint completed successfully.
- Full existing mobile browser flow passed at 320×693 and 390×844, including authentication/recovery/profiling, coach/summary, payment, actions/revision, learning, records/account/report and reduced motion.
- Cross-engine mobile display/density/viewport and scrollbar checks passed; clean lesson source, Persian captions and fullscreen checks passed in Chromium and Firefox.
- Existing wide layout, workspace navigation, account confirmation sizing, correction persistence and compact signup tests passed in Chromium and Firefox. The shared initial-session test was updated to assert actual completion rather than the removed wide-only shortcut, and passed on both mobile and desktop widths.
- Desktop room tests passed in Chromium and Firefox: chat response, shared drafts, settings at 600×540 and 1440×300, actual playback through resize, media/session completion and summary navigation.
- 50 reference-state screenshots were captured with no page exceptions or outer-document overflow; completed-history expansion/replay/calendar and action-conversation replies/PDF were exercised.
- 15 populated routes, including standalone action chat, at six sizes from 390×844 through 1672×941 passed in both engines (180 layout checks): no sideways scrolling, fixed outer document and reachable report footers.
- A separate regression was observed failing when the workspace header remained above a modal scrim. After promoting the isolated content stacking context during modals, pointer blocking, keyboard focus loops and header restoration passed at 768px and 1672px in both engines.
- Two read-only independent code reviews found no actionable critical/important defect. Their interaction/coverage gaps were followed with additional room-completion, history-navigation and populated-layout checks.
- Default Git whitespace check passed. The pre-existing untracked 2026-11-26 plan was preserved.

The final full responsive sweep exited successfully in Chromium and Firefox: 63 routes at eight sizes plus 24 first-view routes at seven compact sizes, totaling 1,344 layout checks. Reference captures are visual review evidence, not a claim of pixel-identical screenshots.

## Deliberate boundaries

- The supplied coach movie is portrait, 600×1280. Desktop renders the supplied landscape ready/active illustration while retaining that same demo media's audio/clock/end event; mobile keeps its portrait video. No landscape footage was supplied.
- Authentication, gateway, coach replies and report download remain the existing local demo/service boundary; this task does not introduce production backend integration. The report remains the existing sample TXT download.
- Old lesson-progress records without completion timestamps retain their data and show an unknown date instead of a fabricated one. New real completions save their timestamp.
- Independent tablet reference frames and real-device/WebKit acceptance were not supplied/executed. Tablet layout adapts the supplied desktop columns, with short-window content intentionally scrollable where needed.
- No commit, push or deployment was performed. A local development preview runs separately from the production-test server.

## Commands

```powershell
npm.cmd run dev
npm.cmd run build
npm.cmd run lint
npm.cmd run test:browser
npm.cmd run test:wide
npm.cmd run test:desktop
npm.cmd run test:responsive
npm.cmd run test:display
npm.cmd run test:media
```
