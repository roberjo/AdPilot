import Anthropic from '@anthropic-ai/sdk';
import { BaseLLMProvider, type LLMGenerateOptions } from './base';
import type { LLMConfig, LLMResponse, LLMStreamChunk } from '@/types';

export class AnthropicProvider extends BaseLLMProvider {
  private client: Anthropic;

  constructor(config: LLMConfig) {
    super(config);
    this.client = new Anthropic({
      apiKey: config.apiKey,
    });
  }

  async generate(options: LLMGenerateOptions): Promise<LLMResponse> {
    try {
      // Separate system messages from other messages
      const systemMessage = options.messages.find((m) => m.role === 'system');
      const conversationMessages = options.messages.filter((m) => m.role !== 'system');

      const response = await this.client.messages.create({
        model: this.config.model,
        max_tokens: this.getMaxTokens(options.maxTokens),
        temperature: this.getTemperature(options.temperature),
        system: systemMessage?.content,
        messages: conversationMessages.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
      });

      const content =
        response.content[0]?.type === 'text' ? response.content[0].text : '';
      const tokensUsed = response.usage.input_tokens + response.usage.output_tokens;

      return {
        content,
        provider: 'anthropic',
        model: this.config.model,
        tokensUsed,
        metadata: {
          stopReason: response.stop_reason,
          id: response.id,
        },
      };
    } catch (error) {
      console.error('Anthropic API error:', error);
      throw new Error(`Anthropic generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async *generateStream(
    options: LLMGenerateOptions
  ): AsyncGenerator<LLMStreamChunk> {
    try {
      const systemMessage = options.messages.find((m) => m.role === 'system');
      const conversationMessages = options.messages.filter((m) => m.role !== 'system');

      const stream = await this.client.messages.create({
        model: this.config.model,
        max_tokens: this.getMaxTokens(options.maxTokens),
        temperature: this.getTemperature(options.temperature),
        system: systemMessage?.content,
        messages: conversationMessages.map((m) => ({
          role: m.role as 'user' | 'assistant',
          content: m.content,
        })),
        stream: true,
      });

      for await (const chunk of stream) {
        if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
          yield {
            content: chunk.delta.text,
            done: false,
          };
        } else if (chunk.type === 'message_stop') {
          yield {
            content: '',
            done: true,
          };
        }
      }
    } catch (error) {
      console.error('Anthropic streaming error:', error);
      throw new Error(`Anthropic streaming failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

