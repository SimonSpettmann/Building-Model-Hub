#!/bin/sh

# Exit on error
set -e

# Source the library with the functions relative to the current script location
source "$(dirname "$0")/dns-challenge.sh"

# Call post-hook function: Clean DNS record
script_dns_record_clean
