# Connecting the enquiry and download forms

Set the approved HTTPS receiver in `assets/fct-config.js`. The static website has no server or database. Never put a CRM password, API secret or private token in this file.

The resource, contact and booking forms send multipart form data by POST. Resource requests include the worksheet identifier, source page, contact details and separate consent choices. The Decision Defense assessment sends JSON with its responses. Configure the receiver to accept both formats, or route both through a server-side adapter.

A Formspree project can provide a public submission endpoint. For Netlify Forms, enable form detection and register the fields and form names before adapting submission. For Google Apps Script or a CRM, use a receiver that can return a readable HTTP response to the published origin and forward the submission server-side.

Validate input and field lengths on the receiver. Enforce rate limits, consent retention and spam filtering there. For cookie-authenticated endpoints, validate CSRF tokens and origin on the server. Parameterise any database writes. Return a successful status only when the request is accepted. Confirm delivery to the correct owner with a test enquiry.

An unconfigured endpoint displays a delivery message. A rejected request can be retried. An accepted resource request reveals the printable document and PDF. Public static download URLs are directly accessible. For restricted downloads, issue expiring links from the receiver.

Run `node tools/check-forms.js` with Playwright and Chrome configured to exercise browser-side validation and the disconnected, rejected and accepted paths.
