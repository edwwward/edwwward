#!/usr/bin/env bash
set -euo pipefail

# POST https://api.portal.therapyappointment.com/therapist/publicSearch
# with a userId in the JSON payload.
#
# Usage:
#   ./scripts/publicSearchPost.sh 123
#   USER_ID=123 ./scripts/publicSearchPost.sh

ENDPOINT="https://api.portal.therapyappointment.com/therapist/publicSearch"
USER_ID="${1:-${USER_ID:-}}"

if [[ -z "${USER_ID}" ]]; then
  echo "Missing userId. Provide as first arg or set USER_ID." >&2
  exit 2
fi

curl -sS -X POST "${ENDPOINT}" \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  --data "{\"userId\":\"${USER_ID}\"}" \
  -i
