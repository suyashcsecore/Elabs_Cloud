import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowDown } from 'lucide-react';
import NavGlowButton from '../components/NavGlowButton';
import navGlowStyles from '../components/nav-glow-button.css?raw';
import ShaderCanvas from '../components/ShaderCanvas';
import ArchiveBlackHole from '../components/ArchiveBlackHole';
import lightSpeedShader from '../components/light-speed.glsl?raw';
import StellarTypography, { stellarSkyPoints } from '../components/StellarTypography';
import stellarSky from '../assets/space/stellar-sky.webp';
import stellarPoster from '../assets/space/stellar-galaxy.webp';
import { tiltGlass, resetGlass } from '../lib/tilt-glass';
import tiltGlassStyles from '../components/tilt-glass.css?raw';
import archiveCardStyles from './flashback-archive-cards.css?raw';
import './flashback-stellar.css';

export default function Flashback() {
  const archive = useRef(null);
  const [archiveDocument, setArchiveDocument] = useState(null);
  const [archiveSections, setArchiveSections] = useState(null);
  const { hero: archiveHero, overview, chapterActions } = archiveSections ?? {};

  useEffect(() => {
    if (!archiveDocument?.documentElement) return;
    function findSections() {
      const hero = archiveDocument.getElementById('hero');
      const overview = archiveDocument.getElementById('overview');
      if (!hero || !overview) return false;
      const chapterActions = hero.querySelector('[data-archive-chapters-fallback]')?.parentElement;
      setArchiveSections({ hero, overview, chapterActions });
      return true;
    }

    if (findSections()) return;
    const observer = new MutationObserver(() => {
      if (findSections()) observer.disconnect();
    });
    observer.observe(archiveDocument.documentElement, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [archiveDocument]);

  useEffect(() => {
    if (!overview) return;
    const cards = overview.querySelectorAll(':scope > div > .space-y-28 > .grid');
    for (const card of cards) {
      card.classList.add('tilt-glass', 'archive-event-card');
      card.addEventListener('pointermove', tiltGlass);
      card.addEventListener('pointerleave', resetGlass);
      card.addEventListener('pointercancel', resetGlass);
    }
    return () => {
      for (const card of cards) {
        card.classList.remove('tilt-glass', 'archive-event-card');
        card.removeEventListener('pointermove', tiltGlass);
        card.removeEventListener('pointerleave', resetGlass);
        card.removeEventListener('pointercancel', resetGlass);
      }
    };
  }, [overview]);

  function showArchive() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    archive.current?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth' });
    archive.current?.focus({ preventScroll: true });
  }

  return (
    <div className="w-full bg-[#03050c]">
      <StellarTypography
        word="FLASHBACK"
        brand="E Labs"
        caption="E Labs Flashback"
        skyPoints={stellarSkyPoints}
        headerAction={false}
        autoplayOnly
        skyImage={stellarSky}
        posterImage={stellarPoster}
      >
        <section className="flashback-dawn" aria-labelledby="flashback-archive-title">
          <picture aria-hidden="true">
            <source media="(max-aspect-ratio: 4/5)" srcSet="https://cdn.21st.dev/assets/mirror/b0/b0c81bb096ae61bc037653be95701cec2546f0c4a443e01bd9940be1e099e11e.webp" />
            <img src="https://cdn.21st.dev/assets/mirror/ca/ca227d7d29c0588d30e7cfe5b05866995580fc48a9ad02e12ad0b315c8e7fb92.webp" alt="" />
          </picture>
          <h2 id="flashback-archive-title">The event archive</h2>
          <NavGlowButton type="button" always glowColor="blue" className="min-h-11 px-4 py-2" onClick={showArchive}>
            Explore the archive <ArrowDown size={21} aria-hidden="true" />
          </NavGlowButton>
        </section>
      </StellarTypography>
      <div ref={archive} tabIndex={-1} className="scroll-mt-24">
        <iframe
          src="/life-in-japan-landing/dist/public/index.html"
          title="E Labs Flashback event archive"
          className="block h-[calc(100svh-4rem)] w-full border-0"
          loading="eager"
          onLoad={(event) => {
            setArchiveSections(null);
            setArchiveDocument(event.currentTarget.contentDocument);
          }}
        />
        {archiveHero && createPortal(
          <>
            <style>{`
              #hero { isolation: isolate; }
              #hero > .archive-light-speed { position: absolute; inset: 0; z-index: -1; width: 100%; height: 100%; display: block; pointer-events: none; background: #000; }
              ${navGlowStyles}
              #hero :has(> .archive-chapters-glow) > [data-archive-chapters-fallback] { display: none; }
              #hero .archive-chapters-glow { min-height: 46px; padding: 0 22px; font-weight: 650; }
            `}</style>
            <ShaderCanvas fragmentSource={lightSpeedShader} className="archive-light-speed" maxPixelRatio={2} />
          </>,
          archiveHero,
        )}
        {chapterActions && createPortal(
          <NavGlowButton
            type="button"
            always
            glowColor="green"
            className="archive-chapters-glow"
            onClick={() => overview.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })}
          >
            Explore Chapters
          </NavGlowButton>,
          chapterActions,
        )}
        {overview && createPortal(
          <>
            <style>{`
              #overview { position: relative; isolation: isolate; }
              .archive-black-hole-canvas { display: block; width: 100%; height: 100%; opacity: 0; }
              .archive-black-hole-canvas[data-ready="true"] { opacity: 1; }
              ${tiltGlassStyles}
              ${archiveCardStyles}
            `}</style>
            <ArchiveBlackHole />
          </>,
          overview,
        )}
      </div>
    </div>
  );
}
