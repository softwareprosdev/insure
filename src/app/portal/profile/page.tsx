import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { Card } from "@/components/ui/card";

export default async function ProfilePage() {
  const session = (await auth.api.getSession({ headers: await headers() }))!;
  const user = session.user as typeof session.user & { phone?: string | null; role?: string };

  return (
    <div className="space-y-6">
      <h1 className="font-serif text-3xl font-semibold text-navy-950">Profile</h1>

      <Card>
        <dl className="grid gap-5 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">Full name</dt>
            <dd className="mt-1 text-sm text-navy-900">{user.name}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">Email</dt>
            <dd className="mt-1 text-sm text-navy-900">{user.email}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">Phone</dt>
            <dd className="mt-1 text-sm text-navy-900">{user.phone || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-navy-400">Account type</dt>
            <dd className="mt-1 text-sm text-navy-900">{user.role ?? "CLIENT"}</dd>
          </div>
        </dl>
      </Card>

      <Card>
        <p className="font-semibold text-navy-950">Need to update your info?</p>
        <p className="mt-1 text-sm text-navy-600">
          For now, contact your agent to update your name, phone, or email on file — this keeps a
          human in the loop for any change tied to active policies.
        </p>
      </Card>
    </div>
  );
}
