import OpenAI from 'openai';
import { BaseLLMProvider, type LLMGenerateOptions } from './base';
import type { LLMConfig, LLMResponse, LLMStreamChunk } from '@/types';

export class OpenAIProvider extends BaseLLMProvider {
  private client: OpenAI;

  constructor(config: LLMConfig) {
    super(config);
    this.client = new OpenAI({
      apiKey: config.apiKey,
    });
  }

  async generate(options: LLMGenerateOptions): Promise<LLMResponse> {
    try {
      const response = await this.client.chat.completions.create({
        model: this.config.model,
        messages: options.messages,
        temperature: this.getTemperature(options.temperature),
        max_tokens: this.getMaxTokens(options.maxTokens),
      });

      const content = response.choices[0]?.message?.content || '';
      const tokensUsed = response.usage?.total_tokens || 0;

      return {
        content,
        provider: 'openai',
        model: this.config.model,
        tokensUsed,
        metadata: {
          finishReason: response.choices[0]?.finish_reason,
          id: response.id,
        },
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error(`OpenAI generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async *generateStream(
    options: LLMGenerateOptions
  ): AsyncGenerator<LLMStreamChunk> {
    try {
      const stream = await this.client.chat.completions.create({
        model: this.config.model,
        messages: options.messages,
        temperature: this.getTemperature(options.temperature),
        max_tokens: this.getMaxTokens(options.maxTokens),
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content || '';
        const done = chunk.choices[0]?.finish_reason !== null;

        yield {
          content,
          done,
        };
      }
    } catch (error) {
      console.error('OpenAI streaming error:', error);
      throw new Error(`OpenAI streaming failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

