# Action states — local review

Open http://localhost:5174/__auth-lab?section=action. Start `npm.cmd run dev -- --port 5174` from the main checkout if the server is stopped. The panel prepares text, PDF files, payment/access and action progress; use Reset to restore each scenario. Code and PNG/SVG references can be compared on both devices. The approved live shell and base action layout remain the visual baseline.

## Reference inventory

44 scenarios: 49–49g, 50/50a/50b, 51/51a/52, 53–57, G02/G05/G10c/G11, T07/T08/T09/T10/T12, T15a/b, T16a/b, T17a/b, T18/T19/T20/T21, T22a/b/c, T23a/b and T24.

Desktop exports are absent for 51, T12, T17b, T18, T19 and T22b; mobile is absent for 50b. The panel explicitly marks these missing references. Desktop chat errors use the compact reference bubble; resending a failed message uses the existing composer and retrying download uses the attachment. Mobile includes the supplied retry buttons.

## Manual checks

- G02/T18/T20: retry loading; verify the action status remains authoritative, and no new report is submitted.
- G05/T19: protected or unavailable details must not expose an actionable report control.
- T15a/b and T22a: requests intentionally stay pending; duplicate clicks must not create another write. Leaving cancels the request.
- T16a/b: retry the same report/revision; text/file survive and the action moves to review only after success.
- G11: receive the new version, retain the draft/file, then submit with the new expected version. T24 loads the latest status and opens its status page.
- G10c: keep editing or leave without saving. Also test the sidebar and browser Back. Native tab close/reload uses the browser's unsaved-work prompt.
- T07/T08/T23a/T23b: blank summary, invalid PDF, excessive size and unreadable file must block submission with a nearby error. The default file limit is 10 MiB and can be set by the adapter. Both filename/MIME and the PDF signature are checked before upload; the server must independently validate the complete file.
- T09/T12: 1000-character revision and 700-character message limits.
- T22b/c: upload success/failure, keep the selected file on retry and pass the accepted attachment ID into the revision.
- T17a: retry the same message, retaining its operation ID. A newer unsent draft must survive retrying an older failed message. T17b: retry only the reply; the accepted user message must not be sent twice.
- T21: retry downloading the real PDF. Failures must not mutate action progress.

## Automated checks

```powershell
npm.cmd run build
npm.cmd run lint
node tests/action-lab.browser.mjs
node tests/action-states.browser.mjs
node tests/action-behavior.browser.mjs
node tests/action-chat-draft.browser.mjs
node tests/action-history-guard.browser.mjs
node tests/action-unavailable.browser.mjs
node tests/action-style-preservation.mjs
node tests/state-transitions.browser.mjs
node tests/action-confirmation-fit.browser.mjs
node tests/action-chat-reference.browser.mjs
node tests/action-journey.browser.mjs
node tests/program-completion-journey.browser.mjs
```

The state matrix covers Chromium (Edge) and Firefox at 390×844 and 1672×941. `RAYA_ACTION_CASES` selects comma-separated case IDs; `RAYA_ENGINE=chromium` selects one engine. The legacy action journey fixes the test clock's Date so a 1.5-second demo review deadline cannot race reload/assertions; the real product timer is unchanged.

## Backend and removal boundary

`ActionService` retains its existing synchronous cache API and supports cancellable load/report/review/message/reply/upload/download operations. Real adapters must hydrate their cache only after accepted responses, authorize requests, enforce expected versions and deduplicate by operation ID. Retries reuse an ID only for the same payload/version; editing the payload creates a new ID. Reply-failure responses must leave the accepted user message in the cache so reply retry does not resubmit it.

With upload capability, revisions receive the accepted attachment ID. Without a separate upload endpoint, `submitReport` receives a transient `File` suitable for multipart transport. Legacy demo storage persists only accepted metadata, never file bytes. Default demo submission, review timing and PDF downloads remain available.

All prepared failures, sample data and reference middleware live under the removable DEV lab. Product notices and service contracts remain independent. No backup edits, commits, pushes or publication are part of this task.
