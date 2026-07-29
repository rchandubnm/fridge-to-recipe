// Ordered rules, first match wins. Keys map to icons defined in StickerIcon.jsx.
const RULES = [
  [/\begg/i, "egg"],
  [/tomato/i, "tomato"],
  [/\bonion|shallot/i, "onion"],
  [/garlic/i, "garlic"],
  [/potato/i, "potato"],
  [/carrot/i, "carrot"],
  [/mushroom/i, "mushroom"],
  [/bell pepper|capsicum|red pepper|green pepper|yellow pepper|orange pepper/i, "pepper"],
  [/chicken|turkey|poultry/i, "chicken"],
  [/salmon|fish|tuna|shrimp|prawn/i, "fish"],
  [/beef|pork|lamb|mutton|steak|mince/i, "meat"],
  [/\brice\b/i, "rice"],
  [/bread|flour|dough|tortilla|noodle|pasta/i, "grain"],
  [/cheese|paneer|mozzarella|cheddar/i, "cheese"],
  [/milk|cream|yogurt|yoghurt/i, "dairy"],
  [/\bbutter\b/i, "butter"],
  [/\boil\b|ghee/i, "oil"],
  [/chili|chilli|paprika|cumin|masala|cayenne|peppercorn|\bpepper\b|\bspice/i, "spice"],
  [/basil|cilantro|coriander|parsley|mint|herb|thyme|rosemary/i, "herb"],
  [/lemon|lime|citrus/i, "citrus"],
  [/bean|lentil|chickpea|legume|dal|tofu/i, "legume"],
  [/spinach|kale|lettuce|greens|cabbage/i, "leafy"],
  [/corn|maize/i, "corn"],
  [/apple|banana|berry|fruit|mango/i, "fruit"],
];

export function matchIngredientIcon(name = "") {
  for (const [pattern, key] of RULES) {
    if (pattern.test(name)) return key;
  }
  return "pantry";
}
