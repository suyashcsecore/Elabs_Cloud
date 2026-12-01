import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, MapPin, Users, ArrowRight, Sparkles } from 'lucide-react';
import { fadeUp, shouldReduceMotion } from '../lib/motion';
import checkinBg from '../assets/checkin-bg.jpg';

export default function FeaturedEvent({ event }) {
  const reduceMotion = shouldReduceMotion();
  if (!event) return null;

  return (
    <section
      className="py-16 md:py-20 bg-[#0E0E10] bg-repeat border-b border-[#292929]"
      style={{
        backgroundImage: `linear-gradient(rgba(11, 11, 12, 0.72), rgba(11, 11, 12, 0.82)), url(${checkinBg})`,
        backgroundSize: '420px auto',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="rounded-2xl bg-[#141414] border border-[#292929] hover:border-[#FF6A00]/60 transition-all duration-300 ease-out hover:-translate-y-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-xl hover:shadow-[0_14px_38px_-12px_rgba(255,106,0,0.3)] group will-change-transform"
        >
          {/* Left: Authentic Photography of university event */}
          <div className="lg:col-span-7 relative h-64 sm:h-96 lg:h-auto overflow-hidden bg-[#141414]">
            <img
              src={event.image_url || event.imageUrl || "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80"}
              alt={event.title}
              className="w-full h-[calc(100%+2px)] -mt-px object-cover group-hover:scale-105 transition-transform duration-700 ease-out block"
            />
            <div className="absolute inset-x-0 -bottom-1 top-0 bg-gradient-to-t lg:bg-gradient-to-r from-transparent via-transparent to-[#141414] pointer-events-none" />
            <div className="absolute top-4 left-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#0B0B0C]/85 text-[#FF6A00] border border-[#292929]">
                <Sparkles className="w-3.5 h-3.5" /> Featured Spotlight
              </span>
            </div>
          </div>

          {/* Right: Details & Registration Action */}
          <div className="lg:col-span-5 p-8 sm:p-10 flex flex-col justify-between space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#FF8C32]">
                {event.category || 'Flagship Event'}
              </span>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-[#F5F5F5] mt-2 tracking-tight leading-snug group-hover:text-[#FF6A00] transition-colors">
                {event.title}
              </h3>

              <p className="text-sm text-[#A3A3A3] mt-3 leading-relaxed">
                {event.description}
              </p>
            </div>

            <div className="space-y-4 pt-4 border-t border-[#292929]">
              <div className="grid grid-cols-2 gap-4 text-xs text-[#A3A3A3]">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#FF6A00]" />
                  <span>
                    {new Date(event.start_at).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#FF8C32]" />
                  <span className="truncate">{event.location || 'KIIT Campus'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <Link
                  to={`/events/${event.id}`}
                  className="group/btn inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#FF6A00] hover:bg-[#FF8C32] text-[#0B0B0C] font-bold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all"
                >
                  <span>Register Now</span>
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to={`/events/${event.id}`}
                  className="px-4 py-3 rounded-xl text-xs font-semibold text-[#F5F5F5] hover:bg-[#1A1A1D] border border-[#292929] transition-colors"
                >
                  View Details
                </Link>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
