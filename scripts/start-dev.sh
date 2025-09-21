#!/bin/bash

# CodeCollab Development Startup Script
echo "🚀 Starting CodeCollab Development Environment..."

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Start infrastructure services
echo "🐳 Starting infrastructure services..."
docker-compose up -d postgres redis

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
sleep 10

# Check if services are healthy
echo "🔍 Checking service health..."
if ! docker-compose ps | grep -q "postgres.*healthy"; then
    echo "❌ PostgreSQL is not healthy. Please check the logs."
    docker-compose logs postgres
    exit 1
fi

if ! docker-compose ps | grep -q "redis.*healthy"; then
    echo "❌ Redis is not healthy. Please check the logs."
    docker-compose logs redis
    exit 1
fi

echo "✅ Infrastructure services are ready!"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo "📦 Installing dependencies..."
    npm install
fi

# Generate Prisma client
echo "🗄️  Generating Prisma client..."
cd packages/database
npm run generate
cd ../..

# Run database migrations
echo "📊 Running database migrations..."
cd packages/database
npm run migrate
cd ../..

# Start development servers
echo "🎯 Starting development servers..."
echo ""
echo "Starting in parallel:"
echo "  - Frontend (Next.js): http://localhost:3000"
echo "  - Backend API: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop all services"
echo ""

# Start both frontend and backend in parallel
npm run dev

