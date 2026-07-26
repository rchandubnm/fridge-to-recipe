import { useRef } from "react";

export default function IngredientInput({ onSubmit, disabled, initialIngredients = "", initialNote = "" }) {
  const ingredientsRef = useRef(null);
  const noteRef = useRef(null);

  function handleSubmit(e) {
    e.preventDefault();
    const text = ingredientsRef.current.value.trim();
    if (!text) {
      ingredientsRef.current.focus();
      return;
    }
    onSubmit(text, noteRef.current.value.trim());
  }

  function handleKeyDown(e) {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      handleSubmit(e);
    }
  }

  return (
    <form className="order-pad grain" onSubmit={handleSubmit}>
      <div className="order-pad__header">
        <span className="order-pad__eyebrow">what's in the fridge</span>
        <h1>Fridge → Recipe</h1>
        <p className="order-pad__sub">List what you've got. Loosely is fine — commas, line breaks, or a messy paragraph all work.</p>
      </div>

      <label className="order-pad__label" htmlFor="ingredients">
        Ingredients on hand
      </label>
      <textarea
        id="ingredients"
        ref={ingredientsRef}
        className="order-pad__textarea mono"
        placeholder={"e.g.\nhalf a red onion\n2 chicken breasts\ncan of chickpeas\nspinach, going a bit soft\nrice, garlic, olive oil"}
        rows={7}
        defaultValue={initialIngredients}
        disabled={disabled}
        onKeyDown={handleKeyDown}
      />

      <label className="order-pad__label" htmlFor="dietary">
        Preferences <span className="order-pad__optional">(optional)</span>
      </label>
      <input
        id="dietary"
        ref={noteRef}
        className="order-pad__input"
        type="text"
        placeholder="vegetarian, under 30 minutes, no dairy…"
        defaultValue={initialNote}
        disabled={disabled}
      />

      <button type="submit" className="btn btn--primary order-pad__submit" disabled={disabled}>
        {disabled ? "Cooking something up…" : "Get a recipe"}
      </button>
      <p className="order-pad__hint mono">⌘ / Ctrl + Enter to submit</p>
    </form>
  );
}
