import React from 'react';
import { motion } from 'motion/react';
import { fadeUp, staggerContainer, shouldReduceMotion } from '../lib/motion';

export default function CommunityStats({ stats }) {
  const reduceMotion = shouldReduceMotion();
  const defaultStats = [
    { label: 'Events Organized', value: '45+' },
    { label: 'Student Participants', value: '3,200+' },
    { label: 'Workshops Conducted', value: '60+' },
    { label: 'Active Community Members', value: '1,500+' },
  ];

  const displayStats = stats || defaultStats;

  return (
    <section id="community" className="py-14 bg-[#0E0E10]/45 border-b border-[#292929]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={staggerContainer(0.08, 0.05)}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
        >
          {displayStats.map((item, idx) => (
            <motion.div
              key={idx}
              variants={fadeUp}
              custom={idx * 0.3}
              className="group p-6 rounded-2xl bg-[#141414] border border-[#292929]/80 hover:border-[#FF6A00]/60 hover:-translate-y-1.5 transition-all duration-300 ease-out shadow-sm hover:shadow-[0_14px_38px_-12px_rgba(255,106,0,0.3)] will-change-transform"
            >
              <div className="text-3xl sm:text-4xl font-extrabold text-[#F5F5F5] font-mono tracking-tight group-hover:scale-110 transition-transform duration-300 ease-out">
                <span className="text-[#FF6A00]">{item.value.slice(0, -1)}</span>
                <span className="text-[#FF8C32]">{item.value.slice(-1)}</span>
              </div>
              <div className="text-xs sm:text-sm font-medium text-[#A3A3A3] mt-2">
                {item.label}
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
