# Development Guide

## Architecture Overview

NexSolve AI is built using a modern full-stack architecture:

### Technology Stack

- **Frontend**: Next.js 16 App Router, React 19, TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Backend**: Next.js API Routes (serverless)
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js (Email + OAuth)
- **AI**: Anthropic Claude API
- **Payments**: Stripe
- **File Storage**: Vercel Blob
- **Real-time**: Pusher (presence, notifications)

### Project Structure

```
nexsolve-ai/
├── app/                    # Next.js App Router
│   ├── (pages)/           # Route groups
│   ├── api/               # API endpoints
│   └── dashboard/         # Protected dashboard routes
├── components/            # React components
│   ├── ui/               # Base UI components (shadcn/ui)
│   ├── layout/           # Layout components (nav, footer)
│   ├── forms/            # Form components
│   ├── providers/        # Context providers
│   └── [features]/       # Feature-specific components
├── lib/                   # Core utilities and logic
│   ├── hooks/            # Custom React hooks
│   ├── integrations/     # Third-party integrations
│   └── [utilities]       # Utility functions
├── prisma/               # Database schema and migrations
├── types/                # TypeScript type definitions
├── public/               # Static assets
└── __tests__/            # Test files

```

## Development Workflow

### Getting Started

1. **Clone and Install**
   ```bash
   git clone <repo-url>
   cd nexsolve-ai
   npm install
   ```

2. **Environment Setup**
   ```bash
   cp .env.example .env
   # Fill in required environment variables
   ```

3. **Database Setup**
   ```bash
   npm run db:push
   npm run db:seed  # Optional: seed with test data
   ```

4. **Start Development**
   ```bash
   npm run dev
   ```

### Code Conventions

#### TypeScript

- Use strict typing, avoid `any`
- Define interfaces for all data structures
- Use proper generics where applicable
- Prefer type inference when obvious

#### Component Structure

```typescript
// Component template
interface ComponentProps {
  // Props definition
}

export default function Component({ prop }: ComponentProps) {
  // Hooks first
  // Event handlers
  // Return JSX
}
```

#### File Naming

- Components: `PascalCase.tsx`
- Utilities: `kebab-case.ts`
- Hooks: `use-hook-name.ts`
- Types: `PascalCase` or `kebab-case.ts`

#### Import Order

1. React/Next.js imports
2. Third-party libraries
3. Local components
4. Local utilities
5. Types
6. Styles

```typescript
import { useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/utils";
import type { Problem } from "@/types";
```

### API Routes

- Use route handlers in `app/api/`
- Validate input with Zod schemas
- Return proper HTTP status codes
- Handle errors consistently
- Add authentication middleware where needed

```typescript
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { z } from "zod";

const schema = z.object({
  title: z.string().min(1).max(255),
});

export async function POST(request: Request) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const result = schema.safeParse(body);
  
  if (!result.success) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  // Business logic here
  
  return NextResponse.json({ success: true });
}
```

### Database

- Use Prisma for all database operations
- Write migrations for schema changes
- Use transactions for multi-step operations
- Add indexes for frequently queried fields

```bash
# Create migration
npm run db:migrate

# Generate Prisma Client
npm run db:generate

# Open Prisma Studio
npm run db:studio
```

### Testing

```bash
# Unit tests
npm run test:unit

# Integration tests
npm run test:integration

# E2E tests
npm run test:e2e

# All tests with coverage
npm run test:coverage
```

#### Testing Guidelines

- Write tests for business logic
- Test API endpoints with integration tests
- Use E2E tests for critical user flows
- Mock external services (AI, payments, etc.)

### Performance

- Use dynamic imports for large components
- Implement proper caching strategies
- Optimize images with Next.js Image
- Use React Server Components where possible
- Implement pagination for large datasets

### Security

- Validate all user input
- Use parameterized queries (Prisma handles this)
- Implement rate limiting on sensitive endpoints
- Never expose secrets in client code
- Use HTTPS in production
- Implement CSRF protection (Next.js handles this)

### Debugging

```bash
# Enable debug logging
DEBUG=* npm run dev

# Check database queries
DATABASE_URL_LOGGING=true npm run dev
```

## Common Tasks

### Adding a New Feature

1. Create feature branch: `git checkout -b feature/new-feature`
2. Add database schema changes in `prisma/schema.prisma`
3. Create migration: `npm run db:migrate`
4. Add API routes in `app/api/`
5. Create components in `components/`
6. Add tests in `__tests__/`
7. Update documentation
8. Open pull request

### Adding a New Page

1. Create route in `app/` directory
2. Add layout if needed
3. Create page component
4. Add to navigation if applicable
5. Test responsiveness

### Adding a New Component

1. Create component file in appropriate directory
2. Add to barrel export (`index.ts`)
3. Write tests
4. Document props with JSDoc if complex

### Updating Dependencies

```bash
# Check for updates
npm outdated

# Update specific package
npm update <package-name>

# Update all
npm update

# Check for security issues
npm audit
npm audit fix
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
docker build -t nexsolve-ai .
docker run -p 3000:3000 --env-file .env nexsolve-ai
```

## Troubleshooting

### Common Issues

**Prisma Client not found**
```bash
npm run db:generate
```

**Database connection errors**
- Check DATABASE_URL format
- Ensure PostgreSQL is running
- Verify credentials

**Build errors**
- Clear `.next` folder: `rm -rf .next`
- Reinstall dependencies: `rm -rf node_modules && npm install`
- Check for TypeScript errors: `npx tsc --noEmit`

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Anthropic API](https://docs.anthropic.com/)

## Getting Help

- Check existing issues on GitHub
- Read the documentation
- Ask in discussions
- Contact maintainers
