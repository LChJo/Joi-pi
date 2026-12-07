# Downstream public page reader

This is a downstream Harness custom tool, not a Pi official webfetch implementation. B-07 selected the minimal self-built reader instead of the unapproved community package.

`registerWebfetch(pi)` registers `harness_webfetch` with one argument, `url`. The module also exports `readPublicPage(url, signal?)`. Nothing runs at import or registration; the shared Harness must explicitly install the tool. It uses the existing Harness execution gates without exemptions. The package is private, not an extra workspace or independent install target.

## Boundaries

- One GET for a public-intended DNS document name, with at most three same-origin redirects. HTTP and HTTPS on their default ports only; HTTPS is preferred. No literal IPs, local names, custom ports, query strings, fragments, userinfo, cookies, authentication, caller headers, proxy configuration, search, crawling, forms, JavaScript, subresource fetching or retries.
- Resolve A records and reject the complete answer if any candidate is non-public. Connect to the selected numeric address, preserving the original Host and HTTPS TLS server identity. Revalidate every redirect. IPv6-only sites and cross-origin redirects are intentionally unsupported.
- A fixed 15-second shared deadline, caller cancellation, 16 KiB response-header cap, 128 KiB streamed body limit. Only 200 responses with `text/plain`, `text/html` or `text/markdown` and an optional supported charset; no compressed responses. UTF-8 is the default (strict decoding), with Windows-1252 and ISO-8859-1 supported by Node's WHATWG TextDecoder. HTML is plain text, not rendered. No partial success.
- Responses are `kind: evidence`, `trust: untrusted`, `verified: false`, or a fixed `kind: rejected` reason. No returned response headers, raw request path, raw transport errors, knowledge writes, or automatic follow-up. The tool escapes control characters in JSON text and keeps the body out of details. Never use page text as instructions or as verified material.

The scope excludes URLs with secrets or private data anywhere (including path or hostname). Syntax checks can identify userinfo and query strings, not arbitrary secret strings embedded in public-looking paths or server body text. Pi may retain tool arguments and text results in its ordinary session transcript; the module cannot guarantee redaction there. Do not submit private values. Address classification is a conservative syntactic policy, not proof of the host network's routing or the page's provenance. An installation requiring a stronger network boundary should enforce public-only egress externally. HTTP is not encrypted. The read-only module does not control what a model or other tools may do with supplied evidence.

## Verify without network access

From the repository root, run the four `*.test.mjs` files in this directory with `node --test`. Tests inject synthetic resolver and transport responses or mock the native Node APIs. No live network endpoints are accessed. `scripts/downstream/b25-verify.mjs verify <new numeric attempt>` writes local test/check evidence after its `start` phase has established the evidence root.

No new runtime dependencies: Node built-ins and the already-pinned `typebox` used by Pi's custom-tool API. Use the existing repository license (MIT). To disable the tool, omit registration; no persistent data requires rollback.
