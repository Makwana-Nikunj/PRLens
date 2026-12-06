import { ChatOpenAI } from "@langchain/openai";
import { ChatMistralAI } from "@langchain/mistralai";
import { ChatGroq } from "@langchain/groq";

/**
 * Resilient multi-provider LLM abstraction for LangChain.
 *
 * Provider 1 (Primary): Manifold Gateway (combo/nikunj)
 *   - Base URL: https://manifold-g1tz.onrender.com/v1
 *   - Model: combo/nikunj (intelligent combo combining multiple upstream models with fallback strategies)
 *
 * Client-Side Fallback Tiers:
 *   - Tier 1: Manifold Gateway (combo/nikunj)
 *   - Tier 2: Groq (openai/gpt-oss-120b)
 *   - Tier 3: Mistral AI (mistral-medium-latest)
 */

const isConfiguredKey = (key) => Boolean(key && !String(key).startsWith("missing-"));

const manifoldApiKey =
  process.env.PROVIDER_1_API_KEY ||
  process.env.MANIFOLD_API_KEY ||
  process.env.OPENROUTER_API_KEY ||
  process.env.AI_API_KEY;
const manifoldBaseUrl = (
  process.env.PROVIDER_1_BASE_URL ||
  process.env.MANIFOLD_BASE_URL ||
  process.env.AI_BASE_URL ||
  "https://manifold-g1tz.onrender.com/v1"
).replace(/\/$/, "");
const manifoldModel =
  process.env.PROVIDER_1_MODEL ||
  process.env.MANIFOLD_MODEL ||
  process.env.AI_MODEL ||
  "combo/nikunj";

export const hasManifoldKey = isConfiguredKey(manifoldApiKey);

export const manifoldLLM = new ChatOpenAI({
  apiKey: manifoldApiKey || "missing-manifold-key",
  model: manifoldModel,
  configuration: {
    baseURL: manifoldBaseUrl,
  },
  maxTokens: 4000,
  timeout: 65000,
  // Manifold gateway already routes & retries across upstream models; avoid multiplying 502 timeouts client-side.
  maxRetries: 0,
});

// Primary LLM is Manifold Gateway Combo
export const primaryLLM = manifoldLLM;

// Alias openRouterLLM to manifoldLLM for backwards compatibility
export const openRouterLLM = manifoldLLM;

const mistralApiKey = process.env.MISTRAL_API_KEY || "missing-mistral-key";
const mistralModel = process.env.MISTRAL_MODEL || "mistral-medium-latest";
export const hasMistralKey = isConfiguredKey(mistralApiKey);

export const mistralLLM = new ChatMistralAI({
  apiKey: mistralApiKey,
  model: mistralModel,
  temperature: 0.1,
  timeout: 60000,
  maxRetries: 0,
});

const groqApiKey = process.env.GROQ_API_KEY || "missing-groq-key";
const groqModel = process.env.GROQ_MODEL || "openai/gpt-oss-120b";
export const hasGroqKey = isConfiguredKey(groqApiKey);

export const groqLLM = new ChatGroq({
  apiKey: groqApiKey,
  model: groqModel,
  temperature: 0.1,
  maxTokens: 4000,
  timeout: 45000,
  maxRetries: 0,
});

/**
 * Returns ordered list of configured LLM providers for fallback execution.
 */
export function getConfiguredProviders() {
  const providers = [];
  if (hasManifoldKey) providers.push({ name: `manifold(${manifoldModel})`, llm: manifoldLLM });
  if (hasGroqKey) providers.push({ name: `groq(${groqModel})`, llm: groqLLM });
  if (hasMistralKey) providers.push({ name: `mistral(${mistralModel})`, llm: mistralLLM });
  // Always keep at least manifold as a final fallback target if env keys were set dynamically after module load.
  if (providers.length === 0) {
    providers.push({ name: `manifold(${manifoldModel})`, llm: manifoldLLM });
  }
  return providers;
}

/**
 * Resilient LLM Runnable with client-side fallback chaining.
 * Tier 1: Manifold combo/nikunj (upstream multi-model routing & fallbacks)
 * Tier 2: Groq (openai/gpt-oss-120b)
 * Tier 3: Mistral AI (mistral-medium-latest)
 */
const activeFallbacks = [];
if (hasGroqKey) activeFallbacks.push(groqLLM);
if (hasMistralKey) activeFallbacks.push(mistralLLM);

export const resilientLLM =
  activeFallbacks.length > 0
    ? manifoldLLM.withFallbacks({ fallbacks: activeFallbacks })
    : manifoldLLM;
