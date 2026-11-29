import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { pageTransitionVariants, shouldReduceMotion } from '../lib/motion';

/**
 * AnimatedPageTransition: Wraps routes in a route-aware fade & subtle upward glide,
 * respecting user reduced-motion preferences with transform & opacity optimizations.
 */
export default function AnimatedPageTransition({ children }) {
  const location = useLocation();
  const reduceMotion = shouldReduceMotion();

  if (reduceMotion) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.div
        key={location.pathname}
        variants={pageTransitionVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="w-full min-w-full flex-1 flex flex-col"
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}
