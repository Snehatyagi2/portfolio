import React, { useEffect, useState } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { LAB_ITEMS, type LabItem } from '../data/portfolioData';
import { FloatingCloneDock } from '../components/FloatingCloneDock';

const FILTERS = ['ALL', 'LIVE', 'PROTOTYPE', 'RESEARCH', 'ARCHIVE'] as const;

export const LabsPage: React.FC = () => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('ALL');
  const [selectedLab, setSelectedLab] = useState<LabItem | null>(null);

  useEffect(() => {
    if (!selectedLab) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedLab(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedLab]);

  const featured = LAB_ITEMS.find((l) => l.featured) || LAB_ITEMS[0];
  const gridItems = LAB_ITEMS.filter((l) => {
    if (filter === 'ALL') return l.id !== featured.id;
    return l.status === filter;
  });

  return (
    <div className="min-h-screen px-5 pt-24 pb-20 sm:px-10 lg:pt-14">
      <div className="mx-auto max-w-6xl">
        <div className="eyebrow mb-4">02 / LAB</div>
        <h1 className="max-w-3xl text-[36px] font-medium leading-[1.08] tracking-[-0.03em] sm:text-[56px]">
          <span className="text-[var(--text-muted)]">half-built things, </span>
          <span className="text-[var(--text-primary)]">still in motion.</span>
        </h1>
        <p className="mt-4 max-w-xl font-mono text-[13px] leading-[1.6] text-[var(--text-secondary)]">
          Weekend prototypes, eval harnesses, interpretability toys, and small bets on AI interfaces. None of them are finished.
        </p>

        {/* Featured Hero Lab Card */}
        {filter === 'ALL' && (
          <button
            type="button"
            onClick={() => setSelectedLab(featured)}
            className="group mt-12 grid w-full grid-cols-1 overflow-hidden rounded-2xl bg-[var(--bg-surface)] text-left hairline-all transition-colors hover:border-[var(--border-strong)] lg:grid-cols-12"
          >
            <div
              className="flex min-h-[240px] flex-col justify-between p-8 lg:col-span-6"
              style={{
                background: `radial-gradient(circle at 20% 25%, ${featured.palette[1]}55, transparent 60%), linear-gradient(145deg, ${featured.palette[0]} 0%, #090A0C 100%)`,
              }}
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-white/15 px-2 py-0.5 font-mono text-[10px] tracking-[0.12em] text-white backdrop-blur-sm">
                  {featured.status}
                </span>
                <span className="font-mono text-[11px] text-zinc-300">{featured.year}</span>
              </div>
              <div className="font-condensed text-[48px] font-extrabold leading-none text-white sm:text-[62px]">
                {featured.title}
              </div>
            </div>
            <div className="flex flex-col justify-between p-8 lg:col-span-6">
              <div>
                <div className="eyebrow mb-3">{featured.category} · FEATURED</div>
                <p className="text-[16px] leading-[1.6] text-[var(--text-secondary)]">
                  {featured.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {featured.tech.map((t) => (
                    <span
                      key={t}
                      className="rounded bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-[10.5px] text-[var(--text-secondary)] hairline-all"
                    >
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="mt-8 inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[var(--text-primary)] group-hover:underline underline-offset-4">
                Inspect build notes <ArrowUpRight className="h-3.5 w-3.5" />
              </div>
            </div>
          </button>
        )}

        {/* Filter Pills */}
        <div className="mt-12 flex flex-wrap items-center gap-2">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-full px-3.5 py-1.5 font-mono text-[10.5px] tracking-[0.12em] transition-colors ${
                filter === f
                  ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                  : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] hairline-all hover:text-[var(--text-primary)]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Dense Experiment Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {gridItems.map((lab) => (
            <button
              key={lab.id}
              type="button"
              onClick={() => setSelectedLab(lab)}
              className="group flex flex-col rounded-xl bg-[var(--bg-surface)] p-4 text-left hairline-all transition-colors hover:border-[var(--border-strong)]"
            >
              <div
                className="relative flex aspect-[16/10] w-full items-end overflow-hidden rounded-lg p-4"
                style={{
                  background: `radial-gradient(circle at 20% 20%, ${lab.palette[1]}45, transparent 58%), linear-gradient(155deg, ${lab.palette[0]} 0%, #090A0C 100%)`,
                }}
              >
                <span className="absolute right-3 top-3 rounded bg-black/55 px-2 py-0.5 font-mono text-[9.5px] tracking-[0.1em] text-zinc-200">
                  {lab.status}
                </span>
                <span className="font-condensed text-[28px] font-extrabold leading-none text-white">
                  {lab.title}
                </span>
              </div>
              <div className="mt-4 flex items-center justify-between font-mono text-[10.5px] text-[var(--text-muted)]">
                <span>{lab.category}</span>
                <span>{lab.year}</span>
              </div>
              <h3 className="mt-1.5 text-[16px] font-medium text-[var(--text-primary)] group-hover:underline underline-offset-4">
                {lab.title}
              </h3>
              <p className="mt-1.5 text-[13px] leading-[1.55] text-[var(--text-secondary)]">
                {lab.description}
              </p>
            </button>
          ))}
        </div>
      </div>

      {/* Lab Detail Modal */}
      {selectedLab && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-label={selectedLab.title}
          onClick={() => setSelectedLab(null)}
        >
          <div
            className="relative w-full max-w-xl rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-6 text-[var(--text-primary)] sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <span className="eyebrow">
                {selectedLab.category} · {selectedLab.status} · {selectedLab.year}
              </span>
              <button
                type="button"
                onClick={() => setSelectedLab(null)}
                aria-label="Close lab details"
                className="flex h-8 w-8 items-center justify-center rounded-full hairline-all"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <h3 className="text-[28px] font-semibold tracking-[-0.025em]">{selectedLab.title}</h3>
            <p className="mt-3 text-[15px] leading-[1.6] text-[var(--text-secondary)]">
              {selectedLab.description}
            </p>
            <div className="mt-5 rounded-xl bg-[var(--bg-canvas)] p-4 hairline-all">
              <div className="eyebrow mb-2">ENGINEERING NOTES</div>
              <p className="text-[14px] leading-[1.6] text-[var(--text-secondary)]">
                {selectedLab.notes}
              </p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {selectedLab.tech.map((t) => (
                <span
                  key={t}
                  className="rounded border border-[var(--border-hairline)] px-2.5 py-1 font-mono text-[11px]"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      <FloatingCloneDock activeSection="labs" />
    </div>
  );
};
