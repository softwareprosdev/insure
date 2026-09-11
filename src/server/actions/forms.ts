"use server";

import DOMPurify from "isomorphic-dompurify";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db";
import { decryptSsnFromClient, encryptField, hashIp } from "@/lib/security/crypto";
import { audit } from "@/lib/security/audit";
import { rateLimit, RateLimits } from "@/lib/security/rate-limit";
import { getClientIp, getUserAgent } from "@/lib/security/request";
import { assertHumanTiming, contactFormSchema, quoteFormSchema } from "@/lib/validation/schemas";
import { headers } from "next/headers";
import type { ActionResult } from "@/server/actions/auth";

function sanitize(input: string): string {
  return DOMPurify.sanitize(input, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}

export async function submitContactForm(input: unknown): Promise<ActionResult> {
  const ip = await getClientIp();
  const userAgent = await getUserAgent();

  const limited = rateLimit(`contact:${ip}`, RateLimits.contactForm.limit, RateLimits.contactForm.windowMs);
  if (!limited.success) {
    await audit({ action: "contact.rate_limited", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: false, message: "Too many submissions. Please try again shortly." };
  }

  const parsed = contactFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the errors below.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  if (data.company || !assertHumanTiming(data.renderedAt)) {
    await audit({ action: "contact.bot_rejected", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: true }; // pretend success to not tip off bots
  }

  await prisma.contactMessage.create({
    data: {
      name: sanitize(data.name),
      email: data.email,
      phone: data.phone || null,
      subject: sanitize(data.subject),
      message: sanitize(data.message),
      ipHash: hashIp(ip),
      userAgent,
    },
  });

  await audit({
    action: "contact.submitted",
    category: "FORM",
    status: "SUCCESS",
    actorEmail: data.email,
    ip,
    userAgent,
  });

  return { ok: true };
}

export async function submitQuoteForm(input: unknown): Promise<ActionResult> {
  const ip = await getClientIp();
  const userAgent = await getUserAgent();

  const limited = rateLimit(`quote:${ip}`, RateLimits.quoteForm.limit, RateLimits.quoteForm.windowMs);
  if (!limited.success) {
    await audit({ action: "quote.rate_limited", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: false, message: "Too many submissions. Please try again shortly." };
  }

  const parsed = quoteFormSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the errors below.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  if (data.company || !assertHumanTiming(data.renderedAt)) {
    await audit({ action: "quote.bot_rejected", category: "SECURITY", status: "FAILURE", ip, userAgent });
    return { ok: true };
  }

  let ssnEnvelope: string | null = null;
  if (data.ssnCiphertext) {
    try {
      const ssn = decryptSsnFromClient(data.ssnCiphertext);
      if (!/^\d{9}$/.test(ssn.replace(/\D/g, ""))) {
        throw new Error("invalid SSN format");
      }
      ssnEnvelope = encryptField(ssn);
    } catch (err) {
      await audit({
        action: "quote.ssn_decrypt_failed",
        category: "SECURITY",
        status: "FAILURE",
        ip,
        userAgent,
        metadata: { reason: err instanceof Error ? err.message : "unknown" },
      });
      return { ok: false, message: "We couldn't process your submission securely. Please try again." };
    }
  }

  const session = await auth.api.getSession({ headers: await headers() }).catch(() => null);

  const sanitizedDetails: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(data.details)) {
    sanitizedDetails[key] = typeof value === "string" ? sanitize(value) : value;
  }

  const quote = await prisma.quote.create({
    data: {
      userId: session?.user.id ?? null,
      type: data.type,
      firstName: sanitize(data.firstName),
      lastName: sanitize(data.lastName),
      email: data.email,
      phone: data.phone,
      zipCode: data.zipCode,
      details: JSON.stringify(sanitizedDetails),
      ssnEnvelope,
      ipHash: hashIp(ip),
      userAgent,
    },
  });

  await audit({
    action: "quote.submitted",
    category: "FORM",
    status: "SUCCESS",
    actorId: session?.user.id,
    actorEmail: data.email,
    ip,
    userAgent,
    targetType: "Quote",
    targetId: quote.id,
    metadata: { type: data.type, includedSsn: Boolean(ssnEnvelope) },
  });

  return { ok: true };
}
