'use client';

import { useEffect, useState } from 'react';
import { formatCurrency, formatPercentage } from '@/lib/utils';

interface MetricCard {
  title: string;
  value: string;
  change: string;
  trend: 'up' | 'down';
}

export default function AnalyticsPage() {
  const [metrics, setMetrics] = useState<MetricCard[]>([
    {
      title: 'Total Spend',
      value: '$29,941',
      change: '+12.5%',
      trend: 'up',
    },
    {
      title: 'Total Revenue',
      value: '$97,530',
      change: '+18.2%',
      trend: 'up',
    },
    {
      title: 'ROAS',
      value: '3.26x',
      change: '+5.1%',
      trend: 'up',
    },
    {
      title: 'Conversions',
      value: '1,028',
      change: '+8.3%',
      trend: 'up',
    },
  ]);

  return (
    <div className="px-6 py-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Analytics Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Overview of your marketing performance across all platforms
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {metrics.map((metric, index) => (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                {metric.title}
              </div>
              <div className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                {metric.value}
              </div>
              <div
                className={`text-sm font-medium ${
                  metric.trend === 'up'
                    ? 'text-green-600 dark:text-green-400'
                    : 'text-red-600 dark:text-red-400'
                }`}
              >
                {metric.change} vs last month
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Top Performing Campaigns
            </h3>
            <div className="space-y-4">
              {[
                { name: 'Summer Sale - Search', platform: 'Google Ads', roas: 2.67, spend: 8750 },
                { name: 'Holiday Campaign', platform: 'Meta Ads', roas: 3.26, spend: 5670 },
                { name: 'Product Launch', platform: 'Google Ads', roas: 3.69, spend: 12340 },
              ].map((campaign, index) => (
                <div
                  key={index}
                  className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-900 rounded"
                >
                  <div>
                    <div className="font-medium text-gray-900 dark:text-white">
                      {campaign.name}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {campaign.platform}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {campaign.roas.toFixed(2)}x ROAS
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {formatCurrency(campaign.spend)} spend
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              Platform Comparison
            </h3>
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700 dark:text-gray-300">Google Ads</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    $21,090 / 45%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: '45%' }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700 dark:text-gray-300">Meta Ads</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    $8,851 / 30%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full"
                    style={{ width: '30%' }}
                  ></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-gray-700 dark:text-gray-300">Email Marketing</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    $0 / 0%
                  </span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full"
                    style={{ width: '0%' }}
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

