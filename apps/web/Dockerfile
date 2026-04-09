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
EXPOSE 3000
CMD ["pnpm", "dev"]

# ---- build ----
FROM deps AS build
COPY . .
# Accept build-time env vars for Next.js NEXT_PUBLIC_* baking
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SENTRY_DSN
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SENTRY_DSN=$NEXT_PUBLIC_SENTRY_DSN
RUN pnpm build

# ---- production ----
FROM node:20-alpine AS production
RUN corepack enable && corepack prepare pnpm@latest --activate
WORKDIR /app
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
USER node
ENV NODE_ENV=production
CMD ["node", "server.js"]
