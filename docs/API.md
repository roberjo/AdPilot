# AdPilot API Documentation

This document describes the API endpoints and data structures used in AdPilot.

## Authentication

All API routes except public endpoints require authentication via Clerk. The middleware automatically protects routes.

### Headers
```
Authorization: Bearer <clerk_session_token>
```

## Endpoints

### Chat API

#### POST `/api/chat`

Main endpoint for conversational AI interactions.

**Request Body:**
```json
{
  "message": "Show me my campaign performance",
  "history": [
    {
      "id": "msg-123",
      "role": "user",
      "content": "Hello",
      "timestamp": "2024-10-13T10:00:00Z"
    }
  ]
}
```

**Response:**
```json
{
  "message": "Here's your campaign performance...",
  "intent": {
    "type": "query",
    "actionType": null,
    "confidence": 0.9,
    "parameters": {}
  },
  "actionRequired": null,
  "metadata": {
    "actionResult": null
  }
}
```

**Status Codes:**
- `200` - Success
- `400` - Bad request (missing message)
- `401` - Unauthorized
- `500` - Server error

### Agent-Specific Endpoints

#### POST `/api/agents/media-buyer`

Direct access to MediaBuyerAgent operations.

**Request Body:**
```json
{
  "action": "query_campaigns",
  "parameters": {
    "platform": "google-ads"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "campaigns": [...]
  }
}
```

#### POST `/api/agents/email-copy`

Email generation and management.

**Request Body:**
```json
{
  "action": "generate_email",
  "parameters": {
    "type": "promotional",
    "topic": "Summer Sale"
  }
}
```

**Response:**
```json
{
  "success": true,
  "email": {
    "subject": "Don't Miss Our Summer Sale!",
    "previewText": "Up to 50% off...",
    "content": "<html>...</html>"
  }
}
```

#### POST `/api/agents/analytics`

Performance analysis and insights.

**Request Body:**
```json
{
  "action": "analyze_performance",
  "parameters": {
    "dateRange": "last_30_days"
  }
}
```

**Response:**
```json
{
  "success": true,
  "analytics": {
    "summary": {
      "totalSpend": 29941,
      "totalRevenue": 97530,
      "overallROAS": 3.26
    },
    "topCampaigns": [...]
  }
}
```

#### POST `/api/agents/scheduler`

Task scheduling and automation.

**Request Body:**
```json
{
  "action": "schedule_task",
  "parameters": {
    "taskType": "report",
    "schedule": "daily",
    "time": "09:00"
  }
}
```

**Response:**
```json
{
  "success": true,
  "task": {
    "id": "task-123",
    "schedule": "0 9 * * *",
    "nextRun": "2024-10-14T09:00:00Z"
  }
}
```

### Integration Endpoints

#### GET `/api/integrations`

List all user integrations.

**Response:**
```json
{
  "integrations": [
    {
      "id": "int-123",
      "platform": "google-ads",
      "status": "connected",
      "accountId": "acc-001"
    }
  ]
}
```

#### POST `/api/integrations/:platform/connect`

Initiate OAuth flow for platform connection.

**Parameters:**
- `platform`: `google-ads`, `meta-ads`, `klaviyo`, `mailchimp`

**Response:**
```json
{
  "authUrl": "https://platform.com/oauth/authorize?..."
}
```

#### DELETE `/api/integrations/:id`

Disconnect an integration.

**Response:**
```json
{
  "success": true,
  "message": "Integration disconnected"
}
```

## Data Models

### User
```typescript
{
  id: string;
  clerkId: string;
  email: string;
  role: 'owner' | 'admin' | 'viewer';
  preferences: {
    defaultLLMProvider: 'openai' | 'anthropic' | 'google' | 'zai';
    notificationsEnabled: boolean;
    autoConfirmActions: boolean;
    customInstructions?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}
```

### Conversation
```typescript
{
  id: string;
  userId: string;
  title: string;
  messages: Message[];
  context?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}
```

