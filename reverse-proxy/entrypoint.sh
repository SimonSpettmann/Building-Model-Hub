#!/bin/sh

# Exit on error
set -e

# Trap the TERM signal to exit gracefully
trap exit TERM

envsubst '$SERVICE_DOMAIN' < /etc/nginx/conf.d/website.conf \
  > /etc/nginx/conf.d/website.conf.tmp && \
  mv /etc/nginx/conf.d/website.conf.tmp \
    /etc/nginx/conf.d/website.conf

exec "$@"
