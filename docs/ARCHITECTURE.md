# AdPilot Architecture

This document describes the technical architecture and design decisions behind AdPilot.

## System Overview

AdPilot is a conversational AI platform built on a multi-agent architecture where specialized AI agents handle different aspects of digital marketing management.

```
┌─────────────────────────────────────────────────────────┐
│                      User Interface                      │
│                     (Next.js + React)                    │
└─────────────────────┬───────────────────────────────────┘
                      │
                      │ HTTP/WebSocket
                      ▼
┌─────────────────────────────────────────────────────────┐
│                    API Layer (Next.js)                   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐    │
│  │ Chat API    │  │ Agent APIs  │  │Integration  │    │
│  │             │  │             │  │APIs         │    │
│  └─────────────┘  └─────────────┘  └─────────────┘    │
└─────────────────────┬───────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────┐
│                  Agent Orchestration                     │
│                                                          │
│  ┌──────────────────────────────────────────────┐      │
│  │         Agent Router                          │      │
│  │  (Determines which agent handles request)     │      │
│  └───┬──────────────────────────────────────────┘      │
│      │                                                   │
│      ├──► MediaBuyerAgent   (Campaign Management)       │
│      ├──► EmailCopyAgent    (Email Marketing)           │
│      ├──► AnalyticsAgent    (Performance Analysis)      │
│      └──► SchedulingAgent   (Automation)                │
│                                                          │
└─────────────────────┬───────────────────────────────────┘
                      │
         ┌────────────┼────────────┐
         │            │            │
         ▼            ▼            ▼
┌──────────────┐ ┌──────────┐ ┌──────────────┐
│ LLM Providers│ │ Supabase │ │  Ad Platform │
│ (Multi-LLM)  │ │(Database)│ │ Integrations │
│              │ │          │ │  (Mock/Real) │
│ • OpenAI     │ │ • Users  │ │ • Google Ads │
│ • Anthropic  │ │ • Convos │ │ • Meta Ads   │
│ • Google     │ │ • Memory │ │ • Klaviyo    │
│ • z.ai       │ │ • Logs   │ │ • Mailchimp  │
└──────────────┘ └──────────┘ └──────────────┘
```

## Core Components

### 1. Agent System

#### Agent Router
- **Location**: `agents/core/agent-router.ts`
- **Purpose**: Routes user requests to appropriate agent
- **Strategy**: Keyword matching + LLM classification

```typescript
class AgentRouter {
  async route(context: AgentContext): Promise<AgentResponse> {
    // 1. Analyze request
    // 2. Determine agent type
    // 3. Route to agent
    // 4. Return response
  }
}
```

#### Base Agent
- **Location**: `agents/core/base-agent.ts`
- **Purpose**: Abstract class for all agents
- **Features**:
  - Intent parsing
  - LLM integration
  - Context management
  - Action execution

```typescript
abstract class BaseAgent {
  abstract parseIntent(message: string): Promise<AgentIntent>;
  abstract executeAction(intent: AgentIntent): Promise<any>;
  abstract getCapabilities(): string[];
}
```

#### Context Manager
- **Location**: `agents/core/context-manager.ts`
- **Purpose**: Manages conversation context and memory
- **Responsibilities**:
  - Load user data
  - Maintain conversation history
  - Store/retrieve agent memory
  - Update conversation state

### 2. Specialized Agents

#### MediaBuyerAgent
- **Expertise**: Ad campaign management
- **Capabilities**:
  - Query campaign metrics
  - Modify budgets
  - Pause/resume campaigns
  - Optimize spending
- **Integrations**: Google Ads, Meta Ads

#### EmailCopyAgent
- **Expertise**: Email marketing
- **Capabilities**:
  - Generate subject lines
  - Write email copy
  - Schedule campaigns
  - A/B testing suggestions
- **Integrations**: Klaviyo, Mailchimp

#### AnalyticsAgent
- **Expertise**: Data analysis
- **Capabilities**:
  - Calculate KPIs
  - Compare platforms
  - Identify trends
  - Generate reports
- **Data Sources**: All connected platforms

