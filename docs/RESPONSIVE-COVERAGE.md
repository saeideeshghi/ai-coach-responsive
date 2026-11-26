# Responsive presentation coverage

One app, one route model and one service/demo-data layer. User instruction: local only; no GitHub/Pages upload until explicit approval.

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

Desktop reference: Doc/Desktop/Page, mostly1672x941. Independent tablet frames were not supplied. Tablet layout is an adaptive interpretation, not a separately approved design. Workspace starts at600 CSSpx with compact navigation below1200, full224px sidebar at1200+. Mobile density normalization remains restricted below600.

Extracted images live in src/assets/desktop; sources.json identifies the original SVG and embedded-image ID. Text, forms and navigation remain live components; full-page reference screenshots are not used as the UI.

Tests: npm.cmd run test:wide; npm.cmd run test:browser; npm.cmd run test:display; npm.cmd run lint. Coverage includes shared form state on resize, industry search/selection, workspace routes, short-height dialogs, summary home return and mobile room draft retention through390→844→390 rotation. Chromium and Firefox automated checks are not substitutes for final real-device acceptance.

Backend remains the pre-existing demo/service boundary. Desktop adds no duplicate APIs, payment state, authentication store or session identity. Settings navigation remains disabled until its destination is designed.
