# Project Structure

```
nexsolve-ai/
├── .github/                    # GitHub configuration
│   ├── ISSUE_TEMPLATE/        # Issue templates
│   ├── workflows/             # CI/CD workflows
│   └── pull_request_template.md
├── .vscode/                    # VS Code configuration
│   ├── extensions.json        # Recommended extensions
│   └── settings.json          # Workspace settings
├── __tests__/                  # Test files
│   ├── e2e/                   # End-to-end tests (Playwright)
│   ├── integration/           # Integration tests
│   ├── unit/                  # Unit tests
│   └── setup.ts               # Test setup
├── app/                        # Next.js App Router
│   ├── api/                   # API routes
│   │   ├── auth/             # Authentication endpoints
│   │   ├── problems/         # Problem CRUD + AI operations
│   │   ├── stripe/           # Stripe webhooks & checkout
│   │   ├── teams/            # Team management
│   │   ├── cron/             # Cron job endpoints
│   │   └── ...               # Other API routes
│   ├── dashboard/            # Dashboard pages
│   ├── auth/                 # Auth pages (signin, signup)
│   └── ...                   # Marketing pages
├── components/                 # React components
│   ├── ui/                    # shadcn/ui components
│   ├── comments/              # Comment system
│   ├── attachments/           # File uploads
│   ├── teams/                 # Team features
│   └── ...                    # Feature components
├── docs/                       # Documentation
│   ├── API.md                 # API documentation
│   ├── DEPLOYMENT.md          # Deployment guide
│   ├── TROUBLESHOOTING.md     # Common issues
│   ├── SECURITY_BEST_PRACTICES.md
│   └── README.md              # Documentation index
├── lib/                        # Core libraries
│   ├── claude.ts              # AI provider abstraction
│   ├── auth.ts                # NextAuth configuration
│   ├── prisma.ts              # Prisma client
│   ├── billing-guard.ts       # Subscription/credit checks
│   ├── credits.ts             # Credit system
│   ├── stripe.ts              # Stripe utilities
│   ├── encryption.ts          # AES-256-GCM encryption
│   ├── permissions.ts         # Authorization logic
│   └── ...                    # Other utilities
├── prisma/                     # Database
│   ├── schema.prisma          # Database schema
│   ├── migrations/            # Migration files
│   └── seed.ts                # Seed data
├── public/                     # Static assets
├── scripts/                    # Utility scripts
│   └── check-env.js           # Environment validation
├── types/                      # TypeScript types
├── .editorconfig              # Editor configuration
├── .env.example               # Environment variables template
├── .eslintignore              # ESLint ignore patterns
├── .eslintrc.json             # ESLint configuration
├── .gitignore                 # Git ignore patterns
├── .nvmrc                     # Node version
├── .prettierignore            # Prettier ignore patterns
├── .prettierrc.json           # Prettier configuration
├── CHANGELOG.md               # Version history
├── CLAUDE.md                  # Claude Code guide
├── CODE_OF_CONDUCT.md         # Community guidelines
├── CONTRIBUTING.md            # Contribution guide
├── docker-compose.yml         # Docker Compose config
├── Dockerfile                 # Docker build config
├── LICENSE                    # MIT License
├── Makefile                   # Build automation
├── next.config.mjs            # Next.js configuration
├── package.json               # Dependencies & scripts
├── playwright.config.ts       # Playwright E2E config
├── postcss.config.mjs         # PostCSS configuration
├── README.md                  # Project overview
├── SECURITY.md                # Security policy
├── tailwind.config.ts         # Tailwind CSS config
├── tsconfig.json              # TypeScript configuration
├── vercel.json                # Vercel cron jobs
└── vitest.config.ts           # Vitest configuration
```

## Key Directories

### `/app` - Next.js App Router

- **api/**: Backend API routes (RESTful endpoints)
- **dashboard/**: Authenticated user interface
- **auth/**: Authentication pages
- Marketing pages at root level

### `/components` - React Components

- **ui/**: Reusable UI components (shadcn/ui)
- Feature-specific components organized by domain

### `/lib` - Core Business Logic

- AI provider abstraction
- Authentication & authorization
- Billing & subscription management
- Database utilities
- Third-party integrations

### `/prisma` - Database Layer

- Schema definitions
- Migrations
- Seed scripts

### `/docs` - Documentation

- Comprehensive guides for developers, DevOps, and users
- API reference
- Troubleshooting guides

## File Naming Conventions

- **Components**: PascalCase (`UserProfile.tsx`)
- **Utilities**: kebab-case (`user-profile.ts`)
- **Routes**: Next.js file-system routing conventions
- **Types**: kebab-case in `/types`, inline types in component files

## Import Aliases

- `@/` - Project root (configured in `tsconfig.json`)
- Example: `import { prisma } from '@/lib/prisma'`

## Configuration Files

- **TypeScript**: `tsconfig.json`
- **ESLint**: `.eslintrc.json`
- **Prettier**: `.prettierrc.json`
- **Tailwind**: `tailwind.config.ts`
- **Next.js**: `next.config.mjs`
- **Prisma**: `prisma/schema.prisma`
