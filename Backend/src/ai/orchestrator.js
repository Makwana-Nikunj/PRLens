import { ApiError } from "../utils/ApiError.js";
import { getConfiguredProviders } from "./llm/index.js";
import { createAnalyzePRChain, createChatChain } from "./chains/index.js";
import { githubFilesToDocuments, formatDocumentsForPRAnalysis } from "./documents/github.js";
import { indexPRForRAG, retrieveRAGContext } from "./rag/index.js";

const SINGLE_PASS_MAX_DOCS = 6;
const SINGLE_PASS_MAX_CHARS = 18000;
const BATCH_MAX_DOCS = 5;
const BATCH_MAX_CHARS = 14000;
const BATCH_CONCURRENCY = 2;

/**
 * Splits LangChain file documents into bounded batches so large PRs stay well
 * under upstream LLM gateway timeout and token limits.
 *
 * @param {import("@langchain/core/documents").Document[]} documents
 * @param {{ maxDocs?: number, maxChars?: number }} [limits]
 * @returns {import("@langchain/core/documents").Document[][]}
 */
export function batchDocumentsForAnalysis(
  documents,
  { maxDocs = BATCH_MAX_DOCS, maxChars = BATCH_MAX_CHARS } = {}
) {
  if (!Array.isArray(documents) || documents.length === 0) return [];

  const batches = [];
  let current = [];
  let currentChars = 0;

  for (const doc of documents) {
    const docChars = (doc?.pageContent || "").length;
    const wouldExceedCount = current.length >= maxDocs;
    const wouldExceedChars = current.length > 0 && currentChars + docChars > maxChars;

    if (wouldExceedCount || wouldExceedChars) {
      batches.push(current);
      current = [];
      currentChars = 0;
    }

    current.push(doc);
    currentChars += docChars;
  }

  if (current.length > 0) {
    batches.push(current);
  }

  return batches;
}

function dedupeStrings(items, limit = 15) {
  const seen = new Set();
  const out = [];
  for (const raw of items) {
    const text = typeof raw === "string" ? raw.trim() : "";
    if (!text) continue;
    const key = text.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(text);
    if (out.length >= limit) break;
  }
  return out;
}

/**
 * Merges per-batch structured PR analyses into a single unified response.
 *
 * @param {Array<Object>} batchResults
 * @returns {Object}
 */
export function mergeBatchAnalyses(batchResults) {
  const summaries = [];
  const keyChanges = [];
  const tradeoffs = [];
  const risks = [];
  const reviewerChecklist = [];
  const fileExplanations = {};

  for (const res of batchResults) {
    if (!res) continue;
    if (typeof res.summary === "string" && res.summary.trim()) {
      summaries.push(res.summary.trim());
    }
    if (Array.isArray(res.key_changes)) keyChanges.push(...res.key_changes);
    if (Array.isArray(res.tradeoffs)) tradeoffs.push(...res.tradeoffs);
    if (Array.isArray(res.risks)) risks.push(...res.risks);
    if (Array.isArray(res.reviewer_checklist)) reviewerChecklist.push(...res.reviewer_checklist);
    if (res.file_explanations && typeof res.file_explanations === "object") {
      Object.assign(fileExplanations, res.file_explanations);
    }
  }

  return {
    summary: dedupeStrings(summaries, 6).join(" "),
    key_changes: dedupeStrings(keyChanges, 15),
    tradeoffs: dedupeStrings(tradeoffs, 12),
    risks: dedupeStrings(risks, 15),
    reviewer_checklist: dedupeStrings(reviewerChecklist, 15),
    file_explanations: fileExplanations,
  };
}

/**
 * Executes an analysis prompt across ordered LLM providers, logging each tier's
 * failure reason instead of hiding fallback errors inside RunnableWithFallbacks.
 */
async function invokeAnalyzeWithFallback(providers, diffText, label = "single-pass") {
  const errors = [];

  for (const { name, llm, chain } of providers) {
    try {
      const runnable = chain || createAnalyzePRChain(llm);
      const result = await runnable.invoke({ diff_chunk: diffText });
      return { result, providerName: name };
    } catch (err) {
      const status = err?.status ?? err?.statusCode;
      const detail = status ? `HTTP ${status}: ${err.message}` : err.message;
      errors.push(`[${name}] ${detail}`);
      console.warn(`[AI Orchestrator] Tier ${name} failed (${label}): ${detail}`);
    }
  }

  throw new Error(errors.join(" | ") || "No AI providers available");
}

