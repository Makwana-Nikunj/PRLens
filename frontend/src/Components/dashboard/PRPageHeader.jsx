import React, { memo } from 'react';
import { ExternalLink, MessageSquare } from 'lucide-react';

const PRPageHeader = memo(({ activePR, onToggleChat, isChatOpen }) => {
  let repoDisplay = '';
  let prNumDisplay = '';
  try {
    if (activePR.github_pr_url) {
      const parts = activePR.github_pr_url.split('/');
      if (parts[3] && parts[4]) repoDisplay = `${parts[3]}/${parts[4]}`;
      if (parts[6]) prNumDisplay = `#${parts[6]}`;
    }
  } catch {
    // Ignore parsing errors
  }

  const prTitle =
    activePR.title?.trim() || (prNumDisplay ? `Pull Request ${prNumDisplay}` : 'Pull Request');
  const date = activePR.analyzed_at
    ? new Date(activePR.analyzed_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : null;

  let fileCount = 0;
  let fileExplanations = activePR.analysis?.file_explanations;
  if (typeof fileExplanations === 'string') {
    try {
      fileExplanations = JSON.parse(fileExplanations);
    } catch {
      fileExplanations = null;
    }
  }
  if (fileExplanations && typeof fileExplanations === 'object') {
    fileCount = Object.values(fileExplanations).filter(
      (v) => v && typeof v === 'string' && v.toLowerCase() !== 'none'
    ).length;
  }

  return (
    <header className="flex flex-col gap-4 pb-4 border-b border-[var(--stl-outline-variant)] mb-6">
      {/* Top Repo Badge + Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)]">
          <span
            className="inline-block w-2 h-2 rounded-full bg-[var(--stl-success)] stl-pulse-dot"
            aria-hidden="true"
          />
          <span className="font-stl-mono text-[12px] font-medium text-[var(--stl-success)] uppercase tracking-wide">
            {repoDisplay || 'GITHUB'} {prNumDisplay}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {onToggleChat && (
            <button
              type="button"
              onClick={onToggleChat}
              aria-pressed={!!isChatOpen}
              className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] border text-[12px] font-semibold transition-colors cursor-pointer ${
                isChatOpen
                  ? 'bg-[var(--stl-lime-tint)] border-[var(--stl-lime-border)] text-[var(--stl-success)]'
                  : 'bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border-[var(--stl-outline-variant)] hover:bg-[var(--stl-surface-low)]'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ask PRLens</span>
            </button>
          )}

          {activePR.github_pr_url && (
            <a
              href={activePR.github_pr_url}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-outline-variant)] hover:bg-[var(--stl-surface-low)] text-[12px] font-semibold transition-colors no-underline"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>View on GitHub</span>
            </a>
          )}
        </div>
      </div>

      {/* Headline */}
      <h1 className="font-stl-display text-[26px] leading-[32px] sm:text-[34px] sm:leading-[40px] lg:text-[42px] lg:leading-[48px] tracking-[-0.025em] font-bold text-[var(--stl-ink)] text-balance break-words m-0">
        {prTitle}
      </h1>

      {/* Author & Counts Row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[var(--stl-ink-variant)]">
        <span className="inline-flex items-center gap-2 min-w-0">
          <span className="w-5 h-5 rounded-full overflow-hidden border border-[var(--stl-outline-variant)] shrink-0 bg-[var(--stl-surface-container)] flex items-center justify-center font-stl-mono text-[10px] font-semibold text-[var(--stl-ink)]">
            {activePR.author ? (
              <img
                src={`https://github.com/${activePR.author}.png`}
                alt={activePR.author}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span>?</span>
            )}
          </span>
          <span className="font-stl-mono text-[12px] text-[var(--stl-ink)] truncate">
            {activePR.author || 'Unknown author'}
          </span>
        </span>

        {date && <span className="text-[13px]">Analyzed {date}</span>}

        {fileCount > 0 && (
          <span className="font-stl-mono text-[12px] tabular-nums">
            {fileCount} {fileCount === 1 ? 'file' : 'files'}
          </span>
        )}
      </div>
    </header>
  );
});

export default PRPageHeader;
