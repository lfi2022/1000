import type { Card, CardType, GameVariant } from "@road-party/shared";

type CardTemplate = Omit<Card, "id"> & { count: number };

function cardAsset(slug: string): string {
  return `/assets/cards/${slug}.png`;
}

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

const attackCards: CardTemplate[] = [
  {
    code: "hazard-traffic-jam",
    name: "Traffic Jam",
    type: "attack",
    effect: "stopped",
    count: 5,
    description: "Bloque la cible dans le trafic.",
    asset: cardAsset("traffic-jam"),
  },
  {
    code: "hazard-road-control",
    name: "Controle routier",
    type: "attack",
    effect: "speed-limited",
    count: 4,
    description: "La cible est limitee a 50 km.",
    asset: cardAsset("controle-routier"),
  },
  {
    code: "hazard-short-circuit",
    name: "Court-circuit",
    type: "attack",
    effect: "flat-tire",
    count: 3,
    description: "La cible doit remettre son bolide en etat.",
    asset: cardAsset("court-circuit"),
  },
  {
    code: "hazard-empty-tank",
    name: "Reservoir vide",
    type: "attack",
    effect: "out-of-fuel",
    count: 3,
    description: "La cible doit refaire le plein.",
    asset: cardAsset("reservoir-vide"),
  },
  {
    code: "hazard-crash",
    name: "Crash",
    type: "attack",
    effect: "accident",
    count: 3,
    description: "La cible file au garage.",
    asset: cardAsset("crash"),
  },
];

const defenseCards: CardTemplate[] = [
  {
    code: "repair-deviation",
    name: "Deviation",
    type: "defense",
    effect: "stopped",
    count: 14,
    description: "Quitte un Traffic Jam et reprend la course.",
    asset: cardAsset("deviation"),
  },
  {
    code: "repair-documents-ok",
    name: "Documents OK",
    type: "defense",
    effect: "speed-limited",
    count: 6,
    description: "Annule un Controle routier.",
    asset: cardAsset("documents-ok"),
  },
  {
    code: "repair-quick-fix",
    name: "Quick Fix",
    type: "defense",
    effect: "flat-tire",
    count: 6,
    description: "Repare un Court-circuit.",
    asset: cardAsset("quick-fix"),
  },
  {
    code: "repair-refill",
    name: "Refill",
    type: "defense",
    effect: "out-of-fuel",
    count: 6,
    description: "Annule un Reservoir vide.",
    asset: cardAsset("refill"),
  },
  {
    code: "repair-garage",
    name: "Garage",
    type: "defense",
    effect: "accident",
    count: 6,
    description: "Remet la voiture en piste apres un Crash.",
    asset: cardAsset("garage"),
  },
];

const immunityCards: CardTemplate[] = [
  {
    code: "shield-emergency-lane",
    name: "Emergency Lane",
    type: "immunity",
    effect: "stopped",
    count: 1,
    description: "Ignore les Traffic Jams.",
    asset: cardAsset("emergency-lane"),
  },
  {
    code: "shield-vip-pass",
    name: "VIP Pass",
    type: "immunity",
    effect: "speed-limited",
    count: 1,
    description: "Ignore les Controles routiers.",
    asset: cardAsset("vip-pass"),
  },
  {
    code: "shield-pneus-runflat",
    name: "Pneus RunFlat",
    type: "immunity",
    effect: "flat-tire",
    count: 1,
    description: "Ignore les Court-circuits.",
    asset: cardAsset("pneus-runflat"),
  },
  {
    code: "shield-reserve-nitro",
    name: "Reserve Nitro",
    type: "immunity",
    effect: "out-of-fuel",
    count: 1,
    description: "Ignore les Reservoirs vides.",
    asset: cardAsset("reserve-nitro"),
  },
  {
    code: "shield-reflex-mode",
    name: "Reflex Mode",
    type: "immunity",
    effect: "accident",
    count: 1,
    description: "Ignore les Crashs.",
    asset: cardAsset("reflex-mode"),
  },
];

const specialCards: CardTemplate[] = [
  {
    code: "boost-shortcut",
    name: "Shortcut",
    type: "special",
    effect: "gps",
    count: 2,
    description: "Reprend la derniere defausse.",
    asset: cardAsset("shortcut"),
  },
  {
    code: "boost-double-shift",
    name: "Double Shift",
    type: "special",
    effect: "clear-status",
    count: 3,
    description: "Supprime tes problemes actifs sauf ralentissement.",
    asset: cardAsset("double-shift"),
  },
  {
    code: "boost-drafting",
    name: "Drafting",
    type: "special",
    effect: "toll",
    count: 2,
    description: "Les autres defaussent une carte.",
    asset: cardAsset("drafting"),
  },
  {
    code: "boost-turbo-start",
    name: "Turbo Start",
    type: "special",
    effect: "nitro",
    count: 3,
    description: "Avance immediatement de 150 km.",
    asset: cardAsset("turbo-start"),
  },
  {
    code: "event-black-ice",
    name: "Black Ice",
    type: "special",
    effect: "roadworks",
    count: 2,
    description: "Perturbe la route en mode special.",
    asset: cardAsset("black-ice"),
  },
  {
    code: "event-roadworks",
    name: "Roadworks",
    type: "special",
    effect: "roadworks",
    count: 2,
    description: "Perturbe la route en mode special.",
    asset: cardAsset("roadworks"),
  },
  {
    code: "event-rush-hour",
    name: "Rush Hour",
    type: "special",
    effect: "toll",
    count: 2,
    description: "Force les autres pilotes a perdre du rythme.",
    asset: cardAsset("rush-hour"),
  },
  {
    code: "event-final-stretch",
    name: "Final Stretch",
    type: "special",
    effect: "nitro",
    count: 1,
    description: "Un dernier elan vers la ligne d'arrivee.",
    asset: cardAsset("final-stretch"),
  },
];

function multiplierFor(type: CardType, variant: GameVariant): number {
  if (type === "immunity") return 1;
  return variant.deckMultipliers[type] ?? 1;
}

export function createDeck(variant: GameVariant): Card[] {
  const templates = [
    ...distanceCards,
    ...attackCards,
    ...defenseCards,
    ...immunityCards,
    ...(variant.allowSpecialCards ? specialCards : []),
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
