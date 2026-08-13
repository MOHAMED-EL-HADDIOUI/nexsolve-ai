# Troubleshooting Guide

This guide helps you resolve common issues when developing or deploying NexSolve AI.

## Table of Contents

- [Installation Issues](#installation-issues)
- [Database Issues](#database-issues)
- [Authentication Issues](#authentication-issues)
- [AI Provider Issues](#ai-provider-issues)
- [Stripe & Billing Issues](#stripe--billing-issues)
- [Development Server Issues](#development-server-issues)
- [Build & Deployment Issues](#build--deployment-issues)

---

## Installation Issues

### `npm install` fails with peer dependency conflicts

**Solution:**

```bash
npm install --legacy-peer-deps
```

### Prisma Client generation fails

**Solution:**

```bash
# Clear Prisma cache and regenerate
rm -rf node_modules/.prisma
npm run db:generate
```

---

## Database Issues

### "Can't reach database server" error

**Checklist:**

1. Verify PostgreSQL is running:

   ```bash
   # Windows
   Get-Service postgresql*

   # Linux/Mac
   sudo systemctl status postgresql
   ```

2. Check `DATABASE_URL` in `.env`:
   - Format: `postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public`
   - Ensure credentials are correct
   - For local development: `postgresql://postgres:password@localhost:5432/nexsolve_ai`

3. Test connection:
   ```bash
   npm run db:studio
   ```

### "Table does not exist" errors

**Solution:**

```bash
# Push schema to database
npm run db:push

# Or run migrations
npm run db:migrate
```

### Migration conflicts

**Solution:**

```bash
# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# Then push schema
npm run db:push
```

---

## Authentication Issues

### NextAuth "Configuration" error

**Checklist:**

1. Verify required env vars exist:

   ```bash
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=<generate with: openssl rand -base64 32>
   ```

2. For production, set `NEXTAUTH_URL` to your production domain

### Google OAuth not working

**Checklist:**

1. Verify credentials in `.env`:

   ```
   GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   GOOGLE_CLIENT_SECRET=your-secret
   ```

2. Check authorized redirect URIs in Google Cloud Console:
   - Development: `http://localhost:3000/api/auth/callback/google`
   - Production: `https://yourdomain.com/api/auth/callback/google`

3. Ensure Google OAuth consent screen is configured

### "Invalid credentials" on sign in

**Solutions:**

- For email/password: Verify password is being hashed correctly (check `lib/auth.ts`)
- Check database for user record
- Ensure `password` field exists in User table

---

## AI Provider Issues

### "Failed to get response from AI" error

**Checklist:**

1. Verify API keys in `.env`:

   ```bash
   # For Anthropic (default)
   ANTHROPIC_API_KEY=sk-ant-...

   # For OpenAI
   OPENAI_API_KEY=sk-...

   # For Google
   GOOGLE_API_KEY=AIzaSy...
   ```

2. Check API key validity:
   - Anthropic: https://console.anthropic.com
   - OpenAI: https://platform.openai.com/api-keys
   - Google: https://ai.google.dev

3. Verify `AI_PROVIDER` setting matches available key:
   ```
   AI_PROVIDER=anthropic  # or openai, google, openai-compatible
   ```

### Rate limit errors

**Solutions:**

- Check API usage in provider dashboard
- Implement caching (already done for solutions)
- Upgrade API plan with provider
- Configure fallback provider in `.env`

### Custom AI provider connection fails

**Checklist:**

1. Verify `OPENAI_BASE_URL` is accessible
2. Check URL validation isn't blocking localhost:
   - Set `NODE_ENV=development` to allow localhost URLs
3. Ensure endpoint is OpenAI-compatible

---

## Stripe & Billing Issues

### "Stripe webhook signature verification failed"

**Solution:**

1. Use Stripe CLI for local development:

   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

2. Copy webhook signing secret:

   ```
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

3. For production, configure webhook in Stripe Dashboard:
   - Endpoint: `https://yourdomain.com/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

### Subscription not activating after payment

**Checklist:**

1. Check webhook logs in Stripe Dashboard
2. Verify webhook is receiving events
3. Check application logs for webhook processing errors
4. Ensure `STRIPE_PRICE_ID_PRO` and `STRIPE_PRICE_ID_ENTERPRISE` match Stripe products

### Credits not resetting monthly

**Solution:**

1. Verify cron job is configured:
   - Vercel: Add cron trigger in `vercel.json`
   - Check `/api/cron/reset-credits` endpoint

2. Test cron endpoint manually:
   ```bash
   curl -X POST http://localhost:3000/api/cron/reset-credits \
     -H "Authorization: Bearer YOUR_CRON_SECRET"
   ```

---

## Development Server Issues

### Port 3000 already in use

**Solution:**

```bash
# Find and kill process
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:3000 | xargs kill -9

# Or use different port
PORT=3001 npm run dev
```

### Hot reload not working

**Solutions:**

1. Check file watcher limits (Linux):

   ```bash
   echo fs.inotify.max_user_watches=524288 | sudo tee -a /etc/sysctl.conf
   sudo sysctl -p
   ```

2. Restart dev server
3. Clear `.next` folder:
   ```bash
   rm -rf .next
   npm run dev
   ```

### Environment variables not loading

**Solutions:**

1. Restart dev server after changing `.env`
2. Ensure variable names start with `NEXT_PUBLIC_` for client-side access
3. Check `.env` file is in project root
4. Verify no syntax errors in `.env` file

---

## Build & Deployment Issues

### Build fails with "Module not found"

**Solutions:**

1. Clear cache and reinstall:

   ```bash
   rm -rf .next node_modules
   npm install
   npm run build
   ```

2. Check import paths use `@/` alias correctly
3. Verify all dependencies are in `package.json`

### Prisma Client errors in production

**Solution:**

```bash
# Ensure postinstall script runs in production
npm run db:generate

# For Docker/serverless, generate client in build step
```

### Type errors in production build

**Solutions:**

1. Run type check locally:

   ```bash
   npx tsc --noEmit
   ```

2. Fix all TypeScript errors before deploying
3. Check `tsconfig.json` is properly configured

### Vercel deployment issues

**Checklist:**

1. Set all environment variables in Vercel dashboard
2. Configure build command: `npm run build`
3. Set output directory: `.next`
4. Ensure Node version matches `.nvmrc` (18.x)
5. Check build logs for specific errors

---

## Performance Issues

### Slow API responses

**Solutions:**

1. Check database query performance:

   ```bash
   npm run db:studio
   # Review queries and add indexes
   ```

2. Enable AI response caching (already implemented)
3. Monitor Prisma query logs
4. Add database indexes to frequently queried fields

### High AI costs

**Solutions:**

1. Review AI usage logs:

   ```sql
   SELECT * FROM ai_usage_logs ORDER BY created_at DESC LIMIT 100;
   ```

2. Adjust credit costs in `lib/credits.ts`
3. Implement stricter rate limiting
4. Configure monthly budget caps for PRO users

---

## Getting More Help

If you're still experiencing issues:

1. **Check application logs:**

   ```bash
   # Development
   # Logs appear in terminal

   # Production (Vercel)
   # View logs in Vercel dashboard
   ```

2. **Enable debug mode:**

   ```bash
   DEBUG=* npm run dev
   ```

3. **Search GitHub Issues:**
   - Check existing issues: https://github.com/yourusername/nexsolve-ai/issues
   - Create a new issue with:
     - Error message
     - Steps to reproduce
     - Environment details (OS, Node version, etc.)

4. **Community Support:**
   - Open a discussion on GitHub
   - Check documentation in `/docs` folder
