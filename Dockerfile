FROM oven/bun:1.4.5@sha256:3aa040e5445efa09d75bb428a64ba50db13e2b3ac9b6b0c7f145615f62b2ee18 AS bun
FROM node:24-bookworm-slim@sha256:f3690d9da7fcdea20facb2f14f08cbd0f6e442164d8b4bae44f11e850597b48f AS node
FROM ubuntu:24.04@sha256:168a88cc61bdd95c8f871e3903d4e0a525e340c2b28a70dadd6d1503ecc7c391 AS base
RUN apt-get -o Acquire::Retries=3 update \
    && apt-get install --no-install-recommends -y ca-certificates libatomic1 libstdc++6 \
    && rm -rf /var/lib/apt/lists/*
COPY --from=node /usr/local/bin/node /usr/local/bin/node
ENV NEXT_TELEMETRY_DISABLED=1
WORKDIR /app

FROM base AS build
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN node --experimental-strip-types --test src/features/dashboard/explorer/*.test.mjs src/features/chat/*.test.mjs src/features/deck/*.test.mjs src/features/studio/*.test.mjs
RUN bun test ./src/features/review
RUN bun src/features/chat/provider.integration.mjs
RUN bun run build

FROM base AS runtime
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000 NEXT_INTERNAL_HOST=127.0.0.1 NEXT_INTERNAL_PORT=3100
COPY --from=bun /usr/local/bin/bun /usr/local/bin/bun
COPY --from=build --chown=ubuntu:ubuntu /app/gateway.mjs /app/gateway-speakers.mjs ./
COPY --from=build --chown=ubuntu:ubuntu /app/.next/standalone/ ./
COPY --from=build --chown=ubuntu:ubuntu /app/.next/static/ ./.next/static/
COPY --from=build --chown=ubuntu:ubuntu /app/public/ ./public/
USER ubuntu
EXPOSE 3000
CMD ["bun", "gateway.mjs"]
