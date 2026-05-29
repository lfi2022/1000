import type { Card, CardType, GameVariant } from "@road-party/shared";

type CardTemplate = Omit<Card, "id"> & { count: number };

function cardAsset(slug: string): string {
  return `/assets/cards/${slug}.png`;
}

const englishTextByCode: Record<string, { name: string; description: string }> = {
  "defense-ignition": { name: "Ignition", description: "Restart and get back in the race." },
  "hazard-stalled": { name: "Stalled", description: "Stops the target." },
  "hazard-traffic-jam": { name: "Traffic Jam", description: "Limits the target to 50 km cards unless VIP Pass is active." },
  "hazard-empty-tank": { name: "Empty Tank", description: "Forces the target to refill." },
  "hazard-breakdown": { name: "Breakdown", description: "Sends the target to the garage." },
  "hazard-flat-tire": { name: "Flat Tire", description: "Forces the target to use a quick fix." },
  "repair-garage": { name: "Garage", description: "Repairs a Breakdown." },
  "repair-quick-fix": { name: "Quick Fix", description: "Repairs a Flat Tire." },
  "repair-refill": { name: "Refill", description: "Cancels Empty Tank." },
  "repair-back-on-track": { name: "Back on Track", description: "Cancels Traffic Jam if VIP Pass is not active." },
  "distance-sprint": { name: "Sprint", description: "Move forward 25 km." },
  "distance-cruise": { name: "Cruise", description: "Move forward 50 km." },
  "distance-overtake": { name: "Overtake", description: "Move forward 75 km." },
  "distance-full-speed": { name: "Full Speed", description: "Move forward 100 km." },
  "distance-nitro-boost": { name: "Nitro Boost", description: "Move forward 200 km." },
  "shield-reserve-nitro": { name: "Nitro Reserve", description: "Ignores Empty Tank." },
  "shield-pneus-runflat": { name: "RunFlat Tires", description: "Ignores Flat Tires." },
  "shield-reflex-mode": { name: "Reflex Mode", description: "Ignores Breakdowns." },
  "shield-vip-pass": { name: "VIP Pass", description: "Ignores Stalled and Traffic Jam." },
};

const defenseCards: CardTemplate[] = [
  {
    code: "defense-ignition",
    name: "Ignition",
    type: "defense",
    effect: "stopped",
    count: 14,
    description: "Redemarre et reprend la course.",
    asset: cardAsset("ignition"),
  },
  {
    code: "repair-garage",
    name: "Garage",
    type: "defense",
    effect: "accident",
    count: 6,
    description: "Repare un Breakdown.",
    asset: cardAsset("garage"),
  },
  {
    code: "repair-quick-fix",
    name: "Quick Fix",
    type: "defense",
    effect: "flat-tire",
    count: 6,
    description: "Repare une Crevaison.",
    asset: cardAsset("quick-fix"),
  },
  {
    code: "repair-refill",
    name: "Refill",
    type: "defense",
    effect: "out-of-fuel",
    count: 6,
    description: "Annule A sec.",
    asset: cardAsset("refill"),
  },
  {
    code: "repair-back-on-track",
    name: "Back on Track",
    type: "defense",
    effect: "speed-limited",
    count: 6,
    description: "Annule un Embouteillage si VIP Pass n'est pas actif.",
    asset: cardAsset("back-on-track"),
  },
];

