@echo off
title SEZA Compliance Portal - Environment Setup

echo 🚀 Setting up SEZA Compliance Portal...

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js 14+ from https://nodejs.org
    pause
    exit /b 1
)

echo ✅ Node.js found:
node --version

:: Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm
    pause
    exit /b 1
)

echo ✅ npm found:
npm --version

:: Install dependencies
echo 📦 Installing dependencies...
npm install

if errorlevel 1 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

:: Check if .env file exists
if not exist ".env" (
    echo ⚙️ Creating .env file from template...
    copy .env.example .env >nul
    echo ✅ .env file created. Please update it with your Supabase credentials.
    echo.
    echo Required environment variables:
    echo - SUPABASE_URL=your-supabase-project-url
    echo - SUPABASE_ANON_KEY=your-supabase-anon-key
    echo - SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key
    echo - JWT_SECRET=your-secure-jwt-secret
    echo.
    echo 📖 See README.md for detailed setup instructions
) else (
    echo ✅ .env file already exists
)

:: Create uploads directory if it doesn't exist
if not exist "uploads" (
    mkdir uploads
    echo ✅ Created uploads directory
)

echo.
echo 🎉 Setup complete!
echo.
echo Next steps:
echo 1. Update your .env file with Supabase credentials
echo 2. Run the SQL schema in your Supabase dashboard (database/schema.sql)
echo 3. Start the development server: npm run dev
echo.
echo 📖 For detailed instructions, see README.md

pause
