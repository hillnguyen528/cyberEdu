FROM node:24-alpine
WORKDIR /app
COPY package.json server.js ./
COPY content ./content
COPY public ./public
ENV NODE_ENV=production DB_FILE=/data/db.json
RUN mkdir -p /data && chown node:node /data
USER node
EXPOSE 3000
CMD ["node", "server.js"]
