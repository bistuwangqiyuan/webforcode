@echo off
echo 🚀 Starting CodeCollab Development Environment...

REM Check if Docker is running
docker info >nul 2>&1
if errorlevel 1 (
    echo ❌ Docker is not running. Please start Docker first.
    pause
    exit /b 1
)

REM Start infrastructure services
echo 🐳 Starting infrastructure services...
docker-compose up -d postgres redis

REM Wait for services to be ready
echo ⏳ Waiting for services to be ready...
timeout /t 10 /nobreak >nul

REM Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
)

REM Generate Prisma client
echo 🗄️  Generating Prisma client...
cd packages\database
npm run generate
cd ..\..

REM Run database migrations
echo 📊 Running database migrations...
cd packages\database
npm run migrate
cd ..\..

REM Start development servers
echo 🎯 Starting development servers...
echo.
echo Starting in parallel:
echo   - Frontend (Next.js): http://localhost:3000
echo   - Backend API: http://localhost:3001
echo.
echo Press Ctrl+C to stop all services
echo.

REM Start both frontend and backend
npm run dev

pause

