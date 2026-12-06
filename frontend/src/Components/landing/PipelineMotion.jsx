import React, { useState, useEffect } from 'react';
import { Check, AlertTriangle, MessageSquare, ShieldCheck } from 'lucide-react';
import { useFlipReorder } from '../../hooks/useFlipReorder';

const STAGES = [
  {
    id: 'input',
    label: '01 · Paste PR',
    durationMs: 3200,
    caption: 'Stage 01: Target URL validated and queued.',
  },
  {
    id: 'sse',
    label: '02 · SSE Stream',
    durationMs: 3800,
    caption: 'Stage 02: SSE stream chunks modified symbols.',
  },
  {
    id: 'risk',
    label: '03 · Risk Radar',
    durationMs: 3800,
    caption: 'Stage 03: Route contracts and auth guards prioritized.',
  },
  {
    id: 'chat',
    label: '04 · Ask PRLens',
    durationMs: 3600,
    caption: 'Stage 04: Vector context ready for interactive Q&A.',
  },
];

const SSE_STEPS = [
  { label: 'Fetching PR data from GitHub', pct: '10%' },
  { label: 'Chunking and parsing diff', pct: '30%' },
  { label: 'Running AI analysis', pct: '50%' },
  { label: 'Generating pgvector embeddings', pct: '85%' },
];

const RISK_TRIAGE_CARDS = [
  {
    id: 'style',
    title: 'Low · Formatting & Docs',
    detail: 'README.md and lint spacing normalized across 2 files.',
    severity: 2,
  },
  {
    id: 'breaking',
    title: 'High Severity · Breaking API Route',
    file: 'auth/callback.ts',
    detail: 'Response payload in api/auth/session no longer exports legacy user metadata object.',
    codeDel: '- export const POST = async (req: Request) => ...',
    codeAdd: '+ export const POST = auth(async (req) => ...',
    severity: 1,
  },
];

