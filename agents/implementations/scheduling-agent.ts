import { BaseAgent } from '../core/base-agent';
import type { AgentContext, AgentIntent, AgentResponse, PendingAction } from '@/types';
import { generateId, isValidCron } from '@/lib/utils';
import { supabaseAdmin } from '@/lib/db/supabase';

const SYSTEM_PROMPT = `You are a Scheduling Agent, an expert in marketing automation and task scheduling.

Your capabilities:
- Schedule recurring campaign optimizations
- Set up automated reports
- Create scheduled budget adjustments
- Configure email campaign automation
- Manage multi-step workflows

When scheduling tasks, consider:
- Optimal timing for the action
- Frequency and recurrence patterns
- Dependencies between tasks
- User's timezone and business hours

Always confirm the schedule details before creating automated tasks.`;

export class SchedulingAgent extends BaseAgent {
  constructor() {
    super('scheduler', SYSTEM_PROMPT);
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
          content: `Scheduling completed. Result: ${JSON.stringify(actionResult, null, 2)}`,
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
      console.error('SchedulingAgent error:', error);
      return {
        message: this.formatError(error as Error),
        intent: { type: 'query', confidence: 0 },
      };
    }
  }

  async parseIntent(message: string, context: AgentContext): Promise<AgentIntent> {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('schedule') || lowerMessage.includes('automate')) {
      if (lowerMessage.includes('report')) {
        return {
          type: 'action',
          actionType: 'schedule_task',
          confidence: 0.85,
          parameters: { taskType: 'report', message },
        };
      }
      
      return {
        type: 'action',
        actionType: 'schedule_task',
        confidence: 0.8,
        parameters: { taskType: 'general', message },
      };
    }

    if (lowerMessage.includes('recurring') || lowerMessage.includes('daily') || 
        lowerMessage.includes('weekly') || lowerMessage.includes('monthly')) {
      return {
        type: 'action',
        actionType: 'schedule_task',
        confidence: 0.9,
        parameters: { recurring: true, message },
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
      case 'schedule_task':
        return await this.scheduleTask(parameters, context);
      
      default:
        throw new Error(`Unknown action type: ${actionType}`);
    }
  }

  getCapabilities(): string[] {
    return [
      'Schedule recurring campaign optimizations',
      'Set up automated reports',
      'Create scheduled budget adjustments',
      'Configure email automation',
      'Manage workflow automation',
      'Set up alerts and notifications',
    ];
  }

  private async scheduleTask(
    parameters: Record<string, any>,
    context: AgentContext
  ): Promise<any> {
    // Parse the request to determine schedule
    const schedule = this.parseSchedule(parameters.message);

    // Create scheduled task in database
    const task = {
      id: generateId(),
      user_id: context.userId,
      agent_type: 'scheduler',
      action_type: parameters.taskType || 'general',
      parameters: parameters,
      schedule: schedule.cron,
      is_active: true,
      next_run_at: schedule.nextRun.toISOString(),
    };

    try {
      const { error } = await supabaseAdmin
        .from('scheduled_tasks')
        .insert(task);

      if (error) throw error;

      return {
        success: true,
        task: {
          ...task,
          scheduleDescription: schedule.description,
        },
      };
    } catch (error) {
      console.error('Error creating scheduled task:', error);
      throw new Error('Failed to create scheduled task');
    }
  }

  private parseSchedule(message: string): {
    cron: string;
    description: string;
    nextRun: Date;
  } {
    const lowerMessage = message.toLowerCase();

    // Daily
    if (lowerMessage.includes('daily') || lowerMessage.includes('every day')) {
      return {
        cron: '0 9 * * *', // 9 AM daily
        description: 'Daily at 9:00 AM',
        nextRun: this.getNextRunTime('0 9 * * *'),
      };
    }

    // Weekly
    if (lowerMessage.includes('weekly') || lowerMessage.includes('every week')) {
      return {
        cron: '0 9 * * 1', // 9 AM Monday
        description: 'Weekly on Monday at 9:00 AM',
        nextRun: this.getNextRunTime('0 9 * * 1'),
      };
    }

    // Monthly
    if (lowerMessage.includes('monthly') || lowerMessage.includes('every month')) {
      return {
        cron: '0 9 1 * *', // 9 AM on 1st of month
        description: 'Monthly on the 1st at 9:00 AM',
        nextRun: this.getNextRunTime('0 9 1 * *'),
      };
    }

    // Default: daily
    return {
      cron: '0 9 * * *',
      description: 'Daily at 9:00 AM',
      nextRun: this.getNextRunTime('0 9 * * *'),
    };
  }

  private getNextRunTime(cron: string): Date {
    // Simplified - in production, use a proper cron parser
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    return tomorrow;
  }

  private createPendingAction(intent: AgentIntent): PendingAction {
    return {
      id: generateId(),
      actionType: intent.actionType!,
      description: 'Schedule automated task',
      parameters: intent.parameters || {},
      requiresConfirmation: true,
      estimatedImpact: 'This will create a recurring automated task.',
    };
  }
}

