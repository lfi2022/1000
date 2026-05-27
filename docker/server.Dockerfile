FROM node:25-alpine AS deps
WORKDIR /app
RUN npm install -g pnpm@10.12.4
COPY package.json pnpm-lock.yaml* pnpm-workspace.yaml tsconfig.base.json ./
COPY apps/server/package.json apps/server/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/game-core/package.json packages/game-core/package.json
RUN pnpm install --frozen-lockfile=false

FROM deps AS build
COPY packages/shared packages/shared
COPY packages/game-core packages/game-core
COPY apps/server apps/server
RUN pnpm --filter @road-party/server... build

FROM node:25-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN npm install -g pnpm@10.12.4
COPY package.json pnpm-workspace.yaml ./
COPY apps/server/package.json apps/server/package.json
COPY packages/shared/package.json packages/shared/package.json
COPY packages/game-core/package.json packages/game-core/package.json
RUN pnpm install --prod --frozen-lockfile=false
COPY --from=build /app/packages/shared/dist packages/shared/dist
COPY --from=build /app/packages/game-core/dist packages/game-core/dist
COPY --from=build /app/apps/server/dist apps/server/dist
EXPOSE 4000
CMD ["node", "apps/server/dist/index.js"]

