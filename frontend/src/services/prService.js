import apiClient from '../lib/apiClient';
import conf from '../conf/conf';

function getAuthHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  try {
    const raw = localStorage.getItem('auth-storage');
    if (raw) {
      const parsed = JSON.parse(raw);
      const token = parsed?.state?.accessToken;
      if (token) headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // storage unavailable
  }
  return headers;
}

const prService = {
  // Get list of all PRs analyzed by the user
  getPrList: async () => {
    const response = await apiClient.get('/pr');
    return response.data?.data || response.data;
  },

  // Get specific PR details
  getPrDetails: async (prId) => {
    const response = await apiClient.get(`/pr/${prId}`);
    return response.data?.data || response.data;
  },

  // Get analysis history
  getHistory: async () => {
    const response = await apiClient.get('/pr/history');
    return response.data?.data || response.data;
  },

  // Trigger analysis for a specific PR
  analyzePr: async (prUrl, onProgress) => {
    let response;
    try {
      response = await fetch(`${conf.apiBaseUrl}/pr/analyze`, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({ url: prUrl }),
      });
    } catch (networkErr) {
      const err = new Error(networkErr?.message || 'Unable to connect to the PRLens server.');
      err.code = 'NETWORK_ERROR';
      throw err;
    }

    if (!response.ok) {
      let errorData = null;
      try {
        errorData = await response.json();
      } catch {
        const err = new Error(`Request failed with status ${response.status}`);
        err.status = response.status;
        throw err;
      }
      const err = new Error(
        errorData?.message || errorData?.error || `Request failed with status ${response.status}`
      );
      err.status = response.status;
      if (errorData?.code) err.code = errorData.code;
      if (errorData?.hint) err.hint = errorData.hint;
      throw err;
    }

    if (!response.body) {
      const err = new Error('Streaming response is not supported by this browser.');
      err.code = 'STREAM_INTERRUPTED';
      throw err;
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';

    const processEventBlock = (block) => {
      for (const rawLine of block.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line.startsWith('data:')) continue;
        const dataStr = line.slice(5).trim();
        if (!dataStr) continue;

        let data;
        try {
          data = JSON.parse(dataStr);
        } catch (e) {
          console.error('Error parsing SSE data:', e, line);
          continue;
        }

        if (data.phase === 'error') {
          const streamErr = new Error(data.error || 'PR analysis failed.');
          streamErr.isStreamError = true;
          if (data.status) streamErr.status = data.status;
          if (data.code) streamErr.code = data.code;
          if (data.hint) streamErr.hint = data.hint;
          throw streamErr;
        } else if (data.phase === 'complete') {
          return { completed: true, result: data.result };
        } else if (data.phase && onProgress) {
          onProgress({ phase: data.phase, progress: data.progress || 0 });
        }
      }
      return { completed: false };
    };

    try {
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const blocks = buffer.split(/\r?\n\r?\n/);
        buffer = blocks.pop() ?? '';

        for (const block of blocks) {
          const outcome = processEventBlock(block);
          if (outcome.completed) return outcome.result;
        }
      }

      buffer += decoder.decode();
      if (buffer.trim()) {
        const outcome = processEventBlock(buffer);
        if (outcome.completed) return outcome.result;
      }
    } finally {
      try {
        reader.releaseLock();
      } catch {
        // ignore if lock already released
      }
    }

    const interruptedErr = new Error('The live analysis stream ended unexpectedly before completing.');
    interruptedErr.code = 'STREAM_INTERRUPTED';
    throw interruptedErr;
  },

  renamePr: async (prId, title) => {
    const response = await apiClient.put(`/pr/${prId}`, { title });
    return response.data?.data || response.data;
  },

  deletePr: async (prId) => {
    const response = await apiClient.delete(`/pr/${prId}`);
    return response.data?.data || response.data;
  },
};

export default prService;
