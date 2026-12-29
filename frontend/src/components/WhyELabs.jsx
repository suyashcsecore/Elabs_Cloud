import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Terminal, Code, Users, Briefcase } from 'lucide-react';
import { fadeUp, staggerContainer, shouldReduceMotion } from '../lib/motion';
import './hero-space.css';
import './why-elabs-skew-cards.css';

function makeStarStyles() {
  let seed = 49;
  const next = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const position = () => ({ '--x': `${next() * 100}%`, '--y': `${next() * 100}%` });
  const makeMeteors = (count) => Array.from({ length: count }, () => ({
    '--x': `${4 + next() * 74}%`,
    '--y': `${4 + next() * 79}%`,
    '--cycle': `${6 + next() * 6}s`,
    '--delay': `${-next() * 13}s`,
    '--meteor-length': `${55 + next() * 85}px`,
  }));

  return {
    stars: Array.from({ length: 156 }, () => ({
      ...position(),
      '--star-size': `${.8 + next() * 1.6}px`,
      '--star-brightness': .45 + next() * .5,
      '--star-duration': `${2.8 + next() * 8.5}s`,
      '--star-delay': `${-next() * 12}s`,
    })),
    meteors: makeMeteors(14),
    participationMeteors: makeMeteors(22),
  };
}

const { stars, meteors, participationMeteors } = makeStarStyles();

export function ParticipationStarfield() {
  return (
    <>
      <div className="why-elabs-stars absolute inset-0 -z-10 pointer-events-none" aria-hidden="true">
        {stars.map((style, index) => <span key={index} style={style} />)}
      </div>
      <div className="shooting-stars why-elabs-meteors" aria-hidden="true">
        {meteors.map((style, index) => <span key={index} style={style} />)}
      </div>
    </>
  );
}

export default function WhyELabs() {
  const reduceMotion = shouldReduceMotion();
  const pillars = [
    {
      icon: Terminal,
      title: 'Industry-Standard Tech',
      desc: 'Master cloud native infrastructure, full-stack architectures, and AI systems with hands-on labs.',
      colors: ['#ffbc00', '#ff0058'],
      href: '/?category=Workshop#events',
    },
    {
      icon: Code,
      title: 'Build Practical Projects',
      desc: 'Collaborate with student teams to design and deploy real-world production applications.',
      colors: ['#03a9f4', '#ff0058'],
      href: '/?category=Hackathon#events',
    },
    {
      icon: Users,
      title: 'Vibrant Tech Community',
      desc: 'Connect with hundreds of passionate student developers, organizers, and campus innovators at KIIT.',
      colors: ['#4dff03', '#00d0ff'],
      href: '/chitchat',
    },
    {
      icon: Briefcase,
      title: 'Alumni Network & Talks',
      desc: 'Direct mentorship, resume reviews, and career guidance from alumni working at top tech firms.',
      colors: ['#8b5cf6', '#00d0ff'],
      href: '/?category=Talk#events',
    },
  ];

  return (
    <section
      id="why-elabs"
      className="relative isolate pb-8 pt-12 md:pb-10 md:pt-16"
    >
      <div className="shooting-stars why-elabs-meteors" aria-hidden="true">
        {participationMeteors.map((style, index) => <span key={index} style={style} />)}
      </div>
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
            Why Participate in <span className="text-[#FF6A00]">E Labs</span>?
          </h2>
          <p className="text-sm sm:text-base text-[#A3A3A3] mt-3 leading-relaxed">
            E Labs is the official technical student society at KIIT University dedicated to hands-on engineering, 24-hour hackathons, cloud &amp; AI bootcamps, and empowering the next generation of campus builders to ship real-world products.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer(0.08, 0.05)}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="why-skew-grid"
        >
          {pillars.map((item, idx) => {
            const Icon = item.icon;
            return (
              <motion.article
                key={item.title}
                variants={fadeUp}
                custom={idx * 0.3}
                className="why-skew-card"
                style={{ '--skew-from': item.colors[0], '--skew-to': item.colors[1] }}
              >
                <span className="why-skew-card__glass" aria-hidden="true" />
                <div className="why-skew-card__content">
                  <Icon className="mb-3 size-6" aria-hidden="true" />
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                  <Link to={item.href} aria-label={`Read more about ${item.title}`}>Read More</Link>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
