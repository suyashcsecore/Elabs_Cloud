import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Award, QrCode, Sparkles, University } from 'lucide-react';
import { eventApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import HeroSection from '../components/HeroSection';
import FeatureHighlights from '../components/FeatureHighlights';
import UpcomingEvents from '../components/UpcomingEvents';
import FeaturedEvent from '../components/FeaturedEvent';
import WhyELabs, { ParticipationStarfield } from '../components/WhyELabs';
import CommunityStats from '../components/CommunityStats';
import CallToAction from '../components/CallToAction';

const eventHighlights = [
  { icon: Sparkles, title: 'Featured Spotlight', subtitle: 'Flagship Campus Event' },
  { icon: QrCode, title: 'Live QR Check-In', subtitle: 'Instant Seat Verification' },
  { icon: Award, title: 'Verified Certificates', subtitle: 'Cryptographic Proof' },
  { icon: University, title: 'Open to KIIT', subtitle: 'Roll-Number Verified' },
];

export default function ExploreEvents() {
  const { user } = useAuth();
  const location = useLocation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventsError, setEventsError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [search, setSearch] = useState('');
  const [categorySelection, setCategorySelection] = useState(null);
  const category = categorySelection?.key === location.key
    ? categorySelection.value
    : new URLSearchParams(location.search).get('category') || '';
  const [showVideoModal, setShowVideoModal] = useState(false);

  const searchTerm = search.trim();
  useEffect(() => {
    const request = new AbortController();
    setLoading(true);
    setEventsError(false);

    async function fetchEvents() {
      try {
        const res = await eventApi.list({ search: searchTerm, category, limit: 50 }, { signal: request.signal });
        if (!request.signal.aborted) setEvents(res.data?.events || []);
      } catch {
        if (!request.signal.aborted) setEventsError(true);
      } finally {
        if (!request.signal.aborted) setLoading(false);
      }
    }

    const timer = searchTerm ? setTimeout(fetchEvents, 250) : undefined;
    if (!searchTerm) void fetchEvents();
    return () => {
      clearTimeout(timer);
      request.abort();
    };
  }, [searchTerm, category, retryCount]);

  const scrollToEvents = () => {
    document.getElementById('events')?.scrollIntoView({ behavior: 'smooth' });
  };

  // Find a prominent event for the spotlight
  const featured = events.find((e) => e.category === 'Hackathon') || events[0];

  return (
    <div className="bg-[#0B0B0C] min-h-screen text-[#F5F5F5]">
      {/* 1. Cinematic Two-Column Hero */}
      <HeroSection
        onExploreClick={scrollToEvents}
        onWatchIntro={() => setShowVideoModal(true)}
      />

      {/* 2. Compact 5-Highlight Ribbon with Subtle Dividers */}
      <FeatureHighlights />

      {/* 3. Upcoming Events 3-Column Grid */}
      <UpcomingEvents
        events={events}
        loading={loading}
        loadError={eventsError}
        retryLoad={() => setRetryCount((count) => count + 1)}
        userRole={user?.role}
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={(value) => setCategorySelection({ key: location.key, value })}
      />

      <FeatureHighlights features={eventHighlights} label="Event highlights" />

      <div className="relative isolate overflow-hidden border-b border-[#292929] bg-black">
        <ParticipationStarfield />
        {featured && <FeaturedEvent event={featured} />}
        <WhyELabs />
        <CommunityStats />
        <CallToAction onExploreClick={scrollToEvents} />
      </div>

      {/* Watch Intro Modal */}
      {showVideoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#121214] border border-[#292929] rounded-2xl w-full max-w-2xl p-6 relative">
            <button
              onClick={() => setShowVideoModal(false)}
              className="absolute top-4 right-4 text-[#A3A3A3] hover:text-[#F5F5F5] text-xs font-bold px-2 py-1 bg-[#1A1A1D] rounded-lg"
            >
              Close &times;
            </button>
            <h3 className="text-xl font-bold text-[#F5F5F5] mb-2">Welcome to Evantra &middot; KIIT</h3>
            <p className="text-xs text-[#A3A3A3] mb-4">
              Watch our quick society introduction and recap of InnovateX Hackathons and student workshops.
            </p>
            <div className="relative pt-[56.25%] rounded-xl overflow-hidden bg-black border border-[#292929]">
              <iframe
                className="absolute inset-0 w-full h-full"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0"
                title="Evantra Intro"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
