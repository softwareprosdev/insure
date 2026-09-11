import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { RegisterForm } from "@/components/forms/register-form";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Create Your Account",
  description: `Create a secure client account with ${siteConfig.name}.`,
};

export default function RegisterPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-20 sm:px-6">
      <div className="text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-navy-950 text-gold-400">
          <Lock className="h-6 w-6" />
        </span>
        <h1 className="mt-4 font-serif text-3xl font-semibold text-navy-950">Create your account</h1>
        <p className="mt-2 text-sm text-navy-600">
          Passwords are hashed with Argon2i and never stored in plain text.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-navy-100 bg-white p-8 shadow-sm shadow-navy-900/5">
        <RegisterForm />
      </div>

      <p className="mt-6 text-center text-sm text-navy-600">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </div>
  );
}
