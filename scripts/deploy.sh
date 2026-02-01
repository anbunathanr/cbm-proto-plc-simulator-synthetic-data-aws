#!/bin/bash

# CBM Prototype Deployment Script

set -e

ENVIRONMENT=${1:-dev}
GUIDED=${2:-false}

echo "🚀 Deploying CBM Prototype to environment: $ENVIRONMENT"

# Build the application
echo "🔨 Building application..."
npm run build
sam build

# Deploy with SAM
if [ "$GUIDED" = "true" ]; then
    echo "📋 Running guided deployment..."
    sam deploy --guided --parameter-overrides Environment=$ENVIRONMENT
else
    echo "🚀 Deploying..."
    sam deploy --parameter-overrides Environment=$ENVIRONMENT
fi

# Get stack outputs
echo "📊 Getting stack outputs..."
STACK_NAME="cbm-prototype"
API_URL=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --query 'Stacks[0].Outputs[?OutputKey==`ApiGatewayUrl`].OutputValue' --output text)
WEBSOCKET_URL=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --query 'Stacks[0].Outputs[?OutputKey==`WebSocketUrl`].OutputValue' --output text)
FRONTEND_URL=$(aws cloudformation describe-stacks --stack-name $STACK_NAME --query 'Stacks[0].Outputs[?OutputKey==`FrontendUrl`].OutputValue' --output text)

echo "✅ Deployment complete!"
echo ""
echo "📋 Stack Outputs:"
echo "API URL: $API_URL"
echo "WebSocket URL: $WEBSOCKET_URL"
echo "Frontend URL: https://$FRONTEND_URL"
echo ""
echo "🔧 Update your .env file with these URLs for local development"