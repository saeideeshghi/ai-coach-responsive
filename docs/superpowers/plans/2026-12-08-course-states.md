# Course states implementation plan

Goal: Implement the supplied 06-Cource states for mobile and desktop, preserving the approved live shell, course hero and Learning CSS.
Spec: Doc/Designn/Action-AND-Error/06-Cource/Desck and Mobile.
Architecture: Inject an optional catalog/media service into App. Keep default cached fixtures synchronous at first render. Resolve signed/media data only for paid lessons. Drive playback errors and loading from requests/native media events; inject browser media operations only through a typed adapter in DEV. Add scoped notices and completion responses without replacing the existing page structure.

- [x] Capture approved CSS/shell and fail the Course lab check.
- [x] Add cancellable catalog/lesson contracts, route boundary and retry notices; preserve unpaid preview and missing-video demo completion.
- [x] Add media loading/playback/caption/fullscreen states and one-time lesson/course completion feedback, preserving progress.
- [x] Add 18 independent lab cases and PNG/SVG reference lookup with reset/prepared progress.
- [x] Verify desktop/mobile states, retries, access gates, real media and completion, approved shell/CSS, build/lint and DEV exclusion.

Constraints: main checkout only, no backup/publication. Preserve existing base CSS/artwork/menu layout. Never mark completion on error/loading. Do not fetch paid lesson media during an unpaid preview. Backend adapter remains responsible for authorization and validated media URLs; sample media is demo content.

Validation: 18 states × 2 widths × Chromium/Firefox = 72 state checks passed. Catalog/media retry, abort-on-navigation, unpaid access, resume and one-time completion/review behavior passed on both engines and widths. Approved CSS hashes and desktop shell signatures passed. Existing 8-size learning layout, clean media/captions/fullscreen, course hero/header and 320/390 learning journeys passed. Real failed media fetch recovery passed in production. Lab reference lookup (PNG/SVG with four explicitly absent desktop exports), previous auth/home/payment lab checks, production DEV exclusion and build/lint passed. No backup edits or publication.
