import type { Metadata } from "next";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${siteConfig.name} collects, uses, and protects your information.`,
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <h1 className="font-serif text-4xl font-semibold text-navy-950">Privacy Policy</h1>
      <p className="mt-2 text-sm text-navy-500">Last updated {new Date().getFullYear()}</p>

      <div className="prose prose-navy mt-10 max-w-none space-y-6 text-navy-700">
        <p>
          {siteConfig.name} (&quot;we&quot;, &quot;us&quot;) collects the information you provide through our contact
          form, quote requests, and client portal — including your name, contact details, ZIP code,
          and, for certain life insurance quotes, an optionally provided Social Security Number.
        </p>
        <h2 className="font-serif text-xl font-semibold text-navy-950">How we protect your data</h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Account passwords are hashed with Argon2i and are never stored or logged in plain text.</li>
          <li>Highly sensitive fields (like SSNs) are encrypted in your browser before submission using RSA-OAEP, so our servers only ever receive ciphertext.</li>
          <li>All sensitive data is encrypted at rest with AES-256-GCM.</li>
          <li>All traffic is encrypted in transit via HTTPS/TLS.</li>
          <li>Access to client accounts and data is logged in a security audit trail.</li>
          <li>Repeated failed sign-in attempts temporarily lock an account to prevent brute-force attacks.</li>
        </ul>
        <h2 className="font-serif text-xl font-semibold text-navy-950">How we use your information</h2>
        <p>
          We use the information you provide to prepare insurance quotes, service your policies,
          respond to inquiries, and comply with legal and regulatory obligations. We do not sell
          your personal information.
        </p>
        <h2 className="font-serif text-xl font-semibold text-navy-950">Your choices</h2>
        <p>
          You can request access to, correction of, or deletion of your personal information by
          contacting us at {siteConfig.email}.
        </p>
      </div>
    </div>
  );
}
