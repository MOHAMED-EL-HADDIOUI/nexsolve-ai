#!/bin/bash
# Development reset script - cleans and rebuilds the project

echo "🧹 Cleaning project..."

# Remove build artifacts
rm -rf .next
rm -rf node_modules
rm -f package-lock.json
rm -f tsconfig.tsbuildinfo

echo "📦 Installing dependencies..."
npm install

echo "🔨 Generating Prisma Client..."
npm run db:generate

echo "✨ Project reset complete!"
echo ""
echo "Next steps:"
echo "  - npm run dev (start development server)"
echo "  - npm run db:push (sync database schema)"
