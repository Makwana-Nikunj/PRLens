/**
 * Normalizes API, Fetch/SSE, Axios, and Network errors into structured,
 * user-facing error objects for consistent display across Dashboard & Chat.
 */

export function formatAppError(error, fallbackMessage = 'Something went wrong. Please try again.') {
  const axiosData = error?.response?.data;
  const status = error?.status ?? error?.response?.status ?? null;
  const code = error?.code ?? axiosData?.code ?? null;
  const hint = error?.hint ?? axiosData?.hint ?? null;
  const rawMessage =
    axiosData?.message ||
    axiosData?.error ||
    error?.message ||
    fallbackMessage;

  const isNetworkFailure =
    code === 'NETWORK_ERROR' ||
    code === 'ERR_NETWORK' ||
    error?.name === 'TypeError' && /failed to fetch|network/i.test(rawMessage) ||
    /network error|econnrefused/i.test(rawMessage);

  if (isNetworkFailure) {
    return {
      title: 'Unable to reach server',
      message: 'Could not connect to the PRLens backend. Check your internet connection or verify the server is running.',
      code: 'NETWORK_ERROR',
      status: status || 0,
      hint: null,
      retryable: true,
      actionType: null,
    };
  }

  if (code === 'STREAM_INTERRUPTED') {
    return {
      title: 'Connection interrupted',
      message: rawMessage || 'The live analysis stream disconnected before finishing.',
      code: 'STREAM_INTERRUPTED',
      status: status || 502,
      hint: hint || 'Check your connection and retry.',
      retryable: true,
      actionType: null,
    };
  }

  if (code === 'MISSING_PR_URL' || code === 'INVALID_PR_URL') {
    return {
      title: 'Invalid PR URL',
      message: rawMessage,
      code,
      status: status || 400,
      hint: null,
      retryable: false,
      actionType: null,
    };
  }

  if (code === 'NO_ANALYZABLE_CHANGES') {
    return {
      title: 'No analyzable changes',
      message: rawMessage,
      code,
      status: status || 400,
      hint: null,
      retryable: false,
      actionType: null,
    };
  }

  if (
    code === 'PRIVATE_REPO_AUTH_REQUIRED' ||
    status === 401 ||
    /unauthorized|access token expired|session expired|invalid access token|login required for private repos/i.test(rawMessage)
  ) {
    const isPrivateRepo =
      code === 'PRIVATE_REPO_AUTH_REQUIRED' || /private/i.test(rawMessage);
    return {
      title: isPrivateRepo ? 'GitHub sign-in required' : 'Session expired',
      message: isPrivateRepo
        ? rawMessage
        : 'Your session is missing or expired. Please sign in again to continue.',
      code: code || 'AUTH_REQUIRED',
      status: 401,
      hint,
      retryable: false,
      actionType: 'login',
    };
  }

  if (status === 403 || code === 'GITHUB_ACCESS_DENIED' || /verify your email/i.test(rawMessage)) {
    const isVerify = /verify your email/i.test(rawMessage);
    return {
      title: isVerify ? 'Email verification required' : 'Access denied',
      message: rawMessage,
      code: code || (isVerify ? 'EMAIL_NOT_VERIFIED' : 'FORBIDDEN'),
      status: 403,
      hint,
      retryable: false,
      actionType: null,
    };
  }

  if (status === 404 || code === 'PR_NOT_FOUND') {
    return {
      title: 'Pull request not found',
      message: rawMessage,
      code: code || 'PR_NOT_FOUND',
      status: 404,
      hint,
      retryable: false,
      actionType: null,
    };
  }

  if (status === 429 || code === 'GITHUB_RATE_LIMIT' || code === 'AI_RATE_LIMIT' || /rate limit|too many requests/i.test(rawMessage)) {
    return {
      title: 'Rate limit reached',
      message: rawMessage,
      code: code || 'RATE_LIMIT',
      status: 429,
      hint,
      retryable: true,
      actionType: null,
    };
  }

  if (code === 'PR_TOO_LARGE_TIMEOUT' || status === 413) {
    return {
      title: 'PR is too large',
      message: rawMessage,
      code: 'PR_TOO_LARGE_TIMEOUT',
      status: status || 504,
      hint: hint || 'Try retrying once, or test with a smaller PR.',
      retryable: true,
      actionType: null,
    };
  }

  if (code === 'AI_TIMEOUT' || status === 504 || status === 408) {
    return {
      title: 'Request timed out',
      message: rawMessage,
      code: code || 'AI_TIMEOUT',
      status: status || 504,
      hint,
      retryable: true,
      actionType: null,
    };
  }

  if (code === 'AI_PROVIDER_ERROR' || code === 'GITHUB_ERROR' || status === 502) {
    return {
      title: 'Upstream service error',
      message: rawMessage,
      code: code || 'UPSTREAM_ERROR',
      status: status || 502,
      hint,
      retryable: true,
      actionType: null,
    };
  }

  return {
    title: status >= 500 ? 'Server error' : 'Request failed',
    message: rawMessage,
    code: code || 'UNKNOWN_ERROR',
    status,
    hint,
    retryable: true,
    actionType: null,
  };
}

export function createStructuredError(error, fallbackMessage) {
  const info = formatAppError(error, fallbackMessage);
  const err = new Error(info.message);
  err.title = info.title;
  err.code = info.code;
  err.status = info.status;
  err.hint = info.hint;
  err.retryable = info.retryable;
  err.actionType = info.actionType;
  if (error?.isStreamError) err.isStreamError = true;
  return err;
}
