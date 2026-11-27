# Responsive presentation coverage

One app, one route model and one service/demo-data layer. The responsive release is published to the separate `ai-coach-responsive` repository and its Pages site.

| Family | Routes | Wide presentation |
| --- | --- | --- |
| Opening/introduction | /, /onboarding, /welcome | Desktop illustration assets, original opening motion; adaptive tablet composition |
| Access | /signup, /account-created, /signin, /password/* | Responsive form columns and centered confirmation panels |
| Business profile | /profile/1–7, industry picker query | Shared answers; desktop inline search region, mobile modal |
| Home | /home, /home/start-session | Shared sidebar/header, wide hero and roadmap; existing program-state logic |
| Summary | /coach/session/:id/summary, correction, saved | Wide card composition, correction panels and explicit home return |
| Package | /program/package, contents | Two-column desktop catalog and payment row; existing system IDs |
| Systems/checkout/orders | /program/systems/:id, /checkout, /orders/:id/* | Functional responsive adaptation; no separate desktop frame supplied |
| Learning/actions/records | /courses/*, /followup/*, /actions/*, /history, /sessions/*, /notes/*, /notifications, /account/*, /reports/* | Interim responsive presentation with the same route/state contracts; exact desktop-specific designs can replace presentation later |
| Coach room | /coach/session/:id | Deferred on wide layouts; initial wide visit does not mount media. An existing mobile room survives rotation and pauses media while deferred. No fake completion is recorded. |

Desktop reference: `Doc/Desktop/Page`, mostly 1672×941. Desktop components use a shared height-based unit for type and spacing, with readable minimum sizes and page-specific column layouts. Independent tablet frames were not supplied. Workspace starts at 600 CSS px with compact navigation below 1200 px and a full 224 px sidebar at 1200 px and above. Mobile density normalization remains restricted below 600 px.

The sign-up, access, profile, home, summary, and package screens keep their closed-flow content in the first view at the tested sizes. The industry picker keeps its result list independently scrollable. Catalogs, chats, notes, reports, and other data-driven views may scroll within the app when the content exceeds the available height. Error messages and browser zoom can also require scrolling so that content remains reachable.

Extracted images live in src/assets/desktop; sources.json identifies the original SVG and embedded-image ID. Text, forms and navigation remain live components; full-page reference screenshots are not used as the UI.

Tests: `npm.cmd run test:wide`, `npm.cmd run test:responsive`, `npm.cmd run test:browser`, `npm.cmd run test:display`, and `npm.cmd run lint`. The responsive sweep checks 63 routes and states at eight sizes in Chromium and Firefox, plus 24 first-view routes at seven compact desktop and tablet sizes. Add WebKit with `npx.cmd playwright install webkit` and `npm.cmd run test:responsive -- --webkit`. Other tests cover form state on resize, industry search and selection, short-height dialogs, summary return, and mobile room draft retention during rotation.

Backend remains the pre-existing demo/service boundary. Desktop adds no duplicate APIs, payment state, authentication store or session identity. Settings navigation remains disabled until its destination is designed.
