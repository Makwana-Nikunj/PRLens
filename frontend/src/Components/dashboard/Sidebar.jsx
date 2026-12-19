import React, { useState, useRef, useEffect, memo, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  X,
  Plus,
  Search,
  MoreVertical,
  History,
  RefreshCw,
  Settings,
  LogOut,
  Trash2,
  AlertTriangle,
  Sun,
  Moon,
} from 'lucide-react';
import useAuthStore from '../../store/authStore';
import useDashboardStore from '../../store/dashboardStore';
import useThemeStore from '../../store/themeStore';
import apiClient from '../../lib/apiClient';

function stop(e) { e.stopPropagation(); }

const Sidebar = memo(() => {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const {
    sidebarOpen, setSidebarOpen, sidebarCollapsed, setSidebarCollapsed,
    historyList, activePRId,
    isAnalyzing, isHistoryLoading, historyLoadError, fetchPRs,
    renamePr, deletePr, isRenaming, isDeleting, resetDashboard, clearError,
  } = useDashboardStore();
  const theme = useThemeStore((state) => state.theme);
  const setTheme = useThemeStore((state) => state.setTheme);

  const [searchTerm, setSearchTerm] = useState('');
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [confirmDeleteAccount, setConfirmDeleteAccount] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);
  const [deleteAccountError, setDeleteAccountError] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [renameTarget, setRenameTarget] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [menuPos, setMenuPos] = useState(null);

  const menuContainerRef = useRef(null);
  const dropdownRef = useRef(null);

  const handleMenuClick = (e, prId) => {
    stop(e);
    setOpenMenuId((prev) => (prev === prId ? null : prId));
  };

  const handleMenuMouseDown = (e) => e.stopPropagation();

  useEffect(() => {
    if (!openMenuId) { setMenuPos(null); return; }
    const btn = document.querySelector(`[data-menu-id="${openMenuId}"]`);
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    setMenuPos({ top: rect.bottom + 4, left: Math.max(8, rect.right - 144) });
  }, [openMenuId]);

  useEffect(() => {
    if (!openMenuId || deleteTarget || renameTarget) return;
    const handler = (e) => {
      const inMenu = menuContainerRef.current && menuContainerRef.current.contains(e.target);
      const onTrigger = !!e.target.closest(`[data-menu-id="${openMenuId}"]`);
      if (!inMenu && !onTrigger) setOpenMenuId(null);
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [openMenuId, deleteTarget, renameTarget]);

  useEffect(() => {
    if (!openMenuId) return;
    const handler = (e) => { if (e.key === 'Escape') setOpenMenuId(null); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [openMenuId]);

  const handleLogout = async () => {
    try { await apiClient.post('/auth/logout'); } catch (error) { console.error('Logout error:', error); } finally { logout(); }
  };

  useEffect(() => {
    if (!profileDropdownOpen) return;
    const handlePointerDown = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setProfileDropdownOpen(false);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [profileDropdownOpen]);

  const openSettings = () => {
    setProfileDropdownOpen(false);
    setConfirmDeleteAccount(false);
    setDeleteConfirmText('');
    setDeleteAccountError(null);
    setSettingsOpen(true);
  };

  const closeSettings = () => {
    if (isDeletingAccount) return;
    setSettingsOpen(false);
    setConfirmDeleteAccount(false);
    setDeleteConfirmText('');
    setDeleteAccountError(null);
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText.trim() !== 'DELETE' || isDeletingAccount) return;
    setIsDeletingAccount(true);
    setDeleteAccountError(null);
    try {
      await apiClient.delete('/auth/account');
      try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const key = localStorage.key(i);
          if (key && key.startsWith('prlens_checklist_')) {
            localStorage.removeItem(key);
          }
        }
        sessionStorage.removeItem('pending_pr_analyze');
        sessionStorage.removeItem('github_oauth_state');
        sessionStorage.removeItem('github_code_verifier');
      } catch { /* storage unavailable */ }
      resetDashboard();
      setSettingsOpen(false);
      navigate('/', { replace: true });
      logout();
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to delete account. Please try again.';
      setDeleteAccountError(msg);
    } finally {
      setIsDeletingAccount(false);
    }
  };

  useEffect(() => {
    if ((sidebarOpen && window.innerWidth < 1024) || renameTarget || deleteTarget || settingsOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen, renameTarget, deleteTarget, settingsOpen]);

  const filteredHistory = useMemo(() => {
    if (!historyList) return [];
    const q = searchTerm.trim().toLowerCase();
    if (!q) return historyList;
    return historyList.filter((item) => {
      const url = (item.github_pr_url || '').toLowerCase();
      const title = (item.title || '').toLowerCase();
      return url.includes(q) || title.includes(q);
    });
  }, [historyList, searchTerm]);

  const startRename = (item) => {
    setOpenMenuId(null);
    setRenameTarget(item);
    setRenameValue(item.title || item.analysis?.summary || '');
  };
  const confirmRename = () => {
    const trimmed = renameValue.trim();
    if (!trimmed || !renameTarget) return;
    renamePr(renameTarget.pr_id, trimmed);
    setRenameTarget(null);
    setRenameValue('');
  };
  const cancelRename = () => { setRenameTarget(null); setRenameValue(''); };
  const handleRenameKeyDown = (e) => {
    if (e.key === 'Enter') confirmRename();
    if (e.key === 'Escape') cancelRename();
  };

  const startDelete = (prId) => { setOpenMenuId(null); setDeleteTarget(prId); };
  const confirmDelete = () => {
    if (!deleteTarget) return;
    deletePr(deleteTarget);
    setDeleteTarget(null);
  };
  const cancelDelete = () => setDeleteTarget(null);

  const menuPortal = openMenuId && menuPos && !deleteTarget && !renameTarget;
  const menuItem = historyList?.find((h) => h.pr_id === openMenuId);

  const primaryLabel = user?.email || user?.name || user?.username || 'User';
  const avatarInitial = primaryLabel.charAt(0).toUpperCase();
  const avatarSrc =
    user?.avatar ||
    user?.avatarUrl ||
    user?.avatar_url ||
    (user?.username ? `https://github.com/${user.username}.png` : null);

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      <div
        className={`fixed inset-0 bg-black/50 z-30 transition-opacity lg:hidden ${
          sidebarOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside
        className={`fixed lg:static inset-y-0 left-0 shrink-0 bg-[var(--stl-surface-lowest)] border-r border-[var(--stl-outline-variant)] flex flex-col justify-between z-40 transition-all duration-300 w-[260px] ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 ${sidebarCollapsed ? 'lg:w-[64px]' : 'lg:w-[260px]'}`}
      >
        {/* Top Section */}
        <div className={`flex flex-col flex-1 min-h-0 ${sidebarCollapsed ? 'lg:p-2' : 'p-4'} gap-4`}>
          {/* Brand Header */}
          <div className="flex items-center justify-between px-1 min-h-[36px] shrink-0">
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                } else {
                  navigate('/pr/new');
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }
              }}
              className="inline-flex items-center gap-1.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--stl-ink)] rounded"
              title={sidebarCollapsed ? 'Expand sidebar' : 'New PR analysis'}
            >
              {!sidebarCollapsed ? (
                <span className="font-stl-display text-[26px] leading-[30px] font-extrabold tracking-[-0.03em] text-[var(--stl-ink)]">
                  prlens.
                </span>
              ) : (
                <span className="mx-auto w-9 h-9 rounded-[8px] bg-[var(--stl-lime-tint)] border border-[var(--stl-lime-border)] flex items-center justify-center text-[var(--stl-ink)] font-stl-display font-bold text-[15px]">
                  p.
                </span>
              )}
            </button>

            <div className={`flex items-center gap-1 ${sidebarCollapsed ? 'lg:hidden' : ''}`}>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="lg:hidden min-h-[36px] min-w-[36px] flex items-center justify-center rounded-[8px] text-[var(--stl-ink-variant)] hover:bg-[var(--stl-surface-low)] hover:text-[var(--stl-ink)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="hidden lg:flex w-8 h-8 items-center justify-center rounded-[8px] text-[var(--stl-ink-variant)] hover:bg-[var(--stl-surface-low)] hover:text-[var(--stl-ink)] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>

          {sidebarCollapsed && (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="hidden lg:flex w-full h-9 items-center justify-center rounded-[8px] text-[var(--stl-ink-variant)] hover:bg-[var(--stl-surface-low)] hover:text-[var(--stl-ink)] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          )}

          {/* Primary Action: + Analyze PR */}
          <button
            type="button"
            onClick={() => {
              clearError();
              navigate('/pr/new');
              if (window.innerWidth < 1024) setSidebarOpen(false);
            }}
            title="Analyze PR"
            className={`w-full inline-flex items-center justify-center gap-1.5 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] font-semibold text-[14px] transition-transform duration-150 hover:-translate-y-0.5 active:translate-y-0 cursor-pointer shrink-0 ${
              sidebarCollapsed ? 'lg:h-10 lg:px-0 px-4 py-2.5' : 'px-4 py-2.5'
            }`}
          >
            <Plus className="w-4 h-4 shrink-0" strokeWidth={2.25} />
            <span className={sidebarCollapsed ? 'lg:hidden' : ''}>Analyze PR</span>
          </button>

          {/* Search History */}
          {sidebarCollapsed ? (
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              title="Search history"
              aria-label="Search history"
              className="hidden lg:flex w-full h-10 items-center justify-center rounded-[8px] text-[var(--stl-ink-variant)] hover:bg-[var(--stl-surface-low)] hover:text-[var(--stl-ink)] transition-colors shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>
          ) : (
            <div className="relative flex items-center shrink-0">
              <Search
                className="w-4 h-4 text-[var(--stl-ink-variant)] absolute left-3 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search history..."
                aria-label="Search analyzed pull requests"
                className="w-full rounded-[8px] pl-9 pr-3 py-2 bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] text-[13px] text-[var(--stl-ink)] placeholder:text-[var(--stl-ink-variant)] focus:border-[var(--stl-ink)] focus:ring-2 focus:ring-[var(--stl-lime)] focus:outline-none transition-colors"
              />
            </div>
          )}

          {/* Recent Analyses List */}
          <div className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1.5 pt-1 pr-0.5 scrollbar-hide">
            {!sidebarCollapsed && (
              <span className="text-[11px] font-semibold uppercase tracking-[0.04em] text-[var(--stl-ink-variant)] px-1 pb-0.5 sticky top-0 bg-[var(--stl-surface-lowest)] z-10">
                Recent Analyses
              </span>
            )}

            {isHistoryLoading ? (
              <div className="flex flex-col gap-2 mt-1">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-14 rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] animate-pulse"
                  />
                ))}
              </div>
            ) : historyLoadError && historyList.length === 0 ? (
              !sidebarCollapsed && (
                <div className="mt-2 p-3 rounded-[12px] bg-[var(--stl-risk-bg)] border border-[var(--stl-risk-border)] text-center">
                  <p className="text-[12px] text-[var(--stl-on-risk-bg)] mb-2 break-words">
                    {historyLoadError.message || 'Failed to load history'}
                  </p>
                  <button
                    type="button"
                    onClick={fetchPRs}
                    className="text-[12px] font-semibold px-3 py-1.5 rounded-[8px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-outline-variant)] hover:bg-[var(--stl-surface-low)] transition-colors cursor-pointer"
                  >
                    Retry
                  </button>
                </div>
              )
            ) : filteredHistory.length > 0 ? (
              filteredHistory.map((item) => {
                let repoLabel = 'Repository';
                let prTitle = item.title || 'Pull Request';
                if (item.github_pr_url) {
                  const parts = item.github_pr_url.split('/');
                  const ownerRepo = parts[3] && parts[4] ? `${parts[3]}/${parts[4]}` : 'Repository';
                  const prNum = parts[6] ? ` #${parts[6]}` : '';
                  repoLabel = `${ownerRepo}${prNum}`;
                  if (!item.title) {
                    if (item.analysis?.summary) {
                      prTitle = item.analysis.summary.split(' ').slice(0, 6).join(' ') + '...';
                    } else if (parts[6]) {
                      prTitle = `PR #${parts[6]}`;
                    }
                  }
                }
                const isActive = activePRId === item.pr_id;

                if (sidebarCollapsed) {
                  return (
                    <button
                      key={item.pr_id}
                      type="button"
                      onClick={() => navigate(`/pr/${item.pr_id}`)}
                      title={`${repoLabel} — ${prTitle}`}
                      className={`hidden lg:flex w-full h-9 items-center justify-center rounded-[8px] font-stl-mono text-[11px] font-medium border transition-colors ${
                        isActive
                          ? 'bg-[var(--stl-lime-tint)] border-[var(--stl-lime-border)] text-[var(--stl-success)]'
                          : 'bg-[var(--stl-surface-lowest)] border-[var(--stl-outline-variant)] text-[var(--stl-ink-variant)] hover:bg-[var(--stl-surface-low)]'
                      }`}
                    >
                      {repoLabel.charAt(0).toUpperCase()}
                    </button>
                  );
                }

                return (
                  <div
                    key={item.pr_id}
                    onClick={() => {
                      navigate(`/pr/${item.pr_id}`);
                      if (window.innerWidth < 1024) setSidebarOpen(false);
                    }}
                    className={`group rounded-[12px] p-2.5 border flex flex-col gap-0.5 cursor-pointer select-none transition-colors duration-150 ${
                      isActive
                        ? 'bg-[var(--stl-lime-tint)] border-[var(--stl-lime-border)]'
                        : 'bg-[var(--stl-surface-lowest)] border-[var(--stl-outline-variant)] hover:bg-[var(--stl-surface-low)]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 min-w-0">
                      <span
                        className={`font-stl-mono text-[12px] font-medium truncate ${
                          isActive ? 'text-[var(--stl-success)]' : 'text-[var(--stl-ink-variant)]'
                        }`}
                      >
                        {repoLabel}
                      </span>
                      <button
                        type="button"
                        data-menu-id={item.pr_id}
                        onMouseDown={handleMenuMouseDown}
                        onClick={(e) => handleMenuClick(e, item.pr_id)}
                        aria-label="PR options"
                        className="w-6 h-6 shrink-0 flex items-center justify-center rounded opacity-100 lg:opacity-0 lg:group-hover:opacity-100 hover:bg-[var(--stl-surface-container)] text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)] transition-opacity"
                      >
                        <MoreVertical className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="text-[13px] leading-[19px] text-[var(--stl-ink)] truncate">
                      {prTitle}
                    </span>
                  </div>
                );
              })
            ) : (
              !sidebarCollapsed && (
                <div className="py-10 px-3 flex flex-col items-center justify-center text-center gap-1.5 rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)]">
                  {isAnalyzing ? (
                    <RefreshCw className="w-5 h-5 text-[var(--stl-success)] animate-spin" aria-hidden="true" />
                  ) : (
                    <History className="w-5 h-5 text-[var(--stl-ink-variant)]" aria-hidden="true" />
                  )}
                  <span className="text-[13px] text-[var(--stl-ink-variant)]">
                    {isAnalyzing
                      ? 'Analyzing PR...'
                      : searchTerm.trim()
                        ? 'No matching PRs found.'
                        : 'No PRs analyzed yet.'}
                  </span>
                </div>
              )
            )}
          </div>
        </div>

        {/* User Profile Footer */}
        <div
          ref={dropdownRef}
          className={`border-t border-[var(--stl-outline-variant)] relative shrink-0 ${
            sidebarCollapsed ? 'lg:p-2' : 'p-4'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              if (sidebarCollapsed) {
                setSidebarCollapsed(false);
                setSidebarOpen(true);
              } else {
                setProfileDropdownOpen((prev) => !prev);
              }
            }}
            className={`w-full flex items-center gap-2 rounded-[8px] hover:bg-[var(--stl-surface-low)] transition-colors ${
              sidebarCollapsed ? 'justify-center p-1.5' : 'justify-between p-1.5 text-left'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {avatarSrc ? (
                <div className="w-8 h-8 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] flex items-center justify-center shrink-0 overflow-hidden font-stl-mono text-[12px] font-semibold">
                  <img
                    src={avatarSrc}
                    alt={primaryLabel}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                </div>
              ) : (
                <div className="w-8 h-8 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] flex items-center justify-center shrink-0 font-stl-mono text-[12px] font-semibold">
                  {avatarInitial}
                </div>
              )}

              {!sidebarCollapsed && (
                <div className="flex flex-col min-w-0">
                  <span className="text-[12px] font-semibold text-[var(--stl-ink)] truncate">
                    {primaryLabel}
                  </span>
                  <span className="font-stl-mono text-[12px] text-[var(--stl-ink-variant)] truncate">
                    @{user?.username || 'github'}
                  </span>
                </div>
              )}
            </div>

            {!sidebarCollapsed && (
              <ChevronDown
                className={`w-4 h-4 text-[var(--stl-ink-variant)] shrink-0 transition-transform duration-150 ${
                  profileDropdownOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            )}
          </button>

          {!sidebarCollapsed && profileDropdownOpen && (
            <div className="absolute bottom-[calc(100%-6px)] left-4 right-4 bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[12px] shadow-lg overflow-hidden py-1 z-50">
              <button
                type="button"
                onClick={openSettings}
                className="w-full px-3.5 py-2.5 text-left text-[13px] font-medium text-[var(--stl-ink)] hover:bg-[var(--stl-surface-low)] transition-colors flex items-center gap-2"
              >
                <Settings className="w-4 h-4 text-[var(--stl-ink-variant)]" />
                Settings
              </button>
              <div className="h-px bg-[var(--stl-outline-variant)] my-1" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full px-3.5 py-2.5 text-left text-[13px] font-semibold text-[var(--stl-risk)] hover:bg-[var(--stl-risk-bg)] transition-colors flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Context Menu Portal */}
      {menuPortal && createPortal(
        <div
          ref={(el) => { if (el) menuContainerRef.current = el; }}
          className="prl-dashboard fixed w-36 rounded-[12px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] shadow-lg py-1 z-[60]"
          style={{ top: menuPos.top, left: menuPos.left }}
          onMouseDown={handleMenuMouseDown}
          onClick={stop}
        >
          {menuItem && (
            <>
              <button
                type="button"
                onMouseDown={handleMenuMouseDown}
                onClick={() => startRename(menuItem)}
                className="w-full px-3 py-2 text-left text-[13px] font-medium text-[var(--stl-ink)] hover:bg-[var(--stl-surface-low)]"
              >
                Rename
              </button>
              <button
                type="button"
                onMouseDown={handleMenuMouseDown}
                onClick={() => startDelete(openMenuId)}
                className="w-full px-3 py-2 text-left text-[13px] font-medium text-[var(--stl-risk)] hover:bg-[var(--stl-risk-bg)]"
              >
                Delete
              </button>
            </>
          )}
        </div>,
        document.body
      )}

      {/* Rename Modal */}
      {renameTarget && createPortal(
        <div
          className="prl-dashboard fixed inset-0 z-[70] flex items-center justify-center p-4"
          onMouseDown={(e) => { if (e.target === e.currentTarget) cancelRename(); }}
          onClick={stop}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] shadow-xl p-5">
            <h3 className="text-[16px] font-semibold text-[var(--stl-ink)] mb-3">Rename PR</h3>
            <input
              type="text"
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onKeyDown={handleRenameKeyDown}
              className="w-full px-3 py-2 bg-[var(--stl-surface-low)] text-[var(--stl-ink)] text-[13px] rounded-[8px] border border-[var(--stl-outline-variant)] focus:outline-none focus:border-[var(--stl-ink)] focus:ring-2 focus:ring-[var(--stl-lime)] mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={cancelRename}
                className="px-3 py-2 text-[13px] font-medium text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmRename}
                disabled={isRenaming === renameTarget?.pr_id}
                className="px-3.5 py-2 text-[13px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] font-semibold rounded-[8px] transition-opacity disabled:opacity-50"
              >
                {isRenaming === renameTarget?.pr_id ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Delete PR Modal */}
      {deleteTarget && createPortal(
        <div
          className="prl-dashboard fixed inset-0 z-[70] flex items-center justify-center p-4"
          onMouseDown={(e) => { if (e.target === e.currentTarget) cancelDelete(); }}
          onClick={stop}
        >
          <div className="absolute inset-0 bg-black/55 backdrop-blur-sm" />
          <div className="relative w-full max-w-sm bg-[var(--stl-surface-lowest)] border border-[var(--stl-risk-border)] rounded-[16px] shadow-xl p-5">
            <h3 className="text-[16px] font-semibold text-[var(--stl-ink)] mb-2">Delete PR Analysis?</h3>
            <p className="text-[13px] leading-[20px] text-[var(--stl-ink-variant)] mb-4">
              This action cannot be undone. All analysis data, chat history, and embeddings for this PR will be permanently removed.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={cancelDelete}
                className="px-3 py-2 text-[13px] font-medium text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={isDeleting === deleteTarget}
                className="px-3.5 py-2 text-[13px] bg-[#BF0715] text-white font-semibold rounded-[8px] hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {isDeleting === deleteTarget ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Account Settings Modal */}
      {settingsOpen && createPortal(
        <div
          className="prl-dashboard fixed inset-0 z-[70] flex items-center justify-center p-4"
          onMouseDown={(e) => { if (e.target === e.currentTarget) closeSettings(); }}
          onClick={stop}
        >
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
          <div className="relative w-full max-w-md bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] rounded-[16px] shadow-xl overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--stl-outline-variant)]">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-[var(--stl-success)]" />
                <h3 className="text-[16px] font-semibold text-[var(--stl-ink)] font-stl-display">Account Settings</h3>
              </div>
              <button
                type="button"
                onClick={closeSettings}
                disabled={isDeletingAccount}
                className="p-1.5 rounded-[8px] text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)] hover:bg-[var(--stl-surface-low)] transition-colors disabled:opacity-50"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-5">
              <div className="p-3.5 rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] flex flex-col gap-1">
                <div className="text-[11px] font-stl-mono uppercase tracking-wider text-[var(--stl-ink-variant)]">Signed in as</div>
                <div className="text-[14px] font-semibold text-[var(--stl-ink)] truncate">
                  {user?.name || user?.username || 'User'}
                </div>
                {user?.email && (
                  <div className="text-[12px] font-stl-mono text-[var(--stl-ink-variant)] truncate">{user.email}</div>
                )}
              </div>

              {/* Appearance / Theme Toggle */}
              <div className="p-3.5 rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] flex items-center justify-between gap-3">
                <div className="flex flex-col gap-0.5 min-w-0">
                  <div className="text-[13px] font-semibold text-[var(--stl-ink)]">Appearance</div>
                  <div className="text-[12px] text-[var(--stl-ink-variant)]">
                    Choose Light or Dark theme
                  </div>
                </div>
                <div
                  role="group"
                  aria-label="Color theme"
                  className="inline-flex items-center gap-1 p-1 rounded-[8px] bg-[var(--stl-surface-lowest)] border border-[var(--stl-outline-variant)] shrink-0"
                >
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    aria-pressed={theme === 'light'}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer ${
                      theme === 'light'
                        ? 'bg-[var(--stl-lime)] text-[var(--stl-on-lime)]'
                        : 'text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    aria-pressed={theme === 'dark'}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-[var(--stl-lime)] text-[var(--stl-on-lime)]'
                        : 'text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-[12px] border border-[var(--stl-risk-border)] bg-[var(--stl-risk-bg)] flex flex-col gap-3">
                <div className="flex items-center gap-2 text-[var(--stl-risk)]">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span className="text-[13px] font-semibold">Danger Zone — Delete Account</span>
                </div>
                <p className="text-[12.5px] leading-relaxed text-[var(--stl-on-risk-bg)]">
                  Permanently delete your account along with all analyzed pull requests, AI chat history, vector embeddings, and connected session data. This cannot be undone.
                </p>

                {!confirmDeleteAccount ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteAccount(true)}
                    className="self-start inline-flex items-center gap-2 px-3.5 py-2 text-[12px] font-stl-mono uppercase tracking-wider font-semibold rounded-[8px] bg-[#BF0715] text-white hover:opacity-90 transition-opacity"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Account
                  </button>
                ) : (
                  <div className="flex flex-col gap-3 pt-2 border-t border-[var(--stl-risk-border)]">
                    <label className="text-[12px] text-[var(--stl-on-risk-bg)]">
                      Type <span className="font-stl-mono font-bold">DELETE</span> to confirm permanent removal:
                    </label>
                    <input
                      type="text"
                      value={deleteConfirmText}
                      onChange={(e) => setDeleteConfirmText(e.target.value)}
                      placeholder="DELETE"
                      disabled={isDeletingAccount}
                      autoFocus
                      className="w-full px-3 py-2 bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] font-stl-mono text-[13px] rounded-[8px] border border-[var(--stl-risk-border)] focus:outline-none"
                    />
                    {deleteAccountError && (
                      <div className="text-[12px] text-[var(--stl-risk)] bg-[var(--stl-surface-lowest)] border border-[var(--stl-risk-border)] rounded-[8px] px-3 py-2">
                        {deleteAccountError}
                      </div>
                    )}
                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => { setConfirmDeleteAccount(false); setDeleteConfirmText(''); setDeleteAccountError(null); }}
                        disabled={isDeletingAccount}
                        className="px-3 py-2 text-[12.5px] text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)] transition-colors disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleDeleteAccount}
                        disabled={deleteConfirmText.trim() !== 'DELETE' || isDeletingAccount}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-[12.5px] font-semibold bg-[#BF0715] text-white rounded-[8px] hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        {isDeletingAccount ? 'Deleting...' : 'Permanently Delete'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </>
  );
});

export default Sidebar;
