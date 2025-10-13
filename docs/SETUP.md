# AdPilot Setup Guide

This guide will walk you through setting up AdPilot from scratch.

## Prerequisites

Before you begin, ensure you have:
- Node.js 18 or higher installed
- npm or yarn package manager
- A Supabase account
- A Clerk account
- At least one LLM API key (OpenAI, Anthropic, Google, or z.ai)

## Step-by-Step Setup

### 1. Clone the Repository

```bash
git clone https://github.com/roberjo/AdPilot.git
cd AdPilot
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required packages including:
- Next.js and React
- TailwindCSS
- Clerk for authentication
- Supabase client
- LLM SDKs (OpenAI, Anthropic, Google)
- TypeScript and development tools

### 3. Set Up Supabase

#### Create a Project
1. Go to [supabase.com](https://supabase.com) and sign in
2. Click "New Project"
3. Choose an organization and give your project a name
4. Select a region close to your users
5. Set a strong database password
6. Wait for the project to be provisioned

#### Get Your API Keys
1. Go to Project Settings > API
2. Copy the following:
   - Project URL (`NEXT_PUBLIC_SUPABASE_URL`)
   - Anon/Public Key (`NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - Service Role Key (`SUPABASE_SERVICE_ROLE_KEY`)

#### Run the Database Schema
1. In your Supabase dashboard, navigate to SQL Editor
2. Open `lib/db/schema.sql` from your local project
3. Copy all contents
4. Paste into Supabase SQL Editor
5. Click "Run" to execute the schema

This will create all necessary tables, indexes, triggers, and Row Level Security policies.

### 4. Set Up Clerk Authentication

#### Create an Application
1. Go to [clerk.com](https://clerk.com) and sign in
2. Click "Add application"
3. Choose a name for your application
4. Select authentication methods:
   - Email/Password (required)
   - Google OAuth (recommended)
   - Facebook OAuth (optional)

#### Configure Your Application
1. Go to API Keys in Clerk dashboard
2. Copy:
   - Publishable Key (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`)
   - Secret Key (`CLERK_SECRET_KEY`)

3. Go to Paths and update:
   - Sign in URL: `/sign-in`
   - Sign up URL: `/sign-up`
   - After sign in URL: `/dashboard/chat`
   - After sign up URL: `/dashboard/chat`

4. Enable session settings:
   - Session lifetime: 7 days (default)
   - Multi-session handling: Allow multiple sessions

### 5. Get LLM API Keys

You need at least one LLM provider. We recommend starting with OpenAI.

#### OpenAI
1. Go to [platform.openai.com](https://platform.openai.com)
2. Create an account or sign in
3. Navigate to API Keys
4. Click "Create new secret key"
5. Copy the key (`OPENAI_API_KEY`)
6. Add billing information to your account

**Recommended Model**: GPT-4 Turbo

#### Anthropic (Optional)
1. Go to [console.anthropic.com](https://console.anthropic.com)
2. Sign up or sign in
3. Navigate to API Keys
4. Generate a new key (`ANTHROPIC_API_KEY`)

**Recommended Model**: Claude 3.5 Sonnet

#### Google AI (Optional)
1. Go to [ai.google.dev](https://ai.google.dev)
2. Sign in with Google account
3. Create an API key
4. Copy the key (`GOOGLE_GENERATIVE_AI_API_KEY`)

**Recommended Model**: Gemini 1.5 Pro

#### z.ai (Optional)
1. Contact z.ai for API access
2. Obtain API key and endpoint URL
3. Copy key (`ZAI_API_KEY`) and URL (`ZAI_API_URL`)

### 6. Create Environment File

Create a file named `.env.local` in the project root:

```bash
# Copy from example
cp .env.local.example .env.local
```

Then edit `.env.local` and fill in all values:

```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard/chat
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard/chat

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
SUPABASE_SERVICE_ROLE_KEY=xxxxx

# LLM Providers (at least one required)
OPENAI_API_KEY=sk-xxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxx
GOOGLE_GENERATIVE_AI_API_KEY=xxxxx
ZAI_API_KEY=xxxxx
ZAI_API_URL=https://api.z.ai

# App Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000
DEFAULT_LLM_PROVIDER=openai
```

### 7. Run Development Server

```bash
npm run dev
```

Your application should now be running at [http://localhost:3000](http://localhost:3000)

### 8. Create Your First Account

1. Open [http://localhost:3000](http://localhost:3000)
2. Click "Get Started" or "Sign Up"
3. Create an account using email/password or OAuth
4. You'll be redirected to `/dashboard/chat`
5. Start chatting with the AI agents!

## Troubleshooting

### Database Connection Issues

**Problem**: Cannot connect to Supabase
**Solution**:
- Verify your `NEXT_PUBLIC_SUPABASE_URL` is correct
- Check that `NEXT_PUBLIC_SUPABASE_ANON_KEY` is the anon/public key, not the service role key
- Ensure Row Level Security policies are set up (run schema.sql)

### Authentication Issues

**Problem**: Cannot sign in/up
**Solution**:
- Verify Clerk keys are correct
- Check that paths in Clerk dashboard match your app URLs
- Ensure middleware.ts is present and configured correctly

### LLM API Issues

**Problem**: Chat doesn't work or gives API errors
**Solution**:
- Verify at least one LLM API key is set correctly
- Check API key has sufficient credits/quota
- Ensure `DEFAULT_LLM_PROVIDER` matches a provider with valid API key
- Check console for specific error messages

### Build Errors

**Problem**: TypeScript or build errors
**Solution**:
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install

# Type check
npm run type-check

# Build
npm run build
```

### Port Already in Use

**Problem**: Port 3000 is already in use
**Solution**:
```bash
# Use a different port
PORT=3001 npm run dev
```

## Next Steps

After successful setup:
1. Explore the chat interface
2. Try different agent capabilities
3. Check the analytics dashboard
4. Review settings and customize preferences
5. (Optional) Set up real ad platform integrations

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for production deployment instructions.

## Need Help?

- Check the [README.md](../README.md) for general documentation
- Review [API.md](./API.md) for API documentation
- Open an issue on GitHub
- Contact support@adpilot.ai

