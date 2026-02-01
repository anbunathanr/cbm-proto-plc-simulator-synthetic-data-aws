# Design Document

## Overview

The CBM Prototype is a serverless, cloud-native condition-based monitoring system built on AWS infrastructure. The system demonstrates realistic equipment monitoring workflows using synthetic PLC data, role-based dashboards, and ISO/QMS compliance processes. The architecture leverages AWS Lambda for compute, DynamoDB for operational data, S3 for time-series storage, and Amazon Bedrock for AI-powered explanations.

The system serves two primary user groups: plant operators who need immediate actionable information, and OEMs who require cross-machine analytics and design insights. The design emphasizes real-time data streaming, evidence traceability, and multi-tenant isolation while maintaining demo-friendly simplicity.

## Architecture

### High-Level Architecture

```mermaid
graph TB
    subgraph "Frontend Layer"
        WEB[React Dashboard]
        CF[CloudFront CDN]
        S3WEB[S3 Static Hosting]
    end
    
    subgraph "API Layer"
        APIGW[API Gateway]
        WS[WebSocket API]
    end
    
    subgraph "Compute Layer"
        AUTH[Auth Lambda]
        SIM[Simulator Lambda]
        ALERT[Alert Engine Lambda]
        ASSIST[Bedrock Assist Lambda]
        QMS[QMS Workflow Lambda]
    end
    
    subgraph "Data Layer"
        DDB[DynamoDB Tables]
        S3DATA[S3 Data Bucket]
        EB[EventBridge]
    end
    
    subgraph "AI/ML Layer"
        BEDROCK[Amazon Bedrock]
        CLAUDE[Claude 3.5 Sonnet]
    end
    
    subgraph "External Integration"
        N8N[n8n Workflows]
        EMAIL[SES Email]
    end
    
    WEB --> CF
    CF --> S3WEB
    WEB --> APIGW
    WEB --> WS
    
    APIGW --> AUTH
    APIGW --> SIM
    APIGW --> ALERT
    APIGW --> QMS
    WS --> SIM
    
    SIM --> DDB
    SIM --> S3DATA
    SIM --> EB
    ALERT --> DDB
    ALERT --> EB
    QMS --> DDB
    
    ASSIST --> BEDROCK
    BEDROCK --> CLAUDE
    
    EB --> N8N
    AUTH --> EMAIL
    
    EB --> ALERT
```

### Deployment Architecture

The system deploys as a serverless application using AWS SAM (Serverless Application Model) with the following components:

- **Frontend**: React TypeScript application built with Vite, deployed to S3 with CloudFront distribution
- **Backend**: Node.js TypeScript Lambda functions behind API Gateway HTTP API
- **Data**: DynamoDB for operational data, S3 for time-series and evidence storage
- **Messaging**: EventBridge for decoupled event routing
- **AI**: Amazon Bedrock integration for explanatory text generation

## Components and Interfaces

### Frontend Components

#### Dashboard Framework
- **Role-based routing**: Dynamic route rendering based on JWT role claims
- **WebSocket manager**: Centralized connection handling with automatic reconnection
- **State management**: React Context for global state, local state for component-specific data
- **Chart library**: Recharts for time-series visualization and correlation plots

#### Dashboard Types
1. **Plant Operator Dashboard**
   - Live machine status indicators (traffic light system)
   - Active alert list with recommended actions
   - Acknowledge/complete action buttons
   - Minimal information density for quick decision-making

2. **Plant Manager Dashboard**
   - OEE metrics and micro-stop tracking
   - Alert aging and response time analytics
   - Trend charts for cycle time stability
   - Escalation controls for unresolved issues

3. **OEM Service Dashboard**
   - Multi-machine correlation analysis
   - Alert recurrence patterns
   - Evidence download and export functionality
   - Cross-customer anonymized insights

4. **OEM Engineering Dashboard**
   - Design stress analysis across machine fleet
   - Variance heatmaps by component and usage profile
   - Failure mode ranking and frequency analysis
   - Design weakness identification algorithms

5. **Quality Dashboards**
   - NCR lifecycle management with status tracking
   - CAPA workflow with due date monitoring
   - Evidence chain visualization
   - Audit trail and compliance reporting

