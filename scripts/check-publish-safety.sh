#!/usr/bin/env bash
set -euo pipefail

candidate_file="$(mktemp)"
trap 'rm -f "$candidate_file"' EXIT

git ls-files --cached --others --exclude-standard > "$candidate_file"

if rg -i '(\.env\.local$|firebase-adminsdk|service-account|credentials|\.pem$|\.key$|\.p12$|\.zip$|^docs/|backend/cloud-run-env\.yaml$)' "$candidate_file"; then
  echo "Unsafe file is included in the Git publish candidate set." >&2
  exit 1
fi

if rg -v '^scripts/check-publish-safety\.sh$' "$candidate_file" | xargs rg -n --no-heading \
  '(/Users/|-----BEGIN (RSA |EC |OPENSSH |)?PRIVATE KEY-----|private_key_id|client_email|AIza[0-9A-Za-z_-]{20,}|gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}|sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16})'; then
  echo "Potential secret, credential, or local absolute path found." >&2
  exit 1
fi

echo "Publish candidate safety check passed."
