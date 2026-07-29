# Fridge → Recipe

Tell it what's in your fridge (loosely — commas, line breaks, or a messy paragraph all work). It returns a real, structured recipe: scalable servings, a checkable ingredient list, timed steps, and one-click ingredient swaps. Not a chatbot — the model returns JSON, the app renders it as interactive UI.

## Stack

- **Frontend:** React 18 (hooks, functional components, no framework), Vite. No component library — hand-rolled CSS design system.
- **Backend:** a small Express server that proxies the LLM call server-side, so the API key never reaches the browser.
- **Model:** [Groq](https://console.groq.com) by default — `llama-3.3-70b-versatile` for text (free tier, no credit card, 30 req/min) and `llama-4-scout-17b-16e-instruct` for photo ingredient recognition. Optionally swappable to a fully local [Ollama](https://ollama.com) instance with one env var — see "Running with Ollama" below.

## Setup

Requires Node 18+.

```bash
# 1. Get a free API key (no card needed): https://console.groq.com/keys

# 2. Backend
cd server
npm install
cp .env.example .env      # then paste your key into .env
npm run dev                # http://localhost:8787

# 3. Frontend (new terminal)
cd client
npm install
npm run dev                # http://localhost:5173
```

Open `http://localhost:5173`. The Vite dev server proxies `/api/*` to the Express server, so no CORS setup is needed locally.

### Production build

```bash
cd client && npm run build   # outputs client/dist
```
Serve `client/dist` as static files, and deploy `server/` (Render, Railway, Fly.io, a VPS, etc.) with `GROQ_API_KEY` set as an environment variable. Point the frontend's `/api` calls at the deployed server's URL (or keep them same-origin behind a reverse proxy).

### Running with Ollama instead of Groq (optional, fully offline)

No cloud API, no key, no rate limits — everything runs on your own machine.

1. Install [Ollama](https://ollama.com) and make sure it's running (`ollama serve`, or just open the desktop app).
2. Pull the two models used by this app:
   ```bash
   ollama pull llama3.1:8b          # text: recipe generation + refinement (~5GB)
   ollama pull llama3.2-vision:11b  # vision: photo ingredient recognition (~8GB)
   ```
3. In `server/.env`, set:
   ```
   MODEL_PROVIDER=ollama
   OLLAMA_BASE_URL=http://localhost:11434
   OLLAMA_MODEL=llama3.1:8b
   OLLAMA_VISION_MODEL=llama3.2-vision:11b
   ```
   `GROQ_API_KEY` can stay blank — it's ignored while `MODEL_PROVIDER=ollama`.
4. Restart `npm run dev` in `server/`. The startup log confirms which provider is active: `listening on http://localhost:8787 (provider: ollama)`. A small badge in the app's top bar ("⌂ local" / "☁ cloud") confirms it from the UI too, in case you forget which mode you're in mid-demo.

**Which models, and why** (checked against Ollama's current model catalog):

| Your RAM | Text model | Vision model |
|---|---|---|
| 16GB+ | `llama3.1:8b` (default above) | `llama3.2-vision:11b` (default above) — rated best-overall for general image understanding |
| 8–12GB | `llama3.2:3b` — noticeably faster, weaker at following the JSON schema (expect the automatic repair-retry to fire more often) | `moondream` — under 4GB, "good enough" for spotting common ingredients, weaker on cluttered/low-light photos |

Two things worth knowing if you go looking for other models yourself:
- **Any** Ollama-pulled model works for `OLLAMA_MODEL` — this app doesn't hardcode assumptions beyond "it follows JSON instructions reasonably well." Bigger models are slower but more reliable at the schema; smaller ones are faster but may need the repair-retry more often.
- **Skip Qwen 3.6 for the vision model specifically.** As of mid-2026, Ollama runs Qwen 3.6's text side fine, but its vision support (the mmproj multimodal projector) isn't wired up yet — image requests will fail even though the model loads. `llama3.2-vision` or `moondream` are the reliable picks today.

Other notes:
- Local inference is much more hardware-dependent than a cloud LPU, so the Ollama path uses longer timeouts (120s chat / 90s vision vs. Groq's 45s / 30s) rather than sharing Groq's tighter ones.
- You can mix providers by switching `MODEL_PROVIDER` and restarting — no other code changes needed.

## Advanced features (round 2)

- **Nutrition chart** — the model returns a rough per-serving macro estimate; rendered as an SVG bar chart that rescales live with the servings stepper. This is the app's second interactive block type alongside the ingredient checklist (the assignment's "different kinds of blocks" stretch goal). Nutrition is treated as bonus data server-side — malformed nutrition JSON nulls out silently instead of failing the whole recipe.
- **Undo/redo through refinements** — every successful refine call pushes a new entry onto a version stack (`useRecipeGeneration.js`); undo/redo just moves a pointer through already-fetched recipes, no re-fetching. Standard "new edit truncates redo branch" behavior, like a text editor.
- **Full keyboard navigation** — `g` focuses the ingredients box, `/` focuses the refine bar, `⌘/Ctrl+Z` / `⌘/Ctrl+Shift+Z` undo/redo, `h` toggles history, `?` opens a shortcuts reference, `Esc` closes any open dialog. A skip-link jumps straight to the recipe for screen-reader/keyboard users.
- **Shopping-list mode** — toggles the ingredient checklist to show only what you haven't checked off yet, so it doubles as an actual store list.
- **Share / copy** — turns the current recipe into a share-sheet call (`navigator.share`) with a clipboard-copy fallback, so it works on both mobile and desktop.
- **Completion stamp** — a small satisfying "order complete" stamp appears once every step is checked off.

## Advanced features (round 3): multiple recipes + chef redesign

- **3 recipe directions per generation** — `/api/generate-recipe` now asks the model for `{ recipes: [...] }`, 2-3 genuinely different dishes (different cuisine/technique, not near-duplicates) from the same ingredient list. The app shows a picker (`RecipeVariationPicker`) so you choose a direction before landing on the full ticket. If the model only returns one usable recipe, the app skips the picker automatically rather than showing a pointless single-option screen. `validateRecipeSet` in `validateRecipe.js` validates each recipe independently and reports which index failed, so the repair-retry can point the model at the exact broken entry.
- **Logo** — a small hand-drawn SVG mark (fridge → arrow → recipe card, `components/Logo.jsx`) used consistently in the header instead of a text wordmark.
- **Chef-kitchen visual redesign** — new default dark theme ("kitchen at night": warm charcoal + gold accent) with a parchment-menu light alternative.
- **Animated ambient background** (`AnimatedBackground.jsx`) — a single static warm glow plus a few rising steam wisps, `pointer-events: none`, frozen automatically under `prefers-reduced-motion`. (An earlier pass used floating gradient "aurora" blobs and a gradient-shimmer button — both were cut as too close to generic AI-generated SaaS defaults; see the design notes below.)
- **"See the other options" link** — after picking a variation, you can jump back to the 3-way picker without regenerating (the other 2 recipes stay in memory).

## Advanced features (round 4): cartoon stickers + mascot

- **Ingredient & cooking-action stickers** — 24 hand-coded ingredient icons and 10 cooking-action icons (`StickerIcon.jsx`), matched from free-form text via keyword rules (`foodIconMatch.js`, `actionIconMatch.js`). Rendered inside a reusable die-cut "sticker" frame (`Sticker.jsx`) with a deterministic per-item tilt, drop shadow, and bouncy pop-in entrance.
- **Cooking steps as a process strip** — `StepsList.jsx` renders each step as a sticker card matched to its action (chop/boil/fry/bake/...) instead of a plain numbered list, with a wiggle-on-hover and a check badge on completion.
- **A recurring mascot** (`Mascot.jsx`) — a wooden spoon character with four moods (idle/thinking/oops/cheer), reused across the empty, loading, error, and completion states instead of one-off decorative art per screen. This is deliberate: a consistent character is a much stronger "this was designed, not generated" signal than per-screen decoration.
- **Hand-drawn chef's note** — a new `chefNote` field asks the model for one *specific* technique tip (not generic filler), rendered in a handwritten script font as a pinned sticky-note annotation — a different typographic register from the printed-ticket type used everywhere else.
- **"Tossed from the fridge" entrance** — ingredients animate in with their own distinct tumble-and-settle motion rather than the generic fade-slide used elsewhere.
- **Flour-dust burst** — a small particle burst fires once, exactly when you check off the last remaining ingredient.

## Advanced features (round 5): photo ingredient recognition + optional local models

- **Photo → ingredients** — "Scan a photo instead" on the order pad lets you upload or take a photo of your fridge/pantry/counter. It's resized client-side (`lib/imageResize.js`, capped at 1024px longest side, JPEG ~82% quality) before being sent to `/api/identify-ingredients`. Detected ingredients come back as removable chips (with matched sticker icons) that merge into the ingredient list on submit. This is a plain request/response endpoint rather than streamed — a quick classification doesn't benefit from token streaming — but it still gets the same defensive treatment as everything else: timeout, network, rate-limit, malformed-JSON, and empty-result are all distinct, human-readable error states with a retry action. `validateIngredientList` dedupes case-insensitively, caps the list at 25, and treats "found nothing" as a valid (not an error) result.
- **Optional local models via Ollama** — the server can run entirely offline. Set `MODEL_PROVIDER=ollama` in `server/.env` and every call (recipe generation, refinement, and photo recognition) routes to a local Ollama instance instead of Groq's cloud API — no API key, no per-request network dependency. `server/modelProvider.js` is the single place that knows the difference between the two: which URL to hit, which model name to use, whether an `Authorization` header is needed, and the one real API-shape difference between them (Groq/OpenAI wrap an image as `{ image_url: { url } }`; Ollama's OpenAI-compat layer wants the data URI as a plain string). Everything else — streaming, validation, retry-on-malformed-output — is provider-agnostic. A small badge in the top bar (`ProviderBadge.jsx`, reading `/api/health`) shows which one is actually active. See "Running with Ollama" below.

## Security & maintenance

- **CORS is restricted**, not wide open — only origins listed in `CLIENT_ORIGIN` (default `http://localhost:5173`) can call the API from a browser. Server-to-server requests (no `Origin` header — curl, health checks) are always allowed.
- **Security headers** via `helmet` — disables the `X-Powered-By: Express` fingerprinting header and sets standard protections (`X-Content-Type-Options`, `Cross-Origin-Resource-Policy`, `Referrer-Policy`, etc). CSP is intentionally off: this server only ever returns JSON/NDJSON, never HTML, so there's no markup for a content-security-policy to protect.
- **Rate limiting** on the three model-calling routes (`/generate-recipe`, `/refine-recipe`, `/identify-ingredients`) — 30 requests per 15 minutes per IP by default (`RATE_LIMIT_MAX`). These are the expensive/abusable surface: every request costs upstream API quota (Groq) or real compute (Ollama), so they're rate-limited while `/health` stays open.
- **Input length caps** enforced server-side before anything reaches a model: ingredients text (4000 chars), dietary notes (300), refine instructions (500), and a sanity cap on the decoded photo size (~8MB) independent of the raw request body limit. This is about cost/abuse control, not injection — user text goes into a prompt, not a shell or a query.
- **No stack traces leak to clients.** A global error handler catches malformed JSON bodies, oversized payloads, and CORS rejections and returns clean structured JSON (`{ "error": "..." }`) with the right status code, instead of Express's default HTML error page.
- **The API key never reaches the browser.** All model calls are proxied server-side; the frontend only ever talks to this app's own `/api/*` routes. Confirmed by inspection — `GROQ_API_KEY` is read once via `dotenv/config` in `server/index.js` and never appears in any client-side file.
- **`.env` is gitignored** at the project root — `git status` after adding your real key will never show it as a tracked change. `.env.example` (committed) has placeholders only.
- **Dependencies:** `npm audit` reports 0 known vulnerabilities in both `client/` and `server/` as of writing. (Worth noting for transparency: this wasn't true when first written — `vite@5.4.21` pulled in a vulnerable `esbuild` via a dev-server-only CORS issue, GHSA-67mh-4wv8-2f99. It only affected `vite dev`, never the production build output, but it was fixed by upgrading to `vite@6.4.3`, tested end-to-end afterward — build, dev server, and the `/api` proxy all still work correctly.) Re-run `npm audit` after installing any new package, and check `npm outdated` periodically — this project is intentionally low-dependency, which keeps that upkeep manageable.
- **If you deploy this beyond localhost:** set `CLIENT_ORIGIN` to your real frontend URL (not the default), set `TRUST_PROXY_HOPS=1` if there's a reverse proxy/load balancer in front of the server (otherwise rate limiting keys on the proxy's IP for every request — all users combined would share one bucket instead of each getting their own), consider lowering `RATE_LIMIT_MAX`, and rotate `GROQ_API_KEY` immediately if it's ever exposed (committed by accident, logged, etc.) — Groq keys can be revoked and reissued from the console.

## How it works

1. **Order pad** (`IngredientInput`) collects free-form ingredients + an optional preference note.
2. The client POSTs to `/api/generate-recipe`. The **server** builds the prompt (`prompts.js`), calls Groq with `stream: true` and `response_format: { type: "json_object" }`, and re-streams the raw text back to the browser as newline-delimited JSON events (`{type: "delta"}` chunks, then one `{type: "done", recipes: [...]}` or `{type: "error"}`).
3. While streaming, the client shows a live "printing" preview of the raw text (`LoadingTicket`) — this is the stretch "stream the result" requirement.
4. Once the stream ends, the **server** parses and validates the JSON against a hand-written schema check (`validateRecipe.js` — `validateRecipeSet` for the 3-recipe array, `validateRecipe` for a single one) before ever telling the client it succeeded. If malformed or wrong-shape, the server automatically retries once with a stricter repair instruction referencing the exact failing index; only if that also fails does the client see an error.
5. The client shows a **variation picker** with the (usually 3) distinct recipes; picking one renders it as a **ticket** — the app's signature visual element, styled like a printed kitchen order with a torn perforated edge.
6. **Servings stepper** rescales every ingredient amount client-side (`lib/fractions.js`), formatting decimals as cooking-realistic fractions (½, ⅓, etc.) instead of raw decimals.
7. **Ingredient swaps**: the model proactively suggests 2–4 realistic substitutions when generating the recipe. Clicking "swap" opens a modal; applying it calls `/api/refine-recipe` with the current recipe + a plain-language instruction, and the model returns a fully updated recipe (same schema) rather than the app trying to patch JSON by hand.
8. **Refine bar**: free-form follow-up instructions ("make it vegetarian", "cut the cook time") hit the same refine endpoint — this is a real edit loop, not a fresh regeneration from scratch.
9. **History**: every successful recipe is saved to `localStorage` (no backend DB) and browsable from the drawer in the top bar.
10. **Dark mode**: toggled and persisted, respects `prefers-color-scheme` on first visit.

## Handling bad AI output (the part that actually matters)

- **Malformed / wrong-shape JSON** → server-side hand-written validator (no schema library, so it's easy to point at exact lines and explain) rejects it before the client ever sees it; one automatic repair retry with the validator's specific error messages fed back to the model; if that also fails, the client shows a clear "couldn't finish that ticket" error with a retry button, not a crash.
- **Empty response** → explicit check, surfaced as its own error code.
- **Slow / hung upstream** → 45s hard timeout via `AbortController` on the server side, so a stuck request can't hold the connection open forever.
- **Failed / network error / rate limit (429)** → distinguished error codes, each with a specific human-readable message (see `ErrorState.jsx`'s `FRIENDLY` map).
- **Stale responses overwriting newer ones** → every generate/refine call gets an incrementing `requestId`; the previous in-flight request is aborted and its callbacks are also gated on `requestId` matching, so even a race between abort and a final chunk can't let an old response clobber a newer one (`useRecipeGeneration.js`).

## Known limitations

- No auth, no server-side persistence — recipe history lives in the browser's `localStorage` only, so it doesn't sync across devices.
- The 45s upstream timeout is generous for a 70B model on Groq's fast inference, but a genuinely overloaded free-tier window could still time out — the retry button is the mitigation.
- Ingredient parsing quality depends on the model; very sparse input ("stuff") still produces *a* recipe rather than refusing, per the assignment's intent, but it won't be a great one.
- No automated test suite included (out of scope for the ~8 hour budget) — validation was done by manual testing of the happy path, malformed-JSON path (by temporarily feeding the validator bad fixtures), and the missing-API-key path.



## Time spent

~8 hours (scaffolding, prompt/schema design, streaming + validation pipeline, UI build, responsive pass, testing).