#### Simulation Control Interface
- Real-time parameter adjustment sliders
- Machine selection and profile configuration
- Pattern injection controls (utility dip, operator reset, jam burst)
- Live telemetry visualization with configurable time windows

### Backend Services

#### Authentication Service
- **Email OTP flow**: 6-digit code generation with 10-minute TTL
- **JWT token management**: Role-based claims with configurable expiration
- **Rate limiting**: DynamoDB-based counters for OTP request throttling
- **Multi-tenant isolation**: Tenant ID embedded in JWT claims

#### Simulation Engine
- **Synthetic data generation**: Correlated 10-tag PLC simulation
- **Pattern implementation**: Three distinct degradation scenarios (mechanical, utility, operator)
- **Real-time streaming**: WebSocket broadcast with 1-second default interval
- **State persistence**: DynamoDB for simulation configuration, S3 for time-series data

#### Alert Processing Engine
- **Baseline computation**: Rolling window statistics per machine/profile combination
- **Multi-stage detection**: Early (drift), Mid (instability), Late (impact) alert generation
- **Persistence requirements**: Time-based thresholds to avoid false positives
- **Evidence capture**: Automatic telemetry snapshot linking for audit trails

#### QMS Workflow Service
- **NCR automation**: Rule-based NCR creation from late alerts
- **RCA framework**: Structured 5-Why analysis with data persistence
- **CAPA management**: Action tracking with due dates and ownership
- **Knowledge base**: Lesson learned capture and searchable repository

#### Bedrock Integration Service
- **Role-aware prompting**: Context-specific explanations for Plant vs OEM users
- **Structured output**: JSON response format for consistent UI rendering
- **Token monitoring**: Usage tracking and cost optimization
- **Fallback handling**: Static recommendations when AI service unavailable

### Data Models

#### DynamoDB Table Design

**Users Table**
```typescript
interface User {
  pk: string;           // USER#<email>
  fullName: string;
  mobile: string;
  role: 'PLANT' | 'OEM_SERVICE' | 'OEM_ENGINEERING' | 'QUALITY';
  tenantId: string;
  createdAt: string;
  lastLoginAt?: string;
  status: 'PENDING' | 'ACTIVE' | 'SUSPENDED';
}
```

**Machines Table**
```typescript
interface Machine {
  pk: string;           // TENANT#<tenantId>
  sk: string;           // MACHINE#<machineId>
  displayName: string;
  designVariant: string;
  usageProfile: 'normal' | 'aggressive' | 'poor_pm';
  createdAt: string;
  currentPattern?: 'A' | 'B' | 'C';
}
```

**Alerts Table**
```typescript
interface Alert {
  pk: string;           // TENANT#<tenantId>#MACHINE#<machineId>
  sk: string;           // ALERT#<timestamp>#<alertId>
  severity: 'EARLY' | 'MID' | 'LATE';
  type: string;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'CLOSED';
  owner: 'PLANT' | 'OEM';
  summary: string;
  evidenceRefs: string[];
  createdAt: string;
  acknowledgedAt?: string;
  acknowledgedBy?: string;
}
```

**NCR Table**
```typescript
interface NCR {
  pk: string;           // TENANT#<tenantId>
  sk: string;           // NCR#<ncrId>
  machineId: string;
  triggerAlertIds: string[];
  openedAt: string;
  status: 'OPEN' | 'RCA_PENDING' | 'CAPA_PENDING' | 'CLOSED';
  impactSummary: string;
  rca?: {
    method: '5-why' | 'fishbone' | 'fault-tree';
    analysis: any;
    completedBy: string;
    completedAt: string;
  };
  capaIds: string[];
}
```

#### S3 Data Organization

**Time-series Data Structure**
```
cbm-proto-data-<env>/
├── raw/
│   └── <tenantId>/
│       └── <machineId>/
│           └── <yyyy>/
│               └── <mm>/
│                   └── <dd>/
│                       └── <hh>/
│                           └── <minute>.jsonl
└── exports/
    └── <tenantId>/
        ├── ncr/
        │   └── <ncrId>.pdf
        ├── evidence/
        │   └── <alertId>/
        │       ├── telemetry.csv
        │       └── analysis.json
        └── reports/
            └── <reportId>.<format>
```

