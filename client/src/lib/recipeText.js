export function recipeToText(recipe, servings) {
  const lines = [
    recipe.title,
    recipe.description,
    "",
    `Servings: ${servings}`,
    "",
    "Ingredients:",
    ...recipe.ingredients.map((i) => `- ${i.name}${i.amount ? ` — ${i.amount}${i.unit ? " " + i.unit : ""}` : ""}`),
    "",
    "Method:",
    ...recipe.steps.map((s, idx) => `${idx + 1}. ${s.instruction}`),
  ];
  return lines.join("\n");
}
