"use server";

import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth/auth";
import { audit } from "@/lib/security/audit";
import { rateLimit, RateLimits } from "@/lib/security/rate-limit";
import { getClientIp, getUserAgent } from "@/lib/security/request";
import { changePasswordSchema } from "@/lib/validation/schemas";
import type { ActionResult } from "@/server/actions/auth";

export async function changePasswordAction(input: unknown): Promise<ActionResult> {
  const requestHeaders = await headers();
  const ip = await getClientIp();
  const userAgent = await getUserAgent();

  const session = await auth.api.getSession({ headers: requestHeaders });
  if (!session) {
    return { ok: false, message: "You must be signed in." };
  }

  const limited = rateLimit(
    `change-password:${session.user.id}`,
    RateLimits.passwordReset.limit,
    RateLimits.passwordReset.windowMs,
  );
  if (!limited.success) {
    await audit({
      action: "password_change.rate_limited",
      category: "SECURITY",
      status: "FAILURE",
      actorId: session.user.id,
      ip,
      userAgent,
    });
    return { ok: false, message: "Too many attempts. Please try again later." };
  }

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the errors below.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  try {
    await auth.api.changePassword({
      headers: requestHeaders,
      body: {
        currentPassword: data.currentPassword,
        newPassword: data.newPassword,
        revokeOtherSessions: true,
      },
    });
  } catch (err) {
    await audit({
      action: "password_change.failed",
      category: "SECURITY",
      status: "FAILURE",
      actorId: session.user.id,
      actorEmail: session.user.email,
      ip,
      userAgent,
      metadata: { reason: err instanceof APIError ? err.body?.message : "unknown" },
    });
    return { ok: false, message: "Current password is incorrect." };
  }

  await audit({
    action: "password_change.success",
    category: "SECURITY",
    status: "SUCCESS",
    actorId: session.user.id,
    actorEmail: session.user.email,
    ip,
    userAgent,
  });

  return { ok: true };
}
