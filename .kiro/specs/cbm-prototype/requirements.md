# Requirements Document

## Introduction

The CBM Prototype (Condition-Based Monitoring) is a demonstration system that showcases behavioral logic and workflow credibility for both plant operators and OEMs using synthetically generated PLC data. The system demonstrates early/mid/late alert workflows, role-based dashboards, and ISO/QMS assurance processes without requiring real PLC integration or making predictive accuracy claims.

## Glossary

- **CBM_System**: The complete condition-based monitoring prototype application
- **PLC_Simulator**: The synthetic data generator that produces realistic 10-tag telemetry
- **Alert_Engine**: The component that processes telemetry and generates early/mid/late alerts
- **Plant**: The manufacturing facility using the CBM system
- **OEM**: Original Equipment Manufacturer providing equipment and support
- **NCR**: Non-Conformance Report - formal quality documentation
- **RCA**: Root Cause Analysis
- **CAPA**: Corrective and Preventive Action
- **SOP**: Standard Operating Procedure
- **Tenant**: A logical grouping for multi-tenant demo usage

## Requirements

### Requirement 1: Synthetic PLC Data Generation

**User Story:** As a demo user, I want to generate realistic synthetic PLC data with configurable parameters, so that I can demonstrate CBM workflows without real equipment.

#### Acceptance Criteria

1. THE PLC_Simulator SHALL generate telemetry for exactly 10 predefined tags per machine
2. WHEN a user configures simulation parameters, THE PLC_Simulator SHALL apply usage profiles (normal/aggressive/poor_pm) to all generated data
3. WHEN a user selects degradation patterns (A/B/C), THE PLC_Simulator SHALL generate correlated tag changes following realistic mechanical/utility/operator patterns
4. WHEN simulation controls are adjusted, THE PLC_Simulator SHALL update tag generation behavior within 1 second
5. THE PLC_Simulator SHALL stream telemetry data via WebSocket at configurable intervals (default 1 second)
6. WHEN telemetry is generated, THE CBM_System SHALL persist all samples to the database with machine_id and timestamp

### Requirement 2: Alert Engine Processing

**User Story:** As a plant operator, I want to receive early/mid/late alerts based on equipment behavior, so that I can take preventive or corrective actions.

#### Acceptance Criteria

1. WHEN telemetry data is received, THE Alert_Engine SHALL compute baseline values per machine per profile for stable windows
2. WHEN tag values deviate from baseline, THE Alert_Engine SHALL generate early alerts for drift/variance deviations requiring persistence over 5-30 minutes
3. WHEN process instability is detected, THE Alert_Engine SHALL generate mid alerts for cycle instability, reset-rate increases, or micro-stop bursts
4. WHEN sustained problems occur, THE Alert_Engine SHALL generate late alerts for sustained micro-stops, jam escalation, or repeated stop clusters
5. WHEN late alerts persist beyond threshold, THE Alert_Engine SHALL automatically create NCR records with evidence links
6. THE Alert_Engine SHALL assign alert ownership to plant or OEM based on alert type and severity

### Requirement 3: Role-Based Dashboard Access

**User Story:** As a user with a specific role, I want to see only the information and controls relevant to my responsibilities, so that I can focus on my tasks effectively.

#### Acceptance Criteria

1. WHEN a Plant Operator logs in, THE CBM_System SHALL display only live machine state, traffic light status, active alerts with actions, and acknowledge/mark done controls
2. WHEN a Plant Manager logs in, THE CBM_System SHALL display micro-stops per hour, cycle-time stability trends, alert aging, response times, and escalation controls
3. WHEN an OEM Service user logs in, THE CBM_System SHALL display correlation plots, alert recurrence timelines, per-machine health summaries, and evidence download views
4. WHEN an OEM Engineering user logs in, THE CBM_System SHALL display cross-machine drift ranking, stress indices, variance heatmaps, and design weakness candidates
5. WHEN a Quality user logs in, THE CBM_System SHALL display NCR lists, CAPA status, alert-to-closure traceability, and prevented NCR counters
6. THE CBM_System SHALL enforce role-based access control preventing users from accessing unauthorized dashboard content

### Requirement 4: ISO/QMS Assurance Workflow

**User Story:** As a quality manager, I want to manage NCRs, RCAs, and CAPAs with full traceability, so that I can maintain ISO compliance and continuous improvement.

#### Acceptance Criteria

1. WHEN a late alert meets NCR criteria, THE CBM_System SHALL automatically create an NCR with linked evidence and alert history
2. WHEN an NCR is created, THE CBM_System SHALL allow authorized users to perform 5-Why RCA analysis with structured data entry
3. WHEN RCA is completed, THE CBM_System SHALL enable CAPA creation with corrective, preventive, or design action types
4. WHEN CAPA actions are completed, THE CBM_System SHALL allow closure with knowledge base entry creation
5. THE CBM_System SHALL maintain complete audit trails for all NCR/RCA/CAPA activities with timestamps, user actions, and attachments
6. WHEN quality workflows are completed, THE CBM_System SHALL generate lesson learned entries and playbook updates

