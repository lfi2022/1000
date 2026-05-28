import type { Card, CardType, GameVariant } from "@road-party/shared";

type CardTemplate = Omit<Card, "id"> & { count: number };

const distanceCards: CardTemplate[] = [
  { code: "distance-25", name: "Borne 25", type: "distance", value: 25, count: 10, description: "Avance de 25 km." },
  { code: "distance-50", name: "Borne 50", type: "distance", value: 50, count: 10, description: "Avance de 50 km." },
  { code: "distance-75", name: "Borne 75", type: "distance", value: 75, count: 10, description: "Avance de 75 km." },
  { code: "distance-100", name: "Borne 100", type: "distance", value: 100, count: 12, description: "Avance de 100 km." },
  { code: "distance-200", name: "Borne 200", type: "distance", value: 200, count: 4, description: "Avance de 200 km." },
];

const attackCards: CardTemplate[] = [
  { code: "attack-stop", name: "Feu rouge", type: "attack", effect: "stopped", count: 5, description: "Stoppe la cible." },
  { code: "attack-speed", name: "Limitation de vitesse", type: "attack", effect: "speed-limited", count: 4, description: "Limite la cible a 50 km." },
  { code: "attack-tire", name: "Crevaison", type: "attack", effect: "flat-tire", count: 3, description: "La cible doit reparer son pneu." },
  { code: "attack-fuel", name: "Panne d'essence", type: "attack", effect: "out-of-fuel", count: 3, description: "La cible doit trouver de l'essence." },
  { code: "attack-crash", name: "Accident", type: "attack", effect: "accident", count: 3, description: "La cible doit reparer." },
];

const defenseCards: CardTemplate[] = [
  { code: "defense-go", name: "Feu vert", type: "defense", effect: "stopped", count: 14, description: "Permet de repartir." },
  { code: "defense-speed", name: "Fin de limitation", type: "defense", effect: "speed-limited", count: 6, description: "Annule une limitation." },
  { code: "defense-tire", name: "Roue de secours", type: "defense", effect: "flat-tire", count: 6, description: "Repare une crevaison." },
  { code: "defense-fuel", name: "Essence", type: "defense", effect: "out-of-fuel", count: 6, description: "Annule une panne d'essence." },
  { code: "defense-repair", name: "Reparations", type: "defense", effect: "accident", count: 6, description: "Repare un accident." },
];

const immunityCards: CardTemplate[] = [
  { code: "immunity-priority", name: "Vehicule prioritaire", type: "immunity", effect: "stopped", count: 1, description: "Ignore les feux rouges." },
  { code: "immunity-speed", name: "As du volant", type: "immunity", effect: "speed-limited", count: 1, description: "Ignore les limitations." },
  { code: "immunity-tire", name: "Increvable", type: "immunity", effect: "flat-tire", count: 1, description: "Ignore les crevaisons." },
  { code: "immunity-fuel", name: "Citerne d'essence", type: "immunity", effect: "out-of-fuel", count: 1, description: "Ignore les pannes d'essence." },
];

const specialCards: CardTemplate[] = [
  { code: "special-mirror", name: "Retroviseur", type: "special", effect: "mirror", count: 2, description: "Renvoie la prochaine attaque." },
  { code: "special-tow", name: "Depanneuse express", type: "special", effect: "clear-status", count: 3, description: "Supprime tes pannes actives." },
  { code: "special-nitro", name: "Nitro", type: "special", effect: "nitro", count: 3, description: "Avance immediatement de 150 km." },
  { code: "special-toll", name: "Peage", type: "special", effect: "toll", count: 2, description: "Les autres defaussent une carte." },
  { code: "special-gps", name: "GPS", type: "special", effect: "gps", count: 2, description: "Reprend la derniere defausse." },
  { code: "special-roadworks", name: "Travaux", type: "special", effect: "roadworks", count: 2, description: "Perturbe la route en mode special." },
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
