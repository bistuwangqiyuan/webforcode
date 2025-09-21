#!/bin/bash

# WebForCode Platform Setup Script
echo "🚀 Setting up WebForCode Platform..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18.0.0 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2)
REQUIRED_VERSION="18.0.0"

if [ "$(printf '%s\n' "$REQUIRED_VERSION" "$NODE_VERSION" | sort -V | head -n1)" != "$REQUIRED_VERSION" ]; then
    echo "❌ Node.js version $NODE_VERSION is too old. Please install Node.js 18.0.0 or higher."
    exit 1
fi

echo "✅ Node.js version $NODE_VERSION is compatible"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "📝 Creating environment file..."
    cp env.example .env.local
    echo "⚠️  Please edit .env.local with your configuration before continuing"
    echo "   Required: DATABASE_URL, NEXTAUTH_SECRET, OPENAI_API_KEY"
    read -p "Press Enter when you've configured .env.local..."
fi

# Check if PostgreSQL is running
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. Please install PostgreSQL 15 or higher."
    echo "   Or use Docker: docker run --name postgres -e POSTGRES_PASSWORD=password -p 5432:5432 -d postgres:15"
fi

# Check if Redis is running
if ! command -v redis-cli &> /dev/null; then
    echo "⚠️  Redis is not installed. Please install Redis 7 or higher."
    echo "   Or use Docker: docker run --name redis -p 6379:6379 -d redis:7"
fi

# Generate Prisma client
echo "🗄️  Generating Prisma client..."
npx prisma generate

# Push database schema
echo "📊 Setting up database..."
npx prisma db push

echo "✅ Setup complete!"
echo ""
echo "🎉 WebForCode Platform is ready to run!"
echo ""
echo "To start the development server:"
echo "  npm run dev"
echo ""
echo "To start with Docker:"
echo "  docker-compose up -d"
echo ""
echo "Visit http://localhost:3000 to see your application"
echo ""
echo "📚 Documentation: README.md"
echo "🐛 Issues: https://github.com/webforcode/platform/issues"