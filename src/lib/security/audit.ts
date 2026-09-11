import "server-only";
import { prisma } from "@/lib/db";
import { hashIp } from "@/lib/security/crypto";

export type AuditCategory = "AUTH" | "FORM" | "DATA" | "ADMIN" | "SECURITY";
export type AuditStatus = "SUCCESS" | "FAILURE";

export type AuditEvent = {
  action: string;
  category: AuditCategory;
  status: AuditStatus;
  actorId?: string | null;
  actorEmail?: string | null;
  ip?: string | null;
  userAgent?: string | null;
  targetType?: string | null;
  targetId?: string | null;
  /** Never put raw PII here (SSNs, passwords, etc.) — audit rows are long-lived. */
  metadata?: Record<string, unknown>;
};

/**
 * Records a tamper-evident-by-append-only audit trail entry. Failures to
 * write an audit row are logged but never thrown — auditing must not be
 * able to take down the feature it's observing.
 */
export async function audit(event: AuditEvent): Promise<void> {
  try {
    await prisma.auditLog.create({
      data: {
        action: event.action,
        category: event.category,
        status: event.status,
        actorId: event.actorId ?? null,
        actorEmail: event.actorEmail ?? null,
        ipHash: event.ip ? hashIp(event.ip) : null,
        userAgent: event.userAgent?.slice(0, 512) ?? null,
        targetType: event.targetType ?? null,
        targetId: event.targetId ?? null,
        metadata: event.metadata ? JSON.stringify(event.metadata) : null,
      },
    });
  } catch (err) {
    console.error("[audit] failed to write audit log entry", event.action, err);
  }
}
