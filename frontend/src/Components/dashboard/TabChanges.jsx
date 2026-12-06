import React, { useState } from 'react';
import { Code2, CheckCircle2, ChevronDown } from 'lucide-react';

const TabChanges = ({ activePR }) => {
  const [open, setOpen] = useState(true);

  let parsedChanges = activePR?.analysis?.key_changes || [];
  if (typeof parsedChanges === 'string') {
    try {
      parsedChanges = JSON.parse(parsedChanges);
    } catch {
      // Not a JSON array string
    }
  }

  const changesList = Array.isArray(parsedChanges)
    ? parsedChanges.filter((c) => c && (typeof c !== 'string' || c.toLowerCase() !== 'none'))
    : typeof parsedChanges === 'string' && parsedChanges.toLowerCase() !== 'none'
      ? parsedChanges.split('\n').filter((c) => c.trim())
      : [];

  const headerContent = (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="w-8 h-8 rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] flex items-center justify-center text-[var(--stl-success)] shrink-0">
        <Code2 className="w-4 h-4" aria-hidden="true" />
      </div>
      <div className="flex flex-col min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-[var(--stl-ink)] m-0">
            Key Changes
          </h2>
          {changesList.length > 0 && (
            <span className="font-stl-mono text-[12px] px-2 py-0.5 rounded-[8px] bg-[var(--stl-surface-container)] text-[var(--stl-ink)] tabular-nums shrink-0">
              {changesList.length}
            </span>
          )}
        </div>
        <span className="text-[13px] text-[var(--stl-ink-variant)] truncate">
          Major architectural and logic changes found in the diff.
        </span>
      </div>
    </div>
  );

  return (
    <article className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] overflow-hidden">
      {changesList.length > 0 ? (
        <>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left hover:bg-[var(--stl-surface-low)] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--stl-ink)]"
          >
            {headerContent}
            <ChevronDown
              className={`w-5 h-5 text-[var(--stl-ink-variant)] shrink-0 transition-transform duration-200 ${
                open ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </button>

          <div
            className="grid transition-[grid-template-rows] duration-300 ease-out"
            style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
          >
            <div className="overflow-hidden min-h-0">
              <div className="px-5 sm:px-6 pb-5 sm:pb-6 flex flex-col gap-2">
                {changesList.map((change, idx) => (
                  <div
                    key={idx}
                    className="rounded-[8px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] p-3.5 flex items-start gap-2.5"
                  >
                    <CheckCircle2
                      className="w-4 h-4 text-[var(--stl-success)] shrink-0 mt-1"
                      aria-hidden="true"
                    />
                    <p className="text-[15px] leading-[23px] text-[var(--stl-ink)] break-words min-w-0 m-0">
                      {typeof change === 'string'
                        ? change.replace(/^[•\-*]\s*/, '')
                        : JSON.stringify(change)}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="p-5 sm:p-6 flex flex-col gap-4">
          {headerContent}
          <div className="rounded-[8px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] p-4 text-[14px] text-[var(--stl-ink-variant)] text-center">
            No key changes documented.
          </div>
        </div>
      )}
    </article>
  );
};

export default TabChanges;
