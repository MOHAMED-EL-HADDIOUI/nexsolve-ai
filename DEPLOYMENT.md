# Deployment Guide

This guide covers deploying NexSolve AI to various platforms.

## Table of Contents

- [Vercel (Recommended)](#vercel-recommended)
- [Docker](#docker)
- [Self-Hosted](#self-hosted)
- [Environment Configuration](#environment-configuration)
- [Post-Deployment](#post-deployment)

## Vercel (Recommended)

Vercel is the easiest way to deploy Next.js applications.

### Prerequisites

- GitHub/GitLab/Bitbucket account
- Vercel account (free tier available)
- PostgreSQL database (Neon, Supabase, or other)

### Steps

1. **Push Your Code to Git**
   ```bash
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Import to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your repository
   - Select the root directory

3. **Configure Build Settings**
   ```
   Build Command: npm run build
   Output Directory: .next
   Install Command: npm install
   ```

4. **Add Environment Variables**
   
   In Vercel dashboard → Settings → Environment Variables, add:
   
   ```
   DATABASE_URL=your_postgres_connection_string
   NEXTAUTH_SECRET=your_secret_here
   NEXTAUTH_URL=https://your-domain.vercel.app
   ANTHROPIC_API_KEY=your_anthropic_key
   GOOGLE_CLIENT_ID=your_google_client_id
   GOOGLE_CLIENT_SECRET=your_google_secret
   STRIPE_SECRET_KEY=your_stripe_secret
   STRIPE_PUBLISHABLE_KEY=your_stripe_publishable
   STRIPE_WEBHOOK_SECRET=your_webhook_secret
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait for deployment to complete
   - Visit your site at the provided URL

6. **Configure Stripe Webhooks**
   - Go to Stripe Dashboard → Webhooks
   - Add endpoint: `https://your-domain.vercel.app/api/stripe/webhook`
   - Select events: `checkout.session.completed`, `customer.subscription.*`
   - Copy webhook secret to environment variables

### Database Migrations

Run migrations after first deployment:

```bash
# Install Vercel CLI
npm i -g vercel

# Run migrations
vercel env pull .env.production
npm run db:migrate
```

### Custom Domain

1. Go to Project Settings → Domains
2. Add your custom domain
3. Configure DNS records as instructed
4. Update `NEXTAUTH_URL` environment variable

## Docker

Deploy using Docker and Docker Compose.

### Prerequisites

- Docker and Docker Compose installed
- PostgreSQL database

### Using Docker Compose

1. **Configure Environment**
   ```bash
   cp .env.example .env
   # Edit .env with production values
   ```

2. **Build and Run**
   ```bash
   docker-compose up -d
   ```

3. **Run Migrations**
   ```bash
   docker-compose exec app npm run db:migrate
   ```

4. **View Logs**
   ```bash
   docker-compose logs -f app
   ```

### Standalone Docker

1. **Build Image**
   ```bash
   docker build -t nexsolve-ai .
   ```

2. **Run Container**
   ```bash
   docker run -d \
     --name nexsolve-ai \
     -p 3000:3000 \
     --env-file .env \
     nexsolve-ai
   ```

3. **Run Migrations**
   ```bash
   docker exec nexsolve-ai npm run db:migrate
   ```

### Docker Production Tips

- Use multi-stage builds to reduce image size
- Set `NODE_ENV=production`
- Use health checks
- Implement proper logging
- Use secrets management for sensitive data

## Self-Hosted

Deploy to your own server (Ubuntu/Debian example).

### Prerequisites

- Ubuntu 20.04+ or Debian 11+
- Node.js 18+
- PostgreSQL 14+
- Nginx
- SSL certificate (Let's Encrypt)

### Installation Steps

1. **Install Dependencies**
   ```bash
   # Update system
   sudo apt update && sudo apt upgrade -y
   
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt install -y nodejs
   
   # Install PostgreSQL
   sudo apt install -y postgresql postgresql-contrib
   
   # Install Nginx
   sudo apt install -y nginx
   
   # Install PM2 for process management
   sudo npm install -g pm2
   ```

2. **Setup PostgreSQL**
   ```bash
   sudo -u postgres psql
   CREATE DATABASE nexsolve;
   CREATE USER nexsolve WITH PASSWORD 'your_secure_password';
   GRANT ALL PRIVILEGES ON DATABASE nexsolve TO nexsolve;
   \q
   ```

3. **Clone and Setup Application**
   ```bash
   cd /var/www
   git clone <your-repo> nexsolve-ai
   cd nexsolve-ai
   npm install
   ```

4. **Configure Environment**
   ```bash
   cp .env.example .env
   nano .env
   # Fill in production values
   ```

5. **Run Migrations**
   ```bash
   npm run db:migrate
   ```

6. **Build Application**
   ```bash
   npm run build
   ```

7. **Start with PM2**
   ```bash
   pm2 start npm --name "nexsolve-ai" -- start
   pm2 save
   pm2 startup
   ```

8. **Configure Nginx**
   ```bash
   sudo nano /etc/nginx/sites-available/nexsolve-ai
   ```
   
   Add configuration:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection 'upgrade';
           proxy_set_header Host $host;
           proxy_cache_bypass $http_upgrade;
       }
   }
   ```
   
   Enable site:
   ```bash
   sudo ln -s /etc/nginx/sites-available/nexsolve-ai /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

9. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d your-domain.com
   ```

### Monitoring

```bash
# View logs
pm2 logs nexsolve-ai

# Monitor resources
pm2 monit

# Restart application
pm2 restart nexsolve-ai
```

## Environment Configuration

### Production Environment Variables

Required for production:

```env
# Database
DATABASE_URL="postgresql://user:pass@host:5432/dbname?sslmode=require"

# Authentication
NEXTAUTH_SECRET="generate-with-openssl-rand-base64-32"
NEXTAUTH_URL="https://your-production-domain.com"

# AI
ANTHROPIC_API_KEY="sk-ant-..."

# OAuth (Optional)
GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-secret"

# Stripe
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_PUBLISHABLE_KEY="pk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."
STRIPE_PRICE_ID_PRO="price_..."
STRIPE_PRICE_ID_ENTERPRISE="price_..."

# File Storage
BLOB_READ_WRITE_TOKEN="vercel_blob_token"

# Optional: Monitoring
SENTRY_DSN="your-sentry-dsn"
SENTRY_AUTH_TOKEN="your-sentry-token"
```

### Security Checklist

- [ ] All environment variables set
- [ ] Strong random secrets generated
- [ ] Database uses SSL connection
- [ ] HTTPS enabled with valid certificate
- [ ] Stripe webhooks configured
- [ ] CORS configured properly
- [ ] Rate limiting enabled
- [ ] Security headers configured
- [ ] Database backups automated
- [ ] Monitoring and logging setup

## Post-Deployment

### 1. Test Critical Flows

- [ ] User registration and login
- [ ] Problem creation and AI decomposition
- [ ] Payment flow (use Stripe test mode first)
- [ ] File uploads
- [ ] Email notifications
- [ ] API endpoints

### 2. Setup Monitoring

- Configure Sentry for error tracking
- Set up uptime monitoring (UptimeRobot, Better Uptime)
- Enable database monitoring
- Configure alerts for critical errors

### 3. Configure Backups

```bash
# Automated PostgreSQL backups
0 2 * * * pg_dump -U nexsolve nexsolve > /backups/nexsolve_$(date +\%Y\%m\%d).sql
```

### 4. Performance Optimization

- Enable caching headers
- Configure CDN for static assets
- Set up database connection pooling
- Monitor API response times
- Optimize images

### 5. SEO Setup

- Submit sitemap to Google Search Console
- Configure meta tags
- Set up Google Analytics
- Add Open Graph images

## Troubleshooting

### Build Failures

**Error: Prisma Client not generated**
```bash
npm run db:generate
```

**Error: Environment variables not found**
- Check environment variables are set
- Restart the application

### Database Issues

**Connection timeout**
- Check DATABASE_URL format
- Verify database is accessible
- Check firewall rules
- Ensure SSL mode if required

**Migration errors**
```bash
# Reset database (development only!)
npm run db:push --force-reset

# Run migrations
npm run db:migrate
```

### Performance Issues

- Check database query performance
- Review API response times
- Monitor memory usage
- Check for N+1 queries
- Enable caching

## Rollback Procedure

If deployment fails:

1. **Vercel**: Use "Redeploy" on previous deployment
2. **Docker**: Roll back to previous image tag
3. **Self-hosted**: 
   ```bash
   git checkout <previous-commit>
   npm install
   npm run build
   pm2 restart nexsolve-ai
   ```

## Support

For deployment issues, check:
- [GitHub Issues](https://github.com/your-repo/issues)
- [Vercel Documentation](https://vercel.com/docs)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

## Scaling

For high-traffic deployments:

- Use database read replicas
- Implement Redis for caching
- Use CDN for static assets
- Consider serverless functions for API routes
- Implement rate limiting
- Use queue system for background jobs
