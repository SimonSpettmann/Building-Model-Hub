#!/bin/sh

# Exit on error
set -e

# Source the library with the functions relative to the current script location
source "$(dirname "$0")/dns-challenge.sh"

# Call pre-hook function: Set DNS record
script_dns_record_set
