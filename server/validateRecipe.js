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
 * Tries to salvage JSON from a model response that may be wrapped in
 * markdown fences or have leading/trailing prose despite instructions.
 */
export function extractJson(rawText) {
  const fenced = rawText.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidateText = fenced ? fenced[1] : rawText;
  const start = candidateText.indexOf("{");
  const end = candidateText.lastIndexOf("}");
  if (start === -1 || end === -1 || end < start) {
    throw new Error("No JSON object found in model output.");
  }
  return JSON.parse(candidateText.slice(start, end + 1));
}
