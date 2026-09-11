import { headers } from "next/headers";
import { CheckCircle2, XCircle } from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { ChangePasswordForm } from "@/components/forms/change-password-form";

const actionLabels: Record<string, string> = {
  "login.success": "Signed in",
  "login.failed": "Failed sign-in attempt",
  "login.locked": "Account locked after repeated failures",
  "login.blocked_locked": "Sign-in blocked (account locked)",
  "logout": "Signed out",
  "password_change.success": "Password changed",
  "password_change.failed": "Failed password change attempt",
  "register.success": "Account created",
};

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default async function SecurityPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const events = await prisma.auditLog.findMany({
    where: { actorId: session!.user.id, category: { in: ["AUTH", "SECURITY"] } },
    orderBy: { timestamp: "desc" },
    take: 15,
  });

  return (
    <div className="space-y-8">
      <h1 className="font-serif text-3xl font-semibold text-navy-950">Security</h1>

      <Card>
        <p className="font-semibold text-navy-950">Change password</p>
        <p className="mt-1 text-sm text-navy-500">
          Passwords are hashed with Argon2i and never stored or logged in plain text.
        </p>
        <div className="mt-5">
          <ChangePasswordForm />
        </div>
      </Card>

      <Card>
        <p className="font-semibold text-navy-950">Recent account activity</p>
        <p className="mt-1 text-sm text-navy-500">
          A security audit log of sign-ins and account changes tied to your account.
        </p>
        {events.length === 0 ? (
          <p className="mt-4 text-sm text-navy-500">No recent activity.</p>
        ) : (
          <ul className="mt-4 divide-y divide-navy-100">
            {events.map((e) => (
              <li key={e.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                <div className="flex items-center gap-2.5">
                  {e.status === "SUCCESS" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-brand-600" />
                  ) : (
                    <XCircle className="h-4 w-4 shrink-0 text-red-500" />
                  )}
                  <span className="text-navy-800">{actionLabels[e.action] ?? e.action}</span>
                </div>
                <span className="whitespace-nowrap text-xs text-navy-400">{formatDate(e.timestamp)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
