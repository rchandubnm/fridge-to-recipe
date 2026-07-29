const PROVIDER = (process.env.MODEL_PROVIDER || "groq").toLowerCase();

const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_MODEL = "llama-3.3-70b-versatile";
const GROQ_VISION_MODEL = "meta-llama/llama-4-scout-17b-16e-instruct";

const OLLAMA_BASE_URL = (process.env.OLLAMA_BASE_URL || "http://localhost:11434").replace(/\/$/, "");
const OLLAMA_CHAT_URL = `${OLLAMA_BASE_URL}/v1/chat/completions`;
// These need to already be pulled locally (`ollama pull <name>`) — see README.
// llama3.1:8b is the well-supported default for instruction-following/JSON
// tasks like this one (~5GB at Q4_K_M). llama3.2-vision:11b is currently
// rated best-overall for general image understanding on Ollama (~8GB).
// Both are swappable via env vars — see README for lighter alternatives
// (llama3.2:3b / moondream) if you're on a RAM-constrained machine.
const OLLAMA_MODEL = process.env.OLLAMA_MODEL || "llama3.1:8b";
const OLLAMA_VISION_MODEL = process.env.OLLAMA_VISION_MODEL || "llama3.2-vision:11b";

export const isOllama = PROVIDER === "ollama";
export const providerName = isOllama ? "ollama" : "groq";

// Local CPU/GPU inference is usually much slower and more variable than a
// cloud LPU, so Ollama gets a longer timeout ceiling rather than sharing
// Groq's tighter one.
export const CHAT_TIMEOUT_MS = isOllama ? 120_000 : 45_000;
export const VISION_TIMEOUT_MS = isOllama ? 90_000 : 30_000;

export function chatEndpoint() {
  return isOllama
    ? { url: OLLAMA_CHAT_URL, model: OLLAMA_MODEL, headers: {} }
    : { url: GROQ_CHAT_URL, model: GROQ_MODEL, headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` } };
}

export function visionEndpoint() {
  return isOllama
    ? { url: OLLAMA_CHAT_URL, model: OLLAMA_VISION_MODEL, headers: {} }
    : { url: GROQ_CHAT_URL, model: GROQ_VISION_MODEL, headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` } };
}

/**
 * The two providers describe an inline image slightly differently in the
 * "image_url" content part: OpenAI-shaped APIs (Groq included) want
 * { url: "data:..." }, while Ollama's OpenAI-compat layer wants the data
 * URI as a plain string. Same content-part type, different value shape.
 */
export function imageContentPart(dataUri) {
  return isOllama ? { type: "image_url", image_url: dataUri } : { type: "image_url", image_url: { url: dataUri } };
}

export function hasApiKey() {
  return isOllama || Boolean(process.env.GROQ_API_KEY);
}

export function missingKeyMessage() {
  return isOllama
    ? "Ollama provider selected but couldn't be reached — is `ollama serve` running?"
    : "Server is missing GROQ_API_KEY. Add it to server/.env (see .env.example).";
}
