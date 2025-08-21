#!/bin/bash

# SEZA Compliance Portal - Environment Setup Script

echo "🚀 Setting up SEZA Compliance Portal..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 14+ from https://nodejs.org"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed. Please install npm"
    exit 1
fi

echo "✅ npm found: $(npm --version)"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚙️ Creating .env file from template..."
    cp .env.example .env
    echo "✅ .env file created. Please update it with your Supabase credentials."
    echo ""
    echo "Required environment variables:"
    echo "- SUPABASE_URL=your-supabase-project-url"
    echo "- SUPABASE_ANON_KEY=your-supabase-anon-key"
    echo "- SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key"
    echo "- JWT_SECRET=your-secure-jwt-secret"
    echo ""
    echo "📖 See README.md for detailed setup instructions"
else
    echo "✅ .env file already exists"
fi

# Create uploads directory if it doesn't exist
if [ ! -d "uploads" ]; then
    mkdir uploads
    echo "✅ Created uploads directory"
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update your .env file with Supabase credentials"
echo "2. Run the SQL schema in your Supabase dashboard (database/schema.sql)"
echo "3. Start the development server: npm run dev"
echo ""
echo "📖 For detailed instructions, see README.md"
