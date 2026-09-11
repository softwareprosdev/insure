import type { Metadata } from "next";
import { Heart, ShieldCheck, Users } from "lucide-react";
import { FadeIn } from "@/components/reactbits/fade-in";
import { LinkButton } from "@/components/ui/button";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "About Us",
  description: `The story behind ${siteConfig.name}, a locally owned agency serving Harlingen and the Rio Grande Valley.`,
};

const values = [
  {
    icon: Heart,
    title: "People first",
    body: "Every recommendation starts with what actually protects you and your family — not what pays the biggest commission.",
  },
  {
    icon: ShieldCheck,
    title: "Straightforward coverage",
    body: "We explain policies in plain language, walk through the fine print, and make sure you know exactly what you're buying.",
  },
  {
    icon: Users,
    title: "Local, always",
    body: "We live here too. When a hurricane rolls through the Valley, you can reach a real person who knows your street.",
  },
];

export default function AboutPage() {
  return (
    <div>
      <section className="bg-navy-950 py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <FadeIn>
            <p className="text-sm font-semibold uppercase tracking-wide text-gold-400">Our Story</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold text-white sm:text-5xl">
              Built on a legacy of trust
            </h1>
          </FadeIn>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="prose prose-navy max-w-none text-navy-700">
            <p className="text-lg leading-relaxed">
              For decades, families and business owners across Harlingen and the Rio Grande Valley
              have relied on an independent local agency to look after what matters most to them —
              their homes, their cars, their businesses, and their futures. That agency was built
              the old-fashioned way: with honest advice, a handshake, and a habit of picking up the
              phone.
            </p>
            <p className="mt-6 leading-relaxed">
              <strong>Sam Greenfield Insurance</strong> is a fresh start built to carry that spirit
              forward — a brand-new, independently owned agency rebuilt from the ground up with the
              same personal, no-pressure approach Valley families have always expected, backed by
              modern tools that make managing your coverage easier and more secure than ever.
            </p>
            <p className="mt-6 leading-relaxed">
              Today, our team works with a wide range of carriers to find coverage that actually
              fits your life in the Valley — from hurricane season home coverage to the auto policy
              that gets you to South Padre and back. We still believe the best insurance agency is
              the one that treats you like a neighbor, not a policy number.
            </p>
          </div>
        </FadeIn>

        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          {values.map((value, i) => (
            <FadeIn key={value.title} delay={i * 0.08}>
              <div className="rounded-2xl border border-navy-100 p-6">
                <value.icon className="h-6 w-6 text-brand-600" />
                <h3 className="mt-4 font-serif text-lg font-semibold text-navy-950">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-navy-600">{value.body}</p>
              </div>
            </FadeIn>
          ))}
        </div>

        <FadeIn delay={0.2}>
          <div className="mt-16 flex flex-col items-center gap-4 rounded-2xl bg-navy-50 p-10 text-center">
            <p className="font-serif text-xl font-semibold text-navy-950">
              Ready to see what real, local coverage looks like?
            </p>
            <LinkButton href="/quote" size="lg">
              Get a Free Quote
            </LinkButton>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
