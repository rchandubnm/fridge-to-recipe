const SHIMMER_ROWS = [
  { width: "62%", height: 22 },
  { width: "88%", height: 13 },
  { width: "40%", height: 13 },
  { width: "70%", height: 13 },
];

export default function LoadingTicket({ streamedText, onCancel }) {
  // The raw stream is JSON-in-progress; showing it verbatim would be noisy,
  // so surface a trimmed, human-looking slice as a "printing" effect
  // instead of the literal braces/quotes.
  const preview = streamedText
    .replace(/[{}[\]"]/g, "")
    .replace(/,\s*/g, "  ·  ")
    .slice(-320);

  const hasContent = preview.trim().length > 0;

  return (
    <div className="ticket ticket--loading">
      <div className="ticket__torn" aria-hidden="true" />
      <div className="ticket__body">
        <div className="loading-stamp">
          <span className="loading-stamp__dot" />
          <span className="loading-stamp__dot" />
          <span className="loading-stamp__dot" />
          <span>printing your ticket…</span>
        </div>

        {!hasContent ? (
          <div className="shimmer-block" aria-hidden="true">
            {SHIMMER_ROWS.map((row, i) => (
              <div
                key={i}
                className="shimmer-row"
                style={{ width: row.width, height: row.height, animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </div>
        ) : (
          <p className="mono loading-preview" aria-live="polite">
            {preview}
          </p>
        )}

        <button type="button" className="btn btn--ghost" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </div>
  );
}
