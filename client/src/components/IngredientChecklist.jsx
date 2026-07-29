import { useEffect, useRef, useState } from "react";
import { formatAmount, scaleAmount } from "../lib/fractions.js";
import { matchIngredientIcon } from "../lib/foodIconMatch.js";
import Sticker from "./Sticker.jsx";
import StickerIcon from "./StickerIcon.jsx";
import ParticleBurst from "./ParticleBurst.jsx";

export default function IngredientChecklist({ ingredients, baseServings, targetServings, checked, onToggle, swaps, onOpenSwap, hideChecked }) {
  const swapByName = new Map(swaps.map((s) => [s.ingredientName.toLowerCase(), s]));
  const visible = hideChecked ? ingredients.filter((ing) => !checked[ing.id]) : ingredients;

  const allChecked = ingredients.length > 0 && ingredients.every((ing) => checked[ing.id]);
  const wasAllChecked = useRef(allChecked);
  const [showBurst, setShowBurst] = useState(false);

  // Fire the flour-dust burst once, exactly on the false->true transition —
  // not on every render while already fully checked (e.g. re-renders from
  // servings changes) and not on initial mount if a saved session already
  // had everything checked.
  useEffect(() => {
    if (allChecked && !wasAllChecked.current) {
      setShowBurst(true);
      const t = setTimeout(() => setShowBurst(false), 700);
      wasAllChecked.current = allChecked;
      return () => clearTimeout(t);
    }
    wasAllChecked.current = allChecked;
  }, [allChecked]);

  if (hideChecked && visible.length === 0) {
    return <p className="checklist__all-done">Everything's checked off — you're set.</p>;
  }

  return (
    <div className="checklist-wrap">
      {showBurst && <ParticleBurst />}
      <ul className="checklist" aria-label="Ingredients">
        {visible.map((ing, index) => {
          const scaled = scaleAmount(ing.amount, baseServings, targetServings);
          const swap = swapByName.get(ing.name.toLowerCase());
          const isChecked = Boolean(checked[ing.id]);
          const iconKey = matchIngredientIcon(ing.name);
          return (
            <li
              key={ing.id}
              className={`checklist__item${isChecked ? " checklist__item--checked" : ""}`}
              style={{ "--stagger": index }}
            >
              <label className="checklist__label">
                <Sticker seed={ing.id} size={30} delay={index * 40} className="checklist__sticker">
                  <StickerIcon name={iconKey} />
                </Sticker>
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
    </div>
  );
}
