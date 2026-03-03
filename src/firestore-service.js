const { Firestore } = require('@google-cloud/firestore');

/**
 * Firestore Service for state management
 */
class FirestoreService {
    constructor(projectId, databaseId = '(default)') {
        this.db = new Firestore({ projectId, databaseId });
        this.collectionName = 'processed_urls';
    }

    /**
     * Checks if an URL has already been processed
     * @param {string} url 
     * @returns {Promise<boolean>}
     */
    async isProcessed(url) {
        const doc = await this.db.collection(this.collectionName).doc(Buffer.from(url).toString('base64')).get();
        return doc.exists;
    }

    /**
     * Marks an URL as processed
     * @param {string} url 
     */
    async markAsProcessed(url) {
        await this.db.collection(this.collectionName).doc(Buffer.from(url).toString('base64')).set({
            url,
            timestamp: Firestore.Timestamp.now()
        });
    }
}

module.exports = FirestoreService;
