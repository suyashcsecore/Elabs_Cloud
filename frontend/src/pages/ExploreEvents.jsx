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
  const [category, setCategory] = useState('');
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

      {/* 4. Featured Spotlight Event */}
      {featured && <FeaturedEvent event={featured} />}

      {/* 5. Why E Labs Pillars */}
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
            <h3 className="text-xl font-bold text-[#F5F5F5] mb-2">Welcome to E Labs &middot; KIIT</h3>
            <p className="text-xs text-[#A3A3A3] mb-4">
              Watch our quick society introduction and recap of InnovateX Hackathons and student workshops.
            </p>
            <div className="relative pt-[56.25%] rounded-xl overflow-hidden bg-black border border-[#292929]">
              <iframe
                className="absolute inset-0 w-full h-full"
                src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=0"
                title="E Labs Intro"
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
