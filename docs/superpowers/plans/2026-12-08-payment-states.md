# Payment states implementation plan

Goal: Implement the supplied 04-Payment exports in the established desktop/mobile workflow, locally in the main checkout.
Architecture: Keep cached order/program snapshots and synchronous demo compatibility. Add cancellable async command methods at CheckoutService, inject the service through App, and drive UI states from outcomes rather than scenario flags. DEV-only fixtures and reference selection stay removable.
Spec: Doc/Designn/Action-AND-Error/04-Payment (PNG and SVG). Previous user approval covers the existing reference-driven lab workflow; no new design or approval round is needed.

- [x] Add failing lab/behavior tests for unavailable quote, gateway error, duplicate-payment prevention, retry and cancellation.
- [x] Add typed checkout errors, quote and request contracts, context injection, guarded checkout commands and polling; preserve existing layouts and compatibility.
- [x] Implement missing-order/receipt notices, conditional changed/cancelled responses, summary retry/failure and optional update notification.
- [x] Add a Payment section to the DEV lab, namespace repeated reference IDs, prepared data and deterministic request failures for both sizes.
- [x] Verify states in Chromium/Firefox, retries and duplicate suppression, existing payment/coach flows, build/lint and production exclusion; document local test steps.

Safety: no real payment gateway, no invented prices, no backup modifications or publication. Never turn unknown outcomes into a new charge. Only a paid response grants access; pending/failed requests retain the same order. Aborted/unmounted requests cannot commit UI state. Conditional update application is opt-in.
