import { useRef, useState } from "react";
import PhotoIngredientPicker from "./PhotoIngredientPicker.jsx";
import Sticker from "./Sticker.jsx";
import StickerIcon from "./StickerIcon.jsx";
import { matchIngredientIcon } from "../lib/foodIconMatch.js";

export default function IngredientInput({ onSubmit, disabled, initialIngredients = "", initialNote = "" }) {
  const ingredientsRef = useRef(null);
  const noteRef = useRef(null);
  const [photoIngredients, setPhotoIngredients] = useState([]);

  function handleDetected(names) {
    setPhotoIngredients((prev) => {
      const seen = new Set(prev.map((n) => n.toLowerCase()));
      const merged = [...prev];
      for (const name of names) {
        if (!seen.has(name.toLowerCase())) {
          seen.add(name.toLowerCase());
          merged.push(name);
        }
      }
      return merged;
    });
  }

  function removePhotoIngredient(name) {
    setPhotoIngredients((prev) => prev.filter((n) => n !== name));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const typed = ingredientsRef.current.value.trim();
    const combined = [typed, photoIngredients.join(", ")].filter(Boolean).join(", ");
    if (!combined) {
      ingredientsRef.current.focus();
      return;
    }
    onSubmit(combined, noteRef.current.value.trim());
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
        <p className="order-pad__sub">List what you've got, or snap a photo — loosely is fine, commas or a messy paragraph both work.</p>
      </div>

      <PhotoIngredientPicker onDetected={handleDetected} disabled={disabled} />

      {photoIngredients.length > 0 && (
        <div className="detected-chips">
          <span className="detected-chips__label mono">detected from photo</span>
          <ul className="detected-chips__list">
            {photoIngredients.map((name) => (
              <li key={name} className="detected-chip">
                <Sticker seed={name} size={22} className="detected-chip__sticker">
                  <StickerIcon name={matchIngredientIcon(name)} />
                </Sticker>
                <span>{name}</span>
                <button type="button" onClick={() => removePhotoIngredient(name)} aria-label={`Remove ${name}`}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <label className="order-pad__label" htmlFor="ingredients">
        Anything else on hand?
      </label>
      <textarea
        id="ingredients"
        ref={ingredientsRef}
        className="order-pad__textarea mono"
        placeholder={"e.g.\nhalf a red onion\n2 chicken breasts\ncan of chickpeas\nspinach, going a bit soft\nrice, garlic, olive oil"}
        rows={6}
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
