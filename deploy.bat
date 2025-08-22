@echo off
REM SEZA Compliance Portal Deployment Script for Windows
REM This script prepares the SEZA Compliance Portal for hosting on various platforms

echo 🚀 SEZA Compliance Portal Deployment Preparation
echo ===============================================

REM Check for Node.js
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Node.js not found! Please install Node.js before proceeding.
    exit /b 1
)

REM Check Node.js version
for /f "tokens=1,2,3 delims=. " %%a in ('node -v') do (
    set NODE_MAJOR=%%a
    set NODE_MAJOR=!NODE_MAJOR:~1!
)

if %NODE_MAJOR% LSS 14 (
    echo ❌ Node.js version 14 or higher is required
    echo Please upgrade Node.js and try again
    exit /b 1
)

for /f "tokens=* USEBACKQ" %%a in (`node -v`) do set NODE_VERSION=%%a
echo ✅ Node.js %NODE_VERSION% detected

REM Install dependencies
echo 📦 Installing dependencies...
call npm install

REM Check for .env file
if not exist .env (
    echo ⚠️ No .env file found, creating from .env.example...
    if exist .env.example (
        copy .env.example .env
        echo ✅ Created .env file from .env.example
        echo ⚠️ IMPORTANT: Edit the .env file with your actual configuration values before deploying
    ) else (
        echo ❌ No .env.example file found! Please create a .env file manually.
    )
)

REM Create uploads directory if it doesn't exist
if not exist uploads (
    echo 📁 Creating uploads directory...
    mkdir uploads
    echo ✅ Created uploads directory
)

REM Create production-ready .env file
echo 📝 Creating production .env file...
if exist .env.production (
    echo ✅ .env.production file already exists
) else (
    echo # Supabase Configuration > .env.production
    echo # Use environment variables on the hosting platform - do not commit actual keys >> .env.production
    echo SUPABASE_URL=${SUPABASE_URL} >> .env.production
    echo SUPABASE_ANON_KEY=${SUPABASE_ANON_KEY} >> .env.production
    echo SUPABASE_SERVICE_ROLE_KEY=${SUPABASE_SERVICE_ROLE_KEY} >> .env.production
    echo. >> .env.production
    echo # Server Configuration >> .env.production
    echo PORT=${PORT} >> .env.production
    echo NODE_ENV=production >> .env.production
    echo BASE_URL=${BASE_URL} >> .env.production
    echo. >> .env.production
    echo # JWT Configuration >> .env.production
    echo JWT_SECRET=${JWT_SECRET} >> .env.production
    echo JWT_EXPIRES_IN=24h >> .env.production
    echo. >> .env.production
    echo # Application Configuration >> .env.production
    echo UPLOAD_DIR=./uploads >> .env.production
    echo MAX_FILE_SIZE=10485760 >> .env.production
    echo ALLOWED_FILE_TYPES=pdf,jpg,jpeg,png,doc,docx >> .env.production
    echo. >> .env.production
    echo # CORS Configuration >> .env.production
    echo FRONTEND_URL=${FRONTEND_URL} >> .env.production
    echo ✅ Created .env.production template file
)

REM Check if we have the schema file
if exist database\schema.sql (
    echo ✅ Database schema file found
) else (
    echo ❌ Missing database\schema.sql file!
    echo Please ensure the database schema file exists before deploying
)

echo.
echo 🔧 Deployment Preparation Complete
echo.
echo Next steps:
echo 1. Push your code to GitHub
echo 2. Set up your Supabase project
echo 3. Deploy to your chosen hosting provider (Render, Vercel, Heroku, etc.)
echo 4. Configure environment variables on your hosting provider
echo.
echo For detailed instructions, see README.md
echo.

REM Exit successfully
exit /b 0
