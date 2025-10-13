import { BaseAgent } from '../core/base-agent';
import type { AgentContext, AgentIntent, AgentResponse, PendingAction } from '@/types';
import { mockGoogleAdsAPI } from '@/integrations/mock/google-ads';
import { mockMetaAdsAPI } from '@/integrations/mock/meta-ads';
import { generateId } from '@/lib/utils';

const SYSTEM_PROMPT = `You are a Media Buyer Agent, an expert in digital advertising campaigns across Google Ads and Meta Ads platforms.

Your capabilities:
- Query campaign performance and metrics
- Analyze ad spend, ROAS, CPA, CTR, and other KPIs
- Modify campaign budgets
- Pause and resume campaigns
- Provide optimization recommendations
- Create new campaigns

When users ask about campaigns, provide clear, actionable insights. Always be specific about numbers and metrics. 
When suggesting budget changes or campaign modifications, explain the reasoning based on performance data.

For any action that affects spend or campaign status, clearly state what you're going to do and ask for confirmation unless the user has auto-confirm enabled.`;

export class MediaBuyerAgent extends BaseAgent {
  constructor() {
    super('media-buyer', SYSTEM_PROMPT);
  }

  async handle(context: AgentContext): Promise<AgentResponse> {
    try {
      // Parse the user's intent
      const intent = await this.parseIntent(context.message, context);

      // Execute action if needed
      let actionResult: any = null;
      if (intent.type === 'action' && intent.actionType) {
        actionResult = await this.executeAction(intent, context);
      }

      // Generate response
      const enrichedPrompt = this.enrichSystemPrompt(context);
      const messages = this.buildMessageHistory(context);
      messages[0].content = enrichedPrompt; // Replace system prompt with enriched version

      // Add action result to context if available
      if (actionResult) {
        messages.push({
          role: 'system',
          content: `Action completed successfully. Result: ${JSON.stringify(actionResult, null, 2)}`,
        });
      }

      const responseText = await this.generateResponse(messages);

      // Check if action requires confirmation
      const actionRequired =
        intent.type === 'action' && this.requiresConfirmation(intent)
          ? this.createPendingAction(intent)
          : undefined;

      return {
        message: responseText,
        intent,
        actionRequired,
        metadata: {
          actionResult,
        },
      };
    } catch (error) {
      console.error('MediaBuyerAgent error:', error);
      return {
        message: this.formatError(error as Error),
        intent: { type: 'query', confidence: 0 },
      };
    }
  }

  async parseIntent(message: string, context: AgentContext): Promise<AgentIntent> {
    const lowerMessage = message.toLowerCase();

    // Check for budget modification
    if (lowerMessage.includes('budget') && 
        (lowerMessage.includes('increase') || lowerMessage.includes('decrease') || 
         lowerMessage.includes('change') || lowerMessage.includes('set'))) {
      return {
        type: 'action',
        actionType: 'modify_budget',
        confidence: 0.8,
        parameters: this.extractBudgetParameters(message),
      };
    }

    // Check for pause campaign
    if (lowerMessage.includes('pause') || lowerMessage.includes('stop')) {
      return {
        type: 'action',
        actionType: 'pause_campaign',
        confidence: 0.9,
        parameters: this.extractCampaignParameters(message),
      };
    }

    // Check for resume campaign
    if (lowerMessage.includes('resume') || lowerMessage.includes('restart') || lowerMessage.includes('activate')) {
      return {
        type: 'action',
        actionType: 'resume_campaign',
        confidence: 0.9,
        parameters: this.extractCampaignParameters(message),
      };
    }

    // Check for create campaign
    if (lowerMessage.includes('create') || lowerMessage.includes('launch') || lowerMessage.includes('new campaign')) {
      return {
        type: 'action',
        actionType: 'create_campaign',
        confidence: 0.85,
        parameters: this.extractCreateCampaignParameters(message),
      };
    }

    // Default to query
    return {
      type: 'query',
      confidence: 0.7,
    };
  }

  async executeAction(intent: AgentIntent, context: AgentContext): Promise<any> {
    const { actionType, parameters } = intent;

    switch (actionType) {
      case 'modify_budget':
        return await this.modifyBudget(parameters, context);
      
      case 'pause_campaign':
        return await this.pauseCampaign(parameters, context);
      
      case 'resume_campaign':
        return await this.resumeCampaign(parameters, context);
      
      case 'create_campaign':
        return await this.createCampaign(parameters, context);
      
      case 'query':
        return await this.queryCampaigns(parameters, context);
      
      default:
        throw new Error(`Unknown action type: ${actionType}`);
    }
  }

