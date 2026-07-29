const OUTLINE = "#2b2118";
const OUTLINE_W = 2.5;

// Simple two-dot-eyes + curved-smile face, reused across rounded food icons
// for that kawaii-sticker personality. Positioned via cx/cy so it can sit
// on differently-shaped bodies.
function Face({ cx = 32, cy = 34, spread = 7, size = 2.6 }) {
  return (
    <g>
      <circle cx={cx - spread} cy={cy} r={size} fill={OUTLINE} />
      <circle cx={cx + spread} cy={cy} r={size} fill={OUTLINE} />
      <path
        d={`M ${cx - spread + 1} ${cy + size + 3} Q ${cx} ${cy + size + 7} ${cx + spread - 1} ${cy + size + 3}`}
        stroke={OUTLINE}
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </g>
  );
}

const ICONS = {
  egg: (
    <>
      <ellipse cx="32" cy="36" rx="18" ry="22" fill="#fff8ec" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <ellipse cx="32" cy="40" rx="9" ry="8" fill="#f0a93f" stroke={OUTLINE} strokeWidth={2} />
      <Face cx={32} cy={20} spread={5} size={2} />
    </>
  ),
  tomato: (
    <>
      <circle cx="32" cy="36" r="20" fill="#e0503a" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M24 18 Q32 8 40 18 Q34 14 32 20 Q30 14 24 18Z" fill="#5c9a5a" stroke={OUTLINE} strokeWidth={2} />
      <ellipse cx="24" cy="28" rx="4" ry="3" fill="#f2857a" opacity="0.7" />
      <Face cx={32} cy={38} />
    </>
  ),
  onion: (
    <>
      <path d="M14 38 Q14 16 32 12 Q50 16 50 38 Q50 54 32 56 Q14 54 14 38Z" fill="#e9d3ea" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M28 12 Q32 4 36 12" fill="none" stroke="#6a8f57" strokeWidth={3} strokeLinecap="round" />
      <path d="M20 22 Q32 30 44 22" fill="none" stroke={OUTLINE} strokeWidth={1.5} opacity="0.4" />
      <Face cx={32} cy={38} />
    </>
  ),
  garlic: (
    <>
      <path d="M32 10 C20 14 18 26 18 36 C18 48 24 56 32 56 C40 56 46 48 46 36 C46 26 44 14 32 10Z" fill="#fdf7ea" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M32 12 L32 54 M22 24 Q32 30 42 24" stroke={OUTLINE} strokeWidth={1.4} opacity="0.35" fill="none" />
      <path d="M30 6 Q32 2 34 6 L33 12 L31 12Z" fill="#c9b98a" stroke={OUTLINE} strokeWidth={1.5} />
      <Face cx={32} cy={40} spread={6} />
    </>
  ),
  potato: (
    <>
      <ellipse cx="32" cy="34" rx="20" ry="16" fill="#c99a5b" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="22" cy="30" r="1.8" fill={OUTLINE} opacity="0.5" />
      <circle cx="40" cy="38" r="1.8" fill={OUTLINE} opacity="0.5" />
      <circle cx="30" cy="42" r="1.8" fill={OUTLINE} opacity="0.5" />
      <Face cx={32} cy={34} />
    </>
  ),
  carrot: (
    <>
      <path d="M22 20 Q32 40 30 54 L36 54 Q38 40 42 20Z" fill="#ef8c3c" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M26 12 Q32 2 32 14 Q34 4 38 14" fill="none" stroke="#5c9a5a" strokeWidth={3} strokeLinecap="round" />
      <Face cx={32} cy={30} spread={4} size={2} />
    </>
  ),
  mushroom: (
    <>
      <path d="M14 30 Q14 14 32 14 Q50 14 50 30 Z" fill="#c15c3f" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="24" y="29" width="16" height="24" rx="6" fill="#fdf3e4" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="22" cy="23" r="2" fill="#e08a68" />
      <circle cx="38" cy="20" r="1.6" fill="#e08a68" />
      <Face cx={32} cy={40} spread={5} />
    </>
  ),
  pepper: (
    <>
      <path d="M22 24 C18 34 20 52 32 54 C44 52 46 34 42 24 C38 30 26 30 22 24Z" fill="#dd4b3e" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M30 12 Q32 20 30 24 M34 12 Q33 20 34 24" stroke="#5c9a5a" strokeWidth={3} strokeLinecap="round" />
      <Face cx={32} cy={38} />
    </>
  ),
  chicken: (
    <>
      <path d="M20 40 Q16 24 32 20 Q48 24 44 40 Q42 52 32 54 Q22 52 20 40Z" fill="#f2e2c4" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M30 46 L26 56 M34 46 L38 56" stroke={OUTLINE} strokeWidth={2} strokeLinecap="round" />
      <Face cx={32} cy={36} />
    </>
  ),
  fish: (
    <>
      <path d="M14 34 Q26 20 42 26 L50 20 L48 34 L50 48 L42 42 Q26 48 14 34Z" fill="#7fb7c9" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="24" cy="30" r="2.2" fill={OUTLINE} />
      <path d="M32 30 Q36 34 32 38" fill="none" stroke={OUTLINE} strokeWidth={1.5} opacity="0.5" />
    </>
  ),
  meat: (
    <>
      <path d="M18 26 Q14 18 24 16 Q40 12 46 24 Q50 34 42 42 L34 50 Q28 54 22 48 Q14 42 18 26Z" fill="#d1685a" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="30" cy="26" r="6" fill="#f3e2c8" stroke={OUTLINE} strokeWidth={1.6} />
    </>
  ),
  rice: (
    <>
      <path d="M16 40 Q16 50 32 50 Q48 50 48 40 L46 26 L18 26Z" fill="#fdf7ea" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <ellipse cx="32" cy="26" rx="16" ry="6" fill="#fff" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <ellipse cx="26" cy="24" rx="3" ry="1.6" fill="#e8dcc0" />
      <ellipse cx="36" cy="23" rx="3" ry="1.6" fill="#e8dcc0" />
    </>
  ),
  grain: (
    <>
      <ellipse cx="32" cy="38" rx="18" ry="12" fill="#e3b872" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M18 34 Q32 44 46 34" stroke={OUTLINE} strokeWidth={1.5} opacity="0.4" fill="none" />
      <Face cx={32} cy={36} />
    </>
  ),
  cheese: (
    <>
      <path d="M12 44 L30 16 L52 30 L52 44Z" fill="#f4c453" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="24" cy="36" r="2.2" fill="#e0a930" />
      <circle cx="36" cy="30" r="1.8" fill="#e0a930" />
      <circle cx="40" cy="40" r="2" fill="#e0a930" />
      <Face cx={30} cy={36} spread={5} />
    </>
  ),
  dairy: (
    <>
      <path d="M26 12 L38 12 L40 20 L42 46 Q42 54 32 54 Q22 54 22 46 L24 20Z" fill="#fdfdfb" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="24" y="26" width="16" height="6" fill="#7fb7c9" opacity="0.5" />
      <Face cx={32} cy={40} spread={5} />
    </>
  ),
  butter: (
    <>
      <rect x="14" y="24" width="36" height="22" rx="4" fill="#f6d666" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="14" y="24" width="36" height="7" fill="#fff3c2" opacity="0.7" />
      <Face cx={32} cy={36} />
    </>
  ),
  oil: (
    <>
      <path d="M24 10 H32 L34 20 Q44 26 44 40 Q44 54 30 54 Q16 54 16 40 Q16 26 26 20Z" fill="#d9b23c" opacity="0.85" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="25" y="8" width="8" height="6" fill="#8a6b3a" stroke={OUTLINE} strokeWidth={1.5} />
      <ellipse cx="26" cy="34" rx="3" ry="5" fill="#fff" opacity="0.4" />
    </>
  ),
  spice: (
    <>
      <path d="M20 24 L24 14 H40 L44 24Z" fill="#c14b32" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="18" y="24" width="28" height="26" rx="4" fill="#e8ded0" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="28" cy="34" r="1.6" fill="#c14b32" />
      <circle cx="36" cy="38" r="1.6" fill="#c14b32" />
      <circle cx="30" cy="42" r="1.6" fill="#c14b32" />
    </>
  ),
  herb: (
    <>
      <path d="M32 54 L32 20" stroke="#5c8a4f" strokeWidth={3} strokeLinecap="round" />
      <path
        d="M32 22 Q20 18 16 28 Q26 28 32 22Z M32 30 Q44 26 48 36 Q38 36 32 30Z M32 38 Q20 36 18 46 Q28 44 32 38Z"
        fill="#78ab5f"
        stroke={OUTLINE}
        strokeWidth={2}
      />
    </>
  ),
  citrus: (
    <>
      <circle cx="32" cy="34" r="20" fill="#f0d23e" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="32" cy="34" r="12" fill="#f7e480" stroke={OUTLINE} strokeWidth={1.6} />
      <path d="M32 24 L32 44 M22 34 L42 34 M25 27 L39 41 M25 41 L39 27" stroke="#e0c62f" strokeWidth={1.4} opacity="0.6" />
      <Face cx={32} cy={30} />
    </>
  ),
  legume: (
    <>
      <path d="M16 30 Q16 16 32 16 Q48 16 48 30 Q48 44 32 44 Q16 44 16 30Z" fill="#e8ded0" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <ellipse cx="24" cy="30" rx="4.5" ry="6" fill="#8fae5e" stroke={OUTLINE} strokeWidth={1.6} />
      <ellipse cx="34" cy="28" rx="4.5" ry="6" fill="#8fae5e" stroke={OUTLINE} strokeWidth={1.6} />
      <ellipse cx="41" cy="33" rx="4" ry="5.4" fill="#8fae5e" stroke={OUTLINE} strokeWidth={1.6} />
    </>
  ),
  leafy: (
    <>
      <path
        d="M32 54 Q14 46 16 26 Q24 34 32 30 Q28 18 36 10 Q40 24 34 32 Q44 30 48 20 Q50 40 32 54Z"
        fill="#6fa06a"
        stroke={OUTLINE}
        strokeWidth={OUTLINE_W}
      />
      <Face cx={30} cy={42} spread={5} />
    </>
  ),
  corn: (
    <>
      <path d="M22 14 Q14 16 16 26 Q14 36 20 44 Q18 22 22 14Z" fill="#78ab5f" stroke={OUTLINE} strokeWidth={2} />
      <ellipse cx="34" cy="34" rx="14" ry="22" fill="#f6d94a" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="28" cy="22" r="1.6" fill="#e0b930" />
      <circle cx="38" cy="24" r="1.6" fill="#e0b930" />
      <circle cx="30" cy="32" r="1.6" fill="#e0b930" />
      <circle cx="40" cy="34" r="1.6" fill="#e0b930" />
      <circle cx="28" cy="42" r="1.6" fill="#e0b930" />
      <circle cx="38" cy="44" r="1.6" fill="#e0b930" />
      <Face cx={34} cy={30} spread={5} />
    </>
  ),
  fruit: (
    <>
      <circle cx="32" cy="38" r="18" fill="#d1495e" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M32 20 Q30 12 36 8" stroke="#6a4a2f" strokeWidth={2.5} strokeLinecap="round" fill="none" />
      <path d="M34 10 Q40 6 42 12" fill="#78ab5f" stroke={OUTLINE} strokeWidth={1.6} />
      <Face cx={32} cy={40} />
    </>
  ),
  pantry: (
    <>
      <rect x="16" y="22" width="32" height="30" rx="4" fill="#eee4cf" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="20" y="12" width="24" height="12" rx="3" fill="#dcd0b0" stroke={OUTLINE} strokeWidth={2} />
      <Face cx={32} cy={38} />
    </>
  ),

  chop: (
    <>
      <rect x="10" y="40" width="44" height="8" rx="2" fill="#c99a5b" stroke={OUTLINE} strokeWidth={2} />
      <path d="M20 40 L46 16 L52 20 L28 40Z" fill="#cfd6da" stroke={OUTLINE} strokeWidth={2} />
      <rect x="44" y="14" width="10" height="8" rx="2" fill="#8a6b3a" stroke={OUTLINE} strokeWidth={1.6} />
    </>
  ),
  boil: (
    <>
      <path d="M14 30 H50 L46 50 Q46 54 42 54 H22 Q18 54 18 50Z" fill="#9fb8c4" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="10" y="26" width="44" height="7" rx="3" fill="#c7d6dc" stroke={OUTLINE} strokeWidth={2} />
      <path
        d="M24 22 Q22 14 26 10 M32 22 Q30 12 34 8 M40 22 Q38 14 42 10"
        stroke="#c7d6dc"
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  simmer: (
    <>
      <path d="M14 32 H50 L47 50 Q47 54 43 54 H21 Q17 54 17 50Z" fill="#9fb8c4" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="10" y="28" width="44" height="6" rx="3" fill="#c7d6dc" stroke={OUTLINE} strokeWidth={2} />
      <path d="M28 24 Q27 18 30 15 M36 24 Q35 18 38 15" stroke="#c7d6dc" strokeWidth={2} strokeLinecap="round" fill="none" opacity="0.7" />
    </>
  ),
  fry: (
    <>
      <ellipse cx="30" cy="40" rx="20" ry="8" fill="#8a8f94" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="46" y="36" width="14" height="6" rx="3" fill="#8a6b3a" stroke={OUTLINE} strokeWidth={1.6} />
      <path d="M18 34 Q20 24 26 26 M28 32 Q30 22 36 26" stroke="#e3b24a" strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </>
  ),
  bake: (
    <>
      <rect x="10" y="16" width="44" height="34" rx="4" fill="#c9713f" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="16" y="30" width="32" height="4" fill="#fbe6c6" opacity="0.8" />
      <path
        d="M22 24 Q22 18 26 18 M32 24 Q32 18 36 18 M42 24 Q42 18 46 18"
        stroke="#fbe6c6"
        strokeWidth={2}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  grill: (
    <>
      <rect x="12" y="34" width="40" height="6" rx="2" fill="#5a5a58" stroke={OUTLINE} strokeWidth={2} />
      <rect x="12" y="44" width="40" height="6" rx="2" fill="#5a5a58" stroke={OUTLINE} strokeWidth={2} />
      <path
        d="M20 32 Q22 24 18 16 M32 32 Q34 24 30 16 M44 32 Q46 24 42 16"
        stroke="#e3874a"
        strokeWidth={2.4}
        strokeLinecap="round"
        fill="none"
      />
    </>
  ),
  mix: (
    <>
      <path d="M14 24 H50 L44 48 Q43 54 36 54 H28 Q21 54 20 48Z" fill="#e8ded0" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M32 12 L32 40 M26 14 L26 34 M38 14 L38 34" stroke="#9a8a63" strokeWidth={2.4} strokeLinecap="round" />
    </>
  ),
  season: (
    <>
      <path d="M24 24 L26 12 H38 L40 24Z" fill="#c9713f" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="20" y="24" width="24" height="26" rx="8" fill="#f4eee0" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="27" cy="16" r="1.4" fill="#f4eee0" />
      <circle cx="32" cy="14" r="1.4" fill="#f4eee0" />
      <circle cx="37" cy="16" r="1.4" fill="#f4eee0" />
    </>
  ),
  rest: (
    <>
      <circle cx="32" cy="34" r="20" fill="#f4eee0" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <path d="M32 22 V34 L40 40" stroke={OUTLINE} strokeWidth={3} strokeLinecap="round" fill="none" />
    </>
  ),
  serve: (
    <>
      <circle cx="32" cy="36" r="20" fill="#f4eee0" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <circle cx="32" cy="36" r="12" fill="#e6dcc4" stroke={OUTLINE} strokeWidth={1.6} />
    </>
  ),
  pot: (
    <>
      <path d="M14 30 H50 L46 50 Q46 54 42 54 H22 Q18 54 18 50Z" fill="#9fb8c4" stroke={OUTLINE} strokeWidth={OUTLINE_W} />
      <rect x="10" y="26" width="44" height="7" rx="3" fill="#c7d6dc" stroke={OUTLINE} strokeWidth={2} />
    </>
  ),
};

export default function StickerIcon({ name, size = 32, className = "" }) {
  const content = ICONS[name] || ICONS.pantry;
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className={className} role="presentation" focusable="false">
      {content}
    </svg>
  );
}
