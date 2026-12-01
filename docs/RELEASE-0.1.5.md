# Ai Coach 0.1.5

Release prepared on 2026-12-01 from the existing responsive application. The owner explicitly approved GitHub publication after the local implementation and review; this supersedes the earlier local-only instructions in the historical implementation plans.

## Included changes

- Complete the supplied desktop page families using the shared React/TypeScript flows and CSS Modules; retain the mobile presentation and existing service boundaries.
- Refine account/password validation, industry-picker selection and keyboard focus, profile forms, short-height layouts and responsive navigation.
- Share action completion counts and the next-action review lifecycle; preserve actual message timestamps.
- Refine the coach room, chat/settings, summary/correction, package/system/order layouts, preparation transitions and program progress.
- Refine desktop course artwork, catalog/player typography, locked lesson headings, completed-course history and navigation back from replay. Summary controls open the existing summary.
- Refine calendar/session/account/report layouts and footer placement. Available progress data determines duration/counts; reference numbers are not fabricated.
- Record extracted artwork sources in `src/assets/desktop/sources.json`. The 90-frame route/state map is `docs/desktop-reference-map.json`.

## Verification

TypeScript/Vite production build, Oxlint and Git whitespace checks passed. Browser checks cover Chromium and Firefox, including 63 routes at eight sizes and 24 first-view routes at seven compact sizes (1,344 layout checks), populated states, dialog focus/layering, account/profile flows, action state transitions, media/captions, history and mobile summary navigation. All 90 mapped desktop states were captured without page exceptions or outer-document overflow.

Captures and layout tests document the reviewed implementation; they do not establish pixel-identical rendering across browser engines. Demo content may differ from the sample text/data in design exports.

## Deployment and service scope

Source repository: `saeideeshghi/ai-coach-responsive`, branch `main`. GitHub Pages serves the production output from `gh-pages`, built with base `/ai-coach-responsive/`; `404.html` provides the existing application fallback for direct routes.

This remains a frontend demonstration. Existing service interfaces and demo/session storage remain in place. Live AI, bank verification, OAuth, email, push, upload and microphone services are not represented as production integrations. Undesigned proposed notification/error states are excluded.
