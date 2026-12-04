# Ai Coach 0.1.12

Targeted desktop follow-up: use a single rail width, brand position and menu row geometry across destinations. This shared geometry intentionally supersedes per-frame rail differences. Profile questions 5/6 allocate remaining height to answers so selections and goal input do not grow the page. The empty history header uses the desktop reference artwork; its live calendar control is below the account header. Empty history remains empty.

The new regression checks actual selected/typed states at the supplied screenshot dimensions, shared rail bounds across six destinations, calendar non-overlap and calendar navigation in Chromium and Firefox. Mobile styles and service contracts are unchanged. Historical native rail measurements are updated to the unified geometry requested by the owner.

Validation: production build, lint, shared shell regression, compact rail, native workspace header checks, session/history layouts, and populated desktop layouts passed in Chromium and Firefox. The new regression covers the supplied 1902/1907×859 windows, 1672×941 and 1280×595. Pages-base smoke checks passed on 11 direct routes at mobile and desktop widths in both engines.
