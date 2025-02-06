FROM certbot/certbot

COPY ./entrypoint.sh /entrypoint.sh
COPY ./scripts/ /opt/scripts

ENTRYPOINT [ "/entrypoint.sh" ]
