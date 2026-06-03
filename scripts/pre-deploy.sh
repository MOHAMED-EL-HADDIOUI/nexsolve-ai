#!/bin/bash
# Pre-deployment checks script

echo "🔍 Running pre-deployment checks..."
echo ""

ERRORS=0

# Check for required environment variables
echo "📋 Checking environment variables..."
REQUIRED_VARS=(
  "DATABASE_URL"
  "NEXTAUTH_SECRET"
  "NEXTAUTH_URL"
  "ANTHROPIC_API_KEY"
)

for VAR in "${REQUIRED_VARS[@]}"; do
  if [ -z "${!VAR}" ]; then
    echo "❌ Missing: $VAR"
    ERRORS=$((ERRORS + 1))
  else
    echo "✅ Found: $VAR"
  fi
done

echo ""

# Check if dependencies are installed
echo "📦 Checking dependencies..."
if [ ! -d "node_modules" ]; then
  echo "❌ node_modules not found. Run: npm install"
  ERRORS=$((ERRORS + 1))
else
  echo "✅ Dependencies installed"
fi

echo ""

# Run linting
echo "🔎 Running linter..."
if npm run lint; then
  echo "✅ Linting passed"
else
  echo "❌ Linting failed"
  ERRORS=$((ERRORS + 1))
fi

echo ""

# Run tests
echo "🧪 Running tests..."
if npm run test; then
  echo "✅ Tests passed"
else
  echo "❌ Tests failed"
  ERRORS=$((ERRORS + 1))
fi

echo ""

# Check if build succeeds
echo "🔨 Testing build..."
if npm run build; then
  echo "✅ Build successful"
else
  echo "❌ Build failed"
  ERRORS=$((ERRORS + 1))
fi

echo ""
echo "═══════════════════════════════════════"

if [ $ERRORS -eq 0 ]; then
  echo "✨ All checks passed! Ready to deploy."
  exit 0
else
  echo "⚠️  Found $ERRORS error(s). Fix before deploying."
  exit 1
fi
