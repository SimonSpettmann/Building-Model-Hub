#!/bin/bash

# Exit on error
set -e

# Prompt for variables

read -p "Domain: " DOMAIN
read -p "E-Mail: " EMAIL

read -s -p "Domain DNS API token: " \
  SERVICE_DOMAIN_DNS_API_TOKEN && echo

# Update the configuration files

{
  echo "SERVICE_DOMAIN=$DOMAIN"
} > "./reverse-proxy/reverse-proxy.env"

{
  echo "SERVICE_DOMAIN=$DOMAIN"
  echo "SERVICE_EMAIL=$EMAIL"
  echo "SERVICE_DOMAIN_DNS_API_TOKEN=$SERVICE_DOMAIN_DNS_API_TOKEN"
} > "./certbot/certbot.env"

{
  echo "SERVICE_DOMAIN=$DOMAIN"
} > "./frontend/frontend.env"
