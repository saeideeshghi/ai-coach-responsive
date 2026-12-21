# Authentication states: local review and integration

## Open the review panel

From the RAYA-App directory, run `npm.cmd run dev -- --host 127.0.0.1` and open `/__auth-lab` on the printed local URL. The panel opens on the prepared sign-in form. Search the case list or use previous/next to select a state. Base sign-in, recovery and reset forms contain sample values without submitting automatically. Other cases prepare and submit their specific scenario automatically.

Device controls select mobile, desktop or both. Display controls select code, reference PNG or side-by-side comparison for each device. “اطلاعات نمونهٔ آماده” shows demo credentials; “بازنشانی و اجرای دوباره” restores the selected scenario. Separate-tab links allow review at native size; “SVG مرجع” opens the source export. `node tests/auth-lab.browser.mjs` verifies prepared credentials, reset, search and device/reference controls.

References are read only by the Vite development server from `../../Doc/Designn/Action-AND-Error/01-Sing-Up-Page`. Set `RAYA_AUTH_DESIGN_ROOT` if that folder moves. The reference endpoint accepts only indexed PNG/SVG files under that folder.

## Coverage and behavior

The registry covers 34 states: base 09–13, A01–A07, A09–A10, A12, A14–A15, A18a–d, A19a–d, A20–A23c and G06. **A13 is excluded**; base 13 is the normal password-changed screen, a different identifier. No new unrelated screens were added.

The lab fills the real forms and submits through AuthService. It does not replace pages with reference images. Validation uses the same production functions. Request-failure scenarios fail once, then allow retry. A18 cases deliberately hold a request pending for visual inspection; this behavior is confined to the lab. Provider and email-verification support remain disabled in the default demo adapter.

Desktop exports without a visible notice retain the existing form/background. The corresponding mobile notice content uses the desktop dialog treatment established by A23. The background is never replaced with a reconstructed error page. A23 retains its reference blur treatment.

## Automated checks

```powershell
npm.cmd run build
npm.cmd run lint
node tests/auth-states.browser.mjs
node tests/auth-error-retry.browser.mjs
node tests/auth-behavior.browser.mjs
node tests/auth-pending-reference.browser.mjs
```

The state test runs all registered cases in Chromium/Edge and Firefox at both reference sizes. It checks expected field errors, notices, disabled pending buttons, script errors, horizontal overflow and service-boundary calls. `RAYA_AUTH_CASES` selects comma-separated cases. `RAYA_AUTH_CAPTURE` sets a screenshot output directory. `RAYA_ENGINE=chromium` selects only Chromium.

Pending-label checks cover animated dots in signup, sign-in, recovery and password reset at both reference sizes, stable button geometry and reduced-motion behavior. Desktop A12, A20 and A21 notices use their individual SVG coordinates, sizes and gradients; the rate-limit notice replaces the submit button visually while retaining the form layout.

Behavior tests exercise wrong credentials, preserved input, failed signup retry, recovery back navigation, verification resend with normal motion, and the two-device lab/reference endpoint. Existing `tests/before-coach.mjs` follows the new credential-error dialog into recovery and still tests password reset and subsequent login. Also review compact screens, text wrapping and keyboard focus manually; these assertions do not prove pixel equivalence.

## Backend boundary

`AuthService` is injected into App. Replace `demoAuthService` at the composition root with a real adapter. The UI accepts typed result/error codes and never renders raw server errors. The adapter owns HTTP, timeouts, OAuth, email delivery, session creation, server validation and authorization. AbortSignal cancels abandoned requests; useAuthTask prevents concurrent submissions and ignores late responses after unmount. Passwords and tokens are not stored by the new UI or the lab.

`recoveryLinkAvailable` is only a local availability hint; a real adapter must validate expiry and token consumption on the server in `resetPassword`. `demoToken` is an optional demo-only link and must be omitted by a real adapter. A verification email is retained only in memory; reopening a link without it can verify the token, but requesting another link returns to email entry. Never infer authorization from a displayed success state.

## Remove the review panel

1. Remove the development import branch in `src/main.tsx`, retaining the normal App render.
2. Remove the `authReferencePlugin` import and plugin entry from `vite.config.ts`.
3. Delete `src/dev/auth-lab` and its lab-specific browser tests when no longer needed.

Product forms, AuthService, validation, notices and backend adapter integration remain independent. Production builds already exclude the lab bootstrap, scenarios and reference endpoint; `auth-case` has no production effect.

## Validation note

The full opening suite passed authentication, recovery/reset, profiling, coaching and payment sections, then failed an action-dialog animation-identity assertion at `tests/actions-browser.mjs:107`. This is outside the authentication state checks and remains recorded rather than weakening that assertion.