const PipelineMotion = () => {
  const [stageIndex, setStageIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [sseStep, setSseStep] = useState(0);
  const [riskSorted, setRiskSorted] = useState(false);
  const setRiskRef = useFlipReorder(riskSorted);

  const selectStage = (idx) => {
    setStageIndex(idx);
    setSseStep(0);
    setRiskSorted(false);
  };

  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => {
      setStageIndex((prev) => (prev + 1) % STAGES.length);
      setSseStep(0);
      setRiskSorted(false);
    }, STAGES[stageIndex].durationMs);
    return () => clearTimeout(timer);
  }, [stageIndex, paused]);

  useEffect(() => {
    if (stageIndex !== 1) return;
    const t1 = setTimeout(() => setSseStep(1), 650);
    const t2 = setTimeout(() => setSseStep(2), 1400);
    const t3 = setTimeout(() => setSseStep(3), 2150);
    const t4 = setTimeout(() => setSseStep(4), 2900);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [stageIndex]);

  useEffect(() => {
    if (stageIndex !== 2) return;
    const tSort = setTimeout(() => setRiskSorted(true), 950);
    return () => clearTimeout(tSort);
  }, [stageIndex]);

  const orderedRiskCards = riskSorted
    ? [...RISK_TRIAGE_CARDS].sort((a, b) => a.severity - b.severity)
    : RISK_TRIAGE_CARDS;

  const activeStage = STAGES[stageIndex];
  const ssePct = sseStep === 0 ? 10 : sseStep === 1 ? 30 : sseStep === 2 ? 50 : sseStep === 3 ? 85 : 100;

  return (
    <section className="min-h-[calc(100dvh-4rem)] flex items-center border-t border-[var(--stl-outline-variant)] py-16 md:py-24 w-full">
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-8 w-full">
      <div className="flex flex-col gap-2 max-w-2xl">
        <h2 className="font-stl-display text-[28px] leading-[34px] md:text-[42px] md:leading-[48px] tracking-[-0.6px] md:tracking-[-1.2px] font-bold text-[var(--stl-ink)] mask-reveal">
          <span className="mask-line">
            <span className="mask-text">Built for engineering velocity.</span>
          </span>
        </h2>
        <p className="text-[18px] leading-[28px] text-[var(--stl-ink-variant)] text-pretty prl-reveal prl-delay-1">
          Watch how PRLens turns a raw GitHub pull request link into structured intelligence in real time.
        </p>
      </div>

      <div
        className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch prl-reveal prl-delay-2"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Left: Interactive Pipeline Stage Card (6 cols) */}
        <div className="lg:col-span-6">
          <article
            data-ui
            className="h-full bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 flex flex-col justify-between gap-4 relative overflow-hidden prl-card-hover"
          >
            {/* Stage Selector Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {STAGES.map((stage, idx) => {
                const active = idx === stageIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => selectStage(idx)}
                    className={`px-2.5 py-1 rounded-[8px] font-stl-mono text-[12px] font-medium transition-colors duration-150 cursor-pointer ${
                      active
                        ? 'bg-[var(--stl-lime)] text-[var(--stl-on-lime)]'
                        : 'bg-[var(--stl-surface-low)] text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)]'
                    }`}
                  >
                    {stage.label}
                  </button>
                );
              })}
            </div>

            {/* Stage Body */}
            <div key={activeStage.id} className="min-h-[210px] flex flex-col justify-center prl-stage-in">
              {activeStage.id === 'input' && (
                <div className="flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-stl-display text-[20px] leading-[26px] tracking-[-0.3px] font-bold text-[var(--stl-ink)]">
                      40 browser tabs. Or one link.
                    </h3>
                    <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--stl-success-bg)] text-[var(--stl-on-success-bg)]">
                      No bots required
                    </span>
                  </div>

                  <div className="rounded-[8px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] px-3 py-2.5 flex items-center justify-between gap-3">
                    <span className="font-stl-mono text-[12px] text-[var(--stl-ink)] truncate">
                      https://github.com/authjs/next-auth/pull/9412
                    </span>
                    <span className="font-stl-mono text-[12px] text-[var(--stl-success)] font-semibold shrink-0">
                      ANALYZE PR &rarr;
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {['+342 lines', '-28 lines', '6 files'].map((stat) => (
                      <div key={stat} className="rounded-[8px] bg-[var(--stl-surface-low)] p-3 text-center">
                        <div className="font-stl-mono text-[13px] font-medium text-[var(--stl-ink)] tabular-nums">
                          {stat}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeStage.id === 'sse' && (
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-stl-display text-[18px] font-bold text-[var(--stl-ink)]">
                      authjs/next-auth #9412
                    </span>
                    <span className="font-stl-mono text-[13px] font-semibold text-[var(--stl-success)] tabular-nums">
                      {ssePct}%
                    </span>
                  </div>

                  <div className="w-full h-2 rounded-[4px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--stl-lime)] transition-[width] duration-500 ease-out"
                      style={{ width: `${ssePct}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {SSE_STEPS.map((step, i) => {
                      const done = sseStep > i;
                      const active = sseStep === i;
                      return (
                        <div
                          key={step.label}
                          className={`px-3 py-2 rounded-[8px] bg-[var(--stl-surface-low)] border flex items-center justify-between gap-2 transition-all duration-200 ${
                            active
                              ? 'border-[var(--stl-ink)] opacity-100'
                              : done
                                ? 'border-[var(--stl-lime-border)] opacity-100'
                                : 'border-[var(--stl-outline-variant)] opacity-55'
                          }`}
                        >
                          <span className="flex items-center gap-2 text-[12px] font-medium text-[var(--stl-ink)] truncate">
                            {done ? (
                              <Check className="w-3.5 h-3.5 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                            ) : active ? (
                              <span className="w-2.5 h-2.5 border-2 border-[var(--stl-success)] border-t-transparent rounded-full animate-spin shrink-0" />
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-[var(--stl-ink-variant)] shrink-0" />
                            )}
                            <span className="truncate">{step.label}</span>
                          </span>
                          <span className="font-stl-mono text-[11px] font-semibold text-[var(--stl-success)] shrink-0">
                            {step.pct}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeStage.id === 'risk' && (
                <div className="flex flex-col gap-3">
                  {orderedRiskCards.map((card) => {
                    const isHigh = card.severity === 1;
                    return (
                      <div
                        key={card.id}
                        ref={setRiskRef(card.id)}
                        className={`rounded-[12px] p-3.5 border transition-colors duration-200 ${
                          isHigh
                            ? 'bg-[var(--stl-risk-bg)] border-[var(--stl-risk-border)]'
                            : 'bg-[var(--stl-surface-low)] border-[var(--stl-outline-variant)] opacity-75'
                        }`}
                      >
                        {isHigh ? (
                          <>
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="flex items-center gap-1.5 font-stl-mono text-[12px] font-semibold text-[var(--stl-on-risk-bg)]">
                                <AlertTriangle className="w-3.5 h-3.5 text-[var(--stl-risk)] shrink-0" aria-hidden="true" />
                                {card.title}
                              </span>
                              <code className="font-stl-mono text-[11px] text-[var(--stl-on-risk-bg)] opacity-80">
                                {card.file}
                              </code>
                            </div>
                            <p className="text-[13px] text-[var(--stl-on-risk-bg)] mb-2">{card.detail}</p>
                            <div className="rounded-[6px] bg-[var(--stl-code-bg)] p-2 font-stl-mono text-[11px] overflow-x-auto">
                              <div className="text-[var(--stl-code-del)]">{card.codeDel}</div>
                              <div className="text-[var(--stl-code-add)]">{card.codeAdd}</div>
                            </div>
                          </>
                        ) : (
                          <div className="flex items-center justify-between gap-3 text-[12px]">
                            <span className="font-stl-mono font-semibold text-[var(--stl-ink)]">{card.title}</span>
                            <span className="text-[var(--stl-ink-variant)] truncate">{card.detail}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeStage.id === 'chat' && (
                <div className="flex flex-col gap-3">
                  <div className="rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] p-3 text-[13px] font-semibold">
                    Will existing session cookies fail after this deploy?
                  </div>
                  <div className="rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] p-3 flex flex-col gap-1">
                    <span className="inline-flex items-center gap-1.5 font-stl-mono text-[12px] font-semibold text-[var(--stl-success)]">
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      PRLens AI
                    </span>
                    <p className="text-[13px] leading-[20px] text-[var(--stl-ink)]">
                      No. Includes a backward-compatible cookie decoder in{' '}
                      <code className="font-stl-mono text-[12px]">src/auth/compat.ts</code> that upgrades v4 tokens automatically.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <footer className="pt-3 border-t border-[var(--stl-outline-variant)] flex items-center justify-between gap-4">
              <span className="text-[13px] text-[var(--stl-ink-variant)]">
                {paused ? 'Paused on hover · Click any stage' : activeStage.caption}
              </span>
              <div className="w-24 h-1 rounded-full bg-[var(--stl-surface-low)] overflow-hidden shrink-0">
                <div
                  key={`${activeStage.id}-${paused ? 'p' : 'r'}`}
                  className="h-full bg-[var(--stl-lime)] origin-left"
                  style={{
                    animation: paused ? 'none' : `prl-stage-progress ${activeStage.durationMs}ms linear forwards`,
                    transform: paused ? 'scaleX(1)' : undefined,
                  }}
                />
              </div>
            </footer>
          </article>
        </div>

        {/* Right: Live SVG Motion Graphic Architecture Flow (6 cols) */}
        <div className="lg:col-span-6">
          <article
            data-ui
            className="h-full bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 flex flex-col justify-between gap-4 prl-card-hover"
          >
            <header className="flex items-center justify-between">
              <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)] uppercase">
                Architecture Flow
              </span>
              <span
                role="status"
                aria-label="Pipeline streaming"
                className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--stl-lime)] ring-2 ring-[var(--stl-success)]"
              />
            </header>

            {/* Bespoke Animated SVG Pipeline Graphic */}
            <div className="rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] p-4">
              <svg
                viewBox="0 0 520 180"
                className="w-full h-auto"
                role="img"
                aria-label="Animated PRLens architecture pipeline from GitHub PR to AST Diff, pgvector, Risk and Summary, and Ask PRLens Chat"
              >
                {/* Animated dashed connectors */}
                <path d="M 118 46 L 202 46" stroke="var(--stl-success)" strokeWidth="2" fill="none" className="stl-flow-dash" />
                <path d="M 318 46 L 402 46" stroke="var(--stl-success)" strokeWidth="2" fill="none" className="stl-flow-dash" />
                <path d="M 260 72 L 260 108" stroke="var(--stl-success)" strokeWidth="2" fill="none" className="stl-flow-dash" />
                <path d="M 260 108 L 150 128" stroke="var(--stl-success)" strokeWidth="2" fill="none" className="stl-flow-dash" />
                <path d="M 260 108 L 370 128" stroke="var(--stl-success)" strokeWidth="2" fill="none" className="stl-flow-dash" />

                {/* Traveling lime data packet */}
                <circle cx="120" cy="46" r="4.5" fill="var(--stl-lime)" stroke="var(--stl-on-lime)" strokeWidth="1.5" className="stl-packet" />

                {/* Node 1: GitHub PR */}
                <rect x="12" y="22" width="106" height="48" rx="8" fill="var(--stl-surface-lowest)" stroke="var(--stl-outline-variant)" strokeWidth="1.5" />
                <text x="65" y="50" textAnchor="middle" fontFamily="Spline Sans Mono, monospace" fontSize="12" fontWeight="600" fill="var(--stl-ink)">
                  GitHub PR
                </text>

                {/* Node 2: AST Diff (Highlighted) */}
                <rect x="202" y="22" width="116" height="48" rx="8" fill="var(--stl-lime)" stroke="var(--stl-on-lime)" strokeWidth="1.5" />
                <text x="260" y="50" textAnchor="middle" fontFamily="Spline Sans Mono, monospace" fontSize="12" fontWeight="700" fill="var(--stl-on-lime)">
                  AST Diff
                </text>

                {/* Node 3: pgvector */}
                <rect x="402" y="22" width="106" height="48" rx="8" fill="var(--stl-surface-lowest)" stroke="var(--stl-outline-variant)" strokeWidth="1.5" />
                <text x="455" y="50" textAnchor="middle" fontFamily="Spline Sans Mono, monospace" fontSize="12" fontWeight="600" fill="var(--stl-ink)">
                  pgvector
                </text>

                {/* Node 4: Risk & Summary */}
                <rect x="64" y="122" width="160" height="44" rx="8" fill="var(--stl-surface-lowest)" stroke="var(--stl-outline-variant)" strokeWidth="1.5" />
                <text x="144" y="148" textAnchor="middle" fontFamily="Spline Sans Mono, monospace" fontSize="12" fontWeight="600" fill="var(--stl-ink)">
                  Risk &amp; Summary
                </text>

                {/* Node 5: Ask PRLens Chat */}
                <rect x="296" y="122" width="160" height="44" rx="8" fill="var(--stl-surface-lowest)" stroke="var(--stl-outline-variant)" strokeWidth="1.5" />
                <text x="376" y="148" textAnchor="middle" fontFamily="Spline Sans Mono, monospace" fontSize="12" fontWeight="600" fill="var(--stl-ink)">
                  Ask PRLens Chat
                </text>
              </svg>
            </div>

            <div className="flex flex-col gap-1">
              <h3 className="font-stl-display text-[20px] leading-[26px] tracking-[-0.3px] font-bold text-[var(--stl-ink)]">
                Zero friction, high signal.
              </h3>
              <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)] text-pretty">
                No complex bot onboarding or repository write access. Paste any PR link into PRLens to surface critical changes, missing test fixtures, and security regressions.
              </p>
            </div>

            <footer className="pt-3 border-t border-[var(--stl-outline-variant)] flex items-center gap-2 text-[var(--stl-success)]">
              <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="text-[12px] font-semibold">
                Designed for maintainers, tech leads, and contributors.
              </span>
            </footer>
          </article>
        </div>
      </div>
      </div>
    </section>
  );
};

export default PipelineMotion;