### API Interfaces

#### REST Endpoints

**Authentication**
- `POST /auth/request-otp` - Initiate email OTP flow
- `POST /auth/verify-otp` - Verify OTP and return JWT
- `GET /me` - Get current user profile

**Machine Management**
- `GET /machines` - List machines for current tenant
- `POST /machines` - Create new machine instance
- `GET /machines/{id}` - Get machine details

**Simulation Control**
- `POST /sessions/start` - Start simulation session
- `POST /sessions/{id}/step` - Generate next telemetry batch
- `POST /sessions/{id}/stop` - Stop simulation
- `POST /sessions/{id}/inject` - Inject specific events

**Telemetry and Alerts**
- `GET /machines/{id}/telemetry` - Query time-series data
- `GET /machines/{id}/alerts` - Get machine alerts
- `POST /alerts/{id}/acknowledge` - Acknowledge alert
- `POST /alerts/{id}/close` - Close alert

**QMS Workflows**
- `GET /ncrs` - List NCRs with filtering
- `POST /ncrs` - Create NCR manually
- `POST /ncrs/{id}/rca` - Submit RCA analysis
- `POST /capas` - Create CAPA from NCR
- `PUT /capas/{id}/status` - Update CAPA status

**AI Assistance**
- `POST /assist/explain-alert` - Get AI explanation for alert
- `POST /assist/recommend-actions` - Get recommended actions

#### WebSocket Events

**Client to Server**
- `subscribe_machine` - Subscribe to machine telemetry
- `unsubscribe_machine` - Unsubscribe from machine
- `simulation_control` - Real-time simulation parameter updates

**Server to Client**
- `telemetry_update` - Live telemetry data
- `alert_created` - New alert notification
- `alert_updated` - Alert status change
- `simulation_state` - Simulation parameter confirmation

## Error Handling

### Client-Side Error Handling
- **Network errors**: Automatic retry with exponential backoff
- **Authentication errors**: Automatic redirect to login with session cleanup
- **WebSocket disconnection**: Automatic reconnection with state recovery
- **API errors**: User-friendly error messages with technical details in console

### Server-Side Error Handling
- **Lambda errors**: Structured error responses with correlation IDs
- **DynamoDB errors**: Retry logic with circuit breaker pattern
- **S3 errors**: Graceful degradation for evidence retrieval failures
- **Bedrock errors**: Fallback to static recommendations

### Monitoring and Observability
- **CloudWatch Logs**: Structured JSON logging with correlation IDs
- **CloudWatch Metrics**: Custom metrics for alert generation rates, API latency
- **X-Ray Tracing**: Distributed tracing for complex workflows
- **Error Alerting**: SNS notifications for critical system errors

## Testing Strategy

The testing approach combines unit tests for individual components with property-based tests for system-wide correctness properties. This dual approach ensures both specific functionality and universal system behaviors are validated.

### Unit Testing
- **Component testing**: React component behavior with React Testing Library
- **API testing**: Lambda function testing with mocked AWS services
- **Integration testing**: End-to-end API workflows with test DynamoDB tables
- **UI testing**: Critical user flows with Playwright

### Property-Based Testing
Property-based tests validate universal system behaviors using generated test data. Each test runs a minimum of 100 iterations to ensure comprehensive coverage.

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Now I'll analyze the acceptance criteria to determine which can be converted to testable properties.

## Correctness Properties

Based on the prework analysis, I'll now convert the testable acceptance criteria into universally quantified properties. After reviewing all properties identified as testable, I can consolidate some redundant properties:

**Property Reflection:**
- Properties 7.1 and 7.2 (evidence capture and linking) can be combined into a comprehensive evidence traceability property
- Properties 4.1, 4.2, 4.3, 4.4 (NCR workflow steps) can be combined into a comprehensive QMS workflow property
- Properties 8.1, 8.2, 8.3 (AI explanation aspects) can be combined into a comprehensive AI assistance property
- Properties 6.1 and 6.2 (WebSocket broadcasting) can be combined into a comprehensive real-time notification property

