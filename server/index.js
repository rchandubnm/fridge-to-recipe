import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { validateRecipe, validateRecipeSet, validateIngredientList, extractJson } from "./validateRecipe.js";
import { buildGeneratePrompt, buildRefinePrompt, buildVisionPrompt } from "./prompts.js";
import {
  chatEndpoint,
  visionEndpoint,
  imageContentPart,
  hasApiKey,
  missingKeyMessage,
  providerName,
  CHAT_TIMEOUT_MS,
  VISION_TIMEOUT_MS,
} from "./modelProvider.js";

const app = express();

// Off by default (correct for local dev — requests hit this server directly).
// When deployed behind a reverse proxy (Render, Railway, nginx, etc.), set
// TRUST_PROXY_HOPS to the number of hops between the client and this server
// (usually 1). Without this, express-rate-limit keys on the *proxy's* IP for
// every request — meaning all users combined would share one rate-limit
// bucket instead of each getting their own.
const trustProxyHops = Number(process.env.TRUST_PROXY_HOPS ?? 0);
if (trustProxyHops > 0) {
  app.set("trust proxy", trustProxyHops);
}

// Disables X-Powered-By and sets a sane baseline of security headers
// (X-Content-Type-Options, X-Frame-Options, etc). CSP is off by default —
// this server only ever returns JSON/NDJSON, never HTML, so there's no
// markup for a content-security-policy to protect.
app.use(helmet({ contentSecurityPolicy: false }));

// Restrict cross-origin requests to the configured frontend origin(s)
// instead of the wide-open default (cors() with no options allows any
// origin). Comma-separate multiple origins in CLIENT_ORIGIN if needed.
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);
app.use(
  cors({
    origin(origin, callback) {
      // Same-origin requests (curl, server-to-server, no Origin header) are
      // allowed through; only cross-origin browser requests are checked.
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      callback(new Error("Not allowed by CORS"));
    },
  })
);

app.use(express.json({ limit: "10mb" }));

// The three routes that actually call out to a model provider are the ones
// worth protecting — they're the expensive/abusable surface (upstream API
// quota, cost, and — for the Ollama path — real CPU/GPU time on whoever's
// running it). Static/health endpoints are left unlimited.
const aiRouteLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.RATE_LIMIT_MAX) || 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { code: "rate_limited", error: "Too many requests. Please wait a few minutes and try again." },
});

function ndjson(res, obj) {
  res.write(JSON.stringify(obj) + "\n");
}

// Server-side length caps on user-supplied text going into a prompt. Not
// primarily about "security" in the injection sense (it's going to a model,
// not a shell or a database) — this is about cost/abuse: an unbounded
// paste shouldn't be able to blow up token usage on every request.
const MAX_INGREDIENTS_LEN = 4000;
const MAX_NOTE_LEN = 300;
const MAX_INSTRUCTION_LEN = 500;

/**
 * Shared streaming handler for both /generate (returns {recipes: [...]})
 * and /refine (returns a single recipe object). `validate` and
 * `buildDonePayload` are injected so this function doesn't need to know
 * which endpoint called it — it just streams, validates, retries once on
 * failure, and reports a structured success or error. Works against either
 * Groq or a local Ollama instance, whichever MODEL_PROVIDER selects.
 */
