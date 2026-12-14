import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Calendar, Play, ArrowRight, Sparkles } from 'lucide-react';
import CircularLogo from './CircularLogo';
import { fadeUp, fadeIn, shouldReduceMotion } from '../lib/motion';
import kiitCampusImg from '../assets/kiit-campus-hero.jpg';
import checkinBg from '../assets/checkin-bg.jpg';

const HEADLINES = [
  'Create. Participate. Experience.',
  'Build. Innovate. Lead.',
  'Learn. Collaborate. Ship.',
  'Hack. Network. Grow.',
];

export default function HeroSection({ onExploreClick, onWatchIntro }) {
  const reduceMotion = shouldReduceMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState(HEADLINES[0]);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (reduceMotion) return;

    const currentPhrase = HEADLINES[phraseIndex];
    let timeout;

    if (!isDeleting && displayedText === currentPhrase) {
      timeout = setTimeout(() => setIsDeleting(true), 1800);
    } else if (isDeleting && displayedText === '') {
      setIsDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % HEADLINES.length);
    } else {
      const speed = isDeleting ? 45 : 85;
      timeout = setTimeout(() => {
        setDisplayedText((prev) =>
          isDeleting
            ? currentPhrase.slice(0, prev.length - 1)
            : currentPhrase.slice(0, prev.length + 1)
        );
      }, speed);
    }

    return () => clearTimeout(timeout);
  }, [displayedText, isDeleting, phraseIndex, reduceMotion]);

  const words = displayedText.split(' ');
  const lastWord = words.length > 1 ? words.pop() : '';
  const firstPart = words.join(' ');

  return (
    <section
      className="relative overflow-hidden bg-[#0B0B0C] bg-repeat border-b border-[#292929] min-h-[calc(100vh-5rem)] flex items-center"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.78), rgba(11, 11, 12, 0.88)), url(${checkinBg})`,
        backgroundSize: '420px auto',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column */}
          <div className="lg:col-span-6 space-y-6 z-10">
            {/* Small uppercase orange label */}
            <motion.span
              variants={fadeUp}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              custom={0.5}
              className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#FF6A00] block"
            >
              EVENTRA EVENT MANAGEMENT
            </motion.span>

            {/* Main Headline with Typewriter Animation */}
            <motion.h1
              variants={fadeUp}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              custom={1}
              className="text-4xl sm:text-6xl font-extrabold tracking-tight text-[#F5F5F5] leading-[1.12] min-h-[5.5rem] sm:min-h-[8.5rem]"
            >
              {firstPart ? `${firstPart} ` : ''}
              <span className="text-[#FF6A00]">{lastWord}</span>
              <span className="inline-block w-[3px] h-[0.9em] bg-[#FF6A00] ml-1.5 align-middle animate-pulse" />
            </motion.h1>

            {/* Richer Description */}
            <motion.div
              variants={fadeUp}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              custom={1.5}
              className="space-y-3 max-w-xl"
            >
              <p className="text-base sm:text-lg text-[#A3A3A3] leading-relaxed">
                Your one-stop platform for all <span className="text-[#F5F5F5] font-semibold">Eventra</span> events at KIIT University &mdash; from 24-hour hackathons and hands-on cloud workshops to founder tech talks and alumni sessions.
              </p>
              <p className="text-xs sm:text-sm text-[#8C8C96] leading-relaxed flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-[#FF6A00] shrink-0 mt-0.5" />
                <span>
                  Reserve your seat in one click, check in live with dynamic QR codes, earn verified cryptographic certificates, and connect with fellow builders on ChitChat.
                </span>
              </p>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              variants={fadeUp}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              custom={2}
              className="flex flex-wrap items-center gap-4 pt-2"
            >
              <motion.button
                onClick={onExploreClick}
                whileHover={reduceMotion ? {} : { scale: 1.02, y: -2 }}
                whileTap={reduceMotion ? {} : { scale: 0.98 }}
                className="group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full bg-[#FF6A00] hover:bg-[#FF8C32] text-[#0B0B0C] font-bold text-sm sm:text-base shadow-md hover:shadow-lg transition-colors duration-200 cursor-pointer"
              >
                <Calendar className="w-4 h-4 text-[#0B0B0C]" />
                <span>Explore Events</span>
                <ArrowRight className="w-4 h-4 text-[#0B0B0C] group-hover:translate-x-1 transition-transform" />
              </motion.button>

              <motion.button
                onClick={onWatchIntro}
                whileHover={reduceMotion ? {} : { scale: 1.02, y: -2 }}
                whileTap={reduceMotion ? {} : { scale: 0.98 }}
                className="group inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-transparent hover:bg-[#141414] border border-[#292929] hover:border-[#A3A3A3] text-[#F5F5F5] font-semibold text-sm sm:text-base transition-colors duration-200 cursor-pointer"
              >
                <Play className="w-4 h-4 text-[#A3A3A3] group-hover:text-[#FF6A00] fill-current transition-colors" />
                <span>Watch Intro</span>
              </motion.button>
            </motion.div>
          </div>

          {/* Right Column: Authentic University Building at Dusk with Warm Architectural Glow */}
          <motion.div
            variants={fadeIn}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            custom={2.5}
            className="lg:col-span-6 relative flex items-center justify-center"
          >
            <div className="relative w-full rounded-2xl overflow-hidden border border-[#292929] shadow-2xl bg-[#141414] group">
              {/* Authentic KIIT Campus Convention Centre & Flag Landmark Photograph */}
              <img
                src={kiitCampusImg}
                alt="KIIT University Campus & Convention Centre"
                className="w-full h-[360px] sm:h-[430px] object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
              />

              {/* Natural dark vignette on the left blending into #0B0B0C */}
              <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0C] via-[#0B0B0C]/40 to-transparent pointer-events-none" />

              {/* Subtle warm orange architectural spotlight in bottom corner */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C]/80 via-transparent to-transparent pointer-events-none" />
              <div className="absolute -bottom-10 -right-10 w-64 h-64 bg-[#FF6A00]/15 rounded-full blur-3xl pointer-events-none" />

              {/* Realistic Campus Venue Signage Card */}
              <motion.div
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6, duration: 0.4 }}
                className="absolute bottom-6 right-6 p-4 rounded-xl bg-[#0B0B0C]/85 backdrop-blur-md border border-[#292929] flex items-center gap-3.5 shadow-xl"
              >
                <CircularLogo size="sm" />
                <div>
                  <div className="text-sm font-bold text-[#F5F5F5]">Eventra &middot; KIIT</div>
                  <div className="text-[11px] text-[#A3A3A3]">Campus Convention Centre · Bhubaneswar</div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
