import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, MapPin, ShieldCheck } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { AuroraBackground } from "@/components/reactbits/aurora-background";
import { SplitText } from "@/components/reactbits/split-text";
import { FadeIn } from "@/components/reactbits/fade-in";
import { SpotlightCard } from "@/components/reactbits/spotlight-card";
import { CountUp } from "@/components/reactbits/count-up";
import { Marquee } from "@/components/reactbits/marquee";
import { services, siteConfig } from "@/lib/site";

const trustPoints = [
  "Independent agency — we shop carriers for you",
  "Local, in-person service in Harlingen",
  "Bank-level encryption on every client account",
  "No pressure, straight answers",
];

const carriers = ["Progressive", "Safeco", "Travelers", "Nationwide", "Texas FAIR Plan", "NFIP", "Allied Trust", "Foremost"];

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden bg-navy-950">
        <AuroraBackground />
        <div className="relative mx-auto max-w-7xl px-4 py-24 sm:px-6 sm:py-32 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-gold-300">
              <MapPin className="h-3.5 w-3.5" /> Serving the Rio Grande Valley
            </span>
            <SplitText
              text="Insurance that actually looks out for you."
              className="mt-6 font-serif text-4xl font-semibold text-white sm:text-5xl lg:text-6xl"
            />
            <FadeIn delay={0.5}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-navy-200">
                {siteConfig.name} is an independent agency in Harlingen helping RGV families and
                businesses find real coverage — auto, home, life, flood, and commercial — without
                the runaround.
              </p>
              <div className="mt-8 flex flex-wrap gap-4">
                <LinkButton href="/quote" variant="gold" size="lg">
                  Get a Free Quote <ArrowRight className="h-4 w-4" />
                </LinkButton>
                <LinkButton href="/contact" variant="outline" size="lg">
                  Talk to an Agent
                </LinkButton>
              </div>
            </FadeIn>
          </div>

          <FadeIn delay={0.7}>
            <dl className="mt-20 grid grid-cols-2 gap-8 border-t border-white/10 pt-10 sm:grid-cols-4">
              {[
                { label: "Years serving the Valley", value: 45, suffix: "+" },
                { label: "Policies in force", value: 6200, suffix: "+" },
                { label: "Carrier partners", value: 12, suffix: "" },
                { label: "Client rating", value: 4.9, suffix: "/5", noSpring: true },
              ].map((stat) => (
                <div key={stat.label}>
                  <p className="font-serif text-3xl font-semibold text-white">
                    {stat.noSpring ? (
                      `${stat.value}${stat.suffix}`
                    ) : (
                      <CountUp to={stat.value} suffix={stat.suffix} />
                    )}
                  </p>
                  <p className="mt-1 text-sm text-navy-300">{stat.label}</p>
                </div>
              ))}
            </dl>
          </FadeIn>
        </div>
      </section>

      <section className="border-b border-navy-100 bg-navy-50 py-6">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-4 text-center text-xs font-semibold uppercase tracking-widest text-navy-400">
            We shop coverage across trusted carriers
          </p>
          <Marquee>
            {carriers.map((c) => (
              <span key={c} className="text-lg font-serif font-medium text-navy-400">
                {c}
              </span>
            ))}
          </Marquee>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-serif text-3xl font-semibold text-navy-950 sm:text-4xl">
              Coverage for everything that matters
            </h2>
            <p className="mt-4 text-navy-600">
              One agency, every policy your household or business needs — matched to carriers that
              actually fit your situation.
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
                  <h3 className="mt-4 font-serif text-lg font-semibold text-navy-950">{service.name}</h3>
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
      </section>

      <section className="bg-navy-900 py-24">
        <div className="mx-auto grid max-w-7xl gap-16 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
          <FadeIn>
            <h2 className="font-serif text-3xl font-semibold text-white sm:text-4xl">
              Why the Valley trusts us with their coverage
            </h2>
            <p className="mt-4 text-navy-300">
              We built this agency on the same principle it&apos;s always run on: treat every client
              like family, and never sell someone coverage they don&apos;t need.
            </p>
            <ul className="mt-8 space-y-4">
              {trustPoints.map((point) => (
                <li key={point} className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
                  <span className="text-navy-200">{point}</span>
                </li>
              ))}
            </ul>
          </FadeIn>

          <FadeIn delay={0.15}>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
              <Clock className="h-8 w-8 text-gold-400" />
              <h3 className="mt-4 font-serif text-xl font-semibold text-white">
                Your secure client portal
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-navy-300">
                Every client gets a free account protected with Argon2i password hashing and
                end-to-end encrypted sensitive data — view policies, download documents, and manage
                your coverage anytime.
              </p>
              <LinkButton href="/register" variant="secondary" className="mt-6">
                Create your account
              </LinkButton>
            </div>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-4 py-24 text-center sm:px-6 lg:px-8">
        <FadeIn>
          <h2 className="font-serif text-3xl font-semibold text-navy-950 sm:text-4xl">
            Ready for coverage that fits?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-navy-600">
            Get a free, no-obligation quote in minutes — or give us a call and talk to a real person
            in Harlingen.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <LinkButton href="/quote" size="lg">
              Get a Free Quote
            </LinkButton>
            <LinkButton href={`tel:${siteConfig.phoneHref}`} variant="secondary" size="lg">
              Call {siteConfig.phone}
            </LinkButton>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
