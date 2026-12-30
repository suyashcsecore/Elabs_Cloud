import { useId, useLayoutEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Radio } from 'lucide-react';
import './notched-event-card.css';

function eventImage(event) {
  if (event.image_url || event.imageUrl) return event.image_url || event.imageUrl;
  const category = (event.category || '').toLowerCase();
  const photo = category.includes('hack') ? '1531403009284-440f080d1e12'
    : category.includes('workshop') ? '1517245386807-bb43f82c33c4' : '1475721027785-f74eccf877e2';
  return `https://images.unsplash.com/photo-${photo}?auto=format&fit=crop&w=800&q=80`;
}

function notchPath(width, height) {
  const corner = 28;
  const notch = 80;
  const curve = 48;
  const right = width - notch;
  const bottom = height - notch;

  return [
    `M 0 0 H ${width} V ${bottom - corner}`,
    `Q ${width} ${bottom} ${width - corner} ${bottom}`,
    `H ${right + curve}`,
    `A ${curve} ${curve} 0 0 0 ${right} ${bottom + curve}`,
    `V ${height - corner}`,
    `Q ${right} ${height} ${right - corner} ${height}`,
    'H 0 Z',
  ].join(' ');
}

function NotchedArtwork({ children, arrow }) {
  const maskId = useId();
  const imageRef = useRef(null);
  const pathRef = useRef(null);

  useLayoutEffect(() => {
    const image = imageRef.current;
    const path = pathRef.current;
    function measure() {
      const width = image.clientWidth;
      const height = image.clientHeight;
      if (width > 108 && height > 108) path.setAttribute('d', notchPath(width, height));
    }
    const observer = new ResizeObserver(measure);
    observer.observe(image);
    measure();
    return () => observer.disconnect();
  }, []);

  return (
    <div className="notched-event__art">
      <svg className="notched-event__mask" width="0" height="0" aria-hidden="true">
        <defs>
          <clipPath id={maskId} clipPathUnits="userSpaceOnUse">
            <path ref={pathRef} />
          </clipPath>
        </defs>
      </svg>
      <div ref={imageRef} className="notched-event__image" style={{ clipPath: `url("#${maskId}")` }}>
        {children}
      </div>
      <span className="notched-event__arrow" aria-hidden="true">{arrow}</span>
    </div>
  );
}

export function NotchedEventSkeleton() {
  return (
    <div className="notched-event notched-event--loading" aria-hidden="true">
      <NotchedArtwork />
      <span className="notched-event__loading-title" />
      <span className="notched-event__loading-copy" />
      <div className="notched-event__tags"><span /><span /><span /></div>
    </div>
  );
}

export default function EventCard({ event, userRole }) {
  const eventUrl = `/events/${event.id}`;
  const start = new Date(event.start_at);
  const date = event.start_at && Number.isFinite(start.getTime())
    ? start.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Date to be announced';
  const remaining = event.remaining_seats ?? event.capacity ?? 0;
  const hasLiveRoom = userRole === 'ORGANIZER' || userRole === 'ADMIN';

  return (
    <article className="notched-event">
      <Link to={eventUrl} className="notched-event__link" aria-label={`View details for ${event.title}`}>
        <NotchedArtwork arrow={<ArrowUpRight size={20} strokeWidth={1.8} />}>
          <img src={eventImage(event)} alt="" loading="lazy" decoding="async" />
          <span className="notched-event__badge">{event.category || 'General'}</span>
        </NotchedArtwork>
        <h3>{event.title}</h3>
        {event.description && <p>{event.description}</p>}
        <ul className="notched-event__tags" aria-label="Event details">
          <li>{date}</li>
          <li>{event.location || 'KIIT Campus'}</li>
          <li>{remaining > 0 ? `${remaining} seats left` : 'Full'}</li>
        </ul>
      </Link>

      {hasLiveRoom && (
        <Link className="notched-event__room" to={`${eventUrl}/room`}>
          <Radio size={15} aria-hidden="true" />
          Launch live room
        </Link>
      )}
    </article>
  );
}
