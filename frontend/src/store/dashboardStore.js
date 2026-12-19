import { create } from 'zustand';
import prService from '../services/prService';
import { createStructuredError } from '../utils/errorMessages';

const useDashboardStore = create((set, get) => ({
  // State
  historyList: [],
  activePRId: null,
  isHistoryLoading: false,
  historyLoadError: null,
  historyError: null,
  actionError: null,
  lastFailedUrl: null,
  isRenaming: null,
  isDeleting: null,
  isAnalyzing: false,
  analyzingUrl: null,
  analysisPhase: null,
  analysisProgress: 0,

  // Sidebar Layout State
  sidebarOpen: false,
  sidebarCollapsed: false,

  // Actions - UI
  setActivePRId: (id) => set({ activePRId: id }),
  setSidebarOpen: (isOpen) => set({ sidebarOpen: isOpen }),
  setSidebarCollapsed: (isCollapsed) => set({ sidebarCollapsed: isCollapsed }),
  clearError: () => set({ historyError: null, actionError: null, historyLoadError: null }),
  resetDashboard: () =>
    set({
      historyList: [],
      activePRId: null,
      isHistoryLoading: false,
      historyLoadError: null,
      historyError: null,
      actionError: null,
      lastFailedUrl: null,
      isRenaming: null,
      isDeleting: null,
      isAnalyzing: false,
      analyzingUrl: null,
      analysisPhase: null,
      analysisProgress: 0,
    }),

  // Actions - Data Fetching
  fetchPRs: async () => {
    set({ isHistoryLoading: true, historyLoadError: null });
    try {
      const data = await prService.getPrList();
      set({
        historyList: data && data.length > 0 ? data : [],
        isHistoryLoading: false,
        actionError: null,
      });
    } catch (err) {
      console.error(err);
      const formatted = createStructuredError(err, 'Failed to load PR history.');
      set({ historyLoadError: formatted, actionError: formatted, historyList: [], isHistoryLoading: false });
    }
  },

  deletePr: async (id) => {
    set({ isDeleting: id, actionError: null });
    try {
      await prService.deletePr(id);
      const state = get();
      if (state.activePRId === id) {
        set({ activePRId: null });
      }
      await state.fetchPRs();
    } catch (err) {
      console.error(err);
      set({ actionError: createStructuredError(err, 'Failed to delete PR analysis.') });
    } finally {
      set({ isDeleting: null });
    }
  },

  renamePr: async (id, title) => {
    set({ isRenaming: id, actionError: null });
    try {
      const trimmed = title.trim();
      if (!trimmed) return;
      await prService.renamePr(id, trimmed);
      await get().fetchPRs();
    } catch (err) {
      console.error(err);
      set({ actionError: createStructuredError(err, 'Failed to rename PR.') });
    } finally {
      set({ isRenaming: null });
    }
  },

  pollForAnalysis: async (prUrl, timeoutMs = 120000, intervalMs = 5000) => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      try {
        const history = await prService.getHistory();
        if (history && history.length > 0) {
          const match = history.find((item) => item.github_pr_url === prUrl);
          if (match) return match;
        }
      } catch (err) {
        console.warn('Polling PR history failed, retrying...', err);
      }
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
    const timeoutErr = new Error('The live stream disconnected and the analysis did not finish in time.');
    timeoutErr.code = 'STREAM_INTERRUPTED';
    throw timeoutErr;
  },

  analyzePr: async (url) => {
    set({
      isAnalyzing: true,
      analyzingUrl: url,
      analysisPhase: 'Initializing stream...',
      analysisProgress: 5,
      historyError: null,
      actionError: null,
      lastFailedUrl: null,
    });
    try {
      const result = await prService.analyzePr(url, ({ phase, progress }) =>
        set({ analysisPhase: phase, analysisProgress: progress })
      );
      set({ analysisPhase: 'Ready for review', analysisProgress: 100 });
      await Promise.all([
        get().fetchPRs(),
        new Promise((resolve) => setTimeout(resolve, 350)),
      ]);
      const newPrId =
        result?.pr_id || result?.analysis?.pr_id || result?.pullRequest?.id || null;
      set({
        activePRId: newPrId,
        isAnalyzing: false,
        analyzingUrl: null,
        analysisPhase: null,
        analysisProgress: 0,
        lastFailedUrl: null,
      });
    } catch (error) {
      console.warn('PR analyze failed:', error);

      // Only poll if an active SSE stream dropped mid-flight; never mask explicit HTTP/stream errors.
      if (error?.code === 'STREAM_INTERRUPTED') {
        try {
          set({ analysisPhase: 'Stream interrupted — checking status...' });
          const match = await get().pollForAnalysis(url);
          set({ analysisPhase: 'Ready for review', analysisProgress: 100 });
          await Promise.all([
            get().fetchPRs(),
            new Promise((resolve) => setTimeout(resolve, 350)),
          ]);
          const newPrId = match?.pr_id || null;
          set({
            activePRId: newPrId,
            isAnalyzing: false,
            analyzingUrl: null,
            analysisPhase: null,
            analysisProgress: 0,
            lastFailedUrl: null,
          });
          return;
        } catch (pollError) {
          const formattedPoll = createStructuredError(pollError, 'Analysis stream interrupted.');
          set({
            historyError: formattedPoll,
            isAnalyzing: false,
            analyzingUrl: null,
            analysisPhase: null,
            analysisProgress: 0,
            lastFailedUrl: url,
          });
          throw formattedPoll;
        }
      }

      const formatted = createStructuredError(error, 'Failed to analyze this pull request.');
      set({
        historyError: formatted,
        isAnalyzing: false,
        analyzingUrl: null,
        analysisPhase: null,
        analysisProgress: 0,
        lastFailedUrl: url,
      });
      throw formatted;
    }
  },

  analyzePendingPr: async (pendingPrUrl) => {
    try {
      await get().analyzePr(pendingPrUrl);
    } catch {
      // historyError is already stored in state for UI display
    }
  },
}));

export default useDashboardStore;
