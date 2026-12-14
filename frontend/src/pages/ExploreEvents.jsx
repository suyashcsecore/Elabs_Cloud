import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { eventApi } from '../api/client';
import { useAuth } from '../context/AuthContext';
import HeroSection from '../components/HeroSection';
import FeatureHighlights from '../components/FeatureHighlights';
import UpcomingEvents from '../components/UpcomingEvents';
import FeaturedEvent from '../components/FeaturedEvent';
import WhyELabs from '../components/WhyELabs';
import CommunityStats from '../components/CommunityStats';
import CallToAction from '../components/CallToAction';

export default function ExploreEvents() {
  const { user } = useAuth();
  const location = useLocation();

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('category') || '';
  });

  useEffect(() => {
    const handleFilterCategory = (e) => {
      setCategory(e.detail || '');
    };
    window.addEventListener('elabs:filter-category', handleFilterCategory);
    return () => window.removeEventListener('elabs:filter-category', handleFilterCategory);
  }, []);
  const [showVideoModal, setShowVideoModal] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const res = await eventApi.list({
        search: search.trim() || undefined,
        category: category || undefined,
        limit: 50,
      });
      setEvents(res.data?.events || []);
    } catch (err) {
      console.error('Failed to load events:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEvents();
    }, 250);
    return () => clearTimeout(timer);
  }, [search, category]);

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
        userRole={user?.role}
        search={search}
        setSearch={setSearch}
        category={category}
        setCategory={setCategory}
      />

      {/* Section Separator */}
      <div className="w-full py-6 bg-[#0E0E10] border-b border-[#292929]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="px-4 py-2.5 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#FF6A00]/60 hover:-translate-y-1 hover:shadow-[0_10px_28px_-10px_rgba(255,106,0,0.3)] transition-all duration-300 ease-out cursor-default">
            <span className="text-xs font-bold uppercase tracking-wider text-[#FF6A00] block">Featured Spotlight</span>
            <span className="text-[11px] text-[#A3A3A3]">Flagship Campus Event</span>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#FF6A00]/60 hover:-translate-y-1 hover:shadow-[0_10px_28px_-10px_rgba(255,106,0,0.3)] transition-all duration-300 ease-out cursor-default">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F5F5F5] block">Live QR Check-In</span>
            <span className="text-[11px] text-[#A3A3A3]">Instant Seat Verification</span>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#FF6A00]/60 hover:-translate-y-1 hover:shadow-[0_10px_28px_-10px_rgba(255,106,0,0.3)] transition-all duration-300 ease-out cursor-default">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F5F5F5] block">Verified Certificates</span>
            <span className="text-[11px] text-[#A3A3A3]">Cryptographic Proof</span>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[#141414] border border-[#292929] hover:border-[#FF6A00]/60 hover:-translate-y-1 hover:shadow-[0_10px_28px_-10px_rgba(255,106,0,0.3)] transition-all duration-300 ease-out cursor-default">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F5F5F5] block">Open to KIIT</span>
            <span className="text-[11px] text-[#A3A3A3]">Roll-Number Verified</span>
          </div>
        </div>
      </div>

      {/* 4. Featured Spotlight Event */}
      {featured && <FeaturedEvent event={featured} />}

      {/* 5. Why Evantra Pillars */}
      <WhyELabs />

      {/* 6. Community Statistics */}
      <CommunityStats />

      {/* 7. Call To Action */}
      <CallToAction onExploreClick={scrollToEvents} />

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
