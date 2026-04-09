# ---- base ----
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml ./

# ---- deps ----
FROM base AS deps
RUN pnpm install --frozen-lockfile

# ---- development ----
FROM deps AS development
COPY . .
EXPOSE 4000
CMD ["pnpm", "dev"]

# ---- test ----
FROM deps AS test
COPY . .
CMD ["pnpm", "test"]

# ---- build ----
FROM deps AS build
COPY . .
RUN pnpm build

# ---- production ----
FROM node:20-alpine AS production
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile --prod
COPY --from=build /app/dist ./dist
EXPOSE 4000
USER node
CMD ["node", "dist/index.js"]
