import { useRef } from 'react';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import EventSearch from './EventSearch';
import EventCard, { NotchedEventSkeleton } from './EventCard';
import EventsShaderBackground from './EventsShaderBackground';
import { fadeUp, staggerContainer, shouldReduceMotion } from '../lib/motion';

export default function UpcomingEvents({
  events = [],
  loading = false,
  loadError = false,
  retryLoad,
  userRole = 'STUDENT',
  search = '',
  setSearch,
  category = '',
  setCategory,
  categories = ['All', 'Hackathon', 'Workshop', 'Talk', 'Seminar'],
}) {
  const reduceMotion = shouldReduceMotion();
  const filters = useRef(null);

  function viewAllEvents() {
    setSearch('');
    setCategory('');
    window.dispatchEvent(new CustomEvent('elabs:category-selected', { detail: '' }));
    filters.current?.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
  }

  return (
    <section
      id="events"
      className="relative isolate py-16 md:py-24 bg-black border-b border-[#292929]"
    >
      <EventsShaderBackground />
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
              Browse live workshops, 24-hour hackathons, and technical talks hosted by E Labs at KIIT University. Filter by category, reserve your seat in one click, and earn verified certificates upon attendance.
            </p>
          </div>

          <button
            type="button"
            onClick={viewAllEvents}
            className="shiny-button shiny-button--orange group inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold"
          >
            <span>View All Events</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </motion.div>

        {/* Filter & Search Toolbar */}
        <div ref={filters} className="scroll-mt-36 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 mb-8 pt-2">
          {/* Categories */}
          <div className="flex flex-wrap items-center gap-2 p-1" role="group" aria-label="Event category">
            {categories.map((cat) => {
              const isSelected = (cat === 'All' && !category) || category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    const nextCat = cat === 'All' ? '' : cat;
                    setCategory(nextCat);
                    window.dispatchEvent(new CustomEvent('elabs:category-selected', { detail: nextCat }));
                  }}
                  className={`shiny-button inline-flex min-h-9 items-center justify-center px-4 py-2 text-xs font-semibold cursor-pointer ${isSelected
                    ? 'shiny-button--orange shiny-button--selected'
                    : 'shiny-button--blue'
                    }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* Search box */}
          <EventSearch value={search} onChange={setSearch} />
        </div>

        {/* Event Cards Grid */}
        <div role="status" className="sr-only">
          {loading ? (events.length ? 'Updating events' : 'Loading upcoming events') : ''}
        </div>
        {loadError && (
          <div role="alert" className="mb-6 flex flex-wrap items-center gap-3 text-sm text-neutral-300">
            <span>Couldn’t load the event results.</span>
            <button type="button" onClick={retryLoad} className="shiny-button shiny-button--orange px-4 py-2">
              Retry
            </button>
          </div>
        )}
        {loading && events.length === 0 ? (
          <div className="grid grid-cols-1 gap-x-5 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8">
            <NotchedEventSkeleton />
            <div className="hidden md:block"><NotchedEventSkeleton /></div>
            <div className="hidden lg:block"><NotchedEventSkeleton /></div>
          </div>
        ) : events.length === 0 ? (
          !loadError && <div className="p-12 text-center rounded-2xl bg-[#121214] border border-[#292929]">
            <h3 className="text-lg font-semibold text-[#F5F5F5]">No matching events found</h3>
            <p className="text-xs text-[#A3A3A3] mt-1">Try adjusting your category filter or search terms.</p>
          </div>
        ) : (
          <motion.div
            aria-busy={loading}
            variants={staggerContainer(0.08, 0.05)}
            initial={reduceMotion ? false : "hidden"}
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 gap-x-5 gap-y-12 md:grid-cols-2 lg:grid-cols-3 lg:gap-x-8"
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
