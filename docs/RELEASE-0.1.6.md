# Ai Coach 0.1.6

Publication of the current responsive application was approved on 2026-12-02. This approval supersedes the earlier local-only publication restriction for this snapshot.

## Changes

- Refine desktop workspace navigation, header controls, home hero, roadmap and activity surfaces.
- Refine coach controls, voice settings columns, completion and summary panels, correction and payment surfaces.
- Refine account/profile typography, desktop field icons, course artwork and lesson layout, calendar and record typography.
- Keep shared React/TypeScript routes, state and service interfaces; use scoped desktop presentation rules alongside the existing mobile presentation.
- Correct purchase-page height at compact tablet/desktop sizes without hiding its content or payment controls.
- Update the desktop correction-panel sizing assertion to the supplied frame 28 SVG geometry (1060.85px at the reference viewport).

## Publication

Source: `saeideeshghi/ai-coach-responsive`, branch `main`. Pages output: `gh-pages`, built with base `/ai-coach-responsive/` and an application `404.html` fallback. The separate mobile-only repository is unchanged.

Build, lint, browser-suite and online deployment results are recorded in the local publication verification artifact. This release publishes the current reviewed snapshot; it does not assert pixel identity for every reference frame or physical device. Existing backend/AI/payment interfaces continue to use demonstration implementations.
