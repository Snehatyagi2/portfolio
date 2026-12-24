import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MapPin, Play, Menu, X, Sun, Moon } from 'lucide-react';
import { PROFILE, WORKED_WITH } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

const NAV_ITEMS = [
  { num: '01', label: 'WORK', to: '/' },
  { num: '02', label: 'LAB', to: '/labs' },
  { num: '03', label: 'ABOUT', to: '/about' },
  { num: '04', label: 'CONTACT', to: '/contact' },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const {
    theme,
    toggleTheme,
    setDeckOpen,
    playClick,
    mobileMenuOpen,
    setMobileMenuOpen,
    setCloneOpen,
  } = usePortfolio();

  const isNavActive = (to: string) => {
    if (to === '/') {
      return location.pathname === '/' || location.pathname.startsWith('/case-study');
    }
    return location.pathname.startsWith(to);
  };

  return (
    <>
      {/* Desktop Fixed Left Sidebar */}
      <aside className="no-print fixed inset-y-0 left-0 z-40 hidden w-[252px] flex-col justify-between bg-[var(--bg-sidebar)] hairline-r lg:flex">
        <div className="flex flex-col">
          {/* Header Block */}
          <div className="px-6 pt-7 pb-6 hairline-b">
            <Link
              to="/"
              onClick={() => {
                playClick(520);
                setCloneOpen(false);
              }}
              className="group block"
            >
              <div className="eyebrow mb-1.5">{PROFILE.eyebrow}</div>
              <div className="text-[19px] font-semibold tracking-[-0.02em] text-[var(--text-primary)] transition-opacity group-hover:opacity-80">
                {PROFILE.name}
              </div>
            </Link>
            <p className="mt-3.5 text-[12.5px] leading-[1.55] text-[var(--text-secondary)]">
              {PROFILE.sidebarBio}
            </p>
            <div className="mt-4 flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)]">
              <MapPin className="h-3 w-3 shrink-0" strokeWidth={1.75} />
              <span>{PROFILE.location}</span>
            </div>
          </div>

          {/* Worked With Marquee */}
          <div className="py-5 hairline-b">
            <div className="eyebrow px-6 mb-3">STACK & ECOSYSTEM</div>
            <div className="marquee-mask relative overflow-hidden">
              <div className="flex w-max animate-marquee items-center gap-6 px-3 hover:[animation-play-state:paused]">
                {[...WORKED_WITH, ...WORKED_WITH].map((item, idx) => (
                  <span
                    key={`${item}-${idx}`}
                    className="whitespace-nowrap text-[12px] font-semibold tracking-[-0.01em] text-[var(--text-muted)] opacity-75 transition-opacity hover:opacity-100"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Numbered Vertical Nav */}
          <nav className="px-3.5 py-6" aria-label="Primary navigation">
            <ul className="space-y-1">
              {NAV_ITEMS.map((item) => {
                const active = isNavActive(item.to);
                return (
                  <li key={item.num}>
                    <Link
                      to={item.to}
                      onClick={() => {
                        playClick(580);
                        setCloneOpen(false);
                      }}
                      className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 font-mono text-[11px] tracking-[0.08em] transition-colors ${
                        active
                          ? 'bg-[var(--bg-nav-active)] text-[var(--text-primary)]'
                          : 'text-[var(--text-secondary)] hover:bg-[var(--bg-nav-active)]/50 hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <span
                        className={
                          active ? 'text-[var(--accent-active)] font-medium' : 'text-[var(--text-muted)]'
                        }
                      >
                        {item.num}
                      </span>
                      <span className="text-[var(--text-muted)]">/</span>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="px-4 pb-5 pt-4 space-y-3 hairline-t">
          <button
            type="button"
            onClick={() => {
              playClick(640);
              setDeckOpen(true);
            }}
            className="flex w-full items-center justify-between rounded-md bg-[var(--bg-surface)] px-3.5 py-2.5 font-mono text-[11px] tracking-[0.1em] text-[var(--text-primary)] hairline-all transition-colors hover:border-[var(--border-strong)]"
          >
            <span>VIEW DECK</span>
            <Play className="h-2.5 w-2.5 fill-current" />
          </button>

          <div className="flex items-center justify-between px-1 pt-0.5">
            <span className="eyebrow flex items-center gap-1.5">
              {theme === 'dark' ? <Moon className="h-3 w-3" /> : <Sun className="h-3 w-3" />}
              THEME
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={theme === 'dark'}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              onClick={() => {
                playClick(460);
                toggleTheme();
              }}
              className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                theme === 'dark' ? 'bg-blue-500' : 'bg-orange-500'
              }`}
            >
              <span
                className={`h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ${
                  theme === 'dark' ? 'translate-x-4' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Slim Top Header */}
      <header className="no-print fixed inset-x-0 top-0 z-50 flex h-14 items-center justify-between bg-[var(--bg-sidebar)]/90 px-4 backdrop-blur-md hairline-b lg:hidden">
        <Link
          to="/"
          onClick={() => {
            setMobileMenuOpen(false);
            setCloneOpen(false);
          }}
          className="flex items-center gap-2.5"
        >
          <span className="text-[14px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
            {PROFILE.name}
          </span>
          <span className="font-mono text-[10px] tracking-[0.08em] text-[var(--text-muted)]">
            BLR
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Toggle color theme"
            onClick={toggleTheme}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-secondary)] hairline-all"
          >
            {theme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-primary)] hairline-all"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile Full-Screen Drawer */}
      {mobileMenuOpen && (
        <div className="no-print fixed inset-0 z-40 flex flex-col justify-between bg-[var(--bg-canvas)] px-6 pt-24 pb-8 lg:hidden animate-fade-in-up">
          <div>
            <div className="eyebrow mb-4">NAVIGATION</div>
            <nav aria-label="Mobile navigation">
              <ul className="space-y-4">
                {NAV_ITEMS.map((item) => {
                  const active = isNavActive(item.to);
                  return (
                    <li key={item.num} className="hairline-b pb-4">
                      <Link
                        to={item.to}
                        onClick={() => {
                          setMobileMenuOpen(false);
                          setCloneOpen(false);
                        }}
                        className="flex items-baseline gap-4 text-[26px] font-medium tracking-[-0.02em]"
                      >
                        <span
                          className={`font-mono text-[13px] ${
                            active ? 'text-[var(--accent-active)]' : 'text-[var(--text-muted)]'
                          }`}
                        >
                          {item.num} /
                        </span>
                        <span className="text-[var(--text-primary)] capitalize">
                          {item.label.toLowerCase()}
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>

          <div className="space-y-4">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setDeckOpen(true);
              }}
              className="flex w-full items-center justify-between rounded-md bg-[var(--bg-surface)] px-4 py-3.5 font-mono text-[12px] tracking-[0.1em] text-[var(--text-primary)] hairline-all"
            >
              <span>VIEW DECK</span>
              <Play className="h-3 w-3 fill-current" />
            </button>
            <div className="font-mono text-[11px] text-[var(--text-muted)]">
              {PROFILE.location} · {PROFILE.email}
            </div>
          </div>
        </div>
      )}
    </>
  );
};
