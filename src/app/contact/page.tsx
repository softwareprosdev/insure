import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { FadeIn } from "@/components/reactbits/fade-in";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact Us",
  description: `Reach ${siteConfig.name} in Harlingen, Texas — call, email, or send a message.`,
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <FadeIn>
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-brand-600">Contact</p>
          <h1 className="mt-2 font-serif text-4xl font-semibold text-navy-950">Let&apos;s talk coverage</h1>
          <p className="mt-4 text-navy-600">
            Questions about a policy, a claim, or just want a human to walk you through your
            options? Reach out — we typically respond within one business day.
          </p>
        </div>
      </FadeIn>

      <div className="mt-14 grid gap-12 lg:grid-cols-5">
        <FadeIn className="lg:col-span-3">
          <div className="rounded-2xl border border-navy-100 bg-white p-8 shadow-sm shadow-navy-900/5">
            <ContactForm />
          </div>
        </FadeIn>

        <FadeIn delay={0.1} className="lg:col-span-2">
          <div className="space-y-6 rounded-2xl bg-navy-950 p-8 text-navy-200">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 text-gold-400" />
              <div>
                <p className="font-semibold text-white">Office</p>
                <p className="text-sm">
                  {siteConfig.address.line1}, {siteConfig.address.city}, {siteConfig.address.state}{" "}
                  {siteConfig.address.zip}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 text-gold-400" />
              <div>
                <p className="font-semibold text-white">Phone</p>
                <a href={`tel:${siteConfig.phoneHref}`} className="text-sm hover:text-white">
                  {siteConfig.phone}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 text-gold-400" />
              <div>
                <p className="font-semibold text-white">Email</p>
                <a href={`mailto:${siteConfig.email}`} className="text-sm hover:text-white">
                  {siteConfig.email}
                </a>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-5 w-5 text-gold-400" />
              <div>
                <p className="font-semibold text-white">Hours</p>
                <p className="text-sm">{siteConfig.hours}</p>
              </div>
            </div>
          </div>
        </FadeIn>
      </div>
    </div>
  );
}
