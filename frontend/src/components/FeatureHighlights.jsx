import React from 'react';
import { motion } from 'motion/react';
import { Calendar, Zap, Bell, Award, BarChart2 } from 'lucide-react';
import { fadeUp, shouldReduceMotion } from '../lib/motion';
import SpaceSeparator from './SpaceSeparator';

const defaultFeatures = [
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

export default function FeatureHighlights({ features = defaultFeatures, label = 'Registration features' }) {
  const reduceMotion = shouldReduceMotion();
  const columns = features.length === 4 ? 'md:grid-cols-4' : 'md:grid-cols-5';

  return (
    <SpaceSeparator as="section" label={label} className="py-6 sm:py-7">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`grid grid-cols-2 gap-5 md:gap-0 ${columns}`}>
          {features.map((feature, idx) => {
            const Icon = feature.icon;
            const isLast = idx === features.length - 1;
            return (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                initial={reduceMotion ? false : "hidden"}
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                custom={idx * 0.3}
                className={`space-separator__item flex items-center gap-3 px-1 md:px-4 ${
                  !isLast ? 'md:border-r md:border-white/10' : ''
                }`}
              >
                <div className="space-separator__icon flex h-10 w-10 items-center justify-center rounded-xl">
                  <Icon aria-hidden="true" className="w-5 h-5 stroke-[1.75]" />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-semibold text-[#f5f5f5] leading-tight">
                    {feature.title}
                  </h4>
                  <p className="text-xs text-[#b7b4b6] leading-tight mt-0.5">
                    {feature.subtitle}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </SpaceSeparator>
  );
}