#### SchedulingAgent
- **Expertise**: Automation
- **Capabilities**:
  - Schedule recurring tasks
  - Automate optimizations
  - Workflow management
  - Report generation
- **Dependencies**: All other agents

### 3. LLM Provider System

#### Multi-Provider Architecture

```typescript
interface LLMProvider {
  generate(options: LLMGenerateOptions): Promise<LLMResponse>;
  generateStream(options: LLMGenerateOptions): AsyncGenerator<LLMStreamChunk>;
}
```

**Supported Providers**:
1. **OpenAI** (GPT-4 Turbo)
   - Best for: General conversation, complex reasoning
   - Cost: Medium
   - Speed: Fast

2. **Anthropic** (Claude 3.5 Sonnet)
   - Best for: Long context, detailed analysis
   - Cost: Medium-High
   - Speed: Fast

3. **Google** (Gemini 1.5 Pro)
   - Best for: Multimodal tasks, cost efficiency
   - Cost: Low-Medium
   - Speed: Very Fast

4. **z.ai**
   - Best for: Custom use cases
   - Cost: Variable
   - Speed: Variable

#### Provider Selection
```typescript
class LLMFactory {
  static getProvider(type: LLMProvider): BaseLLMProvider {
    // Returns cached or new provider instance
  }
  
  static getDefaultProvider(): LLMProvider {
    // Returns user's preferred provider
  }
}
```

### 4. Integration Layer

#### Mock Integrations
- **Purpose**: Simulate ad platform APIs for testing
- **Features**:
  - Realistic sample data
  - Simulated delays
  - CRUD operations
  - Consistent API surface

```typescript
class MockGoogleAdsAPI {
  async getCampaigns(accountId: string): Promise<Campaign[]>
  async updateBudget(campaignId: string, budget: number): Promise<Campaign>
  async pauseCampaign(campaignId: string): Promise<Campaign>
}
```

#### Real Integrations (Future)
- OAuth 2.0 flows
- Token management
- Rate limiting
- Error handling
- Webhook support

### 5. Data Layer

#### Database Schema

**Core Tables**:
- `users` - User accounts and preferences
- `conversations` - Chat history
- `agent_memory` - Agent-specific memory
- `actions_log` - Audit trail

**Marketing Tables**:
- `ad_accounts` - Connected accounts
- `integrations` - OAuth tokens
- `scheduled_tasks` - Automation jobs

**Billing Tables** (Future):
- `subscriptions` - User plans
- `usage_tracking` - Usage metrics

#### Data Flow

```
User Request → API → Agent Router → Specific Agent
                ↓                        ↓
           Context Manager          LLM Provider
                ↓                        ↓
           Supabase ←──────────── Agent Response
                ↓
           User Interface
```

## Design Patterns

### 1. Strategy Pattern (Agent Selection)
```typescript
interface Agent {
  handle(context: AgentContext): Promise<AgentResponse>;
}

class AgentRouter {
  private agents: Map<AgentType, Agent>;
  
  route(context: AgentContext): Promise<AgentResponse> {
    const agentType = this.determineAgent(context);
    const agent = this.agents.get(agentType);
    return agent.handle(context);
  }
}
```

### 2. Factory Pattern (LLM Providers)
```typescript
class LLMFactory {
  static createProvider(type: LLMProvider): BaseLLMProvider {
    switch (type) {
      case 'openai': return new OpenAIProvider();
      case 'anthropic': return new AnthropicProvider();
      // ...
    }
  }
}
```

### 3. Repository Pattern (Data Access)
```typescript
class ConversationRepository {
  async findById(id: string): Promise<Conversation>;
  async create(data: CreateConversation): Promise<Conversation>;
  async update(id: string, data: UpdateConversation): Promise<Conversation>;
}
```

### 4. Decorator Pattern (Agent Enhancement)
```typescript
class CachedAgent extends BaseAgent {
  constructor(private agent: BaseAgent) {
    super();
  }
  
  async handle(context: AgentContext): Promise<AgentResponse> {
    const cached = this.checkCache(context);
    if (cached) return cached;
    
    const response = await this.agent.handle(context);
    this.saveCache(context, response);
    return response;
  }
}
```

