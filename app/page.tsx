import Link from 'next/link';
import { SignInButton, SignUpButton, SignedIn, SignedOut } from '@clerk/nextjs';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <nav className="px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">AdPilot</h1>
          <div className="flex gap-4">
            <SignedOut>
              <SignInButton mode="modal">
                <button className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600">
                  Sign In
                </button>
              </SignInButton>
              <SignUpButton mode="modal">
                <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  Get Started
                </button>
              </SignUpButton>
            </SignedOut>
            <SignedIn>
              <Link href="/dashboard/chat">
                <button className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  Go to Dashboard
                </button>
              </Link>
            </SignedIn>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-5xl font-bold text-gray-900 dark:text-white mb-6">
            Manage Your Marketing with AI
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-2xl mx-auto">
            AdPilot is an AI-powered platform that lets you manage digital marketing campaigns 
            through natural language conversation. No dashboards, just talk.
          </p>
          <SignedOut>
            <SignUpButton mode="modal">
              <button className="px-8 py-4 bg-indigo-600 text-white text-lg rounded-lg hover:bg-indigo-700 shadow-lg">
                Start Free Trial
              </button>
            </SignUpButton>
          </SignedOut>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <div className="text-3xl mb-4">🎯</div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
              Smart Campaign Management
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Manage Google Ads and Meta Ads campaigns through simple conversations.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <div className="text-3xl mb-4">✉️</div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
              Email Marketing AI
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Generate compelling email copy and manage Klaviyo and Mailchimp campaigns.
            </p>
          </div>

          <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md">
            <div className="text-3xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-2 text-gray-900 dark:text-white">
              Analytics & Insights
            </h3>
            <p className="text-gray-600 dark:text-gray-300">
              Get actionable insights and performance analysis across all platforms.
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-md">
          <h3 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
            How It Works
          </h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                1
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Connect Your Accounts</h4>
                <p className="text-gray-600 dark:text-gray-300">Link your advertising and email marketing platforms.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                2
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Chat with Your AI Agent</h4>
                <p className="text-gray-600 dark:text-gray-300">Ask questions, request insights, or make changes using natural language.</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded-full w-8 h-8 flex items-center justify-center font-bold flex-shrink-0">
                3
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 dark:text-white">Watch Your Results</h4>
                <p className="text-gray-600 dark:text-gray-300">Track performance and let AI optimize your campaigns automatically.</p>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="mt-20 py-8 border-t border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-600 dark:text-gray-400">
          <p>&copy; 2024 AdPilot. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

