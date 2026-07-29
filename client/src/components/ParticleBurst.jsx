// Deterministic spread so the burst looks the same shape every time
// (no layout-shifting randomness) while still reading as organic.
const PARTICLES = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * 360 + (i % 2 === 0 ? 8 : -8);
  const distance = 28 + ((i * 7) % 18);
  return { angle, distance, delay: (i % 4) * 15, size: 4 + (i % 3) };
});

export default function ParticleBurst() {
  return (
    <span className="particle-burst" aria-hidden="true">
      {PARTICLES.map((p, i) => {
        const rad = (p.angle * Math.PI) / 180;
        const x = Math.cos(rad) * p.distance;
        const y = Math.sin(rad) * p.distance;
        return (
          <span
            key={i}
            className="particle-burst__dot"
            style={{
              width: p.size,
              height: p.size,
              animationDelay: `${p.delay}ms`,
              "--dx": `${x}px`,
              "--dy": `${y}px`,
            }}
          />
        );
      })}
    </span>
  );
}
