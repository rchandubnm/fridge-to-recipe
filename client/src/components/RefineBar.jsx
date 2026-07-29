import { useRef } from "react";

const SUGGESTIONS = ["Make it vegetarian", "Cut the cook time", "Make it spicier", "Simplify to fewer steps"];

export default function RefineBar({ onRefine, disabled }) {
  const inputRef = useRef(null);

  function submit(e) {
    e.preventDefault();
    const value = inputRef.current.value.trim();
    if (!value) return;
    onRefine(value);
    inputRef.current.value = "";
  }

  return (
    <div className="refine-bar">
      <p className="refine-bar__label" id="refine-bar-label">
        Want it different? Ask for a change without starting over.
      </p>
      <form onSubmit={submit} className="refine-bar__form">
        <input
          ref={inputRef}
          id="refine-input"
          type="text"
          className="refine-bar__input"
          placeholder="e.g. swap the chicken for tofu"
          aria-labelledby="refine-bar-label"
          disabled={disabled}
        />
        <button type="submit" className="btn btn--primary" disabled={disabled}>
          Update
        </button>
      </form>
      <div className="refine-bar__chips">
        {SUGGESTIONS.map((s) => (
          <button key={s} type="button" className="chip" disabled={disabled} onClick={() => onRefine(s)}>
            {s}
          </button>
        ))}
      </div>
    </div>
  );
}
