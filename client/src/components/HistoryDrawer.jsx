import { useEffect, useRef } from "react";
import { useFocusTrap } from "../hooks/useFocusTrap.js";

export default function HistoryDrawer({ sessions, open, onClose, onSelect, onDelete }) {
  const drawerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const previouslyFocusedRef = useRef(null);

  useFocusTrap(drawerRef, open);

  // This component never unmounts — it's always rendered, just toggled
  // off-screen via CSS transform — so focus handling has to key off the
  // `open` prop transitioning, not mount/unmount timing.
  useEffect(() => {
    if (open) {
      previouslyFocusedRef.current = document.activeElement;
      closeBtnRef.current?.focus();
    } else {
      previouslyFocusedRef.current?.focus?.();
    }
  }, [open]);

  return (
    <>
      <div className={`history-overlay${open ? " history-overlay--open" : ""}`} onClick={onClose} aria-hidden="true" />
      <aside
        className={`history-drawer${open ? " history-drawer--open" : ""}`}
        aria-label="Recipe history"
        ref={drawerRef}
        // `inert` (not just aria-hidden) when closed: aria-hidden alone
        // hides the drawer from screen readers but does NOT remove its
        // buttons from keyboard Tab order, since it's only translated
        // off-screen via CSS, not unmounted. A keyboard user could
        // otherwise still tab into an invisible, "closed" drawer.
        inert={open ? undefined : ""}
      >
        <div className="history-drawer__header">
          <h2>Past tickets</h2>
          <button type="button" className="btn btn--ghost" ref={closeBtnRef} onClick={onClose} aria-label="Close history">
            ✕
          </button>
        </div>
        {sessions.length === 0 ? (
          <p className="history-drawer__empty">Recipes you generate will be saved here for this browser.</p>
        ) : (
          <ul className="history-drawer__list">
            {sessions.map((s) => (
              <li key={s.id} className="history-drawer__item">
                <button type="button" className="history-drawer__select" onClick={() => onSelect(s)}>
                  <span className="history-drawer__title">{s.recipe.title}</span>
                  <span className="history-drawer__meta mono">
                    {new Date(s.savedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                  </span>
                </button>
                <button type="button" className="history-drawer__delete" onClick={() => onDelete(s.id)} aria-label={`Delete ${s.recipe.title}`}>
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </aside>
    </>
  );
}
