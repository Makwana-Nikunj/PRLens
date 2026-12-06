import React, { useRef, useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CheckCircle2, AlertTriangle, LoaderCircle } from 'lucide-react';
import useAuthStore from '../../store/authStore';
import { isValidPR } from './PRInputForm';
import { useFlipReorder } from '../../hooks/useFlipReorder';

const HERO_CARDS = [
  {
    id: 'summary',
    kind: 'summary',
    title: 'Executive Summary',
    body: 'Migrated session storage to edge cookies and unified OAuth handling with Auth.js v5. Drops custom JWT token refresh helper.',
  },
  {
    id: 'risk',
    kind: 'risk',
    title: 'Risk Detected · Breaking API Route',
    bodyPrefix: 'Response payload in ',
    code: 'api/auth/session',
    bodySuffix: ' no longer exports legacy user metadata object.',
  },
];

const Hero = () => {
  const inputRef = useRef(null);
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const [prUrl, setPrUrl] = useState('https://github.com/authjs/next-auth/pull/9412');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [prioritized, setPrioritized] = useState(false);
  const [hovered, setHovered] = useState(false);
  const setCardRef = useFlipReorder(prioritized);

  useEffect(() => {
    if (hovered) return;
    const initial = setTimeout(() => setPrioritized(true), 1800);
    const loop = setInterval(() => {
      setPrioritized((prev) => !prev);
    }, 5200);
    return () => {
      clearTimeout(initial);
      clearInterval(loop);
    };
  }, [hovered]);

  const orderedCards = prioritized ? [HERO_CARDS[1], HERO_CARDS[0]] : HERO_CARDS;

  const focusInput = () => {
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    inputRef.current?.focus({ preventScroll: true });
    inputRef.current?.select();
  };

  const handleAnalyze = (e) => {
    e.preventDefault();
    const trimmed = prUrl.trim();
    if (!trimmed) {
      setError('Paste a pull request URL first.');
      inputRef.current?.focus();
      return;
    }
    if (!isValidPR(trimmed)) {
      setError('Enter a valid GitHub PR URL (e.g. https://github.com/owner/repo/pull/123).');
      inputRef.current?.select();
      return;
    }

    setError('');
    setSubmitting(true);
    sessionStorage.setItem('pending_pr_analyze', trimmed);
    setTimeout(() => {
      navigate(isAuthenticated ? '/dashboard' : '/login');
    }, 450);
  };

  return (
    <section className="min-h-[calc(100dvh-4rem)] flex items-center w-full py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-6 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Editorial Column */}
        <div className="lg:col-span-6 flex flex-col gap-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] w-fit prl-entrance">
            <span className="inline-block w-2 h-2 rounded-full bg-[var(--stl-success)] stl-pulse-ring" aria-hidden="true" />
            <span className="font-stl-mono text-[12px] font-medium text-[var(--stl-success)]">
              AST Diff + AI Review Engine
            </span>
          </div>

          <h1 className="font-stl-display text-[36px] leading-[1.08] sm:text-[50px] lg:text-[64px] lg:leading-[68px] tracking-[-1.2px] lg:tracking-[-2px] font-extrabold text-[var(--stl-ink)] text-balance">
            <span className="mask-line block">
              <span className="prl-mask-mount">Pull requests,</span>
            </span>
            <span className="mask-line block">
              <span className="prl-mask-mount" style={{ animationDelay: '120ms' }}>understood.</span>
            </span>
          </h1>

          <p className="font-stl-body text-[18px] leading-[28px] text-[var(--stl-ink-variant)] max-w-[46ch] text-pretty prl-entrance prl-delay-1">
            Paste any GitHub pull request URL to receive an instant architectural summary, breaking risk detection, file-by-file intent, and an interactive AI chat grounded in the diff.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1 prl-entrance prl-delay-2">
            <button
              type="button"
              onClick={focusInput}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] text-[14px] font-semibold transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--stl-ink)] cursor-pointer"
            >
              <span>Analyze PR</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
            </button>

            <Link
              to="/docs"
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-[8px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-outline-variant)] text-[14px] font-semibold transition-colors duration-150 hover:bg-[var(--stl-surface-low)] no-underline"
            >
              <span>Read documentation</span>
            </Link>
          </div>

          <p className="font-stl-body text-[13px] leading-[20px] text-[var(--stl-ink-variant)] prl-entrance prl-delay-3">
            Free for all public repositories. No bots, tokens, or permissions needed.
          </p>
        </div>

        {/* Right Interactive Hero Analyzer Card */}
        <div className="lg:col-span-6 prl-entrance prl-delay-1">
          <article
            data-ui
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="relative overflow-hidden bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 shadow-sm flex flex-col gap-4 prl-card-hover"
          >
            {/* Subtle top scan beam motion graphic */}
            <div className="pointer-events-none absolute top-0 left-0 right-0 h-0.5 overflow-hidden bg-[var(--stl-surface-container)]" aria-hidden="true">
              <div className="h-full w-1/3 bg-[var(--stl-lime)] stl-scan-sweep" />
            </div>

            {/* Card Header */}
            <header className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--stl-outline-variant)]">
              <div className="flex items-center gap-2">
                <span
                  role="status"
                  aria-label="PR loaded"
                  className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--stl-lime)] ring-2 ring-[var(--stl-success)]"
                />
                <span className="font-stl-mono text-[13px] font-medium text-[var(--stl-ink)]">
                  authjs/next-auth #9412
                </span>
              </div>
              <span className="font-stl-mono text-[12px] font-medium text-[var(--stl-ink-variant)] tabular-nums">
                +342 -28 lines · 6 files
              </span>
            </header>

            {/* Interactive PR Input Row */}
            <form onSubmit={handleAnalyze} className="flex flex-col gap-1.5">
              <label htmlFor="hero-pr-url" className="font-stl-body text-[12px] font-semibold text-[var(--stl-ink)]">
                GitHub pull request URL
              </label>
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                <input
                  id="hero-pr-url"
                  ref={inputRef}
                  type="url"
                  value={prUrl}
                  onChange={(e) => {
                    setPrUrl(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="https://github.com/owner/repo/pull/123"
                  autoComplete="off"
                  spellCheck={false}
                  className="flex-1 rounded-[8px] px-3 py-2.5 bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] font-stl-mono text-[12px] text-[var(--stl-ink)] focus:border-[var(--stl-ink)] focus:ring-2 focus:ring-[var(--stl-lime)] focus:outline-none min-w-0"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] text-[14px] font-semibold transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-75 cursor-pointer"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Opening...</span>
                    </>
                  ) : (
                    <span>Analyze PR</span>
                  )}
                </button>
              </div>
              {error && (
                <p role="status" className="text-[12px] text-[var(--stl-risk)] mt-0.5">
                  {error}
                </p>
              )}
            </form>

            {/* FLIP-rearranging Insight Cards */}
            <div className="flex flex-col gap-3">
              {orderedCards.map((card) => (
                <div
                  key={card.id}
                  ref={setCardRef(card.id)}
                  className={`rounded-[12px] p-4 flex flex-col gap-1 border transition-colors duration-200 ${
                    card.kind === 'summary'
                      ? 'bg-[var(--stl-surface-low)] border-[var(--stl-outline-variant)]'
                      : 'bg-[var(--stl-risk-bg)] border-[var(--stl-risk-border)]'
                  }`}
                >
                  {card.kind === 'summary' ? (
                    <>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                        <span className="text-[15px] font-semibold text-[var(--stl-ink)]">
                          {card.title}
                        </span>
                      </div>
                      <p className="text-[13px] leading-[20px] text-[var(--stl-ink-variant)] text-pretty">
                        {card.body}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <AlertTriangle className="w-4 h-4 text-[var(--stl-risk)] shrink-0" aria-hidden="true" />
                          <span className="text-[15px] font-semibold text-[var(--stl-on-risk-bg)]">
                            {card.title}
                          </span>
                        </div>
                        {prioritized && (
                          <span className="font-stl-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-[var(--stl-surface-lowest)]/70 text-[var(--stl-risk)] font-semibold shrink-0">
                            Top Risk
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] leading-[20px] text-[var(--stl-on-risk-bg)] text-pretty">
                        {card.bodyPrefix}
                        <code className="font-stl-mono text-[12px]">{card.code}</code>
                        {card.bodySuffix}
                      </p>
                    </>
                  )}
                </div>
              ))}
            </div>

            {/* Footer Status */}
            <footer className="pt-1 flex flex-wrap items-center justify-between gap-2">
              <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)] tabular-nums">
                Changed: src/auth/config.ts (+42 -8)
              </span>
              <button
                type="button"
                onClick={() => setPrioritized((p) => !p)}
                className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[var(--stl-success-bg)] text-[var(--stl-on-success-bg)] text-[12px] font-semibold cursor-pointer transition hover:brightness-95"
              >
                {prioritized ? 'Prioritized by risk' : 'Ready for review'}
              </button>
            </footer>
          </article>
        </div>
      </div>
      </div>
    </section>
  );
};

export default Hero;
