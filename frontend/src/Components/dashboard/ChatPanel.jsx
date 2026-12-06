import React, { memo, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { ArrowLeft, Bot, Square, Send, AlertTriangle, RefreshCw } from 'lucide-react';

const ChatMessage = memo(({ msg, isStreaming, onRetry }) => {
  const userBubble =
    'bg-[var(--stl-lime)] text-[var(--stl-on-lime)] rounded-[12px] rounded-br-[4px] p-3 max-w-[88%] text-[13px] leading-[20px]';
  const aiProse =
    'text-[var(--stl-ink)] break-words min-w-0 prose prose-sm max-w-none prose-headings:mt-2 prose-headings:mb-1 prose-headings:text-[var(--stl-ink)] prose-p:my-1.5 prose-p:text-[13px] prose-p:leading-[20px] prose-p:text-[var(--stl-ink)] prose-ul:my-1.5 prose-ul:text-[var(--stl-ink)] prose-ol:my-1.5 prose-ol:text-[var(--stl-ink)] prose-li:my-0.5 prose-li:text-[13px] prose-li:text-[var(--stl-ink)] prose-pre:my-2 prose-pre:bg-[var(--stl-code-bg)] prose-pre:text-[var(--stl-code-ink)] prose-pre:rounded-[8px] prose-pre:p-3 prose-pre:font-stl-mono prose-pre:text-[12px] prose-pre:overflow-x-auto prose-pre:max-w-full prose-code:font-stl-mono prose-code:text-[12px] prose-code:text-[var(--stl-ink)] prose-code:bg-[var(--stl-surface-container)] prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none [&_pre_code]:bg-transparent [&_pre_code]:text-[var(--stl-code-ink)] [&_pre_code]:p-0 prose-h1:text-[15px] prose-h1:font-semibold prose-h2:text-[14px] prose-h2:font-semibold prose-h3:text-[13px] prose-h3:font-semibold prose-strong:text-[var(--stl-ink)] prose-li:marker:text-[var(--stl-success)] prose-a:text-[var(--stl-success)] hover:prose-a:underline';

  if (msg.who === 'ai' && msg.isError) {
    return (
      <div className="w-full">
        <div
          role="alert"
          className="rounded-[12px] bg-[var(--stl-risk-bg)] border border-[var(--stl-risk-border)] text-[var(--stl-on-risk-bg)] p-3 flex flex-col gap-2 text-[13px] leading-[19px]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="w-4 h-4 text-[var(--stl-risk)] shrink-0" aria-hidden="true" />
            <span>{msg.errorTitle || 'Message failed'}</span>
            {msg.errorCode && msg.errorCode !== 'UNKNOWN_ERROR' && (
              <span className="font-stl-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--stl-surface-lowest)]/70 border border-[var(--stl-risk-border)] text-[var(--stl-risk)]">
                {msg.errorCode}
              </span>
            )}
          </div>
          <div className="break-words min-w-0">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
          </div>
          {msg.retryable && onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="self-start inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-risk-border)] text-[12px] font-semibold hover:bg-[var(--stl-surface-low)] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={msg.who === 'user' ? 'flex justify-end' : 'w-full'}>
      <div className={msg.who === 'user' ? userBubble : 'w-full'}>
        <div className={msg.who === 'ai' ? aiProse : 'break-words min-w-0'}>
          {msg.who === 'ai' ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{msg.text}</ReactMarkdown>
          ) : (
            msg.text
          )}
        </div>
        {isStreaming && (
          <span className="inline-block w-[2px] h-[15px] bg-[var(--stl-success)] ml-[2px] align-middle animate-pulse" />
        )}
      </div>
    </div>
  );
});

const ChatPanel = memo(
  ({
    chatCollapsed,
    chatOpenMobile,
    chatWidth,
    isResizingRef,
    toggleChat,
    messages,
    isTyping,
    streamingMsgId,
    messagesEndRef,
    chatInputRef,
    inputValue,
    autoResizeInput,
    handleSendMessage,
    onStopStreaming,
    onRetryLastFailed,
  }) => {
    useEffect(() => {
      if (messagesEndRef?.current) {
        const isChatVisible =
          (window.innerWidth < 1024 && chatOpenMobile) ||
          (window.innerWidth >= 1024 && !chatCollapsed);
        if (isChatVisible) {
          const container = messagesEndRef.current.parentElement;
          if (container) {
            container.scrollTo({
              top: container.scrollHeight,
              behavior: streamingMsgId ? 'auto' : 'smooth',
            });
          }
        }
      }
    }, [messages, isTyping, streamingMsgId, messagesEndRef, chatCollapsed, chatOpenMobile]);

    return (
      <aside
        className={`flex flex-col bg-[var(--stl-surface-lowest)] border-l border-[var(--stl-outline-variant)] absolute lg:static top-0 right-0 h-full z-20 transition-all duration-300 w-full sm:w-[380px] lg:w-[360px] shrink-0 ${
          chatCollapsed
            ? 'translate-x-[110%] lg:w-0 lg:border-none lg:opacity-0 lg:pointer-events-none'
            : 'translate-x-full lg:translate-x-0'
        } ${chatOpenMobile ? '!translate-x-0' : ''}`}
        style={{
          width:
            typeof window !== 'undefined' && window.innerWidth >= 1024 && !chatCollapsed
              ? `${chatWidth}px`
              : undefined,
        }}
      >
        {/* Desktop Resize Handle */}
        <div
          className="hidden lg:block absolute left-[-4px] top-0 bottom-0 w-[8px] cursor-col-resize z-50 hover:bg-[var(--stl-lime-tint)] active:bg-[var(--stl-lime-tint)] transition-colors"
          onMouseDown={(e) => {
            isResizingRef.current = true;
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            e.preventDefault();
          }}
        />

        {/* Chat Header */}
        <header className="sticky top-0 z-10 bg-[var(--stl-surface-lowest)] h-14 px-4 border-b border-[var(--stl-outline-variant)] flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => toggleChat(false)}
              title="Close chat drawer"
              aria-label="Close Ask PRLens drawer"
              className="w-7 h-7 flex shrink-0 items-center justify-center rounded-[8px] text-[var(--stl-ink-variant)] hover:bg-[var(--stl-surface-low)] hover:text-[var(--stl-ink)] transition-colors -ml-1"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <Bot className="w-4 h-4 text-[var(--stl-success)] shrink-0" aria-hidden="true" />
            <h2 className="text-[15px] font-semibold text-[var(--stl-ink)] truncate m-0">
              Ask PRLens
            </h2>
          </div>

          <span className="font-stl-mono text-[12px] font-medium px-2 py-0.5 rounded-full bg-[var(--stl-success-bg)] text-[var(--stl-on-success-bg)] shrink-0">
            Diff Loaded
          </span>
        </header>

        {/* Chat Thread */}
        <div className="flex-1 overflow-y-auto overscroll-contain overflow-x-hidden p-4 flex flex-col gap-4 scrollbar-hide">
          {messages.map((msg) => (
            <ChatMessage
              key={msg.id}
              msg={msg}
              isStreaming={msg.id === streamingMsgId}
              onRetry={onRetryLastFailed}
            />
          ))}

          {isTyping && !streamingMsgId && (
            <div className="self-start rounded-[12px] bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] px-3 py-2">
              <span className="inline-flex gap-1 items-center">
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--stl-ink-variant)] animate-bounce"
                  style={{ animationDelay: '0s' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--stl-ink-variant)] animate-bounce"
                  style={{ animationDelay: '0.15s' }}
                />
                <span
                  className="w-1.5 h-1.5 rounded-full bg-[var(--stl-ink-variant)] animate-bounce"
                  style={{ animationDelay: '0.3s' }}
                />
              </span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Footer */}
        <footer className="sticky bottom-0 z-10 p-4 border-t border-[var(--stl-outline-variant)] bg-[var(--stl-surface-lowest)] shrink-0">
          <div className="flex items-end gap-2">
            <textarea
              ref={chatInputRef}
              value={inputValue}
              onChange={autoResizeInput}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  if (streamingMsgId || isTyping) {
                    onStopStreaming?.();
                  } else {
                    handleSendMessage();
                  }
                }
              }}
              placeholder="Ask anything about this PR..."
              aria-label="Ask PRLens about this pull request"
              rows={1}
              className="flex-1 rounded-[8px] px-3 py-2 bg-[var(--stl-surface-low)] border border-[var(--stl-outline-variant)] text-[13px] leading-[20px] text-[var(--stl-ink)] placeholder:text-[var(--stl-ink-variant)] focus:border-[var(--stl-ink)] focus:ring-2 focus:ring-[var(--stl-lime)] focus:outline-none resize-none min-h-[38px] max-h-[120px] scrollbar-hide"
            />
            {streamingMsgId || isTyping ? (
              <button
                type="button"
                onClick={onStopStreaming}
                title="Stop generating"
                aria-label="Stop generating"
                className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] bg-[var(--stl-surface-container)] text-[var(--stl-ink)] hover:bg-[var(--stl-lime)] hover:text-[var(--stl-on-lime)] transition-colors shrink-0 cursor-pointer"
              >
                <Square className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSendMessage}
                disabled={!inputValue.trim()}
                aria-label="Send question"
                className="inline-flex items-center justify-center w-9 h-9 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] transition-opacity disabled:opacity-45 shrink-0 cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            )}
          </div>
        </footer>
      </aside>
    );
  }
);

export default ChatPanel;
