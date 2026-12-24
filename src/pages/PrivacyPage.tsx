import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

export const PrivacyPage: React.FC = () => {
  const { cookieChoice, setCookieChoice } = usePortfolio();

  return (
    <div className="min-h-screen px-5 pt-24 pb-24 sm:px-8 lg:pt-20">
      <div className="mx-auto max-w-xl">
        <Link
          to="/"
          className="inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.12em] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          BACK HOME
        </Link>

        <div className="eyebrow mt-10 mb-2">{PROFILE.name.toUpperCase()}</div>
        <h1 className="text-[36px] font-medium tracking-[-0.03em] text-[var(--text-primary)]">
          Privacy
        </h1>
        <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
          UPDATED DEC 24, 2026
        </div>

        <div className="mt-10 space-y-8 text-[14.5px] leading-[1.7] text-[var(--text-secondary)]">
          <p>This is a personal AI engineering portfolio. It does not sell anything and does not sell your data.</p>

          <div>
            <h2 className="mb-2 text-[15px] font-medium text-[var(--text-primary)]">
              Local preferences
            </h2>
            <p>
              Theme mode (dark/light) and cookie preference are stored strictly inside your browser&apos;s `localStorage`.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-[15px] font-medium text-[var(--text-primary)]">
              AI Clone interactions
            </h2>
            <p>
              Questions typed or spoken into the interactive AI clone run locally in the browser against a curated knowledge base and are never sent to external tracking services.
            </p>
          </div>

          <div>
            <h2 className="mb-2 text-[15px] font-medium text-[var(--text-primary)]">
              Your choice
            </h2>
            <p className="mb-4">
              Optional analytics:{' '}
              <span className="font-mono text-[var(--text-primary)]">
                {cookieChoice === 'accepted'
                  ? 'Accepted'
                  : cookieChoice === 'declined'
                  ? 'Declined'
                  : 'Not chosen.'}
              </span>
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setCookieChoice('accepted')}
                className="rounded-full bg-[var(--bg-surface)] px-4 py-2 font-mono text-[10.5px] tracking-[0.1em] text-[var(--text-primary)] hairline-all hover:border-[var(--border-strong)]"
              >
                ACCEPT
              </button>
              <button
                type="button"
                onClick={() => setCookieChoice('declined')}
                className="rounded-full bg-[var(--bg-surface)] px-4 py-2 font-mono text-[10.5px] tracking-[0.1em] text-[var(--text-primary)] hairline-all hover:border-[var(--border-strong)]"
              >
                DECLINE
              </button>
            </div>
          </div>

          <div className="pt-4 hairline-t">
            Questions:{' '}
            <a
              href={`mailto:${PROFILE.email}`}
              className="text-[var(--text-primary)] underline underline-offset-4"
            >
              {PROFILE.email}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
