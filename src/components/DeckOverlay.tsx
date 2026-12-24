import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Menu,
  Grid,
  Printer,
  Check,
  ListChecks,
} from 'lucide-react';
import { FEATURED_PROJECTS, PROFILE, WORKED_WITH } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectCardVisual } from './ProjectVisuals';

interface Slide {
  id: string;
  kind: 'title' | 'about' | 'project' | 'closing';
  title: string;
  slug?: string;
}

export const DeckOverlay: React.FC = () => {
  const { deckOpen, setDeckOpen, playClick } = usePortfolio();
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(
    FEATURED_PROJECTS.map((p) => p.slug)
  );
  const [mode, setMode] = useState<'quick' | 'full'>('quick');
  const [slideIdx, setSlideIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [overviewOpen, setOverviewOpen] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);

  const slides: Slide[] = useMemo(() => {
    const base: Slide[] = [
      { id: 'title', kind: 'title', title: 'Overview' },
      { id: 'about', kind: 'about', title: 'About' },
    ];
    for (const p of FEATURED_PROJECTS) {
      if (selectedSlugs.includes(p.slug)) {
        base.push({ id: p.slug, kind: 'project', title: p.title, slug: p.slug });
      }
    }
    base.push({ id: 'closing', kind: 'closing', title: "Let's talk" });
    return base;
  }, [selectedSlugs]);

  useEffect(() => {
    if (slideIdx >= slides.length) setSlideIdx(Math.max(0, slides.length - 1));
  }, [slides.length, slideIdx]);

  useEffect(() => {
    if (!deckOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        setSlideIdx((i) => Math.min(slides.length - 1, i + 1));
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        setSlideIdx((i) => Math.max(0, i - 1));
      } else if (e.key.toLowerCase() === 'g') {
        setOverviewOpen((v) => !v);
        setPickerOpen(false);
      } else if (e.key.toLowerCase() === 'l') {
        setPickerOpen((v) => !v);
        setOverviewOpen(false);
      } else if (e.key.toLowerCase() === 'e') {
        window.print();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deckOpen, slides.length]);

  if (!deckOpen) return null;

  const current = slides[slideIdx] || slides[0];
  const progressPct = ((slideIdx + 1) / Math.max(1, slides.length)) * 100;

  const toggleProject = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug)
        ? prev.length > 1
          ? prev.filter((s) => s !== slug)
          : prev
        : [...prev, slug]
    );
  };

  const renderSlide = (slide: Slide) => {
    if (slide.kind === 'title') {
      return (
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="eyebrow mb-4">PORTFOLIO · DECEMBER 2026</div>
            <h1 className="text-[44px] font-medium leading-[1.02] tracking-[-0.03em] text-white sm:text-[64px]">
              {PROFILE.name}
            </h1>
            <div className="mt-3 font-mono text-[13px] tracking-[0.12em] uppercase text-zinc-400">
              {PROFILE.role} · AI SYSTEMS & AGENTS
            </div>
            <p className="mt-6 max-w-xl text-[17px] leading-[1.6] text-zinc-300">
              {PROFILE.heroStatement}
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMode('quick');
                  setSlideIdx(1);
                }}
                className={`rounded-full px-4 py-2 font-mono text-[11px] tracking-[0.1em] transition-colors ${
                  mode === 'quick'
                    ? 'bg-white text-black'
                    : 'border border-white/20 text-zinc-200 hover:border-white/50'
                }`}
              >
                QUICK TOUR · ~4 MIN
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('full');
                  setSlideIdx(1);
                }}
                className={`rounded-full px-4 py-2 font-mono text-[11px] tracking-[0.1em] transition-colors ${
                  mode === 'full'
                    ? 'bg-white text-black'
                    : 'border border-white/20 text-zinc-200 hover:border-white/50'
                }`}
              >
                FULL DECK · ~20 MIN →
              </button>
              <button
                type="button"
                onClick={() => {
                  setPickerOpen(true);
                  setOverviewOpen(false);
                }}
                className="rounded-full border border-white/15 bg-white/5 px-4 py-2 font-mono text-[11px] tracking-[0.1em] text-zinc-300 hover:border-white/40"
              >
                CHOOSE PROJECTS · {selectedSlugs.length} OF {FEATURED_PROJECTS.length}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#0E1013] p-6 lg:col-span-5">
            <div className="eyebrow mb-4">CONTENTS</div>
            <ul className="divide-y divide-white/10">
              {slides.map((s, idx) => (
                <li key={s.id}>
                  <button
                    type="button"
                    onClick={() => {
                      playClick(580);
                      setSlideIdx(idx);
                    }}
                    className="flex w-full items-center justify-between py-3 text-left transition-colors hover:text-white"
                  >
                    <span className="flex items-center gap-3">
                      <span className="font-mono text-[11px] text-zinc-500">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <span className="text-[14px] text-zinc-200">{s.title}</span>
                    </span>
                    <span className="font-mono text-[11px] text-zinc-500">
                      {s.kind === 'project'
                        ? FEATURED_PROJECTS.find((p) => p.slug === s.slug)?.year
                        : '—'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      );
    }

    if (slide.kind === 'about') {
      return (
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0E1013] p-4">
              <img
                src="/clone-head.png"
                alt="Sneha Tyagi portrait visual"
                className="aspect-square w-full rounded-xl object-cover"
              />
              <div className="mt-3 flex items-center justify-between font-mono text-[10.5px] text-zinc-400">
                <span>{PROFILE.location}</span>
                <span>2019–2026</span>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7">
            <div className="eyebrow mb-4">02 / ABOUT</div>
            <h2 className="text-[32px] font-medium leading-[1.12] tracking-[-0.025em] sm:text-[46px]">
              <span className="text-zinc-500">I turn messy model demos </span>
              <span className="text-white">into systems that survive production.</span>
            </h2>
            <p className="mt-6 max-w-2xl text-[16px] leading-[1.65] text-zinc-300">
              Seven years shipping machine learning, retrieval engines, and agentic software end-to-end—from CUDA kernels and evaluation harnesses down to crisp, low-latency interfaces humans actually trust.
            </p>
            <div className="mt-8 border-t border-white/10 pt-6">
              <div className="eyebrow mb-3">CORE ECOSYSTEM</div>
              <div className="flex flex-wrap gap-2">
                {WORKED_WITH.slice(0, 10).map((t) => (
                  <span
                    key={t}
                    className="rounded border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[11px] text-zinc-300"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (slide.kind === 'project') {
      const p = FEATURED_PROJECTS.find((item) => item.slug === slide.slug);
      if (!p) return null;
      return (
        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <div className="eyebrow mb-3">
              {p.tag} · {p.year}
            </div>
            <h2 className="text-[36px] font-medium leading-[1.06] tracking-[-0.025em] text-white sm:text-[48px]">
              {p.title}
            </h2>
            <p className="mt-4 text-[16px] leading-[1.6] text-zinc-300">{p.summary}</p>
            <div className="mt-6 grid grid-cols-3 gap-3">
              {p.highlights.map((h) => (
                <div key={h.label} className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
                  <div className="font-mono text-[9.5px] uppercase tracking-[0.1em] text-zinc-500">
                    {h.label}
                  </div>
                  <div className="mt-1 text-xl font-semibold text-white">{h.value}</div>
                </div>
              ))}
            </div>
            {mode === 'full' && (
              <div className="mt-6 rounded-lg border border-white/10 bg-white/[0.02] p-4">
                <div className="eyebrow mb-2">TOOLS & STACK</div>
                <div className="font-mono text-[11.5px] text-zinc-300">{p.tools.join(' · ')}</div>
              </div>
            )}
          </div>
          <div className="lg:col-span-7">
            <ProjectCardVisual type={p.visualType} compact />
          </div>
        </div>
      );
    }

    return (
      <div className="mx-auto max-w-3xl text-center">
        <div className="eyebrow mb-4">END OF DECK</div>
        <h2 className="text-[40px] font-medium leading-[1.08] tracking-[-0.03em] text-white sm:text-[58px]">
          Building something hard with AI?{' '}
          <span className="text-zinc-500">Let&apos;s talk.</span>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-[17px] leading-[1.6] text-zinc-300">
          {PROFILE.availability}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href={`mailto:${PROFILE.email}`}
            className="rounded-full bg-white px-6 py-3 font-mono text-[12px] tracking-[0.08em] text-black hover:bg-zinc-200"
          >
            {PROFILE.email}
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-full border border-white/20 px-5 py-3 font-mono text-[12px] tracking-[0.08em] text-white hover:border-white/50"
          >
            EXPORT PDF
          </button>
        </div>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex flex-col justify-between bg-[#08090A] text-white"
      role="dialog"
      aria-label="Presentation deck mode"
    >
      {/* Top right close */}
      <div className="no-print flex items-center justify-between px-6 py-5 lg:px-10">
        <div className="font-mono text-[11px] tracking-[0.12em] text-zinc-400">
          {PROFILE.name.toUpperCase()} / DECK · {mode.toUpperCase()}
        </div>
        <button
          type="button"
          onClick={() => {
            playClick(420);
            setDeckOpen(false);
          }}
          aria-label="Exit deck mode"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-zinc-200 transition-colors hover:border-white/60 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Main Slide Canvas */}
      <div className="flex flex-1 items-center justify-center overflow-y-auto px-6 py-6 lg:px-12">
        {overviewOpen ? (
          <div className="mx-auto w-full max-w-5xl">
            <div className="mb-6 flex items-center justify-between">
              <div className="eyebrow">SLIDE OVERVIEW ({slides.length})</div>
              <button
                type="button"
                onClick={() => setOverviewOpen(false)}
                className="font-mono text-[11px] text-zinc-300 underline"
              >
                Back to slide
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setSlideIdx(idx);
                    setOverviewOpen(false);
                  }}
                  className={`rounded-xl border p-5 text-left transition-colors ${
                    idx === slideIdx
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/10 bg-[#0E1013] hover:border-white/30'
                  }`}
                >
                  <div className="font-mono text-[10px] text-zinc-500">
                    {String(idx + 1).padStart(2, '0')} / {s.kind.toUpperCase()}
                  </div>
                  <div className="mt-2 text-[16px] font-medium text-white">{s.title}</div>
                </button>
              ))}
            </div>
          </div>
        ) : pickerOpen ? (
          <div className="mx-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-[#0E1013] p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between">
              <div className="eyebrow">CHOOSE PROJECTS FOR DECK</div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="font-mono text-[11px] text-zinc-300 underline"
              >
                Done
              </button>
            </div>
            <div className="space-y-2.5">
              {FEATURED_PROJECTS.map((p) => {
                const checked = selectedSlugs.includes(p.slug);
                return (
                  <button
                    key={p.slug}
                    type="button"
                    onClick={() => toggleProject(p.slug)}
                    className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${
                      checked
                        ? 'border-blue-500/60 bg-blue-500/10'
                        : 'border-white/10 bg-white/[0.02] opacity-70'
                    }`}
                  >
                    <div>
                      <div className="text-[14px] font-medium text-white">{p.title}</div>
                      <div className="font-mono text-[10.5px] text-zinc-400">{p.subtitle}</div>
                    </div>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded ${
                        checked ? 'bg-blue-500 text-white' : 'border border-white/25'
                      }`}
                    >
                      {checked && <Check className="h-3.5 w-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          renderSlide(current)
        )}
      </div>

      {/* Bottom Floating Deck Pill & Controls */}
      <div className="no-print relative flex items-center justify-between px-6 py-5 lg:px-10">
        <div className="hidden items-center gap-2 font-mono text-[11px] text-zinc-500 sm:flex">
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
            disabled={slideIdx === 0}
            className="flex items-center gap-1 rounded border border-white/10 px-2.5 py-1.5 text-zinc-300 disabled:opacity-30 hover:border-white/30"
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Prev
          </button>
          <button
            type="button"
            onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
            disabled={slideIdx === slides.length - 1}
            className="flex items-center gap-1 rounded border border-white/10 px-2.5 py-1.5 text-zinc-300 disabled:opacity-30 hover:border-white/30"
          >
            Next <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {/* Floating Deck Menu Popover */}
        {menuOpen && (
          <div className="absolute right-6 bottom-16 z-20 w-72 rounded-xl border border-white/15 bg-[#111317] p-4 shadow-2xl lg:right-10">
            <div className="mb-3">
              <div className="mb-1.5 flex justify-between font-mono text-[10px] text-zinc-400">
                <span>PROGRESS</span>
                <span>
                  {String(slideIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-white/10">
                <div className="h-1 rounded-full bg-white transition-all" style={{ width: `${progressPct}%` }} />
              </div>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setMode('quick')}
                className={`rounded border px-2 py-1.5 font-mono text-[10px] ${
                  mode === 'quick' ? 'border-white bg-white text-black' : 'border-white/15 text-zinc-300'
                }`}
              >
                Quick ~4m
              </button>
              <button
                type="button"
                onClick={() => setMode('full')}
                className={`rounded border px-2 py-1.5 font-mono text-[10px] ${
                  mode === 'full' ? 'border-white bg-white text-black' : 'border-white/15 text-zinc-300'
                }`}
              >
                Full ~20m
              </button>
            </div>

            <div className="space-y-1 border-t border-white/10 pt-2.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() => {
                  setPickerOpen(true);
                  setOverviewOpen(false);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <ListChecks className="h-3.5 w-3.5" /> Choose projects
                </span>
                <span className="text-zinc-500">[L]</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setOverviewOpen(true);
                  setPickerOpen(false);
                  setMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <Grid className="h-3.5 w-3.5" /> Overview
                </span>
                <span className="text-zinc-500">[G]</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  window.print();
                  setMenuOpen(false);
                }}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
              >
                <span className="flex items-center gap-2">
                  <Printer className="h-3.5 w-3.5" /> Export PDF
                </span>
                <span className="text-zinc-500">[E]</span>
              </button>
              <button
                type="button"
                onClick={() => setDeckOpen(false)}
                className="flex w-full items-center justify-between rounded px-2 py-1.5 text-zinc-300 hover:bg-white/10 hover:text-white"
              >
                <span>Back to the site</span>
                <span className="text-zinc-500">[Esc]</span>
              </button>
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          className="ml-auto flex items-center gap-3 rounded-full border border-white/20 bg-[#14161A] px-4 py-2 font-mono text-[11px] tracking-[0.08em] text-white hover:border-white/50"
          aria-expanded={menuOpen}
          aria-label="Open deck controls menu"
        >
          <span>
            {String(slideIdx + 1).padStart(2, '0')} / {String(slides.length).padStart(2, '0')}
          </span>
          <Menu className="h-3.5 w-3.5 text-zinc-400" />
        </button>
      </div>
    </div>
  );
};