async function mapWithConcurrency(items, concurrency, worker) {
  const results = new Array(items.length);
  let nextIndex = 0;

  async function runWorker() {
    while (nextIndex < items.length) {
      const idx = nextIndex++;
      results[idx] = await worker(items[idx], idx);
    }
  }

  const workerCount = Math.min(concurrency, items.length);
  await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  return results;
}

/**
 * LangChain-powered execution for PR Analysis.
 * Automatically batches large PR diffs into bounded map-reduce passes to prevent
 * upstream provider timeouts on large PRs while keeping small PRs single-pass.
 *
 * @param {Array} chunks - The raw diff chunks
 * @param {Object} prMetadata - PR title, description, etc.
 * @param {Object} [options] - Optional overrides (e.g., providers for testing)
 * @returns {Promise<Object>} - The structured analysis result
 */
export async function analyzePRChunksWithLangChain(chunks, prMetadata, options = {}) {
  if (!chunks || chunks.length === 0) return null;

  if (prMetadata?.title === "Mock PR for Testing") {
    return {
      summary: "This is a mocked PR summary because the Dev Mock bypassed the AI.",
      key_changes: ["Mocked change 1", "Mocked change 2"],
      tradeoffs: ["Mocked tradeoff"],
      risks: ["Mocked risk"],
      reviewer_checklist: ["Review mock", "Test mock"],
      file_explanations: { "src/mock.js": "Mocked explanation" },
      raw_response: "Mock",
      model_used: "mock-model"
    };
  }

  // 1. Establish the clean AI boundary: Convert GitHub data -> LangChain Documents
  const documents = githubFilesToDocuments({
    owner: prMetadata.owner,
    repo: prMetadata.repo,
    prNumber: prMetadata.pr_number,
    prId: prMetadata.id,
    prUrl: prMetadata.url,
    files: chunks
  });

  // 2. Format the Documents for the specific Chain
  const formattedDiff = formatDocumentsForPRAnalysis(documents, prMetadata);
  const providers = options.providers || getConfiguredProviders();

  console.log(
    `[AI Orchestrator] Starting LangChain execution with ${documents.length} LangChain Documents (${formattedDiff.length} chars)`
  );

  try {
    // Fast single-pass path for small/medium diffs
    if (documents.length <= SINGLE_PASS_MAX_DOCS && formattedDiff.length <= SINGLE_PASS_MAX_CHARS) {
      const { result, providerName } = await invokeAnalyzeWithFallback(
        providers,
        formattedDiff,
        "single-pass"
      );

      return {
        ...result,
        raw_response: null,
        model_used: providerName || "langchain-resilient-chain"
      };
    }

    // Batched map-reduce path for large diffs so individual calls stay crisp and avoid timeouts
    const batches = batchDocumentsForAnalysis(documents);
    console.log(
      `[AI Orchestrator] Large PR detected (${documents.length} docs, ${formattedDiff.length} chars) -> running ${batches.length} batches (concurrency=${BATCH_CONCURRENCY})`
    );

    const usedProviders = new Set();
    const batchOutcomes = await mapWithConcurrency(batches, BATCH_CONCURRENCY, async (batchDocs, index) => {
      const batchDiff = formatDocumentsForPRAnalysis(batchDocs, prMetadata);
      const label = `batch ${index + 1}/${batches.length} (${batchDocs.length} files, ${batchDiff.length} chars)`;
      try {
        const { result, providerName } = await invokeAnalyzeWithFallback(providers, batchDiff, label);
        usedProviders.add(providerName);
        return { ok: true, result, batchDocs };
      } catch (batchErr) {
        console.error(`[AI Orchestrator] ${label} exhausted all providers:`, batchErr.message);
        return { ok: false, error: batchErr.message, batchDocs };
      }
    });

    const succeeded = batchOutcomes.filter((o) => o.ok).map((o) => o.result);
    const failed = batchOutcomes.filter((o) => !o.ok);

    if (succeeded.length === 0) {
      throw new Error(failed[0]?.error || "All batches failed across all providers");
    }

    const merged = mergeBatchAnalyses(succeeded);
    if (failed.length > 0) {
      const skippedFiles = failed
        .flatMap((f) => f.batchDocs.map((d) => d?.metadata?.filePath).filter(Boolean))
        .slice(0, 10);
      merged.risks.push(
        `Partial analysis: ${failed.length}/${batches.length} diff batch(es) failed upstream timeout limits (${skippedFiles.join(", ")}).`
      );
    }

    return {
      ...merged,
      raw_response: null,
      model_used: Array.from(usedProviders).join("+") || "langchain-batched-chain"
    };
  } catch (error) {
    console.error(`[AI Orchestrator] LangChain analyzePRChunks failed:`, error.message);
    throw new ApiError(
      502,
      "All LangChain AI providers (including fallbacks) failed to process the PR analysis. " + error.message
    );
  }
}

