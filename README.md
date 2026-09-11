# Sam Greenfield Insurance

Marketing site and secure client portal for Sam Greenfield Insurance, an
independent insurance agency in Harlingen, Texas. Built with Next.js 16
(App Router), TypeScript, and Tailwind CSS v4.

## Stack

- **Next.js 16** (App Router, Turbopack, Server Actions)
- **Tailwind CSS v4** with a hand-tuned navy/gold design system
- **Prisma** + SQLite for local dev (swap `DATABASE_URL` for Postgres/MySQL in production)
- **Better Auth** for session management, with **Argon2i** password hashing
  (via `@node-rs/argon2`) plugged in as a custom hasher
- **Zod** + **react-hook-form** for client- and server-side form validation
- Hand-built animated UI components in `src/components/reactbits/`, in the
  style of [reactbits.dev](https://reactbits.dev) (copy-paste source, not an
  npm package), using `motion` (Framer Motion's successor package)

## Getting started

```bash
pnpm install
cp .env.example .env.local   # then fill in real secrets, see below
pnpm db:push                 # create the local SQLite schema
pnpm db:seed                 # seed a demo client account + sample policies
pnpm dev
```

Demo client login (from the seed script): `demo.client@example.com` /
`Demo-Client-2024!`

### Generating local secrets

```bash
# Field-level AES-256-GCM encryption key
openssl rand -base64 32

# Better Auth session secret
openssl rand -base64 32

# RSA keypair for client-side SSN encryption (see Security below)
openssl genrsa -out private.pem 4096
openssl rsa -in private.pem -pubout -out public.pem
base64 -w0 private.pem   # -> RSA_PRIVATE_KEY_B64
base64 -w0 public.pem    # -> NEXT_PUBLIC_RSA_PUBLIC_KEY_B64
```

See `.env.example` for the full list of environment variables.

## Project structure

```
src/
  app/                  routes (marketing pages, /quote, /login, /register, /portal/*)
  components/
    reactbits/           hand-built animated components (SplitText, SpotlightCard, ...)
    forms/                client-side form components (react-hook-form + zod)
    layout/               header/footer
    portal/               client-portal-only components
    ui/                    small design-system primitives
  lib/
    auth/                 Better Auth server instance + client hooks
    security/              password hashing, field encryption, audit log, rate limiting
    validation/            zod schemas shared by client + server
  server/actions/         "use server" actions (auth, quote/contact forms, account)
  generated/prisma/        generated Prisma client (gitignored)
prisma/
  schema.prisma           database schema
  seed.ts                 demo data seed script
```

## Security

See [`SECURITY.md`](./SECURITY.md) for the full write-up of the
authentication, encryption, and auditing architecture — also summarized for
visitors at `/security` on the site itself.

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint |
| `pnpm db:push` | Sync the Prisma schema to the database |
| `pnpm db:seed` | Seed demo data |
| `pnpm db:studio` | Open Prisma Studio |
