"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/utils";

/**
 * Word-by-word reveal headline, in the reactbits.dev "SplitText" style —
 * built locally with Framer/Motion rather than pulled from an npm package,
 * since reactbits ships as copy-paste source rather than an installable
 * library.
 */
export function SplitText({
  text,
  as: Tag = "h1",
  className,
  delay = 0,
}: {
  text: string;
  as?: "h1" | "h2" | "h3" | "p";
  className?: string;
  delay?: number;
}) {
  const words = text.split(" ");
  return (
    <Tag className={cn("flex flex-wrap", className)}>
      {words.map((word, i) => (
        <motion.span
          key={`${word}-${i}`}
          initial={{ opacity: 0, y: "0.6em", filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{
            duration: 0.6,
            delay: delay + i * 0.045,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mr-[0.28em] inline-block"
        >
          {word}
        </motion.span>
      ))}
    </Tag>
  );
}
