import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { fadeUp, shouldReduceMotion } from '../lib/motion';
import checkinBg from '../assets/checkin-bg.jpg';

export default function CallToAction({ onExploreClick }) {
  const reduceMotion = shouldReduceMotion();

  return (
    <section
      className="py-20 bg-[#0B0B0C] bg-repeat border-b border-[#292929] relative overflow-hidden"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.72), rgba(11, 11, 12, 0.82)), url(${checkinBg})`,
        backgroundSize: '420px auto',
      }}
    >
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#FF6A00]/10 rounded-full blur-3xl pointer-events-none" />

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
            className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FF6A00] hover:bg-[#FF8C32] text-[#0B0B0C] font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-colors cursor-pointer"
          >
            <span>Explore Events</span>
            <ArrowRight className="w-4 h-4 text-[#0B0B0C] group-hover:translate-x-1 transition-transform" />
          </motion.button>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-transparent hover:bg-[#141414] border border-[#292929] hover:border-[#A3A3A3] text-[#F5F5F5] font-semibold text-sm sm:text-base hover:scale-[1.02] transition-all"
          >
            <span>Join Eventra</span>
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
