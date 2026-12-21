# Action states implementation

Scope: supplied 07-Action mobile/desktop exports; approved live shell and base action styles take precedence. Main checkout only, no backup or publication. Continue the previously approved reference-driven DEV comparison workflow.

Architecture: Extend ActionService with optional cancellable operations for load/report/review/chat/reply/upload/download. Retain synchronous demo cache methods and default behavior. Backend adapters own authorization, cache hydration, atomic version checks and idempotent writes. A failed operation preserves form/message/file and does not advance status. Scope notices to new CSS, keep the current base CSS unchanged. Protect unsaved revision navigation with a reusable in-app guard and beforeunload. The removable DEV lab exercises typed service failures through real UI operations, with prepared progress/files/text and PNG/SVG references.

- [x] Capture pre-change hashes and fail Action lab test.
- [x] Add typed async service boundary, retry/permission/conflict notices and report/status handling.
- [x] Add revision validation, upload states, draft exit confirmation and conflict-safe retry.
- [x] Add cancellable chat send/reply retry and download errors without duplicate accepted messages.
- [x] Add all 44 reference cases (including device-only exports) with independent resets/preparation.
- [x] Verify state matrix, retries/persistence/status, layout preservation, prior journeys, build/lint and DEV exclusion.

Validation completed: all 44 cases × mobile/desktop × Chromium/Firefox (176 checks) passed. The subsequently adjusted history guard, semantic fixture readiness and unavailable-action heading were rechecked with 20 focused state checks, the four behavior contexts and dedicated Back/Forward, newer-chat-draft and unavailable-action tests. Existing action status motion, revision/approval progression, responsive chat/PDF flow, final-report journey and CSP/escaped-input checks passed. Base action/feedback/shell CSS hashes are unchanged. PNG/SVG reference lookup, production DEV exclusion, build and lint passed. Vite reports the current shared entry chunk size advisory (approximately 514 kB minified); no build errors. Changes remain local; no backup edits or publication.

Additional fixes: make the empty desktop action header transparent to pointer input while its buttons remain interactive; preserve the status panel during submitted-to-review swaps; preserve a newer unsent message while retrying an older one; retain browser history positions when cancelling or confirming unsaved revision navigation. The old action journey fixes Date in the test to avoid racing the 1.5-second demo review deadline without changing the product timer.
