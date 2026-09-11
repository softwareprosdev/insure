import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Infinite scrolling row, reactbits.dev "LogoLoop" style — pure CSS animation. */
export function Marquee({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("group relative flex overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]", className)}>
      <div className="flex shrink-0 animate-marquee items-center gap-12 group-hover:[animation-play-state:paused]">
        {children}
      </div>
      <div className="flex shrink-0 animate-marquee items-center gap-12 group-hover:[animation-play-state:paused]" aria-hidden="true">
        {children}
      </div>
    </div>
  );
}
