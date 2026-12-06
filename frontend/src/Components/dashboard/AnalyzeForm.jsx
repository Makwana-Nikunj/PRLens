import React, { useState, useMemo } from 'react';
import { Plus, Check, GitBranch, Circle, Loader2 } from 'lucide-react';
import useDashboardStore from '../../store/dashboardStore';
import { createStructuredError } from '../../utils/errorMessages';
import ErrorBanner from './ErrorBanner';

const PIPELINE_STEPS = [
  { id: 'fetch', label: 'Fetching PR data from GitHub', threshold: 10 },
  { id: 'chunk', label: 'Chunking and parsing diff', threshold: 30 },
  { id: 'analyze', label: 'Running AI analysis', threshold: 50 },
  { id: 'embed', label: 'Generating pgvector embeddings', threshold: 85 },
];

function parsePRTarget(rawUrl) {
  if (!rawUrl) return 'Pull Request Analysis';
  const match = rawUrl.match(/github\.com\/([^/]+\/[^/]+)\/pull\/(\d+)/i);
  if (match) return `${match[1]} #${match[2]}`;
  return rawUrl;
}

const AnalyzeForm = () => {
  const [url, setUrl] = useState('');
  const isAnalyzing = useDashboardStore((state) => state.isAnalyzing);
  const analyzingUrl = useDashboardStore((state) => state.analyzingUrl);
  const historyError = useDashboardStore((state) => state.historyError);
  const lastFailedUrl = useDashboardStore((state) => state.lastFailedUrl);
  const analyzePr = useDashboardStore((state) => state.analyzePr);
  const clearError = useDashboardStore((state) => state.clearError);

  const analysisPhase = useDashboardStore((state) => state.analysisPhase);
  const analysisProgress = useDashboardStore((state) => state.analysisProgress);

  const prDisplay = useMemo(() => parsePRTarget(analyzingUrl || url), [analyzingUrl, url]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl) {
      const err = createStructuredError({ code: 'MISSING_PR_URL', status: 400, message: 'Please enter a GitHub Pull Request URL.' });
      useDashboardStore.setState({ historyError: err, lastFailedUrl: null });
      return;
    }
    try {
      new URL(cleanUrl);
    } catch {
      const err = createStructuredError({ code: 'INVALID_PR_URL', status: 400, message: 'Please enter a valid URL (e.g. https://github.com/owner/repo/pull/123).' });
      useDashboardStore.setState({ historyError: err, lastFailedUrl: null });
      return;
    }
    if (!/github\.com\/[^/]+\/[^/]+\/pull\/\d+/i.test(cleanUrl)) {
      const err = createStructuredError({ code: 'INVALID_PR_URL', status: 400, message: 'Invalid GitHub PR URL format. Expected https://github.com/owner/repo/pull/123.' });
      useDashboardStore.setState({ historyError: err, lastFailedUrl: null });
      return;
    }
    analyzePr(cleanUrl).then(() => setUrl('')).catch(() => {});
  };

  const handleRetry = () => {
    const retryTarget = lastFailedUrl || url.trim();
    if (!retryTarget) return;
    analyzePr(retryTarget).then(() => setUrl('')).catch(() => {});
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-10 sm:py-16 px-4 w-full">
      {isAnalyzing ? (
        /* Stitch SSE Real-Time Pipeline Card */
        <article
          role="status"
          aria-live="polite"
          className="w-full max-w-2xl bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 flex flex-col gap-6 shadow-sm text-left prl-stage-in"
        >
          <header className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full bg-[var(--stl-lime)] ring-2 ring-[var(--stl-success)] stl-pulse-dot shrink-0"
                aria-hidden="true"
              />
              <h1 className="font-stl-display text-[20px] font-bold tracking-[-0.015em] text-[var(--stl-ink)] truncate">
                {prDisplay}
              </h1>
            </div>
            <span className="font-stl-mono text-[13px] font-medium px-2.5 py-0.5 rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] text-[var(--stl-success)] tabular-nums shrink-0">
              {analysisProgress > 0 ? `${analysisProgress}%` : 'LIVE'}
            </span>
          </header>

          {/* Animated Progress Bar */}
          <div className="w-full h-2.5 rounded-full bg-[var(--stl-surface-container)] overflow-hidden relative">
            <div
              className="h-full bg-[var(--stl-lime)] rounded-full transition-[width] duration-700 ease-out relative overflow-hidden"
              style={{ width: `${Math.max(8, analysisProgress)}%` }}
            >
              <div
                className="absolute inset-0 w-1/2 prl-bar-sweep"
                style={{
                  background: 'linear-gradient(90deg, transparent, rgba(20, 31, 0, 0.18), transparent)',
                }}
              />
            </div>
          </div>

          {/* 4-Stage Pipeline Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {PIPELINE_STEPS.map((step, index) => {
              const nextThreshold = PIPELINE_STEPS[index + 1]?.threshold ?? 100;
              const isDone = analysisProgress >= nextThreshold || analysisProgress === 100;
              const isActive = !isDone && analysisProgress >= step.threshold;

              return (
                <div
                  key={step.id}
                  className={`rounded-[12px] p-4 border flex items-center justify-between gap-2 transition-all duration-300 ${
                    isActive
                      ? 'bg-[var(--stl-lime-tint)] border-[var(--stl-lime-border)] prl-step-activate'
                      : 'bg-[var(--stl-surface-low)] border-[var(--stl-outline-variant)]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isDone ? (
                      <Check className="w-4 h-4 text-[var(--stl-success)] shrink-0" strokeWidth={2.5} aria-hidden="true" />
                    ) : isActive ? (
                      <Loader2 className="w-4 h-4 text-[var(--stl-success)] animate-spin shrink-0" aria-hidden="true" />
                    ) : (
                      <Circle className="w-4 h-4 text-[var(--stl-ink-variant)] shrink-0" aria-hidden="true" />
                    )}
                    <span
                      className={`text-[13px] truncate ${
                        isActive
                          ? 'font-semibold text-[var(--stl-ink)]'
                          : isDone
                            ? 'font-medium text-[var(--stl-ink)]'
                            : 'text-[var(--stl-ink-variant)]'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                  <span
                    className={`font-stl-mono text-[12px] tabular-nums shrink-0 ${
                      isDone || isActive ? 'text-[var(--stl-success)]' : 'text-[var(--stl-ink-variant)]'
                    }`}
                  >
                    {step.threshold}%
                  </span>
                </div>
              );
            })}
          </div>

          <footer className="pt-2 border-t border-[var(--stl-outline-variant)] flex flex-wrap items-center justify-between gap-2">
            <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)] uppercase tracking-wide">
              SSE Real-Time Pipeline
            </span>
            <span className="font-stl-mono text-[12px] text-[var(--stl-success)]">
              {analysisProgress === 100
                ? '100% · Ready for review'
                : (analysisPhase || 'Running AI analysis...')}
            </span>
          </footer>
        </article>
      ) : (
        /* Stitch Empty / New PR State */
        <div className="flex flex-col items-center justify-center gap-6 max-w-2xl w-full mx-auto text-center">
          <div className="w-14 h-14 rounded-full bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] flex items-center justify-center text-[var(--stl-success)] stl-pulse-ring">
            <GitBranch className="w-7 h-7" strokeWidth={1.75} aria-hidden="true" />
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-stl-display text-[32px] sm:text-[42px] sm:leading-[48px] tracking-[-0.03em] font-bold text-[var(--stl-ink)] text-balance">
              Analyze a Pull Request
            </h1>
            <p className="text-[16px] sm:text-[18px] leading-[26px] sm:leading-[28px] text-[var(--stl-ink-variant)] max-w-prose text-pretty">
              Paste a GitHub Pull Request URL below to generate an AI-powered summary, review key file changes, and detect potential risks before merging.
            </p>
          </div>

          <div className="w-full flex flex-col gap-3">
            <form
              onSubmit={handleSubmit}
              className="w-full rounded-[12px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] p-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shadow-sm focus-within:border-[var(--stl-ink)] transition-colors"
            >
              <input
                type="url"
                placeholder="https://github.com/owner/repo/pull/123"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (historyError) clearError();
                }}
                autoComplete="off"
                spellCheck={false}
                required
                aria-label="GitHub pull request URL"
                className="flex-1 border-0 bg-transparent px-3 py-2.5 font-stl-mono text-[13px] text-[var(--stl-ink)] placeholder:text-[var(--stl-ink-variant)] focus:ring-0 focus:outline-none min-w-0"
              />
              <button
                type="submit"
                disabled={isAnalyzing}
                className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] font-semibold text-[14px] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 cursor-pointer"
              >
                <Plus className="w-4 h-4" strokeWidth={2.25} aria-hidden="true" />
                <span>Analyze PR</span>
              </button>
            </form>

            {historyError && (
              <ErrorBanner
                error={historyError}
                onRetry={lastFailedUrl ? handleRetry : undefined}
                onDismiss={clearError}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[13px] text-[var(--stl-ink-variant)]">
            <span>Free to use</span>
            <span aria-hidden="true">·</span>
            <span>Works with public repos</span>
            <span aria-hidden="true">·</span>
            <span>Login for private repos</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalyzeForm;
