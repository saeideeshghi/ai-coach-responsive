# Release 0.1.18

- Route paid users from every Coaching navigation entry to their purchased program, including preparation. Unpaid users retain the free-session/summary route.
- Resolve demo action-review waiting automatically. Migrate legacy long demo deadlines once; preserve revision/approval outcomes.
- Replay status-panel transitions on state changes and animate desktop payment verification dots. Respect reduced-motion settings.
- Regression: paid-coaching-timing.browser.mjs covers paid/preparing/unpaid navigation and review/payment results within five seconds on mobile and desktop in Chromium and Firefox. Existing action revision and progression tests passed during implementation.
- Hosting: main/tag v0.1.18 and GitHub Pages in ai-coach-responsive.
