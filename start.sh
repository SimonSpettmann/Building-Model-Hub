#!/bin/bash

# Exit on error
set -e

function script_main () {
  docker compose pull
  docker compose build --pull
  docker compose up
}

script_main "$@"