/**
 * Indexes PR files into PostgreSQL pgvector using the LangChain RAG subsystem.
 * 
 * @param {Object} params
 * @param {string} params.prId - PR UUID
 * @param {string} [params.prUrl] - GitHub PR URL
 * @param {string} [params.owner] - Repository owner
 * @param {string} [params.repo] - Repository name
 * @param {string|number} [params.prNumber] - PR number
 * @param {Array} params.files - Array of PR files/diffs
 * @returns {Promise<{ stored: number, prId: string }>}
 */
export async function indexPRForRAGWithLangChain(params) {
  return await indexPRForRAG(params);
}

/**
 * Retrieves relevant context chunks for a query using the LangChain PRRetriever.
 * 
 * @param {Object} params
 * @param {string} params.prId - PR UUID
 * @param {string} params.query - User query
 * @param {number} [params.k] - Max chunks
 * @param {number} [params.threshold] - Cosine similarity threshold
 * @returns {Promise<{ context: string, documents: Array, chunkCount: number }>}
 */
export async function retrieveRAGContextWithLangChain(params) {
  return await retrieveRAGContext(params);
}

/**
 * LangChain-powered execution for Chat Streaming with optional RAG integration.
 * Runs completely isolated from the legacy `ai.service.js` implementation.
 * 
 * If `prId` is supplied and `ragContext` is not provided, automatically retrieves
 * relevant context via `retrieveRAGContext()`.
 * 
 * @param {Object} options
 * @param {string} options.message - The user's input message
 * @param {string} [options.prId] - PR UUID (triggers automatic RAG retrieval)
 * @param {string} [options.analysis] - Formatted PR analysis string
 * @param {string} [options.ragContext] - Explicit RAG context string
 * @param {string} [options.chatHistory] - Formatted chat history string
 * @param {Object} [options.res] - Express response object for SSE
 * @param {Function} [options.isAborted] - Function returning boolean if stream is aborted
 * @returns {Promise<string>} The full concatenated response
 */
export async function streamChatWithLangChain(options = {}) {
  const { message, prId, analysis, chatHistory, res, isAborted = () => false } = options;
  let { ragContext } = options;

  if (!message) throw new ApiError(400, "Message is required for chat.");

  console.log("[AI Orchestrator] Starting LangChain execution for Chat Stream");

  // 1. Automatic RAG context retrieval if prId is provided and ragContext is absent
  if (prId && (ragContext === undefined || ragContext === null)) {
    try {
      console.log(`[AI Orchestrator] Auto-retrieving RAG context for PR ${prId}...`);
      const ragResult = await retrieveRAGContext({
        prId,
        query: message
      });
      ragContext = ragResult.context;
      console.log(`[AI Orchestrator] Auto-retrieved ${ragResult.chunkCount} RAG chunks`);
    } catch (ragErr) {
      console.warn(`[AI Orchestrator] RAG auto-retrieval failed, proceeding without RAG:`, ragErr.message);
      ragContext = "";
    }
  }

  // 2. Instantiate chat chains only for configured providers
  const providers = getConfiguredProviders();
  const chains = providers.map((p) => createChatChain(p.llm));
  const resilientChain =
    chains.length > 1
      ? chains[0].withFallbacks({ fallbacks: chains.slice(1) })
      : chains[0];

  let fullResponse = "";

  try {
    // 3. Start the LangChain stream
    const stream = await resilientChain.stream({
      message,
      analysis: analysis || 'None',
      ragContext: ragContext || 'None',
      chatHistory: chatHistory || 'No previous conversation.'
    });

    // 4. Iterate over the stream and push SSE packets identically to the legacy format
    for await (const chunk of stream) {
      if (isAborted()) {
        console.warn(`[AI Orchestrator] LangChain stream aborted by client`);
        return fullResponse;
      }

      if (chunk) {
        fullResponse += chunk;
        if (res) {
          try {
            res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
            if (typeof res.flush === 'function') res.flush();
          } catch (_e) {
            if (isAborted()) return fullResponse;
            else throw _e;
          }
        }
      }
    }

    console.log("[AI Orchestrator] LangChain stream complete");
    return fullResponse;
  } catch (error) {
    if (isAborted()) {
      console.warn(`[AI Orchestrator] LangChain stream aborted during error handling`);
      return fullResponse;
    }

    console.error(`[AI Orchestrator] LangChain streamChat failed:`, error.message);
    throw error;
  }
}
