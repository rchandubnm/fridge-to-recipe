// Deterministic pseudo-random tilt from a seed, so the same ingredient/step
// always tilts the same way (no layout jitter on re-render) but different
// items in a list don't all lean the same direction like a grid.
function tiltFor(seed) {
  const n = typeof seed === "number" ? seed : String(seed).split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const angles = [-7, -4, 3, 6, -3, 5, -6, 4];
  return angles[n % angles.length];
}

export default function Sticker({ children, seed = 0, size = 40, delay = 0, className = "" }) {
  const tilt = tiltFor(seed);
  return (
    <span
      className={`sticker ${className}`}
      style={{
        width: size,
        height: size,
        "--tilt": `${tilt}deg`,
        "--sticker-delay": `${delay}ms`,
      }}
    >
      {children}
    </span>
  );
}
