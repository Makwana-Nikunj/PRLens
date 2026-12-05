import React, { useState, useMemo } from 'react';
import { Plus, Check } from 'lucide-react';
import useDashboardStore from '../../store/dashboardStore';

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
  const isAnalyzing = useDashboardStore(state => state.isAnalyzing);
  const analyzingUrl = useDashboardStore(state => state.analyzingUrl);
  const historyError = useDashboardStore(state => state.historyError);
  const analyzePr = useDashboardStore(state => state.analyzePr);

  const analysisPhase = useDashboardStore(state => state.analysisPhase);
  const analysisProgress = useDashboardStore(state => state.analysisProgress);

  const prDisplay = useMemo(() => parsePRTarget(analyzingUrl || url), [analyzingUrl, url]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    if (!cleanUrl) return;
    try {
      new URL(cleanUrl);
    } catch {
      useDashboardStore.setState({ historyError: new Error('Please enter a valid URL') });
      return;
    }
    if (!cleanUrl.includes('github.com') || !cleanUrl.includes('/pull/')) {
      useDashboardStore.setState({ historyError: new Error('Please enter a valid GitHub PR URL') });
      return;
    }
    analyzePr(cleanUrl).then(() => setUrl('')).catch(() => {});
  };

  return (
    <div className="flex flex-col items-center justify-center py-16 sm:py-28 text-center px-4 w-full relative">
      {/* Glow + grid backdrop */}
      <div
        className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[700px] h-[420px] pointer-events-none"
        style={{ background: 'radial-gradient(circle at top, rgba(204,255,0,0.12) 0%, transparent 65%)', filter: 'blur(60px)' }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 hero-grid pointer-events-none" aria-hidden="true" />

      <div className="relative flex flex-col items-center w-full">
        {isAnalyzing ? (
          /* Midnight Neon SSE Pipeline Stage (matches launch video Scene 2) */
          <div
            role="status"
            aria-live="polite"
            className="w-full max-w-2xl text-left rounded-[6px] bg-[var(--prl-panel-2)] border border-[var(--prl-border)] p-6 sm:p-8 relative overflow-hidden prl-stage-in"
            style={{ boxShadow: '0 24px 64px rgba(0, 0, 0, 0.45), 0 0 36px var(--prl-accent-glow)' }}
          >
            {/* Top accent hairline with live sweep */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-[var(--prl-accent-fill)] overflow-hidden" aria-hidden="true">
              <div
                className="w-1/3 h-full prl-bar-sweep"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)' }}
              />
            </div>

            {/* PR Target Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <div className="flex items-center gap-3 min-w-0">
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--prl-accent)] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[var(--prl-accent)]" />
                </span>
                <h2 className="font-display text-[18px] sm:text-[22px] font-bold tracking-tight text-[var(--prl-text)] truncate">
                  {prDisplay}
                </h2>
              </div>
              <span className="font-mono text-[13px] font-bold tabular-nums text-[var(--prl-accent)] bg-[var(--prl-accent-soft)] border border-[var(--prl-accent-line)] px-2.5 py-1 rounded-[4px]">
                {analysisProgress > 0 ? `${analysisProgress}%` : 'LIVE'}
              </span>
            </div>

            {/* Neon Progress Track */}
            <div className="w-full h-[10px] rounded-[4px] bg-[var(--prl-bg)] border border-[var(--prl-border)] overflow-hidden mb-6 relative">
              <div
                className="h-full rounded-[3px] bg-[var(--prl-accent-fill)] transition-[width] duration-700 ease-out relative overflow-hidden"
                style={{
                  width: `${Math.max(8, analysisProgress)}%`,
                  boxShadow: '0 0 18px var(--prl-accent-glow)',
                }}
              >
                <div
                  className="absolute inset-0 w-1/2 prl-bar-sweep"
                  style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.45), transparent)' }}
                />
              </div>
            </div>

            {/* 2x2 Sequential SSE Stage Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PIPELINE_STEPS.map((step, index) => {
                const nextThreshold = PIPELINE_STEPS[index + 1]?.threshold ?? 100;
                const isDone = analysisProgress >= nextThreshold || analysisProgress === 100;
                const isActive = !isDone && analysisProgress >= step.threshold;

                return (
                  <div
                    key={step.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3.5 rounded-[6px] bg-[var(--prl-bg)] border transition-all duration-300 ${
                      isActive
                        ? 'border-[var(--prl-accent-line)] opacity-100 prl-step-activate'
                        : isDone
                          ? 'border-[var(--prl-border)] opacity-100'
                          : 'border-[var(--prl-border)] opacity-45'
                    }`}
                    style={
                      isActive
                        ? { boxShadow: '0 0 20px -6px var(--prl-accent-glow)' }
                        : undefined
                    }
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {isDone ? (
                        <span className="w-5 h-5 rounded-[4px] bg-[var(--prl-ok-soft)] text-[var(--prl-ok)] flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                        </span>
                      ) : isActive ? (
                        <span className="w-5 h-5 rounded-[4px] bg-[var(--prl-accent-soft)] flex items-center justify-center shrink-0">
                          <span className="w-2.5 h-2.5 border-2 border-[var(--prl-accent)] border-t-transparent rounded-full animate-spin" />
                        </span>
                      ) : (
                        <span className="w-5 h-5 rounded-[4px] border border-[var(--prl-border)] flex items-center justify-center shrink-0">
                          <span className="w-1.5 h-1.5 rounded-full bg-[var(--prl-text-faint)]" />
                        </span>
                      )}
                      <span className={`text-[13.5px] font-medium truncate ${isActive || isDone ? 'text-[var(--prl-text)]' : 'text-[var(--prl-text-dim)]'}`}>
                        {step.label}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-[12px] font-bold tabular-nums shrink-0 ${
                        isDone
                          ? 'text-[var(--prl-ok)]'
                          : isActive
                            ? 'text-[var(--prl-accent)]'
                            : 'text-[var(--prl-text-faint)]'
                      }`}
                    >
                      {step.threshold}%
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Footer Status Bar */}
            <div className="mt-5 pt-4 border-t border-[var(--prl-border)] flex flex-wrap items-center justify-between gap-2 font-mono text-[12px]">
              <span className="text-[var(--prl-text-dim)] uppercase tracking-wider">
                SSE Real-Time Pipeline
              </span>
              <span className={analysisProgress === 100 ? 'text-[var(--prl-ok)] font-bold' : 'text-[var(--prl-accent)] font-medium'}>
                {analysisProgress === 100
                  ? '100% · Ready for review'
                  : (analysisPhase || 'Connecting to stream...')}
              </span>
            </div>
          </div>
        ) : (
          <>
            <div className="w-[72px] h-[72px] rounded-full flex items-center justify-center mb-8 animate-[reveal-up_0.4s_ease-out_forwards]"
              style={{ background: 'var(--prl-accent-soft)', border: '1px solid var(--prl-accent-line)', color: 'var(--prl-accent)', boxShadow: '0 0 60px var(--prl-accent-glow)' }}>
              <svg className="w-8 h-8" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" fill="none" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3" /><circle cx="6" cy="6" r="3" /><path d="M13 6h3a2 2 0 0 1 2 2v7" /><path d="M6 9v9" /><path d="M13 15c-2.5 0-4.5 0-6 0" /></svg>
            </div>

            <h2 className="text-[clamp(28px,4vw,40px)] font-bold text-[var(--prl-text)] mb-4 tracking-tight animate-[reveal-up_0.5s_ease-out_forwards] font-display" >
              Analyze a Pull Request
            </h2>
            <p className="text-[15px] text-[var(--prl-text-dim)] max-w-lg mb-10 leading-relaxed animate-[reveal-up_0.6s_ease-out_forwards]">
              Paste a GitHub Pull Request URL below to generate an AI-powered summary, review key file changes, and detect potential risks before merging.
            </p>

            <div className="w-full max-w-xl animate-[reveal-up_0.7s_ease-out_forwards] relative">
              {historyError && (
                <p className="text-[13px] text-red-400 text-center sm:text-left mb-2 absolute -top-6 left-0">
                  {historyError.message}
                </p>
              )}
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 sm:gap-0 w-full rounded-md p-[6px]"
                style={{ background: 'var(--prl-panel)', border: '1px solid var(--prl-border)' }}>
                <input
                  type="url"
                  placeholder="https://github.com/owner/repo/pull/123"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="flex-1 bg-transparent border-none text-[15px] text-[var(--prl-text)] px-4 py-3 sm:py-2 outline-none w-full placeholder:text-[#a1a1aa] placeholder:light:text-[#82828e] rounded-md min-w-0"
                  autoComplete="off"
                  spellCheck={false}
                  required
                  aria-label="GitHub Pull Request URL"
                />
                <button
                  type="submit"
                  className="relative overflow-hidden flex shrink-0 items-center justify-center gap-2 px-[22px] py-[12px] min-h-[44px] w-full sm:w-auto rounded-md font-medium text-[var(--prl-on-accent)] transition hover:bg-[var(--prl-accent-fill)] active:scale-[0.98] disabled:opacity-80 disabled:cursor-not-allowed cursor-pointer"
                  style={{ background: 'var(--prl-accent-fill)' }}
                  disabled={isAnalyzing}
                >
                  <Plus className="w-[18px] h-[18px]" />
                  Analyze PR
                </button>
              </form>
              <p className="mt-5 text-[13px] font-medium text-[var(--prl-text-faint)]">
                Free to use <span className="mx-2 text-[#27272a] light:text-[#c1c1cd]">·</span>
                Works with public repos <span className="mx-2 text-[#27272a] light:text-[#c1c1cd]">·</span>
                <span className="text-[var(--prl-text-dim)] font-semibold">Login for private repos</span>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default AnalyzeForm;
