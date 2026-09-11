import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import { FadeIn } from "@/components/reactbits/fade-in";
import { LinkButton } from "@/components/ui/button";
import { getService, services, siteConfig } from "@/lib/site";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) return {};
  return {
    title: service.name,
    description: `${service.summary} — ${siteConfig.name} in Harlingen, TX.`,
  };
}

export default async function ServiceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = getService(slug);
  if (!service) notFound();

  return (
    <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <FadeIn>
        <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Services</p>
        <h1 className="mt-2 font-serif text-4xl font-semibold text-navy-950">{service.name}</h1>
        <p className="mt-4 max-w-2xl text-lg text-navy-600">{service.description}</p>
      </FadeIn>

      <div className="mt-12 grid gap-10 lg:grid-cols-5">
        <FadeIn delay={0.1} className="lg:col-span-3">
          <div className="rounded-2xl border border-navy-100 bg-white p-8 shadow-sm shadow-navy-900/5">
            <h2 className="font-serif text-lg font-semibold text-navy-950">What&apos;s typically included</h2>
            <ul className="mt-5 space-y-3">
              {service.bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-sm text-navy-700">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
                  {b}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-xs text-navy-400">
              Coverage details vary by carrier and are subject to underwriting approval. We&apos;ll walk
              through your specific policy documents before you sign anything.
            </p>
          </div>
        </FadeIn>

        <FadeIn delay={0.15} className="lg:col-span-2">
          <div className="rounded-2xl bg-navy-950 p-8 text-center text-navy-100">
            <p className="font-serif text-xl font-semibold text-white">
              Get a free {service.name.toLowerCase()} quote
            </p>
            <p className="mt-2 text-sm text-navy-300">
              Takes about three minutes. No obligation, no pressure.
            </p>
            <LinkButton href={`/quote?type=${service.policyType}`} variant="gold" className="mt-6 w-full">
              Start My Quote
            </LinkButton>
            <LinkButton href="/contact" variant="outline" className="mt-3 w-full">
              Ask a Question Instead
            </LinkButton>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
