import { useEffect, useRef } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap.js";

export default function SwapModal({ swap, onApply, onClose }) {
  const closeBtnRef = useRef(null);
  const previouslyFocusedRef = useRef(null);
  const modalRef = useRef(null);

  useFocusTrap(modalRef, Boolean(swap));

  // Keyed on `swap` itself, not `onClose` — this component never actually
  // unmounts (it just renders null when there's no swap), so hooks run on
  // every parent re-render regardless. Depending on `onClose` (a new
  // closure identity every render) meant this effect re-fired — and
  // re-stole focus back to the close button — on ANY unrelated re-render
  // while the modal happened to be open, not just when it first opened.
  // `swap` only changes identity when a genuinely different swap opens.
  useEffect(() => {
    if (!swap) return undefined;

    previouslyFocusedRef.current = document.activeElement;
    closeBtnRef.current?.focus();

    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("keydown", onKey);
      // Return focus to whatever triggered the modal (the swap ↻ button)
      // rather than letting it fall back to <body> when the button is
      // removed from the DOM — a common, easy-to-miss a11y regression.
      previouslyFocusedRef.current?.focus?.();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [swap]);

  if (!swap) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="swap-title" onClick={(e) => e.stopPropagation()}>
        <span className="swap-btn__stamp">SUB</span>
        <h3 id="swap-title">
          Swap {swap.ingredientName} for {swap.suggestion}
        </h3>
        {swap.reason && <p className="modal__reason">{swap.reason}</p>}
        <div className="modal__actions">
          <button type="button" className="btn btn--ghost" ref={closeBtnRef} onClick={onClose}>
            Keep as is
          </button>
          <button type="button" className="btn btn--primary" onClick={() => onApply(swap)}>
            Apply swap
          </button>
        </div>
      </div>
    </div>
  );
}
