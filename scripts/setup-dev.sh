#!/bin/bash
# Development environment setup script

echo "🚀 Setting up NexSolve AI development environment..."
echo ""

# Check Node.js version
echo "📌 Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
  echo "❌ Node.js 18+ required. Current version: $(node -v)"
  exit 1
fi
echo "✅ Node.js version: $(node -v)"

echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

echo ""

# Setup environment file
if [ ! -f .env ]; then
  echo "📝 Creating .env file..."
  cp .env.example .env
  echo "⚠️  Please edit .env with your configuration"
else
  echo "✅ .env file already exists"
fi

echo ""

# Generate Prisma Client
echo "🔨 Generating Prisma Client..."
npm run db:generate

echo ""

# Ask about database setup
read -p "🗄️  Do you want to push the database schema now? (y/N) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
  npm run db:push
  echo "✅ Database schema synced"

  read -p "🌱 Seed database with sample data? (y/N) " -n 1 -r
  echo
  if [[ $REPLY =~ ^[Yy]$ ]]; then
    npm run db:seed
    echo "✅ Database seeded"
  fi
fi

echo ""
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit .env with your configuration"
echo "  2. Run 'npm run dev' to start development server"
echo "  3. Visit http://localhost:3000"
echo ""
echo "Useful commands:"
echo "  npm run dev          - Start dev server"
echo "  npm run db:studio    - Open Prisma Studio"
echo "  npm run test         - Run tests"
echo "  npm run lint         - Run linter"
