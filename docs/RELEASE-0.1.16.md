# Ai Coach 0.1.16

Publish the locally reviewed desktop and responsive refinements on the existing ai-coach-responsive repository.

- Stabilize the workspace sidebar against frame 64, reuse the Home background, and anchor the shared profile/chat/notification controls to Home across desktop pages.
- Match the edited course-preview artwork crop and SVG shading, including the featured-card border and glow.
- Refine profiling selection borders and the searchable industry picker without changing selection behavior.
- Align summary bullets, move the offer arrow to the requested left side, and cover wide summary surfaces with their background.
- Correct package/subsystem spacing and return controls; separate checkout content and its action while fitting short desktop windows.
- Refine history artwork, heading alignment, calendar spacing, account fit and icon colors; remove the requested header/menu dividers.
- Preserve originating workspace routes when returning from calendar, notifications and account screens, and scale desktop content against both viewport dimensions.

Release checks cover the production build, lint, focused desktop browser regressions, and Pages-base/deep-link smoke checks on mobile and desktop in Chromium and Firefox. Backend, AI and payment integrations continue to use the documented demo contracts.

Source: `ai-coach-responsive` main/tag `v0.1.16`. Hosting: the existing `gh-pages` branch and GitHub Pages site. The separate mobile-only repository is unchanged.
