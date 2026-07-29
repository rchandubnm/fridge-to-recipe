// Deliberately restrained: no gradient "aurora" blobs (that's a generic
// AI-generated-hero pattern unrelated to this app's subject). The only
// ambient motion here is steam — because this is a cooking app, rising
// steam from a stove is the one atmospheric detail that's actually
// grounded in the brief rather than decorative filler.
export default function AnimatedBackground() {
  return (
    <div className="ambient-bg" aria-hidden="true">
      <span className="ambient-bg__glow" />
      <span className="ambient-bg__steam ambient-bg__steam--1" />
      <span className="ambient-bg__steam ambient-bg__steam--2" />
      <span className="ambient-bg__steam ambient-bg__steam--3" />
    </div>
  );
}
