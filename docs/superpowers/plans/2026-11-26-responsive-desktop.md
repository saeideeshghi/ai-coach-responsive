# Shared responsive desktop implementation

Goal: implement approved desktop references on the existing app, with responsive tablet composition, retaining mobile behavior and shared routes/state. Local changes only: no push or Pages deployment until user approval.

Reference: Doc/Desktop/Page and Componetnt/Coach AI · Desktop Handoff. 35 desktop frames; room frames 20–23 deferred. Missing desktop designs use functional responsive content in the workspace, without asserting reference fidelity.

- [x] Extract embedded desktop illustration assets with provenance.
- [x] Responsive introduction and account family, maintaining mounted forms on resize.
- [x] Responsive profiling; inline desktop industry selection with mobile modal semantics preserved.
- [x] Shared workspace sidebar/header; same route ownership across viewports.
- [x] Desktop home, summary/correction, package and contents reference layouts.
- [x] Functional interim layouts for remaining learning/actions/records/payment routes.
- [x] Explicit room deferral on wide layouts without fake session completion.
- [x] Review, mobile regression, wide flow and rendered reference checks.

Viewport classes initially: mobile below600, responsive tablet600–1199, full workspace1200+. Treat content width and short heights separately. Do not stretch mobile assets or apply mobile density zoom to the workspace. Retain one routing and service layer. No domain logic fork by viewport.

Verification: TypeScript/Vite build, lint, full mobile browser flow suite, both-engine mobile density checks and test:wide passed. Reviewed rendered desktop captures for account, introduction, profiling, home, summary and package. Independent review findings (summary home navigation and rotation draft retention) addressed and regression-tested. Full-device acceptance remains with the user. No commit, push or deployment performed during this implementation. See docs/RESPONSIVE-COVERAGE.md.
