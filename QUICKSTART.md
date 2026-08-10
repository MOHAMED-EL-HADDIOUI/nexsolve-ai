# Quick Start Guide

This guide will help you get NexSolve AI up and running in under 10 minutes.

## Prerequisites

- Node.js 18.18.0 or higher ([Download](https://nodejs.org/))
- PostgreSQL 15+ ([Download](https://www.postgresql.org/download/))
- Anthropic API key ([Get one](https://console.anthropic.com))

## Step 1: Clone and Install

```bash
git clone https://github.com/yourusername/nexsolve-ai.git
cd nexsolve-ai
npm install
```

## Step 2: Set Up Environment Variables

```bash
# Copy example environment file
cp .env.example .env

# Edit .env with your credentials
# Required: DATABASE_URL, NEXTAUTH_SECRET, NEXTAUTH_URL, ANTHROPIC_API_KEY
```

### Generate Secrets

```bash
# NEXTAUTH_SECRET
openssl rand -base64 32

# ENCRYPTION_KEY (for OAuth integrations)
openssl rand -hex 32
```

## Step 3: Set Up Database

```bash
# Generate Prisma Client and push schema
npm run db:setup

# Or use the Makefile
make db-setup
```

## Step 4: Start Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Step 5: Create Your First Account

1. Navigate to http://localhost:3000/auth/signup
2. Create an account with email/password
3. Complete the onboarding wizard
4. Create your first problem!

## Common Commands

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server

# Database
npm run db:studio        # Open Prisma Studio GUI
npm run db:migrate       # Run migrations

# Testing
npm run test             # Run all tests
npm run test:e2e         # Run E2E tests

# Code Quality
npm run lint             # Run linter
npm run format           # Format code
npm run validate         # Run all checks
```

## Using Makefile

```bash
make install             # Install dependencies
make dev                 # Start dev server
make db-setup            # Setup database
make test                # Run tests
make validate            # Run all checks
```

## Optional Configuration

### Google OAuth

1. Create OAuth credentials in [Google Cloud Console](https://console.cloud.google.com)
2. Add redirect URI: `http://localhost:3000/api/auth/callback/google`
3. Add credentials to `.env`:
   ```
   GOOGLE_CLIENT_ID=your-client-id
   GOOGLE_CLIENT_SECRET=your-secret
   ```

### Stripe (for subscriptions)

1. Create account at [Stripe](https://stripe.com)
2. Get API keys from Dashboard
3. Create products for Pro and Enterprise tiers
4. Add to `.env`:
   ```
   STRIPE_SECRET_KEY=sk_test_...
   STRIPE_PUBLISHABLE_KEY=pk_test_...
   STRIPE_PRICE_ID_PRO=price_...
   STRIPE_PRICE_ID_ENTERPRISE=price_...
   ```
5. Test webhooks locally:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```

## Docker Setup (Alternative)

```bash
# Build and run with Docker Compose
docker-compose up -d

# View logs
docker-compose logs -f

# Stop containers
docker-compose down
```

## Troubleshooting

### Port 3000 already in use
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Mac/Linux
lsof -ti:3000 | xargs kill -9
```

### Database connection issues
- Verify PostgreSQL is running
- Check `DATABASE_URL` format in `.env`
- Test connection: `npm run db:studio`

### Prisma Client errors
```bash
rm -rf node_modules/.prisma
npm run db:generate
```

For more troubleshooting, see [TROUBLESHOOTING.md](./docs/TROUBLESHOOTING.md).

## Next Steps

- Read the [full README](./README.md) for detailed features
- Check [CLAUDE.md](./CLAUDE.md) for architecture overview
- Review [API documentation](./docs/API.md)
- Join the community discussions

## Need Help?

- 📖 [Documentation](./docs/README.md)
- 🐛 [Report a bug](https://github.com/yourusername/nexsolve-ai/issues/new?template=bug_report.md)
- 💡 [Request a feature](https://github.com/yourusername/nexsolve-ai/issues/new?template=feature_request.md)
- 💬 [GitHub Discussions](https://github.com/yourusername/nexsolve-ai/discussions)
