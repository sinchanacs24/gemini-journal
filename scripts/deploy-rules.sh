#!/usr/bin/env bash
# Deploys Firestore security rules and indexes.
#   PROJECT_ID=my-project ./scripts/deploy-rules.sh
set -euo pipefail
PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID}"

command -v firebase >/dev/null 2>&1 || {
  echo "Firebase CLI not found. Install it: npm install -g firebase-tools" >&2
  exit 1
}

cd "$(dirname "$0")/../firebase"
firebase deploy --only firestore:rules,firestore:indexes --project "${PROJECT_ID}"
