import type { Metadata } from "next";
import { Fingerprint, KeyRound, Lock, ScrollText, ShieldAlert, ShieldCheck } from "lucide-react";
import { FadeIn } from "@/components/reactbits/fade-in";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Security",
  description: `How ${siteConfig.name} protects client data — encryption, authentication, and auditing.`,
};

const measures = [
  {
    icon: KeyRound,
    title: "Argon2i password hashing",
    body: "Client passwords are hashed with Argon2i, the side-channel-resistant Argon2 variant, tuned to OWASP-recommended memory and time cost — never stored or logged in plain text.",
  },
  {
    icon: Lock,
    title: "End-to-end encrypted SSNs",
    body: "When a Social Security Number is provided on a life insurance quote, it's encrypted in your browser with RSA-OAEP before it's ever sent — our server only receives ciphertext it decrypts with a private key that never touches the network.",
  },
  {
    icon: ShieldCheck,
    title: "Encryption at rest & in transit",
    body: "Sensitive fields are encrypted at rest with AES-256-GCM, and every connection to this site is encrypted with TLS.",
  },
  {
    icon: Fingerprint,
    title: "Account lockout protection",
    body: "Repeated failed sign-in attempts temporarily lock an account, blunting automated password-guessing attacks.",
  },
  {
    icon: ScrollText,
    title: "Security auditing",
    body: "Sign-ins, password changes, form submissions, and account access are recorded in a tamper-resistant audit trail, reviewable by you in your Security dashboard.",
  },
  {
    icon: ShieldAlert,
    title: "Hardened forms",
    body: "Every public form validates input server-side, sanitizes free text, rate-limits submissions, and uses honeypot and timing checks to filter out bots.",
  },
];

export default function SecurityPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <FadeIn>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Security</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy-950">
          How we protect your information
        </h1>
        <p className="mt-4 max-w-2xl text-navy-600">
          Insurance means trusting us with sensitive personal and financial details. Here&apos;s exactly
          how we protect it.
        </p>
      </FadeIn>

      <div className="mt-14 grid gap-6 sm:grid-cols-2">
        {measures.map((m, i) => (
          <FadeIn key={m.title} delay={i * 0.05}>
            <div className="rounded-2xl border border-navy-100 p-6">
              <m.icon className="h-6 w-6 text-brand-600" />
              <h2 className="mt-4 font-serif text-lg font-semibold text-navy-950">{m.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-navy-600">{m.body}</p>
            </div>
          </FadeIn>
        ))}
      </div>

      <FadeIn delay={0.2}>
        <p className="mt-14 text-sm text-navy-500">
          Found a security issue? Please report it responsibly to {siteConfig.email} — we take
          every report seriously.
        </p>
      </FadeIn>
    </div>
  );
}
