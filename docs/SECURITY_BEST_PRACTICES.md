# Security Best Practices

This document outlines security best practices for NexSolve AI.

## Environment Variables

### Never commit secrets

- Use `.env.local` for local development
- Add `.env*` to `.gitignore`
- Use environment variable management in production (Vercel, AWS Secrets Manager, etc.)

### Required secure generation

```bash
# NEXTAUTH_SECRET
openssl rand -base64 32

# ENCRYPTION_KEY (for OAuth tokens)
openssl rand -hex 32

# CRON_SECRET
openssl rand -hex 32
```

## Authentication & Authorization

### Session Security

- JWT tokens with short expiration
- Secure session cookies with `httpOnly`, `secure`, `sameSite` flags
- CSRF protection via NextAuth

### API Key Management (Enterprise)

- Keys stored as bcrypt hashes (never plaintext)
- Only first 8 characters shown in UI
- Support for key expiration and revocation
- Scope-based permissions

### OAuth Security

- State parameter validation (CSRF protection)
- OAuth tokens encrypted with AES-256-GCM
- Secure token storage in database
- Refresh token rotation

## Input Validation

### API Routes

- Zod schema validation on all inputs
- Max length validation (prevent DoS)
- Type checking and sanitization
- SQL injection prevention via Prisma ORM

### File Uploads

- File type validation (MIME type checking)
- File size limits (10MB max)
- Virus scanning (recommended for production)
- Secure filename generation

## Database Security

### Connection Security

- Use SSL/TLS for database connections
- Rotate database credentials regularly
- Limit database user permissions
- Use connection pooling

### Data Protection

- Sensitive data encrypted at rest
- OAuth tokens encrypted with AES-256-GCM
- Password hashing with bcrypt (cost factor: 10)
- Soft delete for user data (GDPR compliance)

## API Security

### Rate Limiting

- Implement rate limiting on all public endpoints
- Use `lib/rate-limit.ts` with Redis or in-memory store
- Different limits per subscription tier

### CORS Configuration

- Strict CORS policy in production
- Only allow trusted origins
- Configure in `next.config.mjs`

### Content Security Policy

- Strict CSP headers configured
- Only allow trusted domains for scripts, styles, images
- See `next.config.mjs` for policy

## AI Provider Security

### API Key Protection

- Never expose API keys client-side
- Rotate keys regularly
- Monitor usage for anomalies
- Set spending limits

### Custom Provider URLs

- Validate URLs to prevent SSRF attacks
- Use `lib/url-security.ts` for validation
- Block private IP ranges in production
- Whitelist trusted domains only

### Cost Controls

- Monthly budget caps for Pro tier
- Credit limits for Free tier
- Usage monitoring and alerts
- Automatic blocking when limits exceeded

## Stripe Integration

### Webhook Security

- Verify webhook signatures
- Use webhook signing secret
- Handle idempotency with `externalId`
- Log all webhook events

### Payment Security

- Never handle credit card data directly
- Use Stripe Checkout for PCI compliance
- Validate webhook events before processing
- Handle failed payments gracefully

## Integration Security

### OAuth Integrations

- Store access tokens encrypted
- Use state parameter for CSRF protection
- Implement token refresh logic
- Handle authorization errors securely

### Webhook Delivery

- HMAC signature verification
- Retry logic with exponential backoff
- Delivery logs for debugging
- Secret rotation capability

## Infrastructure Security

### HTTPS/TLS

- Force HTTPS in production
- HSTS headers enabled
- TLS 1.2+ only
- Valid SSL certificates

### Server Hardening

- Keep dependencies updated
- Regular security audits
- Firewall configuration
- Principle of least privilege

### Docker Security

- Use official base images
- Non-root user in containers
- Minimal image size
- Regular image updates

## Monitoring & Logging

### Security Monitoring

- Log authentication attempts
- Monitor failed login attempts
- Track API usage anomalies
- Alert on suspicious activity

### Error Logging

- Use Sentry for error tracking
- Never log sensitive data
- Redact API keys, passwords, tokens
- Structured logging for analysis

### Audit Logs

- Track important actions (deletes, permission changes)
- Store in `ActivityLog` table
- Retention policy compliance
- Regular audit reviews

## Dependency Security

### NPM Packages

- Regular dependency updates
- Audit dependencies: `npm audit`
- Use `npm audit fix` for automatic fixes
- Review security advisories

### Automated Scanning

- Dependabot enabled (GitHub)
- Snyk integration (optional)
- Regular vulnerability scans
- Critical patch priority

## Deployment Security

### Production Checklist

- [ ] All secrets in environment variables
- [ ] Database credentials rotated
- [ ] SSL/TLS enabled
- [ ] CSP headers configured
- [ ] Rate limiting enabled
- [ ] Webhook signatures verified
- [ ] API keys rotated
- [ ] Security headers enabled
- [ ] Error messages sanitized
- [ ] Logging configured
- [ ] Backups scheduled
- [ ] Monitoring alerts set

### Environment Separation

- Separate dev/staging/production databases
- Different API keys per environment
- Production-only secrets
- No test data in production

## Incident Response

### Security Incident Procedure

1. **Identify**: Detect and verify the incident
2. **Contain**: Isolate affected systems
3. **Eradicate**: Remove the threat
4. **Recover**: Restore normal operations
5. **Learn**: Document and improve

### Contact

- Security issues: security@nexsolve.ai
- Critical vulnerabilities: Follow responsible disclosure
- See SECURITY.md for reporting

## Compliance

### GDPR

- Data encryption at rest and in transit
- Right to deletion (soft delete implemented)
- Data export capability
- Privacy policy required

### Data Retention

- User data retained while account active
- Soft delete on account deletion
- 30-day recovery period
- Permanent deletion after 30 days

## Security Resources

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Next.js Security](https://nextjs.org/docs/app/building-your-application/configuring/security-headers)
- [Stripe Security](https://stripe.com/docs/security)
- [Prisma Security](https://www.prisma.io/docs/guides/database/prototyping-schema-db-push#production-environments)
