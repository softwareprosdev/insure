# Security architecture

This document describes how Sam Greenfield Insurance's site protects client
data. It's also summarized in plain language for visitors at `/security`.

## Authentication

- Sessions and credential accounts are managed by [Better Auth](https://www.better-auth.com/),
  backed by Prisma (`src/lib/auth/auth.ts`).
- **Password hashing is Argon2i** (`src/lib/security/password.ts`, via
  `@node-rs/argon2`), tuned to `m=12288 KiB, t=3, p=1` — above OWASP's
  minimum recommendation for the Argon2i variant. Argon2i is wired in as
  Better Auth's `emailAndPassword.password.hash`/`verify` in place of its
  default hasher.
- Registration and login run through our own server actions
  (`src/server/actions/auth.ts`) rather than calling Better Auth's client
  SDK directly, so we can layer:
  - **Rate limiting** per IP (`src/lib/security/rate-limit.ts`)
  - **Account lockout**: 5 failed sign-ins locks the account for 15 minutes
  - **Audit logging** of every attempt, success or failure
  - Generic "Invalid email or password" errors on both wrong-password and
    unknown-email cases, to avoid leaking which emails are registered
- Session cookies are `httpOnly`, `sameSite`, and marked `secure` in
  production (Better Auth defaults, `src/lib/auth/auth.ts`).
- `/portal` and `/admin` are gated twice: an optimistic cookie-presence
  check in `src/middleware.ts` (fast UX redirect) and an authoritative
  `auth.api.getSession()` call in the actual layout/page (the real
  boundary).

## Encryption

### In transit

All traffic is served over HTTPS/TLS in production (enforced via
`Strict-Transport-Security` in `next.config.ts`).

### At rest

Sensitive fields (currently: SSNs on life-insurance quotes) are encrypted
at rest with **AES-256-GCM**, keyed by `FIELD_ENCRYPTION_KEY`
(`src/lib/security/crypto.ts#encryptField` / `#decryptField`). Each value
gets a fresh random IV; ciphertext, IV, and auth tag are stored together as
a small JSON envelope.

### End-to-end (client → server) for the SSN field

The SSN field on the life-insurance quote form is the one place this site
collects data sensitive enough to warrant genuine end-to-end encryption —
encrypted before it ever leaves the browser, not just over an HTTPS
connection:

1. The server exposes an RSA-OAEP **public** key to the browser
   (`NEXT_PUBLIC_RSA_PUBLIC_KEY_B64` → `src/lib/security/public-key.ts`).
2. The browser encrypts the SSN with that public key using the Web Crypto
   API before the form ever submits (`src/lib/security/client-encrypt.ts`).
   The plaintext SSN never appears in a network request body, a proxy log,
   or browser devtools' network tab.
3. The server decrypts it with the matching **private** key — which lives
   only in `RSA_PRIVATE_KEY_B64` on the server and is never sent to the
   client — inside the quote-submission server action
   (`src/server/actions/forms.ts` → `decryptSsnFromClient`).
4. The recovered plaintext is immediately re-wrapped with the AES-256-GCM
   field encryption above for storage, so the RSA private key is only ever
   needed at the moment of submission, not to read stored data later.

Rotate the RSA keypair (`openssl genrsa` / `openssl rsa -pubout`, see
README) independently of the AES field-encryption key.

## Form security

Both public forms (`/contact`, `/quote`) and account forms
(`/login`, `/register`, change-password) share:

- **Zod schemas** (`src/lib/validation/schemas.ts`) validated on both the
  client (via `@hookform/resolvers/zod`) and, authoritatively, again on the
  server inside each server action — client-side validation is a UX
  convenience only, never trusted.
- **Honeypot field**: a visually hidden `company` input; any bot that fills
  every field trips it.
- **Timing check**: a hidden `renderedAt` timestamp rejects submissions
  faster than a human could plausibly fill the form.
- **Rate limiting** per IP per form (`src/lib/security/rate-limit.ts`).
- **Input sanitization**: free-text fields are run through DOMPurify
  (stripped to plain text) before being stored.
- **CSRF protection**: Server Actions get Next.js's built-in same-origin
  POST protection; the (few) plain route handlers add an explicit
  `Origin`/`Host` check (`src/lib/security/request.ts#isTrustedOrigin`).

## Content Security Policy

CSP is generated **per-request** in `src/middleware.ts` with a fresh nonce,
rather than as a static header in `next.config.ts`. This is deliberate:
Next.js injects inline `<script>` tags for hydration and RSC streaming, so a
strict `script-src 'self'` with no `'unsafe-inline'` would silently break
all client-side JavaScript unless those scripts carry a matching nonce.
The middleware puts the nonce on both the request (`x-nonce`, which Next
reads to nonce its own injected scripts) and the response's
`Content-Security-Policy` header (`script-src 'self' 'nonce-...' 'strict-dynamic'`).
No third-party scripts are loaded, and fonts are self-hosted at build time
via `next/font/google`, so the policy needs no external script/font
allowances.

## Auditing

Every authentication event, form submission, and security-relevant action
is recorded in an append-only `AuditLog` table
(`src/lib/security/audit.ts`, `prisma/schema.prisma`):

- `AUTH`: login success/failure, lockouts, registration, logout,
  password changes
- `FORM`: contact and quote submissions
- `SECURITY`: rate-limit hits, honeypot/bot rejections, blocked
  SSN-decryption failures
- Each row stores a **hashed** IP address (never raw — `hashIp()` in
  `src/lib/security/crypto.ts`), user agent, and a `metadata` JSON blob
  that never contains raw PII.
- Clients can see their own account's recent activity at
  `/portal/security`.

## Reporting a vulnerability

Please report security issues responsibly by emailing the address listed
on `/security` rather than filing a public issue.
