import type { Campaign, CampaignMetrics } from '@/types';
import { generateId, sleep } from '@/lib/utils';

export interface GoogleAdsCampaign extends Campaign {
  platform: 'google-ads';
  campaignType: 'Search' | 'Display' | 'Shopping' | 'Video' | 'Performance Max';
  adGroups: number;
}

export class MockGoogleAdsAPI {
  private campaigns: Map<string, GoogleAdsCampaign> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleCampaigns: GoogleAdsCampaign[] = [
      {
        id: 'gads-001',
        platform: 'google-ads',
        accountId: 'acc-google-001',
        name: 'Summer Sale 2024 - Search',
        campaignType: 'Search',
        status: 'active',
        budget: 500,
        budgetType: 'daily',
        startDate: new Date('2024-06-01'),
        endDate: new Date('2024-08-31'),
        adGroups: 5,
        metrics: {
          impressions: 45230,
          clicks: 3250,
          conversions: 182,
          spend: 8750.50,
          revenue: 23400.00,
          ctr: 0.0718,
          cpc: 2.69,
          cpa: 48.08,
          roas: 2.67,
          updatedAt: new Date(),
        },
        createdAt: new Date('2024-06-01'),
        updatedAt: new Date(),
      },
      {
        id: 'gads-002',
        platform: 'google-ads',
        accountId: 'acc-google-001',
        name: 'Brand Awareness - Display',
        campaignType: 'Display',
        status: 'active',
        budget: 200,
        budgetType: 'daily',
        startDate: new Date('2024-07-01'),
        adGroups: 3,
        metrics: {
          impressions: 125600,
          clicks: 1890,
          conversions: 45,
          spend: 3250.00,
          revenue: 5850.00,
          ctr: 0.0150,
          cpc: 1.72,
          cpa: 72.22,
          roas: 1.80,
          updatedAt: new Date(),
        },
        createdAt: new Date('2024-07-01'),
        updatedAt: new Date(),
      },
      {
        id: 'gads-003',
        platform: 'google-ads',
        accountId: 'acc-google-001',
        name: 'Product Launch - Performance Max',
        campaignType: 'Performance Max',
        status: 'paused',
        budget: 750,
        budgetType: 'daily',
        startDate: new Date('2024-05-15'),
        endDate: new Date('2024-07-15'),
        adGroups: 1,
        metrics: {
          impressions: 89420,
          clicks: 4567,
          conversions: 234,
          spend: 12340.00,
          revenue: 45600.00,
          ctr: 0.0511,
          cpc: 2.70,
          cpa: 52.74,
          roas: 3.69,
          updatedAt: new Date(),
        },
        createdAt: new Date('2024-05-15'),
        updatedAt: new Date(),
      },
    ];

    sampleCampaigns.forEach((campaign) => {
      this.campaigns.set(campaign.id, campaign);
    });
  }

  async getCampaigns(accountId: string): Promise<GoogleAdsCampaign[]> {
    await sleep(500); // Simulate API delay
    return Array.from(this.campaigns.values()).filter(
      (c) => c.accountId === accountId
    );
  }

  async getCampaign(campaignId: string): Promise<GoogleAdsCampaign | null> {
    await sleep(300);
    return this.campaigns.get(campaignId) || null;
  }

  async createCampaign(
    accountId: string,
    data: Partial<GoogleAdsCampaign>
  ): Promise<GoogleAdsCampaign> {
    await sleep(800);

    const campaign: GoogleAdsCampaign = {
      id: `gads-${generateId()}`,
      platform: 'google-ads',
      accountId,
      name: data.name || 'New Campaign',
      campaignType: data.campaignType || 'Search',
      status: data.status || 'paused',
      budget: data.budget || 100,
      budgetType: data.budgetType || 'daily',
      startDate: data.startDate || new Date(),
      endDate: data.endDate,
      adGroups: 0,
      metrics: {
        impressions: 0,
        clicks: 0,
        conversions: 0,
        spend: 0,
        revenue: 0,
        ctr: 0,
        cpc: 0,
        cpa: 0,
        roas: 0,
        updatedAt: new Date(),
      },
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.campaigns.set(campaign.id, campaign);
    return campaign;
  }

  async updateCampaign(
    campaignId: string,
    updates: Partial<GoogleAdsCampaign>
  ): Promise<GoogleAdsCampaign> {
    await sleep(500);

    const campaign = this.campaigns.get(campaignId);
    if (!campaign) {
      throw new Error(`Campaign ${campaignId} not found`);
    }

    const updated = {
      ...campaign,
      ...updates,
      updatedAt: new Date(),
    };

    this.campaigns.set(campaignId, updated);
    return updated;
  }

  async pauseCampaign(campaignId: string): Promise<GoogleAdsCampaign> {
    return this.updateCampaign(campaignId, { status: 'paused' });
  }

  async resumeCampaign(campaignId: string): Promise<GoogleAdsCampaign> {
    return this.updateCampaign(campaignId, { status: 'active' });
  }

  async updateBudget(campaignId: string, budget: number): Promise<GoogleAdsCampaign> {
    return this.updateCampaign(campaignId, { budget });
  }

  async getCampaignMetrics(
    campaignId: string,
    startDate?: Date,
    endDate?: Date
  ): Promise<CampaignMetrics | null> {
    await sleep(400);
    const campaign = this.campaigns.get(campaignId);
    return campaign?.metrics || null;
  }
}

// Singleton instance
export const mockGoogleAdsAPI = new MockGoogleAdsAPI();

