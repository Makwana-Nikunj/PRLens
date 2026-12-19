import conf from '../conf/conf.js';

function getAuthHeaders(includeContentType = true) {
    const headers = includeContentType ? { 'Content-Type': 'application/json' } : {};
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

const chatService = {
    sendMessage: async (prId, message, onChunk, signal) => {
        let response;
        try {
            response = await fetch(`${conf.apiBaseUrl}/chat/${prId}`, {
                method: 'POST',
                headers: getAuthHeaders(true),
                credentials: 'include',
                body: JSON.stringify({ message }),
                signal,
            });
        } catch (networkErr) {
            if (networkErr?.name === 'AbortError') throw networkErr;
            const err = new Error(networkErr?.message || 'Unable to connect to the PRLens server.');
            err.code = 'NETWORK_ERROR';
            throw err;
        }

        if (!response.ok) {
            let errorMsg = `Failed to send message: ${response.statusText}`;
            let errorCode = null;
            try {
                const errData = await response.json();
                errorMsg = errData.message || errData.error || errorMsg;
                errorCode = errData.code || null;
            } catch {
                // ignore json parse error
            }
            const error = new Error(errorMsg);
            error.status = response.status;
            if (errorCode) error.code = errorCode;
            throw error;
        }

        if (!response.body) {
            const err = new Error('Streaming response is not supported by this browser.');
            err.code = 'STREAM_INTERRUPTED';
            throw err;
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let fullText = "";
        let buffer = "";
        let doneSignal = false;

        const processLine = (rawLine) => {
            const line = rawLine.trim();
            if (!line.startsWith('data:')) return;
            const data = line.slice(5).trim();
            if (!data) return;
            if (data === '[DONE]') {
                doneSignal = true;
                return;
            }

            let parsed;
            try {
                parsed = JSON.parse(data);
            } catch {
                // Ignore malformed SSE comment/keepalive frame without breaking the stream
                return;
            }

            if (parsed.text) {
                fullText += parsed.text;
                if (onChunk) onChunk(parsed.text);
            } else if (parsed.error) {
                const err = new Error(parsed.error);
                err._sseError = true;
                if (parsed.status) err.status = parsed.status;
                if (parsed.code) err.code = parsed.code;
                throw err;
            }
        };

        try {
            while (!doneSignal) {
                if (signal?.aborted) {
                    await reader.cancel().catch(() => void 0);
                    const abortErr = new Error('Message aborted');
                    abortErr.name = 'AbortError';
                    throw abortErr;
                }
                const { value, done } = await reader.read();
                if (done) break;

                buffer += decoder.decode(value, { stream: true });
                const lines = buffer.split('\n');
                buffer = lines.pop() ?? '';

                for (const line of lines) {
                    processLine(line);
                    if (doneSignal) break;
                }
            }

            buffer += decoder.decode();
            if (!doneSignal && buffer.trim()) {
                for (const line of buffer.split('\n')) {
                    processLine(line);
                    if (doneSignal) break;
                }
            }
        } finally {
            try {
                reader.releaseLock();
            } catch {
                // ignore if stream lock was already released
            }
        }

        return fullText;
    },

    getHistory: async (prId) => {
        const response = await fetch(`${conf.apiBaseUrl}/chat/${prId}/history`, {
            headers: getAuthHeaders(false),
            credentials: 'include',
        });

        if (!response.ok) {
            let errorMsg = `Failed to fetch history: ${response.statusText}`;
            try {
                const errData = await response.json();
                errorMsg = errData.message || errData.error || errorMsg;
            } catch {
                // ignore json parse error
            }
            const error = new Error(errorMsg);
            error.status = response.status;
            throw error;
        }

        const data = await response.json();
        const messages = (data.data || []).map(m => ({
            id: m.id,
            role: m.role,
            content: m.content,
            created_at: m.created_at,
        }));
        return { success: true, data: messages };
    }
};

export default chatService;
