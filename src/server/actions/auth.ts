"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db";
import { audit } from "@/lib/security/audit";
import { rateLimit, RateLimits } from "@/lib/security/rate-limit";
import { getClientIp, getUserAgent } from "@/lib/security/request";
import { assertHumanTiming, loginSchema, registerSchema } from "@/lib/validation/schemas";

const LOCKOUT_THRESHOLD = 5;
const LOCKOUT_MINUTES = 15;

export type ActionResult =
  | { ok: true }
  | { ok: false; message: string; fieldErrors?: Record<string, string[]> };

export async function registerAction(input: unknown): Promise<ActionResult> {
  const ip = await getClientIp();
  const userAgent = await getUserAgent();

  const limited = rateLimit(`register:${ip}`, RateLimits.register.limit, RateLimits.register.windowMs);
  if (!limited.success) {
    await audit({ action: "register.rate_limited", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: false, message: "Too many attempts. Please try again in a few minutes." };
  }

  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the errors below.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  if (data.company) {
    await audit({ action: "register.honeypot", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: false, message: "Something went wrong. Please try again." };
  }
  if (!assertHumanTiming(data.renderedAt)) {
    await audit({ action: "register.timing_reject", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: false, message: "Please try again." };
  }

  try {
    await auth.api.signUpEmail({
      body: { name: data.name, email: data.email, password: data.password },
    });
  } catch (err) {
    if (err instanceof APIError) {
      await audit({
        action: "register.failed",
        category: "AUTH",
        status: "FAILURE",
        actorEmail: data.email,
        ip,
        userAgent,
        metadata: { reason: err.body?.message ?? err.message },
      });
      if (err.status === "UNPROCESSABLE_ENTITY" || err.status === "BAD_REQUEST") {
        return { ok: false, message: "An account with that email may already exist." };
      }
      return { ok: false, message: "We couldn't create your account. Please try again." };
    }
    throw err;
  }

  await prisma.user.update({
    where: { email: data.email },
    data: { phone: data.phone },
  });

  await audit({
    action: "register.success",
    category: "AUTH",
    status: "SUCCESS",
    actorEmail: data.email,
    ip,
    userAgent,
  });

  return { ok: true };
}

export async function loginAction(input: unknown): Promise<ActionResult> {
  const ip = await getClientIp();
  const userAgent = await getUserAgent();

  const limited = rateLimit(`login:${ip}`, RateLimits.login.limit, RateLimits.login.windowMs);
  if (!limited.success) {
    await audit({ action: "login.rate_limited", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: false, message: "Too many attempts. Please wait a minute and try again." };
  }

  const parsed = loginSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the errors below.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  if (data.company) {
    await audit({ action: "login.honeypot", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: false, message: "Invalid email or password." };
  }

  const existing = await prisma.user.findUnique({ where: { email: data.email } });

  if (existing?.lockedUntil && existing.lockedUntil > new Date()) {
    await audit({
      action: "login.blocked_locked",
      category: "SECURITY",
      status: "FAILURE",
      actorId: existing.id,
      actorEmail: data.email,
      ip,
      userAgent,
    });
    return { ok: false, message: "This account is temporarily locked due to repeated failed sign-ins. Try again later." };
  }

  try {
    await auth.api.signInEmail({
      body: { email: data.email, password: data.password },
    });
  } catch {
    if (existing) {
      const nextCount = existing.failedLoginCount + 1;
      const lock = nextCount >= LOCKOUT_THRESHOLD;
      await prisma.user.update({
        where: { id: existing.id },
        data: {
          failedLoginCount: lock ? 0 : nextCount,
          lockedUntil: lock ? new Date(Date.now() + LOCKOUT_MINUTES * 60_000) : null,
        },
      });
      await audit({
        action: lock ? "login.locked" : "login.failed",
        category: "AUTH",
        status: "FAILURE",
        actorId: existing.id,
        actorEmail: data.email,
        ip,
        userAgent,
        metadata: { attempt: nextCount },
      });
    } else {
      await audit({ action: "login.failed_unknown_user", category: "AUTH", status: "FAILURE", ip, userAgent });
    }
    return { ok: false, message: "Invalid email or password." };
  }

  await prisma.user.update({
    where: { id: existing!.id },
    data: { failedLoginCount: 0, lockedUntil: null, lastLoginAt: new Date() },
  });

  await audit({
    action: "login.success",
    category: "AUTH",
    status: "SUCCESS",
    actorId: existing!.id,
    actorEmail: data.email,
    ip,
    userAgent,
  });

  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  const ip = await getClientIp();
  const userAgent = await getUserAgent();
  const requestHeaders = await headers();
  const session = await auth.api.getSession({ headers: requestHeaders });

  await auth.api.signOut({ headers: requestHeaders });

  await audit({
    action: "logout",
    category: "AUTH",
    status: "SUCCESS",
    actorId: session?.user.id,
    actorEmail: session?.user.email,
    ip,
    userAgent,
  });
}
