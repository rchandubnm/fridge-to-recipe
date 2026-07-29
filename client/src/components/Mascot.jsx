const OUTLINE = "#2b2118";

// One character, four moods. Reused across empty/loading/error/celebration
// states instead of unrelated decorative art per screen — consistency is
// what makes a character read as designed rather than generated per-view.
function Face({ pose }) {
  switch (pose) {
    case "thinking":
      return (
        <>
          <circle cx="27" cy="46" r="2.4" fill={OUTLINE} />
          <circle cx="37" cy="44" r="2.4" fill={OUTLINE} />
          <path d="M28 54 Q32 52 36 54" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" fill="none" />
        </>
      );
    case "oops":
      return (
        <>
          <path d="M24 44 L30 48 M30 44 L24 48" stroke={OUTLINE} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M34 44 L40 48 M40 44 L34 48" stroke={OUTLINE} strokeWidth={2.2} strokeLinecap="round" />
          <path d="M27 56 Q32 51 37 56" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" fill="none" />
        </>
      );
    case "cheer":
      return (
        <>
          <path d="M24 45 Q27 41 30 45" stroke={OUTLINE} strokeWidth={2.2} strokeLinecap="round" fill="none" />
          <path d="M34 45 Q37 41 40 45" stroke={OUTLINE} strokeWidth={2.2} strokeLinecap="round" fill="none" />
          <path d="M25 52 Q32 60 39 52" stroke={OUTLINE} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        </>
      );
    default: // idle
      return (
        <>
          <circle cx="27" cy="46" r="2.4" fill={OUTLINE} />
          <circle cx="37" cy="46" r="2.4" fill={OUTLINE} />
          <path d="M27 53 Q32 58 37 53" stroke={OUTLINE} strokeWidth={2.2} strokeLinecap="round" fill="none" />
        </>
      );
  }
}

function Arms({ pose }) {
  switch (pose) {
    case "thinking":
      return <path d="M22 58 Q14 54 16 44 M42 58 Q34 66 30 56" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" fill="none" />;
    case "oops":
      return <path d="M20 62 Q16 68 12 66 M44 62 Q48 68 52 66" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" fill="none" />;
    case "cheer":
      return <path d="M20 58 Q10 44 8 32 M44 58 Q54 44 56 32" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" fill="none" />;
    default: // idle — one arm raised in a wave
      return <path d="M22 60 Q16 66 12 64 M42 60 Q50 50 48 38" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" fill="none" />;
  }
}

export default function Mascot({ pose = "idle", size = 88, className = "" }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 84"
      className={`mascot mascot--${pose} ${className}`}
      role="img"
      aria-label="Fridge to Recipe's kitchen spoon mascot"
    >
      {/* handle */}
      <rect x="27" y="0" width="10" height="34" rx="5" fill="#c99a5b" stroke={OUTLINE} strokeWidth={2.2} />
      {/* bowl of the spoon (head) */}
      <ellipse cx="32" cy="48" rx="22" ry="20" fill="#e8c583" stroke={OUTLINE} strokeWidth={2.4} />
      {/* chef hat */}
      <path
        d="M18 26 Q16 12 32 12 Q48 12 46 26 Q46 30 42 30 L22 30 Q18 30 18 26Z"
        fill="#fdfaf3"
        stroke={OUTLINE}
        strokeWidth={2.2}
      />
      <rect x="20" y="28" width="24" height="6" rx="2" fill="#fdfaf3" stroke={OUTLINE} strokeWidth={2.2} />
      <Arms pose={pose} />
      <Face pose={pose} />
      {pose === "oops" && <path d="M46 40 Q50 36 48 32" stroke="#7fb7c9" strokeWidth={2} strokeLinecap="round" fill="none" />}
      {pose === "thinking" && (
        <g>
          <circle cx="50" cy="18" r="2.2" fill="none" stroke={OUTLINE} strokeWidth={1.6} />
          <circle cx="55" cy="12" r="3" fill="none" stroke={OUTLINE} strokeWidth={1.6} />
          <text x="52.5" y="15.5" fontSize="6" fill={OUTLINE} textAnchor="middle" fontFamily="serif">
            ?
          </text>
        </g>
      )}
    </svg>
  );
}
