import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Calendar, Award, Sparkles, Image as ImageIcon, ExternalLink, Play, Clock, MapPin, Users } from 'lucide-react';
import { fadeUp, staggerContainer } from '../lib/motion';

export default function Flashback() {
  const [filter, setFilter] = useState('All');

  const pastHighlights = [
    {
      id: 1,
      title: 'InnovateX National Hackathon 2025',
      year: '2025',
      category: 'Hackathon',
      date: 'November 15-17, 2025',
      venue: 'Campus 6 Auditorium, KIIT',
      stats: '1,200+ Participants • 280 Teams • ₹2.5L Prize Pool',
      description: 'A 36-hour non-stop hackathon bringing together the brightest minds across India to build AI, Web3, and IoT solutions for real-world campus and social challenges.',
      image: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1000&q=80',
      badge: 'Flagship Event',
    },
    {
      id: 2,
      title: 'Cloud & Kubernetes Summit',
      year: '2025',
      category: 'Workshop',
      date: 'September 22, 2025',
      venue: 'E Labs Main Sandbox, Campus 15',
      stats: '450+ Attendees • Hands-on AWS Pods',
      description: 'Intensive engineering masterclass covering production containerization, microservice architecture, and automated CI/CD pipelines on AWS.',
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
      badge: 'Hands-on Lab',
    },
    {
      id: 3,
      title: 'Global Tech Leaders & Alumni Conclave',
      year: '2025',
      category: 'Talk',
      date: 'August 10, 2025',
      venue: 'Convention Centre, Campus 6',
      stats: '8 Keynote Speakers • 900+ Audience',
      description: 'Inspiring dialogue with E Labs alumni working at Google, Microsoft, and high-growth Silicon Valley startups sharing system architecture insights and career playbooks.',
      image: 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=1000&q=80',
      badge: 'Alumni Keynote',
    },
    {
      id: 4,
      title: 'AI Agents & LLM Buildathon',
      year: '2024',
      category: 'Hackathon',
      date: 'December 4, 2024',
      venue: 'Tech Lounge, KIIT',
      stats: '350 Hackers • 80 AI Prototypes',
      description: 'Students engineered autonomous reasoning agents, retrieval-augmented systems, and multimodal bots evaluated live by senior industry architects.',
      image: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=80',
      badge: 'AI Special',
    },
    {
      id: 5,
      title: 'Cyber Warfare & Zero-Day Defense',
      year: '2024',
      category: 'Seminar',
      date: 'October 19, 2024',
      venue: 'Auditorium Hall B',
      stats: '500+ Participants • Live Capture The Flag',
      description: 'Defensive and offensive red/blue teaming drills, threat intelligence analysis, and real-time vulnerability hunting competitions.',
      image: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1000&q=80',
      badge: 'CTF Challenge',
    },
    {
      id: 6,
      title: 'Web3 & Decentralized Ledger Workshop',
      year: '2024',
      category: 'Workshop',
      date: 'July 14, 2024',
      venue: 'E Labs Innovation Studio',
      stats: '300 Developers • 150 Smart Contracts Deployed',
      description: 'Deep dive into EVM internals, Solidity security audits, and zero-knowledge proof cryptography led by foundational blockchain researchers.',
      image: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1000&q=80',
      badge: 'Hands-on Lab',
    },
    {
      id: 7,
      title: 'Full-Stack & DevOps Bootcamp',
      year: '2024',
      category: 'Workshop',
      date: 'May 19-21, 2024',
      venue: 'Campus 14 Auditorium, KIIT',
      stats: '500+ Students • 95+ CI/CD Pipelines Built',
      description: 'Three-day intensive bootcamp covering Docker, GitHub Actions, PostgreSQL scaling, and production React deployments.',
      image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1000&q=80',
      badge: 'Bootcamp',
    },
    {
      id: 8,
      title: 'Open Source & GSoC Mentorship Seminar',
      year: '2024',
      category: 'Seminar',
      date: 'March 09, 2024',
      venue: 'KSAC Seminar Hall, KIIT',
      stats: '650 Attendees • 18 Past GSoC Mentors',
      description: 'Interactive mentorship session with past Google Summer of Code contributors on selecting organizations, writing proposals, and landing first PRs.',
      image: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80',
      badge: 'Community',
    },
  ];

  const categories = ['All', 'Hackathon', 'Workshop', 'Talk', 'Seminar'];

  const filtered = filter === 'All'
    ? pastHighlights
    : pastHighlights.filter((item) => item.category === filter);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-[#F5F5F5] py-12 md:py-20 relative overflow-hidden">
      {/* Background ambient lighting */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-gradient-to-b from-[#FF6A00]/10 via-[#FF8C32]/5 to-transparent rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider bg-[#FF6A00]/10 text-[#FF6A00] border border-[#FF6A00]/30 mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Legacy & Heritage</span>
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-[#F5F5F5]">
            E Labs <span className="text-[#FF6A00]">Flashback</span>
          </h1>
          <p className="text-[#A3A3A3] mt-3 text-sm sm:text-base leading-relaxed">
            Relive the greatest moments, historic hackathons, breakthrough student projects, and transformative tech workshops that defined our society.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center justify-center gap-2 mb-12 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer ${
                filter === cat
                  ? 'bg-[#FF6A00] text-[#0B0B0C] shadow-md shadow-orange-950/40 scale-105'
                  : 'bg-[#141414] text-[#A3A3A3] hover:text-[#F5F5F5] border border-[#292929] hover:border-[#3D3D3D]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Highlights Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filtered.map((item) => (
            <motion.div
              key={item.id}
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="group bg-[#121214] border border-[#292929] hover:border-[#FF6A00]/40 rounded-3xl overflow-hidden shadow-lg hover:shadow-2xl hover:shadow-black/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="relative h-52 w-full overflow-hidden bg-[#1A1A1C]">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-[#121214]/30 to-transparent" />
                  
                  <div className="absolute top-4 left-4 flex items-center gap-2">
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#0B0B0C]/80 backdrop-blur-md text-[#FF8C32] border border-[#292929]">
                      {item.year}
                    </span>
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-[#FF6A00]/20 backdrop-blur-md text-[#FF6A00] border border-[#FF6A00]/30">
                      {item.badge}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <div className="flex items-center gap-4 text-[11px] text-[#A3A3A3] mb-3">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#FF6A00]" />
                      {item.date}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#FF8C32]" />
                      {item.venue}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-[#F5F5F5] group-hover:text-[#FF6A00] transition-colors mb-2 line-clamp-1">
                    {item.title}
                  </h3>

                  <p className="text-xs text-[#A3A3A3] leading-relaxed mb-4 line-clamp-3">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="px-6 pb-6 pt-3 border-t border-[#292929]/60 flex items-center justify-between text-xs font-semibold text-[#A3A3A3]">
                <span className="text-[#FF8C32]">{item.stats}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
