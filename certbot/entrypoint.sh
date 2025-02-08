#!/bin/sh

# Exit on error
set -e

# Trap the TERM signal to exit gracefully
trap exit TERM

# Certbot scripts for DNS challenge
SCRIPT_PRE="/opt/scripts/dns-challenge-pre.sh"
SCRIPT_POST="/opt/scripts/dns-challenge-post.sh"

# Function to check if the certificate exists
function script_certificate_check_exists() {
  DOMAIN=$1 # Set domain value based on parameter

  certbot certificates | grep -q "Domains:.*\b$DOMAIN\b"

  if [ $? -eq 0 ]; then
    echo "Certificate for $DOMAIN already exists."
    return 0  # Certificate exists
  else
    echo "Certificate for $DOMAIN does not exist."
    return 1  # Certificate does not exist
  fi
}

# Function to request a certificate for the first time
function script_certificate_request() {
  DOMAIN=$1 # Set domain value based on parameter

  echo "Requesting certificate for $DOMAIN..."

  certbot certonly \
    --non-interactive \
    --agree-tos \
    --email "$EMAIL" \
    --manual \
    --preferred-challenges "dns" \
    --manual-auth-hook "$SCRIPT_PRE" \
    --manual-cleanup-hook "$SCRIPT_POST" \
    --domain "$DOMAIN"
}

# Function to ensure a certificate exists
function script_certificate_get() {
  DOMAIN=$1 # Set domain value based on parameter

  # Ensure the certificate exists (requests if missing)
  if ! script_certificate_check_exists "$DOMAIN"; then
    script_certificate_request "$DOMAIN"
  fi
}

# Function to ensure the certificates exist
function script_certificates_get() {
  script_certificate_get "$SERVICE_DOMAIN"
  script_certificate_get "app.$SERVICE_DOMAIN"
  script_certificate_get "api.$SERVICE_DOMAIN"
}

# Function to renew the certificates if they are close to expiry
function script_certificates_renew() {
  echo "Attempting to renew certificates for $SERVICE_DOMAIN..."

  # Call certbot renew, which handles expiry checks automatically
  certbot renew --no-random-sleep-on-renew \
    --disable-hook-validation \
    --manual-auth-hook "$SCRIPT_PRE" \
    --manual-cleanup-hook "$SCRIPT_POST"
}

# Function to maintain valid certificates
function script_main() {
  # Ensure the certificates exist
  script_certificates_get

  # Check certificates periodically
  while true; do
    # Renew certificate s(if due for renewal)
    script_certificates_renew

    # Wait for the next renewal check
    echo "Waiting for the next renewal check..."
    sleep "2073600" # 24 days
  done
}

# Call the main function
script_main "$@"
