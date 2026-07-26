// Common cooking fractions, checked in order from coarsest to finest.
const FRACTIONS = [
  [1 / 8, "⅛"],
  [1 / 4, "¼"],
  [1 / 3, "⅓"],
  [3 / 8, "⅜"],
  [1 / 2, "½"],
  [5 / 8, "⅝"],
  [2 / 3, "⅔"],
  [3 / 4, "¾"],
  [7 / 8, "⅞"],
];

const EPSILON = 0.04;

/**
 * Formats a scaled ingredient amount the way a recipe card would:
 * whole numbers stay whole, near-fractions snap to a glyph, everything
 * else rounds to one decimal place.
 */
export function formatAmount(amount) {
  if (amount === null || amount === undefined) return "";
  if (amount <= 0) return "0";

  const whole = Math.floor(amount);
  const fraction = amount - whole;

  if (fraction < EPSILON) {
    return String(whole || amount.toFixed(1).replace(/\.0$/, ""));
  }
  if (fraction > 1 - EPSILON) {
    return String(whole + 1);
  }

  for (const [value, glyph] of FRACTIONS) {
    if (Math.abs(fraction - value) < EPSILON) {
      return whole > 0 ? `${whole}${glyph}` : glyph;
    }
  }

  const rounded = Math.round(amount * 4) / 4;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(2).replace(/0$/, "");
}

export function scaleAmount(amount, baseServings, targetServings) {
  if (amount === null || amount === undefined || !baseServings) return null;
  return (amount / baseServings) * targetServings;
}
