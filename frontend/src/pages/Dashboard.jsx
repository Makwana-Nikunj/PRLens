import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ListChecks, FileText, LayoutDashboard, MessageCircle } from 'lucide-react';
import Sidebar from '../Components/dashboard/Sidebar';
import Header from '../Components/dashboard/Header';
import PRPageHeader from '../Components/dashboard/PRPageHeader';
import TabSummary from '../Components/dashboard/TabSummary';
import TabChanges from '../Components/dashboard/TabChanges';
import TabRisks from '../Components/dashboard/TabRisks';
import TabChecklist from '../Components/dashboard/TabChecklist';
import TabFileExplanations from '../Components/dashboard/TabFileExplanations';
import ChatPanel from '../Components/dashboard/ChatPanel';
import AnalyzeForm from '../Components/dashboard/AnalyzeForm';
import ErrorBanner from '../Components/dashboard/ErrorBanner';
import ErrorBoundary from '../Components/ErrorBoundary';
import { useChat, useChatResize } from '../hooks/useChat';
import useDashboardStore from '../store/dashboardStore';

const parseListField = (value) => {
  if (!value) return [];
  let parsed = value;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      /* not JSON */
    }
  }
  if (Array.isArray(parsed)) {
    return parsed.filter((item) => item && typeof item === 'string' && item.toLowerCase() !== 'none');
  }
  if (typeof parsed === 'string' && parsed.toLowerCase() !== 'none') {
    return parsed.split('\n').filter((item) => item.trim());
  }
  return [];
};

const parseFileCount = (value) => {
  if (!value) return 0;
  let parsed = value;
  if (typeof parsed === 'string') {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return 0;
    }
  }
  if (parsed && typeof parsed === 'object') {
    return Object.values(parsed).filter(
      (v) => v && typeof v === 'string' && v.toLowerCase() !== 'none'
    ).length;
  }
  return 0;
};

const TABS = [
  { id: 'overview', label: 'Overview', mobileLabel: 'Overview', icon: LayoutDashboard },
  { id: 'checklist', label: 'Reviewer Checklist', mobileLabel: 'Checklist', icon: ListChecks },
  { id: 'files', label: 'File Explanations', mobileLabel: 'Files', icon: FileText },
];

const getInitialChatCollapsed = () =>
  typeof window !== 'undefined' ? window.innerWidth < 1200 : true;

