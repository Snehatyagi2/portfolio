import React, { useEffect, useState } from 'react';
import { usePortfolio } from '../context/PortfolioContext';
import { SECTION_NUDGES } from '../data/portfolioData';

export const FloatingCloneDock: React.FC<{ activeSection?: string }> = ({
  activeSection = 'work',
}) => {
  const { cloneOpen, toggleClone, playClick } = usePortfolio();
  const [visible, setVisible] = useState(false);
  const [typed, setTyped] = useState('');
  const target = SECTION_NUDGES[activeSection] || SECTION_NUDGES.work;

  useEffect(() => {
    const onScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.65);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let i = 0;
    setTyped('');
    const id = window.setInterval(() => {
      i += 1;
      setTyped(target.slice(0, i));
      if (i >= target.length) window.clearInterval(id);
    }, 28);
    return () => window.clearInterval(id);
  }, [target]);

  if (!visible || cloneOpen) return null;

  return (
    <div className="no-print fixed right-5 bottom-5 z-40 flex items-center gap-3 animate-fade-in-up">
      <button
        type="button"
        onClick={() => {
          playClick(600);
          toggleClone();
        }}
        className="hidden sm:flex items-center rounded border border-black/15 bg-white/95 px-3 py-2 font-mono text-[11px] text-zinc-900 shadow-lg backdrop-blur-md transition-colors hover:border-blue-500/60 dark:border-white/20 dark:bg-[#0E1013]/95 dark:text-zinc-100"
      >
        <span>{typed}</span>
        <span className="caret-blink ml-0.5 inline-block h-[0.95em] w-[1.5px] bg-[var(--text-primary)]" />
      </button>

      <button
        type="button"
        onClick={() => {
          playClick(600);
          toggleClone();
        }}
        aria-label="Open AI clone"
        className="group relative flex h-14 w-14 items-center justify-center rounded-full border border-dashed border-white/30 bg-[#08090A] p-1 transition-transform hover:scale-105"
      >
        <div className="h-full w-full overflow-hidden rounded-full border border-white/20">
          <img
            src="/clone-head.png"
            alt="AI Clone"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
          />
        </div>
        <span className="absolute right-0.5 top-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#08090A] bg-emerald-400" />
      </button>
    </div>
  );
};
