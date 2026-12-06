import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Menu, Plus } from 'lucide-react';
import useDashboardStore from '../../store/dashboardStore';

const Header = memo(({ activePR }) => {
  const navigate = useNavigate();
  const setSidebarOpen = useDashboardStore((state) => state.setSidebarOpen);
  const isAnalyzing = useDashboardStore((state) => state.isAnalyzing);

  const hamburger = (
    <button
      type="button"
      onClick={() => setSidebarOpen(true)}
      aria-label="Open navigation sidebar"
      className="lg:hidden min-w-[40px] min-h-[40px] flex shrink-0 items-center justify-center rounded-[8px] text-[var(--stl-ink-variant)] hover:bg-[var(--stl-surface-low)] hover:text-[var(--stl-ink)] transition-colors"
    >
      <Menu className="w-5 h-5" />
    </button>
  );

  if (!activePR) {
    return (
      <header className="h-14 px-4 sm:px-6 border-b border-[var(--stl-outline-variant)] bg-[var(--stl-surface-lowest)] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          {hamburger}
          <span className="text-[15px] font-semibold text-[var(--stl-ink)] truncate">
            Welcome to PRLens
          </span>
        </div>
        <span className="font-stl-mono text-[12px] text-[var(--stl-success)] shrink-0">
          {isAnalyzing ? 'SSE Stream Active' : 'Ready for GitHub URL'}
        </span>
      </header>
    );
  }

  return (
    <header className="lg:hidden sticky top-0 z-20 h-14 px-4 border-b border-[var(--stl-outline-variant)] bg-[var(--stl-surface-lowest)] flex items-center justify-between gap-2 shrink-0">
      <div className="flex items-center gap-2 min-w-0">
        {hamburger}
        <div className="flex items-center gap-1.5 min-w-0">
          <span className="font-stl-display text-[20px] font-bold tracking-tight text-[var(--stl-ink)]">
            prlens.
          </span>
          <span className="font-stl-mono text-[12px] text-[var(--stl-success)] truncate">
            Dashboard
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => navigate('/pr/new')}
        className="shrink-0 whitespace-nowrap inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] text-[12px] font-semibold transition-transform active:scale-[0.98]"
      >
        <Plus className="w-4 h-4" />
        Analyze PR
      </button>
    </header>
  );
});

export default Header;
