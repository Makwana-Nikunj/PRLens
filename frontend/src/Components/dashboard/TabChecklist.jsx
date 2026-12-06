import React, { useState } from 'react';
import { Check, ListChecks } from 'lucide-react';

const storageKey = (prId) => `prlens_checklist_${prId}`;

const readSavedChecklist = (prId) => {
  if (!prId) return {};
  try {
    return JSON.parse(localStorage.getItem(storageKey(prId)) || '{}');
  } catch {
    return {};
  }
};

const TabChecklist = ({ activePR }) => {
  const prId = activePR?.pr_id;

  let parsedChecklist = activePR?.analysis?.checklist || [];
  if (typeof parsedChecklist === 'string') {
    try {
      parsedChecklist = JSON.parse(parsedChecklist);
    } catch {
      /* Not JSON */
    }
  }

  const checklistItems = Array.isArray(parsedChecklist)
    ? parsedChecklist.filter((item) => item && typeof item === 'string' && item.toLowerCase() !== 'none')
    : typeof parsedChecklist === 'string' && parsedChecklist.toLowerCase() !== 'none'
      ? parsedChecklist.split('\n').filter((item) => item.trim())
      : [];

  const [checkedByPr, setCheckedByPr] = useState(() =>
    prId ? { [prId]: readSavedChecklist(prId) } : {}
  );
  const checked = prId ? (checkedByPr[prId] ?? readSavedChecklist(prId)) : {};

  const toggleItem = (item) => {
    if (!prId) return;
    setCheckedByPr((prev) => {
      const current = prev[prId] ?? readSavedChecklist(prId);
      const nextForPr = { ...current, [item]: !current[item] };
      try {
        localStorage.setItem(storageKey(prId), JSON.stringify(nextForPr));
      } catch {
        /* storage unavailable */
      }
      return { ...prev, [prId]: nextForPr };
    });
  };

  const doneCount = checklistItems.filter((item) => checked[item]).length;

  return (
    <article className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-5 sm:p-6 flex flex-col gap-4">
      <header className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-[var(--stl-outline-variant)]">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] flex items-center justify-center text-[var(--stl-success)] shrink-0">
            <ListChecks className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h2 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-[var(--stl-ink)] m-0">
              Reviewer Checklist
            </h2>
            <p className="text-[13px] text-[var(--stl-ink-variant)] m-0">
              Items to verify before approving this PR.
            </p>
          </div>
        </div>

        {checklistItems.length > 0 && (
          <span className="font-stl-mono text-[12px] font-medium px-3 py-1 rounded-full bg-[var(--stl-success-bg)] text-[var(--stl-on-success-bg)] tabular-nums shrink-0">
            {doneCount}/{checklistItems.length} done
          </span>
        )}
      </header>

      {checklistItems.length > 0 ? (
        <div className="flex flex-col gap-2">
          {checklistItems.map((item) => {
            const isChecked = !!checked[item];
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleItem(item)}
                aria-pressed={isChecked}
                className={`w-full flex items-start gap-3 p-3.5 rounded-[12px] border text-left transition-colors duration-150 cursor-pointer ${
                  isChecked
                    ? 'bg-[var(--stl-lime-tint)] border-[var(--stl-lime-border)]'
                    : 'bg-[var(--stl-surface-low)] border-[var(--stl-outline-variant)] hover:bg-[var(--stl-lime-tint)]'
                }`}
              >
                <span
                  className={`w-4 h-4 shrink-0 mt-1 rounded-[4px] flex items-center justify-center border transition-colors ${
                    isChecked
                      ? 'bg-[var(--stl-lime)] border-[var(--stl-success)] text-[var(--stl-on-lime)]'
                      : 'bg-[var(--stl-surface-lowest)] border-[var(--stl-outline)]'
                  }`}
                >
                  {isChecked && <Check className="w-3 h-3" strokeWidth={3} />}
                </span>
                <span
                  className={`text-[15px] leading-[23px] break-words min-w-0 transition-colors ${
                    isChecked
                      ? 'text-[var(--stl-ink-variant)] line-through'
                      : 'text-[var(--stl-ink)]'
                  }`}
                >
                  {item.replace(/^[•\-*]\s*/, '')}
                </span>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] p-5 text-[14px] text-[var(--stl-ink-variant)] text-center">
          No checklist items available.
        </div>
      )}
    </article>
  );
};

export default TabChecklist;