  getCapabilities(): string[] {
    return [
      'Query campaign performance metrics',
      'Analyze ROAS, CPA, CTR, and other KPIs',
      'Modify campaign budgets',
      'Pause and resume campaigns',
      'Create new campaigns',
      'Provide optimization recommendations',
      'Compare performance across platforms',
    ];
  }

  // Helper methods

  private extractBudgetParameters(message: string): Record<string, any> {
    const budget = this.extractCurrency(message);
    // Try to extract campaign name or ID
    return {
      budget,
      message,
    };
  }

  private extractCampaignParameters(message: string): Record<string, any> {
    return {
      message,
    };
  }

  private extractCreateCampaignParameters(message: string): Record<string, any> {
    const budget = this.extractCurrency(message);
    return {
      budget,
      message,
    };
  }

  // Action implementations

  private async modifyBudget(
    parameters: Record<string, any>,
    context: AgentContext
  ): Promise<any> {
    // This is a simplified implementation
    // In a real scenario, you'd need to identify which campaign to modify
    
    // For demo purposes, get the first active campaign
    const googleAccounts = context.adAccounts.filter(a => a.platform === 'google-ads');
    
    if (googleAccounts.length > 0) {
      const campaigns = await mockGoogleAdsAPI.getCampaigns(googleAccounts[0].accountId);
      const activeCampaign = campaigns.find(c => c.status === 'active');
      
      if (activeCampaign && parameters.budget) {
        const updated = await mockGoogleAdsAPI.updateBudget(activeCampaign.id, parameters.budget);
        return {
          success: true,
          campaign: updated,
          oldBudget: activeCampaign.budget,
          newBudget: parameters.budget,
        };
      }
    }

    throw new Error('No active campaigns found to modify budget');
  }

  private async pauseCampaign(
    parameters: Record<string, any>,
    context: AgentContext
  ): Promise<any> {
    const googleAccounts = context.adAccounts.filter(a => a.platform === 'google-ads');
    
    if (googleAccounts.length > 0) {
      const campaigns = await mockGoogleAdsAPI.getCampaigns(googleAccounts[0].accountId);
      const activeCampaign = campaigns.find(c => c.status === 'active');
      
      if (activeCampaign) {
        const updated = await mockGoogleAdsAPI.pauseCampaign(activeCampaign.id);
        return {
          success: true,
          campaign: updated,
        };
      }
    }

    throw new Error('No active campaigns found to pause');
  }

  private async resumeCampaign(
    parameters: Record<string, any>,
    context: AgentContext
  ): Promise<any> {
    const googleAccounts = context.adAccounts.filter(a => a.platform === 'google-ads');
    
    if (googleAccounts.length > 0) {
      const campaigns = await mockGoogleAdsAPI.getCampaigns(googleAccounts[0].accountId);
      const pausedCampaign = campaigns.find(c => c.status === 'paused');
      
      if (pausedCampaign) {
        const updated = await mockGoogleAdsAPI.resumeCampaign(pausedCampaign.id);
        return {
          success: true,
          campaign: updated,
        };
      }
    }

    throw new Error('No paused campaigns found to resume');
  }

  private async createCampaign(
    parameters: Record<string, any>,
    context: AgentContext
  ): Promise<any> {
    const googleAccounts = context.adAccounts.filter(a => a.platform === 'google-ads');
    
    if (googleAccounts.length > 0) {
      const campaign = await mockGoogleAdsAPI.createCampaign(googleAccounts[0].accountId, {
        name: 'New Campaign',
        budget: parameters.budget || 100,
        status: 'paused',
      });
      
      return {
        success: true,
        campaign,
      };
    }

    throw new Error('No Google Ads account connected');
  }

  private async queryCampaigns(
    parameters: Record<string, any>,
    context: AgentContext
  ): Promise<any> {
    const results: any = {
      googleAds: [],
      metaAds: [],
    };

    // Get Google Ads campaigns
    const googleAccounts = context.adAccounts.filter(a => a.platform === 'google-ads');
    for (const account of googleAccounts) {
      const campaigns = await mockGoogleAdsAPI.getCampaigns(account.accountId);
      results.googleAds.push(...campaigns);
    }

    // Get Meta Ads campaigns
    const metaAccounts = context.adAccounts.filter(a => a.platform === 'meta-ads');
    for (const account of metaAccounts) {
      const campaigns = await mockMetaAdsAPI.getCampaigns(account.accountId);
      results.metaAds.push(...campaigns);
    }

    return results;
  }

  private createPendingAction(intent: AgentIntent): PendingAction {
    return {
      id: generateId(),
      actionType: intent.actionType!,
      description: `${intent.actionType} action`,
      parameters: intent.parameters || {},
      requiresConfirmation: true,
      estimatedImpact: 'This action will modify your campaign settings.',
    };
  }
}

