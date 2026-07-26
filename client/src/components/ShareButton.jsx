import { recipeToText } from "../lib/recipeText.js";
import { showToast } from "../lib/toast.js";

export default function ShareButton({ recipe, servings }) {
  async function handleShare() {
    const text = recipeToText(recipe, servings);
    if (navigator.share) {
      try {
        await navigator.share({ title: recipe.title, text });
        return;
      } catch {
        // user cancelled the native share sheet, or it's unsupported for this
        // content — fall through to clipboard rather than doing nothing
      }
    }
    try {
      await navigator.clipboard.writeText(text);
      showToast("Recipe copied to clipboard");
    } catch {
      showToast("Couldn't copy — try selecting the text manually", { tone: "error" });
    }
  }

  return (
    <button type="button" className="btn btn--ghost ticket__share" onClick={handleShare}>
      Share / copy
    </button>
  );
}
