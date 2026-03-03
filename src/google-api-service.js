const { google } = require('googleapis');

/**
 * Google API Client Utility
 */
class GoogleApiService {
    constructor(auth) {
        this.slides = google.slides({ version: 'v1', auth });
        this.drive = google.drive({ version: 'v3', auth });
    }

    /**
     * Create a new folder if not exists
     * @param {string} folderName 
     * @param {string} [parentId] Optional parent ID (e.g. Shared Drive ID)
     */
    async ensureFolder(folderName, parentId) {
        let q = `name='${folderName}' and mimeType='application/vnd.google-apps.folder' and trashed=false`;
        if (parentId) {
            q += ` and '${parentId}' in parents`;
        }

        const res = await this.drive.files.list({
            q: q,
            fields: 'files(id, name)',
            supportsAllDrives: true,
            includeItemsFromAllDrives: true,
        });
        if (res.data.files.length > 0) return res.data.files[0].id;

        const folderMetadata = {
            name: folderName,
            mimeType: 'application/vnd.google-apps.folder',
            parents: parentId ? [parentId] : []
        };
        const folder = await this.drive.files.create({
            resource: folderMetadata,
            fields: 'id',
            supportsAllDrives: true,
        });
        return folder.data.id;
    }

    /**
     * Get presentation details
     */
    async getPresentation(presentationId) {
        const res = await this.slides.presentations.get({ presentationId });
        return res.data;
    }

    /**
     * Create a new slide presentation directly in the target folder
     */
    async createPresentation(title, folderId) {
        const fileMetadata = {
            name: title,
            mimeType: 'application/vnd.google-apps.presentation',
            parents: folderId ? [folderId] : []
        };

        const file = await this.drive.files.create({
            resource: fileMetadata,
            fields: 'id',
            supportsAllDrives: true,
        });

        return file.data.id;
    }

    /**
     * Batch update requests
     */
    async batchUpdate(presentationId, requests) {
        return await this.slides.presentations.batchUpdate({
            presentationId,
            resource: { requests },
        });
    }
}

module.exports = GoogleApiService;
