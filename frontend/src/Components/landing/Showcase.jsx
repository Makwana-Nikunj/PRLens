import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import useAuthStore from '../../store/authStore';

const SCENARIOS = [
  {
    id: 'authjs',
    name: 'Auth.js v5 Migration',
    repo: 'authjs/next-auth #9412',
    url: 'https://github.com/authjs/next-auth/pull/9412',
    stats: '+342 -28 lines · 6 files',
    summary:
      'Replaces custom JWT cookie handling with native Auth.js v5 edge session adapter and adds WebAuthn passkey support.',
    risk:
      'Legacy user.metadata field removed from default session JSON payload. Downstream clients reading metadata.role will receive undefined.',
    files: [
      { name: 'src/auth/config.ts — Edge adapter setup', diff: '+42 -8' },
      { name: 'src/auth/compat.ts — Legacy cookie fallback', diff: '+68 -0' },
    ],
    chatDefault: 'The migration preserves existing sessions via a fallback cookie parser in src/auth/compat.ts.',
  },
  {
    id: 'stripe',
    name: 'Stripe Webhook Signature',
    repo: 'stripe/stripe-node #882',
    url: 'https://github.com/stripe/stripe-node/pull/882',
    stats: '+118 -14 lines · 3 files',
    summary:
      'Enforces raw-body HMAC SHA-256 signature verification on incoming Stripe webhook endpoints with 300s tolerance.',
    risk:
      'Endpoints using express.json() before the webhook route will fail signature checks unless rawBuffer is preserved.',
    files: [
      { name: 'src/webhooks/verify.ts — Constant-time signature check', diff: '+74 -8' },
      { name: 'src/webhooks/router.ts — Raw body middleware guard', diff: '+44 -6' },
    ],
    chatDefault: 'Yes, tolerance is configurable via STRIPE_TOLERANCE_SEC and defaults to 300 seconds.',
  },
  {
    id: 'redis',
    name: 'Redis Connection Leak',
    repo: 'redis/ioredis #205',
    url: 'https://github.com/redis/ioredis/pull/205',
    stats: '+64 -41 lines · 4 files',
    summary:
      'Adds connection pool cleanup on SIGTERM and caps retryStrategy backoff to prevent socket leaks during failovers.',
    risk:
      'Cluster reconnect listeners now reject pending commands after 3 failed retries instead of buffering indefinitely.',
    files: [
      { name: 'src/pool/cleanup.ts — Graceful SIGTERM drain', diff: '+38 -22' },
      { name: 'src/cluster/retry.ts — Bounded exponential backoff', diff: '+26 -19' },
    ],
    chatDefault: 'Graceful drain waits up to 5000ms for in-flight pipelined commands before closing sockets.',
  },
];

const TABS = [
  { id: 'summary', label: 'Summary' },
  { id: 'risk', label: 'Risk Radar' },
  { id: 'files', label: 'Files' },
  { id: 'chat', label: 'AI Chat' },
];