### Core System Properties

**Property 1: PLC Simulator Tag Generation**
*For any* machine configuration, the PLC simulator should generate telemetry containing exactly 10 predefined tags with appropriate data types and value ranges
**Validates: Requirements 1.1**

**Property 2: Usage Profile Application**
*For any* simulation configuration with a specified usage profile (normal/aggressive/poor_pm), all generated telemetry data should exhibit statistical characteristics consistent with that profile
**Validates: Requirements 1.2**

**Property 3: Degradation Pattern Correlation**
*For any* selected degradation pattern (A/B/C), the generated telemetry should show the expected correlations between tags according to the pattern's mechanical, utility, or operator characteristics
**Validates: Requirements 1.3**

**Property 4: Telemetry Persistence**
*For any* generated telemetry sample, it should be persisted to the database with the correct machine_id, timestamp, and all tag values intact
**Validates: Requirements 1.6**

### Alert Engine Properties

**Property 5: Baseline Computation**
*For any* machine and profile combination with sufficient stable telemetry data, the alert engine should compute baseline values that accurately represent the stable operating characteristics
**Validates: Requirements 2.1**

**Property 6: Early Alert Generation**
*For any* telemetry data showing drift or variance deviations from baseline that persist for the required duration, the alert engine should generate early alerts with appropriate severity and evidence
**Validates: Requirements 2.2**

**Property 7: Progressive Alert Escalation**
*For any* sequence of telemetry showing progression from early symptoms to sustained problems, the alert engine should generate mid and late alerts in the correct sequence with proper ownership assignment
**Validates: Requirements 2.3, 2.4, 2.6**

**Property 8: NCR Auto-Creation**
*For any* late alert that persists beyond the configured threshold, the system should automatically create an NCR with proper evidence links and alert history
**Validates: Requirements 2.5**

### Access Control Properties

**Property 9: Role-Based Access Control**
*For any* user with a specific role, the system should prevent access to dashboard content and API endpoints not authorized for that role
**Validates: Requirements 3.6**

### QMS Workflow Properties

**Property 10: Complete QMS Workflow**
*For any* NCR created in the system, it should support the complete workflow from creation through RCA analysis, CAPA creation, closure, and knowledge base entry generation with full audit trails
**Validates: Requirements 4.1, 4.2, 4.3, 4.4, 4.5, 4.6**

### Authentication Properties

**Property 11: OTP Authentication Flow**
*For any* valid user registration (name, email, mobile), the system should generate a 6-digit OTP, send it to the provided email, and create a valid JWT token upon correct verification within the time limit
**Validates: Requirements 5.1, 5.2**

**Property 12: Authentication Rate Limiting**
*For any* email address, after 5 failed OTP verification attempts, the system should lock the challenge and require a new OTP request
**Validates: Requirements 5.3**

**Property 13: Multi-Tenant Isolation**
*For any* two different tenants, data and user access should be completely isolated with no cross-tenant data leakage
**Validates: Requirements 5.4**

**Property 14: Session Management**
*For any* user session, logout should invalidate the JWT token, and role assignment should follow the configured rules based on email domain or admin settings
**Validates: Requirements 5.5, 5.6**

### Real-Time Communication Properties

**Property 15: Real-Time Data Broadcasting**
*For any* telemetry data generation or alert creation/update, the system should broadcast the information to all connected clients with appropriate role-based filtering
**Validates: Requirements 6.1, 6.2**

**Property 16: Multi-Client State Synchronization**
*For any* machine being viewed by multiple clients simultaneously, changes to the machine state should be synchronized across all connected clients
**Validates: Requirements 6.5**

### Evidence and Traceability Properties

**Property 17: Complete Evidence Traceability**
*For any* alert generated in the system, it should capture telemetry snapshots for the relevant time window, and when NCRs are created, all related alerts, evidence, and historical data should be properly linked
**Validates: Requirements 7.1, 7.2**

**Property 18: Action Audit Trail**
*For any* action taken in the system, it should be recorded with user identity, timestamp, and complete action details, with access logs maintained for all evidence access
**Validates: Requirements 7.3, 7.5**

