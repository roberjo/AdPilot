import type { Campaign, CampaignMetrics } from '@/types';
import { generateId, sleep } from '@/lib/utils';

export interface MetaAdsCampaign extends Campaign {
  platform: 'meta-ads';
  objective: 'Awareness' | 'Traffic' | 'Engagement' | 'Leads' | 'Sales' | 'App Promotion';
  adSets: number;
}

export class MockMetaAdsAPI {
  private campaigns: Map<string, MetaAdsCampaign> = new Map();

  constructor() {
    this.initializeSampleData();
  }

  private initializeSampleData() {
    const sampleCampaigns: MetaAdsCampaign[] = [
      {
        id: 'meta-001',
        platform: 'meta-ads',
        accountId: 'acc-meta-001',
        name: 'Holiday Campaign - Conversions',
        objective: 'Sales',
        status: 'active',
        budget: 300,
        budgetType: 'daily',
        startDate: new Date('2024-11-01'),
        endDate: new Date('2024-12-31'),
        adSets: 4,
        metrics: {
          impressions: 67890,
          clicks: 2345,
          conversions: 145,
          spend: 5670.00,
          revenue: 18500.00,
          ctr: 0.0345,
          cpc: 2.42,
          cpa: 39.10,
          roas: 3.26,
          updatedAt: new Date(),
        },
        createdAt: new Date('2024-11-01'),
        updatedAt: new Date(),
      },
      {
        id: 'meta-002',
        platform: 'meta-ads',
        accountId: 'acc-meta-001',
        name: 'Engagement Campaign - Summer',
        objective: 'Engagement',
        status: 'active',
        budget: 150,
        budgetType: 'daily',
        startDate: new Date('2024-06-15'),
        adSets: 2,
        metrics: {
          impressions: 234500,
          clicks: 8765,
          conversions: 234,
          spend: 2340.00,
          revenue: 4680.00,
          ctr: 0.0374,
          cpc: 0.27,
          cpa: 10.00,
          roas: 2.00,
          updatedAt: new Date(),
        },
        createdAt: new Date('2024-06-15'),
        updatedAt: new Date(),
      },
      {
        id: 'meta-003',
        platform: 'meta-ads',
        accountId: 'acc-meta-001',
        name: 'Lead Generation - B2B',
        objective: 'Leads',
        status: 'paused',
        budget: 250,
        budgetType: 'daily',
        startDate: new Date('2024-05-01'),
        endDate: new Date('2024-07-31'),
        adSets: 3,
        metrics: {
          impressions: 98760,
          clicks: 3456,
          conversions: 567,
          spend: 7890.00,
          revenue: 22680.00,
          ctr: 0.0350,
          cpc: 2.28,
          cpa: 13.92,
          roas: 2.87,
          updatedAt: new Date(),
        },
        createdAt: new Date('2024-05-01'),
        updatedAt: new Date(),
      },
    ];

    sampleCampaigns.forEach((campaign) => {
      this.campaigns.set(campaign.id, campaign);
    });
  }

  async getCampaigns(accountId: string): Promise<MetaAdsCampaign[]> {
    await sleep(500);
    return Array.from(this.campaigns.values()).filter(
      (c) => c.accountId === accountId
    );
  }

  async getCampaign(campaignId: string): Promise<MetaAdsCampaign | null> {
    await sleep(300);
    return this.campaigns.get(campaignId) || null;
  }

  async createCampaign(
    accountId: string,
    data: Partial<MetaAdsCampaign>
  ): Promise<MetaAdsCampaign> {
    await sleep(800);

    const campaign: MetaAdsCampaign = {
      id: `meta-${generateId()}`,
      platform: 'meta-ads',
      accountId,
      name: data.name || 'New Campaign',
      objective: data.objective || 'Traffic',
      status: data.status || 'paused',
      budget: data.budget || 100,
      budgetType: data.budgetType || 'daily',
      startDate: data.startDate || new Date(),
      endDate: data.endDate,
      adSets: 0,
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
    updates: Partial<MetaAdsCampaign>
  ): Promise<MetaAdsCampaign> {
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

  async pauseCampaign(campaignId: string): Promise<MetaAdsCampaign> {
    return this.updateCampaign(campaignId, { status: 'paused' });
  }

  async resumeCampaign(campaignId: string): Promise<MetaAdsCampaign> {
    return this.updateCampaign(campaignId, { status: 'active' });
  }

  async updateBudget(campaignId: string, budget: number): Promise<MetaAdsCampaign> {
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
export const mockMetaAdsAPI = new MockMetaAdsAPI();

