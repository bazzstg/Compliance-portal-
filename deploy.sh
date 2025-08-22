#!/bin/bash

# SEZA Compliance Portal Deployment Script
# This script prepares the SEZA Compliance Portal for hosting on various platforms

echo "🚀 SEZA Compliance Portal Deployment Preparation"
echo "==============================================="

# Check for Node.js
if ! command -v node &> /dev/null
then
    echo "❌ Node.js not found! Please install Node.js before proceeding."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d 'v' -f 2)
NODE_MAJOR=$(echo $NODE_VERSION | cut -d '.' -f 1)

if [ "$NODE_MAJOR" -lt 14 ]; then
    echo "❌ Node.js version 14 or higher is required (found v$NODE_VERSION)"
    echo "Please upgrade Node.js and try again"
    exit 1
fi

echo "✅ Node.js v$NODE_VERSION detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check for .env file
if [ ! -f .env ]; then
    echo "⚠️ No .env file found, creating from .env.example..."
    if [ -f .env.example ]; then
        cp .env.example .env
        echo "✅ Created .env file from .env.example"
        echo "⚠️ IMPORTANT: Edit the .env file with your actual configuration values before deploying"
    else
        echo "❌ No .env.example file found! Please create a .env file manually."
    fi
fi

# Create uploads directory if it doesn't exist
if [ ! -d "uploads" ]; then
    echo "📁 Creating uploads directory..."
    mkdir -p uploads
    echo "✅ Created uploads directory"
fi

# Create production-ready .env file
echo "📝 Creating production .env file..."
if [ -f .env.production ]; then
    echo "✅ .env.production file already exists"
else
    cat > .env.production << EOF
# Supabase Configuration
# Use environment variables on the hosting platform - do not commit actual keys
SUPABASE_URL=\${SUPABASE_URL}
SUPABASE_ANON_KEY=\${SUPABASE_ANON_KEY}
SUPABASE_SERVICE_ROLE_KEY=\${SUPABASE_SERVICE_ROLE_KEY}

# Server Configuration
PORT=\${PORT}
NODE_ENV=production
BASE_URL=\${BASE_URL}

# JWT Configuration
JWT_SECRET=\${JWT_SECRET}
JWT_EXPIRES_IN=24h

# Application Configuration
UPLOAD_DIR=./uploads
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=pdf,jpg,jpeg,png,doc,docx

# CORS Configuration
FRONTEND_URL=\${FRONTEND_URL}
EOF
    echo "✅ Created .env.production template file"
fi

# Check if we have the schema file
if [ -f "database/schema.sql" ]; then
    echo "✅ Database schema file found"
else
    echo "❌ Missing database/schema.sql file!"
    echo "Please ensure the database schema file exists before deploying"
fi

echo ""
echo "🔧 Deployment Preparation Complete"
echo ""
echo "Next steps:"
echo "1. Push your code to GitHub"
echo "2. Set up your Supabase project"
echo "3. Deploy to your chosen hosting provider (Render, Vercel, Heroku, etc.)"
echo "4. Configure environment variables on your hosting provider"
echo ""
echo "For detailed instructions, see README.md"
echo ""

# Exit successfully
exit 0
