/**
 * Maps raw GitHub, AI, validation, and infrastructure errors into user-safe
 * status codes, machine-readable error codes, and clear messages.
 */

export function classifyPRError(error, context = {}) {
  const { isUserToken = false, chunkCount = 0, totalFiles = 0 } = context;
  const rawMessage = String(error?.message || "");
  const status = error?.status ?? error?.statusCode ?? 500;

  // Explicit rate limits (GitHub or AI upstream)
  if (status === 429 || /rate limit|too many requests|tpm|quota exceeded/i.test(rawMessage)) {
    const isGitHub = /github/i.test(rawMessage);
    if (isGitHub) {
      const retryMatch = rawMessage.match(/retry after \d+ seconds/i);
      return {
        status: 429,
        code: "GITHUB_RATE_LIMIT",
        message: retryMatch
          ? `GitHub API rate limit reached (${retryMatch[0]}).`
          : "GitHub API rate limit reached. Please wait a moment and try again.",
        hint: isUserToken ? null : "Sign in with GitHub for a higher API rate limit.",
      };
    }

    return {
      status: 429,
      code: "AI_RATE_LIMIT",
      message: "AI provider rate limit reached. Please wait a moment and try again.",
      hint: null,
    };
  }

  // GitHub access / private repo / not found
  if (status === 401 || /login required for private repos/i.test(rawMessage)) {
    return {
      status: 401,
      code: "PRIVATE_REPO_AUTH_REQUIRED",
      message: "This is a private repository. Sign in with GitHub to analyze private pull requests.",
      hint: null,
    };
  }

  if (status === 404 && !/model|relation|table|endpoint/i.test(rawMessage)) {
    return {
      status: 404,
      code: "PR_NOT_FOUND",
      message: "Pull request not found on GitHub. Check the PR URL or verify repository access.",
      hint: isUserToken ? null : "If this is a private repository, sign in with GitHub first.",
    };
  }

  if (status === 403 && /github/i.test(rawMessage)) {
    return {
      status: 403,
      code: "GITHUB_ACCESS_DENIED",
      message: "GitHub denied access to this repository or pull request.",
      hint: isUserToken ? null : "Try signing in with GitHub if the repository requires authentication.",
    };
  }

  // PR too large / token limit / AI timeout
  const isTimeoutOrTooLarge =
    status === 413 ||
    status === 504 ||
    status === 408 ||
    /attempt timeout|timed out|etimedout|timeout|context length|payload too large|entity too large|token limit|413/i.test(
      rawMessage
    );

  if (isTimeoutOrTooLarge) {
    const looksLarge = chunkCount >= 10 || totalFiles >= 30 || /413|context|token|too large/i.test(rawMessage);
    if (looksLarge) {
      return {
        status: 504,
        code: "PR_TOO_LARGE_TIMEOUT",
        message: `This PR is too large (${totalFiles || chunkCount} files) and timed out upstream AI processing.`,
        hint: "Large multi-commit PRs can exceed provider limits. Retry once or analyze a smaller PR.",
      };
    }

    return {
      status: 504,
      code: "AI_TIMEOUT",
      message: "AI analysis timed out waiting for an upstream model response. Please try again.",
      hint: null,
    };
  }

  // Upstream AI provider exhaustion / bad gateway
  if (status === 502 || /langchain|provider|all provider candidates failed/i.test(rawMessage)) {
    return {
      status: 502,
      code: "AI_PROVIDER_ERROR",
      message: "AI providers failed to complete this PR analysis. Please try again shortly.",
      hint: null,
    };
  }

  // Validation errors forwarded cleanly
  if (status === 400) {
    return {
      status: 400,
      code: "VALIDATION_ERROR",
      message: rawMessage || "Invalid PR analysis request.",
      hint: null,
    };
  }

  // GitHub general failure
  if (/github/i.test(rawMessage)) {
    return {
      status: status >= 400 && status < 600 ? status : 502,
      code: "GITHUB_ERROR",
      message: rawMessage,
      hint: null,
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    code: "SERVER_ERROR",
    message: rawMessage || "Unexpected server error occurred while analyzing this PR.",
    hint: null,
  };
}

export function classifyChatError(error) {
  const rawMessage = String(error?.message || "");
  const status = error?.status ?? error?.statusCode ?? 500;

  if (status === 429 || /rate limit|too many requests|tpm|quota/i.test(rawMessage)) {
    return {
      status: 429,
      code: "AI_RATE_LIMIT",
      message: "Too many AI requests right now. Please wait a moment and try again.",
    };
  }

  if (
    status === 504 ||
    status === 408 ||
    /attempt timeout|timed out|etimedout|timeout/i.test(rawMessage)
  ) {
    return {
      status: 504,
      code: "AI_TIMEOUT",
      message: "The AI response timed out. Please try sending your question again.",
    };
  }

  if (status === 502 || /provider|langchain/i.test(rawMessage)) {
    return {
      status: 502,
      code: "AI_PROVIDER_ERROR",
      message: "AI chat providers are temporarily unavailable. Please try again shortly.",
    };
  }

  return {
    status: status >= 400 && status < 600 ? status : 500,
    code: "CHAT_ERROR",
    message: rawMessage || "Failed to generate chat response from AI.",
  };
}
