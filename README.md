# NexSolve AI

<div align="center">

![Version](https://img.shields.io/badge/version-0.1.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Next.js](https://img.shields.io/badge/Next.js-16-black.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue.svg)
![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)

**An AI-powered platform that helps users break down, analyze, and solve complex problems using Claude AI.**

[Features](#features) • [Tech Stack](#tech-stack) • [Quick Start](#setup-instructions) • [Documentation](#documentation) • [Contributing](#contributing)

</div>

---

## ✨ Features

### 🧠 Core Features

- **AI Problem Decomposition** - Claude AI automatically breaks down complex problems into structured sub-problems
- **Smart Solutions** - Generate AI-powered solutions for each problem node
- **Interactive Problem Trees** - Visual tree structure for navigating complex problems

### 👥 Collaboration

- **Team Collaboration** - Invite teammates with role-based access (Owner, Editor, Viewer)
- **Real-time Presence** - See who's working on problems in real-time
- **Comments & Mentions** - Discuss solutions with @mentions

### 📊 Analytics & Tracking

- **Analytics Dashboard** - Track problem-solving progress and metrics
- **Activity Timeline** - View history of changes and solutions
- **Progress Tracking** - Monitor completion status across problem nodes

### 💼 Business Features

- **Subscription Tiers** - Free, Pro, and Enterprise plans with Stripe integration
- **API Access** - RESTful API for integrations (Enterprise)
- **Webhooks** - Event notifications for external systems
- **File Attachments** - Upload and attach files to problems

### 🎨 User Experience

- **Dark/Light Mode** - Full theme support with system detection
- **Responsive Design** - Optimized for mobile, tablet, and desktop
- **PWA Support** - Install as a progressive web app
- **Command Palette** - Quick navigation with keyboard shortcuts

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: NextAuth.js (Email + Google OAuth)
- **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
- **Payments**: Stripe
- **File Storage**: Vercel Blob

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL database
- Anthropic API key
- Google OAuth credentials (optional)
- Stripe account (for payments)

## Setup Instructions

### 1. Clone and Install Dependencies

```bash
npm install
```

### 2. Set Up Environment Variables

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required environment variables:

- `DATABASE_URL` - PostgreSQL connection string
- `NEXTAUTH_SECRET` - Generate with `openssl rand -base64 32`
- `NEXTAUTH_URL` - Your app URL (http://localhost:3000 for dev)
- `ANTHROPIC_API_KEY` - Your Claude API key from console.anthropic.com
- `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET` - From Google Cloud Console
- `STRIPE_SECRET_KEY` & `STRIPE_PUBLISHABLE_KEY` - From Stripe Dashboard
- `STRIPE_WEBHOOK_SECRET` - From Stripe webhook configuration
- `STRIPE_PRICE_ID_PRO` & `STRIPE_PRICE_ID_ENTERPRISE` - Create products in Stripe

### 3. Set Up Database

```bash
# Generate Prisma Client
npm run db:generate

# Push schema to database
npm run db:push

# Or run migrations (recommended for production)
npm run db:migrate
```

### 4. Configure Stripe Webhooks

1. Install Stripe CLI: https://stripe.com/docs/stripe-cli
2. Forward webhooks to local:
   ```bash
   stripe listen --forward-to localhost:3000/api/stripe/webhook
   ```
3. Copy the webhook signing secret to `.env` as `STRIPE_WEBHOOK_SECRET`

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

**Overview:**

```
nexsolve-ai/
├── app/                    # Next.js App Router (pages & API routes)
├── components/             # React components (UI & features)
├── lib/                    # Core libraries and utilities
├── prisma/                 # Database schema and migrations
├── types/                  # TypeScript type definitions
├── public/                 # Static assets
├── docs/                   # Feature documentation
└── __tests__/              # Test files
```

## Database Schema

Key models:

- **User** - User accounts with authentication
- **Problem** - Main problem entities with tree structure
- **Solution** - AI-generated solutions for problem nodes
- **Subscription** - User subscription tiers and Stripe data
- **Team** & **TeamMember** - Collaboration features
- **Comment** - Comments on problems/nodes
- **AIResponse** - Cached AI responses
- **Attachment** - File uploads

## API Endpoints

### Authentication

- `POST /api/auth/register` - Create new account
- `POST /api/auth/[...nextauth]` - NextAuth handlers

### Problems

- `GET /api/problems` - List user's problems
- `POST /api/problems` - Create & decompose new problem
- `GET /api/problems/[id]` - Get problem details
- `PATCH /api/problems/[id]` - Update problem
- `DELETE /api/problems/[id]` - Delete problem

### Solutions

- `POST /api/problems/[id]/solutions` - Generate AI solution
- `GET /api/problems/[id]/solutions` - Get solutions for node

### Stripe

- `POST /api/stripe/checkout` - Create checkout session
- `POST /api/stripe/webhook` - Handle Stripe webhooks

## Subscription Tiers

- **Free**: 3 problems/month, basic features
- **Pro ($19/mo)**: Unlimited problems, file uploads, priority support
- **Enterprise ($99/mo)**: Team features, API access, dedicated support

## Development Commands

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run db:generate  # Generate Prisma Client
npm run db:push      # Push schema to database
npm run db:studio    # Open Prisma Studio
npm run db:migrate   # Run database migrations
```

## Deployment

### Vercel (Recommended)

1. Push code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
# Build image
docker build -t nexsolve-ai .

# Run container
docker run -p 3000:3000 --env-file .env nexsolve-ai
```

## Environment Variables Reference

See `.env.example` for all required variables with descriptions.

## Contributing

This is a demo project. Feel free to fork and customize for your needs.

## License

MIT

## 📚 Documentation

- **[Development Guide](./DEVELOPMENT.md)** - Architecture, conventions, and development workflow
- **[Security Policy](./SECURITY.md)** - Security best practices and vulnerability reporting
- **[Contributing Guide](./CONTRIBUTING.md)** - How to contribute to the project
- **[Code of Conduct](./CODE_OF_CONDUCT.md)** - Community guidelines
- **[Changelog](./CHANGELOG.md)** - Version history and changes
- **[Feature Docs](./docs/)** - Detailed feature documentation

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](./CONTRIBUTING.md) for details.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

## Support

For issues or questions, please open an issue on GitHub.
