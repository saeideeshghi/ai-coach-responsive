# Demo program progression

The reference states 41/43 (Home), 49/49f/49d (Tracking) and 67 (Final report) exist in both Designn/Desktop and Designn/Mobile. They show states, not the business rules that connect them.

The local demo now derives its state from lesson records and action reviews, rather than a separate completion flag. The completion contract is:

- All five available sample catalogs must have every lesson complete.
- All five actionable demo tasks (positions 2–6; position 1 is the initial completed baseline) must be approved.
- Either requirement alone cannot complete the demo.
- When actions finish first, Tracking links to remaining education. When both finish, Home and Tracking link to the final report. Reloading preserves the result within the current session.
- Preview query scenarios remain available for design review; ordinary navigation needs no query parameter.

The operations introduction is the shared demo training for fulfillment, conversion and generation. Management also requires the shared practical exercise. These are sample requirements only: the source designs do not contain production exercises or approval criteria for all 45 subsystems. Real backend completion must replace this fixture contract.

Regression: tests/program-completion-journey.browser.mjs covers missing education, lesson completion through the UI, missing action approval, seven completed states, final-report navigation and Home in Chromium/Firefox on mobile/desktop.
