// Core application types

export type UserRole = 'owner' | 'admin' | 'viewer';

export type LLMProvider = 'openai' | 'anthropic' | 'google' | 'zai';

export type AgentType = 'media-buyer' | 'email-copy' | 'analytics' | 'scheduler';

export type IntegrationPlatform = 'google-ads' | 'meta-ads' | 'tiktok-ads' | 'klaviyo' | 'mailchimp' | 'ga4';

export type ActionType = 
  | 'query'
  | 'modify_budget'
  | 'pause_campaign'
  | 'resume_campaign'
  | 'create_campaign'
  | 'generate_email'
  | 'schedule_email'
  | 'generate_report'
  | 'schedule_task';

export interface User {
  id: string;
  clerkId: string;
  email: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
  preferences?: UserPreferences;
}

export interface UserPreferences {
  defaultLLMProvider: LLMProvider;
  notificationsEnabled: boolean;
  autoConfirmActions: boolean;
  customInstructions?: string;
}

export interface AdAccount {
  id: string;
  userId: string;
  platform: IntegrationPlatform;
  accountId: string;
  accountName: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Integration {
  id: string;
  userId: string;
  platform: IntegrationPlatform;
  accessToken: string; // Encrypted in DB
  refreshToken?: string; // Encrypted in DB
  tokenExpiresAt?: Date;
  scopes: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Conversation {
  id: string;
  userId: string;
  title: string;
  messages: Message[];
  context?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Message {
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  agentType?: AgentType;
  metadata?: MessageMetadata;
  createdAt: Date;
}

export interface MessageMetadata {
  llmProvider?: LLMProvider;
  tokensUsed?: number;
  actionTaken?: ActionType;
  actionResult?: any;
  error?: string;
}

export interface AgentMemory {
  id: string;
  userId: string;
  agentType: AgentType;
  key: string;
  value: any;
  expiresAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface ActionLog {
  id: string;
  userId: string;
  conversationId?: string;
  agentType: AgentType;
  actionType: ActionType;
  parameters: Record<string, any>;
  result?: any;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  error?: string;
  requiresConfirmation: boolean;
  confirmedAt?: Date;
  createdAt: Date;
  completedAt?: Date;
}

export interface ScheduledTask {
  id: string;
  userId: string;
  agentType: AgentType;
  actionType: ActionType;
  parameters: Record<string, any>;
  schedule: string; // Cron expression
  isActive: boolean;
  lastRunAt?: Date;
  nextRunAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// LLM Provider Types

export interface LLMConfig {
  provider: LLMProvider;
  model: string;
  temperature?: number;
  maxTokens?: number;
  apiKey: string;
}

export interface LLMResponse {
  content: string;
  provider: LLMProvider;
  model: string;
  tokensUsed?: number;
  metadata?: Record<string, any>;
}

export interface LLMStreamChunk {
  content: string;
  done: boolean;
}

// Agent Types

export interface AgentContext {
  userId: string;
  conversationId: string;
  message: string;
  history: Message[];
  integrations: Integration[];
  adAccounts: AdAccount[];
  userPreferences?: UserPreferences;
}

export interface AgentIntent {
  type: 'query' | 'action' | 'insight';
  actionType?: ActionType;
  confidence: number;
  parameters?: Record<string, any>;
}

export interface AgentResponse {
  message: string;
  intent: AgentIntent;
  actionRequired?: PendingAction;
  metadata?: Record<string, any>;
}

export interface PendingAction {
  id: string;
  actionType: ActionType;
  description: string;
  parameters: Record<string, any>;
  requiresConfirmation: boolean;
  estimatedImpact?: string;
}

// Campaign & Ad Platform Types

export interface Campaign {
  id: string;
  platform: IntegrationPlatform;
  accountId: string;
  name: string;
  status: 'active' | 'paused' | 'ended';
  budget: number;
  budgetType: 'daily' | 'lifetime';
  startDate: Date;
  endDate?: Date;
  metrics?: CampaignMetrics;
  createdAt: Date;
  updatedAt: Date;
}

export interface CampaignMetrics {
  impressions: number;
  clicks: number;
  conversions: number;
  spend: number;
  revenue: number;
  ctr: number; // Click-through rate
  cpc: number; // Cost per click
  cpa: number; // Cost per acquisition
  roas: number; // Return on ad spend
  updatedAt: Date;
}

export interface EmailCampaign {
  id: string;
  platform: 'klaviyo' | 'mailchimp';
  accountId: string;
  name: string;
  subject: string;
  previewText?: string;
  content: string;
  status: 'draft' | 'scheduled' | 'sent';
  scheduledAt?: Date;
  sentAt?: Date;
  metrics?: EmailMetrics;
  createdAt: Date;
  updatedAt: Date;
}

export interface EmailMetrics {
  sent: number;
  delivered: number;
  opened: number;
  clicked: number;
  bounced: number;
  unsubscribed: number;
  openRate: number;
  clickRate: number;
  updatedAt: Date;
}

// Subscription & Billing Types

export type SubscriptionTier = 'starter' | 'growth' | 'pro';

export interface Subscription {
  id: string;
  userId: string;
  tier: SubscriptionTier;
  status: 'active' | 'cancelled' | 'past_due' | 'trialing';
  stripeCustomerId: string;
  stripeSubscriptionId: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  cancelAtPeriodEnd: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface UsageTracking {
  id: string;
  userId: string;
  subscriptionId: string;
  period: string; // YYYY-MM format
  chatMessages: number;
  actionsExecuted: number;
  tokensUsed: number;
  cost: number;
  createdAt: Date;
  updatedAt: Date;
}

export const SUBSCRIPTION_LIMITS = {
  starter: {
    integrations: 1,
    chatMessagesPerMonth: 500,
    actionsPerMonth: 50,
  },
  growth: {
    integrations: 5,
    chatMessagesPerMonth: 2000,
    actionsPerMonth: 200,
  },
  pro: {
    integrations: -1, // unlimited
    chatMessagesPerMonth: -1, // unlimited
    actionsPerMonth: -1, // unlimited
  },
} as const;

