import { formatAmount, scaleAmount } from "../lib/fractions.js";

export default function IngredientChecklist({ ingredients, baseServings, targetServings, checked, onToggle, swaps, onOpenSwap, hideChecked }) {
  const swapByName = new Map(swaps.map((s) => [s.ingredientName.toLowerCase(), s]));
  const visible = hideChecked ? ingredients.filter((ing) => !checked[ing.id]) : ingredients;

  if (hideChecked && visible.length === 0) {
    return <p className="checklist__all-done">Everything's checked off — you're set. 🛒</p>;
  }

  return (
    <ul className="checklist" aria-label="Ingredients">
      {visible.map((ing, index) => {
        const scaled = scaleAmount(ing.amount, baseServings, targetServings);
        const swap = swapByName.get(ing.name.toLowerCase());
        const isChecked = Boolean(checked[ing.id]);
        return (
          <li
            key={ing.id}
            className={`checklist__item${isChecked ? " checklist__item--checked" : ""}`}
            style={{ "--stagger": index }}
          >
            <label className="checklist__label">
              <input type="checkbox" checked={isChecked} onChange={() => onToggle(ing.id)} />
              <span className="checklist__qty mono">
                {scaled !== null ? formatAmount(scaled) : ""}
                {ing.unit ? ` ${ing.unit}` : ""}
              </span>
              <span className="checklist__name">
                {ing.name}
                {ing.optional && <span className="checklist__optional"> (optional)</span>}
                {ing.notes && <span className="checklist__notes"> — {ing.notes}</span>}
              </span>
            </label>
            {swap && (
              <button type="button" className="swap-btn" onClick={() => onOpenSwap(swap)} aria-label={`Suggest swap for ${ing.name}`}>
                swap ↻
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
