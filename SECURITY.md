# Security Policy

## Scope

This is a static, client-side teaching playground published to GitHub Pages. It
has no backend, no accounts, no authentication and no user data: everything runs
in your browser. What it persists stays there, in `localStorage`: the saved game
(`signals-cuaderno`), the sound, pause and radio settings, and a cart demo's
quantities. The published site counts visits with GoatCounter's image pixel (the
route and the referrer; no cookies and no third-party script), and through the
same pixel how far players get in the journey (the milestone and a range of
minutes; nothing that tells one player from another, see ADR 0034). Whoever
answered how much they knew about signals, when the opening notice asked it
(until 2026-12-18, ADR 0037), still sends that answer along. The same events say
which journey pages are reached and solved, which hints are opened, how many
minutes the tab stays visible and whether a saved game is picked up; nothing new
is stored in the browser, and a single visit is followed only through
GoatCounter's own server-side session (ADR 0035). When it rains on `/music`,
the browser also streams one music file from a Cloudflare R2 bucket. Every page
asks Google Fonts for its typefaces, so Google sees the visitor's address and
browser. That keeps
the realistic attack surface small, and worth being explicit about rather than
implying more than there is.

What is still worth reporting:

- A dependency vulnerability that reaches the shipped bundle.
- Anything that lets page content execute code it should not (for example, a
  demo that renders user-controlled input as markup).
- A supply-chain problem in the build or release workflows.

## Supported versions

Only the current `master`, which is what the published site serves. There are no
released versions to back-port to.

## Reporting

Please report privately through GitHub's
[security advisories](https://github.com/damiansire/angular-signals-adventure/security/advisories/new)
rather than opening a public issue.

Expect an acknowledgement within a few days. This is a personal project
maintained in spare time, so please size your expectations accordingly: there is
no on-call rotation behind it.
