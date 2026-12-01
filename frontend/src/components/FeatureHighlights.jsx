import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Zap, Bell, Award, BarChart2 } from 'lucide-react';
import { fadeUp, shouldReduceMotion } from '../lib/motion';

export default function FeatureHighlights() {
  const reduceMotion = shouldReduceMotion();
  const features = [
    {
      icon: Calendar,
      title: 'All Events',
      subtitle: 'in One Place',
    },
    {
      icon: Zap,
      title: 'Quick & Seamless',
      subtitle: 'Registration',
    },
    {
      icon: Bell,
      title: 'Real-Time',
      subtitle: 'Updates',
    },
    {
      icon: Award,
      title: 'Certificates',
      subtitle: '& Rewards',
    },
    {
      icon: BarChart2,
      title: 'Track Your',
      subtitle: 'Participation',
    },
  ];

  return (
    <section className="bg-[#0E0E10]/45 border-b border-[#292929] py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-0">
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            const isLast = idx === features.length - 1;
            return (
              <motion.div
                key={idx}
                variants={fadeUp}
                initial={reduceMotion ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                custom={idx * 0.5}
                className={`flex items-center gap-3.5 px-3 md:px-5 group cursor-default hover:-translate-y-1 transition-all duration-300 ease-out will-change-transform ${
                  !isLast ? 'md:border-r md:border-[#292929]' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-lg bg-[#141414] group-hover:bg-[#FF6A00]/10 border border-[#292929] group-hover:border-[#FF6A00]/60 group-hover:shadow-[0_6px_20px_-6px_rgba(255,106,0,0.4)] flex items-center justify-center flex-shrink-0 text-[#FF6A00] transition-all duration-300">
                  <Icon className="w-5 h-5 stroke-[1.75] group-hover:rotate-6 group-hover:scale-110 transition-transform duration-300 ease-out" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-[#F5F5F5] group-hover:text-white leading-tight transition-colors">
                    {feature.title}
                  </h4>
                  <p className="text-xs text-[#A3A3A3] leading-tight mt-0.5">
                    {feature.subtitle}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