### Requirement 5: Authentication and Multi-Tenant Support

**User Story:** As a demo stakeholder, I want to log in securely with email verification, so that I can access the system without complex account setup.

#### Acceptance Criteria

1. WHEN a user provides name, email, and mobile, THE CBM_System SHALL send a 6-digit OTP to the provided email address
2. WHEN a user enters the correct OTP within 10 minutes, THE CBM_System SHALL create a JWT session token and grant system access
3. WHEN OTP verification fails 5 times, THE CBM_System SHALL lock the challenge and require a new OTP request
4. THE CBM_System SHALL support multiple tenants with isolated data and user access
5. WHEN a user logs out, THE CBM_System SHALL invalidate the session token
6. THE CBM_System SHALL assign user roles based on email domain or admin configuration

### Requirement 6: Real-Time Data Streaming

**User Story:** As a dashboard user, I want to see live telemetry updates and alert notifications, so that I can respond to equipment conditions in real-time.

#### Acceptance Criteria

1. WHEN telemetry data is generated, THE CBM_System SHALL broadcast updates to connected dashboard clients via WebSocket
2. WHEN alerts are created or updated, THE CBM_System SHALL push notifications to relevant role-based dashboards immediately
3. WHEN simulation parameters change, THE CBM_System SHALL reflect updates in dashboard displays within 2 seconds
4. THE CBM_System SHALL maintain WebSocket connections with automatic reconnection on network interruption
5. WHEN multiple users view the same machine, THE CBM_System SHALL synchronize dashboard states across all connected clients

### Requirement 7: Evidence and Traceability

**User Story:** As an auditor, I want complete traceability from alerts to actions with timestamped evidence, so that I can verify compliance and effectiveness.

#### Acceptance Criteria

1. WHEN alerts are generated, THE CBM_System SHALL capture telemetry snapshots for the relevant time window as evidence
2. WHEN NCRs are created, THE CBM_System SHALL link all related alerts, evidence, and historical data
3. WHEN actions are taken, THE CBM_System SHALL record user identity, timestamp, and action details
4. THE CBM_System SHALL provide evidence export functionality in CSV, JSON, and PDF formats
5. WHEN evidence is accessed, THE CBM_System SHALL maintain access logs for audit purposes
6. THE CBM_System SHALL preserve evidence integrity with checksums and immutable storage

### Requirement 8: LLM-Assisted Explanations

**User Story:** As a user investigating alerts, I want AI-generated explanations and recommendations, so that I can understand issues and take appropriate actions.

#### Acceptance Criteria

1. WHEN a user requests alert explanation, THE CBM_System SHALL generate role-appropriate explanations using Amazon Bedrock Claude 3.5 Sonnet
2. WHEN explanations are generated, THE CBM_System SHALL include likely causes, immediate checks, containment actions, and preventive measures
3. WHEN generating recommendations, THE CBM_System SHALL tailor content to user role (Plant vs OEM) and avoid overclaiming predictive accuracy
4. THE CBM_System SHALL log all LLM interactions with token usage and response times for monitoring
5. WHEN LLM services are unavailable, THE CBM_System SHALL provide fallback static recommendations based on alert type
6. THE CBM_System SHALL store generated explanations as part of alert evidence for future reference

### Requirement 9: Cloud Infrastructure Deployment

**User Story:** As a system administrator, I want the CBM system deployed on AWS serverless infrastructure, so that it scales automatically and requires minimal maintenance.

#### Acceptance Criteria

1. THE CBM_System SHALL deploy the frontend as a static site on S3 with CloudFront distribution
2. THE CBM_System SHALL implement all backend APIs using AWS Lambda functions with API Gateway
3. THE CBM_System SHALL store operational data in DynamoDB with appropriate partition and sort keys
4. THE CBM_System SHALL store time-series telemetry and evidence files in S3 with organized folder structure
5. THE CBM_System SHALL use EventBridge for decoupled event routing between system components
6. THE CBM_System SHALL integrate with external workflow systems via webhook endpoints

### Requirement 10: Demo Scenarios and Presets

**User Story:** As a demo presenter, I want predefined scenarios that showcase different failure patterns, so that I can demonstrate system capabilities effectively.

#### Acceptance Criteria

1. THE CBM_System SHALL provide "Healthy baseline" preset showing normal operation across all tags
2. THE CBM_System SHALL provide "Pattern A escalation to NCR" preset demonstrating mechanical wear progression
3. THE CBM_System SHALL provide "Pattern B utility instability" preset showing air/vacuum degradation
4. THE CBM_System SHALL provide "Pattern C operator masking" preset demonstrating delayed failure detection
5. WHEN demo presets are selected, THE CBM_System SHALL configure simulation parameters automatically
6. THE CBM_System SHALL allow manual event injection (utility dip, operator reset burst, minor jam burst) during any scenario