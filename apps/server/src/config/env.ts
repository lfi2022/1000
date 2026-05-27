export type Env = {
  port: number;
  corsOrigin: string;
  nodeEnv: string;
};

export function readEnv(): Env {
  return {
    port: Number(process.env.PORT ?? 4000),
    corsOrigin: process.env.CORS_ORIGIN ?? "http://localhost:5173",
    nodeEnv: process.env.NODE_ENV ?? "development",
  };
}

