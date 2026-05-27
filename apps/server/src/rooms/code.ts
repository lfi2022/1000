const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function createRoomCode(existing: Set<string>): string {
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const code = Array.from({ length: 4 }, () => alphabet[Math.floor(Math.random() * alphabet.length)]).join("");
    if (!existing.has(code)) return code;
  }
  throw new Error("Impossible de générer un code salon unique.");
}

