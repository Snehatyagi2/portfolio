import React from 'react';
import { X, Printer, Download } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { ArchitectureDiagram } from './ProjectVisuals';
import { FEATURED_PROJECTS, PROFILE, WORKED_WITH } from '../data/portfolioData';

export const LightboxModal: React.FC = () => {
  const { lightbox, closeLightbox } = usePortfolio();
  if (!lightbox) return null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-6 backdrop-blur-sm"
      role="dialog"
      aria-label={lightbox.title}
      onClick={closeLightbox}
    >
      <div
        className="relative w-full max-w-4xl rounded-2xl border border-white/15 bg-[#0E1013] p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-center justify-between">
          <div>
            <div className="eyebrow">ARCHITECTURE VIEW</div>
            <h3 className="mt-1 text-[18px] font-medium text-white">{lightbox.title}</h3>
          </div>
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close lightbox"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white hover:bg-white/10"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <ArchitectureDiagram type={lightbox.diagramType} title={lightbox.caption} />
        <p className="mt-4 font-mono text-[11px] text-zinc-400">{lightbox.caption}</p>
      </div>
    </div>
  );
};

export const ResumeModal: React.FC = () => {
  const { resumeOpen, setResumeOpen } = usePortfolio();
  if (!resumeOpen) return null;

  const handleDownloadTxt = () => {
    const content = [
      `${PROFILE.name} — ${PROFILE.role}`,
      `${PROFILE.location} | ${PROFILE.email}`,
      '',
      'SUMMARY',
      PROFILE.heroStatement,
      '',
      'SELECTED SYSTEMS',
      ...FEATURED_PROJECTS.map(
        (p) => `- ${p.title} (${p.year}, ${p.role}): ${p.subtitle} | ${p.highlights.map((h) => `${h.label}: ${h.value}`).join(', ')}`
      ),
      '',
      'CORE STACK',
      WORKED_WITH.join(', '),
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Sneha-Tyagi-AI-Engineer-Resume.txt';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-label="Resume"
      onClick={() => setResumeOpen(false)}
    >
      <div
        className="relative max-h-[88vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] shadow-2xl sm:p-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="no-print mb-6 flex items-center justify-between border-b border-[var(--border-hairline)] pb-4">
          <span className="eyebrow">CURRICULUM VITAE · 2026</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTxt}
              className="flex items-center gap-1.5 rounded border border-[var(--border-hairline)] px-3 py-1.5 font-mono text-[10.5px] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <Download className="h-3 w-3" /> TXT
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 rounded border border-[var(--border-hairline)] px-3 py-1.5 font-mono text-[10.5px] text-[var(--text-primary)] hover:border-[var(--border-strong)]"
            >
              <Printer className="h-3 w-3" /> PRINT PDF
            </button>
            <button
              type="button"
              onClick={() => setResumeOpen(false)}
              aria-label="Close resume"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <header className="mb-8">
          <h2 className="text-[28px] font-semibold tracking-[-0.025em]">{PROFILE.name}</h2>
          <div className="mt-1 font-mono text-[12px] text-[var(--text-secondary)]">
            {PROFILE.titleLine} · {PROFILE.location} · {PROFILE.email}
          </div>
          <p className="mt-4 text-[14.5px] leading-[1.6] text-[var(--text-secondary)]">
            {PROFILE.heroStatement}
          </p>
        </header>

        <section className="mb-8">
          <h3 className="eyebrow mb-4">EXPERIENCE & SELECTED SYSTEMS</h3>
          <div className="space-y-5">
            {FEATURED_PROJECTS.map((p) => (
              <div key={p.slug} className="border-b border-[var(--border-hairline)] pb-4 last:border-0">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-[15px] font-semibold">
                    {p.role} · {p.company} ({p.title})
                  </span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)]">
                    {p.year} · {p.duration}
                  </span>
                </div>
                <p className="mt-1.5 text-[13.5px] leading-[1.55] text-[var(--text-secondary)]">
                  {p.summary}
                </p>
                <div className="mt-2 font-mono text-[11px] text-[var(--text-muted)]">
                  {p.highlights.map((h) => `${h.label}: ${h.value}`).join('  ·  ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h3 className="eyebrow mb-3">TECHNICAL STACK</h3>
          <div className="flex flex-wrap gap-2">
            {WORKED_WITH.map((item) => (
              <span
                key={item}
                className="rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[11px]"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};
