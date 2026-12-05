import React, { useState, useEffect } from 'react';
import { AlertTriangle, FileCode2, MessageSquare, Check } from 'lucide-react';
import { useFlipReorder } from '../../hooks/useFlipReorder';

const TRIAGE_FILES = [
  {
    id: 'lock',
    name: 'package-lock.json',
    diff: '+184 -40',
    desc: 'Generated dependency lockfile update (low review priority).',
    impact: 'Boilerplate',
    priority: 3,
  },
  {
    id: 'middleware',
    name: 'src/middleware.ts',
    diff: '+12 -3',
    desc: 'Ensures public marketing routes bypass auth overhead for fast TTFB.',
    impact: 'Routing',
    priority: 2,
  },
  {
    id: 'session',
    name: 'src/auth/session.ts',
    diff: '+42 -8',
    desc: 'Replaces hand-rolled JWT validation with native edge cookie verification.',
    impact: 'Critical Auth',
    priority: 1,
  },
];

const Features = () => {
  const [triaged, setTriaged] = useState(true);
  const [filesPaused, setFilesPaused] = useState(false);
  const setFileRef = useFlipReorder(triaged);

  useEffect(() => {
    if (filesPaused) return;
    const timer = setInterval(() => {
      setTriaged((prev) => !prev);
    }, 3600);
    return () => clearInterval(timer);
  }, [filesPaused]);

  const orderedFiles = triaged
    ? [...TRIAGE_FILES].sort((a, b) => a.priority - b.priority)
    : TRIAGE_FILES;
  return (
    <section
      id="features"
      className="bg-[var(--prl-bg)] text-[var(--prl-text)] py-28 md:py-36 px-6 w-full"
    >
      <div className="max-w-[1320px] mx-auto">
        <h2 className="font-display font-bold text-[clamp(36px,5vw,60px)] leading-[0.96] tracking-[-0.04em] mb-4 mask-reveal">
          <span className="mask-line">
            <span className="mask-text">What PRLens catches.</span>
          </span>
        </h2>
        <p className="text-[18px] text-[var(--prl-text-dim)] mb-20 max-w-[50ch] prl-reveal prl-delay-1">
          Three capabilities designed to replace manual line-by-line skimming.
        </p>

        {/* Modules in blueprint sequence: left proof demonstration, right text */}
        <div className="space-y-24">
          {/* Module 1: Risk & Breaking Change Detection */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center prl-reveal">
            <div className="lg:col-span-6 w-full">
              <div
                data-ui
                className="w-full rounded-lg p-6 bg-[var(--prl-panel-2)] border border-[var(--prl-border)]/50 prl-card-hover"
              >
                <div className="flex items-center justify-between pb-3 mb-4">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-red-400">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                    High Severity Alert
                  </div>
                  <code className="text-[13px] text-[var(--prl-text-dim)]">auth/callback.ts</code>
                </div>

                <div className="p-3.5 rounded bg-[var(--prl-bg)] text-[14px] leading-relaxed mb-4 text-[var(--prl-text)]">
                  <strong className="text-red-400">Breaking Contract:</strong> Response shape changed in <code className="text-[var(--prl-text)]">api/v2/users</code>. Missing CSRF token verification on POST.
                </div>

                <pre className="p-3 rounded bg-[#0d0d10] text-[13px] text-[var(--prl-text-dim)] overflow-x-auto">
                  <code>
                    <div className="text-red-400">- export const POST = async (req: Request) =&gt; ...</div>
                    <div className="text-emerald-400">+ export const POST = auth(async (req) =&gt; ...</div>
                  </code>
                </pre>
              </div>
            </div>

            <div className="lg:col-span-6 max-w-[520px]">
              <h3 className="font-display text-[26px] md:text-[30px] font-bold tracking-tight text-[var(--prl-text)] mb-4">
                Catch breaking changes before merge.
              </h3>
              <p className="text-[16px] leading-[1.65] text-[var(--prl-text-dim)] mb-4">
                PRLens inspects modified routes, signatures, and auth guards. It flags breaking schema alterations, removed exports, and missed security headers that pass typical unit tests.
              </p>
              <ul className="space-y-2 text-[15px] text-[var(--prl-text)]">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Flags unvalidated webhook handlers and payloads</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Catches deleted database columns and table renames</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Module 2: File-by-File Intelligence */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center prl-reveal">
            <div className="lg:col-span-6 w-full">
              <div
                data-ui
                onMouseEnter={() => setFilesPaused(true)}
                onMouseLeave={() => setFilesPaused(false)}
                className="w-full rounded-lg p-6 bg-[var(--prl-panel-2)] border border-[var(--prl-border)]/50 prl-card-hover"
              >
                <div className="flex items-center justify-between pb-3 mb-4">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--prl-text)]">
                    <FileCode2 className="w-4 h-4 text-[var(--prl-accent)]" />
                    Modified Files Analysis
                  </div>
                  <button
                    type="button"
                    onClick={() => setTriaged((prev) => !prev)}
                    className="font-mono text-[12px] px-2.5 py-1 rounded bg-[var(--prl-accent-soft)] border border-[var(--prl-accent-line)] text-[var(--prl-accent)] font-medium cursor-pointer transition hover:brightness-110"
                  >
                    {triaged ? 'Sorted by impact' : 'Raw git order'}
                  </button>
                </div>

                <div className="space-y-3">
                  {orderedFiles.map((file) => {
                    const isCritical = triaged && file.priority === 1;
                    const isMuted = triaged && file.priority === 3;
                    return (
                      <div
                        key={file.id}
                        ref={setFileRef(file.id)}
                        className={`p-3.5 rounded bg-[var(--prl-bg)] border transition-colors duration-300 ${
                          isCritical
                            ? 'border-[var(--prl-accent-line)]'
                            : 'border-[var(--prl-border)]/60'
                        } ${isMuted ? 'opacity-55' : 'opacity-100'}`}
                      >
                        <div className="flex items-center justify-between text-[13px] mb-1">
                          <div className="flex items-center gap-2 min-w-0">
                            <code className="text-[var(--prl-text)] truncate">{file.name}</code>
                            <span
                              className={`font-mono text-[11px] px-1.5 py-0.5 rounded shrink-0 ${
                                isCritical
                                  ? 'bg-[var(--prl-accent-soft)] text-[var(--prl-accent)]'
                                  : 'bg-[var(--prl-panel-2)] text-[var(--prl-text-dim)]'
                              }`}
                            >
                              {file.impact}
                            </span>
                          </div>
                          <span className="text-emerald-400 font-medium shrink-0 ml-2">{file.diff}</span>
                        </div>
                        <p className="text-[14px] text-[var(--prl-text)]">
                          {file.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 max-w-[520px]">
              <h3 className="font-display text-[26px] md:text-[30px] font-bold tracking-tight text-[var(--prl-text)] mb-4">
                One-line context for every changed file.
              </h3>
              <p className="text-[16px] leading-[1.65] text-[var(--prl-text-dim)] mb-4">
                Stop jumping across 40 browser tabs to understand what each file actually does. PRLens distills every file diff into its architectural purpose.
              </p>
              <p className="text-[15px] text-[var(--prl-text)]">
                Reviewers quickly scan the files that need scrutiny and skip pure boilerplate updates.
              </p>
            </div>
          </div>

          {/* Module 3: Interactive Diff Chat */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center prl-reveal">
            <div className="lg:col-span-6 w-full">
              <div
                data-ui
                className="w-full rounded-lg p-6 bg-[var(--prl-panel-2)] border border-[var(--prl-border)]/50 prl-card-hover"
              >
                <div className="flex items-center justify-between pb-3 mb-4">
                  <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--prl-text)]">
                    <MessageSquare className="w-4 h-4 text-[var(--prl-accent)]" />
                    AI Review Assistant
                  </div>
                  <span className="text-[13px] text-emerald-400 font-medium">Context: Diff Loaded</span>
                </div>

                <div className="space-y-3.5">
                  <div className="p-3 rounded bg-[var(--prl-bg)] text-[14px] text-[var(--prl-text)]">
                    <span className="text-[13px] font-semibold text-[var(--prl-accent)] block mb-1">Reviewer:</span>
                    Does this PR break backward compatibility for existing user sessions?
                  </div>

                  <div className="p-3.5 rounded bg-[var(--prl-bg)] text-[14px] text-[var(--prl-text-dim)] leading-relaxed">
                    <span className="text-[13px] font-semibold text-emerald-400 block mb-1">PRLens AI:</span>
                    No. The migration includes a legacy fallback cookie parser in <code className="text-[var(--prl-text)]">src/auth/compat.ts</code>. Sessions created prior to deploy will upgrade on their next request.
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 max-w-[520px]">
              <h3 className="font-display text-[26px] md:text-[30px] font-bold tracking-tight text-[var(--prl-text)] mb-4">
                Interrogate any commit with AI chat.
              </h3>
              <p className="text-[16px] leading-[1.65] text-[var(--prl-text-dim)] mb-4">
                Ask specific questions directly against the pull request diff. Query performance consequences, backwards compatibility, and test coverage in real-time.
              </p>
              <p className="text-[15px] text-[var(--prl-text)]">
                Pairs with the reviewer like an engineering teammate who has already memorized the entire PR.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Features;
