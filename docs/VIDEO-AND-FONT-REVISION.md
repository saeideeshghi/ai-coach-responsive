# Video, typography and wide demo revision

> Historical record: the wide-only completion shortcut and modal measurements below were superseded by the final 2026-11-29 desktop handoff. The room is now available, completion is shared across viewports, and modal geometry follows `Doc/Desktop/Coach_Ai`. See [responsive coverage](RESPONSIVE-COVERAGE.md).

Applies independently to Code/RAYA-App and Code/RAYA-App - Mobile Siza. No publishing authorized.

Completed: locally register the supplied HerrVonMuellerhoff-Regular.ttf in both apps, apply it to the instructor name only, and verify font loading in Chromium/Firefox. Full mobile flow suites passed independently in both apps.

Main app only: demoPresentation.freeSessionCompletedOnWideLayout treats the free coaching session as completed for wide presentation without writing completion state or marking orders paid. The mobile session and canWatch remain unchanged. Regression test verifies summary→package and untouched payment/session storage.

Main app visual review: correction1040px, saved1114px, account/recovery confirmations816.5px according to desktop SVG geometry. Added tests for saving, closing, persistence and short-window saved confirmation. Height cap uses the actual surface height. Default demo policy and wide modal tests passed Chromium/Firefox; build/lint passed.

Resolved media dependency: both apps now use the supplied Doc/RAYA_Warm_Alternative_5s_Clean.mp4 unchanged (1280x720, five seconds, silent). SHA256:1168A29CAA4A7ACB95BAF6DEA97631EA19AC4004E949FC168CF24A1483A9686D. Regenerated the lesson poster from this clean source. Removed the old walkthrough crop from playback.

Persian subtitles are a separate editable lesson-fa.vtt asset, enabled by default. The two sample phrases come from the previous lesson reference; they are not an audio transcription because the clean source is silent. Cue timings cover0–2.1s and2.1–5s. Source provenance is recorded in src/assets/learning/lesson-source.json in each app.

Fullscreen uses the native video ratio, keeping subtitles on the actual media rather than the portrait letterbox. The media regression suite verifies source dimensions, both active Persian cues, caption visibility and fullscreen geometry in Chromium and Firefox. Full mobile flow suites and lint passed for both projects. Main wide-session default regression also passed. Fullscreen screenshots were visually checked in both engines. Physical Android browser verification remains a separate device check.
