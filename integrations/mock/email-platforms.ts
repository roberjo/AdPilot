import type { EmailCampaign, EmailMetrics } from '@/types';
import { generateId, sleep } from '@/lib/utils';

export class MockEmailPlatformAPI {
    private campaigns: Map<string, EmailCampaign> = new Map();

    constructor() {
        this.initializeSampleData();
    }

    private initializeSampleData() {
        const sampleCampaigns: EmailCampaign[] = [
            {
                id: 'email-001',
                platform: 'klaviyo',
                accountId: 'acc-klaviyo-001',
                name: 'Welcome Series - Week 1',
                subject: 'Welcome to Our Community! 🎉',
                previewText: 'Get started with your exclusive discount',
                content: '<html><body><h1>Welcome!</h1><p>Thank you for joining us...</p></body></html>',
                status: 'sent',
                sentAt: new Date('2024-10-01'),
                metrics: {
                    sent: 1250,
                    delivered: 1235,
                    opened: 567,
                    clicked: 189,
                    bounced: 15,
                    unsubscribed: 8,
                    openRate: 0.459,
                    clickRate: 0.333,
                    updatedAt: new Date(),
                },
                createdAt: new Date('2024-09-28'),
                updatedAt: new Date(),
            },
            {
                id: 'email-002',
                platform: 'mailchimp',
                accountId: 'acc-mailchimp-001',
                name: 'Monthly Newsletter - October',
                subject: 'Your October Updates & Insights',
                previewText: 'See what\'s new this month',
                content: '<html><body><h1>October Newsletter</h1><p>Check out our latest...</p></body></html>',
                status: 'sent',
                sentAt: new Date('2024-10-15'),
                metrics: {
                    sent: 5600,
                    delivered: 5545,
                    opened: 2234,
                    clicked: 678,
                    bounced: 55,
                    unsubscribed: 12,
                    openRate: 0.403,
                    clickRate: 0.303,
                    updatedAt: new Date(),
                },
                createdAt: new Date('2024-10-10'),
                updatedAt: new Date(),
            },
            {
                id: 'email-003',
                platform: 'klaviyo',
                accountId: 'acc-klaviyo-001',
                name: 'Product Launch Announcement',
                subject: 'Introducing Our Latest Innovation',
                previewText: 'Be the first to experience it',
                content: '<html><body><h1>New Product!</h1><p>We are excited to announce...</p></body></html>',
                status: 'scheduled',
                scheduledAt: new Date(Date.now() + 86400000), // Tomorrow
                metrics: {
                    sent: 0,
                    delivered: 0,
                    opened: 0,
                    clicked: 0,
                    bounced: 0,
                    unsubscribed: 0,
                    openRate: 0,
                    clickRate: 0,
                    updatedAt: new Date(),
                },
                createdAt: new Date(),
                updatedAt: new Date(),
            },
        ];

        sampleCampaigns.forEach((campaign) => {
            this.campaigns.set(campaign.id, campaign);
        });
    }

    async getCampaigns(accountId: string, platform: 'klaviyo' | 'mailchimp'): Promise<EmailCampaign[]> {
        await sleep(400);
        return Array.from(this.campaigns.values()).filter(
            (c) => c.accountId === accountId && c.platform === platform
        );
    }

    async getCampaign(campaignId: string): Promise<EmailCampaign | null> {
        await sleep(300);
        return this.campaigns.get(campaignId) || null;
    }

    async createCampaign(
        accountId: string,
        platform: 'klaviyo' | 'mailchimp',
        data: Partial<EmailCampaign>
    ): Promise<EmailCampaign> {
        await sleep(600);

        const campaign: EmailCampaign = {
            id: `email-${generateId()}`,
            platform,
            accountId,
            name: data.name || 'New Email Campaign',
            subject: data.subject || 'Untitled',
            previewText: data.previewText,
            content: data.content || '',
            status: data.status || 'draft',
            scheduledAt: data.scheduledAt,
            metrics: {
                sent: 0,
                delivered: 0,
                opened: 0,
                clicked: 0,
                bounced: 0,
                unsubscribed: 0,
                openRate: 0,
                clickRate: 0,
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
        updates: Partial<EmailCampaign>
    ): Promise<EmailCampaign> {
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

    async scheduleCampaign(
        campaignId: string,
        scheduledAt: Date
    ): Promise<EmailCampaign> {
        return this.updateCampaign(campaignId, {
            status: 'scheduled',
            scheduledAt,
        });
    }

    async sendCampaign(campaignId: string): Promise<EmailCampaign> {
        await sleep(1000);

        const campaign = this.campaigns.get(campaignId);
        if (!campaign) {
            throw new Error(`Campaign ${campaignId} not found`);
        }

        // Simulate sending
        const estimatedRecipients = Math.floor(Math.random() * 5000) + 1000;

        return this.updateCampaign(campaignId, {
            status: 'sent',
            sentAt: new Date(),
            metrics: {
                sent: estimatedRecipients,
                delivered: Math.floor(estimatedRecipients * 0.98),
                opened: 0,
                clicked: 0,
                bounced: Math.floor(estimatedRecipients * 0.02),
                unsubscribed: 0,
                openRate: 0,
                clickRate: 0,
                updatedAt: new Date(),
            },
        });
    }

    async getCampaignMetrics(
        campaignId: string
    ): Promise<EmailMetrics | null> {
        await sleep(300);
        const campaign = this.campaigns.get(campaignId);
        return campaign?.metrics || null;
    }
}

// Singleton instance
export const mockEmailPlatformAPI = new MockEmailPlatformAPI();

