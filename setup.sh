#!/bin/bash

echo "🚀 NexSolve AI - Development Setup Script"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

echo "✅ Node.js $(node --version) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm $(npm --version) detected"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed"
echo ""

# Check if .env exists
if [ ! -f .env ]; then
    echo "📝 Creating .env file from .env.example..."
    cp .env.example .env
    echo "✅ .env file created"
    echo "⚠️  Please edit .env and add your API keys and database URL"
    echo ""
else
    echo "✅ .env file already exists"
    echo ""
fi

# Check if DATABASE_URL is set
if grep -q "DATABASE_URL=\"postgresql://user:password@localhost:5432" .env; then
    echo "⚠️  DATABASE_URL is not configured in .env"
    echo "   Please update it with your PostgreSQL connection string"
    echo ""
fi

# Generate Prisma Client
echo "🔧 Generating Prisma Client..."
npm run db:generate

if [ $? -ne 0 ]; then
    echo "❌ Failed to generate Prisma Client"
    exit 1
fi

echo "✅ Prisma Client generated"
echo ""

# Ask if user wants to push schema to database
read -p "Do you want to push the database schema now? (y/n) " -n 1 -r
echo ""
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "📊 Pushing schema to database..."
    npm run db:push

    if [ $? -ne 0 ]; then
        echo "❌ Failed to push schema. Make sure your database is running and DATABASE_URL is correct."
    else
        echo "✅ Database schema pushed successfully"
    fi
fi

echo ""
echo "=========================================="
echo "✨ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Edit .env and add your API keys"
echo "2. Make sure PostgreSQL is running"
echo "3. Run 'npm run dev' to start the development server"
echo ""
echo "For detailed setup instructions, see SETUP.md"
echo "=========================================="
