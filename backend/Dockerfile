FROM node:22

USER node

WORKDIR /opt/bmh/backend

COPY --chown=node:node package*.json ./
RUN npm install

COPY --chown=node:node ./ ./

EXPOSE 3000

ENTRYPOINT [ "./entrypoint.sh" ]

CMD [ "node", "./src/server.js" ]