## Security Architecture

### Authentication Flow

```
1. User → Clerk (OAuth/Email/Password)
2. Clerk → JWT Token
3. Token → Middleware → Verify
4. Verified → API Handler
5. API → Supabase (with user context)
6. Supabase → RLS Check → Data
```

### Data Security

1. **At Rest**:
   - OAuth tokens encrypted in database
   - Sensitive data encrypted with pgcrypto
   - Row Level Security on all tables

2. **In Transit**:
   - HTTPS only
   - JWT tokens for authentication
   - API keys in environment variables

3. **Access Control**:
   - Role-based permissions
   - User can only access own data
   - Audit logging for all actions

## Performance Optimizations

### 1. Caching Strategy

```typescript
// LLM Response Caching
class CachedLLMProvider extends BaseLLMProvider {
  private cache = new Map<string, LLMResponse>();
  
  async generate(options: LLMGenerateOptions): Promise<LLMResponse> {
    const key = this.getCacheKey(options);
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }
    const response = await super.generate(options);
    this.cache.set(key, response);
    return response;
  }
}
```

### 2. Database Optimization
- Indexes on frequently queried columns
- Connection pooling
- Materialized views for analytics
- Pagination for large result sets

### 3. API Optimization
- Edge Functions for low latency
- Response streaming for LLM
- Request batching
- Rate limiting

## Scalability Considerations

### Horizontal Scaling
- Stateless API design
- Database connection pooling
- LLM request queueing
- CDN for static assets

### Vertical Scaling
- Optimize database queries
- Implement caching layers
- Use cheaper LLM models when possible
- Batch similar requests

### Cost Optimization
```typescript
class CostOptimizedRouter extends AgentRouter {
  determineAgent(context: AgentContext): AgentType {
    // Use simpler models for basic queries
    if (this.isSimpleQuery(context)) {
      return this.getModelTier('basic');
    }
    return super.determineAgent(context);
  }
}
```

## Error Handling

### Error Hierarchy
```typescript
class AdPilotError extends Error {
  constructor(message: string, public code: string) {
    super(message);
  }
}

class LLMError extends AdPilotError {}
class IntegrationError extends AdPilotError {}
class ValidationError extends AdPilotError {}
```

### Retry Strategy
```typescript
async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3
): Promise<T> {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error) {
      if (i === maxRetries - 1) throw error;
      await sleep(Math.pow(2, i) * 1000);
    }
  }
}
```

## Monitoring & Observability

### Logging Strategy
- Error logging to Sentry
- Performance monitoring with Vercel Analytics
- Custom events for key user actions
- LLM usage tracking

### Metrics to Track
- Response time per agent
- LLM token usage
- API error rates
- User engagement
- Cost per conversation

## Future Enhancements

### Phase 2
- Real OAuth integrations
- Write operations for campaigns
- Advanced permission system
- Multi-agent collaboration

### Phase 3
- Streaming responses in UI
- Voice interface
- Mobile app
- Advanced analytics

### Phase 4
- Custom agent creation
- Agent marketplace
- White-label options
- Enterprise features

## Development Guidelines

### Adding a New Agent

1. Create agent class extending `BaseAgent`
2. Implement required methods
3. Add to `AgentRouter`
4. Create API endpoint
5. Add tests
6. Update documentation

### Adding a New Integration

1. Create mock implementation in `integrations/mock/`
2. Define TypeScript interfaces
3. Implement CRUD operations
4. Add to Context Manager
5. Test with agents

### Adding a New LLM Provider

1. Create provider class extending `BaseLLMProvider`
2. Implement `generate` and `generateStream`
3. Add to `LLMFactory`
4. Update environment variables
5. Test with agents

## References

- [Next.js Documentation](https://nextjs.org/docs)
- [Clerk Documentation](https://clerk.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [OpenAI API Reference](https://platform.openai.com/docs)
- [Anthropic API Reference](https://docs.anthropic.com)

