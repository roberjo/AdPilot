import { BaseLLMProvider, type LLMGenerateOptions } from './base';
import type { LLMConfig, LLMResponse, LLMStreamChunk } from '@/types';

// z.ai Provider (using their API format)
// Note: This is a placeholder implementation - adjust based on actual z.ai API documentation
export class ZaiProvider extends BaseLLMProvider {
  private apiUrl: string;

  constructor(config: LLMConfig) {
    super(config);
    this.apiUrl = process.env.ZAI_API_URL || 'https://api.z.ai';
  }

  async generate(options: LLMGenerateOptions): Promise<LLMResponse> {
    try {
      const response = await fetch(`${this.apiUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: options.messages,
          temperature: this.getTemperature(options.temperature),
          max_tokens: this.getMaxTokens(options.maxTokens),
        }),
      });

      if (!response.ok) {
        throw new Error(`z.ai API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || '';
      const tokensUsed = data.usage?.total_tokens || 0;

      return {
        content,
        provider: 'zai',
        model: this.config.model,
        tokensUsed,
        metadata: {
          id: data.id,
          finishReason: data.choices?.[0]?.finish_reason,
        },
      };
    } catch (error) {
      console.error('z.ai API error:', error);
      throw new Error(`z.ai generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async *generateStream(
    options: LLMGenerateOptions
  ): AsyncGenerator<LLMStreamChunk> {
    try {
      const response = await fetch(`${this.apiUrl}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.config.apiKey}`,
        },
        body: JSON.stringify({
          model: this.config.model,
          messages: options.messages,
          temperature: this.getTemperature(options.temperature),
          max_tokens: this.getMaxTokens(options.maxTokens),
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error(`z.ai API error: ${response.status} ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') {
              yield { content: '', done: true };
              return;
            }

            try {
              const parsed = JSON.parse(data);
              const content = parsed.choices?.[0]?.delta?.content || '';
              if (content) {
                yield { content, done: false };
              }
            } catch (e) {
              // Skip invalid JSON
            }
          }
        }
      }

      yield { content: '', done: true };
    } catch (error) {
      console.error('z.ai streaming error:', error);
      throw new Error(`z.ai streaming failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}

