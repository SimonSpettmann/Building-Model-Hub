#!/bin/bash

# Exit on error
set -e

# Default compose file
DOCKER_COMPOSE_FILE="docker-compose.yml"

function script_flags () {
  # Check flags
  for arg in "$@"; do

    # Check for "--dev" flag
    if [ "$arg" == "--dev" ]; then
      # Set development compose file
      DOCKER_COMPOSE_FILE="docker-compose.dev.yml"
      continue
    fi

  done
}

function script_commands () {
  # Start project with latest Docker images
  docker compose --file "$DOCKER_COMPOSE_FILE" pull
  docker compose --file "$DOCKER_COMPOSE_FILE" build --pull
  docker compose --file "$DOCKER_COMPOSE_FILE" up
}

function script_main () {
  # Check flags
  script_flags "$@"

  # Run commands
  script_commands
}

script_main "$@"