**Property 19: Evidence Export and Integrity**
*For any* evidence in the system, it should be exportable in CSV, JSON, and PDF formats while maintaining integrity through checksums and immutable storage
**Validates: Requirements 7.4, 7.6**

### AI Assistance Properties

**Property 20: Comprehensive AI Explanations**
*For any* alert explanation request, the system should generate role-appropriate explanations using Bedrock that include likely causes, immediate checks, containment actions, and preventive measures, tailored to the user's role without overclaiming accuracy
**Validates: Requirements 8.1, 8.2, 8.3**

**Property 21: AI Service Monitoring and Fallback**
*For any* LLM interaction, the system should log token usage and response times, store explanations as alert evidence, and provide fallback static recommendations when AI services are unavailable
**Validates: Requirements 8.4, 8.5, 8.6**

### Data Storage Properties

**Property 22: Structured Data Storage**
*For any* operational data stored in DynamoDB, it should use appropriate partition and sort keys, and time-series data stored in S3 should follow the organized folder structure
**Validates: Requirements 9.3, 9.4**

**Property 23: Event-Driven Architecture**
*For any* system event, it should be routed correctly through EventBridge to appropriate handlers, and external integrations should receive webhook notifications as configured
**Validates: Requirements 9.5, 9.6**

### Demo Scenario Properties

**Property 24: Preset Configuration**
*For any* demo preset selection, the system should automatically configure simulation parameters to produce the expected behavior patterns and allow manual event injection during any scenario
**Validates: Requirements 10.5, 10.6**

### Testing Configuration

**Property-Based Testing Framework**: Jest with fast-check library for TypeScript
**Test Configuration**: Minimum 100 iterations per property test
**Test Tagging**: Each property test tagged with format: **Feature: cbm-prototype, Property {number}: {property_text}**

**Unit Testing Balance**: 
- Unit tests focus on specific examples, edge cases, and integration points
- Property tests handle comprehensive input coverage through randomization
- Both approaches are complementary and necessary for complete validation

## Error Handling

### Client-Side Error Handling
- **Network errors**: Automatic retry with exponential backoff
- **Authentication errors**: Automatic redirect to login with session cleanup
- **WebSocket disconnection**: Automatic reconnection with state recovery
- **API errors**: User-friendly error messages with technical details in console

### Server-Side Error Handling
- **Lambda errors**: Structured error responses with correlation IDs
- **DynamoDB errors**: Retry logic with circuit breaker pattern
- **S3 errors**: Graceful degradation for evidence retrieval failures
- **Bedrock errors**: Fallback to static recommendations

### Monitoring and Observability
- **CloudWatch Logs**: Structured JSON logging with correlation IDs
- **CloudWatch Metrics**: Custom metrics for alert generation rates, API latency
- **X-Ray Tracing**: Distributed tracing for complex workflows
- **Error Alerting**: SNS notifications for critical system errors

## Testing Strategy

The testing approach combines unit tests for individual components with property-based tests for system-wide correctness properties. This dual approach ensures both specific functionality and universal system behaviors are validated.

### Unit Testing
- **Component testing**: React component behavior with React Testing Library
- **API testing**: Lambda function testing with mocked AWS services
- **Integration testing**: End-to-end API workflows with test DynamoDB tables
- **UI testing**: Critical user flows with Playwright

### Property-Based Testing
Property-based tests validate universal system behaviors using generated test data. Each test runs a minimum of 100 iterations to ensure comprehensive coverage.

**Framework**: Jest with fast-check library for TypeScript property-based testing
**Configuration**: Each property test must run minimum 100 iterations due to randomization
**Tagging**: Each test tagged with comment referencing design property: **Feature: cbm-prototype, Property {number}: {property_text}**
**Implementation**: Each correctness property implemented by a single property-based test

### Testing Balance
- Unit tests verify specific examples, edge cases, and error conditions
- Property tests verify universal properties across all inputs  
- Together they provide comprehensive coverage - unit tests catch concrete bugs, property tests verify general correctness
- Avoid writing too many unit tests since property-based tests handle covering lots of inputs
- Focus unit tests on integration points between components and specific edge cases