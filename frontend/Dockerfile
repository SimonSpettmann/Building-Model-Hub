FROM node:22-alpine AS build

RUN npm install -g @angular/cli

USER node

WORKDIR /opt/bmh/frontend

COPY --chown=node:node package*.json ./
RUN npm install

COPY --chown=node:node ./ ./

RUN ng build --configuration "production" --base-href "/" --deploy-url "/"

FROM nginx:stable-alpine

COPY --from=build --chown=www-data:www-data \
    /opt/bmh/frontend/dist/frontend/browser /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf

CMD ["nginx", "-g", "daemon off;"]
