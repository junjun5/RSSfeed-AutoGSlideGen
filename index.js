require('dotenv').config();
console.log('--- Startup ---');
const Parser = require('rss-parser');
const { google } = require('googleapis');
const FirestoreService = require('./src/firestore-service');
const GeminiService = require('./src/gemini-service');
const GoogleApiService = require('./src/google-api-service');
const designEngine = require('./src/design-engine');

const parser = new Parser();

const express = require('express');
const app = express();

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function run(force = false) {
    console.log('--- Run Start ---');
    if (force) console.log('FORCE MODE enabled.');

    const projectId = process.env.GOOGLE_CLOUD_PROJECT;
    const rssUrl = process.env.RSS_URL;
    const targetFolderName = process.env.DRIVE_FOLDER_NAME || 'AutomatedBlogSlides';
    const driveParentId = process.env.DRIVE_PARENT_ID;
    const databaseId = process.env.FIRESTORE_DATABASE_ID || '(default)';
    const location = process.env.GOOGLE_CLOUD_LOCATION || 'us-central1';

    if (!projectId || !rssUrl) {
        console.error('Missing required environment variables.');
        return;
    }

    console.log('Authenticating...');
    const auth = new google.auth.GoogleAuth({
        keyFile: './key.json',
        scopes: [
            'https://www.googleapis.com/auth/presentations',
            'https://www.googleapis.com/auth/drive'
        ],
    });
    const authClient = await auth.getClient();
    console.log('Auth successful.');

    // Services
    const firestore = new FirestoreService(projectId, databaseId);
    const gemini = new GeminiService(projectId, location);
    const googleApi = new GoogleApiService(authClient);

    console.log(`Fetching RSS: ${rssUrl}`);
    const feed = await parser.parseURL(rssUrl);
    console.log(`Found ${feed.items.length} items.`);

    const targetFolderId = await googleApi.ensureFolder(targetFolderName, driveParentId);
    console.log(`Using Folder ID: ${targetFolderId}`);

    let processedCount = 0;
    for (const item of feed.items) {
        const processed = await firestore.isProcessed(item.link);
        if (processed && !force) {
            console.log(`Skipping: ${item.title}`);
            continue;
        }

        console.log(`>> Processing: ${item.title}`);
        const articleText = item['content:encoded'] || item.content || item.summary || item.contentSnippet || "No content found";

        let success = false;
        let attempts = 0;
        const maxAttempts = 3;

        while (!success && attempts < maxAttempts) {
            try {
                attempts++;
                console.log(`   Gemini Analysis (Attempt ${attempts})...`);
                const slideData = await gemini.generateSlideData(item.title, articleText);

                // Media extraction
                const imgRegex = /<img[^>]+src="([^">]+\.(?:png|jpg|jpeg|gif)[^">]*)"/i;
                const imgMatch = articleText.match(imgRegex);
                const imageUrl = imgMatch ? imgMatch[1] : null;

                // Date extraction (YYMMDD for filename)
                let dateStamp = '000000';
                if (item.pubDate) {
                    const d = new Date(item.pubDate);
                    const year = String(d.getFullYear()).slice(-2);
                    const month = String(d.getMonth() + 1).padStart(2, '0');
                    const day = String(d.getDate()).padStart(2, '0');
                    dateStamp = `${year}${month}${day}`;
                }

                // 2. Create Presentation
                // New Format: YYYYMMDD-Product: Feature
                const filename = `${dateStamp}-${slideData.product || 'Google Workspace'}: ${slideData.feature || slideData.title}`;
                console.log(`   Filename: ${filename}`);
                const presentationId = await googleApi.createPresentation(filename, targetFolderId);

                // Fetch to get default slide ID for cleanup
                const presentation = await googleApi.getPresentation(presentationId);
                const defaultSlideId = presentation.slides[0].objectId;

                // 3. Generate Requests (Rich Split Layout)
                const requests = designEngine.createRichSingleSlide(
                    'page_1',
                    slideData.title,
                    slideData.description,
                    slideData.useCases,
                    imageUrl,
                    item.link,
                    defaultSlideId
                );

                // 4. Batch Update
                await googleApi.batchUpdate(presentationId, requests);

                // 5. Mark done
                await firestore.markAsProcessed(item.link);
                console.log(`   Done! -> ${presentationId}`);
                processedCount++;
                success = true;

                console.log('   Waiting 10s...');
                await sleep(10000);

            } catch (err) {
                console.error(`   Error on ${item.title}:`, err.message);
                if (err.message && err.message.includes('429')) {
                    const waitTime = 30000 * attempts;
                    console.log(`   Rate limit hit. Waiting ${waitTime / 1000}s...`);
                    await sleep(waitTime);
                } else {
                    break;
                }
            }
        }
    }
    console.log(`--- Run Finished (${processedCount} created) ---`);
}

const PORT = process.env.PORT || 8080;
app.get('/', async (req, res) => {
    try {
        await run(false);
        res.send('Success');
    } catch (e) {
        res.status(500).send(e.message);
    }
});

app.get('/test', async (req, res) => {
    try {
        await run(true);
        res.send('Test Success');
    } catch (e) {
        res.status(500).send(e.message);
    }
});

app.listen(PORT, () => {
    console.log(`Listening on port ${PORT}`);
});

module.exports = { run };
