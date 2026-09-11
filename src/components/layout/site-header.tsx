"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Phone, ShieldCheck, X } from "lucide-react";
import { LinkButton } from "@/components/ui/button";
import { services, siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader({ isAuthenticated }: { isAuthenticated: boolean }) {
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 border-b border-navy-100 bg-white/90 backdrop-blur">
      <div className="border-b border-navy-100/70 bg-navy-950 text-navy-100">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2 text-xs sm:px-6 lg:px-8">
          <a href={`tel:${siteConfig.phoneHref}`} className="flex items-center gap-1.5 hover:text-gold-400">
            <Phone className="h-3.5 w-3.5" /> {siteConfig.phone}
          </a>
          <span className="hidden sm:inline">{siteConfig.hours} · Harlingen, TX</span>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-gold-400">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="flex flex-col leading-tight">
            <span className="font-serif text-lg font-semibold text-navy-950">{siteConfig.name}</span>
            <span className="text-[11px] uppercase tracking-wide text-navy-500">Harlingen, Texas</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-8 lg:flex">
          <Link
            href="/"
            className={cn("text-sm font-medium text-navy-700 hover:text-navy-950", pathname === "/" && "text-navy-950")}
          >
            Home
          </Link>

          <div
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
          >
            <button
              className="flex items-center gap-1 text-sm font-medium text-navy-700 hover:text-navy-950"
              aria-expanded={servicesOpen}
            >
              Services
            </button>
            {servicesOpen && (
              <div className="absolute left-1/2 top-full w-[36rem] -translate-x-1/2 pt-3">
                <div className="grid grid-cols-2 gap-1 rounded-2xl border border-navy-100 bg-white p-3 shadow-xl shadow-navy-900/10">
                  {services.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/services/${s.slug}`}
                      className="rounded-lg px-3 py-2.5 hover:bg-navy-50"
                    >
                      <p className="text-sm font-semibold text-navy-900">{s.name}</p>
                      <p className="mt-0.5 text-xs text-navy-500">{s.summary}</p>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {navLinks.slice(1).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "text-sm font-medium text-navy-700 hover:text-navy-950",
                pathname === link.href && "text-navy-950",
              )}
            >
              {link.label}
            </Link>
          ))}

          <Link
            href={isAuthenticated ? "/portal" : "/login"}
            className="text-sm font-medium text-navy-700 hover:text-navy-950"
          >
            {isAuthenticated ? "Client Portal" : "Client Login"}
          </Link>
        </nav>

        <div className="hidden lg:block">
          <LinkButton href="/quote" variant="gold">
            Get a Quote
          </LinkButton>
        </div>

        <button
          className="rounded-md p-2 text-navy-800 lg:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {open && (
        <div className="border-t border-navy-100 px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-800 hover:bg-navy-50"
              >
                {link.label}
              </Link>
            ))}
            <p className="mt-2 px-3 text-xs font-semibold uppercase tracking-wide text-navy-400">Services</p>
            {services.map((s) => (
              <Link
                key={s.slug}
                href={`/services/${s.slug}`}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2 text-sm text-navy-700 hover:bg-navy-50"
              >
                {s.name}
              </Link>
            ))}
            <Link
              href={isAuthenticated ? "/portal" : "/login"}
              onClick={() => setOpen(false)}
              className="mt-2 rounded-lg px-3 py-2.5 text-sm font-medium text-navy-800 hover:bg-navy-50"
            >
              {isAuthenticated ? "Client Portal" : "Client Login"}
            </Link>
            <LinkButton href="/quote" variant="gold" className="mt-3 w-full">
              Get a Quote
            </LinkButton>
          </nav>
        </div>
      )}
    </header>
  );
}
