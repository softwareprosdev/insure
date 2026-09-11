import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/forms/login-form";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Client Login",
  description: `Sign in to your secure ${siteConfig.name} client portal.`,
};

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-20 sm:px-6">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy-950 text-gold-400">
          <ShieldCheck className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-navy-950">Client Portal</h1>
        <p className="mt-2 text-sm text-navy-600">Sign in to view your policies and documents.</p>
      </div>

      <div className="mt-8 rounded-2xl border border-navy-100 bg-white p-8 shadow-sm shadow-navy-900/5">
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>

      <p className="mt-6 text-center text-sm text-navy-600">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-brand-600 hover:text-brand-700">
          Create one
        </Link>
      </p>
    </div>
  );
}
