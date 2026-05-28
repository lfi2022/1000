import type { GameEvent, GamePhase, VariantMode } from "@road-party/shared";

export const locale = "fr" as const;

export const uiText = {
  slogan: "Un seul franchira la ligne d'arrivée.",
  familyGame: "Jeu familial moderne",
  homePitch: "Un jeu de course, sabotage et stratégie pour TV et smartphones, pensé pour une table de famille ou une soirée entre potes.",
  createOnTv: "Créer sur TV",
  join: "Rejoindre",
  admin: "Administration",
  createGame: "Créer une partie",
  createRoom: "Créer le salon",
  room: "Salon",
  phoneConnection: "Connexion téléphone",
  openJoin: "Ouvre cette adresse depuis le smartphone.",
  start: "Démarrer",
  addBot: "Ajouter une IA",
  fillWithBots: "Compléter avec IA",
  waitingPlayers: "En attente de joueurs",
  noPlayers: "Aucun joueur connecté. Partage l'adresse du salon ou ajoute une IA.",
  connected: "connecté",
  offline: "hors ligne",
  status: "Statut",
  yourTurn: "À toi de jouer",
  waiting: "En attente",
  draw: "Piocher",
  endTurn: "Fin du tour",
  discard: "Défausser",
  chooseTarget: "Choisir une cible",
  cancel: "Annuler",
  freeLane: "Voie libre : les distances sont autorisées.",
  blockedLane: "Calé : joue Ignition avant les distances.",
  players: "Joueurs",
  cards: "Cartes",
  objective: "Objectif",
  active: "active",
  inactive: "inactive",
};

export const variantLabel: Record<VariantMode, string> = {
  classic: "Classique",
};

export const phaseLabel: Record<GamePhase, string> = {
  lobby: "Salon",
  playing: "Partie en cours",
  ended: "Partie terminée",
};

export function eventLabel(event: GameEvent): string {
  if (event.type === "room-created") return "Salon créé";
  if (event.type === "player-joined") return "Joueur connecté";
  if (event.type === "player-left") return "Joueur déconnecté";
  if (event.type === "game-started") return "Départ lancé";
  if (event.type === "card-played") return `${event.card.name} joué`;
  if (event.type === "card-drawn") return "Carte piochée";
  if (event.type === "card-discarded") return `${event.card.name} défaussé`;
  if (event.type === "turn-ended") return "Tour terminé";
  if (event.type === "weather-changed") return "Condition de route modifiée";
  if (event.type === "game-ended") return "Course terminée";
  return event.reason;
}
