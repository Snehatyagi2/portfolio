import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { PROFILE, SKILL_MAPPINGS } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';
import { FloatingCloneDock } from '../components/FloatingCloneDock';

export const AboutPage: React.FC = () => {
  const { setDeckOpen, setResumeOpen } = usePortfolio();
  const [localTime, setLocalTime] = useState('');

  useEffect(() => {
    const update = () => {
      try {
        const fmt = new Intl.DateTimeFormat('en-US', {
          timeZone: PROFILE.timezone,
          hour: 'numeric',
          minute: '2-digit',
          hour12: true,
        });
        setLocalTime(fmt.format(new Date()));
      } catch {
        setLocalTime('IST');
      }
    };
    update();
    const id = window.setInterval(update, 30000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="min-h-screen px-5 pt-24 pb-20 sm:px-10 lg:pt-16">
      <div className="mx-auto max-w-6xl">
        <div className="eyebrow mb-6">03 / ABOUT</div>

        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
          {/* Portrait Column */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl bg-[#0E1013] p-4 hairline-all">
              <img
                src="/clone-head.png"
                alt="Sneha Tyagi portrait visual"
                className="aspect-[4/5] w-full rounded-xl object-cover grayscale contrast-125"
              />
            </div>
            <div className="mt-3 flex items-center justify-between font-mono text-[11px] text-[var(--text-muted)]">
              <span>{PROFILE.location}</span>
              <span>{localTime}</span>
            </div>
          </div>

          {/* Bio Narrative Column */}
          <div className="lg:col-span-7">
            <h1 className="text-[34px] font-medium leading-[1.1] tracking-[-0.03em] sm:text-[50px]">
              <span className="text-[var(--text-muted)]">From pre-med biology </span>
              <span className="text-[var(--text-primary)]">
                to engineering real-world AI.
              </span>
            </h1>

            <div className="mt-8 space-y-5 text-[15.5px] leading-[1.72] text-[var(--text-secondary)]">
              <p>
                Most engineers start with a &ldquo;Hello, World.&rdquo; I started in 11th standard on the pure medical track—PCB (Physics, Chemistry, Biology)—aiming for medical school. In 12th, I realized my real pull was building intelligent systems, not memorizing anatomy charts. Instead of settling, I taught myself CBSE Mathematics in two months, cleared the exam to become a PCMB student, and unlocked Computer Science &amp; AI Engineering at IILM University.
              </p>
              <p>
                Pulling off that pivot without a safety net taught me my real superpower: learning fast and executing under pressure. Today, as a 3rd-year student in Bengaluru, I build real-time voice agents at an AI solutions startup, ship AudioTruth (live audio deepfake forensics), DocuQuery (page-cited RAG on AWS EC2 &amp; k3s), Guava (AST/PageRank MCP token engine), and code-red (multi-agent security verification).
              </p>
              <p>
                Every step of that journey comes back to community and impact. As Lead of Women in Data Science (WiDS), a Stanford-affiliated club, and Events &amp; Management Lead for the Google Developer Group (GDG) Chapter at IILM University, Greater Noida (2025–26)—where I led <strong>HackO&apos;Clock 2.0</strong>, a flagship 24-hour offline hackathon featuring Unstop screening, Google tech stack tracks, and UN SDG innovation (after serving on the Events &amp; Management team for HackO&apos;Clock 1.0)—I help more students realize they don&apos;t need permission to build serious, trustworthy AI that reaches the real world.
              </p>
            </div>

            {/* Skills → Project Evidence Matrix */}
            <div className="mt-10 pt-8 hairline-t">
              <div className="eyebrow mb-4">SKILLS &amp; PROOF-BY-PROJECT MATRIX</div>
              <div className="space-y-4">
                {SKILL_MAPPINGS.map((group) => (
                  <div
                    key={group.category}
                    className="rounded-xl bg-[var(--bg-surface)] p-4 hairline-all"
                  >
                    <div className="mb-2.5 text-[13px] font-medium text-[var(--text-primary)]">
                      {group.category}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {group.skills.map((skill) => (
                        <span
                          key={skill}
                          className="rounded bg-[var(--bg-canvas)] px-2 py-1 font-mono text-[10.5px] text-[var(--text-secondary)] hairline-all"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-hairline)] pt-2.5 font-mono text-[10.5px]">
                      <span className="text-[var(--text-muted)]">USED IN:</span>
                      {group.projects.map((proj) =>
                        proj.to ? (
                          <Link
                            key={proj.label}
                            to={proj.to}
                            className="inline-flex items-center gap-0.5 text-[var(--accent-active)] underline underline-offset-4 hover:opacity-80"
                          >
                            {proj.label}
                          </Link>
                        ) : (
                          <a
                            key={proj.label}
                            href={proj.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-[var(--accent-active)] underline underline-offset-4 hover:opacity-80"
                          >
                            {proj.label} <ArrowUpRight className="h-2.5 w-2.5" />
                          </a>
                        )
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom Availability Strip */}
            <div className="mt-10 flex flex-col justify-between gap-5 rounded-2xl bg-[var(--bg-surface)] p-6 hairline-all sm:flex-row sm:items-center">
              <p className="max-w-sm text-[13.5px] leading-[1.55] text-[var(--text-secondary)]">
                {PROFILE.availability}
              </p>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setResumeOpen(true)}
                  className="font-mono text-[11px] tracking-[0.08em] text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                >
                  Resume
                </button>
                <button
                  type="button"
                  onClick={() => setDeckOpen(true)}
                  className="font-mono text-[11px] tracking-[0.08em] text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                >
                  Deck
                </button>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[var(--cta-bg)] px-4 py-2 font-mono text-[11px] tracking-[0.08em] text-[var(--cta-text)] transition-opacity hover:opacity-85"
                >
                  Get in touch <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <FloatingCloneDock activeSection="footer" />
    </div>
  );
};
