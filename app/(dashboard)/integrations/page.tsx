'use client';

import { useState } from 'react';

interface Integration {
  id: string;
  name: string;
  platform: string;
  status: 'connected' | 'disconnected';
  icon: string;
  description: string;
}

export default function IntegrationsPage() {
  const [integrations, setIntegrations] = useState<Integration[]>([
    {
      id: '1',
      name: 'Google Ads',
      platform: 'google-ads',
      status: 'disconnected',
      icon: '🔍',
      description: 'Connect your Google Ads account to manage campaigns',
    },
    {
      id: '2',
      name: 'Meta Ads',
      platform: 'meta-ads',
      status: 'disconnected',
      icon: '📘',
      description: 'Manage Facebook and Instagram ad campaigns',
    },
    {
      id: '3',
      name: 'Klaviyo',
      platform: 'klaviyo',
      status: 'disconnected',
      icon: '📧',
      description: 'Connect Klaviyo for email marketing automation',
    },
    {
      id: '4',
      name: 'Mailchimp',
      platform: 'mailchimp',
      status: 'disconnected',
      icon: '🐵',
      description: 'Integrate with Mailchimp for email campaigns',
    },
    {
      id: '5',
      name: 'Google Analytics 4',
      platform: 'ga4',
      status: 'disconnected',
      icon: '📊',
      description: 'Track website analytics and conversions',
    },
  ]);

  const handleConnect = (id: string) => {
    setIntegrations((prev) =>
      prev.map((integration) =>
        integration.id === id
          ? {
              ...integration,
              status:
                integration.status === 'connected'
                  ? 'disconnected'
                  : 'connected',
            }
          : integration
      )
    );
  };

  return (
    <div className="px-6 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Integrations
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Connect your advertising and marketing platforms
          </p>
        </div>

        <div className="space-y-4">
          {integrations.map((integration) => (
            <div
              key={integration.id}
              className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <div className="text-4xl">{integration.icon}</div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      {integration.name}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400 mt-1">
                      {integration.description}
                    </p>
                    <div className="mt-2">
                      {integration.status === 'connected' ? (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          Connected
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                          Not Connected
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => handleConnect(integration.id)}
                  className={`px-4 py-2 rounded-lg font-medium ${
                    integration.status === 'connected'
                      ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200'
                      : 'bg-indigo-600 text-white hover:bg-indigo-700'
                  }`}
                >
                  {integration.status === 'connected' ? 'Disconnect' : 'Connect'}
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-200 mb-2">
            Note: Mock Integrations
          </h3>
          <p className="text-blue-800 dark:text-blue-300">
            This is a demonstration version with mock data. In production, clicking
            &quot;Connect&quot; would initiate OAuth flows with the respective platforms.
            The buttons above toggle mock connection states for testing purposes.
          </p>
        </div>
      </div>
    </div>
  );
}

