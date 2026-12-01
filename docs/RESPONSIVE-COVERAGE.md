# Responsive presentation coverage

Updated 2026-11-29 against the final `Doc/Desktop/Coach_Ai/01–09` handoff. All 90 supplied page/state exports are mapped to their shared route and fixture setup in [desktop-reference-map.json](desktop-reference-map.json).

One app, one route model and one service/demo-data layer. A previous responsive release was published to the separate `ai-coach-responsive` repository and its Pages site. This update is local; it has not been pushed or deployed.

| Family | Routes | Wide presentation |
| --- | --- | --- |
| Opening/introduction | /, /onboarding, /welcome | Desktop illustration assets, original opening motion; adaptive tablet composition |
| Access | /signup, /account-created, /signin, /password/* | Responsive form columns and centered confirmation panels |
| Business profile | /profile/1–7, industry picker query | Shared answers; desktop inline search region, mobile modal |
| Home | /home, /home/start-session | Shared sidebar/header, wide hero and roadmap; existing program-state logic |
| Summary | /coach/session/:id/summary, correction, saved | Wide card composition, correction panels and explicit home return |
| Package | /program/package, contents | Two-column desktop catalog and payment row; existing system IDs |
| Systems/checkout/orders | /program/systems/:id, /checkout, /orders/:id/* | Desktop subsystem columns, receipt/payment row and latest centered payment panels; explicit preparation notice. Checkout uses shared content where no separate frame 33 was supplied. |
| Learning | /courses/* | Desktop featured card and three-column catalog, lesson player with adjacent syllabus and full-width progress; unpaid, resume and completed states share progress with mobile. |
| Actions | /followup/*, /actions/* | Hero and tracking cards/list, two-column details and feedback, latest status panels, systems overview/completion. Action chat uses the reference's standalone context/conversation columns. |
| Records | /history, /sessions/*, /notes/*, /notifications, /account/*, /reports/* | Completed-course history, side-by-side calendar/results, session detail cards, full-width notifications, account/edit grids and report/detail grids. Notes preserve the existing adaptive UI; no new desktop note exports were supplied. |
| Coach room | /coach/session/:id | Ready/active scene, chat, settings and completion are available on desktop. One mounted media/session survives viewport changes, retaining playback and drafts. The old desktop deferral and wide-only completion shortcut were removed. |

Desktop reference: `Doc/Desktop/Coach_Ai`, mostly 1672×941 (the chat export also includes a 1920px canvas). Desktop components use a shared height-based unit for type and spacing, with readable minimum sizes and page-specific column layouts. Independent tablet frames were not supplied. Workspace starts at 600 CSS px with compact navigation below 1200 px and a full 224 px sidebar at 1200 px and above. Mobile density normalization remains restricted below 600 px. Lessons use the sidebar without the account header; home/history place that header over their illustrations as supplied.

The sign-up, access, profile, home, summary, and package screens keep their closed-flow content in the first view at the tested sizes. The industry picker keeps its result list independently scrollable. Catalogs, chats, notes, reports, and other data-driven views may scroll within the app when the content exceeds the available height. Error messages and browser zoom can also require scrolling so that content remains reachable.

Extracted images live in src/assets/desktop; sources.json identifies the original SVG and embedded-image ID. Text, forms and navigation remain live components; full-page reference screenshots are not used as the UI.

Tests: `npm.cmd run test:wide`, `npm.cmd run test:responsive`, `npm.cmd run test:browser`, `npm.cmd run test:display`, and `npm.cmd run lint`. The responsive sweep checks 63 routes and states at eight sizes in Chromium and Firefox, plus 24 first-view routes at seven compact desktop and tablet sizes. Add WebKit with `npx.cmd playwright install webkit` and `npm.cmd run test:responsive -- --webkit`. Other tests cover form state on resize, industry search and selection, short-height dialogs, summary return, and mobile room draft retention during rotation.

Backend remains the pre-existing demo/service boundary. Desktop adds no duplicate APIs, payment state, authentication store or session identity. Sidebar settings/profile open the existing account page. Home reads actual shared session completion on both viewports. Completed-course history uses recorded lesson completion; new completions retain a timestamp, old records without dates display a dash instead of invented dates.

## Additional verification and media scope

`npm.cmd run test:desktop` builds the app and runs desktop room interaction/playback/resize/completion checks, reference captures, and populated layout coverage across six viewports in Chromium and Firefox. Captures are written to the system temporary `raya-desktop-reference` directory, or `RAYA_CAPTURE_DIR` when supplied. They are review evidence, not a pixel-diff claim.

Desktop illustration layers were extracted from the supplied SVGs with provenance in `src/assets/desktop/sources.json`. The coach source video is portrait (600×1280); no landscape recording was supplied. Desktop therefore displays the actual landscape ready/active artwork while retaining the same demo media audio/clock and end event. Mobile keeps the portrait video. Live microphone, real coach service, actual gateway and real report generation remain outside this frontend presentation task.
