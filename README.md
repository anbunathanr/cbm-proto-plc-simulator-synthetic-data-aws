# CBM Prototype - Condition-Based Monitoring System

A serverless, cloud-native condition-based monitoring system built on AWS infrastructure that demonstrates realistic equipment monitoring workflows using synthetic PLC data, role-based dashboards, and ISO/QMS compliance processes.

## Architecture

- **Frontend**: React TypeScript application with Vite
- **Backend**: Node.js TypeScript Lambda functions
- **Database**: DynamoDB for operational data
- **Storage**: S3 for time-series telemetry and evidence files
- **AI**: Amazon Bedrock with Claude 3.5 Sonnet for explanations
- **Real-time**: WebSocket API for live data streaming
- **Events**: EventBridge for decoupled event routing

## Prerequisites

- Node.js 18+
- AWS CLI configured with appropriate permissions
- SAM CLI for serverless deployment
- Git

## Quick Start

1. **Clone and setup**:
   ```bash
   git clone <repository-url>
   cd cbm-prototype
   chmod +x scripts/setup-dev.sh
   ./scripts/setup-dev.sh
   ```

2. **Configure environment**:
   ```bash
   cp .env.example .env
   # Edit .env with your AWS configuration
   ```

3. **Deploy to AWS**:
   ```bash
   chmod +x scripts/deploy.sh
   ./scripts/deploy.sh dev true  # Guided deployment for first time
   ```

4. **Start local development**:
   ```bash
   # Terminal 1: Start local API
   npm run sam:local
   
   # Terminal 2: Start frontend
   cd packages/frontend
   npm run dev
   ```

## Project Structure

```
cbm-prototype/
├── packages/
│   ├── backend/          # Lambda functions
│   ├── frontend/         # React application
│   └── shared/           # Shared types and utilities
├── scripts/              # Development and deployment scripts
├── template.yaml         # AWS SAM template
├── samconfig.toml        # SAM configuration
└── README.md
```

## Development Commands

```bash
# Install dependencies and build
npm run setup

# Build all packages
npm run build

# Run tests
npm run test

# SAM commands
npm run sam:build         # Build SAM application
npm run sam:deploy        # Deploy to AWS
npm run sam:local         # Start local API
npm run sam:logs          # View Lambda logs

# Frontend development
cd packages/frontend
npm run dev               # Start dev server
npm run build             # Build for production
npm run test              # Run tests
```

## Environment Configuration

Key environment variables in `.env`:

```bash
# AWS Configuration
AWS_REGION=us-east-1
AWS_PROFILE=default

# API URLs (set after deployment)
API_BASE_URL=https://your-api-id.execute-api.us-east-1.amazonaws.com/dev
WEBSOCKET_URL=wss://your-ws-id.execute-api.us-east-1.amazonaws.com/dev

# JWT Configuration
JWT_SECRET=your-secret-here
JWT_EXPIRES_IN=24h

# Email (SES)
FROM_EMAIL=noreply@yourdomain.com
```

## Testing

The project uses a dual testing approach:

- **Unit Tests**: Jest for specific examples and edge cases
- **Property-Based Tests**: fast-check for universal correctness properties

```bash
# Run all tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run with coverage
npm run test -- --coverage
```

## Deployment

### Development Environment
```bash
./scripts/deploy.sh dev true
```

### Production Environment
```bash
./scripts/deploy.sh prod
```

## Features

- **Multi-tenant authentication** with email OTP
- **Real-time telemetry simulation** with configurable patterns
- **Progressive alert system** (Early/Mid/Late alerts)
- **Role-based dashboards** for different user types
- **QMS workflows** (NCR, RCA, CAPA)
- **AI-powered explanations** using Amazon Bedrock
- **Complete audit trails** and evidence management
- **Demo scenarios** with preset configurations

## User Roles

- **Plant Operator**: Live machine status and alert actions
- **Plant Manager**: OEE metrics and trend analysis
- **OEM Service**: Correlation analysis and health summaries
- **OEM Engineering**: Cross-machine analytics and design insights
- **Quality**: NCR/CAPA management and compliance reporting

## API Documentation

After deployment, API documentation is available at:
- Swagger UI: `{API_URL}/docs`
- OpenAPI spec: `{API_URL}/openapi.json`

## Monitoring

- **CloudWatch Logs**: Structured JSON logging with correlation IDs
- **CloudWatch Metrics**: Custom metrics for alerts and API performance
- **X-Ray Tracing**: Distributed tracing for complex workflows
- **Error Alerting**: SNS notifications for critical issues

## Contributing

1. Create feature branch from `main`
2. Make changes and add tests
3. Run `npm run test` to ensure all tests pass
4. Submit pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.