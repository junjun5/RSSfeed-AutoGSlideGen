#!/bin/bash

# Configuration Settings
PROJECT_ID=$(gcloud config get-value project)
REGION="us-central1"
SERVICE_NAME="workspace-slide-gen"
SERVICE_ACCOUNT="gslidegen@${PROJECT_ID}.iam.gserviceaccount.com"
RSS_URL="https://workspaceupdates.googleblog.com/feeds/posts/default?alt=rss"
FIRESTORE_DATABASE_ID="slide-gen"
IMAGE_NAME="workspace-slide-gen"
TAG="latest"

# full image path for Artifact Registry
IMAGE_URL="${REGION}-docker.pkg.dev/${PROJECT_ID}/slidegen/${IMAGE_NAME}:${TAG}"

echo "Starting deployment for ${SERVICE_NAME}..."

# 1. Authenticate Docker to Artifact Registry
echo "Authenticating Docker..."
gcloud auth configure-docker ${REGION}-docker.pkg.dev --quiet

# 2. Build the container locally
echo "Building image: ${IMAGE_URL}..."
docker build -t ${IMAGE_URL} .

# 3. Push the image to Artifact Registry
echo "Pushing image..."
docker push ${IMAGE_URL}

# 4. Deploy to Cloud Run
echo "Deploying to Cloud Run..."
gcloud run deploy ${SERVICE_NAME} \
  --image ${IMAGE_URL} \
  --region ${REGION} \
  --service-account ${SERVICE_ACCOUNT} \
  --set-env-vars="RSS_URL=${RSS_URL},GEMINI_MODEL=gemini-3.1-pro-preview,GOOGLE_CLOUD_PROJECT=${PROJECT_ID},FIRESTORE_DATABASE_ID=${FIRESTORE_DATABASE_ID},GOOGLE_CLOUD_LOCATION=global,DRIVE_PARENT_ID=${DRIVE_PARENT_ID}" \
  --timeout=600 \
  --no-allow-unauthenticated

echo "Deployment complete!"