### Message
```typescript
{
  id: string;
  conversationId: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  agentType?: 'media-buyer' | 'email-copy' | 'analytics' | 'scheduler';
  metadata?: {
    llmProvider?: string;
    tokensUsed?: number;
    actionTaken?: string;
    actionResult?: any;
    error?: string;
  };
  createdAt: Date;
}
```

### Campaign
```typescript
{
  id: string;
  platform: 'google-ads' | 'meta-ads' | 'tiktok-ads';
  accountId: string;
  name: string;
  status: 'active' | 'paused' | 'ended';
  budget: number;
  budgetType: 'daily' | 'lifetime';
  startDate: Date;
  endDate?: Date;
  metrics?: {
    impressions: number;
    clicks: number;
    conversions: number;
    spend: number;
    revenue: number;
    ctr: number;
    cpc: number;
    cpa: number;
    roas: number;
  };
}
```

### ActionLog
```typescript
{
  id: string;
  userId: string;
  conversationId?: string;
  agentType: 'media-buyer' | 'email-copy' | 'analytics' | 'scheduler';
  actionType: string;
  parameters: Record<string, any>;
  result?: any;
  status: 'pending' | 'completed' | 'failed' | 'cancelled';
  requiresConfirmation: boolean;
  confirmedAt?: Date;
  createdAt: Date;
}
```

## Error Responses

All errors follow this format:

```json
{
  "error": "Error message",
  "details": "Additional error details",
  "code": "ERROR_CODE"
}
```

### Common Error Codes

- `UNAUTHORIZED` - No valid authentication
- `FORBIDDEN` - Insufficient permissions
- `NOT_FOUND` - Resource not found
- `VALIDATION_ERROR` - Invalid request data
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `LLM_API_ERROR` - LLM provider error
- `INTEGRATION_ERROR` - Platform integration error

## Rate Limits

- Chat API: 60 requests per minute
- Agent APIs: 30 requests per minute
- Integration APIs: 10 requests per minute

## Webhooks

### Clerk Auth Webhooks

`POST /api/auth/webhook`

Receives user creation/update events from Clerk.

### Platform Webhooks (Future)

- `/api/webhooks/google-ads` - Google Ads events
- `/api/webhooks/meta-ads` - Meta Ads events
- `/api/webhooks/klaviyo` - Klaviyo events

## SDK Usage Examples

### JavaScript/TypeScript

```typescript
// Chat with AI
const response = await fetch('/api/chat', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    message: 'Show me my top campaigns',
    history: []
  })
});

const data = await response.json();
console.log(data.message);
```

### Python

```python
import requests

response = requests.post(
    'https://your-app.vercel.app/api/chat',
    json={
        'message': 'Increase budget by $100',
        'history': []
    },
    headers={
        'Authorization': f'Bearer {clerk_token}'
    }
)

print(response.json()['message'])
```

### cURL

```bash
curl -X POST https://your-app.vercel.app/api/chat \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_CLERK_TOKEN" \
  -d '{"message":"Show campaign performance","history":[]}'
```

## Best Practices

1. **Conversation Context**: Include recent message history for better context
2. **Error Handling**: Always handle potential errors gracefully
3. **Rate Limiting**: Implement exponential backoff for retries
4. **Token Management**: Refresh Clerk tokens before expiration
5. **Data Validation**: Validate user input before sending to API
6. **Streaming**: Use streaming endpoints for real-time responses
7. **Caching**: Cache conversation history locally to reduce API calls

## Testing

### Mock Data

All agents use mock data by default. To test with real APIs, connect actual integrations.

### Example Test Cases

```typescript
// Test chat API
describe('Chat API', () => {
  it('should respond to campaign queries', async () => {
    const response = await fetch('/api/chat', {
      method: 'POST',
      body: JSON.stringify({
        message: 'Show my campaigns'
      })
    });
    
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.message).toBeDefined();
  });
});
```

## Versioning

Current API version: `v1`

API versioning will be introduced in future releases. For now, all endpoints are unversioned.

## Support

For API support:
- GitHub Issues: [github.com/roberjo/AdPilot/issues](https://github.com/roberjo/AdPilot/issues)
- Email: api-support@adpilot.ai
- Documentation: [docs.adpilot.ai](https://docs.adpilot.ai)

