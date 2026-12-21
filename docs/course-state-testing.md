# Course states — local review

Open http://localhost:5174/__auth-lab?section=course (`npm.cmd run dev -- --port 5174` from the main checkout if needed).

18 independent scenarios are prepared for both device widths. Code and supplied PNG/SVG references can be compared together or separately. Reset restores the scenario, paid/preview access, lesson position and course completion without manually watching every lesson. The completed course, content-not-found, lesson-completed and course-completed states have mobile references only; the panel explicitly identifies missing desktop exports. Desktop feedback uses the existing desktop notice/dialog conventions.

## State mapping

- 44 / 44a / 44b: fresh, in-progress and unpaid catalog.
- 45 / 45a / 46: fresh lesson, unpaid syllabus preview and saved third-lesson position.
- 47 / 48: completed catalog and completed lesson review.
- G07 / L08: initial section/catalog request fails, Retry succeeds with cached page preserved.
- L02 / L04: unavailable/missing media response, Check again succeeds with the same lesson.
- L03: first play request is rejected, Check again plays the real sample.
- L09: media request intentionally stays pending until navigating away.
- L11a: an actual failed caption-track request shows the notice while playback remains available.
- L11b: rejected fullscreen request leaves the inline player and progress unchanged.
- L06 / L12: the existing demo completion control is activated to show lesson/course completion. Review does not announce completion again. Return opens Courses.

## Checks

Run in the main checkout:

```powershell
npm.cmd run build
npm.cmd run lint
node tests/course-lab.browser.mjs
node tests/course-states.browser.mjs
node tests/course-behavior.browser.mjs
node tests/course-style-preservation.browser.mjs
node tests/course-media-recovery.browser.mjs
node tests/course-journey.browser.mjs
node tests/learning-layout.browser.mjs
node tests/lesson-media.browser.mjs
node tests/course-hero-header.browser.mjs
```

The state matrix covers Chromium (Edge) and Firefox at 390×844 and 1672×941. Behavior tests cover retries, no progress on error/loading, saved position, unpaid preview, completion and review. Existing layout tests cover eight widths. The style test embeds the pre-change CSS hashes and desktop shell measurements; it does not refresh its own baseline.

## Backend boundary

`LearningService` owns cancellable catalog/lesson retrieval. An optional cached catalog keeps the ordinary first render stable. `loadLesson` is called only for paid access; a backend must independently authorize requests and return validated media URLs. The default fixture keeps the current local sample and demo completion path. `LearningMediaAdapter` allows failure testing without changing browser globals. Native media/track/fullscreen events drive product feedback. Existing `LearningProgress` storage remains the progress contract; request errors never write completed progress.

All Course fixtures, scenario IDs, preparation clicks and reference middleware remain under `src/dev/auth-lab` and are excluded from production by the existing DEV entry. Removing the lab does not remove product notices. No backup changes or publication are part of this task.
