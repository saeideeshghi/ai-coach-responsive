# Home states implementation plan

Goal: Implement 05-Home states for desktop/mobile while keeping the approved live Home composition authoritative.
Spec: Doc/Designn/Action-AND-Error/05-Home/Desck and Mobile, plus the user's explicit requirement to preserve the existing menu positions, menu artwork and backgrounds.
Architecture: Optional injected HomeService supplies preparation/session/feedback/count snapshots. Home reads these snapshots without replacing its existing shell, CSS, progress records or images. Requests are cancellable, retries are guarded and cannot initiate payment. DEV-only scenarios seed existing progress records and exercise the real controls.

- [x] Capture the approved desktop shell and CSS hashes; add failing Home lab coverage.
- [x] Add typed HomeService, lifecycle-safe loading/subscriptions and scoped notices. Preserve existing CSS and menu geometry.
- [x] Add explicit paid/preparing copy, optional unread badge, guarded feedback navigation and safe reauthentication back to Home.
- [x] Add 14 prepared lab cases with PNG/SVG comparison, including conditional feature/unread states and stable preparation waiting.
- [x] Verify state/error/retry/cancellation flows on both devices and engines, compare shell signatures and original Home regression; run build/lint and ensure lab exclusion.

Constraints: main checkout only, no backup or publication. No test query branches in product code. Existing Home/WorkspaceShell CSS files remain unchanged. No readiness inferred from a failed check; real adapter updates cached program status. No untrusted return URL; a successful reauthentication returns only to the constant Home route and preserves progress.
