import type { Transition, Variants } from "framer-motion";

/**
 * Shared motion language — see docs/DESIGN.md §6.
 * One entrance (fade + 12px rise). Lists arrive whole, and the hover lift is for
 * cards that are links. All wrapped globally in <MotionConfig reducedMotion="user">.
 */

export const EASE_OUT: Transition["ease"] = [0.25, 0.46, 0.45, 0.94];

export const fadeInUp = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.4, ease: EASE_OUT },
};

/**
 * Section reveal for lists and tall blocks: fires as soon as the block's top edge is
 * 80px inside the viewport, whatever its height. (A "15% visible" rule makes a tall
 * list wait until a sixth of it is on screen, which shows blank space above it.)
 */
export const revealSection = {
  initial: { opacity: 0, y: 12 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0, margin: "0px 0px -80px 0px" },
  transition: { duration: 0.4, ease: EASE_OUT },
};

/** Same entrance but triggered on mount (above-the-fold content). */
export const enterOnMount = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: EASE_OUT },
};

/** Only for the hero sequence and the travel prints — never for lists of cards. */
export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE_OUT } },
};
