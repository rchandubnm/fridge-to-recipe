const SCHEMA_DESCRIPTION = `Return ONLY a single JSON object, no markdown fences, no commentary before or after it.
Shape exactly:
{
  "title": string,
  "description": string (1-2 sentences),
  "servings": number (integer, the base serving count you're writing quantities for),
  "prepTime": number (minutes),
  "cookTime": number (minutes),
  "difficulty": "easy" | "medium" | "hard",
  "tags": string[] (max 5, short lowercase tags like "vegetarian", "one-pan"),
  "ingredients": [
    { "name": string, "amount": number|null, "unit": string|null, "notes": string|null, "optional": boolean }
  ],
  "steps": [
    { "instruction": string, "timerMinutes": number|null }
  ],
  "swaps": [
    { "ingredientName": string, "suggestion": string, "reason": string }
  ],
  "nutrition": { "calories": number, "proteinG": number, "carbsG": number, "fatG": number }
}
Rules:
- "nutrition" is a rough PER-SERVING estimate (at the base "servings" count above), not a precise lab value. Give your best reasonable estimate rather than omitting it.
- "amount" is a plain number (use decimals like 0.5 for half), never a string, never a fraction like "1/2".
- Only set "unit" when a real cooking unit applies (cup, tbsp, tsp, g, oz, clove, etc). Use null for countable items like "2 eggs" (amount: 2, unit: null, name: "eggs").
- "swaps" should suggest realistic substitutes for 2-4 ingredients that commonly need swapping (allergens, less common items), not every ingredient.
- Steps should be concrete and ordered; include "timerMinutes" only for steps that involve waiting/cooking for a specific duration.`;

export function buildGeneratePrompt({ ingredientsText, dietaryNote }) {
  const system = `You are a precise recipe-writing engine embedded in an app. You do not chat. You only emit the JSON object described below, matching the schema exactly.

${SCHEMA_DESCRIPTION}`;

  const user = `Ingredients / pantry items available (free-form, may be messy):
"""
${ingredientsText}
"""
${dietaryNote ? `Dietary/preference constraints: ${dietaryNote}\n` : ""}
Write one realistic, cookable recipe using primarily these ingredients (a few common pantry staples like salt, oil, water are fine to assume). If the input is too sparse or nonsensical to cook from, still do your best with a simple recipe rather than refusing.`;

  return { system, user };
}

export function buildRefinePrompt({ currentRecipe, instruction }) {
  const system = `You are a precise recipe-editing engine embedded in an app. You are given the current recipe as JSON and an edit instruction. Return the FULL updated recipe as a single JSON object in the exact same schema, applying the requested change. Keep everything else as close to the original as sensibly possible.

${SCHEMA_DESCRIPTION}`;

  const user = `Current recipe JSON:
${JSON.stringify(currentRecipe)}

Edit instruction: "${instruction}"

Return the complete updated recipe JSON object.`;

  return { system, user };
}
