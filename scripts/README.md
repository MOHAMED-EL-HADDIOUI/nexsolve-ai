# Development Scripts

Utility scripts for common development tasks.

## Available Scripts

### `setup-dev.sh`

Complete development environment setup.

```bash
bash scripts/setup-dev.sh
```

**What it does:**

- Checks Node.js version
- Installs dependencies
- Creates `.env` from template
- Generates Prisma Client
- Optionally sets up database

### `reset.sh`

Clean and rebuild the project.

```bash
bash scripts/reset.sh
```

**What it does:**

- Removes `.next`, `node_modules`, build cache
- Reinstalls dependencies
- Regenerates Prisma Client

**Use when:**

- Experiencing build issues
- After pulling major changes
- Dependencies seem corrupted

### `backup-db.sh`

Create database backup.

```bash
bash scripts/backup-db.sh
```

**What it does:**

- Creates timestamped SQL backup
- Stores in `./backups` directory
- Keeps last 7 backups

**Requirements:**

- `pg_dump` installed
- `DATABASE_URL` in `.env`

### `pre-deploy.sh`

Pre-deployment checks.

```bash
bash scripts/pre-deploy.sh
```

**What it does:**

- Checks required environment variables
- Verifies dependencies installed
- Runs linter
- Runs tests
- Tests production build

**Use before:**

- Deploying to production
- Creating releases
- Merging to main

## Making Scripts Executable

```bash
chmod +x scripts/*.sh
```

## Package.json Scripts

Quick reference for npm scripts:

```bash
# Development
npm run dev              # Start dev server
npm run build            # Build for production
npm run start            # Start production server
npm run lint             # Run ESLint
npm run lint:fix         # Auto-fix linting issues

# Database
npm run db:generate      # Generate Prisma Client
npm run db:push          # Push schema to database
npm run db:studio        # Open Prisma Studio
npm run db:migrate       # Run migrations
npm run db:seed          # Seed database

# Testing
npm run test             # Run all tests
npm run test:unit        # Run unit tests
npm run test:integration # Run integration tests
npm run test:e2e         # Run E2E tests
npm run test:watch       # Run tests in watch mode
npm run test:coverage    # Generate coverage report
```

## Custom Aliases

Add to your shell profile (`.bashrc`, `.zshrc`):

```bash
# NexSolve AI shortcuts
alias nex-dev='cd /path/to/nexsolve-ai && npm run dev'
alias nex-studio='cd /path/to/nexsolve-ai && npm run db:studio'
alias nex-test='cd /path/to/nexsolve-ai && npm run test'
alias nex-reset='cd /path/to/nexsolve-ai && bash scripts/reset.sh'
```

## CI/CD Integration

Use these scripts in your CI/CD pipeline:

```yaml
# GitHub Actions example
- name: Pre-deployment checks
  run: bash scripts/pre-deploy.sh

- name: Backup database
  run: bash scripts/backup-db.sh
```

## Troubleshooting

**Script permission denied**

```bash
chmod +x scripts/*.sh
```

**pg_dump not found**

```bash
# macOS
brew install postgresql

# Ubuntu/Debian
sudo apt install postgresql-client

# Windows
# Install from https://www.postgresql.org/download/windows/
```

**Environment variables not found**

- Ensure `.env` file exists
- Check variable names match requirements
- Source the file: `source .env`
