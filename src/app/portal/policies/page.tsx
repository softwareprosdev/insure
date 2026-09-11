import { headers } from "next/headers";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";

function formatMoney(cents: number) {
  return (cents / 100).toLocaleString("en-US", { style: "currency", currency: "USD" });
}

function formatDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

const statusStyles: Record<string, string> = {
  ACTIVE: "bg-brand-50 text-brand-700",
  PENDING: "bg-gold-500/10 text-gold-700",
  LAPSED: "bg-navy-100 text-navy-600",
  CANCELLED: "bg-red-50 text-red-600",
};

export default async function PoliciesPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const policies = await prisma.policy.findMany({
    where: { userId: session!.user.id },
    orderBy: { effectiveDate: "desc" },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-semibold text-navy-950">Your policies</h1>
        <LinkButton href="/quote" size="sm">Request new coverage</LinkButton>
      </div>

      {policies.length === 0 ? (
        <Card className="text-center">
          <p className="text-navy-600">You don&apos;t have any policies on file yet.</p>
        </Card>
      ) : (
        <div className="grid gap-4">
          {policies.map((p) => (
            <Card key={p.id}>
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="font-serif text-lg font-semibold text-navy-950">
                    {p.type.charAt(0) + p.type.slice(1).toLowerCase()} Insurance
                  </p>
                  <p className="text-sm text-navy-500">Carrier: {p.carrier}</p>
                  <p className="text-sm text-navy-500">Policy #{p.policyNumber}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[p.status]}`}>
                  {p.status}
                </span>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4 border-t border-navy-100 pt-4 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-navy-400">Premium</p>
                  <p className="font-medium text-navy-900">{formatMoney(p.premiumCents)}/yr</p>
                </div>
                <div>
                  <p className="text-navy-400">Effective</p>
                  <p className="font-medium text-navy-900">{formatDate(p.effectiveDate)}</p>
                </div>
                <div>
                  <p className="text-navy-400">Expires</p>
                  <p className="font-medium text-navy-900">{formatDate(p.expirationDate)}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
