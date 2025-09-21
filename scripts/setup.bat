@echo off
echo 🚀 Setting up WebForCode Platform...

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 18.0.0 or higher.
    pause
    exit /b 1
)

echo ✅ Node.js is installed

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

REM Check if .env.local exists
if not exist .env.local (
    echo 📝 Creating environment file...
    copy env.example .env.local
    echo ⚠️  Please edit .env.local with your configuration before continuing
    echo    Required: DATABASE_URL, NEXTAUTH_SECRET, OPENAI_API_KEY
    pause
)

REM Generate Prisma client
echo 🗄️  Generating Prisma client...
call npx prisma generate

REM Push database schema
echo 📊 Setting up database...
call npx prisma db push

echo ✅ Setup complete!
echo.
echo 🎉 WebForCode Platform is ready to run!
echo.
echo To start the development server:
echo   npm run dev
echo.
echo To start with Docker:
echo   docker-compose up -d
echo.
echo Visit http://localhost:3000 to see your application
echo.
echo 📚 Documentation: README.md
echo 🐛 Issues: https://github.com/webforcode/platform/issues
pause

