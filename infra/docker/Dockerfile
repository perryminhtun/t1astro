# OPTIONAL — for CI / local / future Astro-only VPS.
# Do NOT install or run Docker on the shared POS droplet.

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY apps ./apps
COPY packages ./packages
RUN corepack enable && pnpm install --frozen-lockfile || pnpm install
RUN pnpm --filter @t1astro/api... build

FROM node:22-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=127.0.0.1 PORT=4010
COPY --from=build /app /app
EXPOSE 4010
CMD ["node", "apps/api/dist/index.js"]
