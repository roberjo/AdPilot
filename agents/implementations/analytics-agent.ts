import { BaseAgent } from '../core/base-agent';
import type { AgentContext, AgentIntent, AgentResponse } from '@/types';
import { mockGoogleAdsAPI } from '@/integrations/mock/google-ads';
import { mockMetaAdsAPI } from '@/integrations/mock/meta-ads';
import { mockEmailPlatformAPI } from '@/integrations/mock/email-platforms';
import { calculateROAS, calculateCTR, calculateCPA, calculateCPC } from '@/lib/utils';

const SYSTEM_PROMPT = `You are an Analytics Agent, an expert in marketing data analysis and performance insights.

Your capabilities:
- Analyze campaign performance across platforms
- Calculate and interpret KPIs (ROAS, CPA, CTR, CPC)
- Identify trends and patterns
- Provide actionable recommendations
- Generate comparative reports
- Forecast performance based on historical data

When analyzing data, provide:
- Clear interpretation of metrics
- Comparison to industry benchmarks when relevant
- Specific, actionable recommendations
- Data-driven insights

Always cite specific numbers and timeframes in your analysis.`;

export class AnalyticsAgent extends BaseAgent {
  constructor() {
    super('analytics', SYSTEM_PROMPT);
  }

  async handle(context: AgentContext): Promise<AgentResponse> {
    try {
      const intent = await this.parseIntent(context.message, context);

      let actionResult: any = null;
      if (intent.type === 'action' || intent.type === 'insight') {
        actionResult = await this.executeAction(intent, context);
      }

      const enrichedPrompt = this.enrichSystemPrompt(context);
      const messages = this.buildMessageHistory(context);
      messages[0].content = enrichedPrompt;

      if (actionResult) {
        messages.push({
          role: 'system',
          content: `Analysis results: ${JSON.stringify(actionResult, null, 2)}

Based on this data, provide insights and recommendations to the user.`,
        });
      }

      const responseText = await this.generateResponse(messages);

      return {
        message: responseText,
        intent,
        metadata: {
          analyticsData: actionResult,
        },
      };
    } catch (error) {
      console.error('AnalyticsAgent error:', error);
      return {
        message: this.formatError(error as Error),
        intent: { type: 'query', confidence: 0 },
      };
    }
  }

  async parseIntent(message: string, context: AgentContext): Promise<AgentIntent> {
    const lowerMessage = message.toLowerCase();

    if (lowerMessage.includes('analyze') || lowerMessage.includes('performance')) {
      return {
        type: 'insight',
        actionType: 'generate_report',
        confidence: 0.9,
        parameters: { type: 'performance' },
      };
    }

    if (lowerMessage.includes('compare')) {
      return {
        type: 'insight',
        actionType: 'generate_report',
        confidence: 0.85,
        parameters: { type: 'comparison' },
      };
    }

    if (lowerMessage.includes('trend') || lowerMessage.includes('forecast')) {
      return {
        type: 'insight',
        actionType: 'generate_report',
        confidence: 0.8,
        parameters: { type: 'trends' },
      };
    }

    return {
      type: 'query',
      confidence: 0.7,
    };
  }

  async executeAction(intent: AgentIntent, context: AgentContext): Promise<any> {
    const { parameters } = intent;
    
    // Gather all campaign data
    const data = await this.gatherAnalyticsData(context);
    
    switch (parameters?.type) {
      case 'performance':
        return this.analyzePerformance(data);
      
      case 'comparison':
        return this.comparePerformance(data);
      
      case 'trends':
        return this.analyzeTrends(data);
      
      default:
        return this.analyzePerformance(data);
    }
  }

  getCapabilities(): string[] {
    return [
      'Analyze campaign performance',
      'Calculate marketing KPIs',
      'Compare performance across platforms',
      'Identify trends and patterns',
      'Generate performance reports',
      'Provide optimization recommendations',
      'Forecast future performance',
    ];
  }

