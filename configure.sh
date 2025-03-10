#!/bin/bash

# Exit on error
set -e

# Prompt for variables

read -p "Domain: " DOMAIN
read -p "E-Mail: " EMAIL

read -s -p "Domain DNS API token: " \
  SERVICE_DOMAIN_DNS_API_TOKEN && echo

read -p "Database user: " DATABASE_USER

read -s -p "Database password: " \
  DATABASE_PASSWORD && echo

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

{
  echo "SERVICE_DOMAIN=$DOMAIN"
  echo "DATABASE_USER=$DATABASE_USER"
  echo "DATABASE_PASSWORD=$DATABASE_PASSWORD"
} > "./backend/backend.env"

{
  echo "NEO4J_AUTH=$DATABASE_USER/$DATABASE_PASSWORD"
} > "./database/database.env"
