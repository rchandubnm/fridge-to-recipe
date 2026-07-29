const RULES = [
  [/chop|dice|slice|cut|mince|julienne/i, "chop"],
  [/boil|blanch/i, "boil"],
  [/simmer|braise/i, "simmer"],
  [/fry|saut[ée]|pan[- ]?fry|sear/i, "fry"],
  [/bake|roast|oven/i, "bake"],
  [/grill|barbecue|bbq/i, "grill"],
  [/whisk|beat|mix|combine|stir|fold|toss/i, "mix"],
  [/season|salt|sprinkle/i, "season"],
  [/rest|chill|cool|marinat|soak|freeze/i, "rest"],
  [/serve|plate|garnish|top with/i, "serve"],
];

export function matchActionIcon(instruction = "") {
  for (const [pattern, key] of RULES) {
    if (pattern.test(instruction)) return key;
  }
  return "pot";
}
