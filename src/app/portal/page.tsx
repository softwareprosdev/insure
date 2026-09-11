import Link from "next/link";
import { headers } from "next/headers";
import { ArrowRight, FileText, ShieldCheck } from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/db";
import { Card } from "@/components/ui/card";
import { LinkButton } from "@/components/ui/button";

export default async function PortalDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() });
  const userId = session!.user.id;

  const [policyCount, documentCount, activePolicies] = await Promise.all([
    prisma.policy.count({ where: { userId } }),
    prisma.document.count({ where: { userId } }),
    prisma.policy.findMany({ where: { userId, status: "ACTIVE" }, take: 3, orderBy: { effectiveDate: "desc" } }),
  ]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-navy-950">
          Welcome back, {session!.user.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-navy-600">Here&apos;s a snapshot of your account.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-navy-500">Active policies</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-navy-950">{policyCount}</p>
            </div>
            <ShieldCheck className="h-8 w-8 text-brand-500" />
          </div>
          <Link href="/portal/policies" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View policies <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-navy-500">Documents on file</p>
              <p className="mt-1 font-serif text-3xl font-semibold text-navy-950">{documentCount}</p>
            </div>
            <FileText className="h-8 w-8 text-brand-500" />
          </div>
          <Link href="/portal/documents" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View documents <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </Card>
      </div>

      {activePolicies.length === 0 ? (
        <Card className="text-center">
          <p className="font-serif text-lg font-semibold text-navy-950">No policies yet</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-navy-600">
            Once an agent binds a policy for you, it&apos;ll show up here — along with your documents.
          </p>
          <LinkButton href="/quote" className="mt-5">
            Request a Quote
          </LinkButton>
        </Card>
      ) : (
        <Card>
          <p className="font-semibold text-navy-950">Recent policies</p>
          <ul className="mt-4 divide-y divide-navy-100">
            {activePolicies.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <p className="font-medium text-navy-900">{p.type} — {p.carrier}</p>
                  <p className="text-navy-500">#{p.policyNumber}</p>
                </div>
                <span className="rounded-full bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
                  {p.status}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
