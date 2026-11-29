/**
 * E Labs EventHub — Centralized Motion System
 * 
 * Defines cohesive animation tokens, transitions, and reusable variants
 * respecting user reduced-motion settings and 60fps transform-only execution.
 */

// Timings (in seconds for Motion)
export const DURATION = {
  micro: 0.15,
  button: 0.18,
  dropdown: 0.22,
  cardHover: 0.25,
  modal: 0.28,
  pageTransition: 0.3,
  scrollReveal: 0.5,
  heroStagger: 0.12,
};

// Custom cubic-bezier easing curves
export const EASING = {
  // Smooth deceleration for entrances
  outQuart: [0.25, 1, 0.5, 1],
  // Snappy responsive feedback for micro-interactions
  outBack: [0.34, 1.56, 0.64, 1],
  // Natural standard ease
  standard: [0.2, 0, 0, 1],
  // Smooth exit
  inOut: [0.4, 0, 0.2, 1],
};

// Check if prefers-reduced-motion is enabled
export const shouldReduceMotion = () => {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

// 1. Page Transitions
export const pageTransitionVariants = {
  initial: {
    opacity: 0,
  },
  animate: {
    opacity: 1,
    transition: {
      duration: 0.18,
      ease: EASING.outQuart,
    },
  },
  exit: {
    opacity: 0,
    transition: {
      duration: 0.1,
      ease: EASING.inOut,
    },
  },
};

// 2. Fade Up & Entrances
export const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (custom = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: custom * 0.08,
      duration: DURATION.scrollReveal,
      ease: EASING.outQuart,
    },
  }),
};

export const fadeIn = {
  hidden: { opacity: 0 },
  visible: (custom = 0) => ({
    opacity: 1,
    transition: {
      delay: custom * 0.08,
      duration: DURATION.scrollReveal,
      ease: EASING.standard,
    },
  }),
};

// 3. Stagger Containers
export const staggerContainer = (staggerDelay = 0.08, delayChildren = 0.05) => ({
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: staggerDelay,
      delayChildren: delayChildren,
    },
  },
});

export const staggerItem = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: EASING.outQuart,
    },
  },
};

// 4. Modal and Dialog Animations
export const modalOverlayVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.2 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15 },
  },
};

export const modalDialogVariants = {
  hidden: { opacity: 0, scale: 0.96, y: 16 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: DURATION.modal,
      ease: EASING.outQuart,
    },
  },
  exit: {
    opacity: 0,
    scale: 0.97,
    y: 8,
    transition: {
      duration: 0.18,
      ease: EASING.inOut,
    },
  },
};

// 5. Card Hover & Micro-interactions
export const cardHover = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -4,
    transition: {
      duration: DURATION.cardHover,
      ease: EASING.outQuart,
    },
  },
};

export const buttonMotion = {
  whileHover: {
    scale: 1.02,
    y: -1.5,
    transition: { duration: DURATION.button, ease: EASING.outQuart },
  },
  whileTap: {
    scale: 0.98,
    y: 0,
    transition: { duration: 0.1, ease: EASING.standard },
  },
};
