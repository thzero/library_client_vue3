# Security policy

## Supported versions

| Version | Supported |
|---|---|
| 0.19.x | Yes |
| Older | No |

Only the latest minor release receives security fixes. Upgrade before reporting.

## Reporting a vulnerability

Do not open a public issue for a security problem.

Report it privately through [GitHub security advisories](https://github.com/thzero/library_client_vue3/security/advisories/new). Include:

- the version of `@thzero/library_client_vue3` affected
- a description of the problem and its impact
- steps or code to reproduce it

You should get an acknowledgment within 7 days. Once a fix is released the advisory is published with credit to the reporter, unless you ask otherwise.

## Deployment notes

- vue-i18n has `escapeParameter` and `escapeParameterHtml` on. Pass `{ escapeParameter: false }` only where the output is plain text, never where it reaches `v-html`.
- Markdown is rendered through `library_client`'s `MarkupParserService.render`, which sanitizes it with DOMPurify. Pass rendered markdown to `v-html` only through `render`, never straight from `marked`.
- Pass server or user supplied link targets through `safeUrl` and HTML through `sanitizeHtml` before binding them.
- The `_config/vite.config.js` template bundles `_CONFIG` for the browser. Put only public values in it, never secrets.
- Boot errors only redirect to same origin urls.
- Client side role and claim checks only decide what the UI shows. The server must authorize every request on its own.
