import { useEffect, useRef } from "react";

export default function SwapModal({ swap, onApply, onClose }) {
  const closeBtnRef = useRef(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!swap) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="swap-title" onClick={(e) => e.stopPropagation()}>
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
