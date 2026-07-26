import { scaleAmount } from "../lib/fractions.js";

const MACROS = [
  { key: "proteinG", label: "protein", color: "var(--herb)", caloriesPerGram: 4 },
  { key: "carbsG", label: "carbs", color: "var(--butter)", caloriesPerGram: 4 },
  { key: "fatG", label: "fat", color: "var(--paprika)", caloriesPerGram: 9 },
];

export default function NutritionChart({ nutrition, baseServings, targetServings }) {
  if (!nutrition) return null;

  const scale = (v) => Math.round(scaleAmount(v, baseServings, targetServings) ?? v);
  const calories = scale(nutrition.calories);
  const grams = MACROS.map((m) => ({ ...m, grams: scale(nutrition[m.key]) }));
  const totalGrams = grams.reduce((sum, m) => sum + m.grams, 0) || 1;

  return (
    <div className="nutrition">
      <div className="nutrition__headline">
        <span className="nutrition__calories mono">{calories}</span>
        <span className="nutrition__calories-label">
          calories / serving
          <br />
          <span className="nutrition__note">rough estimate, not lab-measured</span>
        </span>
      </div>

      <div className="nutrition__bar" role="img" aria-label={grams.map((m) => `${m.label} ${m.grams} grams`).join(", ")}>
        {grams.map((m) => (
          <div
            key={m.key}
            className="nutrition__bar-segment"
            style={{ width: `${(m.grams / totalGrams) * 100}%`, background: m.color }}
          />
        ))}
      </div>

      <div className="nutrition__legend">
        {grams.map((m) => (
          <div className="nutrition__legend-item" key={m.key}>
            <span className="nutrition__legend-dot" style={{ background: m.color }} />
            <span className="mono">{m.grams}g</span>
            <span>{m.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
