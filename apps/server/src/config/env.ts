export type Env = {
  port: number;
  corsOrigin: string;
  nodeEnv: string;
};

export function readEnv(): Env {
  return {
    port: Number(process.env.PORT ?? 4000),
    corsOrigin: process.env.CORS_ORIGIN ?? "*",
    nodeEnv: process.env.NODE_ENV ?? "development",
  };
}

export function resolveCorsOrigin(corsOrigin: string): true | string | string[] {
  if (corsOrigin === "*") return true;
  if (corsOrigin.includes(",")) {
    return corsOrigin
      .split(",")
      .map((origin) => origin.trim())
      .filter(Boolean);
  }
  return corsOrigin;
}
