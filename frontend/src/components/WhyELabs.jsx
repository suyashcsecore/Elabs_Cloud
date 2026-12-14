import React from 'react';
import { motion } from 'motion/react';
import { Terminal, Code, Users, Award, Briefcase, Sparkles } from 'lucide-react';
import { fadeUp, staggerContainer, shouldReduceMotion } from '../lib/motion';
import neonDoodleBg from '../assets/blue-doodle-bg.jpg';

export default function WhyELabs() {
  const reduceMotion = shouldReduceMotion();
  const pillars = [
    {
      icon: Terminal,
      title: 'Industry-Standard Tech',
      desc: 'Master cloud native infrastructure, full-stack architectures, and AI systems with hands-on labs.',
    },
    {
      icon: Code,
      title: 'Build Practical Projects',
      desc: 'Collaborate with student teams to design and deploy real-world production applications.',
    },
    {
      icon: Users,
      title: 'Vibrant Tech Community',
      desc: 'Connect with hundreds of passionate student developers, organizers, and campus innovators at KIIT.',
    },
    {
      icon: Briefcase,
      title: 'Alumni Network & Talks',
      desc: 'Direct mentorship, resume reviews, and career guidance from alumni working at top tech firms.',
    },
  ];

  return (
    <section
      id="why-elabs"
      className="py-16 md:py-24 bg-[#0B0B0C] bg-repeat border-b border-[#292929]"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.72), rgba(11, 11, 12, 0.82)), url(${neonDoodleBg})`,
        backgroundSize: '360px auto',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="text-center max-w-2xl mx-auto mb-14"
        >
          <span className="text-xs font-semibold uppercase tracking-wider text-[#FF6A00]">
            COMMUNITY & MISSION
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5F5] tracking-tight mt-2">
            Why Participate in <span className="text-[#FF6A00]">Eventra</span>?
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] mt-3 leading-relaxed">
            Eventra is the official technical student society at KIIT University dedicated to hands-on engineering, 24-hour hackathons, cloud &amp; AI bootcamps, and empowering the next generation of campus builders to ship real-world products.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer(0.08, 0.05)}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={idx}
                variants={fadeUp}
                custom={idx * 0.3}
                className="p-6 rounded-2xl bg-[#121214] border border-[#292929] hover:border-[#FF6A00]/60 hover:-translate-y-1.5 transition-all duration-300 ease-out flex flex-col justify-between space-y-4 group shadow-md hover:shadow-[0_14px_38px_-12px_rgba(255,106,0,0.3)] will-change-transform"
              >
                <div>
                  <div className="w-12 h-12 rounded-xl bg-[#1A1A1D] group-hover:bg-[#FF6A00]/10 border border-[#292929] group-hover:border-[#FF6A00]/30 flex items-center justify-center text-[#FF6A00] transition-colors mb-4">
                    <Icon className="w-6 h-6 stroke-[1.75] group-hover:rotate-6 group-hover:scale-110 transition-transform duration-300 ease-out" />
                  </div>
                  <h3 className="text-lg font-bold text-[#F5F5F5] group-hover:text-white transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#A3A3A3] mt-2 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
