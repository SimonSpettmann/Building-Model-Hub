#!/bin/sh

# Exit on error
set -e

# Trap the TERM signal to exit gracefully
trap exit TERM

exec ng serve \
    --port="80" \
    --serve-path="/" \
    --public-host="app.${SERVICE_DOMAIN}" \
    --host="0.0.0.0" \
    --disable-host-check
