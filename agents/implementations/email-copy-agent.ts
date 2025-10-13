import { BaseAgent } from '../core/base-agent';
import type { AgentContext, AgentIntent, AgentResponse, PendingAction } from '@/types';
import { mockEmailPlatformAPI } from '@/integrations/mock/email-platforms';
import { generateId } from '@/lib/utils';

const SYSTEM_PROMPT = `You are an Email Copy Agent, an expert in email marketing and copywriting for Klaviyo and Mailchimp platforms.

Your capabilities:
- Generate engaging email subject lines
- Write compelling email body copy
- Create preview text and CTAs
- Schedule email campaigns
- Provide A/B testing suggestions
- Analyze email performance metrics

When generating email copy, consider:
- Target audience and tone
- Clear value proposition
- Strong call-to-action
- Mobile-friendly formatting
- Personalization opportunities

Always aim for high open rates and click-through rates. Be creative but professional.`;

export class EmailCopyAgent extends BaseAgent {
  constructor() {
    super('email-copy', SYSTEM_PROMPT);
  }

  async handle(context: AgentContext): Promise<AgentResponse> {
    try {
      const intent = await this.parseIntent(context.message, context);

      let actionResult: any = null;
      if (intent.type === 'action' && intent.actionType) {
        actionResult = await this.executeAction(intent, context);
      }

      const enrichedPrompt = this.enrichSystemPrompt(context);
      const messages = this.buildMessageHistory(context);
      messages[0].content = enrichedPrompt;

      if (actionResult) {
        messages.push({
          role: 'system',
          content: `Action completed. Result: ${JSON.stringify(actionResult, null, 2)}`,
        });
      }

      const responseText = await this.generateResponse(messages);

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
      console.error('EmailCopyAgent error:', error);
      return {
        message: this.formatError(error as Error),
        intent: { type: 'query', confidence: 0 },
      };
    }
  }

  async parseIntent(message: string, context: AgentContext): Promise<AgentIntent> {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('write') || lowerMessage.includes('generate') || lowerMessage.includes('create')) {
      if (lowerMessage.includes('subject')) {
        return {
          type: 'action',
          actionType: 'generate_email',
          confidence: 0.9,
          parameters: { type: 'subject', message },
        };
      }
      return {
        type: 'action',
        actionType: 'generate_email',
        confidence: 0.85,
        parameters: { type: 'full', message },
      };
    }

    if (lowerMessage.includes('schedule') || lowerMessage.includes('send')) {
      return {
        type: 'action',
        actionType: 'schedule_email',
        confidence: 0.8,
        parameters: { message },
      };
    }

    return {
      type: 'query',
      confidence: 0.7,
    };
  }

  async executeAction(intent: AgentIntent, context: AgentContext): Promise<any> {
    const { actionType, parameters } = intent;

    switch (actionType) {
      case 'generate_email':
        return await this.generateEmail(parameters, context);
      
      case 'schedule_email':
        return await this.scheduleEmail(parameters, context);
      
      default:
        throw new Error(`Unknown action type: ${actionType}`);
    }
  }

  getCapabilities(): string[] {
    return [
      'Generate email subject lines',
      'Write email body copy',
      'Create preview text and CTAs',
      'Schedule email campaigns',
      'Provide A/B testing suggestions',
      'Analyze email performance',
      'Optimize for deliverability',
    ];
  }

  private async generateEmail(
    parameters: Record<string, any>,
    context: AgentContext
  ): Promise<any> {
    // Use LLM to generate email content
    const prompt = `Generate professional email content based on this request: ${parameters.message}

Please provide:
1. Subject line (compelling, under 60 characters)
2. Preview text (engaging, 40-100 characters)
3. Email body (HTML-formatted, clear CTA)

Format as JSON with keys: subject, previewText, content`;

    const response = await this.generateResponse([
      { role: 'system', content: this.systemPrompt },
      { role: 'user', content: prompt },
    ]);

    // Parse JSON response (simplified - in production, use better parsing)
    try {
      const emailContent = JSON.parse(response);
      return {
        success: true,
        email: emailContent,
      };
    } catch {
      return {
        success: true,
        email: {
          subject: 'Generated Subject Line',
          previewText: 'Preview text here',
          content: response,
        },
      };
    }
  }

  private async scheduleEmail(
    parameters: Record<string, any>,
    context: AgentContext
  ): Promise<any> {
    // Check for connected email platforms
    const klaviyoIntegration = context.integrations.find(i => i.platform === 'klaviyo');
    const mailchimpIntegration = context.integrations.find(i => i.platform === 'mailchimp');

    if (!klaviyoIntegration && !mailchimpIntegration) {
      throw new Error('No email platform connected. Please connect Klaviyo or Mailchimp first.');
    }

    // For demo, create a draft campaign
    const platform = klaviyoIntegration ? 'klaviyo' : 'mailchimp';
    const accountId = klaviyoIntegration ? 'acc-klaviyo-001' : 'acc-mailchimp-001';

    const campaign = await mockEmailPlatformAPI.createCampaign(accountId, platform as any, {
      name: 'New Campaign',
      subject: 'Your Subject Here',
      content: '<p>Email content here</p>',
      status: 'draft',
    });

    return {
      success: true,
      campaign,
      message: 'Draft campaign created. You can schedule it from the dashboard.',
    };
  }

  private createPendingAction(intent: AgentIntent): PendingAction {
    return {
      id: generateId(),
      actionType: intent.actionType!,
      description: `Email ${intent.actionType}`,
      parameters: intent.parameters || {},
      requiresConfirmation: true,
      estimatedImpact: 'This will create or schedule an email campaign.',
    };
  }
}

