import { useEffect } from 'react';
import { motion, useScroll, useSpring } from 'motion/react';

export default function Flashback() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-[#0B0B0C] relative overflow-hidden">
      {/* Scroll Progress Bar */}
      <motion.div
        className="fixed top-20 left-0 right-0 h-1 bg-[#FF6A00] origin-left z-50 pointer-events-none"
        style={{ scaleX }}
      />

      {/* Embedded Lifestyle / Flashback App */}
      <div className="w-full min-h-[calc(100vh-5rem)]">
        <iframe
          src="/life-in-japan-landing/dist/public/index.html"
          title="E-Labs Flashback"
          className="w-full h-[calc(100vh-5rem)] border-none bg-[#0B0B0C] block"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        />
      </div>
    </div>
  );
}
