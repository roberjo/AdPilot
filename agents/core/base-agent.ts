import type { AgentContext, AgentIntent, AgentResponse, AgentType, LLMProvider } from '@/types';
import { getLLMProvider } from '@/lib/llm';
import type { LLMMessage } from '@/lib/llm/base';

export abstract class BaseAgent {
  protected agentType: AgentType;
  protected systemPrompt: string;

  constructor(agentType: AgentType, systemPrompt: string) {
    this.agentType = agentType;
    this.systemPrompt = systemPrompt;
  }

  // Main entry point for handling user requests
  abstract handle(context: AgentContext): Promise<AgentResponse>;

  // Parse user intent from message
  abstract parseIntent(message: string, context: AgentContext): Promise<AgentIntent>;

  // Execute specific actions
  abstract executeAction(
    intent: AgentIntent,
    context: AgentContext
  ): Promise<any>;

  // Get agent capabilities description
  abstract getCapabilities(): string[];

  // Generate response using LLM
  protected async generateResponse(
    messages: LLMMessage[],
    provider?: LLMProvider
  ): Promise<string> {
    const llmProvider = getLLMProvider(provider);
    const response = await llmProvider.generate({ messages });
    return response.content;
  }

  // Build message history for LLM
  protected buildMessageHistory(context: AgentContext): LLMMessage[] {
    const messages: LLMMessage[] = [
      {
        role: 'system',
        content: this.systemPrompt,
      },
    ];

    // Add recent conversation history (last 10 messages)
    const recentHistory = context.history.slice(-10);
    for (const msg of recentHistory) {
      messages.push({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      });
    }

    // Add current message
    messages.push({
      role: 'user',
      content: context.message,
    });

    return messages;
  }

  // Add context information to the system prompt
  protected enrichSystemPrompt(context: AgentContext): string {
    let enriched = this.systemPrompt;

    // Add available integrations
    if (context.integrations.length > 0) {
      enriched += '\n\nAvailable integrations:\n';
      context.integrations.forEach((integration) => {
        enriched += `- ${integration.platform} (${integration.isActive ? 'active' : 'inactive'})\n`;
      });
    }

    // Add ad accounts
    if (context.adAccounts.length > 0) {
      enriched += '\n\nConnected ad accounts:\n';
      context.adAccounts.forEach((account) => {
        enriched += `- ${account.platform}: ${account.accountName} (${account.accountId})\n`;
      });
    }

    // Add user preferences
    if (context.userPreferences) {
      enriched += '\n\nUser preferences:\n';
      if (context.userPreferences.customInstructions) {
        enriched += `Custom instructions: ${context.userPreferences.customInstructions}\n`;
      }
      enriched += `Auto-confirm actions: ${context.userPreferences.autoConfirmActions ? 'Yes' : 'No'}\n`;
    }

    return enriched;
  }

  // Extract numerical values from text
  protected extractNumber(text: string): number | null {
    const match = text.match(/\d+(\.\d+)?/);
    return match ? parseFloat(match[0]) : null;
  }

  // Extract currency values
  protected extractCurrency(text: string): number | null {
    const match = text.match(/\$?\s*(\d+(?:,\d{3})*(?:\.\d{2})?)/);
    return match ? parseFloat(match[1].replace(/,/g, '')) : null;
  }

  // Check if action requires confirmation
  protected requiresConfirmation(intent: AgentIntent): boolean {
    const confirmationRequiredActions = [
      'modify_budget',
      'pause_campaign',
      'create_campaign',
      'schedule_email',
    ];
    return confirmationRequiredActions.includes(intent.actionType || '');
  }

  // Format error message for user
  protected formatError(error: Error): string {
    return `I encountered an error while processing your request: ${error.message}. Please try again or rephrase your request.`;
  }

  // Get agent name for logging and display
  getAgentName(): string {
    return this.agentType.split('-').map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ') + ' Agent';
  }
}

