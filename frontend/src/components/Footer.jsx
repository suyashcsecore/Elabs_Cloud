import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import CircularLogo from './CircularLogo';
import './wordmark-footer.css';

const wordmark = [...'E LABS'];
const columns = [
  {
    title: 'Navigation',
    links: [
      ['Home', '/'],
      ['Upcoming Events', '/#events'],
      ['Why ELabs', '/#why-elabs'],
      ['Community Stats', '/#community'],
    ],
  },
  {
    title: 'Programs',
    links: [
      ['InnovateX Hackathons', '/?category=Hackathon#events'],
      ['GenAI Workshops', '/?category=Workshop#events'],
      ['Alumni Talk Series', '/?category=Talk#events'],
      ['Room Check-In', '/scan'],
    ],
  },
  {
    title: 'Campus Buzz',
    links: [['ChitChat', '/chitchat'], ['Flashback', '/flashback']],
  },
];

export default function Footer() {
  const wordmarkRef = useRef(null);
  const rowRef = useRef(null);
  const baselineRef = useRef(null);
  const [revealed, setRevealed] = useState(false);
  const pointerGlint = useRef(null);

  useLayoutEffect(() => {
    const container = wordmarkRef.current;
    const row = rowRef.current;
    const baseline = baselineRef.current;
    let mounted = true;

    function fit() {
      if (!mounted) return;
      container.style.removeProperty('--wordmark-size');
      const size = parseFloat(getComputedStyle(row).fontSize);
      if (row.scrollWidth > container.clientWidth) {
        container.style.setProperty('--wordmark-size', `${size * container.clientWidth / row.scrollWidth}px`);
      }
      const descent = row.getBoundingClientRect().bottom - baseline.getBoundingClientRect().top;
      container.style.setProperty('--wordmark-descent', `${Math.max(0, descent)}px`);
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    document.fonts?.ready.then(fit);
    return () => {
      mounted = false;
      observer.disconnect();
      pointerGlint.current?.cancel();
    };
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setRevealed(true);
      observer.disconnect();
    }, { threshold: .3 });
    wordmarkRef.current.dataset.watching = 'true';
    observer.observe(wordmarkRef.current);
    return () => observer.disconnect();
  }, []);

  function glint(event) {
    if (event.pointerType !== 'mouse' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const glyph = event.currentTarget.firstElementChild;
    pointerGlint.current?.cancel();
    pointerGlint.current = glyph.animate([
      { backgroundPosition: '0% 0%' },
      { backgroundPosition: '100% 0%' },
    ], { duration: 640, easing: 'cubic-bezier(.4, 0, .2, 1)' });
  }

  return (
    <footer className="wordmark-footer" data-slot="wordmark-reveal-footer" data-revealed={revealed}>
      <div className="wordmark-footer__container">
        <div className="wordmark-footer__top">
          <div className="wordmark-footer__brand">
            <Link to="/" className="wordmark-footer__name">
              <CircularLogo size="sm" />
              <span>ELabs</span>
            </Link>
            <p>
              Official student-led technology society at Kalinga Institute of Industrial Technology (KIIT), Bhubaneswar. Building open projects, hosting hackathons, and fostering innovation.
            </p>
          </div>

          <div className="wordmark-footer__columns">
            {columns.map(({ title, links }) => (
              <nav key={title} aria-label={title}>
                <p>{title}</p>
                <ul>
                  {links.map(([label, to]) => (
                    <li key={to}><Link to={to}>{label}</Link></li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="wordmark-footer__band">
          <span className="wordmark-footer__identity"><span className="wordmark-footer__dot" aria-hidden="true" /> ELabs Cloud Platform</span>
          <span>Campus 15, KIIT University - Bhubaneswar</span>
        </div>

        <div ref={wordmarkRef} className="wordmark-footer__art" data-wordmark role="img" aria-label="ELabs">
          <div ref={rowRef} className="wordmark-footer__row" aria-hidden="true">
            {wordmark.map((letter, index) => (
              <span key={index} className="wordmark-footer__letter" style={{ '--letter-index': index }} onPointerEnter={glint}>
                <span>{letter === ' ' ? '\u00a0' : letter}</span>
              </span>
            ))}
            <span ref={baselineRef} className="wordmark-footer__baseline" />
          </div>
          <div className="wordmark-footer__floor" aria-hidden="true" />
          <div className="wordmark-footer__reflection" aria-hidden="true">
            <div>{wordmark.map((letter, index) => <span key={index}>{letter === ' ' ? '\u00a0' : letter}</span>)}</div>
          </div>
        </div>

        <div className="wordmark-footer__legal">
          <span>Copyright {new Date().getFullYear()} ELabs, KIIT Bhubaneswar</span>
          <span>Designed for student innovation.</span>
        </div>
      </div>
    </footer>
  );
}
