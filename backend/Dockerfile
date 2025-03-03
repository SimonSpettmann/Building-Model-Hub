FROM node:22-alpine

USER node

WORKDIR /opt/bmh/backend

COPY --chown=node:node package*.json ./
RUN npm install

COPY --chown=node:node ./ ./

EXPOSE 3000

CMD [ "node", "./src/server.js" ]
