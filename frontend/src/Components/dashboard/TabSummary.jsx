import React from 'react';
import { Sparkles } from 'lucide-react';

const TabSummary = ({ activePR }) => {
  const summaryText = activePR?.analysis?.summary || 'No PR Summary available.';
  const date = activePR?.analyzed_at
    ? new Date(activePR.analyzed_at).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Unknown date';

  return (
    <article className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-5 sm:p-6 flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] flex items-center justify-center text-[var(--stl-success)] shrink-0">
            <Sparkles className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="flex flex-col min-w-0">
            <h2 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-[var(--stl-ink)] m-0">
              AI Summary
            </h2>
            <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)] truncate">
              Analyzed {date}
            </span>
          </div>
        </div>

        <span
          role="status"
          className="shrink-0 whitespace-nowrap inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--stl-success-bg)] text-[var(--stl-on-success-bg)] text-[12px] font-semibold"
        >
          AST Verified
        </span>
      </header>

      <div className="rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] p-4">
        <p className="text-[15px] leading-[23px] text-[var(--stl-ink)] whitespace-pre-wrap break-words m-0 text-pretty">
          {summaryText}
        </p>
      </div>
    </article>
  );
};

export default TabSummary;
