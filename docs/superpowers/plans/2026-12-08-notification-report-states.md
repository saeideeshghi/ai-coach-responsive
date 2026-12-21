# Notifications, account and report states

Approved workflow continuation. Main checkout only. Preserve current shell and base CSS. Implement supplied 09-Notifaction-Report mobile and desktop states; show missing device references explicitly. Separate empty data from load failure, failed marking from successful navigation, unready report from failed download. Accepted writes only; abort stale requests; preserve drafts, stable operation IDs on retry, confirmed logout. Backend owns authorization, versioning, session revocation and idempotency. Optional device notifications require explicit user gesture and adapter capability.

- [x] Capture baseline and failing panel test.
- [x] Implement service boundary, notification feed/read/retry/more/device states.
- [x] Implement account validation, save, settings rollback, unsaved guard and logout.
- [x] Implement report preparation and cancellable download retry.
- [x] Add all prepared scenarios and reference comparison.
- [x] Verify state matrix, behavior, base layout preservation, lint, build and DEV exclusion.
