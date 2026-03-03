const { VertexAI } = require('@google-cloud/vertexai');

/**
 * Gemini Service using Vertex AI SDK
 */
class GeminiService {
  constructor(projectId, location = 'us-central1') {
    const vertexOptions = { project: projectId, location: location };

    // For 'global' location, we need to explicitly set the endpoint to avoid SDK misconfiguration
    if (location === 'global') {
      vertexOptions.apiEndpoint = 'aiplatform.googleapis.com';
    }

    this.vertexAI = new VertexAI(vertexOptions);
    this.model = this.vertexAI.getGenerativeModel({
      model: process.env.GEMINI_MODEL || 'gemini-3.1-pro-preview',
    });
  }

  /**
   * Generates slide structure from article content
   * @param {string} title 
   * @param {string} content 
   * @returns {Promise<Object>} Structured JSON
   */
  async generateSlideData(title, content) {
    const prompt = `
      You are a professional slide designer. Convert the following article into a single, high-quality presentation slide content.
      The output MUST be in Japanese.

      Return the result in JSON format only, following this schema:
      {
        "product": "対象となる製品名 (例: Google Meet, Google Drive, Gmail など)",
        "feature": "新機能やアップデートの内容 (最大15文字)",
        "title": "スライドのタイトル (製品名を含めたキャッチーな見出し、最大20文字)",
        "shortTitle": "予備の短いタイトル (最大8文字程度)",
        "description": "機能の詳細な説明 (最大100文字。2つのパラグラフに分け、改行 '\\n' を入れる)",
        "useCases": ["ユースケース1", "ユースケース2", "ユースケース3"]
      }

      Constraints:
      1. Language: Japanese.
      2. Typography: 日本語と英単語の間には半角スペースを入れてください (例: 'Google Vids の AI 機能')。
      3. Readability: 説明文がユースケースに重ならないよう、簡潔さを徹底してください。
      4. Content: Strictly one slide.

      Article Title: ${title}
      Article Content: ${content}
    `;

    try {
      const resp = await this.model.generateContent(prompt);
      const text = resp.response.candidates[0].content.parts[0].text;

      // Basic JSON extraction from markdown backticks if present
      const jsonStr = text.replace(/```json|```/g, '').trim();
      return JSON.parse(jsonStr);
    } catch (error) {
      console.error('Gemini API Error:', error);
      throw error;
    }
  }
}

module.exports = GeminiService;
