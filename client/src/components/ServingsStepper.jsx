import { useEffect, useRef, useState } from "react";

export default function ServingsStepper({ value, onChange, min = 1, max = 24 }) {
  const [bump, setBump] = useState(false);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setBump(true);
    const t = setTimeout(() => setBump(false), 220);
    return () => clearTimeout(t);
  }, [value]);

  return (
    <div className="servings-stepper" role="group" aria-label="Adjust servings">
      <button
        type="button"
        className="servings-stepper__btn"
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={value <= min}
        aria-label="Decrease servings"
      >
        −
      </button>
      <span className={`servings-stepper__value mono${bump ? " servings-stepper__value--bump" : ""}`} aria-live="polite">
        {value} {value === 1 ? "serving" : "servings"}
      </span>
      <button
        type="button"
        className="servings-stepper__btn"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        aria-label="Increase servings"
      >
        +
      </button>
    </div>
  );
}
