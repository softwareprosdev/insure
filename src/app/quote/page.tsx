import type { Metadata } from "next";
import { QuoteForm } from "@/components/forms/quote-form";
import { FadeIn } from "@/components/reactbits/fade-in";
import { getPublicKeyPem } from "@/lib/security/public-key";
import { siteConfig } from "@/lib/site";
import type { QuoteFormInput } from "@/lib/validation/schemas";

export const metadata: Metadata = {
  title: "Get a Free Quote",
  description: `Request a free, no-obligation insurance quote from ${siteConfig.name} in Harlingen, TX.`,
};

const VALID_TYPES = new Set(["AUTO", "HOME", "RENTERS", "LIFE", "COMMERCIAL", "FLOOD", "MOTORCYCLE", "UMBRELLA"]);

export default async function QuotePage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const defaultType = type && VALID_TYPES.has(type) ? (type as QuoteFormInput["type"]) : undefined;
  const publicKeyPem = getPublicKeyPem();

  return (
    <div className="mx-auto max-w-3xl px-4 py-20 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Get a Quote</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-navy-950">
            Free, no-obligation quote
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-navy-600">
            Tell us a bit about what you need covered — takes about three minutes. Every submission
            is protected with encryption and reviewed by a real agent, not a call center.
          </p>
        </div>
      </FadeIn>

      <FadeIn delay={0.1}>
        <div className="mt-12 rounded-2xl border border-navy-100 bg-white p-8 shadow-sm shadow-navy-900/5">
          <QuoteForm defaultType={defaultType} publicKeyPem={publicKeyPem} />
        </div>
      </FadeIn>
    </div>
  );
}