const Dashboard = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');

  const {
    historyList,
    activePRId,
    setActivePRId,
    setSidebarOpen,
    actionError,
    clearError,
    fetchPRs,
    analyzePendingPr,
  } = useDashboardStore();

  const activePR = useMemo(
    () => historyList.find((h) => h.pr_id === activePRId) || null,
    [historyList, activePRId]
  );

  const tabCounts = useMemo(() => {
    const analysis = activePR?.analysis;
    return {
      checklist: parseListField(analysis?.checklist).length,
      files: parseFileCount(analysis?.file_explanations),
    };
  }, [activePR]);

  const [chatCollapsed, setChatCollapsed] = useState(getInitialChatCollapsed);
  const [chatOpenMobile, setChatOpenMobile] = useState(false);
  const isResizingRef = useRef(false);
  const timersRef = useRef([]);

  const chat = useChat({ prId: activePRId });
  const resize = useChatResize({
    chatCollapsed,
    setChatCollapsed,
    chatOpenMobile,
    setChatOpenMobile,
    isResizingRef,
  });

  useEffect(() => {
    const pendingPr = sessionStorage.getItem('pending_pr_analyze');
    if (pendingPr) {
      sessionStorage.removeItem('pending_pr_analyze');
      const timer = setTimeout(() => {
        analyzePendingPr(pendingPr);
      }, 500);
      timersRef.current.push(timer);
    }
  }, [analyzePendingPr]);

  useEffect(() => {
    fetchPRs();
  }, [fetchPRs]);

  const lastId = useRef(id);
  const lastActivePRId = useRef(activePRId);

  useEffect(() => {
    const prIdFromUrl = id === 'new' || !id ? null : id;

    const urlChanged = id !== lastId.current;
    const storeChanged = activePRId !== lastActivePRId.current;

    lastId.current = id;
    lastActivePRId.current = activePRId;

    if (urlChanged && !storeChanged) {
      setActivePRId(prIdFromUrl);
    } else if (storeChanged && !urlChanged) {
      const targetUrl = activePRId ? `/pr/${activePRId}` : '/pr/new';
      navigate(targetUrl, { replace: true });
    } else if (!urlChanged && !storeChanged) {
      if (activePRId === null && prIdFromUrl !== null) {
        setActivePRId(prIdFromUrl);
      }
    }
  }, [id, activePRId, navigate, setActivePRId]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((t) => clearTimeout(t));
      timersRef.current = [];
    };
  }, []);

  const isReopenShown = resize.isReopenShown;
  const isChatOpen = !isReopenShown;

  const handleChatToggleSidebar = useCallback(() => setSidebarOpen((prev) => !prev), [setSidebarOpen]);

  return (
    <div className="prl-dashboard fixed inset-0 w-full h-[100dvh] bg-[var(--stl-surface)] text-[var(--stl-ink)] font-stl-body flex overflow-hidden">
      <div className="flex w-full h-full relative overflow-hidden">
        <Sidebar />

        <main className="flex-1 min-w-0 flex flex-col bg-[var(--stl-surface)] relative">
          <Header activePR={activePR} />

          <div className="flex-1 overflow-y-auto overscroll-contain bg-[var(--stl-surface)] p-4 pb-24 sm:p-6 sm:pb-24 lg:p-6 lg:pb-20 scrollbar-hide flex flex-col">
            <div
              className={`w-full mx-auto ${
                !activePR ? 'flex-1 flex flex-col max-w-4xl' : 'max-w-4xl'
              }`}
            >
              {!activePR ? (
                <AnalyzeForm />
              ) : (
                <>
                  {actionError && (
                    <ErrorBanner
                      error={actionError}
                      onDismiss={clearError}
                      className="mb-4"
                    />
                  )}
                  <PRPageHeader
                    activePR={activePR}
                    onToggleChat={() => resize.toggleChat()}
                    isChatOpen={isChatOpen}
                  />

                  {/* Desktop & Tablet Segmented Navigation Tabs */}
                  <div className="sticky top-0 z-10 -mx-4 sm:-mx-6 px-4 sm:px-6 -mt-2 pt-2 pb-4 bg-[var(--stl-surface)]">
                    {/* Mobile 4-Tab Switcher matching mobile Stitch layout */}
                    <div
                      role="tablist"
                      aria-label="Mobile PR dashboard views"
                      className="grid sm:hidden grid-cols-4 gap-1 p-1 rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)]"
                    >
                      {TABS.map(({ id: tabId, mobileLabel }) => {
                        const isActive = activeTab === tabId && !chatOpenMobile;
                        return (
                          <button
                            key={tabId}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => {
                              setChatOpenMobile(false);
                              setActiveTab(tabId);
                            }}
                            className={`py-1.5 px-1 rounded-[8px] text-[12px] font-semibold truncate transition-colors duration-150 ${
                              isActive
                                ? 'bg-[var(--stl-lime)] text-[var(--stl-on-lime)]'
                                : 'text-[var(--stl-ink-variant)]'
                            }`}
                          >
                            {mobileLabel}
                          </button>
                        );
                      })}
                      <button
                        type="button"
                        role="tab"
                        aria-selected={chatOpenMobile}
                        onClick={() => resize.toggleChat(true)}
                        className={`py-1.5 px-1 rounded-[8px] text-[12px] font-semibold truncate transition-colors duration-150 ${
                          chatOpenMobile
                            ? 'bg-[var(--stl-lime)] text-[var(--stl-on-lime)]'
                            : 'text-[var(--stl-ink-variant)]'
                        }`}
                      >
                        AI Chat
                      </button>
                    </div>

                    {/* Desktop Segmented Tabs */}
                    <div
                      role="tablist"
                      aria-label="Pull request analysis sections"
                      className="hidden sm:inline-flex flex-wrap items-center gap-1 p-1 rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] w-fit"
                    >
                      {TABS.map((tab) => {
                        const { id: tabId, label } = tab;
                        const isActive = activeTab === tabId;
                        const count = tabCounts[tabId];
                        return (
                          <button
                            key={tabId}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveTab(tabId)}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[12px] font-semibold whitespace-nowrap transition-colors duration-150 cursor-pointer shrink-0 ${
                              isActive
                                ? 'bg-[var(--stl-lime)] text-[var(--stl-on-lime)]'
                                : 'text-[var(--stl-ink-variant)] hover:text-[var(--stl-ink)]'
                            }`}
                          >
                            <tab.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                            <span>{label}</span>
                            {count > 0 && (
                              <span
                                className={`font-stl-mono text-[11px] px-1.5 py-0.5 rounded-[6px] tabular-nums ${
                                  isActive
                                    ? 'bg-[var(--stl-on-lime)]/12 text-[var(--stl-on-lime)]'
                                    : 'bg-[var(--stl-surface-container)] text-[var(--stl-ink)]'
                                }`}
                              >
                                {count}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Tab Content */}
                  <div key={activeTab} className="prl-tab-fade">
                    <ErrorBoundary inline>
                      {activeTab === 'overview' && (
                        <div className="flex flex-col gap-4">
                          <TabSummary activePR={activePR} />
                          <TabChanges activePR={activePR} />
                          <TabRisks activePR={activePR} />
                        </div>
                      )}
                      {activeTab === 'checklist' && <TabChecklist activePR={activePR} />}
                      {activeTab === 'files' && <TabFileExplanations activePR={activePR} />}
                    </ErrorBoundary>
                  </div>
                </>
              )}
            </div>
          </div>
        </main>

        {activePR && (
          <ErrorBoundary inline>
            <ChatPanel
              chatCollapsed={chatCollapsed}
              chatOpenMobile={chatOpenMobile}
              chatWidth={resize.chatWidth}
              isResizingRef={isResizingRef}
              toggleChat={resize.toggleChat}
              messages={chat.messages}
              isTyping={chat.isTyping}
              streamingMsgId={chat.streamingMsgId}
              messagesEndRef={chat.messagesEndRef}
              chatInputRef={chat.chatInputRef}
              inputValue={chat.inputValue}
              autoResizeInput={chat.autoResizeInput}
              handleSendMessage={chat.handleSendMessage}
              onToggleSidebar={handleChatToggleSidebar}
              onStopStreaming={chat.stopStreaming}
              onRetryLastFailed={chat.retryLastFailed}
            />
          </ErrorBoundary>
        )}

        {activePR && isReopenShown && !chatOpenMobile && (
          <button
            type="button"
            onClick={() => resize.toggleChat(true)}
            aria-label="Open Ask PRLens chat"
            className="fixed bottom-6 right-6 w-12 h-12 rounded-[12px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] border border-[var(--stl-lime-border)] shadow-lg flex items-center justify-center z-30 transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
          >
            <MessageCircle className="w-5 h-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
