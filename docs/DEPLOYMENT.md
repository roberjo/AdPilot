# AdPilot Deployment Guide

This guide covers deploying AdPilot to production.

## Deployment Platforms

AdPilot is optimized for deployment on Vercel, but can be deployed to any platform that supports Next.js.

## Prerequisites

Before deploying:
- ✅ Code pushed to GitHub/GitLab/Bitbucket
- ✅ Production Supabase project created
- ✅ Production Clerk application configured
- ✅ LLM API keys with sufficient quota
- ✅ Environment variables documented
- ✅ Database schema applied to production

## Vercel Deployment (Recommended)

### Step 1: Prepare Your Repository

```bash
# Ensure all changes are committed
git add .
git commit -m "Prepare for deployment"
git push origin main
```

### Step 2: Import to Vercel

1. Go to [vercel.com](https://vercel.com)
2. Click "Add New Project"
3. Import your Git repository
4. Select the repository containing AdPilot

### Step 3: Configure Project

**Framework Preset**: Next.js
**Root Directory**: `./`
**Build Command**: `npm run build`
**Output Directory**: `.next`
**Install Command**: `npm install`

### Step 4: Add Environment Variables

Add all environment variables from your `.env.local`:

```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_xxxxx
CLERK_SECRET_KEY=sk_live_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL=/dashboard/chat
NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL=/dashboard/chat

# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxx
SUPABASE_SERVICE_ROLE_KEY=xxxxx

# LLM APIs
OPENAI_API_KEY=sk-xxxxx
ANTHROPIC_API_KEY=sk-ant-xxxxx
GOOGLE_GENERATIVE_AI_API_KEY=xxxxx
ZAI_API_KEY=xxxxx
ZAI_API_URL=https://api.z.ai

# Production Settings
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
DEFAULT_LLM_PROVIDER=openai
NODE_ENV=production
```

**Important**: Use production API keys, not test/development keys.

### Step 5: Deploy

1. Click "Deploy"
2. Wait for build to complete (2-3 minutes)
3. Visit your deployment URL
4. Test all functionality

### Step 6: Configure Custom Domain (Optional)

1. Go to Project Settings > Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Update `NEXT_PUBLIC_APP_URL` in environment variables
5. Update Clerk redirect URLs

## Other Deployment Platforms

### Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Build application
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Production image
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000

CMD ["node", "server.js"]
```

Build and run:

```bash
docker build -t adpilot .
docker run -p 3000:3000 --env-file .env.local adpilot
```

### AWS Amplify

1. Connect your Git repository
2. Configure build settings:
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm ci
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - '**/*'
     cache:
       paths:
         - node_modules/**/*
   ```
3. Add environment variables
4. Deploy

### Railway

1. Create new project
2. Connect GitHub repository
3. Add environment variables
4. Deploy automatically

## Production Checklist

### Pre-Deployment

- [ ] Run `npm run build` locally to test
- [ ] Run `npm run type-check` to verify types
- [ ] Test all major features locally
- [ ] Review security settings
- [ ] Update CORS settings if needed
- [ ] Set up error monitoring (Sentry, LogRocket)
- [ ] Configure analytics (Google Analytics, Mixpanel)

### Database

- [ ] Production Supabase project created
- [ ] Database schema applied
- [ ] Row Level Security policies enabled
- [ ] Backups configured
- [ ] Connection pooling enabled

### Authentication

- [ ] Production Clerk application configured
- [ ] OAuth providers set up
- [ ] Redirect URLs updated for production
- [ ] Session settings optimized
- [ ] User metadata configured

### API Keys

- [ ] All API keys are production keys
- [ ] API keys have sufficient quota
- [ ] Billing alerts configured
- [ ] Rate limits understood and handled

### Performance

- [ ] Enable Vercel Edge Functions
- [ ] Configure caching headers
- [ ] Optimize images (use Next.js Image)
- [ ] Enable compression
- [ ] Monitor Core Web Vitals

### Security

- [ ] Environment variables secured
- [ ] HTTPS enforced
- [ ] API rate limiting enabled
- [ ] Input validation implemented
- [ ] XSS protection enabled
- [ ] CSRF protection enabled
- [ ] Security headers configured

### Monitoring

- [ ] Error tracking configured
- [ ] Performance monitoring set up
- [ ] Uptime monitoring enabled
- [ ] Log aggregation configured
- [ ] Alerts for critical errors

## Post-Deployment

### Verify Deployment

Test these critical paths:

1. **Landing Page**: Visit homepage
2. **Authentication**: Sign up and sign in
3. **Chat Interface**: Send messages to AI
4. **Dashboard**: View analytics
5. **Settings**: Update preferences
6. **Integrations**: Test connection flow

### Performance Testing

```bash
# Run Lighthouse audit
npm install -g lighthouse
lighthouse https://your-app.vercel.app --view

# Load testing
npm install -g artillery
artillery quick --count 10 --num 50 https://your-app.vercel.app/api/chat
```

### Monitoring Setup

#### Sentry (Error Tracking)

```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```

#### Vercel Analytics

Enable in Vercel dashboard under Analytics tab.

#### Custom Monitoring

Add to `app/layout.tsx`:

```typescript
import { useEffect } from 'react';

export default function RootLayout({ children }) {
  useEffect(() => {
    // Track page views
    if (typeof window !== 'undefined') {
      window.gtag?.('config', 'GA_MEASUREMENT_ID');
    }
  }, []);

  return children;
}
```

## Environment-Specific Settings

### Development
- Test API keys
- Debug mode enabled
- Verbose logging
- Mock data

### Staging
- Production-like API keys
- Debug mode enabled
- Verbose logging
- Real integrations (test accounts)

### Production
- Production API keys
- Debug mode disabled
- Error logging only
- Real integrations

## Rollback Procedure

If issues arise:

### Vercel
1. Go to Deployments
2. Find previous working deployment
3. Click "..." > "Promote to Production"

### Docker
```bash
# Rollback to previous image
docker pull adpilot:previous-tag
docker stop adpilot-current
docker run -d --name adpilot-new adpilot:previous-tag
```

## Scaling Considerations

### Database
- Enable connection pooling in Supabase
- Add read replicas for high traffic
- Implement caching layer (Redis)

### API
- Use Vercel Edge Functions for low latency
- Implement request queueing for LLM calls
- Add CDN for static assets

### Cost Optimization
- Monitor LLM token usage
- Implement response caching
- Use cheaper models for simple queries
- Set usage limits per user

## Maintenance

### Regular Tasks
- [ ] Weekly: Review error logs
- [ ] Weekly: Check API quota usage
- [ ] Monthly: Update dependencies
- [ ] Monthly: Review performance metrics
- [ ] Quarterly: Security audit
- [ ] Quarterly: Cost analysis

### Updates

```bash
# Update dependencies
npm update

# Check for security vulnerabilities
npm audit
npm audit fix

# Update Next.js
npm install next@latest react@latest react-dom@latest
```

## Troubleshooting

### Build Failures

**Issue**: Build fails on Vercel
**Solutions**:
- Check build logs for specific errors
- Verify all environment variables are set
- Test build locally: `npm run build`
- Check TypeScript errors: `npm run type-check`

### Runtime Errors

**Issue**: App crashes after deployment
**Solutions**:
- Check Vercel function logs
- Verify database connection
- Test API keys
- Check CORS settings

### Performance Issues

**Issue**: Slow response times
**Solutions**:
- Enable Edge Functions
- Implement caching
- Optimize database queries
- Use connection pooling
- Monitor LLM API latency

## Support

For deployment issues:
- Vercel Discord: [vercel.com/discord](https://vercel.com/discord)
- GitHub Issues: [github.com/roberjo/AdPilot/issues](https://github.com/roberjo/AdPilot/issues)
- Email: devops@adpilot.ai

## Additional Resources

- [Next.js Deployment Docs](https://nextjs.org/docs/deployment)
- [Vercel Documentation](https://vercel.com/docs)
- [Supabase Production Checklist](https://supabase.com/docs/guides/platform/going-to-prod)
- [Clerk Production Checklist](https://clerk.com/docs/deployments/production-checklist)

