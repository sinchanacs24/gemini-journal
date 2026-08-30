#!/usr/bin/env bash
# Builds and deploys to Cloud Run using Cloud Build, so no local Docker is needed.
#
#   PROJECT_ID=my-project REGION=asia-south1 ./scripts/deploy.sh
#
# The Firebase web config is read from your local .env because it must be
# compiled into the frontend bundle. The Gemini API key is never passed here.
set -euo pipefail

PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID}"
REGION="${REGION:-asia-south1}"
SERVICE="${SERVICE:-gemini-journal}"
SECRET_NAME="${SECRET_NAME:-gemini-api-key}"

if [[ -f .env ]]; then
  # shellcheck disable=SC1091
  set -a; source .env; set +a
fi

for var in VITE_FIREBASE_API_KEY VITE_FIREBASE_AUTH_DOMAIN VITE_FIREBASE_PROJECT_ID \
           VITE_FIREBASE_APP_ID; do
  if [[ -z "${!var:-}" ]]; then
    echo "Missing ${var}. Fill it in .env (these values are public, not secrets)." >&2
    exit 1
  fi
done

if [[ -n "${GEMINI_API_KEY:-}" ]]; then
  echo "Note: GEMINI_API_KEY is set locally. It is NOT sent to Cloud Run;" >&2
  echo "      production reads the key from Secret Manager." >&2
fi

echo "==> Submitting build to Cloud Build"
gcloud builds submit \
  --project="${PROJECT_ID}" \
  --config=cloudbuild.yaml \
  --substitutions="_REGION=${REGION},_SERVICE=${SERVICE},_SECRET_NAME=${SECRET_NAME},\
_VITE_FIREBASE_API_KEY=${VITE_FIREBASE_API_KEY},\
_VITE_FIREBASE_AUTH_DOMAIN=${VITE_FIREBASE_AUTH_DOMAIN},\
_VITE_FIREBASE_PROJECT_ID=${VITE_FIREBASE_PROJECT_ID},\
_VITE_FIREBASE_STORAGE_BUCKET=${VITE_FIREBASE_STORAGE_BUCKET:-},\
_VITE_FIREBASE_MESSAGING_SENDER_ID=${VITE_FIREBASE_MESSAGING_SENDER_ID:-},\
_VITE_FIREBASE_APP_ID=${VITE_FIREBASE_APP_ID}"

URL=$(gcloud run services describe "${SERVICE}" --region "${REGION}" \
        --project "${PROJECT_ID}" --format='value(status.url)')

echo
echo "Deployed: ${URL}"
echo "Add this domain under Firebase Console > Authentication > Settings > Authorized domains:"
echo "  ${URL#https://}"
