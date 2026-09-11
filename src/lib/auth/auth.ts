import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "@better-auth/prisma-adapter";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/security/password";

const isProd = process.env.NODE_ENV === "production";

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  secret: process.env.BETTER_AUTH_SECRET,
  database: prismaAdapter(prisma, { provider: "sqlite" }),

  emailAndPassword: {
    enabled: true,
    // We drive sign-up/sign-in through our own server actions (see
    // src/server/actions/auth.ts) so we can layer rate limiting, lockout,
    // and audit logging around better-auth's core — so auto sign-in here
    // would just be bypassed anyway.
    autoSignIn: false,
    minPasswordLength: 12,
    maxPasswordLength: 128,
    // Argon2i password hashing (see src/lib/security/password.ts) in place
    // of better-auth's default scrypt implementation.
    password: {
      hash: hashPassword,
      verify: ({ hash, password }) => verifyPassword(hash, password),
    },
  },

  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "CLIENT", input: false },
      phone: { type: "string", required: false },
      twoFactorEnabled: { type: "boolean", defaultValue: false, input: false },
      failedLoginCount: { type: "number", defaultValue: 0, input: false },
      lockedUntil: { type: "date", required: false, input: false },
      lastLoginAt: { type: "date", required: false, input: false },
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh once/day of activity
    cookieCache: { enabled: true, maxAge: 60 * 5 },
  },

  advanced: {
    useSecureCookies: isProd,
    cookiePrefix: "sgi",
  },

  rateLimit: {
    enabled: true,
    window: 60,
    max: 30,
  },

  trustedOrigins: [process.env.BETTER_AUTH_URL ?? "http://localhost:3000"],

  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
