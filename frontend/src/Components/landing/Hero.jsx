import React, { useRef, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, FileCode2, AlertTriangle, CheckCircle2 } from 'lucide-react';
import PRInputForm from './PRInputForm';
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
  const formRef = useRef(null);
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

  const focusForm = () => {
    const input = formRef.current?.querySelector('input');
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    input?.focus({ preventScroll: true });
  };

  return (
    <section className="relative overflow-hidden w-full">
      {/* Midnight Neon animated grid backdrop */}
      <div
        className="hero-grid opacity-55 pointer-events-none"
        style={{
          maskImage: 'radial-gradient(ellipse 85% 75% at 50% 40%, #000 30%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 85% 75% at 50% 40%, #000 30%, transparent 100%)',
        }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="grid-beam w-[420px] h-full opacity-35" />
      </div>

      <div className="max-w-[1320px] mx-auto px-6 pt-12 pb-24 md:pb-32 w-full relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
        {/* Left: Two-line title, supporting sentence, primary action */}
        <div className="lg:col-span-6 flex flex-col justify-center pt-2">
          <h1 className="font-display font-bold text-[clamp(48px,5.8vw,76px)] leading-[0.94] tracking-[-0.04em] text-[var(--prl-text)] mb-8">
            <span className="mask-line block">
              <span className="prl-mask-mount">Pull requests,</span>
            </span>
            <span className="mask-line block">
              <span className="prl-mask-mount text-[var(--prl-accent)]" style={{ animationDelay: '120ms' }}>understood.</span>
            </span>
          </h1>

          <p className="text-[18px] md:text-[20px] leading-[1.55] max-w-[42ch] font-normal text-[var(--prl-text-dim)] mb-10 prl-entrance prl-delay-1">
            Paste any GitHub pull request to receive an instant architectural summary, breaking risk detection, and an interactive chat.
          </p>

          <div className="flex flex-wrap items-center gap-6 prl-entrance prl-delay-2">
            <button
              type="button"
              onClick={focusForm}
              className="inline-flex items-center gap-2 py-3.5 px-7 rounded bg-[var(--prl-accent-fill)] text-[var(--prl-on-accent)] font-semibold text-[16px] hover:brightness-105 active:scale-[0.98] transition-transform duration-150 cursor-pointer"
            >
              Analyze PR
              <ArrowRight className="w-4 h-4" strokeWidth={2.2} aria-hidden="true" />
            </button>
            <Link
              to="/docs"
              className="text-[16px] font-medium text-[var(--prl-text-dim)] hover:text-[var(--prl-text)] transition-colors no-underline"
            >
              Read the documentation
            </Link>
          </div>

          <p className="mt-8 text-[14px] text-[var(--prl-text-dim)] prl-entrance prl-delay-3">
            Free for all public repositories. No bots, tokens, or permissions needed.
          </p>
        </div>

        {/* Right: The real product interface fragment (data-ui) */}
        <div ref={formRef} className="lg:col-span-6 w-full prl-entrance prl-delay-1 relative">
          {/* Subtle ambient radiant glow behind preview card */}
          <div
            className="absolute -top-12 -right-12 w-[380px] h-[380px] bg-[radial-gradient(circle,rgba(204,255,0,0.08)_0%,transparent_70%)] pointer-events-none blur-3xl prl-ambient-glow -z-10"
            aria-hidden="true"
          />

          <div
            data-ui
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            className="w-full rounded-lg p-6 md:p-7 bg-[var(--prl-panel-2)] border border-[var(--prl-border)]/60 prl-card-hover relative overflow-hidden"
          >
            {/* Animated top neon hairline */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-[var(--prl-accent-fill)] overflow-hidden" aria-hidden="true">
              <div
                className="w-1/3 h-full prl-bar-sweep"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)' }}
              />
            </div>
            {/* Real PR Metadata bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 mb-4">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                </span>
                <span className="text-[14px] font-semibold text-[var(--prl-text)]">
                  authjs/next-auth #9412
                </span>
              </div>
              <span className="text-[13px] font-medium text-[var(--prl-text-dim)]">
                +342 -28 lines · 6 files
              </span>
            </div>

            {/* Live PR Input */}
            <div className="mb-6">
              <PRInputForm buttonLabel="Analyze PR" id="hero-input" />
            </div>

            {/* Real review breakdown preview with FLIP priority rearrange */}
            <div className="space-y-4 pt-2">
              {orderedCards.map((card, idx) => (
                <div
                  key={card.id}
                  ref={setCardRef(card.id)}
                  className={`p-4 rounded bg-[var(--prl-bg)] border transition-colors duration-300 prl-entrance ${
                    card.kind === 'risk' && prioritized
                      ? 'border-red-500/40'
                      : 'border-transparent'
                  }`}
                  style={{ animationDelay: `${180 + idx * 120}ms` }}
                >
                  {card.kind === 'summary' ? (
                    <>
                      <div className="flex items-center justify-between gap-2 text-[14px] font-semibold text-[var(--prl-text)] mb-2">
                        <span className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          {card.title}
                        </span>
                      </div>
                      <p className="text-[14px] text-[var(--prl-text-dim)] leading-relaxed">
                        {card.body}
                      </p>
                    </>
                  ) : (
                    <>
                      <div className="flex items-center justify-between gap-2 text-[14px] font-semibold text-[var(--prl-danger)] mb-1.5">
                        <span className="flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-[var(--prl-danger)] shrink-0" />
                          {card.title}
                        </span>
                        {prioritized && (
                          <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-red-500/15 text-red-400">
                            Top Risk
                          </span>
                        )}
                      </div>
                      <p className="text-[14px] text-[var(--prl-text-dim)] leading-relaxed">
                        {card.bodyPrefix}
                        <code className="text-[var(--prl-text)]">{card.code}</code>
                        {card.bodySuffix}
                      </p>
                    </>
                  )}
                </div>
              ))}

              <div className="flex items-center justify-between pt-1 text-[13px] text-[var(--prl-text-dim)]">
                <div className="flex items-center gap-1.5">
                  <FileCode2 className="w-4 h-4" />
                  <span>Changed: src/auth/config.ts (+42 -8)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPrioritized((p) => !p)}
                  className="text-[var(--prl-accent)] font-medium hover:underline cursor-pointer"
                >
                  {prioritized ? 'Prioritized by risk' : 'Ready for review'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
};

export default Hero;
