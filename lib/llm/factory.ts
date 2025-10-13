import type { LLMProvider, LLMConfig } from '@/types';
import { BaseLLMProvider } from './base';
import { OpenAIProvider } from './openai';
import { AnthropicProvider } from './anthropic';
import { GoogleProvider } from './google';
import { ZaiProvider } from './zai';

const DEFAULT_MODELS: Record<LLMProvider, string> = {
  openai: 'gpt-4-turbo-preview',
  anthropic: 'claude-3-5-sonnet-20241022',
  google: 'gemini-1.5-pro',
  zai: 'zai-default', // Adjust based on actual z.ai model names
};

export class LLMFactory {
  private static providers: Map<LLMProvider, BaseLLMProvider> = new Map();

  static getProvider(
    providerType: LLMProvider,
    config?: Partial<LLMConfig>
  ): BaseLLMProvider {
    // Check if provider is already instantiated
    const cached = this.providers.get(providerType);
    if (cached && !config) {
      return cached;
    }

    // Get API key from environment
    const apiKey = this.getApiKey(providerType);
    if (!apiKey) {
      throw new Error(`API key not found for provider: ${providerType}`);
    }

    // Merge with defaults
    const fullConfig: LLMConfig = {
      provider: providerType,
      model: config?.model || DEFAULT_MODELS[providerType],
      temperature: config?.temperature ?? 0.7,
      maxTokens: config?.maxTokens ?? 2000,
      apiKey,
    };

    // Create provider instance
    const provider = this.createProvider(providerType, fullConfig);

    // Cache if using default config
    if (!config) {
      this.providers.set(providerType, provider);
    }

    return provider;
  }

  private static createProvider(
    type: LLMProvider,
    config: LLMConfig
  ): BaseLLMProvider {
    switch (type) {
      case 'openai':
        return new OpenAIProvider(config);
      case 'anthropic':
        return new AnthropicProvider(config);
      case 'google':
        return new GoogleProvider(config);
      case 'zai':
        return new ZaiProvider(config);
      default:
        throw new Error(`Unknown provider type: ${type}`);
    }
  }

  private static getApiKey(provider: LLMProvider): string | undefined {
    switch (provider) {
      case 'openai':
        return process.env.OPENAI_API_KEY;
      case 'anthropic':
        return process.env.ANTHROPIC_API_KEY;
      case 'google':
        return process.env.GOOGLE_GENERATIVE_AI_API_KEY;
      case 'zai':
        return process.env.ZAI_API_KEY;
      default:
        return undefined;
    }
  }

  // Get default provider from environment or fallback
  static getDefaultProvider(): LLMProvider {
    const defaultProvider = process.env.DEFAULT_LLM_PROVIDER as LLMProvider;
    if (defaultProvider && this.isValidProvider(defaultProvider)) {
      return defaultProvider;
    }
    return 'openai'; // Fallback
  }

  static isValidProvider(provider: string): provider is LLMProvider {
    return ['openai', 'anthropic', 'google', 'zai'].includes(provider);
  }

  // Get available providers (those with API keys configured)
  static getAvailableProviders(): LLMProvider[] {
    const providers: LLMProvider[] = [];
    
    if (process.env.OPENAI_API_KEY) providers.push('openai');
    if (process.env.ANTHROPIC_API_KEY) providers.push('anthropic');
    if (process.env.GOOGLE_GENERATIVE_AI_API_KEY) providers.push('google');
    if (process.env.ZAI_API_KEY) providers.push('zai');
    
    return providers;
  }

  // Clear cached providers (useful for testing or config changes)
  static clearCache(): void {
    this.providers.clear();
  }
}

// Export convenience function
export function getLLMProvider(
  providerType?: LLMProvider,
  config?: Partial<LLMConfig>
): BaseLLMProvider {
  const provider = providerType || LLMFactory.getDefaultProvider();
  return LLMFactory.getProvider(provider, config);
}

