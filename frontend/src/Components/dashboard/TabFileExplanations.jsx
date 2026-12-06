import React, { useState } from 'react';
import { FileText, ChevronDown, ChevronRight } from 'lucide-react';

const TabFileExplanations = ({ activePR }) => {
  let fileExplanations = activePR?.analysis?.file_explanations || {};
  if (typeof fileExplanations === 'string') {
    try {
      fileExplanations = JSON.parse(fileExplanations);
    } catch {
      /* Not JSON */
    }
  }
  const entries = Object.entries(fileExplanations).filter(
    ([, explanation]) =>
      explanation && typeof explanation === 'string' && explanation.toLowerCase() !== 'none'
  );
  const [openFiles, setOpenFiles] = useState({});

  const toggleFile = (filename) => {
    setOpenFiles((prev) => ({
      ...prev,
      [filename]: prev[filename] === undefined ? false : !prev[filename],
    }));
  };

  return (
    <article className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-5 sm:p-6 flex flex-col gap-4">
      <header className="flex items-center gap-3 pb-3 border-b border-[var(--stl-outline-variant)]">
        <div className="w-9 h-9 rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] flex items-center justify-center text-[var(--stl-success)] shrink-0">
          <FileText className="w-4 h-4" aria-hidden="true" />
        </div>
        <div>
          <h2 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-[var(--stl-ink)] m-0">
            File Explanations
          </h2>
          <p className="text-[13px] text-[var(--stl-ink-variant)] m-0">
            AI-generated explanations for each changed file.
          </p>
        </div>
      </header>

      {entries.length > 0 ? (
        <div className="flex flex-col gap-3">
          {entries.map(([filename, explanation]) => {
            const isOpen = openFiles[filename] !== false;
            return (
              <div
                key={filename}
                className="rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-lime-border)] overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleFile(filename)}
                  aria-expanded={isOpen}
                  className="w-full p-4 flex items-center justify-between gap-2 text-left hover:bg-[var(--stl-lime-tint)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {isOpen ? (
                      <ChevronDown className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
                    )}
                    <span className="font-stl-mono text-[13px] font-medium text-[var(--stl-ink)] truncate">
                      {filename}
                    </span>
                  </div>
                </button>

                {isOpen && (
                  <div className="px-4 pb-4">
                    <div className="rounded-[8px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] p-3.5">
                      <p className="text-[14px] sm:text-[15px] leading-[23px] text-[var(--stl-ink)] whitespace-pre-wrap break-words m-0 text-pretty">
                        {explanation}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] p-5 text-[14px] text-[var(--stl-ink-variant)] text-center">
          No file explanations available.
        </div>
      )}
    </article>
  );
};

export default TabFileExplanations;
