# أجواء دعايتي — صورة تشغيل جاهزة لأي خادم يدعم Docker
FROM node:22-bookworm-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN rm -rf data && npx next build

FROM node:22-bookworm-slim
WORKDIR /app
# بدون DATABASE_URL تُستخدم قاعدة بيانات محلية (PGlite) داخل /app/data
ENV NODE_ENV=production PORT=3000 DATA_DIR=/app/data ALLOW_LOCAL_DB=1
COPY --from=build /app ./
RUN mkdir -p /app/data && chown -R node:node /app/data
USER node
VOLUME ["/app/data"]
EXPOSE 3000
CMD ["npx", "next", "start"]