async function streamAndValidate(res, { system, user }, validate, buildDonePayload, attempt = 1) {
  if (!hasApiKey()) {
    ndjson(res, { type: "error", code: "missing_key", message: missingKeyMessage() });
    return res.end();
  }

  const { url, model, headers } = chatEndpoint();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), CHAT_TIMEOUT_MS);

  let upstream;
  try {
    upstream = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        stream: true,
        temperature: 0.7,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    });
  } catch (err) {
    clearTimeout(timeout);
    const code = err.name === "AbortError" ? "timeout" : "network";
    ndjson(res, {
      type: "error",
      code,
      message:
        code === "timeout"
          ? "The model took too long to respond. Please try again."
          : providerName === "ollama"
            ? "Could not reach Ollama. Is `ollama serve` running on this machine?"
            : "Could not reach the model provider. Check your connection and try again.",
    });
    return res.end();
  }

  if (!upstream.ok || !upstream.body) {
    clearTimeout(timeout);
    const bodyText = await upstream.text().catch(() => "");
    ndjson(res, {
      type: "error",
      code: upstream.status === 429 ? "rate_limited" : "upstream_error",
      message:
        upstream.status === 429
          ? "Rate limit reached on the free tier. Wait a moment and try again."
          : `Model provider returned an error (${upstream.status}).`,
      detail: bodyText.slice(0, 300),
    });
    return res.end();
  }

  const reader = upstream.body.getReader();
  const decoder = new TextDecoder();
  let full = "";
  let sseBuffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      sseBuffer += decoder.decode(value, { stream: true });

      const lines = sseBuffer.split("\n");
      sseBuffer = lines.pop() ?? "";

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed.startsWith("data:")) continue;
        const payload = trimmed.slice(5).trim();
        if (payload === "[DONE]") continue;
        try {
          const parsed = JSON.parse(payload);
          const delta = parsed.choices?.[0]?.delta?.content;
          if (delta) {
            full += delta;
            ndjson(res, { type: "delta", text: delta });
          }
        } catch {
          // Ignore unparseable keep-alive fragments; the buffer above
          // ensures a partial line just waits for its remainder.
        }
      }
    }
  } catch (err) {
    clearTimeout(timeout);
    ndjson(res, {
      type: "error",
      code: "stream_interrupted",
      message: "The response stream was interrupted. Please try again.",
    });
    return res.end();
  }
  clearTimeout(timeout);

  if (!full.trim()) {
    ndjson(res, { type: "error", code: "empty", message: "The model returned an empty response." });
    return res.end();
  }

  let candidate;
  try {
    candidate = extractJson(full);
  } catch {
    if (attempt === 1) {
      // One automatic repair attempt with a stricter instruction, rather
      // than immediately failing the user out. Tell the client first so it
      // can clear its accumulated preview text — otherwise the failed
      // attempt's partial output would visually run together with the retry.
      ndjson(res, { type: "retry" });
      return streamAndValidate(
        res,
        {
          system,
          user: `${user}\n\nYour previous attempt did not return valid JSON. Return ONLY the JSON object, nothing else, no markdown fences.`,
        },
        validate,
        buildDonePayload,
        2
      );
    }
    ndjson(res, {
      type: "error",
      code: "malformed_json",
      message: "The model returned malformed JSON, and a retry also failed.",
    });
    return res.end();
  }

  const result = validate(candidate);
  if (!result.ok) {
    if (attempt === 1) {
      ndjson(res, { type: "retry" });
      return streamAndValidate(
        res,
        {
          system,
          user: `${user}\n\nYour previous attempt had these problems: ${result.errors.join(
            " "
          )} Fix them and return the corrected JSON object only.`,
        },
        validate,
        buildDonePayload,
        2
      );
    }
    ndjson(res, {
      type: "error",
      code: "invalid_shape",
      message: "The model's JSON didn't match the required shape after a retry.",
      detail: result.errors.join(" "),
    });
    return res.end();
  }

  ndjson(res, { type: "done", ...buildDonePayload(result) });
  res.end();
}

app.post("/api/generate-recipe", aiRouteLimiter, (req, res) => {
  const { ingredientsText, dietaryNote } = req.body ?? {};
  if (typeof ingredientsText !== "string" || !ingredientsText.trim()) {
    return res.status(400).json({ error: "ingredientsText is required." });
  }
  if (ingredientsText.length > MAX_INGREDIENTS_LEN) {
    return res.status(400).json({ error: `ingredientsText must be under ${MAX_INGREDIENTS_LEN} characters.` });
  }
  if (typeof dietaryNote === "string" && dietaryNote.length > MAX_NOTE_LEN) {
    return res.status(400).json({ error: `dietaryNote must be under ${MAX_NOTE_LEN} characters.` });
  }
  res.setHeader("Content-Type", "application/x-ndjson");
  res.setHeader("Cache-Control", "no-cache");
  streamAndValidate(
    res,
    buildGeneratePrompt({ ingredientsText, dietaryNote }),
    validateRecipeSet,
    (result) => ({ recipes: result.recipes })
  );
});

app.post("/api/refine-recipe", aiRouteLimiter, (req, res) => {
  const { recipe, instruction } = req.body ?? {};
  if (!recipe || typeof instruction !== "string" || !instruction.trim()) {
    return res.status(400).json({ error: "recipe and instruction are required." });
  }
  if (instruction.length > MAX_INSTRUCTION_LEN) {
    return res.status(400).json({ error: `instruction must be under ${MAX_INSTRUCTION_LEN} characters.` });
  }
  res.setHeader("Content-Type", "application/x-ndjson");
  res.setHeader("Cache-Control", "no-cache");
  streamAndValidate(
    res,
    buildRefinePrompt({ currentRecipe: recipe, instruction }),
    validateRecipe,
    (result) => ({ recipe: result.recipe })
  );
});