  private async gatherAnalyticsData(context: AgentContext): Promise<any> {
    const data: any = {
      campaigns: {
        google: [],
        meta: [],
      },
      emails: [],
      summary: {
        totalSpend: 0,
        totalRevenue: 0,
        totalClicks: 0,
        totalImpressions: 0,
        totalConversions: 0,
      },
    };

    // Get Google Ads data
    const googleAccounts = context.adAccounts.filter(a => a.platform === 'google-ads');
    for (const account of googleAccounts) {
      const campaigns = await mockGoogleAdsAPI.getCampaigns(account.accountId);
      data.campaigns.google.push(...campaigns);
      
      campaigns.forEach(c => {
        if (c.metrics) {
          data.summary.totalSpend += c.metrics.spend;
          data.summary.totalRevenue += c.metrics.revenue;
          data.summary.totalClicks += c.metrics.clicks;
          data.summary.totalImpressions += c.metrics.impressions;
          data.summary.totalConversions += c.metrics.conversions;
        }
      });
    }

    // Get Meta Ads data
    const metaAccounts = context.adAccounts.filter(a => a.platform === 'meta-ads');
    for (const account of metaAccounts) {
      const campaigns = await mockMetaAdsAPI.getCampaigns(account.accountId);
      data.campaigns.meta.push(...campaigns);
      
      campaigns.forEach(c => {
        if (c.metrics) {
          data.summary.totalSpend += c.metrics.spend;
          data.summary.totalRevenue += c.metrics.revenue;
          data.summary.totalClicks += c.metrics.clicks;
          data.summary.totalImpressions += c.metrics.impressions;
          data.summary.totalConversions += c.metrics.conversions;
        }
      });
    }

    // Calculate overall metrics
    data.summary.overallROAS = calculateROAS(data.summary.totalRevenue, data.summary.totalSpend);
    data.summary.overallCTR = calculateCTR(data.summary.totalClicks, data.summary.totalImpressions);
    data.summary.overallCPA = calculateCPA(data.summary.totalSpend, data.summary.totalConversions);
    data.summary.overallCPC = calculateCPC(data.summary.totalSpend, data.summary.totalClicks);

    return data;
  }

  private analyzePerformance(data: any): any {
    return {
      summary: data.summary,
      topCampaigns: this.getTopCampaigns(data),
      recommendations: this.generateRecommendations(data),
    };
  }

  private comparePerformance(data: any): any {
    const googleMetrics = this.calculatePlatformMetrics(data.campaigns.google);
    const metaMetrics = this.calculatePlatformMetrics(data.campaigns.meta);

    return {
      google: googleMetrics,
      meta: metaMetrics,
      comparison: {
        betterROAS: googleMetrics.avgROAS > metaMetrics.avgROAS ? 'Google Ads' : 'Meta Ads',
        betterCTR: googleMetrics.avgCTR > metaMetrics.avgCTR ? 'Google Ads' : 'Meta Ads',
        lowerCPA: googleMetrics.avgCPA < metaMetrics.avgCPA ? 'Google Ads' : 'Meta Ads',
      },
    };
  }

  private analyzeTrends(data: any): any {
    // Simplified trend analysis
    const allCampaigns = [...data.campaigns.google, ...data.campaigns.meta];
    
    return {
      activeCampaigns: allCampaigns.filter(c => c.status === 'active').length,
      pausedCampaigns: allCampaigns.filter(c => c.status === 'paused').length,
      totalCampaigns: allCampaigns.length,
      trend: 'stable', // Simplified
    };
  }

  private getTopCampaigns(data: any): any[] {
    const allCampaigns = [...data.campaigns.google, ...data.campaigns.meta];
    
    return allCampaigns
      .filter(c => c.metrics)
      .sort((a, b) => (b.metrics?.roas || 0) - (a.metrics?.roas || 0))
      .slice(0, 5)
      .map(c => ({
        name: c.name,
        platform: c.platform,
        roas: c.metrics?.roas,
        spend: c.metrics?.spend,
        revenue: c.metrics?.revenue,
      }));
  }

  private generateRecommendations(data: any): string[] {
    const recommendations: string[] = [];

    if (data.summary.overallROAS < 2) {
      recommendations.push('Consider reviewing targeting and creative to improve ROAS');
    }

    if (data.summary.overallCTR < 0.02) {
      recommendations.push('Ad copy and creatives may need optimization to improve CTR');
    }

    const pausedCount = [...data.campaigns.google, ...data.campaigns.meta]
      .filter(c => c.status === 'paused').length;
    
    if (pausedCount > 0) {
      recommendations.push(`You have ${pausedCount} paused campaigns that could be reactivated`);
    }

    return recommendations;
  }

  private calculatePlatformMetrics(campaigns: any[]): any {
    if (campaigns.length === 0) {
      return {
        avgROAS: 0,
        avgCTR: 0,
        avgCPA: 0,
        totalSpend: 0,
        totalRevenue: 0,
      };
    }

    const totals = campaigns.reduce(
      (acc, c) => {
        if (c.metrics) {
          acc.spend += c.metrics.spend;
          acc.revenue += c.metrics.revenue;
          acc.clicks += c.metrics.clicks;
          acc.impressions += c.metrics.impressions;
          acc.conversions += c.metrics.conversions;
        }
        return acc;
      },
      { spend: 0, revenue: 0, clicks: 0, impressions: 0, conversions: 0 }
    );

    return {
      avgROAS: calculateROAS(totals.revenue, totals.spend),
      avgCTR: calculateCTR(totals.clicks, totals.impressions),
      avgCPA: calculateCPA(totals.spend, totals.conversions),
      totalSpend: totals.spend,
      totalRevenue: totals.revenue,
    };
  }
}

