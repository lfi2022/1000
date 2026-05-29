import type { GameEvent, GamePhase, PlayerStatus, PublicPlayer, VariantMode } from "@road-party/shared";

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

export const statusLabel: Record<PlayerStatus, string> = {
  stopped: "A l'arret",
  "speed-limited": "Embouteillage",
  "flat-tire": "Crevaison",
  "out-of-fuel": "A sec",
  accident: "En panne",
};

export const immunityLabel: Record<string, string> = {
  stopped: "VIP Pass",
  "speed-limited": "Voie libre",
  "flat-tire": "Pneus RunFlat",
  "out-of-fuel": "Reserve Nitro",
  accident: "Reflex Mode",
};

export function playerStateLabel(player: PublicPlayer | undefined): string {
  if (!player) return "En attente";
  if (player.status.includes("accident")) return "En panne";
  if (player.status.includes("flat-tire")) return "Crevaison";
  if (player.status.includes("out-of-fuel")) return "A sec";
  if (player.status.includes("stopped")) return "A l'arret";
  if (player.status.includes("speed-limited")) return "Embouteillage";
  return "Roule";
}

export function playerStatusList(player: PublicPlayer | undefined): string[] {
  if (!player || player.status.length === 0) return ["Roule"];
  return player.status.map((status) => statusLabel[status]);
}

export function playerImmunityList(player: PublicPlayer | undefined): string[] {
  if (!player || player.immunities.length === 0) return [];
  return player.immunities.map((immunity) => immunityLabel[immunity] ?? immunity);
}

export function playerStateTone(player: PublicPlayer | undefined): string {
  if (!player) return "border-[#2b7cff]/50 bg-[#101a31] text-[#cfe8ff]";
  if (player.status.some((status) => status === "accident" || status === "flat-tire" || status === "out-of-fuel")) {
    return "border-[#ff3d2e]/70 bg-[#2a0b10] text-[#ffb1aa]";
  }
  if (player.status.includes("stopped")) return "border-[#ffd447]/70 bg-[#2a2108] text-[#ffe58a]";
  if (player.status.includes("speed-limited")) return "border-[#00d5ff]/70 bg-[#082235] text-[#a7ecff]";
  return "border-[#7cff2f]/70 bg-[#10230c] text-[#caffb2]";
}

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
  if (event.type === "counter-available") return `${playerName(event.playerId)} peut contrer ${event.attackCard.name}`;
  if (event.type === "counter-played") return `${playerName(event.playerId)} contre ${event.attackCard.name} avec ${event.immunityCard.name}`;
  if (event.type === "counter-declined") return `${playerName(event.playerId)} laisse passer ${event.attackCard.name}`;
  if (event.type === "turn-ended") return `Tour termine, a ${playerName(event.nextPlayerId)}`;
  if (event.type === "weather-changed") return "Condition de route modifiee";
  if (event.type === "game-ended") return `${playerName(event.winnerId)} remporte la course`;
  return event.reason;
}
