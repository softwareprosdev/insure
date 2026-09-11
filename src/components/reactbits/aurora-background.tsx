"use client";

import { motion } from "motion/react";

/**
 * Soft animated gradient blobs, reactbits.dev "Aurora" style, tuned to the
 * site's navy/gold palette. Purely decorative — sits absolutely positioned
 * behind hero content with pointer-events disabled.
 */
export function AuroraBackground() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <motion.div
        className="absolute -left-32 -top-40 h-[32rem] w-[32rem] rounded-full bg-brand-500/30 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 30, 0] }}
        transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[-10rem] top-10 h-[28rem] w-[28rem] rounded-full bg-gold-400/20 blur-3xl"
        animate={{ x: [0, -30, 0], y: [0, 40, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[-14rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-navy-500/30 blur-3xl"
        animate={{ x: [0, 20, 0], y: [0, -20, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}
