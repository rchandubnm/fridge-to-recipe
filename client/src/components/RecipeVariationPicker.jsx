const DIFFICULTY_LABEL = { easy: "easy", medium: "medium", hard: "involved" };

export default function RecipeVariationPicker({ variations, onSelect }) {
  return (
    <div className="variation-picker">
      <div className="variation-picker__head">
        <span className="variation-picker__eyebrow mono">3 ways to cook this</span>
        <h2>Pick a direction</h2>
        <p>Same ingredients, three different dishes. Choose one to see the full recipe — you can still ask for changes afterward.</p>
      </div>

      <div className="variation-picker__grid">
        {variations.map((v, i) => {
          const totalTime = (v.prepTime || 0) + (v.cookTime || 0);
          return (
            <button type="button" key={i} className="variation-card" onClick={() => onSelect(v)} style={{ "--stagger": i }}>
              <span className="variation-card__cuisine mono">{v.cuisine || "recipe"}</span>
              <h3>{v.title}</h3>
              <p>{v.description}</p>
              <div className="variation-card__meta">
                {totalTime > 0 && <span className="badge">⏱ {totalTime} min</span>}
                {v.difficulty && <span className="badge badge--butter">{DIFFICULTY_LABEL[v.difficulty] || v.difficulty}</span>}
              </div>
              <div className="variation-card__tags">
                {v.tags.slice(0, 3).map((tag) => (
                  <span className="badge badge--herb" key={tag}>
                    {tag}
                  </span>
                ))}
              </div>
              <span className="variation-card__cta">Cook this one →</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
