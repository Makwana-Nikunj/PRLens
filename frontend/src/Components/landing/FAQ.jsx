import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const FAQS = [
  {
    q: 'Is PRLens free to use?',
    a: 'Yes. Core PR summaries, security risk detection, file breakdowns, and AI review questions are free for all public repositories.',
  },
  {
    q: 'Which repositories and plans are supported?',
    a: 'All public GitHub repositories are supported immediately with zero setup. Private repository support uses scoped read-only OAuth.',
  },
  {
    q: 'How does the AI review chat work?',
    a: 'PRLens indexes the AST diff and surrounding module signatures into vector embeddings so every answer cites exact files and lines.',
  },
  {
    q: 'Do I need to install a GitHub App or CLI?',
    a: 'No installation required. Simply paste any GitHub pull request URL into PRLens and start inspecting.',
  },
  {
    q: 'What types of pull requests benefit the most?',
    a: 'Large refactors, auth/security changes, API contract updates, and multi-file migrations benefit the most from instant impact sorting.',
  },
];

const FAQ = () => {
  const [selectedIndex, setSelectedIndex] = useState(0);

  return (
    <section
      id="faq"
      className="scroll-mt-16 min-h-[calc(100dvh-4rem)] flex items-center border-t border-[var(--stl-outline-variant)] bg-[var(--stl-surface-lowest)] py-16 md:py-24 w-full"
    >
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h2 className="font-stl-display text-[28px] leading-[34px] md:text-[42px] md:leading-[48px] tracking-[-0.6px] md:tracking-[-1.2px] font-bold text-[var(--stl-ink)] mask-reveal">
            <span className="mask-line">
              <span className="mask-text">Common questions.</span>
            </span>
          </h2>
          <p className="text-[18px] leading-[28px] text-[var(--stl-ink-variant)] text-pretty prl-reveal prl-delay-1">
            Details on how PRLens analyzes pull requests and protects code privacy.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start prl-reveal prl-delay-2">
          <div className="lg:col-span-5 flex flex-col gap-2.5" role="tablist" aria-label="Frequently asked questions">
            {FAQS.map((faq, idx) => {
              const isSelected = selectedIndex === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedIndex(idx)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full text-left px-4 py-3 rounded-[8px] border text-[15px] font-semibold transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--stl-lime-tint)] border-[var(--stl-lime-border)] text-[var(--stl-ink)]'
                        : 'bg-[var(--stl-surface)] border-[var(--stl-outline-variant)] text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)]'
                    }`}
                  >
                    {faq.q}
                  </button>

                  {/* Mobile inline answer */}
                  {isSelected && (
                    <div className="lg:hidden mt-2 mb-1 px-4 py-3 rounded-[8px] bg-[var(--stl-surface-low)] text-[14px] leading-[22px] text-[var(--stl-ink-variant)] prl-tab-fade">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}

            <div className="pt-4">
              <Link
                to="/docs"
                className="text-[14px] font-semibold text-[var(--stl-success)] hover:underline inline-flex items-center gap-1.5 no-underline"
              >
                Read full documentation &rarr;
              </Link>
            </div>
          </div>

          <div className="hidden lg:block lg:col-span-7">
            <article
              key={selectedIndex}
              className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-8 flex flex-col justify-between gap-6 min-h-[240px] prl-tab-fade"
            >
              <p className="text-[18px] leading-[28px] text-[var(--stl-ink)] text-pretty">
                {FAQS[selectedIndex].a}
              </p>
              <footer className="pt-3 border-t border-[var(--stl-outline-variant)] flex items-center justify-between">
                <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)] tabular-nums">
                  Question {selectedIndex + 1} of {FAQS.length}
                </span>
              </footer>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FAQ;
