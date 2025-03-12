#!/bin/sh

# Exit on error
set -e

# Trap the TERM signal to exit gracefully
trap exit TERM

PRIVATE_KEY_PATH="./secrets/private-key.pem"
PUBLIC_KEY_PATH="./secrets/public-key.pem"

# Ensure the secrets directory exists
mkdir -p ./secrets

# Check if the private key exists
if [ ! -f "$PRIVATE_KEY_PATH" ]; then
  echo "Private key not found. Generating a new key..."

  # Generate the private key
  openssl ecparam -name "prime256v1" -genkey -noout -out "$PRIVATE_KEY_PATH"

  echo "Private key generated and saved in ./secrets/"
else
  echo "Private key already exists. Skipping generation."
fi

# Check if the public key exists
if [ ! -f "$PUBLIC_KEY_PATH" ]; then
  echo "Public key not found. Generating a key..."

  # Derive the public key from the private key
  openssl ec -in "$PRIVATE_KEY_PATH" -pubout -out "$PUBLIC_KEY_PATH"

  echo "Public key generated and saved in ./secrets/"
else
  echo "Public key already exists. Skipping generation."
fi

# Continue with the original container command
exec "$@"
