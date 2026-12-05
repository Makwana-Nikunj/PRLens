import React, { useState, useEffect } from 'react';
import { Check, AlertTriangle, MessageSquare, GitPullRequest, Sparkles, FileCode2 } from 'lucide-react';
import { useFlipReorder } from '../../hooks/useFlipReorder';

const STAGES = [
  {
    id: 'input',
    label: '01 · Paste PR',
    durationMs: 3200,
    badge: 'URL TARGET',
  },
  {
    id: 'sse',
    label: '02 · SSE Stream',
    durationMs: 3800,
    badge: 'LIVE PIPELINE',
  },
  {
    id: 'risk',
    label: '03 · Risk Radar',
    durationMs: 3800,
    badge: 'BREAKING CHECK',
  },
  {
    id: 'chat',
    label: '04 · Ask PRLens',
    durationMs: 3600,
    badge: 'RAG DIFF CHAT',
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

  // Auto-advance through the 4 motion-graphic acts unless hovered
  useEffect(() => {
    if (paused) return;
    const timer = setTimeout(() => {
      setStageIndex((prev) => (prev + 1) % STAGES.length);
      setSseStep(0);
      setRiskSorted(false);
    }, STAGES[stageIndex].durationMs);
    return () => clearTimeout(timer);
  }, [stageIndex, paused]);

  // Animate internal SSE steps sequentially while on the SSE stage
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

  // Rearrange Risk Radar cards by severity shortly after Stage 03 enters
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
    <section className="bg-[var(--prl-bg)] text-[var(--prl-text)] py-28 md:py-36 px-6 w-full relative overflow-hidden">
      {/* Subtle Midnight Neon grid backdrop */}
      <div
        className="hero-grid opacity-45 pointer-events-none"
        style={{
          maskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, #000 35%, transparent 100%)',
          WebkitMaskImage: 'radial-gradient(ellipse 80% 70% at 50% 50%, #000 35%, transparent 100%)',
        }}
        aria-hidden="true"
      />

      <div className="max-w-[1320px] mx-auto relative">
        <h2 className="font-display font-bold text-[clamp(36px,5vw,60px)] leading-[0.96] tracking-[-0.04em] mb-4 prl-reveal">
          Built for engineering velocity.
        </h2>
        <p className="text-[18px] text-[var(--prl-text-dim)] mb-16 max-w-[52ch] prl-reveal prl-delay-1">
          Watch how PRLens turns a raw GitHub pull request link into structured intelligence in real time.
        </p>

        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch prl-reveal prl-delay-2"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Left: Live Midnight Neon Motion Graphics Stage (7 cols) */}
          <div className="lg:col-span-7 w-full rounded-lg bg-[var(--prl-panel-2)] border border-[var(--prl-border)]/70 p-6 md:p-7 flex flex-col justify-between relative overflow-hidden prl-card-hover">
            {/* Top accent hairline with live sweep */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-[var(--prl-accent-fill)] overflow-hidden" aria-hidden="true">
              <div
                className="w-1/3 h-full prl-bar-sweep"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)' }}
              />
            </div>

            {/* Stage Selector Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex flex-wrap items-center gap-1.5">
                {STAGES.map((stage, idx) => {
                  const active = idx === stageIndex;
                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => selectStage(idx)}
                      className={`px-3 py-1.5 rounded-[4px] font-mono text-[12px] font-semibold transition-all duration-200 cursor-pointer ${
                        active
                          ? 'bg-[var(--prl-accent-fill)] text-[var(--prl-on-accent)]'
                          : 'bg-[var(--prl-bg)] text-[var(--prl-text-dim)] hover:text-[var(--prl-text)] border border-[var(--prl-border)]'
                      }`}
                    >
                      {stage.label}
                    </button>
                  );
                })}
              </div>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--prl-accent)] bg-[var(--prl-accent-soft)] border border-[var(--prl-accent-line)] px-2.5 py-1 rounded-[4px]">
                {activeStage.badge}
              </span>
            </div>

            {/* Stage Canvas */}
            <div key={activeStage.id} className="min-h-[260px] flex flex-col justify-center prl-stage-in">
              {activeStage.id === 'input' && (
                <div className="space-y-5">
                  <div className="flex items-center justify-between text-[13px] font-mono text-[var(--prl-text-dim)]">
                    <span className="flex items-center gap-2 text-[var(--prl-text)] font-semibold">
                      <GitPullRequest className="w-4 h-4 text-[var(--prl-accent)]" />
                      40 browser tabs. Or one link.
                    </span>
                    <span className="text-emerald-400">No bots required</span>
                  </div>

                  <div className="p-2 pl-4 rounded-[6px] bg-[var(--prl-panel)] border border-[var(--prl-accent-line)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <code className="font-mono text-[14px] text-[var(--prl-text)] truncate">
                      https://github.com/<span className="text-[var(--prl-accent)]">authjs/next-auth/pull/9412</span>
                    </code>
                    <span className="inline-flex items-center justify-center px-4 py-2.5 rounded-[4px] bg-[var(--prl-accent-fill)] text-[var(--prl-on-accent)] font-mono text-[12px] font-bold uppercase tracking-wider shrink-0">
                      Analyze PR &rarr;
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-3 pt-1">
                    {['+342 lines', '-28 lines', '6 files'].map((stat) => (
                      <div key={stat} className="p-3 rounded-[4px] bg-[var(--prl-bg)] border border-[var(--prl-border)] font-mono text-[13px] text-[var(--prl-text-dim)] text-center">
                        {stat}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeStage.id === 'sse' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-[var(--prl-accent)] animate-pulse" aria-hidden="true" />
                      <span className="font-display font-bold text-[16px] text-[var(--prl-text)]">
                        authjs/next-auth #9412
                      </span>
                    </div>
                    <span className="font-mono text-[13px] font-bold text-[var(--prl-accent)] tabular-nums">
                      {ssePct}%
                    </span>
                  </div>

                  <div className="w-full h-2.5 rounded-[4px] bg-[var(--prl-bg)] border border-[var(--prl-border)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--prl-accent-fill)] transition-[width] duration-500 ease-out"
                      style={{ width: `${ssePct}%`, boxShadow: '0 0 14px var(--prl-accent-glow)' }}
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SSE_STEPS.map((step, i) => {
                      const done = sseStep > i;
                      const active = sseStep === i;
                      return (
                        <div
                          key={step.label}
                          className={`px-3.5 py-2.5 rounded-[4px] bg-[var(--prl-bg)] border flex items-center justify-between gap-2 transition-all duration-300 ${
                            active
                              ? 'border-[var(--prl-accent-line)] opacity-100'
                              : done
                                ? 'border-[var(--prl-border)] opacity-100'
                                : 'border-[var(--prl-border)] opacity-45'
                          }`}
                        >
                          <span className="flex items-center gap-2 text-[13px] text-[var(--prl-text)] truncate">
                            {done ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            ) : active ? (
                              <span className="w-3 h-3 border-2 border-[var(--prl-accent)] border-t-transparent rounded-full animate-spin shrink-0" />
                            ) : (
                              <span className="w-2 h-2 rounded-full bg-[var(--prl-text-faint)] shrink-0" />
                            )}
                            <span className="truncate">{step.label}</span>
                          </span>
                          <span className={`font-mono text-[12px] font-bold ${done ? 'text-emerald-400' : active ? 'text-[var(--prl-accent)]' : 'text-[var(--prl-text-faint)]'}`}>
                            {step.pct}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {activeStage.id === 'risk' && (
                <div className="space-y-3">
                  {orderedRiskCards.map((card) => {
                    const isHigh = card.severity === 1;
                    return (
                      <div
                        key={card.id}
                        ref={setRiskRef(card.id)}
                        className={`p-4 rounded-[6px] bg-[var(--prl-bg)] border transition-colors duration-300 ${
                          isHigh ? 'border-red-500/35' : 'border-[var(--prl-border)] opacity-65'
                        }`}
                      >
                        {isHigh ? (
                          <>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="flex items-center gap-2 font-mono text-[13px] font-bold text-red-400">
                                <AlertTriangle className="w-4 h-4 shrink-0" />
                                {card.title}
                              </span>
                              <code className="font-mono text-[12px] text-[var(--prl-text-dim)]">{card.file}</code>
                            </div>
                            <p className="text-[13.5px] text-[var(--prl-text-dim)] leading-relaxed mb-2.5">
                              {card.detail}
                            </p>
                            <pre className="p-2.5 rounded-[4px] bg-[var(--prl-panel)] border border-[var(--prl-border)] font-mono text-[12px] overflow-x-auto">
                              <div className="text-red-400">{card.codeDel}</div>
                              <div className="text-emerald-400">{card.codeAdd}</div>
                            </pre>
                          </>
                        ) : (
                          <div className="flex items-center justify-between gap-3 text-[13px]">
                            <span className="font-mono font-semibold text-[var(--prl-text-dim)]">{card.title}</span>
                            <span className="text-[var(--prl-text-dim)] truncate">{card.detail}</span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {activeStage.id === 'chat' && (
                <div className="space-y-3.5">
                  <div className="p-3.5 rounded-[6px] bg-[var(--prl-accent-fill)] text-[var(--prl-on-accent)] text-[14px] font-semibold">
                    Will existing session cookies fail after this deploy?
                  </div>
                  <div className="p-4 rounded-[6px] bg-[var(--prl-bg)] border border-[var(--prl-border)] space-y-1.5">
                    <div className="flex items-center gap-2 font-mono text-[12px] font-bold text-emerald-400">
                      <MessageSquare className="w-3.5 h-3.5" />
                      PRLens AI
                    </div>
                    <p className="text-[14px] text-[var(--prl-text)] leading-relaxed">
                      No. Includes a backward-compatible cookie decoder in <code className="font-mono text-[var(--prl-accent)]">src/auth/compat.ts</code> that upgrades v4 tokens automatically.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Stage Progress Footer */}
            <div className="mt-6 pt-4 border-t border-[var(--prl-border)]/70 flex items-center justify-between gap-4">
              <span className="font-mono text-[12px] text-[var(--prl-text-dim)]">
                {paused ? 'Paused on hover · Click any stage' : 'Auto-playing workflow · Hover to inspect'}
              </span>
              <div className="w-28 h-1 rounded-full bg-[var(--prl-bg)] overflow-hidden">
                <div
                  key={`${activeStage.id}-${paused ? 'p' : 'r'}`}
                  className="h-full bg-[var(--prl-accent-fill)] origin-left"
                  style={{
                    animation: paused ? 'none' : `prl-stage-progress ${activeStage.durationMs}ms linear forwards`,
                    transform: paused ? 'scaleX(1)' : undefined,
                  }}
                />
              </div>
            </div>
          </div>

          {/* Right: Animated Architecture & Signal Flow Card (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between rounded-lg bg-[var(--prl-panel-2)] border border-[var(--prl-border)]/70 p-6 md:p-7 relative overflow-hidden prl-card-hover">
            <div>
              <div className="flex items-center justify-between mb-5">
                <span className="font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--prl-accent)] font-semibold">
                  Architecture Flow
                </span>
                <Sparkles className="w-4 h-4 text-[var(--prl-accent)]" aria-hidden="true" />
              </div>

              {/* Animated SVG Node Graph */}
              <div className="p-4 rounded-[6px] bg-[var(--prl-bg)] border border-[var(--prl-border)] mb-6">
                <svg viewBox="0 0 360 170" className="w-full h-auto" role="img" aria-label="Animated PRLens analysis pipeline diagram">
                  {/* Flowing connector paths */}
                  <path d="M 85 45 L 145 45" stroke="var(--prl-accent)" strokeWidth="2" fill="none" className="prl-flow-dash" />
                  <path d="M 215 45 L 275 45" stroke="var(--prl-accent)" strokeWidth="2" fill="none" className="prl-flow-dash" />
                  <path d="M 180 72 L 180 105" stroke="var(--prl-ok)" strokeWidth="2" fill="none" className="prl-flow-dash" />
                  <path d="M 180 105 L 85 125" stroke="var(--prl-accent)" strokeWidth="1.5" fill="none" className="prl-flow-dash" />
                  <path d="M 180 105 L 275 125" stroke="var(--prl-ok)" strokeWidth="1.5" fill="none" className="prl-flow-dash" />

                  {/* Top Row Nodes */}
                  <g>
                    <rect x="12" y="22" width="76" height="46" rx="4" fill="var(--prl-panel-2)" stroke="var(--prl-border)" />
                    <text x="50" y="49" textAnchor="middle" fill="var(--prl-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">GitHub PR</text>
                  </g>
                  <g>
                    <rect x="142" y="22" width="76" height="46" rx="4" fill="var(--prl-panel-2)" stroke="var(--prl-accent)" />
                    <text x="180" y="49" textAnchor="middle" fill="var(--prl-accent)" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">AST Diff</text>
                  </g>
                  <g>
                    <rect x="272" y="22" width="76" height="46" rx="4" fill="var(--prl-panel-2)" stroke="var(--prl-border)" />
                    <text x="310" y="49" textAnchor="middle" fill="var(--prl-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">pgvector</text>
                  </g>

                  {/* Bottom Output Nodes */}
                  <g>
                    <rect x="20" y="114" width="130" height="40" rx="4" fill="var(--prl-panel-2)" stroke="var(--prl-border)" />
                    <text x="85" y="138" textAnchor="middle" fill="var(--prl-text)" fontSize="11" fontFamily="JetBrains Mono, monospace">Risk &amp; Summary</text>
                  </g>
                  <g>
                    <rect x="210" y="114" width="130" height="40" rx="4" fill="var(--prl-panel-2)" stroke="var(--prl-border)" />
                    <text x="275" y="138" textAnchor="middle" fill="var(--prl-ok)" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono, monospace">Ask PRLens Chat</text>
                  </g>
                </svg>
              </div>
            </div>

            <div>
              <h3 className="font-display text-[22px] font-bold text-[var(--prl-text)] mb-3">
                Zero friction, high signal.
              </h3>
              <p className="text-[15px] leading-relaxed text-[var(--prl-text-dim)] mb-4">
                No complex bot onboarding or repository write access. Paste any PR link into PRLens to surface critical changes, missing test fixtures, and security regressions.
              </p>
              <div className="flex items-center gap-2 text-[13px] text-emerald-400 font-semibold">
                <FileCode2 className="w-4 h-4 shrink-0" />
                <span>Designed for maintainers, tech leads, and contributors.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PipelineMotion;
