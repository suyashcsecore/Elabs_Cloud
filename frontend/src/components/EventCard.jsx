import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Calendar, MapPin, ArrowRight, Radio } from 'lucide-react';
import { shouldReduceMotion } from '../lib/motion';

export default function EventCard({ event, userRole }) {
  const reduceMotion = shouldReduceMotion();

  // Configured authentic imagery fallback based on category
  const getEventImage = () => {
    if (event.imageUrl) return event.imageUrl;
    const cat = (event.category || '').toLowerCase();
    if (cat.includes('hack')) {
      // Laptop desk environment with warm ambient lighting
      return 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80';
    }
    if (cat.includes('workshop')) {
      // Laptop in modern workshop setting with soft purple ambient screen
      return 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80';
    }
    // Stage microphone / lecture hall
    return 'https://images.unsplash.com/photo-1475721027785-f74eccf877e2?auto=format&fit=crop&w=800&q=80';
  };

  const remaining = event.remaining_seats ?? event.capacity ?? 0;
  const isFull = remaining <= 0;

  return (
    <motion.div
      whileHover={reduceMotion ? {} : { y: -4 }}
      transition={{ duration: 0.22, ease: [0.25, 1, 0.5, 1] }}
      className="group rounded-2xl bg-[#121214] border border-[#292929] hover:border-[#FF6A00]/40 transition-colors duration-300 flex flex-col justify-between overflow-hidden shadow-md hover:shadow-xl hover:shadow-black/50"
    >
      {/* Visual Photography Header */}
      <div className="relative h-48 w-full overflow-hidden bg-[#1A1A1C]">
        <img
          src={getEventImage()}
          alt={event.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          loading="lazy"
        />

        {/* Gradient dark overlay so badges & text stand out naturally */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#121214] via-[#121214]/40 to-transparent" />

        {/* Category Badge */}
        <div className="absolute top-4 left-4">
          <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-[#0B0B0C]/80 backdrop-blur-sm text-[#FF8C32] border border-[#292929]">
            {event.category || 'General'}
          </span>
        </div>

        {/* Availability status badge */}
        <div className="absolute top-4 right-4">
          {isFull ? (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
              FULL
            </span>
          ) : (
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#141414]/90 text-[#A3A3A3] border border-[#292929]">
              {remaining} seats left
            </span>
          )}
        </div>
      </div>

      {/* Content Area */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div>
          <h3 className="text-xl font-bold text-[#F5F5F5] group-hover:text-[#FF6A00] transition-colors line-clamp-1">
            {event.title}
          </h3>

          <p className="text-sm text-[#A3A3A3] line-clamp-2 mt-2 leading-relaxed">
            {event.description}
          </p>
        </div>

        <div className="space-y-4 pt-4 border-t border-[#292929]/80">
          <div className="flex items-center justify-between text-xs text-[#A3A3A3]">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-[#FF6A00]" />
              <span>
                {new Date(event.start_at).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>

            <div className="flex items-center gap-1.5 truncate max-w-[150px]">
              <MapPin className="w-3.5 h-3.5 text-[#A3A3A3]" />
              <span className="truncate">{event.location || 'KIIT Campus'}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to={`/events/${event.id}`}
              className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-semibold bg-[#1A1A1D] hover:bg-[#FF6A00] text-[#F5F5F5] hover:text-[#0B0B0C] border border-[#292929] hover:border-[#FF6A00] transition-all group/btn"
            >
              <span>View Details</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
            </Link>

            {/* Organizer Room Projection Link */}
            {(userRole === 'ORGANIZER' || userRole === 'ADMIN') && (
              <Link
                to={`/events/${event.id}/room`}
                title="Launch Live Room & Attendance QR"
                className="p-2.5 rounded-xl bg-[#1A1A1D] hover:bg-[#FF6A00]/15 border border-[#292929] hover:border-[#FF6A00]/40 text-[#FF8C32] hover:text-[#FF6A00] transition-all"
              >
                <Radio className="w-4 h-4 animate-pulse" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
