FROM node:20-slim

WORKDIR /usr/app

COPY package*.json ./
RUN npm install --only=production

COPY . .

# Set environment variables (expected to be overridden in Cloud Run)
ENV GOOGLE_CLOUD_PROJECT=""
ENV RSS_URL=""
ENV GEMINI_MODEL="gemini-3.0-preview"
ENV DRIVE_FOLDER_NAME="AutomatedBlogSlides"

CMD [ "node", "index.js" ]
