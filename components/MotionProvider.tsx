"use client";

import { MotionConfig } from "framer-motion";

/**
 * Makes Framer Motion follow the visitor's "reduce motion" setting: transforms jump to their end
 * state instead of animating (audit 18/12/2026, D2). The CSS animations in globals.css already
 * follow it; Framer Motion ignored it.
 *
 * Wraps the homepage (app/page.tsx), the only route whose sections import framer-motion. It is not
 * in the root layout on purpose: the library stays off the other pages (see Navbar and
 * FloatingContact). A new page that animates with framer-motion wraps its content in this too.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
