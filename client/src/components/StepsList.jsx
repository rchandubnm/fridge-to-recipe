import { matchActionIcon } from "../lib/actionIconMatch.js";
import Sticker from "./Sticker.jsx";
import StickerIcon from "./StickerIcon.jsx";

export default function StepsList({ steps, checked, onToggle }) {
  return (
    <ol className="process" aria-label="Cooking steps">
      {steps.map((step, i) => {
        const isChecked = Boolean(checked[step.id]);
        const iconKey = matchActionIcon(step.instruction);
        return (
          <li key={step.id} className="process__item" style={{ "--stagger": i }}>
            <button
              type="button"
              className={`process-card${isChecked ? " process-card--done" : ""}`}
              onClick={() => onToggle(step.id)}
              aria-pressed={isChecked}
            >
              <span className="process-card__index mono">{String(i + 1).padStart(2, "0")}</span>
              <Sticker seed={step.id} size={52} delay={i * 70} className="sticker--interactive process-card__sticker">
                <StickerIcon name={iconKey} />
              </Sticker>
              {isChecked && (
                <span className="process-card__done-badge" aria-hidden="true">
                  ✓
                </span>
              )}
              <p className="process-card__text">{step.instruction}</p>
              {step.timerMinutes && <span className="process-card__timer mono">⏱ {step.timerMinutes} min</span>}
            </button>
            {i < steps.length - 1 && <span className="process__connector" aria-hidden="true" />}
          </li>
        );
      })}
    </ol>
  );
}
