import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

export class GeminiService {
  private genAI: GoogleGenerativeAI;
  private model: GenerativeModel;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not set in environment variables');
    }
    
    this.genAI = new GoogleGenerativeAI(apiKey);
    this.model = this.genAI.getGenerativeModel({ model: 'gemini-pro' });
  }

  public async suggestReply(message: string, chatHistory: string[]): Promise<string> {
    try {
      const context = chatHistory.join('\n');
      const prompt = `Given this chat history:\n${context}\n\nLast message: "${message}"\n\nSuggest a brief, natural reply (maximum 20 words):`;
      
      const result = await this.model.generateContent(prompt);
      const response = result.response;
      const text = response.text();
      
      return text.trim();
    } catch (error) {
      console.error('Error suggesting reply:', error);
      throw new Error('Failed to generate reply suggestion');
    }
  }

  public async summarizeChat(messages: string[]): Promise<string> {
    try {
      const chatText = messages.join('\n');
      const prompt = `Summarize the following chat conversation in 2-3 sentences:\n${chatText}`;
      
      const result = await this.model.generateContent(prompt);
      const response = result.response;
      const text = response.text();
      
      return text.trim();
    } catch (error) {
      console.error('Error summarizing chat:', error);
      throw new Error('Failed to generate chat summary');
    }
  }
}
