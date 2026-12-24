import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Info, X } from 'lucide-react';
import { FEATURED_PROJECTS } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { ProjectCardVisual, ArchitectureDiagram } from '../components/ProjectVisuals';
import { FloatingCloneDock } from '../components/FloatingCloneDock';

export const CaseStudyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { openLightbox, playClick } = usePortfolio();
  const [infoDrawerOpen, setInfoDrawerOpen] = useState(false);

  const projectIndex = Math.max(
    0,
    FEATURED_PROJECTS.findIndex((p) => p.slug === slug)
  );
  const project = FEATURED_PROJECTS[projectIndex];
  const nextProject = FEATURED_PROJECTS[(projectIndex + 1) % FEATURED_PROJECTS.length];

  const MetadataPanel = () => (
    <div className="space-y-6 font-mono text-[11px]">
      <div>
        <div className="eyebrow mb-1.5">PROJECT</div>
        <div className="text-[var(--text-primary)]">{project.title}</div>
      </div>
      <div>
        <div className="eyebrow mb-1.5">COMPANY</div>
        <div className="text-[var(--text-primary)]">{project.company}</div>
      </div>
      <div>
        <div className="eyebrow mb-1.5">ROLE</div>
        <div className="text-[var(--text-primary)]">{project.role}</div>
      </div>
      <div>
        <div className="eyebrow mb-1.5">DURATION</div>
        <div className="text-[var(--text-primary)]">{project.duration}</div>
      </div>
      <div>
        <div className="eyebrow mb-1.5">DISCIPLINES</div>
        <ul className="space-y-1 text-[var(--text-secondary)]">
          {project.disciplines.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
      </div>
      <div>
        <div className="eyebrow mb-1.5">TOOLS</div>
        <div className="text-[var(--text-secondary)]">{project.tools.join(', ')}</div>
      </div>
      <div>
        <div className="eyebrow mb-1.5">CREDITS</div>
        <div className="text-[var(--text-secondary)]">{project.credits}</div>
      </div>
      <div className="pt-4 hairline-t">
        <div className="eyebrow mb-2.5">SECTIONS</div>
        <ul className="space-y-1.5">
          {project.sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={() => setInfoDrawerOpen(false)}
                className="flex items-center gap-2 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <span className="text-[var(--text-muted)]">{s.num}</span>
                <span className="truncate">{s.heading}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen pt-14 lg:pt-0">
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 xl:grid-cols-12">
        {/* Center Editorial Narrative Column */}
        <article className="px-5 py-10 sm:px-10 sm:py-14 xl:col-span-9 xl:hairline-r">
          <Link
            to="/"
            onClick={() => playClick(480)}
            className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO WORK
          </Link>

          {/* Header */}
          <header className="mt-8 pb-8 hairline-b">
            <div className="eyebrow mb-3">
              {project.tag} · {project.year}
            </div>
            <h1 className="text-[36px] font-medium leading-[1.06] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[54px]">
              {project.title}
            </h1>
            <p className="mt-4 max-w-2xl text-[18px] leading-[1.55] text-[var(--text-secondary)]">
              {project.subtitle}
            </p>

            {(project.externalUrl || project.repoUrl) && (
              <div className="mt-6 flex flex-wrap items-center gap-3">
                {project.externalUrl && (
                  <a
                    href={project.externalUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cta-bg)] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.08em] text-[var(--cta-text)] transition-opacity hover:opacity-85"
                  >
                    LIVE DEMO <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
                {project.repoUrl && (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--bg-surface)] px-4 py-2 font-mono text-[11px] tracking-[0.08em] text-[var(--text-primary)] hairline-all transition-colors hover:border-[var(--border-strong)]"
                  >
                    GITHUB REPO <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            )}

            {/* 3-Col Metadata Bar */}
            <div className="mt-8 grid grid-cols-1 gap-4 pt-6 hairline-t sm:grid-cols-3">
              <div>
                <div className="eyebrow mb-1">ROLE</div>
                <div className="text-[14px] text-[var(--text-primary)]">{project.role}</div>
              </div>
              <div>
                <div className="eyebrow mb-1">SCOPE</div>
                <div className="text-[14px] text-[var(--text-primary)]">{project.scope}</div>
              </div>
              <div>
                <div className="eyebrow mb-1">STATUS</div>
                <div className="text-[14px] text-[var(--text-primary)]">{project.status}</div>
              </div>
            </div>
          </header>

          {/* Hero Visual */}
          <div className="my-10">
            <ProjectCardVisual type={project.visualType} />
          </div>

          {/* Highlight Metrics */}
          <div className="mb-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {project.highlights.map((h) => (
              <div key={h.label} className="rounded-xl bg-[var(--bg-surface)] p-5 hairline-all">
                <div className="eyebrow">{h.label}</div>
                <div className="mt-2 text-[32px] font-semibold tracking-[-0.03em] text-[var(--text-primary)]">
                  {h.value}
                </div>
              </div>
            ))}
          </div>

          {/* Numbered Sections */}
          <div className="space-y-14">
            {project.sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-20">
                <div className="mb-2 font-mono text-[11px] tracking-[0.12em] text-[var(--accent-active)]">
                  {sec.num}
                </div>
                <h2 className="text-[24px] font-medium tracking-[-0.02em] text-[var(--text-primary)] sm:text-[28px]">
                  {sec.heading}
                </h2>
                <p className="mt-3 max-w-3xl text-[15.5px] leading-[1.7] text-[var(--text-secondary)]">
                  {sec.body}
                </p>

                {sec.bullets && (
                  <ul className="mt-5 space-y-2.5 max-w-3xl">
                    {sec.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-[14.5px] text-[var(--text-secondary)]"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-active)]" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                )}

                {sec.metric && (
                  <div className="mt-6 inline-flex flex-wrap items-baseline gap-3 rounded-xl bg-[var(--bg-surface)] px-5 py-4 hairline-all">
                    <span className="eyebrow">{sec.metric.label}</span>
                    <span className="text-[24px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                      {sec.metric.value}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)]">
                      {sec.metric.note}
                    </span>
                  </div>
                )}

                {sec.diagramType && (
                  <div className="mt-6">
                    <ArchitectureDiagram type={sec.diagramType} />
                    {sec.caption && (
                      <button
                        type="button"
                        onClick={() =>
                          openLightbox({
                            title: sec.heading,
                            caption: sec.caption || sec.heading,
                            diagramType: sec.diagramType,
                          })
                        }
                        className="mt-2.5 inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--text-muted)] underline underline-offset-4 transition-colors hover:text-[var(--text-primary)]"
                      >
                        <Maximize2 className="h-3 w-3" />
                        {sec.caption}
                      </button>
                    )}
                  </div>
                )}
              </section>
            ))}
          </div>

          {/* Next Project Card */}
          <div className="mt-16 pt-10 hairline-t">
            <div className="eyebrow mb-4">NEXT PROJECT</div>
            <Link
              to={`/case-study/${nextProject.slug}`}
              onClick={() => {
                playClick(600);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group flex flex-col justify-between gap-4 rounded-xl bg-[var(--bg-surface)] p-6 hairline-all transition-colors hover:border-[var(--border-strong)] sm:flex-row sm:items-center"
            >
              <div>
                <div className="font-mono text-[10.5px] text-[var(--text-muted)]">
                  {nextProject.tag} · {nextProject.year}
                </div>
                <div className="mt-1 text-[22px] font-medium tracking-[-0.02em] text-[var(--text-primary)]">
                  {nextProject.title}
                </div>
                <p className="mt-1 text-[14px] text-[var(--text-secondary)]">
                  {nextProject.subtitle}
                </p>
              </div>
              <ArrowRight className="h-5 w-5 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-1 group-hover:text-[var(--text-primary)]" />
            </Link>
          </div>
        </article>

        {/* Right Sticky Metadata/TOC Sidebar (Desktop xl+) */}
        <aside className="hidden xl:col-span-3 xl:block">
          <div className="sticky top-0 p-8">
            <MetadataPanel />
          </div>
        </aside>
      </div>

      {/* Floating PROJECT INFO pill on smaller viewports */}
      <button
        type="button"
        onClick={() => setInfoDrawerOpen(true)}
        className="fixed bottom-5 left-5 z-30 inline-flex items-center gap-2 rounded-full bg-[var(--bg-sidebar)] px-4 py-2 font-mono text-[11px] tracking-[0.1em] text-[var(--text-primary)] hairline-all shadow-lg xl:hidden"
      >
        <Info className="h-3.5 w-3.5" />
        PROJECT INFO
      </button>

      {infoDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm xl:hidden"
          onClick={() => setInfoDrawerOpen(false)}
        >
          <div
            className="max-h-[80vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-[var(--bg-surface)] p-6 hairline-all"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="eyebrow">PROJECT INFO</span>
              <button
                type="button"
                onClick={() => setInfoDrawerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full hairline-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <MetadataPanel />
          </div>
        </div>
      )}

      <FloatingCloneDock activeSection="work" />
    </div>
  );
};
