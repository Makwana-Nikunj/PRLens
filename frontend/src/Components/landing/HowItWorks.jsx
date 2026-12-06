import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle2, GitBranch, FileText, CheckCheck } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    action: 'Paste a link.',
    desc: 'Point PRLens at any public repository pull request. No app installation, permissions, or webhook configuration needed.',
    badge: 'Step 1: Input URL',
    status: 'Valid GitHub target',
  },
  {
    num: '02',
    action: 'The engine walks the diff.',
    desc: 'Our analyzer inspects modified symbols, parses dependency imports, and flags breaking API changes or missing security guards.',
    badge: 'Step 2: AST Walk',
    status: '14 modules indexed',
  },
  {
    num: '03',
    action: 'Review with full context.',
    desc: 'Read concise file explanations, follow the automated verification checklist, and ask follow-up questions in the interactive chat.',
    badge: 'Step 3: Review & Chat',
    status: 'Ready for merge',
  },
];

const HowItWorks = () => {
  const [activeStep, setActiveStep] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % STEPS.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [paused]);

  const current = STEPS[activeStep];

  return (
    <section
      id="how-it-works"
      className="scroll-mt-16 min-h-[calc(100dvh-4rem)] flex items-center border-t border-[var(--stl-outline-variant)] bg-[var(--stl-surface-lowest)] py-16 md:py-24 w-full"
    >
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h2 className="font-stl-display text-[28px] leading-[34px] md:text-[42px] md:leading-[48px] tracking-[-0.6px] md:tracking-[-1.2px] font-bold text-[var(--stl-ink)] mask-reveal">
            <span className="mask-line">
              <span className="mask-text">How it works.</span>
            </span>
          </h2>
          <p className="text-[18px] leading-[28px] text-[var(--stl-ink-variant)] text-pretty prl-reveal prl-delay-1">
            Three steps from a pull request link to an actionable architectural breakdown.
          </p>
        </div>

        <div
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start prl-reveal prl-delay-2"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          {/* Step Selector List */}
          <div className="lg:col-span-5 flex flex-col gap-4" role="tablist" aria-label="How PRLens works steps">
            {STEPS.map((step, idx) => {
              const active = activeStep === idx;
              return (
                <button
                  key={step.num}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveStep(idx)}
                  className={`text-left rounded-[12px] p-6 border transition-colors duration-150 cursor-pointer ${
                    active
                      ? 'border-[var(--stl-ink)] bg-[var(--stl-surface-low)]'
                      : 'border-[var(--stl-outline-variant)] bg-[var(--stl-surface-lowest)] hover:bg-[var(--stl-surface-low)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-stl-display text-[20px] leading-[26px] tracking-[-0.3px] font-bold text-[var(--stl-ink)]">
                      {step.action}
                    </span>
                    <span
                      className={`font-stl-mono text-[12px] font-medium ${
                        active ? 'text-[var(--stl-success)]' : 'text-[var(--stl-ink-variant)]'
                      }`}
                    >
                      {step.num}
                    </span>
                  </div>
                  <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)] text-pretty">
                    {step.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Interactive Step Preview Window */}
          <div className="lg:col-span-7">
            <article
              data-ui
              className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 sm:p-8 flex flex-col gap-6 relative overflow-hidden"
            >
              {/* Auto-advance progress hairline */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-[var(--stl-surface-low)] overflow-hidden" aria-hidden="true">
                <div
                  key={`${activeStep}-${paused ? 'p' : 'r'}`}
                  className="h-full bg-[var(--stl-lime)] origin-left"
                  style={{
                    animation: paused ? 'none' : 'prl-stage-progress 3600ms linear forwards',
                    transform: paused ? 'scaleX(1)' : undefined,
                  }}
                />
              </div>

              <header className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--stl-outline-variant)]">
                <span className="font-stl-mono text-[12px] font-medium text-[var(--stl-ink)]">
                  {current.badge}
                </span>
                <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--stl-success-bg)] text-[var(--stl-on-success-bg)]">
                  {current.status}
                </span>
              </header>

              <div key={activeStep} className="min-h-[210px] flex flex-col justify-center prl-stage-in">
                {activeStep === 0 && (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-[12px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] p-4 flex flex-col gap-1">
                      <span className="text-[12px] font-semibold text-[var(--stl-ink-variant)]">
                        Repository Pull Request
                      </span>
                      <div className="font-stl-mono text-[13px] text-[var(--stl-ink)] break-all">
                        https://github.com/facebook/react/pull/28411
                      </div>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      <div className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                        <span className="text-[15px] text-[var(--stl-ink)]">Public repository verified</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <GitBranch className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                        <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)]">
                          Base branch: main &larr; Head: server-actions-v2
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                        <span className="text-[15px] text-[var(--stl-ink-variant)]">Ready to parse 14 modified files</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeStep === 1 && (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-[12px] bg-[var(--stl-code-bg)] text-[var(--stl-code-ink)] p-4 font-stl-mono text-[12px] flex flex-col gap-1.5 overflow-x-auto">
                      <div className="text-[var(--stl-lime)]">&#9656; AST Walker: indexing 14 changed modules...</div>
                      <div className="text-[#ACAAAE]">&nbsp;&nbsp;├─ packages/react-server/src/ReactFlightServer.js (+84 -19)</div>
                      <div className="text-[#ACAAAE]">&nbsp;&nbsp;├─ packages/react-dom/src/client/ReactDOMRoot.js (+12 -4)</div>
                      <div className="text-[var(--stl-lime)]">&#10003; 2 breaking signature shifts flagged</div>
                    </div>
                    <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)]">
                      Symbols and imports are embedded into vector chunks so you can query any behavior without reading raw patch noise.
                    </p>
                  </div>
                )}

                {activeStep === 2 && (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-[12px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[15px] font-semibold text-[var(--stl-ink)]">Verification Checklist</span>
                        <span className="font-stl-mono text-[12px] text-[var(--stl-success)] tabular-nums">4/4 checks</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCheck className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                        <span className="text-[13px] text-[var(--stl-ink-variant)]">
                          Verify hydration fallback on streaming error boundaries
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCheck className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                        <span className="text-[13px] text-[var(--stl-ink-variant)]">
                          Confirm Server Action nonce validation on POST
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <footer className="pt-3 border-t border-[var(--stl-outline-variant)] flex items-center justify-between">
                <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)] tabular-nums">
                  Active state: {activeStep + 1} of 3
                </span>
                <button
                  type="button"
                  onClick={() => setActiveStep((prev) => (prev + 1) % STEPS.length)}
                  className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[var(--stl-ink)] hover:text-[var(--stl-success)] transition-colors duration-150 cursor-pointer"
                >
                  <span>Next step</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </footer>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
