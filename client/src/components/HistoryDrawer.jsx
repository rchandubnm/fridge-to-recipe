export default function HistoryDrawer({ sessions, open, onClose, onSelect, onDelete }) {
  return (
    <>
      <div className={`history-overlay${open ? " history-overlay--open" : ""}`} onClick={onClose} aria-hidden={!open} />
      <aside className={`history-drawer${open ? " history-drawer--open" : ""}`} aria-label="Recipe history" aria-hidden={!open}>
        <div className="history-drawer__header">
          <h2>Past tickets</h2>
          <button type="button" className="btn btn--ghost" onClick={onClose} aria-label="Close history">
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
