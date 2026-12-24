import React, { useState } from 'react';
import { Check, Copy, Calendar, Send, ExternalLink } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';
import { usePortfolio } from '../context/PortfolioContext';

const SLOTS = ['10:00 AM', '11:30 AM', '02:00 PM', '04:30 PM', '07:00 PM'];
const DAYS = ['Tue, Dec 29', 'Wed, Dec 30', 'Thu, Dec 31'];

export const ContactPage: React.FC = () => {
  const { playClick } = usePortfolio();
  const [tab, setTab] = useState<'message' | 'call'>('message');
  const [copied, setCopied] = useState(false);

  // Message form
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  // Call booking state
  const [selectedDay, setSelectedDay] = useState(DAYS[0]);
  const [selectedSlot, setSelectedSlot] = useState(SLOTS[1]);
  const [booked, setBooked] = useState(false);

  const handleCopyEmail = () => {
    void navigator.clipboard?.writeText(PROFILE.email);
    playClick(640);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!message.trim()) {
      setError('Please add a short message.');
      return;
    }
    setError('');
    setSending(true);
    playClick(660);

    try {
      const res = await fetch(`https://formsubmit.co/ajax/${PROFILE.email}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          name: name.trim() || 'Portfolio Visitor',
          email: email.trim(),
          company: company.trim() || 'Not specified',
          message: message.trim(),
          _subject: `Portfolio Inquiry from ${name.trim() || email.trim()}`,
          _template: 'table',
        }),
      });
      if (!res.ok) throw new Error('Failed to send');
      setSent(true);
    } catch {
      const subject = encodeURIComponent(`Portfolio Inquiry from ${name.trim() || email.trim()}`);
      const body = encodeURIComponent(
        `Name: ${name.trim() || '—'}\nEmail: ${email.trim()}\nCompany: ${company.trim() || '—'}\n\n${message.trim()}`
      );
      window.open(`mailto:${PROFILE.email}?subject=${subject}&body=${body}`, '_blank');
      setSent(true);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="dot-grid-bg min-h-screen px-5 pt-24 pb-20 sm:px-10 lg:pt-20">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
        {/* Left Info Column */}
        <div className="lg:col-span-5">
          <div className="eyebrow mb-4">04 / CONTACT</div>
          <h1 className="text-[46px] font-medium leading-[1.02] tracking-[-0.03em] text-[var(--text-primary)] sm:text-[62px]">
            Let&apos;s talk
          </h1>
          <p className="mt-5 max-w-md text-[15.5px] leading-[1.65] text-[var(--text-secondary)]">
            {PROFILE.availability}
          </p>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-[var(--bg-surface)] px-5 py-3 font-mono text-[12.5px] text-[var(--text-primary)] hairline-all transition-colors hover:border-[var(--border-strong)]"
          >
            <span>{PROFILE.email}</span>
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            )}
          </button>
          {copied && (
            <div className="mt-2 font-mono text-[10.5px] text-emerald-400">
              Copied to clipboard
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-3 font-mono text-[11.5px] text-[var(--text-secondary)]">
            {PROFILE.socials.map((s, idx) => (
              <React.Fragment key={s.label}>
                <a
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                  className="transition-colors hover:text-[var(--text-primary)] underline-offset-4 hover:underline"
                >
                  {s.label}
                </a>
                {idx < PROFILE.socials.length - 1 && (
                  <span className="text-[var(--text-muted)]">·</span>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Right Card Column */}
        <div className="rounded-3xl bg-[var(--bg-surface)] p-6 hairline-all sm:p-8 lg:col-span-7">
          {/* Segmented Pill Toggle */}
          <div className="mb-7 inline-flex rounded-full bg-[var(--bg-canvas)] p-1 hairline-all">
            <button
              type="button"
              onClick={() => setTab('message')}
              className={`rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.06em] transition-colors ${
                tab === 'message'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Send message
            </button>
            <button
              type="button"
              onClick={() => setTab('call')}
              className={`rounded-full px-4 py-1.5 font-mono text-[11px] tracking-[0.06em] transition-colors ${
                tab === 'call'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Book call
            </button>
          </div>

          {tab === 'message' ? (
            sent ? (
              <div className="rounded-2xl bg-[var(--bg-canvas)] p-8 text-center hairline-all">
                <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <Check className="h-5 w-5" />
                </div>
                <h3 className="text-[20px] font-medium text-[var(--text-primary)]">
                  Message received
                </h3>
                <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
                  Thanks{name ? `, ${name}` : ''}. I&apos;ll reply to {email} within 24 hours.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSent(false);
                    setName('');
                    setEmail('');
                    setCompany('');
                    setMessage('');
                  }}
                  className="mt-5 font-mono text-[11px] text-[var(--text-primary)] underline underline-offset-4"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="c-name" className="eyebrow mb-1.5 block">
                      NAME (OPTIONAL)
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Mehta"
                      className="w-full rounded-lg bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] hairline-all focus:border-[var(--border-strong)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="eyebrow mb-1.5 block">
                      EMAIL *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full rounded-lg bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] hairline-all focus:border-[var(--border-strong)] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="c-company" className="eyebrow mb-1.5 block">
                    COMPANY (OPTIONAL)
                  </label>
                  <input
                    id="c-company"
                    type="text"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    placeholder="Acme AI"
                    className="w-full rounded-lg bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] hairline-all focus:border-[var(--border-strong)] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="c-message" className="eyebrow mb-1.5 block">
                    MESSAGE *
                  </label>
                  <textarea
                    id="c-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Tell me about the AI system, role, or architecture challenge..."
                    className="w-full resize-none rounded-lg bg-[var(--bg-canvas)] px-3.5 py-2.5 text-[14px] text-[var(--text-primary)] hairline-all focus:border-[var(--border-strong)] focus:outline-none"
                  />
                </div>

                {error && (
                  <p className="font-mono text-[11.5px] text-red-400" role="alert">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={sending}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--cta-bg)] px-5 py-3 font-mono text-[11.5px] font-medium tracking-[0.08em] text-[var(--cta-text)] transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  {sending ? 'Sending...' : 'Send message'}
                </button>
              </form>
            )
          ) : booked ? (
            <div className="rounded-2xl bg-[var(--bg-canvas)] p-8 text-center hairline-all">
              <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-blue-500/15 text-blue-400">
                <Calendar className="h-5 w-5" />
              </div>
              <h3 className="text-[20px] font-medium text-[var(--text-primary)]">
                Slot requested
              </h3>
              <p className="mt-2 font-mono text-[12px] text-[var(--text-secondary)]">
                30-min Video Intro · {selectedDay} at {selectedSlot} IST
              </p>
              <button
                type="button"
                onClick={() => setBooked(false)}
                className="mt-5 font-mono text-[11px] text-[var(--text-primary)] underline underline-offset-4"
              >
                Change time
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <div className="eyebrow mb-3">SELECT DAY</div>
                <div className="flex flex-wrap gap-2">
                  {DAYS.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDay(d)}
                      className={`rounded-lg px-3.5 py-2 font-mono text-[11.5px] transition-colors ${
                        selectedDay === d
                          ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                          : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hairline-all'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="eyebrow mb-3">AVAILABLE TIMES (IST)</div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {SLOTS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSelectedSlot(s)}
                      className={`rounded-lg px-3 py-2 font-mono text-[11.5px] transition-colors ${
                        selectedSlot === s
                          ? 'border border-blue-500 bg-blue-500/15 text-[var(--text-primary)]'
                          : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] hairline-all'
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 hairline-t">
                <button
                  type="button"
                  onClick={() => {
                    playClick(640);
                    setBooked(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-lg bg-[var(--cta-bg)] px-5 py-2.5 font-mono text-[11.5px] font-medium text-[var(--cta-text)]"
                >
                  Confirm {selectedDay} · {selectedSlot}
                </button>
                <a
                  href="https://cal.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--text-secondary)] underline underline-offset-4 hover:text-[var(--text-primary)]"
                >
                  Open in Cal.com <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
