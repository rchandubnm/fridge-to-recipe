export default function StepsList({ steps, checked, onToggle }) {
  return (
    <ol className="steps" aria-label="Steps">
      {steps.map((step, i) => {
        const isChecked = Boolean(checked[step.id]);
        return (
          <li
            key={step.id}
            className={`steps__item${isChecked ? " steps__item--checked" : ""}`}
            style={{ "--stagger": i }}
          >
            <button
              type="button"
              className="steps__marker"
              onClick={() => onToggle(step.id)}
              aria-pressed={isChecked}
              aria-label={isChecked ? `Mark step ${i + 1} incomplete` : `Mark step ${i + 1} complete`}
            >
              {isChecked ? "✓" : i + 1}
            </button>
            <div className="steps__content">
              <p>{step.instruction}</p>
              {step.timerMinutes && <span className="steps__timer mono">⏱ {step.timerMinutes} min</span>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
