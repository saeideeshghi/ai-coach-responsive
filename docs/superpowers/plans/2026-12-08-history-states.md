# History state implementation

Scope: supplied 08-History mobile/desktop exports. Keep approved live record pages, calendar, editor, course-history artwork and workspace shell. Main checkout only; no backup/publication. Continue the approved reference comparison workflow.

Architecture: HistoryService provides synchronous caches with optional cancellable reads for history/month/session/notes/note and a cancellable, idempotent note save and recording lookup. Preserve current default local storage and learning progress. Empty data is distinct from failed loading. A note gets a stable ID before its first save, retries use the same operation ID for unchanged payload/version, and accepted metadata is owned by the adapter. Disable stale editing until async reads resolve. Reuse the existing unsaved-navigation guard and add scoped notices, never replace base CSS. DEV-only fixtures prepare all references, including device-only exports, via real UI operations.

- [x] Capture pre-change styles and fail History lab test.
- [x] Add service/read boundary and inline empty/failure/recording states.
- [x] Add note validation, limits, cancellable save/retry and unsaved draft protection.
- [x] Register all references and prepared mobile/desktop comparison cases.
- [x] Verify state matrix, behavior, recording errors, history/notes navigation, unchanged styles, build/lint and DEV exclusion.
