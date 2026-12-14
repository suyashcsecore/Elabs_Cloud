import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import EventCard from './EventCard';
import { EventCardSkeleton } from './Skeleton';
import { fadeUp, staggerContainer, shouldReduceMotion } from '../lib/motion';
import neonDoodleBg from '../assets/blue-doodle-bg.jpg';

export default function UpcomingEvents({
  events = [],
  loading = false,
  userRole = 'STUDENT',
  search = '',
  setSearch,
  category = '',
  setCategory,
  categories = ['All', 'Hackathon', 'Workshop', 'Talk', 'Seminar'],
}) {
  const reduceMotion = shouldReduceMotion();

  return (
    <section
      id="events"
      className="py-16 md:py-24 bg-[#0B0B0C] bg-repeat border-b border-[#292929]"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.72), rgba(11, 11, 12, 0.82)), url(${neonDoodleBg})`,
        backgroundSize: '360px auto',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <motion.div
          variants={fadeUp}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10"
        >
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-[#F5F5F5] tracking-tight">
              Upcoming <span className="text-[#FF6A00]">Events</span>
            </h2>
            {/* Short orange underline below heading */}
            <div className="w-16 h-[3px] bg-[#FF6A00] rounded-full mt-2.5" />
            <p className="text-sm text-[#A3A3A3] mt-3 max-w-2xl leading-relaxed">
              Browse live workshops, 24-hour hackathons, and technical talks hosted by Eventra at KIIT University. Filter by category, reserve your seat in one click, and earn verified certificates upon attendance.
            </p>
          </div>

          <a
            href="#events"
            className="group inline-flex items-center gap-1.5 text-sm font-semibold text-[#A3A3A3] hover:text-[#FF6A00] transition-colors"
          >
            <span>View All Events</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </a>
        </motion.div>

        {/* Filter & Search Toolbar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-8 pt-2">
          {/* Categories */}
          <div className="flex items-center gap-2 overflow-x-auto py-3 pl-2 scrollbar-none">
            {categories.map((cat) => {
              const isSelected = (cat === 'All' && !category) || category === cat;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    const nextCat = cat === 'All' ? '' : cat;
                    setCategory(nextCat);
                    window.dispatchEvent(new CustomEvent('elabs:category-selected', { detail: nextCat }));
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${isSelected
                    ? 'bg-[#FF6A00] text-[#0B0B0C] font-bold shadow-sm scale-105'
                    : 'bg-[#141414] text-[#A3A3A3] hover:text-[#F5F5F5] border border-[#292929] hover:border-[#3D3D3D]'
                    }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search box */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-[#A3A3A3] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by title or topic..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#141414] border border-[#292929] text-xs text-[#F5F5F5] placeholder:text-[#A3A3A3] focus:outline-none focus:border-[#FF6A00] transition-colors"
            />
          </div>
        </div>

        {/* Event Cards Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <EventCardSkeleton />
            <EventCardSkeleton />
            <EventCardSkeleton />
          </div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center rounded-2xl bg-[#121214] border border-[#292929]">
            <h3 className="text-lg font-semibold text-[#F5F5F5]">No matching events found</h3>
            <p className="text-xs text-[#A3A3A3] mt-1">Try adjusting your category filter or search terms.</p>
          </div>
        ) : (
          <motion.div
            variants={staggerContainer(0.08, 0.05)}
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {events.map((event, idx) => (
              <motion.div
                key={event.id}
                variants={fadeUp}
                custom={idx * 0.4}
              >
                <EventCard event={event} userRole={userRole} />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </section>
  );
}