const Showcase = () => {
  const [activeScenarioId, setActiveScenarioId] = useState('authjs');
  const [activeTab, setActiveTab] = useState('summary');
  const [chatInput, setChatInput] = useState('');
  const [customReplies, setCustomReplies] = useState({});
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const current = SCENARIOS.find((s) => s.id === activeScenarioId) || SCENARIOS[0];
  const activeAnswer = customReplies[activeScenarioId] || current.chatDefault;

  const handleOpenDashboard = () => {
    sessionStorage.setItem('pending_pr_analyze', current.url);
    navigate(isAuthenticated ? '/dashboard' : '/login');
  };

  const handleAsk = (e) => {
    e.preventDefault();
    const q = chatInput.trim();
    if (!q) return;
    setCustomReplies((prev) => ({
      ...prev,
      [activeScenarioId]: `${current.chatDefault} (Grounded in ${current.repo} for: "${q}")`,
    }));
    setChatInput('');
  };

  return (
    <section
      id="live-demo"
      className="scroll-mt-16 min-h-[calc(100dvh-4rem)] flex items-center border-t border-[var(--stl-outline-variant)] bg-[var(--stl-surface-lowest)] py-16 md:py-24 w-full"
    >
      <div className="max-w-[1200px] mx-auto px-6 flex flex-col gap-8">
        <div className="flex flex-col gap-2 max-w-2xl">
          <h2 className="font-stl-display text-[28px] leading-[34px] md:text-[42px] md:leading-[48px] tracking-[-0.6px] md:tracking-[-1.2px] font-bold text-[var(--stl-ink)] mask-reveal">
            <span className="mask-line">
              <span className="mask-text">Inspect a pull request live.</span>
            </span>
          </h2>
          <p className="text-[18px] leading-[28px] text-[var(--stl-ink-variant)] text-pretty prl-reveal prl-delay-1">
            Test the analysis engine directly on real pull request scenarios, or inspect your own repository.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start prl-reveal prl-delay-2">
          {/* Scenario Picker */}
          <div className="lg:col-span-4 flex flex-col gap-3">
            <span className="text-[12px] font-semibold text-[var(--stl-ink-variant)]">
              Select Scenario
            </span>

            <div className="flex flex-col gap-2">
              {SCENARIOS.map((sc) => {
                const isSelected = sc.id === activeScenarioId;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => setActiveScenarioId(sc.id)}
                    className={`text-left rounded-[12px] p-4 border transition-colors duration-150 cursor-pointer ${
                      isSelected
                        ? 'bg-[var(--stl-lime)] text-[var(--stl-on-lime)] border-[var(--stl-lime)]'
                        : 'bg-[var(--stl-surface-low)] text-[var(--stl-ink)] border-[var(--stl-outline-variant)] hover:bg-[var(--stl-surface-container)]'
                    }`}
                  >
                    <div className="text-[15px] font-semibold">{sc.name}</div>
                    <div
                      className={`font-stl-mono text-[12px] ${
                        isSelected ? 'opacity-85' : 'text-[var(--stl-ink-variant)]'
                      }`}
                    >
                      {sc.repo}
                    </div>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={handleOpenDashboard}
              className="mt-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[8px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-outline-variant)] text-[14px] font-semibold hover:bg-[var(--stl-surface-low)] transition-colors duration-150 cursor-pointer"
            >
              <span>Analyze in Dashboard</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Tabbed Inspector Window */}
          <div className="lg:col-span-8">
            <article
              data-ui
              className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-6 flex flex-col gap-4"
            >
              <header className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[var(--stl-outline-variant)]">
                <div>
                  <h3 className="font-stl-display text-[20px] leading-[26px] tracking-[-0.3px] font-bold text-[var(--stl-ink)]">
                    {current.repo}
                  </h3>
                  <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)] tabular-nums">
                    {current.stats}
                  </span>
                </div>

                {/* Tabs */}
                <div
                  role="tablist"
                  aria-label="PR analysis views"
                  className="inline-flex flex-wrap items-center gap-1 p-1 rounded-[8px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)]"
                >
                  {TABS.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-3 py-1.5 rounded-[4px] text-[12px] font-semibold transition-all duration-150 cursor-pointer ${
                          active
                            ? 'bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] shadow-sm'
                            : 'text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </header>

              <div key={`${activeScenarioId}-${activeTab}`} className="min-h-[170px] prl-stage-in">
                {activeTab === 'summary' && (
                  <div className="flex flex-col gap-4">
                    <div className="rounded-[12px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] p-4 flex flex-col gap-1 prl-entrance">
                      <span className="text-[15px] font-semibold text-[var(--stl-ink)]">Executive Intent</span>
                      <p className="text-[15px] leading-[23px] text-[var(--stl-ink-variant)] text-pretty">
                        {current.summary}
                      </p>
                    </div>

                    <div className="rounded-[12px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] p-4 flex items-center justify-between gap-4 prl-entrance prl-delay-1">
                      <span className="font-stl-mono text-[12px] text-[var(--stl-ink)] tabular-nums">
                        Automated Checklist: 5/5 verifications passed
                      </span>
                      <span
                        role="status"
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[var(--stl-success-bg)] text-[var(--stl-on-success-bg)] text-[12px] font-semibold shrink-0"
                      >
                        CI Green
                      </span>
                    </div>
                  </div>
                )}

                {activeTab === 'risk' && (
                  <div className="rounded-[12px] bg-[var(--stl-risk-bg)] border border-[var(--stl-risk-border)] p-4 flex flex-col gap-1 prl-entrance">
                    <span className="text-[15px] font-semibold text-[var(--stl-on-risk-bg)]">
                      Breaking Contract: Risk Radar
                    </span>
                    <p className="text-[15px] leading-[23px] text-[var(--stl-on-risk-bg)]">
                      {current.risk}
                    </p>
                  </div>
                )}

                {activeTab === 'files' && (
                  <div className="flex flex-col gap-2.5">
                    {current.files.map((f, idx) => (
                      <div
                        key={f.name}
                        className="rounded-[12px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] p-3 flex items-center justify-between gap-4 prl-entrance"
                        style={{ animationDelay: `${idx * 90}ms` }}
                      >
                        <span className="font-stl-mono text-[12px] text-[var(--stl-ink)] truncate">
                          {f.name}
                        </span>
                        <span className="font-stl-mono text-[12px] text-[var(--stl-success)] tabular-nums shrink-0">
                          {f.diff}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {activeTab === 'chat' && (
                  <div className="flex flex-col gap-4 prl-entrance">
                    <div className="rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] p-3">
                      <span className="text-[12px] font-semibold text-[var(--stl-success)] block mb-0.5">
                        PRLens AI:
                      </span>
                      <p className="text-[13px] leading-[20px] text-[var(--stl-ink)]">
                        {activeAnswer}
                      </p>
                    </div>
                    <form onSubmit={handleAsk} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Ask a question about this PR..."
                        aria-label="Ask a question about this pull request"
                        className="flex-1 rounded-[8px] px-3 py-2 bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] text-[13px] text-[var(--stl-ink)] focus:border-[var(--stl-ink)] focus:ring-2 focus:ring-[var(--stl-lime)] focus:outline-none min-w-0"
                      />
                      <button
                        type="submit"
                        className="inline-flex items-center justify-center px-4 py-2 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] text-[14px] font-semibold cursor-pointer hover:brightness-95 transition shrink-0"
                      >
                        Ask
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Showcase;
