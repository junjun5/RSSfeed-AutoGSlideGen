#!/bin/bash

# Configuration settings (Synchronized with deploy.sh)
PROJECT_ID=$(gcloud config get-value project)
REGION="us-central1"
SERVICE_NAME="workspace-slide-gen"
JOB_NAME="daily-slide-gen"
SERVICE_ACCOUNT="gslidegen@${PROJECT_ID}.iam.gserviceaccount.com"

echo "Configuring Cloud Scheduler for ${SERVICE_NAME}..."

# 1. Get the Service URL
SERVICE_URL=$(gcloud run services describe ${SERVICE_NAME} --region ${REGION} --format='value(status.url)')

if [ -z "${SERVICE_URL}" ]; then
  echo "Error: Could not find service URL for ${SERVICE_NAME} in ${REGION}."
  exit 1
fi
echo "Service URL: ${SERVICE_URL}"

# 2. Ensure the Service Account has Run Invoker permissions
echo "Granting run.invoker to ${SERVICE_ACCOUNT}..."
gcloud run services add-iam-policy-binding ${SERVICE_NAME} \
  --region ${REGION} \
  --member "serviceAccount:${SERVICE_ACCOUNT}" \
  --role "roles/run.invoker" \
  --quiet

# 3. Create or Update the Cloud Scheduler Job
# Schedule: Every day at 9:00 AM JST (0 0 * * * UTC)
echo "Setting up Scheduler Job: ${JOB_NAME}..."
gcloud scheduler jobs create http ${JOB_NAME} \
  --schedule "0 0 * * *" \
  --uri "${SERVICE_URL}" \
  --http-method GET \
  --oidc-service-account-email "${SERVICE_ACCOUNT}" \
  --oidc-token-audience "${SERVICE_URL}" \
  --location ${REGION} \
  --description "Daily RSS to Slides Generation" \
  --time-zone "Asia/Tokyo" \
  || gcloud scheduler jobs update http ${JOB_NAME} \
  --schedule "0 0 * * *" \
  --uri "${SERVICE_URL}" \
  --http-method GET \
  --oidc-service-account-email "${SERVICE_ACCOUNT}" \
  --oidc-token-audience "${SERVICE_URL}" \
  --location ${REGION} \
  --description "Daily RSS to Slides Generation" \
  --time-zone "Asia/Tokyo"

echo "Setup Complete! The job is scheduled to run daily at 09:00 JST."
echo "To trigger manually: gcloud scheduler jobs run ${JOB_NAME} --location ${REGION}"
