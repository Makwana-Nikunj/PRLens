import { RunnableLambda } from "@langchain/core/runnables";
import { analyzePRPrompt, chatPrompt } from "../prompts/index.js";
import { prAnalysisSchema, chatParser } from "../parsers/index.js";

function toStringArray(value) {
  if (Array.isArray(value)) {
    return value.map((item) => (typeof item === "string" ? item : JSON.stringify(item))).filter(Boolean);
  }
  if (typeof value === "string" && value.trim()) {
    return [value.trim()];
  }
  return [];
}

function normalizeFileExplanations(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const out = {};
  for (const [k, v] of Object.entries(value)) {
    if (k && v !== undefined && v !== null) {
      out[k] = typeof v === "string" ? v : JSON.stringify(v);
    }
  }
  return out;
}

export function extractAndValidateAnalysis(rawOutput) {
  if (rawOutput && typeof rawOutput === "object" && !("content" in rawOutput)) {
    return prAnalysisSchema.parse({
      summary: typeof rawOutput.summary === "string" ? rawOutput.summary : String(rawOutput.summary || ""),
      key_changes: toStringArray(rawOutput.key_changes),
      tradeoffs: toStringArray(rawOutput.tradeoffs),
      risks: toStringArray(rawOutput.risks),
      reviewer_checklist: toStringArray(rawOutput.reviewer_checklist),
      file_explanations: normalizeFileExplanations(rawOutput.file_explanations),
    });
  }

  const rawText = typeof rawOutput === "string"
    ? rawOutput
    : Array.isArray(rawOutput?.content)
      ? rawOutput.content.map((c) => c?.text || "").join("")
      : String(rawOutput?.content || "");

  const stripped = rawText
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  const firstBrace = stripped.indexOf("{");
  const lastBrace = stripped.lastIndexOf("}");
  const jsonText = firstBrace !== -1 && lastBrace > firstBrace
    ? stripped.slice(firstBrace, lastBrace + 1)
    : stripped;

  const parsed = JSON.parse(jsonText);
  return prAnalysisSchema.parse({
    summary: typeof parsed.summary === "string" ? parsed.summary : String(parsed.summary || ""),
    key_changes: toStringArray(parsed.key_changes),
    tradeoffs: toStringArray(parsed.tradeoffs),
    risks: toStringArray(parsed.risks),
    reviewer_checklist: toStringArray(parsed.reviewer_checklist),
    file_explanations: normalizeFileExplanations(parsed.file_explanations),
  });
}

function shouldRetryWithoutJsonMode(err) {
  const status = err?.status ?? err?.statusCode;
  const msg = String(err?.message || "");
  // Only fall back to plain completion when the provider rejected response_format or returned invalid/fenced JSON.
  if (err instanceof SyntaxError || err?.name === "ZodError") return true;
  if (status === 400 || status === 422) {
    return /response_format|json_object|json|schema|unsupported|invalid/i.test(msg);
  }
  return false;
}

/**
 * Creates a runnable chain for analyzing PR diff chunks.
 * Uses jsonMode when supported, falling back to plain invocation + fenced JSON extraction
 * ONLY when a provider rejects response_format or returns non-JSON text (never retrying 502/timeout/rate errors).
 *
 * @param {import("@langchain/core/language_models/chat_models").BaseChatModel} llm The LLM provider to execute the chain.
 * @returns A LangChain Runnable that takes { diff_chunk: string } and returns the parsed JSON object.
 */
export const createAnalyzePRChain = (llm) => {
  const invokeRobust = RunnableLambda.from(async (promptValue) => {
    try {
      const jsonLlm = llm.bind({ response_format: { type: "json_object" } });
      const msg = await jsonLlm.invoke(promptValue);
      return extractAndValidateAnalysis(msg);
    } catch (jsonModeErr) {
      if (!shouldRetryWithoutJsonMode(jsonModeErr)) {
        throw jsonModeErr;
      }
      const msg = await llm.invoke(promptValue);
      return extractAndValidateAnalysis(msg);
    }
  });

  return analyzePRPrompt.pipe(invokeRobust);
};

/**
 * Creates a runnable chain for the interactive PR review chat.
 * Data Flow: Prompt -> LLM -> String Parser
 *
 * @param {import("@langchain/core/language_models/chat_models").BaseChatModel} llm The LLM provider to execute the chain.
 * @returns A LangChain Runnable that takes { analysis, ragContext, chatHistory, message } and returns a string (or stream).
 */
export const createChatChain = (llm) => {
  return chatPrompt.pipe(llm).pipe(chatParser);
};
