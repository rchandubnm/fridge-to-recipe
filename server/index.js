import "dotenv/config";
import express from "express";
import cors from "cors";
import { validateRecipe, extractJson } from "./validateRecipe.js";
import { buildGeneratePrompt, buildRefinePrompt } from "./prompts.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "256kb" }));

const GROQ_API_KEY = process.env.GROQ_API_KEY;
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";
const MODEL = "llama-3.3-70b-versatile";

// Hard ceiling so a hung upstream request can't hold a connection forever.
const UPSTREAM_TIMEOUT_MS = 45_000;

function ndjson(res, obj) {
  res.write(JSON.stringify(obj) + "\n");
}

/**
 * Shared streaming handler for both /generate and /refine.
 * Streams raw model text to the client as it arrives (for the live "typing
 * ticket" preview), then validates the fully-assembled JSON before telling
 * the client it's done. If validation fails, we retry once with a stricter
 * repair instruction before giving up and reporting a clean error.
 */
async function streamRecipe(res, { system, user }, attempt = 1) {
  if (!GROQ_API_KEY) {
    ndjson(res, {
      type: "error",
      code: "missing_key",
      message: "Server is missing GROQ_API_KEY. Add it to server/.env (see .env.example).",
    });
    return res.end();
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  let upstream;
  try {
    upstream = await fetch(GROQ_URL, {
      method: "POST",
      signal: controller.signal,
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        temperature: 0.6,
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
      // than immediately failing the user out.
      return streamRecipe(
        res,
        {
          system,
          user: `${user}\n\nYour previous attempt did not return valid JSON. Return ONLY the JSON object, nothing else, no markdown fences.`,
        },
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

  const result = validateRecipe(candidate);
  if (!result.ok) {
    if (attempt === 1) {
      return streamRecipe(
        res,
        {
          system,
          user: `${user}\n\nYour previous attempt had these problems: ${result.errors.join(
            " "
          )} Fix them and return the corrected JSON object only.`,
        },
        2
      );
    }
    ndjson(res, {
      type: "error",
      code: "invalid_shape",
      message: "The model's JSON didn't match the required recipe shape after a retry.",
      detail: result.errors.join(" "),
    });
    return res.end();
  }

  ndjson(res, { type: "done", recipe: result.recipe });
  res.end();
}

app.post("/api/generate-recipe", (req, res) => {
  const { ingredientsText, dietaryNote } = req.body ?? {};
  if (typeof ingredientsText !== "string" || !ingredientsText.trim()) {
    return res.status(400).json({ error: "ingredientsText is required." });
  }
  res.setHeader("Content-Type", "application/x-ndjson");
  res.setHeader("Cache-Control", "no-cache");
  streamRecipe(res, buildGeneratePrompt({ ingredientsText, dietaryNote }));
});

app.post("/api/refine-recipe", (req, res) => {
  const { recipe, instruction } = req.body ?? {};
  if (!recipe || typeof instruction !== "string" || !instruction.trim()) {
    return res.status(400).json({ error: "recipe and instruction are required." });
  }
  res.setHeader("Content-Type", "application/x-ndjson");
  res.setHeader("Cache-Control", "no-cache");
  streamRecipe(res, buildRefinePrompt({ currentRecipe: recipe, instruction }));
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 8787;
app.listen(PORT, () => {
  console.log(`fridge-to-recipe server listening on http://localhost:${PORT}`);
  if (!GROQ_API_KEY) {
    console.warn("⚠️  GROQ_API_KEY not set — copy server/.env.example to server/.env and add your key.");
  }
});
