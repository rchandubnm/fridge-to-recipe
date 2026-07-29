import { useMemo, useState } from "react";
import ServingsStepper from "./ServingsStepper.jsx";
import IngredientChecklist from "./IngredientChecklist.jsx";
import StepsList from "./StepsList.jsx";
import SwapModal from "./SwapModal.jsx";
import RefineBar from "./RefineBar.jsx";
import NutritionChart from "./NutritionChart.jsx";
import ShareButton from "./ShareButton.jsx";
import Mascot from "./Mascot.jsx";
import ChefNote from "./ChefNote.jsx";

const DIFFICULTY_LABEL = { easy: "easy", medium: "medium", hard: "involved" };

export default function RecipeTicket({
  recipe,
  onRefine,
  refining,
  checked,
  onToggleIngredient,
  onToggleStep,
  servings,
  onServingsChange,
  onApplySwap,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  onBackToVariations,
}) {
  const [activeSwap, setActiveSwap] = useState(null);
  const [shoppingMode, setShoppingMode] = useState(false);

  const totalTime = (recipe.prepTime || 0) + (recipe.cookTime || 0);

  const allStepsDone = useMemo(
    () => recipe.steps.length > 0 && recipe.steps.every((s) => checked[s.id]),
    [recipe.steps, checked]
  );

  return (
    <div className="ticket grain">
      <div className="ticket__torn" aria-hidden="true" />
      <div className="ticket__body">
        {allStepsDone && (
          <div className="completion-banner" role="status">
            <Mascot pose="cheer" size={56} />
            <span className="completion-stamp">order complete</span>
          </div>
        )}

        <div className="ticket__masthead mono">
          <span>
            ORDER #{recipe.title.length}
            {String(recipe.ingredients.length).padStart(2, "0")}
          </span>
          <div className="ticket__masthead-actions">
            {(canUndo || canRedo) && (
              <>
                <button type="button" className="ticket__version-btn" onClick={onUndo} disabled={!canUndo} aria-label="Undo last change">
                  ↶
                </button>
                <button type="button" className="ticket__version-btn" onClick={onRedo} disabled={!canRedo} aria-label="Redo change">
                  ↷
                </button>
              </>
            )}
            <span>{new Date().toLocaleDateString(undefined, { month: "2-digit", day: "2-digit", year: "2-digit" })}</span>
          </div>
        </div>

        <h2 className="ticket__title">{recipe.title}</h2>
        {onBackToVariations && (
          <button type="button" className="ticket__back-link" onClick={onBackToVariations}>
            ← see the other options
          </button>
        )}
        <p className="ticket__description">{recipe.description}</p>
        <ChefNote note={recipe.chefNote} />

        <div className="ticket__meta">
          {totalTime > 0 && <span className="badge">⏱ {totalTime} min</span>}
          {recipe.difficulty && <span className="badge badge--butter">{DIFFICULTY_LABEL[recipe.difficulty] || recipe.difficulty}</span>}
          {recipe.tags.map((tag) => (
            <span className="badge badge--herb" key={tag}>
              {tag}
            </span>
          ))}
        </div>

        {recipe.nutrition && (
          <>
            <div className="ticket__divider" aria-hidden="true" />
            <NutritionChart nutrition={recipe.nutrition} baseServings={recipe.servings} targetServings={servings} />
          </>
        )}

        <div className="ticket__divider" aria-hidden="true" />

        <div className="ticket__section-head">
          <h3>Ingredients</h3>
          <div className="ticket__ingredient-controls">
            <button
              type="button"
              className={`chip chip--toggle${shoppingMode ? " chip--active" : ""}`}
              onClick={() => setShoppingMode((v) => !v)}
              aria-pressed={shoppingMode}
            >
              {shoppingMode ? "showing: still need" : "shopping list"}
            </button>
            <ServingsStepper value={servings} onChange={onServingsChange} />
          </div>
        </div>
        <IngredientChecklist
          ingredients={recipe.ingredients}
          baseServings={recipe.servings}
          targetServings={servings}
          checked={checked}
          onToggle={onToggleIngredient}
          swaps={recipe.swaps}
          onOpenSwap={setActiveSwap}
          hideChecked={shoppingMode}
        />

        <div className="ticket__divider" aria-hidden="true" />

        <h3>Method</h3>
        <StepsList steps={recipe.steps} checked={checked} onToggle={onToggleStep} />

        <div className="ticket__divider" aria-hidden="true" />

        <RefineBar onRefine={onRefine} disabled={refining} />

        <div className="ticket__footer-actions">
          <ShareButton recipe={recipe} servings={servings} />
        </div>

        <div className="ticket__barcode" aria-hidden="true">
          {Array.from({ length: 46 }).map((_, i) => (
            <span key={i} style={{ width: (i * 7) % 3 === 0 ? 3 : 1 }} />
          ))}
        </div>
      </div>

      <SwapModal
        swap={activeSwap}
        onClose={() => setActiveSwap(null)}
        onApply={(swap) => {
          setActiveSwap(null);
          onApplySwap(swap);
        }}
      />
    </div>
  );
}
