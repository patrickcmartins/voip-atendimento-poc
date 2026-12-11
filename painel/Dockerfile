FROM node:24-alpine AS web
WORKDIR /w
COPY web/package*.json ./
RUN npm ci --no-audit --no-fund
COPY web/ ./
RUN npm run build
FROM node:24-alpine
WORKDIR /app
COPY --from=web /w/dist dist
COPY server.mjs .
RUN mkdir /data && chown node:node /data
USER node
CMD ["node","server.mjs"]
