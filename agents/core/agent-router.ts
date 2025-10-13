import type { AgentContext, AgentResponse, AgentType } from '@/types';
import { BaseAgent } from './base-agent';
import { MediaBuyerAgent } from '../implementations/media-buyer-agent';
import { EmailCopyAgent } from '../implementations/email-copy-agent';
import { AnalyticsAgent } from '../implementations/analytics-agent';
import { SchedulingAgent } from '../implementations/scheduling-agent';
import { getLLMProvider } from '@/lib/llm';

export class AgentRouter {
  private agents: Map<AgentType, BaseAgent>;

  constructor() {
    this.agents = new Map();
    this.initializeAgents();
  }

  private initializeAgents() {
    this.agents.set('media-buyer', new MediaBuyerAgent());
    this.agents.set('email-copy', new EmailCopyAgent());
    this.agents.set('analytics', new AnalyticsAgent());
    this.agents.set('scheduler', new SchedulingAgent());
  }

  // Route request to appropriate agent
  async route(context: AgentContext): Promise<AgentResponse> {
    try {
      // Determine which agent should handle the request
      const agentType = await this.determineAgent(context);
      
      // Get the agent
      const agent = this.agents.get(agentType);
      if (!agent) {
        throw new Error(`Agent ${agentType} not found`);
      }

      // Handle the request
      return await agent.handle(context);
    } catch (error) {
      console.error('Agent routing error:', error);
      return this.createErrorResponse(error as Error);
    }
  }

  // Determine which agent should handle the request
  private async determineAgent(context: AgentContext): Promise<AgentType> {
    const message = context.message.toLowerCase();

    // Simple keyword-based routing (can be enhanced with ML)
    const routingRules = [
      {
        type: 'media-buyer' as AgentType,
        keywords: [
          'campaign', 'budget', 'ads', 'pause', 'resume', 'google ads', 'meta ads',
          'facebook', 'instagram', 'cpc', 'ctr', 'roas', 'spend', 'advertising'
        ],
      },
      {
        type: 'email-copy' as AgentType,
        keywords: [
          'email', 'newsletter', 'subject line', 'klaviyo', 'mailchimp',
          'mail', 'send', 'subscriber', 'copy', 'write'
        ],
      },
      {
        type: 'analytics' as AgentType,
        keywords: [
          'analyze', 'report', 'performance', 'metrics', 'data', 'insights',
          'trend', 'compare', 'roi', 'revenue', 'conversion'
        ],
      },
      {
        type: 'scheduler' as AgentType,
        keywords: [
          'schedule', 'automate', 'recurring', 'cron', 'weekly', 'daily',
          'monthly', 'automation', 'task'
        ],
      },
    ];

    // Count keyword matches
    const scores: { type: AgentType; score: number }[] = routingRules.map((rule) => {
      const score = rule.keywords.filter((keyword) => message.includes(keyword)).length;
      return { type: rule.type, score };
    });

    // Sort by score
    scores.sort((a, b) => b.score - a.score);

    // If top score is 0, use LLM to determine agent
    if (scores[0].score === 0) {
      return await this.llmDetermineAgent(context);
    }

    return scores[0].type;
  }

  // Use LLM to determine appropriate agent when keywords don't match
  private async llmDetermineAgent(context: AgentContext): Promise<AgentType> {
    try {
      const llm = getLLMProvider();
      
      const systemPrompt = `You are an AI routing system. Determine which specialized agent should handle the user's request.

Available agents:
1. media-buyer: Handles advertising campaigns, budgets, ad platform operations (Google Ads, Meta Ads)
2. email-copy: Handles email marketing, copywriting, Klaviyo/Mailchimp operations
3. analytics: Handles data analysis, performance reports, insights, trends
4. scheduler: Handles automation, scheduling recurring tasks

Respond with ONLY the agent type, nothing else.`;

      const response = await llm.generate({
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: context.message },
        ],
        temperature: 0.1, // Low temperature for consistent routing
      });

      const agentType = response.content.trim().toLowerCase() as AgentType;
      
      // Validate response
      if (this.agents.has(agentType)) {
        return agentType;
      }

      // Default to analytics for ambiguous queries
      return 'analytics';
    } catch (error) {
      console.error('LLM routing error:', error);
      return 'analytics'; // Safe default
    }
  }

  // Get all available agents and their capabilities
  getCapabilities(): Record<AgentType, string[]> {
    const capabilities: Record<string, string[]> = {};
    
    this.agents.forEach((agent, type) => {
      capabilities[type] = agent.getCapabilities();
    });

    return capabilities as Record<AgentType, string[]>;
  }

  // Create error response
  private createErrorResponse(error: Error): AgentResponse {
    return {
      message: `I encountered an error: ${error.message}. Please try rephrasing your request.`,
      intent: {
        type: 'query',
        confidence: 0,
      },
      metadata: {
        error: error.message,
      },
    };
  }
}

// Singleton instance
export const agentRouter = new AgentRouter();