const attackCards: CardTemplate[] = [
  {
    code: "hazard-stalled",
    name: "Cale",
    type: "attack",
    effect: "stopped",
    count: 5,
    description: "Stoppe la cible.",
    asset: cardAsset("cale"),
  },
  {
    code: "hazard-traffic-jam",
    name: "Embouteillage",
    type: "attack",
    effect: "speed-limited",
    count: 4,
    description: "La cible est limitee a 50 km, sauf VIP Pass.",
    asset: cardAsset("embouteillage"),
  },
  {
    code: "hazard-empty-tank",
    name: "A sec",
    type: "attack",
    effect: "out-of-fuel",
    count: 3,
    description: "La cible doit jouer Refill.",
    asset: cardAsset("a-sec"),
  },
  {
    code: "hazard-breakdown",
    name: "Breakdown",
    type: "attack",
    effect: "accident",
    count: 5,
    description: "La cible doit passer au Garage.",
    asset: cardAsset("breakdown"),
  },
  {
    code: "hazard-flat-tire",
    name: "Crevaison",
    type: "attack",
    effect: "flat-tire",
    count: 3,
    description: "La cible doit jouer Quick Fix.",
    asset: cardAsset("crevaison"),
  },
];

const distanceCards: CardTemplate[] = [
  {
    code: "distance-sprint",
    name: "Sprint",
    type: "distance",
    value: 25,
    count: 10,
    description: "Avance de 25 km.",
    asset: cardAsset("sprint"),
  },
  {
    code: "distance-cruise",
    name: "Cruise",
    type: "distance",
    value: 50,
    count: 10,
    description: "Avance de 50 km.",
    asset: cardAsset("cruise"),
  },
  {
    code: "distance-overtake",
    name: "Overtake",
    type: "distance",
    value: 75,
    count: 10,
    description: "Avance de 75 km.",
    asset: cardAsset("overtake"),
  },
  {
    code: "distance-full-speed",
    name: "Full Speed",
    type: "distance",
    value: 100,
    count: 12,
    description: "Avance de 100 km.",
    asset: cardAsset("full-speed"),
  },
  {
    code: "distance-nitro-boost",
    name: "Nitro Boost",
    type: "distance",
    value: 200,
    count: 4,
    description: "Avance de 200 km.",
    asset: cardAsset("nitro-boost"),
  },
];

const immunityCards: CardTemplate[] = [
  {
    code: "shield-reserve-nitro",
    name: "Reserve Nitro",
    type: "immunity",
    effect: "out-of-fuel",
    count: 1,
    description: "Ignore A sec.",
    asset: cardAsset("reserve-nitro"),
  },
  {
    code: "shield-pneus-runflat",
    name: "Pneus RunFlat",
    type: "immunity",
    effect: "flat-tire",
    count: 1,
    description: "Ignore les Crevaisons.",
    asset: cardAsset("pneus-runflat"),
  },
  {
    code: "shield-reflex-mode",
    name: "Reflex Mode",
    type: "immunity",
    effect: "accident",
    count: 1,
    description: "Ignore les Breakdowns.",
    asset: cardAsset("reflex-mode"),
  },
  {
    code: "shield-vip-pass",
    name: "VIP Pass",
    type: "immunity",
    effect: "stopped",
    count: 1,
    description: "Ignore Cale et Embouteillage.",
    asset: cardAsset("vip-pass"),
  },
];

function multiplierFor(type: CardType, variant: GameVariant): number {
  if (type === "immunity") return 1;
  return variant.deckMultipliers[type] ?? 1;
}

export function createDeck(variant: GameVariant): Card[] {
  const templates = [
    ...defenseCards,
    ...attackCards,
    ...distanceCards,
    ...immunityCards,
  ];
  return templates.flatMap((template) => {
    const count = template.count * multiplierFor(template.type, variant);
    return Array.from({ length: count }, (_, index) => ({
      id: `${template.code}-${index + 1}-${Math.random().toString(36).slice(2, 8)}`,
      code: template.code,
      name: template.name,
      type: template.type,
      value: template.value,
      effect: template.effect,
      description: template.description,
      asset: template.asset,
      i18n: {
        fr: { name: template.name, description: template.description },
        ...(englishTextByCode[template.code] ? { en: englishTextByCode[template.code] } : {}),
      },
    }));
  });
}

export function shuffleDeck<T>(items: T[], seed = Date.now()): T[] {
  const shuffled = [...items];
  let state = seed || 1;
  const random = () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex] as T, shuffled[index] as T];
  }
  return shuffled;
}
