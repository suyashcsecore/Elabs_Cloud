import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { fadeUp, shouldReduceMotion } from '../lib/motion';
import AsciiFieldBackground from './AsciiFieldBackground';

export default function CallToAction({ onExploreClick }) {
  const reduceMotion = shouldReduceMotion();

  return (
    <section id="next-opportunity" className="relative isolate overflow-hidden scroll-mt-36 bg-black pb-20 pt-10 md:pt-12">
      <AsciiFieldBackground />

      <motion.div
        variants={fadeUp}
        initial={reduceMotion ? false : "hidden"}
        whileInView="visible"
        viewport={{ once: true, margin: "-50px" }}
        className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10 space-y-6"
      >
        <h2 className="text-3xl sm:text-5xl font-black text-[#F5F5F5] tracking-tight leading-tight">
          Your Next Big Opportunity <br />
          <span className="text-[#FF6A00]">Starts Here.</span>
        </h2>

        <p className="text-base sm:text-lg text-[#A3A3A3] max-w-2xl mx-auto leading-relaxed">
          Discover upcoming hackathons, hands-on workshops, and founder talks across KIIT University. Reserve your seat, check in live with QR codes, and turn your ideas into real-world experiences.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <motion.button
            onClick={onExploreClick}
            whileHover={reduceMotion ? {} : { scale: 1.03, y: -2 }}
            whileTap={reduceMotion ? {} : { scale: 0.98 }}
            className="shiny-button shiny-button--orange group inline-flex items-center gap-2.5 px-6 py-3.5 font-bold text-sm sm:text-base transition-colors cursor-pointer"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </motion.button>

          <Link
            to="/register"
            className="shiny-button shiny-button--purple inline-flex items-center gap-2 px-6 py-3.5 bg-transparent hover:bg-[#141414] border border-[#292929] hover:border-[#A3A3A3] text-[#F5F5F5] font-semibold text-sm sm:text-base hover:scale-[1.02] transition-all"
          >
            <span>Join E Labs</span>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
