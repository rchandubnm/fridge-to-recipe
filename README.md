# Fridge → Recipe

Tell it what's in your fridge (loosely — commas, line breaks, or a messy paragraph all work). It returns a real, structured recipe: scalable servings, a checkable ingredient list, timed steps, and one-click ingredient swaps. Not a chatbot — the model returns JSON, the app renders it as interactive UI.

## Stack

- **Frontend:** React 18 (hooks, functional components, no framework), Vite. No component library — hand-rolled CSS design system.
- **Backend:** a small Express server that proxies the LLM call server-side, so the API key never reaches the browser.
- **Model:** [Groq](https://console.groq.com) running `llama-3.3-70b-versatile` — free tier, no credit card required (30 req/min, ~1,000 req/day). Swappable for any OpenAI-compatible provider by changing `GROQ_URL`/`MODEL` in `server/index.js`.

## Setup

Requires Node 18+.

```bash
# 1. Get a free API key (no card needed): https://console.groq.com/keys

# 2. Backend
cd server
npm install
cp .env.example .env      # keep the example file as-is; paste your real key only into server/.env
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

## Advanced features (round 2)

- **Nutrition chart** — the model returns a rough per-serving macro estimate; rendered as an SVG bar chart that rescales live with the servings stepper. This is the app's second interactive block type alongside the ingredient checklist (the assignment's "different kinds of blocks" stretch goal). Nutrition is treated as bonus data server-side — malformed nutrition JSON nulls out silently instead of failing the whole recipe.
- **Undo/redo through refinements** — every successful refine call pushes a new entry onto a version stack (`useRecipeGeneration.js`); undo/redo just moves a pointer through already-fetched recipes, no re-fetching. Standard "new edit truncates redo branch" behavior, like a text editor.
- **Full keyboard navigation** — `g` focuses the ingredients box, `/` focuses the refine bar, `⌘/Ctrl+Z` / `⌘/Ctrl+Shift+Z` undo/redo, `h` toggles history, `?` opens a shortcuts reference, `Esc` closes any open dialog. A skip-link jumps straight to the recipe for screen-reader/keyboard users.
- **Shopping-list mode** — toggles the ingredient checklist to show only what you haven't checked off yet, so it doubles as an actual store list.
- **Share / copy** — turns the current recipe into a share-sheet call (`navigator.share`) with a clipboard-copy fallback, so it works on both mobile and desktop.
- **Completion stamp** — a small satisfying "order complete" stamp appears once every step is checked off.

## How it works

1. **Order pad** (`IngredientInput`) collects free-form ingredients + an optional preference note.
2. The client POSTs to `/api/generate-recipe`. The **server** builds the prompt (`prompts.js`), calls Groq with `stream: true` and `response_format: { type: "json_object" }`, and re-streams the raw text back to the browser as newline-delimited JSON events (`{type: "delta"}` chunks, then one `{type: "done", recipe}` or `{type: "error"}`).
3. While streaming, the client shows a live "printing" preview of the raw text (`LoadingTicket`) — this is the stretch "stream the result" requirement.
4. Once the stream ends, the **server** parses and validates the JSON against a hand-written schema check (`validateRecipe.js`) before ever telling the client it succeeded. If the model returned malformed JSON or the wrong shape, the server automatically retries once with a stricter repair instruction; only if that also fails does the client see an error.
5. The validated recipe renders as a **ticket** — the app's signature visual element, styled like a printed kitchen order with a torn perforated edge.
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
- Ingredient parsing quality depends on the model; very sparse input ("stuff") still produces _a_ recipe rather than refusing, per the assignment's intent, but it won't be a great one.
- No automated test suite included (out of scope for the ~8 hour budget) — validation was done by manual testing of the happy path, malformed-JSON path (by temporarily feeding the validator bad fixtures), and the missing-API-key path.

## AI-usage note

This project was built collaboratively with Claude (Anthropic), including scaffolding the project structure, the streaming NDJSON protocol between server and client, the hand-written recipe validator, and the ticket-styled UI. Every file was reviewed, and the architecture decisions (server-side proxy for the API key, manual validation over a schema library, request-id-based race protection, localStorage for history) were made deliberately for this brief rather than accepted as defaults. Before submitting, read through `server/index.js`, `server/validateRecipe.js`, and `client/src/hooks/useRecipeGeneration.js` closely — those three files are where the interview questions will concentrate.

## Time spent

~8 hours (scaffolding, prompt/schema design, streaming + validation pipeline, UI build, responsive pass, testing).
