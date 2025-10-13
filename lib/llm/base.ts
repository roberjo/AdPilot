import type { LLMConfig, LLMResponse, LLMStreamChunk } from '@/types';

export interface LLMMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface LLMGenerateOptions {
  messages: LLMMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export abstract class BaseLLMProvider {
  protected config: LLMConfig;

  constructor(config: LLMConfig) {
    this.config = config;
  }

  abstract generate(options: LLMGenerateOptions): Promise<LLMResponse>;

  abstract generateStream(
    options: LLMGenerateOptions
  ): AsyncGenerator<LLMStreamChunk>;

  protected getTemperature(override?: number): number {
    return override ?? this.config.temperature ?? 0.7;
  }

  protected getMaxTokens(override?: number): number {
    return override ?? this.config.maxTokens ?? 2000;
  }

  // Helper to count tokens (approximate)
  protected estimateTokens(text: string): number {
    // Rough estimation: 1 token ≈ 4 characters
    return Math.ceil(text.length / 4);
  }
}

