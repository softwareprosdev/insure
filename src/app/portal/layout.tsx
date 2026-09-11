import { redirect } from "next/navigation";
import { headers } from "next/headers";
import Link from "next/link";
import { FileText, LayoutDashboard, ShieldCheck, User } from "lucide-react";
import { auth } from "@/lib/auth/auth";
import { SignOutButton } from "@/components/portal/sign-out-button";

const navItems = [
  { href: "/portal", label: "Dashboard", icon: LayoutDashboard },
  { href: "/portal/policies", label: "Policies", icon: ShieldCheck },
  { href: "/portal/documents", label: "Documents", icon: FileText },
  { href: "/portal/security", label: "Security", icon: ShieldCheck },
  { href: "/portal/profile", label: "Profile", icon: User },
];

export default async function PortalLayout({ children }: LayoutProps<"/portal">) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login?redirect=/portal");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[16rem_1fr]">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-sm shadow-navy-900/5">
            <p className="text-xs font-semibold uppercase tracking-wide text-navy-400">
              Signed in as
            </p>
            <p className="mt-1 truncate font-medium text-navy-950">{session.user.name}</p>
            <p className="truncate text-xs text-navy-500">{session.user.email}</p>
          </div>

          <nav className="mt-4 space-y-1 rounded-2xl border border-navy-100 bg-white p-2 shadow-sm shadow-navy-900/5">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-navy-700 hover:bg-navy-50"
              >
                <item.icon className="h-4 w-4 text-navy-400" />
                {item.label}
              </Link>
            ))}
            <div className="px-1 pt-1">
              <SignOutButton />
            </div>
          </nav>
        </aside>

        <div>{children}</div>
      </div>
    </div>
  );
}
