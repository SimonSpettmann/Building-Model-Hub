FROM nginx:stable-alpine

RUN rm /etc/nginx/conf.d/default.conf

COPY --chown=nginx:nginx ./conf.d /etc/nginx/conf.d/
COPY --chown=nginx:nginx ./entrypoint.sh /entrypoint.sh

ENTRYPOINT [ "/entrypoint.sh" ]
CMD ["nginx", "-g", "daemon off;"]
