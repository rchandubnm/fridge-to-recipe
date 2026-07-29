import { useEffect, useRef } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap.js";

const SHORTCUTS = [
  ["g", "Focus the ingredients input"],
  ["/", "Focus the refine-recipe input"],
  ["⌘/Ctrl + Enter", "Submit the ingredients form"],
  ["⌘/Ctrl + Z", "Undo last refinement"],
  ["⌘/Ctrl + Shift + Z", "Redo refinement"],
  ["h", "Toggle recipe history"],
  ["Esc", "Close any open dialog"],
  ["?", "Toggle this shortcuts panel"],
];

export default function ShortcutsModal({ onClose }) {
  const closeBtnRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const modalRef = useRef(null);

  useFocusTrap(modalRef, true);

  useEffect(() => {
    previouslyFocusedRef.current = document.activeElement;
    closeBtnRef.current?.focus();
    return () => {
      previouslyFocusedRef.current?.focus?.();
    };
  }, []);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal--shortcuts" ref={modalRef} role="dialog" aria-modal="true" aria-label="Keyboard shortcuts" onClick={(e) => e.stopPropagation()}>
        <h3>Keyboard shortcuts</h3>
        <dl className="shortcuts-list">
          {SHORTCUTS.map(([key, desc]) => (
            <div className="shortcuts-list__row" key={key}>
              <dt className="mono">{key}</dt>
              <dd>{desc}</dd>
            </div>
          ))}
        </dl>
        <button type="button" className="btn btn--primary" ref={closeBtnRef} onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}
