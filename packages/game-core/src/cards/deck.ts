import type { Card, CardType, GameVariant } from "@road-party/shared";

type CardTemplate = Omit<Card, "id"> & { count: number };

const distanceCards: CardTemplate[] = [
  { code: "distance-25", name: "25 km", type: "distance", value: 25, count: 10, description: "Avance de 25 km." },
  { code: "distance-50", name: "50 km", type: "distance", value: 50, count: 10, description: "Avance de 50 km." },
  { code: "distance-75", name: "75 km", type: "distance", value: 75, count: 8, description: "Avance de 75 km." },
  { code: "distance-100", name: "100 km", type: "distance", value: 100, count: 8, description: "Avance de 100 km." },
  { code: "distance-200", name: "200 km", type: "distance", value: 200, count: 4, description: "Avance de 200 km." },
];

const attackCards: CardTemplate[] = [
  { code: "attack-stop", name: "Feu rouge", type: "attack", effect: "stopped", count: 5, description: "Bloque la cible." },
  { code: "attack-speed", name: "Limitation", type: "attack", effect: "speed-limited", count: 4, description: "Limite les grandes distances." },
  { code: "attack-tire", name: "Crevaison", type: "attack", effect: "flat-tire", count: 3, description: "Force une réparation pneu." },
  { code: "attack-fuel", name: "Panne sèche", type: "attack", effect: "out-of-fuel", count: 3, description: "Force un plein." },
  { code: "attack-crash", name: "Accident", type: "attack", effect: "accident", count: 3, description: "Force une réparation." },
];

const defenseCards: CardTemplate[] = [
  { code: "defense-go", name: "Feu vert", type: "defense", effect: "stopped", count: 8, description: "Retire un feu rouge." },
  { code: "defense-speed", name: "Fin de limitation", type: "defense", effect: "speed-limited", count: 4, description: "Retire la limitation." },
  { code: "defense-tire", name: "Roue de secours", type: "defense", effect: "flat-tire", count: 4, description: "Répare une crevaison." },
  { code: "defense-fuel", name: "Essence", type: "defense", effect: "out-of-fuel", count: 4, description: "Répare une panne sèche." },
  { code: "defense-repair", name: "Réparation", type: "defense", effect: "accident", count: 4, description: "Répare un accident." },
];

const immunityCards: CardTemplate[] = [
  { code: "immunity-priority", name: "Prioritaire", type: "immunity", effect: "stopped", count: 1, description: "Ignore les feux rouges." },
  { code: "immunity-speed", name: "As du volant", type: "immunity", effect: "speed-limited", count: 1, description: "Ignore les limitations." },
  { code: "immunity-tire", name: "Pneus increvables", type: "immunity", effect: "flat-tire", count: 1, description: "Ignore les crevaisons." },
  { code: "immunity-fuel", name: "Citerne", type: "immunity", effect: "out-of-fuel", count: 1, description: "Ignore les pannes sèches." },
];

const specialCards: CardTemplate[] = [
  { code: "special-mirror", name: "Rétroviseur", type: "special", effect: "mirror", count: 2, description: "Renvoie la prochaine attaque." },
  { code: "special-tow", name: "Dépanneuse express", type: "special", effect: "clear-status", count: 3, description: "Supprime toutes tes pannes." },
  { code: "special-nitro", name: "Nitro", type: "special", effect: "nitro", count: 3, description: "Avance immédiatement de 150 km." },
  { code: "special-toll", name: "Péage", type: "special", effect: "toll", count: 2, description: "Tous les autres défaussent une carte." },
  { code: "special-gps", name: "GPS", type: "special", effect: "gps", count: 2, description: "Reprend la dernière carte de la défausse." },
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

