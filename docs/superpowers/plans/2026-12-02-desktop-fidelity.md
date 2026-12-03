# Desktop reference fidelity — 2026-12-02

## Scope and evidence

Improve the current desktop implementation against all 90 supplied frames in `Doc/Desktop/Coach_Ai/01–09`. Preserve approved mobile styles, existing shared flows and service contracts. Keep this review local; publication of 0.1.5 does not publish later edits automatically.

Reference canvas is 1672×941, except frame 22, whose supplied canvas is 1920×941. Compare live captures with reference PNG/SVG geometry, typography, artwork and surfaces. A passing overflow test does not prove visual fidelity. Do not copy entire page exports as backgrounds or fabricate demo data to match design numbers.

Publication update: the user approved publishing 0.1.6 and subsequently approved the current 0.1.7 snapshot on 2026-12-03. The unchecked fidelity-review tasks below remain distinct from those publication approvals.

## Work

- [ ] Measure and correct shared workspace header/sidebar, home hero/CTA/roadmap/activity surfaces, package/system/order layouts.
- [ ] Correct coach controls, chat/settings/completion and summary/correction typography, geometry and glass treatment.
- [ ] Correct account/onboarding/profile families from reference dimensions; preserve mobile and keyboard behavior.
- [ ] Correct learning/action/tracking families, artwork framing, player/roadmap/cards and dialogs.
- [ ] Correct records/calendar/session/account/report families, typography, proportions and surfaces.
- [ ] Capture all mapped states from final live source, review each family and record remaining differences explicitly.
- [ ] Verify desktop and tablet at multiple widths/heights in Chromium/Firefox; verify no outer-document overflow and no hidden/clipped primary content at reference sizes.
- [ ] Verify approved mobile layout/flows, build, lint and whitespace. Review code ownership, duplication and state/service boundaries before completion.

## Ownership

Controller owns app shell, coach, home/program and shared program sheets. Independent workers own account/profile/onboarding, learning/actions, and records respectively, following Superpowers parallel-agent dispatch guidance. Workers use live isolated dev servers; only the controller rebuilds production output after integration.
