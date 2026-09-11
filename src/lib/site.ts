export const siteConfig = {
  name: "Sam Greenfield Insurance",
  shortName: "SGI",
  tagline: "Rio Grande Valley insurance, done right.",
  description:
    "Independent insurance agency in Harlingen, Texas serving the Rio Grande Valley with auto, home, life, flood, and commercial coverage.",
  phone: "(956) 555-0142",
  phoneHref: "+19565550142",
  email: "hello@samgreenfieldinsurance.com",
  address: {
    line1: "402 E Tyler Ave",
    city: "Harlingen",
    state: "TX",
    zip: "78550",
  },
  hours: "Mon–Fri 8:30am–5:30pm CT",
  url: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
} as const;

export type ServiceSlug =
  | "auto"
  | "home"
  | "renters"
  | "life"
  | "flood"
  | "commercial"
  | "motorcycle"
  | "umbrella";

export const services: Array<{
  slug: ServiceSlug;
  name: string;
  summary: string;
  description: string;
  bullets: string[];
  policyType: "AUTO" | "HOME" | "RENTERS" | "LIFE" | "FLOOD" | "COMMERCIAL" | "MOTORCYCLE" | "UMBRELLA";
}> = [
  {
    slug: "auto",
    name: "Auto Insurance",
    summary: "Liability, collision & comprehensive coverage built around RGV roads.",
    description:
      "From daily commutes on Expressway 83 to weekend trips down to South Padre, we shop multiple carriers to find coverage that fits how you actually drive — with local claims support when it matters most.",
    bullets: ["Liability, collision & comprehensive", "Uninsured/underinsured motorist protection", "Roadside assistance & rental reimbursement", "Multi-car & bundling discounts"],
    policyType: "AUTO",
  },
  {
    slug: "home",
    name: "Home Insurance",
    summary: "Protect your house, belongings, and equity against South Texas weather.",
    description:
      "Hurricanes, hail, and heat all take a toll on Valley homes. We build homeowners policies that cover the structure, your belongings, and liability — and help you understand exactly what a policy does and doesn't include before a storm hits.",
    bullets: ["Dwelling, personal property & liability", "Wind/hail coverage review", "Replacement-cost options", "Home inventory guidance"],
    policyType: "HOME",
  },
  {
    slug: "renters",
    name: "Renters Insurance",
    summary: "Affordable protection for your belongings, wherever you rent.",
    description:
      "Your landlord's policy doesn't cover your stuff. Renters coverage protects your belongings and gives you liability protection for a few dollars a month.",
    bullets: ["Personal property protection", "Liability & medical payments", "Loss-of-use coverage", "Often bundles with auto for a discount"],
    policyType: "RENTERS",
  },
  {
    slug: "life",
    name: "Life Insurance",
    summary: "Term and whole life plans that keep your family's plans intact.",
    description:
      "We help you figure out how much coverage actually makes sense — no upsell, no jargon — and walk you through term and whole life options from carriers we trust.",
    bullets: ["Term & whole life policies", "No-obligation needs assessment", "Beneficiary & policy reviews", "Rider options for added protection"],
    policyType: "LIFE",
  },
  {
    slug: "flood",
    name: "Flood Insurance",
    summary: "NFIP & private flood coverage for a region that knows tropical storms.",
    description:
      "Standard home policies don't cover flooding — and the Valley sees more than its share of tropical rainfall. We help you get properly rated flood coverage, whether or not you're in a mapped flood zone.",
    bullets: ["NFIP-backed & private flood options", "Flood-zone determination help", "Coverage for structure & contents", "Renewal & elevation-certificate support"],
    policyType: "FLOOD",
  },
  {
    slug: "commercial",
    name: "Commercial Insurance",
    summary: "General liability, property & workers' comp for RGV businesses.",
    description:
      "Whether you run a shop on Jackson Street or a fleet across the Valley, we build commercial packages — general liability, property, workers' comp, and more — sized to your business, not a template.",
    bullets: ["General liability & property", "Workers' compensation", "Commercial auto & fleet", "Business owner's policies (BOP)"],
    policyType: "COMMERCIAL",
  },
  {
    slug: "motorcycle",
    name: "Motorcycle Insurance",
    summary: "Coverage built for riders, not an afterthought bolted onto auto.",
    description: "Purpose-built motorcycle coverage including custom parts, accessories, and roadside protection for however you ride.",
    bullets: ["Liability & collision", "Custom parts & accessories coverage", "Roadside assistance", "Seasonal/lay-up discounts"],
    policyType: "MOTORCYCLE",
  },
  {
    slug: "umbrella",
    name: "Umbrella Insurance",
    summary: "Extra liability protection layered on top of your other policies.",
    description: "An umbrella policy extends your liability limits beyond your auto and home coverage — inexpensive protection for the moments that could otherwise cost you everything.",
    bullets: ["Extends auto & home liability limits", "Covers gaps other policies miss", "Often just a few hundred dollars a year", "Peace of mind for high-exposure situations"],
    policyType: "UMBRELLA",
  },
];

export function getService(slug: string) {
  return services.find((s) => s.slug === slug);
}
