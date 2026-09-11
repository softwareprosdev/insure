import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { FadeIn } from "@/components/reactbits/fade-in";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { services, siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Insurance Services",
  description: `Auto, home, life, flood, and commercial insurance from ${siteConfig.name} in Harlingen, TX.`,
};

export default function ServicesPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Services</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-navy-950">
            Coverage for every part of your life
          </h1>
          <p className="mt-4 text-navy-600">
            We&apos;re an independent agency, which means we shop across carriers to build a policy
            around you — not the other way around.
          </p>
        </div>
      </FadeIn>

      <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, i) => (
          <FadeIn key={service.slug} delay={i * 0.05}>
            <SpotlightCard className="h-full">
              <div className="flex h-full flex-col">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-serif text-lg font-semibold text-navy-950">{service.name}</h2>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-navy-600">{service.summary}</p>
                <Link
                  href={`/services/${service.slug}`}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
                >
                  Learn more <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </SpotlightCard>
          </FadeIn>
        ))}
      </div>
    </div>
  );
}
