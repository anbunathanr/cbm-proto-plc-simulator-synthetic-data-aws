#!/bin/bash

# CBM Prototype Development Setup Script

set -e

echo "🚀 Setting up CBM Prototype development environment..."

# Check prerequisites
echo "📋 Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

# Check AWS CLI
if ! command -v aws &> /dev/null; then
    echo "❌ AWS CLI is not installed. Please install AWS CLI first."
    exit 1
fi

# Check SAM CLI
if ! command -v sam &> /dev/null; then
    echo "❌ SAM CLI is not installed. Please install SAM CLI first."
    exit 1
fi

echo "✅ Prerequisites check passed"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Build packages
echo "🔨 Building packages..."
npm run build

# Copy environment file
if [ ! -f .env ]; then
    echo "📝 Creating .env file from template..."
    cp .env.example .env
    echo "⚠️  Please update .env file with your AWS configuration"
fi

# Create local directories
echo "📁 Creating local directories..."
mkdir -p tmp/logs
mkdir -p tmp/data

echo "✅ Development environment setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env file with your AWS configuration"
echo "2. Run 'npm run sam:build' to build SAM application"
echo "3. Run 'npm run sam:deploy' to deploy to AWS (first time)"
echo "4. Run 'npm run sam:local' to start local API"
echo "5. Run 'npm run dev' to start frontend development server"
echo ""
echo "For more information, see README.md"