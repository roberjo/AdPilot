import { GoogleGenerativeAI } from '@google/generative-ai';
import { BaseLLMProvider, type LLMGenerateOptions } from './base';
import type { LLMConfig, LLMResponse, LLMStreamChunk } from '@/types';

export class GoogleProvider extends BaseLLMProvider {
  private client: GoogleGenerativeAI;

  constructor(config: LLMConfig) {
    super(config);
    this.client = new GoogleGenerativeAI(config.apiKey);
  }

  async generate(options: LLMGenerateOptions): Promise<LLMResponse> {
    try {
      const model = this.client.getGenerativeModel({
        model: this.config.model,
      });

      // Convert messages to Google's format
      const systemMessage = options.messages.find((m) => m.role === 'system');
      const conversationMessages = options.messages.filter((m) => m.role !== 'system');

      const history = conversationMessages.slice(0, -1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const lastMessage = conversationMessages[conversationMessages.length - 1];

      const chat = model.startChat({
        history,
        generationConfig: {
          temperature: this.getTemperature(options.temperature),
          maxOutputTokens: this.getMaxTokens(options.maxTokens),
        },
        systemInstruction: systemMessage?.content,
      });

      const result = await chat.sendMessage(lastMessage.content);
      const response = await result.response;
      const content = response.text();

      // Estimate tokens (Google doesn't provide exact counts in basic response)
      const tokensUsed = this.estimateTokens(content);

      return {
        content,
        provider: 'google',
        model: this.config.model,
        tokensUsed,
        metadata: {
          candidates: response.candidates?.length,
        },
      };
    } catch (error) {
      console.error('Google AI API error:', error);
      throw new Error(`Google generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async *generateStream(
    options: LLMGenerateOptions
  ): AsyncGenerator<LLMStreamChunk> {
    try {
      const model = this.client.getGenerativeModel({
        model: this.config.model,
      });

      const systemMessage = options.messages.find((m) => m.role === 'system');
      const conversationMessages = options.messages.filter((m) => m.role !== 'system');

      const history = conversationMessages.slice(0, -1).map((m) => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }],
      }));

      const lastMessage = conversationMessages[conversationMessages.length - 1];

      const chat = model.startChat({
        history,
        generationConfig: {
          temperature: this.getTemperature(options.temperature),
          maxOutputTokens: this.getMaxTokens(options.maxTokens),
        },
        systemInstruction: systemMessage?.content,
      });

      const result = await chat.sendMessageStream(lastMessage.content);

      for await (const chunk of result.stream) {
        const content = chunk.text();
        yield {
          content,
          done: false,
        };
      }

      yield {
        content: '',
        done: true,
      };
    } catch (error) {
      console.error('Google AI streaming error:', error);
      throw new Error(`Google streaming failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

