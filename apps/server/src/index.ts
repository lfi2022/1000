import cors from "@fastify/cors";
import Fastify from "fastify";
import { Server } from "socket.io";
import { readEnv } from "./config/env.js";
import { RoomStore } from "./rooms/room-store.js";
import { registerSockets } from "./sockets/register.js";
import type { TypedServer } from "./sockets/broadcast.js";

const env = readEnv();
const app = Fastify({ logger: true });
const store = new RoomStore();

await app.register(cors, {
  origin: env.corsOrigin === "*" ? true : env.corsOrigin,
  credentials: true,
});

app.get("/health", async () => ({ ok: true, service: "road-party-server" }));

const io: TypedServer = new Server(app.server, {
  cors: {
    origin: env.corsOrigin === "*" ? true : env.corsOrigin,
    credentials: true,
  },
});

registerSockets(io, store);

await app.listen({ port: env.port, host: "0.0.0.0" });

