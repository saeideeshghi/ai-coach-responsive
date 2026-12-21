# Authentication states implementation plan

**Goal:** Implement the supplied authentication states on mobile and desktop, with an isolated removable development lab.
**Architecture:** Typed asynchronous AuthService at the composition root; feature-owned state/copy and real forms; a development-only injected scenario adapter. SVG/PNG references are inspection assets, not rendered page replacements.
**Scope:** A01–A07, A09–A10, A12, A14–A15, A18a–d, A19a–d, A20–A23c, normal authentication/recovery states and G06. A13 excluded by user. Root Desk/09 is a sign-in design, not a recovery frame; existing recovery layout and A03c/11 provide that context.
**Constraints:** Preserve approved normal layouts; implement both sizes together. Conditional provider/verification features disabled until a service advertises support. Never persist passwords, bypass validation, or include lab/scenario/reference code in production.

- [x] Define AuthService/result/error contracts and adapt existing in-memory demo authentication; test failure, cancellation and reset-token consumption.
- [x] Implement shared notices, field errors and pending states; retain form values, focus management, reduced motion and duplicate-submit protection.
- [x] Wire signup, sign-in, recovery/resend/reset and conditional verification/provider results through the contract.
- [x] Add a DEV-only lab, case registry, reference viewer and deterministic injected outcomes. Removal touches only dev bootstrap/plugin entries plus the dev directory.
- [x] Verify every case at 390×844 and 1672×941, representative compact sizes, real error/retry sequences, token/link handling and production exclusion.
- [x] Document exact local URL, case coverage, reference gaps and backend adapter contract. Do not publish without a new user request.
