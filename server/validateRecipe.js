// Hand-rolled validator instead of a schema library (zod/ajv).
// Deliberate choice: the whole point of this assignment is defending every
// line in a live review, and a validator you wrote yourself is far easier
// to walk through than "the library handles that." See DECISIONS.md.

function isNonEmptyString(v) {
  return typeof v === "string" && v.trim().length > 0;
}

function isFiniteNumber(v) {
  return typeof v === "number" && Number.isFinite(v);
}

/**
 * Validates a candidate recipe object against the shape the frontend needs.
 * Returns { ok: true, recipe } or { ok: false, errors: string[] }.
 * Never throws — callers always get a structured result.
 */
export function validateRecipe(candidate) {
  const errors = [];

  if (typeof candidate !== "object" || candidate === null || Array.isArray(candidate)) {
    return { ok: false, errors: ["Top-level response is not a JSON object."] };
  }

  if (!isNonEmptyString(candidate.title)) errors.push("Missing or empty 'title' (string).");
  if (typeof candidate.description !== "string") errors.push("Missing 'description' (string).");

  if (!isFiniteNumber(candidate.servings) || candidate.servings <= 0) {
    errors.push("'servings' must be a positive number.");
  }
  if (candidate.prepTime !== undefined && !isFiniteNumber(candidate.prepTime)) {
    errors.push("'prepTime' must be a number (minutes) if present.");
  }
  if (candidate.cookTime !== undefined && !isFiniteNumber(candidate.cookTime)) {
    errors.push("'cookTime' must be a number (minutes) if present.");
  }
  if (candidate.difficulty !== undefined && !["easy", "medium", "hard"].includes(candidate.difficulty)) {
    errors.push("'difficulty' must be one of easy|medium|hard if present.");
  }

  if (!Array.isArray(candidate.ingredients) || candidate.ingredients.length === 0) {
    errors.push("'ingredients' must be a non-empty array.");
  } else {
    candidate.ingredients.forEach((ing, i) => {
      if (typeof ing !== "object" || ing === null) {
        errors.push(`ingredients[${i}] is not an object.`);
        return;
      }
      if (!isNonEmptyString(ing.name)) errors.push(`ingredients[${i}].name missing.`);
      if (ing.amount !== null && ing.amount !== undefined && !isFiniteNumber(ing.amount)) {
        errors.push(`ingredients[${i}].amount must be a number or null.`);
      }
      if (ing.unit !== null && ing.unit !== undefined && typeof ing.unit !== "string") {
        errors.push(`ingredients[${i}].unit must be a string or null.`);
      }
    });
  }

  if (!Array.isArray(candidate.steps) || candidate.steps.length === 0) {
    errors.push("'steps' must be a non-empty array.");
  } else {
    candidate.steps.forEach((step, i) => {
      if (typeof step !== "object" || step === null || !isNonEmptyString(step.instruction)) {
        errors.push(`steps[${i}].instruction missing or invalid.`);
      }
    });
  }

  if (candidate.swaps !== undefined && !Array.isArray(candidate.swaps)) {
    errors.push("'swaps' must be an array if present.");
  }

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  // Normalize: assign stable ids the frontend can key/reorder by, since the
  // model won't reliably supply them, and clamp optional fields to safe defaults.
  const recipe = {
    title: candidate.title.trim(),
    description: candidate.description.trim(),
    servings: candidate.servings,
    prepTime: isFiniteNumber(candidate.prepTime) ? candidate.prepTime : null,
    cookTime: isFiniteNumber(candidate.cookTime) ? candidate.cookTime : null,
    difficulty: candidate.difficulty ?? null,
    cuisine: typeof candidate.cuisine === "string" ? candidate.cuisine.trim() : null,
    tags: Array.isArray(candidate.tags) ? candidate.tags.filter(isNonEmptyString).slice(0, 6) : [],
    ingredients: candidate.ingredients.map((ing, i) => ({
      id: `ing-${i}`,
      name: ing.name.trim(),
      amount: isFiniteNumber(ing.amount) ? ing.amount : null,
      unit: typeof ing.unit === "string" ? ing.unit.trim() : null,
      notes: typeof ing.notes === "string" ? ing.notes.trim() : null,
      optional: Boolean(ing.optional),
    })),
    steps: candidate.steps.map((step, i) => ({
      id: `step-${i}`,
      instruction: step.instruction.trim(),
      timerMinutes: isFiniteNumber(step.timerMinutes) ? step.timerMinutes : null,
    })),
    swaps: Array.isArray(candidate.swaps)
      ? candidate.swaps
          .filter((s) => s && isNonEmptyString(s.ingredientName) && isNonEmptyString(s.suggestion))
          .map((s, i) => ({
            id: `swap-${i}`,
            ingredientName: s.ingredientName.trim(),
            suggestion: s.suggestion.trim(),
            reason: typeof s.reason === "string" ? s.reason.trim() : "",
          }))
      : [],
    nutrition: normalizeNutrition(candidate.nutrition),
    chefNote: isNonEmptyString(candidate.chefNote) ? candidate.chefNote.trim() : null,
  };

  return { ok: true, recipe };
}

