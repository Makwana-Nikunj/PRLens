import React, { useState } from 'react';
import { ShieldAlert, Scale, CheckCircle2, ChevronDown, AlertTriangle } from 'lucide-react';

const parseMaybeJson = (value) => {
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch {
      /* Not JSON */
    }
  }
  return value;
};

const toList = (parsed) => {
  if (Array.isArray(parsed)) {
    return parsed.filter((r) => r && typeof r === 'string' && r.toLowerCase() !== 'none');
  }
  if (typeof parsed === 'string' && parsed.toLowerCase() !== 'none') {
    return parsed.split('\n').filter((r) => r.trim());
  }
  return [];
};

const CollapsibleCard = ({
  icon,
  iconTileClass,
  countPillClass,
  title,
  subtitle,
  items,
  itemClass,
  itemIcon,
  emptyState,
}) => {
  const [open, setOpen] = useState(false);

  const headerRow = (
    <div className="flex items-center gap-2.5 min-w-0">
      <div
        className={`w-8 h-8 rounded-[8px] flex items-center justify-center shrink-0 ${iconTileClass}`}
      >
        {icon}
      </div>
      <div className="flex flex-col min-w-0">
        <div className="flex items-center gap-2">
          <h2 className="text-[18px] leading-[24px] font-semibold tracking-[-0.01em] text-[var(--stl-ink)] m-0">
            {title}
          </h2>
          {items.length > 0 && (
            <span
              className={`font-stl-mono text-[12px] px-2 py-0.5 rounded-[8px] tabular-nums shrink-0 ${countPillClass}`}
            >
              {items.length}
            </span>
          )}
        </div>
        <span className="text-[13px] text-[var(--stl-ink-variant)] truncate">{subtitle}</span>
      </div>
    </div>
  );

  if (items.length === 0 && emptyState) {
    return (
      <article className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] p-5 sm:p-6 flex flex-col gap-4">
        {headerRow}
        {emptyState}
      </article>
    );
  }

  return (
    <article className="bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left hover:bg-[var(--stl-surface-low)] transition-colors duration-150 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--stl-ink)]"
      >
        {headerRow}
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
            {items.map((item, idx) => (
              <div key={idx} className={itemClass}>
                {itemIcon}
                <p className="text-[14px] leading-[21px] break-words min-w-0 m-0">
                  {typeof item === 'string' ? item.replace(/^[•\-*]\s*/, '') : JSON.stringify(item)}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
};

const TabRisks = ({ activePR }) => {
  const risksList = toList(parseMaybeJson(activePR?.analysis?.risks || []));
  const tradeoffsList = toList(parseMaybeJson(activePR?.analysis?.tradeoffs || []));

  return (
    <div className="flex flex-col gap-4">
      <CollapsibleCard
        icon={<ShieldAlert className="w-4 h-4" aria-hidden="true" />}
        iconTileClass="bg-[var(--stl-risk-bg)] text-[var(--stl-risk)]"
        countPillClass="bg-[var(--stl-risk-bg)] text-[var(--stl-on-risk-bg)]"
        title="Potential Risks"
        subtitle="Identified security, performance, or regression vulnerabilities."
        items={risksList}
        itemClass="rounded-[8px] bg-[var(--stl-risk-bg)] border border-[var(--stl-risk-border)] p-3.5 flex items-start gap-2.5 text-[var(--stl-on-risk-bg)]"
        itemIcon={<AlertTriangle className="w-4 h-4 text-[var(--stl-risk)] shrink-0 mt-0.5" aria-hidden="true" />}
        emptyState={
          <div className="rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] p-3.5 text-[14px] font-medium text-[var(--stl-success)] flex items-center justify-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>No major risks identified. Looks clean!</span>
          </div>
        }
      />

      {tradeoffsList.length > 0 && (
        <CollapsibleCard
          icon={<Scale className="w-4 h-4" aria-hidden="true" />}
          iconTileClass="bg-[var(--stl-surface-container)] text-[var(--stl-ink)]"
          countPillClass="bg-[var(--stl-surface-container)] text-[var(--stl-ink)]"
          title="Tradeoffs"
          subtitle="Design and implementation compromises made."
          items={tradeoffsList}
          itemClass="rounded-[8px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] p-3.5 flex items-start gap-2.5 text-[var(--stl-ink)]"
          itemIcon={<Scale className="w-4 h-4 text-[var(--stl-ink-variant)] shrink-0 mt-0.5" aria-hidden="true" />}
        />
      )}
    </div>
  );
};

export default TabRisks;
