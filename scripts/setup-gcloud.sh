#!/usr/bin/env bash
# One-time Google Cloud setup for Gemini Journal.
#
# Creates the Artifact Registry repo, the runtime service account, and the
# Gemini secret, then grants least-privilege access. Safe to re-run.
#
#   PROJECT_ID=my-project REGION=asia-south1 ./scripts/setup-gcloud.sh
set -euo pipefail

PROJECT_ID="${PROJECT_ID:?Set PROJECT_ID}"
REGION="${REGION:-asia-south1}"
REPO="${REPO:-gemini-journal}"
SECRET_NAME="${SECRET_NAME:-gemini-api-key}"
SA_NAME="${SA_NAME:-gemini-journal-run}"
SA_EMAIL="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"

echo "==> Project: ${PROJECT_ID}   Region: ${REGION}"
gcloud config set project "${PROJECT_ID}" >/dev/null

echo "==> Enabling only the APIs this app uses"
gcloud services enable \
  run.googleapis.com \
  cloudbuild.googleapis.com \
  artifactregistry.googleapis.com \
  secretmanager.googleapis.com \
  firestore.googleapis.com \
  iam.googleapis.com \
  generativelanguage.googleapis.com

echo "==> Artifact Registry"
gcloud artifacts repositories describe "${REPO}" --location="${REGION}" >/dev/null 2>&1 || \
  gcloud artifacts repositories create "${REPO}" \
    --repository-format=docker --location="${REGION}" \
    --description="Gemini Journal container images"

echo "==> Runtime service account"
gcloud iam service-accounts describe "${SA_EMAIL}" >/dev/null 2>&1 || \
  gcloud iam service-accounts create "${SA_NAME}" \
    --display-name="Gemini Journal Cloud Run runtime"

echo "==> Gemini secret"
if ! gcloud secrets describe "${SECRET_NAME}" >/dev/null 2>&1; then
  gcloud secrets create "${SECRET_NAME}" --replication-policy=automatic
  cat <<'NOTE'

  The secret exists but has no version yet. Add your Gemini API key WITHOUT
  putting it in your shell history or any file in this repo:

      gcloud secrets versions add gemini-api-key --data-file=-

  Paste the key, then press Ctrl-D.

NOTE
fi

echo "==> Least-privilege IAM for the runtime service account"
# Read one secret — not project-wide secret access.
gcloud secrets add-iam-policy-binding "${SECRET_NAME}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/secretmanager.secretAccessor" >/dev/null

# Firestore read/write. No admin, no rules deployment, no IAM changes.
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/datastore.user" \
  --condition=None >/dev/null

# Verifying ID tokens needs to mint signing material for the Admin SDK.
gcloud projects add-iam-policy-binding "${PROJECT_ID}" \
  --member="serviceAccount:${SA_EMAIL}" \
  --role="roles/firebaseauth.viewer" \
  --condition=None >/dev/null

echo
echo "Done. The runtime service account can read one secret and use Firestore."
echo "Next: ./scripts/deploy.sh"