/**
 * Nutrition is a bonus block (powers the chart view), not a core
 * requirement — so if the model gets it wrong or omits it, we quietly
 * fall back to null rather than failing the whole recipe over it.
 */
function normalizeNutrition(n) {
  if (typeof n !== "object" || n === null) return null;
  const fields = ["calories", "proteinG", "carbsG", "fatG"];
  const out = {};
  for (const f of fields) {
    if (!isFiniteNumber(n[f]) || n[f] < 0) return null;
    out[f] = Math.round(n[f]);
  }
  return out;
}

/**
 * Validates the multi-recipe response shape used by /generate-recipe:
 * { "recipes": [ <recipe>, <recipe>, <recipe> ] }, 1-3 items, each validated
 * with the same rules as a single recipe. Errors are prefixed with the
 * recipe's index so a repair retry can point the model at the exact one
 * that needs fixing rather than resending everything.
 */
export function validateRecipeSet(candidate) {
  if (typeof candidate !== "object" || candidate === null || Array.isArray(candidate)) {
    return { ok: false, errors: ["Top-level response is not a JSON object."] };
  }
  if (!Array.isArray(candidate.recipes) || candidate.recipes.length === 0) {
    return { ok: false, errors: ["'recipes' must be a non-empty array."] };
  }
  if (candidate.recipes.length > 3) {
    candidate.recipes = candidate.recipes.slice(0, 3); // tolerate the model over-delivering rather than rejecting
  }

  const errors = [];
  const recipes = [];
  candidate.recipes.forEach((r, i) => {
    const result = validateRecipe(r);
    if (!result.ok) {
      errors.push(...result.errors.map((e) => `recipes[${i}]: ${e}`));
    } else {
      recipes.push(result.recipe);
    }
  });

  if (errors.length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, recipes };
}

/**
 * Validates the response shape from the vision endpoint:
 * { "ingredients": ["onion", "eggs", ...] }. Dedupes case-insensitively
 * and caps the list at 25 — a photo of a packed fridge shouldn't return
 * an unbounded wall of items.
 */
export function validateIngredientList(candidate) {
  if (typeof candidate !== "object" || candidate === null || Array.isArray(candidate)) {
    return { ok: false, errors: ["Top-level response is not a JSON object."] };
  }
  if (!Array.isArray(candidate.ingredients)) {
    return { ok: false, errors: ["'ingredients' must be an array."] };
  }

  const seen = new Set();
  const ingredients = [];
  for (const item of candidate.ingredients) {
    if (!isNonEmptyString(item)) continue;
    const clean = item.trim().toLowerCase();
    if (seen.has(clean) || clean.length > 40) continue;
    seen.add(clean);
    ingredients.push(clean);
    if (ingredients.length >= 25) break;
  }

  return { ok: true, ingredients };
}

/**
 * Tries to salvage JSON from a model response that may be wrapped in
 * markdown fences or have leading/trailing prose despite instructions.
 * Uses a proper depth-counting scan (string/escape aware) to find the
 * matching closing brace, rather than naive indexOf/lastIndexOf — which
 * would break if trailing commentary or a string value inside the JSON
 * itself happened to contain a stray "}" character.
 */
export function extractJson(rawText) {
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidateText = fenced ? fenced[1] : rawText;

  const start = candidateText.indexOf("{");
  if (start === -1) {
    throw new Error("No JSON object found in model output.");
  }

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = start; i < candidateText.length; i++) {
    const ch = candidateText[i];

    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === "\\") {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0) {
        return JSON.parse(candidateText.slice(start, i + 1));
      }
    }
  }

  throw new Error("No matching closing brace found in model output.");
}
