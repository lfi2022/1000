import type { GameEvent, GamePhase, PublicPlayer, VariantMode } from "@road-party/shared";

export const locale = "fr" as const;

export const uiText = {
  slogan: "Un seul franchira la ligne d'arrivee.",
  familyGame: "Jeu familial moderne",
  homePitch: "Un jeu de course, sabotage et strategie pour TV et smartphones, pense pour une table de famille ou une soiree entre potes.",
  createOnTv: "Creer sur TV",
  join: "Rejoindre",
  admin: "Administration",
  createGame: "Creer une partie",
  createRoom: "Creer le salon",
  room: "Salon",
  phoneConnection: "Connexion telephone",
  openJoin: "Ouvre cette adresse depuis le smartphone.",
  start: "Demarrer",
  addBot: "Ajouter une IA",
  fillWithBots: "Completer avec IA",
  waitingPlayers: "En attente de joueurs",
  noPlayers: "Aucun joueur connecte. Partage l'adresse du salon ou ajoute une IA.",
  connected: "connecte",
  offline: "hors ligne",
  status: "Statut",
  yourTurn: "A toi de jouer",
  waiting: "En attente",
  discard: "Defausser",
  chooseTarget: "Choisir une cible",
  cancel: "Annuler",
  freeLane: "Voie libre : les distances sont autorisees.",
  blockedLane: "Cale : joue Ignition avant les distances.",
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
  ended: "Partie terminee",
};

export function eventLabel(event: GameEvent, players: PublicPlayer[] = []): string {
  const playerName = (playerId?: string) => players.find((player) => player.id === playerId)?.name ?? "Un joueur";

  if (event.type === "room-created") return "Salon cree";
  if (event.type === "player-joined") return `${event.name} a rejoint le salon`;
  if (event.type === "player-left") return `${playerName(event.playerId)} a quitte le salon`;
  if (event.type === "game-started") return "La course commence";
  if (event.type === "card-played") {
    if (event.card.type === "attack") {
      return `${playerName(event.playerId)} attaque ${playerName(event.targetPlayerId)} avec ${event.card.name}`;
    }
    return `${playerName(event.playerId)} pose ${event.card.name}`;
  }
  if (event.type === "card-drawn") return `${playerName(event.playerId)} pioche une carte`;
  if (event.type === "card-discarded") return `${playerName(event.playerId)} defausse ${event.card.name}`;
  if (event.type === "turn-ended") return `Tour termine, a ${playerName(event.nextPlayerId)}`;
  if (event.type === "weather-changed") return "Condition de route modifiee";
  if (event.type === "game-ended") return `${playerName(event.winnerId)} remporte la course`;
  return event.reason;
}
