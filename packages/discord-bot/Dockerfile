FROM node:22-slim
WORKDIR /app
COPY packages/discord-bot/package*.json ./
RUN npm ci --production
COPY packages/discord-bot/dist ./dist
CMD ["node", "dist/index.js"]
