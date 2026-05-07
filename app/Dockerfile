FROM node:20-slim AS builder

WORKDIR /repo
RUN corepack enable

COPY pnpm-workspace.yaml pnpm-lock.yaml package.json ./
COPY bff-service/package.json ./bff-service/
COPY db-service/package.json ./db-service/
COPY malware-service/package.json ./malware-service/

RUN pnpm install --frozen-lockfile --filter=react2shell-demo

COPY next.config.js ./
COPY app ./app

RUN pnpm --filter=react2shell-demo build

FROM node:20 AS runner
# FROM gcr.io/distroless/nodejs20-debian12 AS runner
WORKDIR /app

ENV NODE_ENV=production

COPY --from=builder /repo/.next/standalone ./
COPY --from=builder /repo/.next/static ./.next/static

EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

CMD ["node", "server.js"]
# CMD ["server.js"]