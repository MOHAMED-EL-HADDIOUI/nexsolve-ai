# Security Policy

## Supported Versions

We release security updates for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to: security@nexsolve-ai.local

You should receive a response within 48 hours. If for some reason you do not, please follow up via email to ensure we received your original message.

Please include the following information:

- Type of issue (e.g., SQL injection, XSS, authentication bypass)
- Full paths of source file(s) related to the issue
- Location of the affected source code (tag/branch/commit or direct URL)
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the issue, including how an attacker might exploit it

## Security Best Practices

### Environment Variables

- Never commit `.env` files to version control
- Use strong, randomly generated secrets for `NEXTAUTH_SECRET`
- Rotate API keys regularly
- Use different credentials for development and production

### Database Security

- Use connection pooling with proper limits
- Enable SSL/TLS for database connections in production
- Follow principle of least privilege for database users
- Regularly backup your database

### Authentication

- Enforce strong password policies
- Enable 2FA for admin accounts
- Use secure session management
- Implement rate limiting on auth endpoints

### API Security

- Validate all input data
- Use parameterized queries to prevent SQL injection
- Implement proper CORS policies
- Use HTTPS only in production
- Rate limit API endpoints

### File Uploads

- Validate file types and sizes
- Scan uploaded files for malware
- Store files outside the web root
- Use signed URLs for file access

### Dependencies

- Regularly update dependencies
- Use `npm audit` to check for vulnerabilities
- Review security advisories for critical packages

## Known Security Considerations

### Webhook Secrets

All webhook endpoints validate signatures. Ensure `STRIPE_WEBHOOK_SECRET` and other webhook secrets are kept secure.

### API Keys

User API keys are hashed before storage. Never log or expose API keys in responses.

### Rate Limiting

Rate limiting is implemented on critical endpoints. Adjust limits in `lib/rate-limit.ts` based on your needs.

## Security Headers

The application implements security headers including:
- Content Security Policy (CSP)
- X-Frame-Options
- X-Content-Type-Options
- Strict-Transport-Security (HSTS)

Review and adjust these in `next.config.mjs` for your deployment.

## Disclosure Policy

When we receive a security bug report, we will:

1. Confirm the problem and determine affected versions
2. Audit code to find similar problems
3. Prepare fixes for all supported versions
4. Release patches as soon as possible

## Comments on this Policy

If you have suggestions on how this process could be improved, please submit a pull request.
