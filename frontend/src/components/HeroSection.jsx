import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { Calendar, Play, ArrowRight } from 'lucide-react';
import HeroSpaceBackground from './HeroSpaceBackground';
import { fadeUp, shouldReduceMotion } from '../lib/motion';

const HEADLINES = [
  'Build. Innovate. Lead.',
  'Create. Participate. Experience.',
  'Learn. Collaborate. Ship.',
  'Hack. Network. Grow.',
];

export default function HeroSection({ onExploreClick, onWatchIntro }) {
  const heroRef = useRef(null);
  const reduceMotion = shouldReduceMotion();
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState(HEADLINES[0]);
  const [isDeleting, setIsDeleting] = useState(false);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const header = document.querySelector('.elabs-nav-header');
    if (!header) return;
    const measure = () => hero.style.setProperty('--hero-header-height', `${header.offsetHeight}px`);
    const observer = new ResizeObserver(measure);
    observer.observe(header);
    measure();
    return () => observer.disconnect();
  }, []);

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

  const words = displayedText.trimEnd().split(' ');
  const highlightLastWord = words.length > 1;
  const lastWord = words.pop();
  const firstPart = words.join(' ');

  return (
    <section ref={heroRef} className="elabs-space-hero relative flex flex-col overflow-hidden border-b border-[#292929] px-4 text-center">
      <HeroSpaceBackground>
        <div className="elabs-hero-copy mx-auto w-full max-w-4xl">
          {/* Small uppercase orange label */}
          <motion.span
            variants={fadeUp}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            custom={0.5}
            className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-[#FF6A00] block"
          >
            E LABS EVENT MANAGEMENT
          </motion.span>

          {/* Main Headline with Typewriter Animation */}
          <motion.h1
            variants={fadeUp}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
            custom={1}
            className="min-h-[1lh] text-4xl sm:text-6xl font-extrabold tracking-tight text-[#F5F5F5] leading-[1.12]"
            aria-label={HEADLINES[0]}
          >
            <span aria-hidden="true">
              {firstPart ? `${firstPart} ` : ''}
              <span className={`relative inline-block whitespace-nowrap ${lastWord ? '' : 'w-0'} ${highlightLastWord ? 'text-[#FF6A00]' : ''}`}>
                {lastWord || '\u00a0'}
                {!reduceMotion && <span className="absolute start-full top-[.12em] ms-1.5 h-[.9em] w-[3px] bg-[#FF6A00] animate-pulse" />}
              </span>
            </span>
          </motion.h1>

          <div className="elabs-hero-details">
            {/* Richer Description */}
            <motion.div
              variants={fadeUp}
              initial={reduceMotion ? false : "hidden"}
              animate="visible"
              custom={1.5}
              className="mx-auto max-w-[50ch] space-y-3"
            >
              <p className="text-base sm:text-lg text-[#A3A3A3] leading-relaxed">
                Your one-stop platform for all <span className="text-[#F5F5F5] font-semibold">E Labs</span> events at KIIT University &mdash; from 24-hour hackathons and hands-on cloud workshops to founder tech talks and alumni sessions.
              </p>
              <p className="text-xs sm:text-sm text-[#A3A3A3] leading-relaxed">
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
              className="elabs-hero-actions flex flex-wrap items-center justify-center gap-x-4 gap-y-2"
            >
              <motion.button
                onClick={onExploreClick}
                whileHover={reduceMotion ? {} : { scale: 1.02, y: -2 }}
                whileTap={reduceMotion ? {} : { scale: 0.98 }}
                className="shiny-button shiny-button--orange group inline-flex items-center gap-2.5 px-6 py-3.5 font-bold text-sm sm:text-base transition-colors duration-200 cursor-pointer"
              >
                <Calendar className="w-4 h-4" />
                <span>Explore Events</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform max-[480px]:hidden" />
              </motion.button>

              <motion.button
                onClick={onWatchIntro}
                whileHover={reduceMotion ? {} : { scale: 1.02, y: -2 }}
                whileTap={reduceMotion ? {} : { scale: 0.98 }}
                className="shiny-button shiny-button--blue group inline-flex items-center gap-2 px-6 py-3.5 bg-transparent hover:bg-[#141414] border border-[#292929] hover:border-[#A3A3A3] text-[#F5F5F5] font-semibold text-sm sm:text-base transition-colors duration-200 cursor-pointer"
              >
                <Play className="w-4 h-4 text-[#A3A3A3] group-hover:text-[#FF6A00] fill-current transition-colors" />
                <span>Watch Intro</span>
              </motion.button>
            </motion.div>
          </div>
        </div>
      </HeroSpaceBackground>
    </section>
  );
}
