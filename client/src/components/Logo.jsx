export default function Logo({ size = 28, showWordmark = true, className = "" }) {
  return (
    <span className={`logo ${className}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="logo__mark"
        role="img"
        aria-label="Fridge to Recipe logo"
      >
        {/* fridge body */}
        <rect x="4" y="4" width="18" height="40" rx="4" stroke="currentColor" strokeWidth="2.4" />
        <line x1="4" y1="17" x2="22" y2="17" stroke="currentColor" strokeWidth="2.4" />
        <line x1="8" y1="9" x2="8" y2="13" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="8" y1="22" x2="8" y2="28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />

        {/* arrow */}
        <path d="M25 24 H33" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M30 20 L34.5 24 L30 28" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />

        {/* recipe card */}
        <rect x="37" y="6" width="8" height="10" rx="1.6" stroke="currentColor" strokeWidth="2" />
        <line x1="39" y1="9" x2="43" y2="9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        <line x1="39" y1="12" x2="42" y2="12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />

        {/* spoon + fork crossed, bottom right, standing in for "chef" */}
        <path d="M38 30 L44 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <path d="M44 30 L38 40" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        <ellipse cx="38.6" cy="30.6" rx="1.6" ry="2.2" transform="rotate(-35 38.6 30.6)" fill="currentColor" />
      </svg>
      {showWordmark && (
        <span className="logo__wordmark">
          <span className="logo__word">fridge</span>
          <span className="logo__arrow">→</span>
          <span className="logo__word logo__word--accent">recipe</span>
        </span>
      )}
    </span>
  );
}
