import React, { useState, useEffect } from 'react';
import { AlertTriangle, MessageSquare, Check } from 'lucide-react';
import { useFlipReorder } from '../../hooks/useFlipReorder';

const TRIAGE_FILES = [
  {
    id: 'lock',
    name: 'package-lock.json',
    impact: 'Boilerplate',
    diff: '+184 -40',
    desc: 'Generated dependency lockfile update (low review priority).',
    priority: 3,
  },
  {
    id: 'middleware',
    name: 'src/middleware.ts',
    impact: 'Routing',
    diff: '+12 -3',
    desc: 'Ensures public marketing routes bypass auth overhead for fast TTFB.',
    priority: 2,
  },
  {
    id: 'session',
    name: 'src/auth/session.ts',
    impact: 'Critical Auth',
    diff: '+42 -8',
    desc: 'Replaces hand-rolled JWT validation with native edge cookie verification.',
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
      id="capabilities"
      className="scroll-mt-16 min-h-[calc(100dvh-4rem)] border-t border-[var(--stl-outline-variant)] max-w-[1200px] mx-auto px-6 py-20 md:py-28 flex flex-col justify-center gap-16 md:gap-20 w-full"
    >
      <div className="flex flex-col gap-2 max-w-2xl">
        <h2 className="font-stl-display text-[28px] leading-[34px] md:text-[42px] md:leading-[48px] tracking-[-0.6px] md:tracking-[-1.2px] font-bold text-[var(--stl-ink)] mask-reveal">
          <span className="mask-line">
            <span className="mask-text">What PRLens catches.</span>
          </span>
        </h2>
        <p className="text-[18px] leading-[28px] text-[var(--stl-ink-variant)] text-pretty prl-reveal prl-delay-1">
          Three capabilities designed to replace manual line-by-line skimming.
        </p>
      </div>

      {/* Capability 1: Breaking Changes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center prl-reveal">
        <div className="lg:col-span-6">
          <article
            data-ui
            className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 flex flex-col gap-4 prl-card-hover"
          >
            <header className="flex items-center justify-between">
              <span
                role="status"
                className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--stl-risk-bg)] text-[var(--stl-on-risk-bg)] text-[12px] font-semibold"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[var(--stl-risk)]" aria-hidden="true" />
                <span>High Severity Alert</span>
              </span>
              <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)]">auth/callback.ts</span>
            </header>

            <p className="text-[15px] leading-[23px] text-[var(--stl-ink)]">
              <strong>Breaking Contract:</strong> Response shape changed in{' '}
              <code className="font-stl-mono text-[12px]">api/v2/users</code>. Missing CSRF token verification on POST.
            </p>

            <div className="rounded-[8px] bg-[var(--stl-code-bg)] text-[var(--stl-code-ink)] p-4 font-stl-mono text-[12px] flex flex-col gap-1 overflow-x-auto">
              <div className="text-[var(--stl-code-del)]">- export const POST = async (req: Request) =&gt; ...</div>
              <div className="text-[var(--stl-code-add)]">+ export const POST = auth(async (req) =&gt; ...</div>
            </div>
          </article>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <h3 className="font-stl-display text-[28px] leading-[34px] tracking-[-0.6px] font-bold text-[var(--stl-ink)] text-balance">
            Catch breaking changes before merge.
          </h3>
          <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)] text-pretty max-w-prose">
            PRLens inspects modified routes, signatures, and auth guards. It flags breaking schema alterations, removed exports, and missed security headers that pass typical unit tests.
          </p>
          <ul className="flex flex-col gap-2">
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
              <span className="text-[15px] text-[var(--stl-ink)]">Flags unvalidated webhook handlers and payloads</span>
            </li>
            <li className="flex items-center gap-2">
              <Check className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
              <span className="text-[15px] text-[var(--stl-ink)]">Catches deleted database columns and table renames</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Capability 2: Modified Files with FLIP Impact Rearrange */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center prl-reveal">
        <div className="lg:col-span-6 flex flex-col gap-4">
          <h3 className="font-stl-display text-[28px] leading-[34px] tracking-[-0.6px] font-bold text-[var(--stl-ink)] text-balance">
            One-line context for every changed file.
          </h3>
          <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)] text-pretty max-w-prose">
            Stop jumping across 40 browser tabs to understand what each file actually does. PRLens distills every file diff into its architectural purpose, sorted by impact.
          </p>
          <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)] text-pretty max-w-prose">
            Reviewers quickly scan the files that need scrutiny and skip pure boilerplate updates.
          </p>
        </div>

        <div className="lg:col-span-6">
          <article
            data-ui
            onMouseEnter={() => setFilesPaused(true)}
            onMouseLeave={() => setFilesPaused(false)}
            className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 flex flex-col gap-4 prl-card-hover"
          >
            <header className="flex items-center justify-between gap-2">
              <span className="text-[15px] font-semibold text-[var(--stl-ink)]">
                Modified Files Analysis
              </span>
              <button
                type="button"
                onClick={() => setTriaged((prev) => !prev)}
                className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] text-[var(--stl-success)] cursor-pointer transition hover:brightness-95"
              >
                {triaged ? 'Sorted by impact' : 'Raw git order'}
              </button>
            </header>

            <div className="flex flex-col gap-2.5">
              {orderedFiles.map((file) => {
                const isCritical = triaged && file.priority === 1;
                const isMuted = triaged && file.priority === 3;
                return (
                  <div
                    key={file.id}
                    ref={setFileRef(file.id)}
                    className={`rounded-[8px] bg-[var(--stl-surface-low)] border p-3 flex flex-col gap-1 transition-colors duration-200 ${
                      isCritical ? 'border-[var(--stl-lime-border)]' : 'border-transparent'
                    } ${isMuted ? 'opacity-65' : 'opacity-100'}`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-stl-mono text-[12px] text-[var(--stl-ink)] truncate">
                        {file.name} · {file.impact}
                      </span>
                      <span
                        className={`font-stl-mono text-[12px] tabular-nums shrink-0 ${
                          file.priority === 3 ? 'text-[var(--stl-ink-variant)]' : 'text-[var(--stl-success)]'
                        }`}
                      >
                        {file.diff}
                      </span>
                    </div>
                    <p className="text-[13px] leading-[20px] text-[var(--stl-ink-variant)]">
                      {file.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </article>
        </div>
      </div>

      {/* Capability 3: AI Review Chat */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center prl-reveal">
        <div className="lg:col-span-6">
          <article
            data-ui
            className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 flex flex-col gap-4 prl-card-hover"
          >
            <header className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[var(--stl-ink)]" aria-hidden="true" />
                <span className="text-[15px] font-semibold text-[var(--stl-ink)]">AI Review Assistant</span>
              </div>
              <span
                role="status"
                className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--stl-success-bg)] text-[var(--stl-on-success-bg)] text-[12px] font-semibold"
              >
                Context: Diff Loaded
              </span>
            </header>

            <div className="flex flex-col gap-2.5">
              <div className="rounded-[8px] bg-[var(--stl-surface-low)] p-3">
                <span className="text-[12px] font-semibold text-[var(--stl-ink-variant)] block mb-0.5">
                  Reviewer:
                </span>
                <p className="text-[15px] leading-[23px] text-[var(--stl-ink)]">
                  Does this PR break backward compatibility for existing user sessions?
                </p>
              </div>
              <div className="rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] p-3">
                <span className="text-[12px] font-semibold text-[var(--stl-success)] block mb-0.5">
                  PRLens AI:
                </span>
                <p className="text-[15px] leading-[23px] text-[var(--stl-ink)] text-pretty">
                  No. The migration includes a legacy fallback cookie parser in{' '}
                  <code className="font-stl-mono text-[12px]">src/auth/compat.ts</code>. Sessions created prior to deploy will upgrade on their next request.
                </p>
              </div>
            </div>
          </article>
        </div>

        <div className="lg:col-span-6 flex flex-col gap-4">
          <h3 className="font-stl-display text-[28px] leading-[34px] tracking-[-0.6px] font-bold text-[var(--stl-ink)] text-balance">
            Interrogate any commit with AI chat.
          </h3>
          <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)] text-pretty max-w-prose">
            Ask specific questions directly against the pull request diff. Query performance consequences, backwards compatibility, and test coverage in real-time.
          </p>
          <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)] text-pretty max-w-prose">
            Pairs with the reviewer like an engineering teammate who has already memorized the entire PR.
          </p>
        </div>
      </div>
    </section>
  );
};

export default Features;
