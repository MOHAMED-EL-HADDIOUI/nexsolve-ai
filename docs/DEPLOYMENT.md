# Deployment Guide

This guide covers deploying NexSolve AI to various platforms.

## Table of Contents

- [Vercel (Recommended)](#vercel-recommended)
- [Docker Deployment](#docker-deployment)
- [Manual VPS Deployment](#manual-vps-deployment)
- [Environment Variables](#environment-variables)
- [Post-Deployment Checklist](#post-deployment-checklist)

---

## Vercel (Recommended)

Vercel is the recommended platform for deploying Next.js applications.

### Prerequisites

1. GitHub/GitLab/Bitbucket repository
2. Vercel account (https://vercel.com)
3. PostgreSQL database (Vercel Postgres, Supabase, or Neon recommended)

### Deployment Steps

1. **Push code to Git repository**

   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Import project in Vercel**
   - Go to https://vercel.com/new
   - Import your repository
   - Select "Next.js" as framework preset

3. **Configure environment variables**
   - Go to Project Settings → Environment Variables
   - Add all variables from `.env.example`
   - Set production values for each variable

4. **Configure build settings**
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`
   - Node.js Version: `18.x`

5. **Deploy**
   - Click "Deploy"
   - Wait for build to complete

### Configure Stripe Webhooks

1. In Stripe Dashboard, create webhook endpoint:
   - URL: `https://your-domain.vercel.app/api/stripe/webhook`
   - Events: `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`

2. Copy webhook signing secret to Vercel environment variables:
   ```
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

### Configure Cron Jobs

Create `vercel.json` in project root:

```json
{
  "crons": [
    {
      "path": "/api/cron/reset-credits",
      "schedule": "0 0 1 * *"
    },
    {
      "path": "/api/cron/cost-check",
      "schedule": "0 * * * *"
    }
  ]
}
```

---

## Docker Deployment

Deploy using Docker for containerized environments.

### Create Dockerfile

Already included in project. Review `Dockerfile` for build configuration.

### Build and Run

```bash
# Build image
docker build -t nexsolve-ai .

# Run container
docker run -p 3000:3000 \
  --env-file .env.production \
  nexsolve-ai
```

### Docker Compose

Create `docker-compose.yml`:

```yaml
version: "3.8"

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - DATABASE_URL=${DATABASE_URL}
      - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
      - NEXTAUTH_URL=${NEXTAUTH_URL}
      - ANTHROPIC_API_KEY=${ANTHROPIC_API_KEY}
      # Add other environment variables
    depends_on:
      - postgres

  postgres:
    image: postgres:15-alpine
    environment:
      - POSTGRES_USER=nexsolve
      - POSTGRES_PASSWORD=your_secure_password
      - POSTGRES_DB=nexsolve_ai
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

volumes:
  postgres_data:
```

Run with:

```bash
docker-compose up -d
```

---

## Manual VPS Deployment

Deploy to a Linux VPS (Ubuntu/Debian).

### Prerequisites

- Ubuntu 22.04 or Debian 11+
- Root or sudo access
- Domain name pointed to server IP

### 1. Install Dependencies

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18.x
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PostgreSQL
sudo apt install -y postgresql postgresql-contrib

# Install Nginx
sudo apt install -y nginx

# Install PM2 for process management
sudo npm install -g pm2
```

### 2. Setup PostgreSQL

```bash
# Create database and user
sudo -u postgres psql << EOF
CREATE DATABASE nexsolve_ai;
CREATE USER nexsolve WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE nexsolve_ai TO nexsolve;
\q
EOF
```

### 3. Deploy Application

```bash
# Clone repository
cd /var/www
sudo git clone https://github.com/yourusername/nexsolve-ai.git
cd nexsolve-ai

# Install dependencies
npm install

# Create .env.production
sudo nano .env.production
# Add all environment variables

# Build application
npm run build

# Run database migrations
npm run db:migrate

# Start with PM2
pm2 start npm --name "nexsolve-ai" -- start
pm2 save
pm2 startup
```

### 4. Configure Nginx

Create `/etc/nginx/sites-available/nexsolve-ai`:

```nginx
server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Enable site:

```bash
sudo ln -s /etc/nginx/sites-available/nexsolve-ai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

### 5. Setup SSL with Let's Encrypt

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Auto-renewal is set up automatically
```

### 6. Setup Cron Jobs

```bash
# Edit crontab
crontab -e

# Add these lines:
0 0 1 * * curl -X POST https://yourdomain.com/api/cron/reset-credits -H "Authorization: Bearer YOUR_CRON_SECRET"
0 * * * * curl -X POST https://yourdomain.com/api/cron/cost-check -H "Authorization: Bearer YOUR_CRON_SECRET"
```

---

## Environment Variables

### Required Variables

```bash
# Database
DATABASE_URL="postgresql://user:password@host:5432/database"

# NextAuth
NEXTAUTH_URL="https://yourdomain.com"
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"

# AI Provider (choose one)
AI_PROVIDER="anthropic"
ANTHROPIC_API_KEY="sk-ant-..."
ANTHROPIC_MODEL="claude-sonnet-4-20250514"

# Stripe
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRICE_ID_PRO="price_..."
STRIPE_PRICE_ID_ENTERPRISE="price_..."

# Vercel Blob
BLOB_READ_WRITE_TOKEN="vercel_blob_..."

# App Config
NEXT_PUBLIC_APP_URL="https://yourdomain.com"
NODE_ENV="production"

# Cron Security
CRON_SECRET="generate-with-openssl-rand-hex-32"
```

### Optional Variables

```bash
# OAuth Providers
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."

# Encryption (for integrations)
ENCRYPTION_KEY="generate-with-openssl-rand-hex-32"

# Analytics
POSTHOG_API_KEY="..."
SENTRY_DSN="..."

# Real-time
PUSHER_APP_ID="..."
PUSHER_KEY="..."
PUSHER_SECRET="..."
```

---

## Post-Deployment Checklist

### Security

- [ ] SSL/HTTPS enabled
- [ ] Environment variables set correctly
- [ ] Database credentials are strong
- [ ] `NEXTAUTH_SECRET` is unique and secure
- [ ] `CRON_SECRET` is configured
- [ ] OAuth redirect URIs updated
- [ ] Stripe webhook secret configured
- [ ] Content Security Policy headers enabled

### Functionality

- [ ] User registration works
- [ ] Google OAuth works
- [ ] Problem creation and decomposition works
- [ ] Solution generation works
- [ ] Stripe checkout works
- [ ] Webhooks are receiving events
- [ ] File uploads work (Vercel Blob)
- [ ] Email notifications work (if configured)

### Performance

- [ ] Database indexes created
- [ ] Static assets served with CDN
- [ ] Images optimized
- [ ] API response times acceptable
- [ ] Build size is reasonable

### Monitoring

- [ ] Error tracking enabled (Sentry)
- [ ] Analytics enabled (PostHog)
- [ ] Uptime monitoring configured
- [ ] Database backups scheduled
- [ ] Log aggregation configured

### Cron Jobs

- [ ] Credit reset cron runs monthly
- [ ] Cost check cron runs hourly
- [ ] Cron endpoints secured with `CRON_SECRET`

---

## Monitoring & Maintenance

### View Application Logs

**Vercel:**

```bash
vercel logs <deployment-url>
```

**PM2:**

```bash
pm2 logs nexsolve-ai
```

**Docker:**

```bash
docker logs <container-id>
```

### Database Backups

**Automated (recommended):**

- Vercel Postgres: Automatic backups included
- Supabase: Daily backups included
- AWS RDS: Configure automated backups

**Manual:**

```bash
pg_dump -U nexsolve nexsolve_ai > backup_$(date +%Y%m%d).sql
```

### Update Deployment

**Vercel:**

- Push to main branch (auto-deploys)

**VPS:**

```bash
cd /var/www/nexsolve-ai
git pull origin main
npm install
npm run build
pm2 restart nexsolve-ai
```

**Docker:**

```bash
docker-compose down
docker-compose build
docker-compose up -d
```

---

## Rollback Procedure

### Vercel

1. Go to Deployments tab
2. Find previous working deployment
3. Click "Promote to Production"

### VPS/Docker

1. Checkout previous commit:
   ```bash
   git checkout <previous-commit-hash>
   ```
2. Rebuild and restart
3. If database changes were made, restore from backup

---

## Troubleshooting

See [TROUBLESHOOTING.md](./TROUBLESHOOTING.md) for common deployment issues.

---

## Support

For deployment issues:

- Check documentation: `/docs`
- GitHub Issues: https://github.com/yourusername/nexsolve-ai/issues
- Email: support@nexsolve.ai
