import { useEffect, useRef } from 'react';
import './community-gradient.css';

const defaultStats = [
  { label: 'Events Organized', value: '45+' },
  { label: 'Student Participants', value: '3,200+' },
  { label: 'Workshops Conducted', value: '60+' },
  { label: 'Active Community Members', value: '1,500+' },
];

const appearances = [
  { icon: 'events', from: '#a955ff', to: '#ea51ff', base: 280, spread: 300 },
  { icon: 'students', from: '#56ccf2', to: '#2f80ed', base: 220, spread: 200 },
  { icon: 'workshops', from: '#ff9966', to: '#ff5e62', base: 30, spread: 200 },
  { icon: 'community', from: '#80ff72', to: '#7ee8fa', base: 120, spread: 200 },
];

const statGlyphs = {
  events: {
    outline: 'M6 7.5h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2ZM9 5v5m10-5v5M4 12h20',
    detail: 'M14 14.5l1.1 2.7 2.9 1.1-2.9 1.1-1.1 2.6-1.1-2.6-2.9-1.1 2.9-1.1Z',
  },
  students: {
    outline: 'm3.5 11.5 10.5-5 10.5 5-10.5 5ZM8 14v5c2.8 3 9.2 3 12 0v-5',
    detail: 'm14 11.5 10.5 5V20m-2 2h4',
  },
  workshops: {
    outline: 'M7 5h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM5 10h18',
    detail: 'm10 13.5-2.5 3 2.5 3m8-6 2.5 3-2.5 3m-3-6-2 6M8 7.5h.1m3 0h.1',
  },
  community: {
    outline: 'M9 10.5a5 5 0 0 1 10 0M5.5 19a5.5 5.5 0 0 1 8.5 3m8.5-3a5.5 5.5 0 0 0-8.5 3M9 10.5l-3.5 6m13.5-6 3.5 6',
    detail: 'M14 8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5ZM5.5 15a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm17 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
  },
};

function StatIcon({ icon }) {
  const { outline, detail } = statGlyphs[icon];
  return (
    <span className="community-gradient__icon" aria-hidden="true">
      <svg viewBox="0 0 28 28" fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={outline} stroke="currentColor" strokeWidth="1.35" />
        <path d={detail} className="community-gradient__icon-detail" strokeWidth="1.25" />
      </svg>
    </span>
  );
}

function moveSpotlight(section, clientX, clientY) {
  const sectionBounds = section.getBoundingClientRect();
  const positions = Array.from(section.querySelectorAll('[data-glow]'), (card) => {
    const bounds = card.getBoundingClientRect();
    return [card, clientX - bounds.left, clientY - bounds.top];
  });
  section.style.setProperty('--glow-pointer-progress', clientX / Math.max(1, window.innerWidth));
  section.style.setProperty('--section-glow-x', `${clientX - sectionBounds.left}px`);
  section.style.setProperty('--section-glow-y', `${clientY - sectionBounds.top}px`);
  for (const [card, x, y] of positions) {
    card.style.setProperty('--glow-x', `${x}px`);
    card.style.setProperty('--glow-y', `${y}px`);
  }
  section.dataset.spotlight = 'active';
}

export default function CommunityStats({ stats = defaultStats }) {
  const looping = stats.length > 1;
  const pointerFrame = useRef(0);
  const pendingPointer = useRef(null);

  useEffect(() => () => cancelAnimationFrame(pointerFrame.current), []);

  function queueSpotlight(event) {
    if (event.pointerType === 'touch') return;
    pendingPointer.current = [event.currentTarget, event.clientX, event.clientY];
    if (!pointerFrame.current) {
      pointerFrame.current = requestAnimationFrame(() => {
        pointerFrame.current = 0;
        moveSpotlight(...pendingPointer.current);
      });
    }
  }

  function clearSpotlight(event) {
    cancelAnimationFrame(pointerFrame.current);
    pointerFrame.current = 0;
    delete event.currentTarget.dataset.spotlight;
  }

  return (
    <section
      id="community"
      aria-labelledby="community-stats-title"
      className="community-gradient"
      onPointerMove={queueSpotlight}
      onPointerLeave={clearSpotlight}
    >
      <div className="community-gradient__cosmos" aria-hidden="true">
        <div className="community-gradient__orbits">
          <span className="community-gradient__arc community-gradient__arc--outer" />
          <span className="community-gradient__arc community-gradient__arc--middle" />
          <span className="community-gradient__arc community-gradient__arc--core" />
          <span className="community-gradient__satellite" />
          <span className="community-gradient__satellite community-gradient__satellite--outer-return" />
          <span className="community-gradient__satellite community-gradient__satellite--inner" />
          <span className="community-gradient__satellite community-gradient__satellite--middle-return" />
          <span className="community-gradient__satellite community-gradient__satellite--core" />
          <span className="community-gradient__satellite community-gradient__satellite--core-return" />
        </div>
        <span className="community-gradient__meteor" />
        <span className="community-gradient__meteor community-gradient__meteor--second" />
        <span className="community-gradient__meteor community-gradient__meteor--third" />
      </div>
      <h2 id="community-stats-title" className="community-gradient__title">Community in numbers</h2>
      <div className="community-gradient__viewport" data-loop={looping} tabIndex={looping ? 0 : undefined} role="group" aria-label="Community stat cards">
        <div className="community-gradient__track" style={{ '--stat-count': Math.max(1, stats.length) }}>
          {(looping ? [false, true] : [false]).map((duplicate) => (
            <ul key={String(duplicate)} className="community-gradient__list" aria-hidden={duplicate || undefined}>
              {stats.map((item, index) => {
                const { icon, from, to, base, spread } = appearances[index % appearances.length];
                return (
                  <li key={item.label} className="community-gradient__item" data-glow=""
                    style={{ '--stat-from': from, '--stat-to': to, '--glow-base': base, '--glow-spread': spread }}
                  >
                    <span className="community-gradient__halo" aria-hidden="true" />
                    <StatIcon icon={icon} />
                    <span className="community-gradient__text">
                      <strong>{item.value}</strong>
                      <span>{item.label}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
}
