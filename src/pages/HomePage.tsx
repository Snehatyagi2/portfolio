import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ArrowDown, ArrowUp, X } from 'lucide-react';
import {
  PROFILE,
  FEATURED_PROJECTS,
  EARLIER_WORK,
  LAB_ITEMS,
  ESSAYS,
  MENTOR_GUIDES,
  type EssayItem,
  type MentorGuideItem,
} from '../data/portfolioData';
import { usePortfolio, AMBIENT_TRACKS } from '../context/PortfolioContext';
import { HeroWaveCanvas } from '../components/HeroWaveCanvas';
import { ProjectCardVisual } from '../components/ProjectVisuals';
import { FloatingCloneDock } from '../components/FloatingCloneDock';

export const HomePage: React.FC = () => {
  const { soundOn, toggleSound, trackIndex, setTrack, setDeckOpen, setResumeOpen, toggleClone, playClick } =
    usePortfolio();
  const [showAllArchive, setShowAllArchive] = useState(false);
  const [activeEssay, setActiveEssay] = useState<EssayItem | null>(null);
  const [activeGuide, setActiveGuide] = useState<MentorGuideItem | null>(null);
  const [activeSection, setActiveSection] = useState('hero');

  const visibleArchive = showAllArchive ? EARLIER_WORK : EARLIER_WORK.slice(0, 5);
  const fullProjects = FEATURED_PROJECTS.filter((p) => p.layout === 'full');
  const halfProjects = FEATURED_PROJECTS.filter((p) => p.layout === 'half');
  const leadEssay = ESSAYS[0];
  const secondaryEssays = ESSAYS.slice(1);

  useEffect(() => {
    const ids = ['hero', 'work', 'earlier', 'labs', 'writing', 'mentorship', 'footer'];
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-35% 0px -45% 0px' }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!activeEssay && !activeGuide) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveEssay(null);
        setActiveGuide(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeEssay, activeGuide]);

  return (
    <div className="min-h-screen">
      {/* 1. HERO SECTION (100vh forced dark editorial wave canvas) */}
      <section
        id="hero"
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden bg-[#08090A] text-white pt-14 lg:pt-0"
      >
        <div className="pointer-events-none absolute inset-0">
          <HeroWaveCanvas />
        </div>

        {/* Floating Top Utility Bar */}
        <div className="relative z-10 flex items-center justify-between px-5 pt-5 sm:px-8 sm:pt-7">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                playClick(500);
                toggleSound();
              }}
              className="font-mono text-[11px] tracking-[0.12em] text-zinc-300 transition-colors hover:text-white"
              aria-pressed={soundOn}
            >
              [ {soundOn ? 'SOUND ON' : 'SOUND OFF'} ]
            </button>
            <select
              aria-label="Select ambient melody"
              value={trackIndex}
              onChange={(e) => setTrack(Number(e.target.value))}
              className="hidden sm:inline-block rounded border border-white/15 bg-black/50 px-2 py-1 font-mono text-[10px] tracking-[0.08em] text-zinc-300 focus:border-white/40 focus:outline-none"
            >
              {AMBIENT_TRACKS.map((t) => (
                <option key={t.id} value={t.id} className="bg-[#090A0D] text-white">
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <button
              type="button"
              onClick={() => {
                playClick(540);
                setResumeOpen(true);
              }}
              className="hidden sm:inline font-mono text-[11px] tracking-[0.1em] text-zinc-300 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              RESUME
            </button>
            <button
              type="button"
              onClick={() => {
                playClick(560);
                setDeckOpen(true);
              }}
              className="hidden sm:inline font-mono text-[11px] tracking-[0.1em] text-zinc-300 underline decoration-white/30 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
            >
              DECK
            </button>
            <Link
              to="/contact"
              onClick={() => playClick(620)}
              className="inline-flex items-center gap-2 bg-white px-4 py-2.5 font-mono text-[11px] font-medium tracking-[0.1em] text-[#0A0B0D] transition-colors hover:bg-zinc-200"
            >
              <span>GET IN TOUCH</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* Bottom Statement + Clone Trigger */}
        <div className="relative z-10 border-t border-white/10 bg-gradient-to-t from-[#08090A] via-[#08090A]/80 to-transparent px-5 py-8 sm:px-8 sm:py-10">
          <div className="mx-auto flex max-w-7xl flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="mb-3 font-mono text-[10.5px] tracking-[0.14em] text-zinc-500">
                STATEMENT
              </div>
              <h1 className="font-mono text-[20px] font-light leading-[1.45] tracking-[-0.015em] text-[#F4F5F6] sm:text-[26px]">
                {PROFILE.heroStatement}
              </h1>
            </div>

            {/* Talk to My Clone Widget */}
            <div className="flex items-center justify-between gap-5 sm:justify-end">
              <div className="text-left sm:text-right">
                <div className="font-mono text-[12px] font-medium tracking-[0.12em] text-white">
                  TALK TO MY CLONE
                </div>
                <p className="mt-1 font-mono text-[11px] text-zinc-400">
                  A clone, not me. It answers out loud, in my voice.
                </p>
                <div className="mt-1.5 font-mono text-[10px] tracking-[0.1em] text-zinc-500">
                  [ SPACE ] OR TAP THE FACE
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  playClick(640);
                  toggleClone();
                }}
                aria-label="Talk to Sneha's AI clone"
                className="group relative flex h-[86px] w-[86px] shrink-0 items-center justify-center rounded-full border border-dashed border-white/25 p-1.5 transition-transform hover:scale-105 sm:h-[98px] sm:w-[98px]"
              >
                <span className="pointer-events-none absolute -inset-2 rounded-full border border-dashed border-white/10 animate-spin-slow" />
                <div className="relative h-full w-full overflow-hidden rounded-full border border-white/25 bg-[#0A0B0D]">
                  <img
                    src="/clone-head.png"
                    alt="AI Clone avatar"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                </div>
              </button>
            </div>
          </div>

          {/* Mobile secondary CTAs */}
          <div className="mt-6 flex items-center gap-5 border-t border-white/10 pt-4 sm:hidden">
            <a href="#work" className="font-mono text-[10.5px] tracking-[0.1em] text-zinc-300">
              SEE WORK ↓
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="font-mono text-[10.5px] tracking-[0.1em] text-zinc-300 underline underline-offset-4"
            >
              RESUME
            </button>
            <button
              type="button"
              onClick={() => setDeckOpen(true)}
              className="font-mono text-[10.5px] tracking-[0.1em] text-zinc-300 underline underline-offset-4"
            >
              DECK
            </button>
          </div>
        </div>
      </section>

      {/* 2. SELECTED WORK SECTION */}
      <section id="work" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-4">
            <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              Selected work
            </h2>
            <p className="text-[14px] text-[var(--text-secondary)]">
              Production LLM systems, retrieval engines, and inference infrastructure.
            </p>
          </div>
          <span className="eyebrow">04 CASE STUDIES</span>
        </div>

        {/* Full-width flagship cards */}
        <div className="space-y-12 sm:space-y-16">
          {fullProjects.map((project) => (
            <div key={project.slug} className="group">
              <Link
                to={`/case-study/${project.slug}`}
                onClick={() => playClick(560)}
                className="block"
              >
                <div className="overflow-hidden rounded-xl transition-transform duration-300 group-hover:scale-[1.006]">
                  <ProjectCardVisual type={project.visualType} />
                </div>
              </Link>
              <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                <div className="flex flex-wrap items-baseline gap-2.5">
                  <Link
                    to={`/case-study/${project.slug}`}
                    className="text-[17px] font-medium tracking-[-0.015em] text-[var(--text-primary)] underline-offset-4 hover:underline"
                  >
                    {project.title}
                  </Link>
                  <span className="text-[15px] text-[var(--text-secondary)]">
                    {project.subtitle}
                  </span>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
                  {project.externalUrl && (
                    <a
                      href={project.externalUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--text-primary)] underline underline-offset-4 hover:text-blue-400"
                    >
                      LIVE <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                    >
                      GITHUB <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                  <span>
                    {project.role} · {project.year}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Two half-width side-by-side cards */}
        <div className="mt-14 grid grid-cols-1 gap-8 md:grid-cols-2">
          {halfProjects.map((project) => (
            <div key={project.slug} className="group">
              <Link
                to={`/case-study/${project.slug}`}
                onClick={() => playClick(560)}
                className="block"
              >
                <div className="overflow-hidden rounded-xl transition-transform duration-300 group-hover:scale-[1.01]">
                  <ProjectCardVisual type={project.visualType} />
                </div>
              </Link>
              <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-baseline">
                <div>
                  <Link
                    to={`/case-study/${project.slug}`}
                    className="text-[16px] font-medium tracking-[-0.015em] text-[var(--text-primary)] underline-offset-4 hover:underline"
                  >
                    {project.title}
                  </Link>
                  <p className="mt-0.5 text-[14px] text-[var(--text-secondary)]">
                    {project.subtitle}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 font-mono text-[11px] text-[var(--text-muted)]">
                  {project.repoUrl && (
                    <a
                      href={project.repoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                    >
                      GITHUB <ArrowUpRight className="h-3 w-3" />
                    </a>
                  )}
                  <span>{project.year}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. EARLIER WORK TABLE */}
      <section id="earlier" className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16 hairline-t">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-4">
            <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              Earlier work
            </h2>
            <p className="text-[14px] text-[var(--text-secondary)]">
              Enterprise AI, multimodal pipelines, and ML platforms.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playClick(520);
              setShowAllArchive((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <span>{showAllArchive ? 'Show fewer' : `Full archive (${EARLIER_WORK.length})`}</span>
            {showAllArchive ? <ArrowUp className="h-3.5 w-3.5" /> : <ArrowDown className="h-3.5 w-3.5" />}
          </button>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] hairline-t hairline-b">
          {visibleArchive.map((item) => {
            const inner = (
              <div className="grid grid-cols-12 items-baseline gap-3 py-4 transition-colors hover:bg-[var(--bg-surface)]/70 sm:px-2">
                <div className="col-span-4 text-[14.5px] font-medium text-[var(--text-primary)] sm:col-span-3">
                  {item.company}
                </div>
                <div className="col-span-6 text-[13.5px] text-[var(--text-secondary)] sm:col-span-7">
                  {item.description}
                </div>
                <div className="col-span-2 text-right font-mono text-[11.5px] text-[var(--text-muted)]">
                  {item.year}
                </div>
              </div>
            );
            return item.slug ? (
              <Link key={item.company} to={`/case-study/${item.slug}`} className="block">
                {inner}
              </Link>
            ) : item.url ? (
              <a
                key={item.company}
                href={item.url}
                target="_blank"
                rel="noreferrer"
                className="block"
              >
                {inner}
              </a>
            ) : (
              <div key={item.company}>{inner}</div>
            );
          })}
        </div>
      </section>

      {/* 4. LABS PREVIEW SECTION */}
      <section id="labs" className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 hairline-t">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-4">
            <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              Labs
            </h2>
            <p className="text-[14px] text-[var(--text-secondary)]">
              Side projects and explorations where I test new AI surfaces and tooling.
            </p>
          </div>
          <Link
            to="/labs"
            className="inline-flex items-center gap-1 font-mono text-[11.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            All experiments <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {LAB_ITEMS.slice(0, 4).map((lab) => (
            <Link
              key={lab.id}
              to="/labs"
              className="group flex flex-col"
            >
              <div
                className="relative flex aspect-square items-end overflow-hidden rounded-xl p-5 hairline-all transition-transform duration-300 group-hover:scale-[1.015]"
                style={{
                  background: `radial-gradient(circle at 20% 20%, ${lab.palette[1]}44, transparent 58%), linear-gradient(155deg, ${lab.palette[0]} 0%, #090A0C 100%)`,
                }}
              >
                <span className="absolute right-4 top-4 rounded bg-black/50 px-2 py-0.5 font-mono text-[9.5px] tracking-[0.12em] text-zinc-200 backdrop-blur-sm">
                  {lab.status}
                </span>
                <div>
                  <div className="font-mono text-[9.5px] tracking-[0.14em] text-zinc-300/80">
                    {lab.category}
                  </div>
                  <div
                    className="mt-1 font-condensed text-[28px] font-extrabold leading-none tracking-tight text-white"
                    style={{ textShadow: `0 4px 24px ${lab.palette[1]}66` }}
                  >
                    {lab.title}
                  </div>
                </div>
              </div>
              <h3 className="mt-3.5 text-[15px] font-medium text-[var(--text-primary)] group-hover:underline underline-offset-4">
                {lab.title}
              </h3>
              <p className="mt-1 line-clamp-3 text-[13px] leading-[1.5] text-[var(--text-secondary)]">
                {lab.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. WRITING SECTION */}
      <section id="writing" className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 hairline-t">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-4">
            <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              Writing
            </h2>
            <p className="text-[14px] text-[var(--text-secondary)]">
              Notes on agents, evals, retrieval, and shipping AI systems.
            </p>
          </div>
          <a
            href="https://substack.com/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 font-mono text-[11.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            All writing on Substack <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Lead Featured Essay */}
        <button
          type="button"
          onClick={() => setActiveEssay(leadEssay)}
          className="group grid w-full grid-cols-1 gap-6 pb-12 text-left hairline-b lg:grid-cols-12 lg:items-end"
        >
          <div className="lg:col-span-7">
            <div className="font-mono text-[11px] text-[var(--text-muted)]">{leadEssay.date}</div>
            <h3 className="mt-2.5 text-[34px] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] transition-opacity group-hover:opacity-80 sm:text-[48px]">
              {leadEssay.title}
            </h3>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              {leadEssay.excerpt}
            </p>
            <span className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--text-primary)] underline-offset-4 group-hover:underline">
              Read essay <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>

        {/* Secondary Essays Grid */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2">
          {secondaryEssays.map((essay) => (
            <button
              key={essay.id}
              type="button"
              onClick={() => setActiveEssay(essay)}
              className="group text-left"
            >
              <div className="font-mono text-[11px] text-[var(--text-muted)]">
                {essay.date} · {essay.readTime}
              </div>
              <h4 className="mt-2 text-[22px] font-medium tracking-[-0.02em] text-[var(--text-primary)] underline-offset-4 group-hover:underline">
                {essay.title}
              </h4>
              <p className="mt-2 text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                {essay.excerpt}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* 6. MENTORSHIP & JUNIOR GUIDANCE SECTION */}
      <section id="mentorship" className="mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20 hairline-t">
        <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <div className="flex flex-wrap items-baseline gap-4">
            <h2 className="text-[20px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
              For juniors &amp; mentorship
            </h2>
            <p className="text-[14px] text-[var(--text-secondary)]">
              Lessons I learned the hard way—shared openly so your path into AI is faster.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex items-center gap-1 font-mono text-[11.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            Ask for guidance / 1:1 <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {MENTOR_GUIDES.map((guide) => (
            <button
              key={guide.id}
              type="button"
              onClick={() => setActiveGuide(guide)}
              className="group flex flex-col justify-between rounded-xl bg-[var(--bg-surface)] p-6 text-left hairline-all transition-colors hover:border-[var(--border-strong)]"
            >
              <div>
                <div className="eyebrow mb-3 text-[var(--accent-active)]">{guide.tag}</div>
                <h3 className="text-[18px] font-medium leading-[1.3] tracking-[-0.015em] text-[var(--text-primary)] group-hover:underline underline-offset-4">
                  {guide.title}
                </h3>
                <p className="mt-2.5 text-[13.5px] leading-[1.6] text-[var(--text-secondary)]">
                  {guide.summary}
                </p>
              </div>
              <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-primary)]">
                Read playbook <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 7. FOOTER */}
      <footer id="footer" className="mx-auto max-w-7xl px-5 pt-16 pb-10 sm:px-8 sm:pt-24 hairline-t">
        <div className="max-w-4xl pb-16 sm:pb-24">
          <h2 className="text-[30px] font-medium leading-[1.15] tracking-[-0.03em] sm:text-[46px]">
            <span className="text-[var(--text-muted)]">
              Hiring a Staff AI engineer, or building something that needs one?{' '}
            </span>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-8 transition-colors hover:decoration-[var(--text-primary)]"
            >
              Let&apos;s talk <ArrowUpRight className="h-7 w-7 sm:h-9 sm:w-9" />
            </Link>
          </h2>
        </div>

        <div className="flex flex-col justify-between gap-4 pt-6 font-mono text-[11px] text-[var(--text-muted)] hairline-t sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            <span>© 2026 {PROFILE.name}</span>
            <span>·</span>
            <span>{PROFILE.location}</span>
            <span>·</span>
            <Link to="/privacy" className="hover:text-[var(--text-primary)] underline-offset-4 hover:underline">
              Privacy
            </Link>
          </div>

          <div className="flex items-center gap-5">
            <a
              href="https://www.linkedin.com/in/sneha-tyagi-750b31276/"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--text-primary)]"
            >
              LinkedIn
            </a>
            <a
              href="https://github.com/Snehatyagi2"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--text-primary)]"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => setResumeOpen(true)}
              className="hover:text-[var(--text-primary)]"
            >
              Resume
            </button>
            <button
              type="button"
              onClick={() => setDeckOpen(true)}
              className="hover:text-[var(--text-primary)]"
            >
              Deck
            </button>
          </div>
        </div>
      </footer>

      {/* Essay Reader Modal */}
      {activeEssay && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-label={activeEssay.title}
          onClick={() => setActiveEssay(null)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] sm:p-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                {activeEssay.date} · {activeEssay.readTime}
              </span>
              <button
                type="button"
                onClick={() => setActiveEssay(null)}
                aria-label="Close essay"
                className="flex h-8 w-8 items-center justify-center rounded-full hairline-all hover:border-[var(--border-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="text-[28px] font-medium leading-[1.15] tracking-[-0.025em] sm:text-[34px]">
              {activeEssay.title}
            </h3>
            <div className="mt-6 space-y-4 text-[15.5px] leading-[1.75] text-[var(--text-secondary)]">
              {activeEssay.content.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Mentor Guide Reader Modal */}
      {activeGuide && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-label={activeGuide.title}
          onClick={() => setActiveGuide(null)}
        >
          <div
            className="relative max-h-[85vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="eyebrow text-[var(--accent-active)]">{activeGuide.tag} · PLAYBOOK</span>
              <button
                type="button"
                onClick={() => setActiveGuide(null)}
                aria-label="Close guide"
                className="flex h-8 w-8 items-center justify-center rounded-full hairline-all hover:border-[var(--border-strong)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="text-[24px] font-medium leading-[1.2] tracking-[-0.02em]">
              {activeGuide.title}
            </h3>
            <p className="mt-3 text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
              {activeGuide.summary}
            </p>
            <ul className="mt-6 space-y-3">
              {activeGuide.tips.map((tip, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-lg bg-[var(--bg-canvas)] p-3.5 text-[14px] leading-[1.55] text-[var(--text-secondary)] hairline-all"
                >
                  <span className="font-mono text-[11px] text-[var(--accent-active)]">0{idx + 1}</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex items-center justify-between pt-4 hairline-t">
              <span className="font-mono text-[11px] text-[var(--text-muted)]">
                Have a specific question?
              </span>
              <Link
                to="/contact"
                onClick={() => setActiveGuide(null)}
                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2 font-mono text-[11px] font-medium text-[var(--cta-text)]"
              >
                Reach out <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Floating Persistent Clone Dock */}
      <FloatingCloneDock activeSection={activeSection} />
    </div>
  );
};
