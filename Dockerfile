# Stage 1: Build React + Vite production frontend cleanly using lockfile
FROM node:20-alpine AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY index.html vite.config.js ./
COPY public ./public
COPY src ./src
COPY server ./server
RUN npm run build

# Stage 2: Minimal non-root production runtime serving dist/ + /api/tts
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV PORT=3000

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY --from=builder /app/dist ./dist
COPY server ./server
COPY api ./api
COPY supabase ./supabase
# TTS handler imports shared language config, voice registry, and speech formatters from src/
COPY src/services/i18n/languageConfig.js ./src/services/i18n/languageConfig.js
COPY src/services/tts/voiceRegistry.js ./src/services/tts/voiceRegistry.js
COPY src/services/tts/speechFormatter.js ./src/services/tts/speechFormatter.js
COPY src/services/tts/speechStyle.js ./src/services/tts/speechStyle.js
COPY src/services/tts/agriculturalPronunciation.js ./src/services/tts/agriculturalPronunciation.js
COPY src/utils/teluguSpeech.js ./src/utils/teluguSpeech.js

RUN chown -R node:node /app
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:' + (process.env.PORT || 3000) + '/healthz').then(r => process.exit(r.ok ? 0 : 1)).catch(() => process.exit(1))"

CMD ["node", "server/productionServer.js"]