// Roughly 8MB decoded (base64 is ~4/3 the size of raw bytes) — generous
// for a resized photo, but bounds worst-case payload/cost regardless of
// the express.json 10mb limit already covering the raw request body.
const MAX_IMAGE_BASE64_LEN = 11_000_000;

app.post("/api/identify-ingredients", aiRouteLimiter, async (req, res) => {
  const { imageBase64, mimeType } = req.body ?? {};
  if (typeof imageBase64 !== "string" || !imageBase64) {
    return res.status(400).json({ error: "imageBase64 is required." });
  }
  if (imageBase64.length > MAX_IMAGE_BASE64_LEN) {
    return res.status(400).json({ error: "Image is too large. Try a smaller photo." });
  }
  if (!hasApiKey()) {
    return res.status(500).json({ code: "missing_key", message: missingKeyMessage() });
  }

  const { system, user } = buildVisionPrompt();
  const { url, model, headers } = visionEndpoint();
  const dataUri = `data:${mimeType || "image/jpeg"};base64,${imageBase64}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), VISION_TIMEOUT_MS);

  let upstream;
  try {
    upstream = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({
        model,
        temperature: 0.3,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: system },
          {
            role: "user",
            content: [{ type: "text", text: user }, imageContentPart(dataUri)],
          },
        ],
      }),
    });
  } catch (err) {
    clearTimeout(timeout);
    const code = err.name === "AbortError" ? "timeout" : "network";
    return res.status(502).json({
      code,
      message:
        code === "timeout"
          ? "Image recognition took too long. Try again."
          : providerName === "ollama"
            ? "Could not reach Ollama. Is `ollama serve` running?"
            : "Could not reach the model provider.",
    });
  }
  clearTimeout(timeout);

  if (!upstream.ok) {
    const bodyText = await upstream.text().catch(() => "");
    return res.status(upstream.status === 429 ? 429 : 502).json({
      code: upstream.status === 429 ? "rate_limited" : "upstream_error",
      message:
        upstream.status === 429
          ? "Rate limit reached on the free tier. Wait a moment and try again."
          : `Model provider returned an error (${upstream.status}). ${providerName === "ollama" ? `Does the vision model need pulling (\`ollama pull ${model}\`)?` : ""}`,
      detail: bodyText.slice(0, 300),
    });
  }

  const payload = await upstream.json().catch(() => null);
  const rawText = payload?.choices?.[0]?.message?.content;
  if (!rawText || !rawText.trim()) {
    return res.status(502).json({ code: "empty", message: "The model returned an empty response." });
  }

  let candidate;
  try {
    candidate = extractJson(rawText);
  } catch {
    return res.status(502).json({ code: "malformed_json", message: "Couldn't parse the model's response." });
  }

  const result = validateIngredientList(candidate);
  if (!result.ok) {
    return res.status(502).json({ code: "invalid_shape", message: "Unexpected response shape.", detail: result.errors.join(" ") });
  }

  res.json({ ingredients: result.ingredients });
});

app.get("/api/health", (_req, res) => res.json({ ok: true, provider: providerName }));

// Catches errors thrown by middleware before a route handler runs — a
// malformed JSON body, a request over the size limit, or a rejected CORS
// origin. Without this, Express's default handler would return an HTML
// error page (and, outside production, a full stack trace) instead of the
// clean JSON error every other endpoint in this API returns.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request body too large." });
  }
  if (err.type === "entity.parse.failed" || err instanceof SyntaxError) {
    return res.status(400).json({ error: "Malformed JSON in request body." });
  }
  if (err.message === "Not allowed by CORS") {
    return res.status(403).json({ error: "Origin not allowed." });
  }

  console.error("Unhandled server error:", err);
  res.status(500).json({ error: "Internal server error." });
});

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  console.log(`fridge-to-recipe server listening on http://localhost:${PORT} (provider: ${providerName})`);
  if (!hasApiKey()) {
    console.warn(`⚠️  ${missingKeyMessage()}`);
  }
});
