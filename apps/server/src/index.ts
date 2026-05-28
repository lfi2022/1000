import cors from "@fastify/cors";
import staticPlugin from "@fastify/static";
import Fastify from "fastify";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Server } from "socket.io";
import { readEnv, resolveCorsOrigin } from "./config/env.js";
import { RoomStore } from "./rooms/room-store.js";
import { registerSockets } from "./sockets/register.js";
import type { TypedServer } from "./sockets/broadcast.js";

const env = readEnv();
const app = Fastify({ logger: true });
const store = new RoomStore();

await app.register(cors, {
  origin: resolveCorsOrigin(env.corsOrigin),
  credentials: true,
});

app.get("/health", async () => ({ ok: true, service: "road-party-server" }));

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const webDistPath =
  process.env.WEB_DIST_PATH ??
  [
    path.resolve(process.cwd(), "apps/web/dist"),
    path.resolve(process.cwd(), "../../apps/web/dist"),
    path.resolve(currentDir, "../../web/dist"),
  ].find((candidate) => existsSync(candidate));
if (webDistPath && existsSync(webDistPath)) {
  await app.register(staticPlugin, {
    root: webDistPath,
    prefix: "/",
  });

  app.setNotFoundHandler((request, reply) => {
    if (request.raw.url?.startsWith("/socket.io")) {
      reply.code(404).send({ error: "Socket.IO route not handled" });
      return;
    }
    reply.sendFile("index.html");
  });
}

const io: TypedServer = new Server(app.server, {
  cors: {
    origin: resolveCorsOrigin(env.corsOrigin),
    credentials: true,
  },
});

registerSockets(io, store);

await app.listen({ port: env.port, host: "0.0.0.0" });
