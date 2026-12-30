import { Link } from 'react-router-dom';
import { ArrowUpRight, Calendar, MapPin, Sparkles } from 'lucide-react';
import SpotlightOrbitalBackground from './SpotlightOrbitalBackground';
import SpotlightPopup from './SpotlightPopup';
import './featured-spotlight.css';

export default function FeaturedEvent({ event }) {
  if (!event) return null;
  const date = new Date(event.start_at);
  const dateLabel = event.start_at && Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat(undefined, {
    month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
  }).format(date) : null;

  return (
    <section id="featured" aria-labelledby="featured-title" className="relative isolate scroll-mt-36 pt-16 pb-8 md:pt-20 md:pb-10">
      <SpotlightOrbitalBackground />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 id="featured-title" className="spotlight-kicker">
          <Sparkles size={15} aria-hidden="true" />
          Featured Spotlight
        </h2>
        <SpotlightPopup>
          <div className="spotlight-card__photo">
            <img
              src={event.image_url || event.imageUrl || 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1200&q=80'}
              alt={event.title}
              loading="lazy"
              decoding="async"
            />
          </div>
          <div className="spotlight-card__details">
            <div>
              <p className="spotlight-card__category">{event.category || 'Flagship Event'}</p>
              <h3>{event.title}</h3>
              {event.description && <p className="spotlight-card__description">{event.description}</p>}
            </div>

            <div className="spotlight-card__footer">
              <div className="spotlight-card__meta">
                <div>
                  <Calendar size={17} aria-hidden="true" />
                  {dateLabel ? <time dateTime={event.start_at}>{dateLabel}</time> : <span>Date to be announced</span>}
                </div>
                <div>
                  <MapPin size={17} aria-hidden="true" />
                  <span>{event.location || 'KIIT Campus'}</span>
                </div>
              </div>
              <Link
                to={`/events/${event.id}`}
                className="shiny-button shiny-button--orange spotlight-card__action group"
              >
                View Event
                <ArrowUpRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none" />
              </Link>
            </div>
          </div>
        </SpotlightPopup>
      </div>
    </section>
  );
}
