#!/bin/sh

# Exit on error
set -e

# Function to handle a DNS update request
function script_dns_record_update() {
  PARAMS_PARAMS_CUSTOM=$1 # Custom URL parameters

  # DuckDNS configuration variables
  DUCKDNS_URL="https://www.duckdns.org/update"
  DUCKDNS_PARAMS_DEFAULT="domains=$SERVICE_DOMAIN&token=$SERVICE_DOMAIN_DNS_API_TOKEN"

  # Construct the full API URL
  API_URL="$DUCKDNS_URL?$DUCKDNS_PARAMS_DEFAULT&$PARAMS_PARAMS_CUSTOM"

  echo "Sending DNS update request..."

  # Perform the API request
  RESPONSE=$(python -c "import requests; print(requests.get('$API_URL').text)")

  # Check the API response
  if [[ "$RESPONSE" == "OK" ]]; then
    echo "DNS TXT record update successful."
  else
    echo "Error: $RESPONSE"
    exit 1
  fi
}

# Function for setting the DNS TXT record (Pre-hook)
function script_dns_record_set() {
  echo "Setting DNS TXT record for $SERVICE_DOMAIN..."

  # Pass custom part of the URL to script_dns_record_update
  script_dns_record_update "txt=$CERTBOT_VALIDATION"

  sleep "60"
}

# Function for cleaning up the DNS TXT record (Post-hook)
function script_dns_record_clean() {
  echo "Cleaning up DNS TXT record for $SERVICE_DOMAIN..."

  # Pass custom part of the URL to script_dns_record_update
  script_dns_record_update "txt=&clear=true"

  sleep "60"
}
