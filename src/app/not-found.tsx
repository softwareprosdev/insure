import { LinkButton } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-2xl flex-col items-center justify-center px-4 text-center">
      <p className="font-serif text-6xl font-semibold text-navy-950">404</p>
      <h1 className="mt-4 font-serif text-2xl font-semibold text-navy-950">Page not found</h1>
      <p className="mt-2 text-navy-600">The page you&apos;re looking for doesn&apos;t exist or has moved.</p>
      <LinkButton href="/" className="mt-6">
        Back to Home
      </LinkButton>
    </div>
  );
}
