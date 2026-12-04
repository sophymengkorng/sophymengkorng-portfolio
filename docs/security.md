# Security

A static portfolio with no logins, no forms and no secrets, so the attack
surface is small. These are the controls that exist and why. Comments in the
code tag them with their OWASP Top Ten category (`A02`, `A08`, …).

## Response headers (`next.config.ts`)

Sent on every path:

| Header | Value / purpose |
|---|---|
| `Content-Security-Policy` | see below |
| `X-Content-Type-Options` | `nosniff` |
| `X-Frame-Options` | `DENY`: the site can't be framed (clickjacking) |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | camera, microphone, geolocation, interest-cohort all off |
| `Cross-Origin-Opener-Policy` | `same-origin` |

`poweredByHeader: false` removes `X-Powered-By: Next.js`.

### CSP

```
default-src 'self'
script-src 'self' 'unsafe-inline'            (+ 'unsafe-eval' in next dev only)
style-src 'self' 'unsafe-inline'
img-src 'self' data:
font-src 'self'
connect-src 'self' <console origin>           (+ ws: in next dev for HMR)
frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'
upgrade-insecure-requests
```

- `'unsafe-inline'` scripts stay because Next inlines its own bootstrap. The
  only `dangerouslySetInnerHTML` uses are the theme boot script and the
  JSON-LD, both built at compile time with nothing from a request. Removing
  it would need a per-request nonce from middleware, which would end static
  generation for every page. If that becomes worth it: generate a nonce in
  `src/middleware.ts` and swap in `'nonce-…' 'strict-dynamic'`.
- `img-src 'self'` holds for project covers because they go through
  `next/image`, which serves them from this origin.
- `connect-src` allows the console origin only for the click beacons.

**If you add a third-party script, font, image host or API, the CSP must be
updated or the browser will block it.**

## External data

- `CONSOLE_API_URL` must be `https://` (plain http only for localhost). A bad
  value throws and fails the build rather than shipping (`config/console.ts`).
- Every URL from the console that ends up in an `href` or `src` is re-checked
  to be `http(s)` (`httpUrl()` in `modules/portfolio/api.ts`).
- The image optimizer only fetches from the console host's `/storage/**`,
  https-only outside `next dev`. Private IPs are only allowed in `next dev`.

## Links and navigation

- Every external link has `rel="noopener noreferrer"`, so the opened page gets
  no `window.opener`.
- `pushState` URLs are built only from the `SectionId` union
  (`sectionHref`), never from a clicked element's `href`.

## JSON-LD

`serializeJsonLd` escapes `<` as `<`, so no string in the data can
close the `<script>` tag.

## Errors

`error.tsx` / `global-error.tsx` show a fixed message and at most Next's error
digest, never the error text or a stack trace.

## Env vars

`NEXT_PUBLIC_*` values are public by design (they ship to the browser). This
project has no secrets; if one is ever added, it must not have that prefix and
must never be committed. `.env*` files are git-ignored.
