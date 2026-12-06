import React from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, RefreshCw, LogIn, X } from 'lucide-react';
import { formatAppError } from '../../utils/errorMessages';

/**
 * Reusable Stitch-styled error banner displaying clear error titles, codes,
 * contextual hints, and optional Retry / Sign-in / Dismiss actions.
 */
const ErrorBanner = ({ error, onRetry, onDismiss, className = '' }) => {
  if (!error) return null;

  const info = formatAppError(error);

  return (
    <div
      role="alert"
      className={`rounded-[12px] bg-[var(--stl-risk-bg)] border border-[var(--stl-risk-border)] text-[var(--stl-on-risk-bg)] p-4 text-left flex items-start gap-3 ${className}`}
    >
      <AlertTriangle className="w-4 h-4 text-[var(--stl-risk)] shrink-0 mt-0.5" aria-hidden="true" />

      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[13.5px] font-semibold leading-tight">{info.title}</span>
          {info.code && info.code !== 'UNKNOWN_ERROR' && (
            <span className="font-stl-mono text-[11px] px-1.5 py-0.5 rounded bg-[var(--stl-surface-lowest)]/70 border border-[var(--stl-risk-border)] text-[var(--stl-risk)]">
              {info.code}
            </span>
          )}
        </div>

        <p className="text-[13px] leading-[19px] m-0 break-words">{info.message}</p>

        {info.hint && (
          <p className="text-[12px] leading-[18px] opacity-85 m-0">{info.hint}</p>
        )}

        {(onRetry && info.retryable) || info.actionType === 'login' ? (
          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            {onRetry && info.retryable && (
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[var(--stl-surface-lowest)] text-[var(--stl-ink)] border border-[var(--stl-risk-border)] text-[12px] font-semibold hover:bg-[var(--stl-surface-low)] transition-colors cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Try again</span>
              </button>
            )}

            {info.actionType === 'login' && (
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] bg-[var(--stl-lime)] text-[var(--stl-on-lime)] text-[12px] font-semibold no-underline"
              >
                <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign in</span>
              </Link>
            )}
          </div>
        ) : null}
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss error"
          className="p-1 rounded-[6px] text-[var(--stl-on-risk-bg)]/70 hover:text-[var(--stl-on-risk-bg)] hover:bg-[var(--stl-surface-lowest)]/40 transition-colors shrink-0 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export default ErrorBanner;
