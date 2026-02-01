export type UserRole = 'PLANT' | 'OEM_SERVICE' | 'OEM_ENGINEERING' | 'QUALITY';
export type UserStatus = 'PENDING' | 'ACTIVE' | 'SUSPENDED';
export type UsageProfile = 'normal' | 'aggressive' | 'poor_pm';
export type DegradationPattern = 'A' | 'B' | 'C';
export type AlertSeverity = 'EARLY' | 'MID' | 'LATE';
export type AlertStatus = 'OPEN' | 'ACKNOWLEDGED' | 'CLOSED';
export type AlertOwner = 'PLANT' | 'OEM';
export type NCRStatus = 'OPEN' | 'RCA_PENDING' | 'CAPA_PENDING' | 'CLOSED';
export type RCAMethod = '5-why' | 'fishbone' | 'fault-tree';
export type CAPAType = 'corrective' | 'preventive' | 'design';
export interface User {
    pk: string;
    fullName: string;
    mobile: string;
    role: UserRole;
    tenantId: string;
    createdAt: string;
    lastLoginAt?: string;
    status: UserStatus;
}
export interface Machine {
    pk: string;
    sk: string;
    displayName: string;
    designVariant: string;
    usageProfile: UsageProfile;
    createdAt: string;
    currentPattern?: DegradationPattern;
}
export interface TelemetryTag {
    name: string;
    value: number;
    unit: string;
    timestamp: string;
}
export interface TelemetrySample {
    machineId: string;
    tenantId: string;
    timestamp: string;
    tags: TelemetryTag[];
    correlationId: string;
}
export interface Alert {
    pk: string;
    sk: string;
    alertId: string;
    machineId: string;
    tenantId: string;
    severity: AlertSeverity;
    type: string;
    status: AlertStatus;
    owner: AlertOwner;
    summary: string;
    description: string;
    evidenceRefs: string[];
    createdAt: string;
    acknowledgedAt?: string;
    acknowledgedBy?: string;
    closedAt?: string;
    closedBy?: string;
    gsi1pk?: string;
    gsi1sk?: string;
}
export interface RCAAnalysis {
    method: RCAMethod;
    analysis: any;
    completedBy: string;
    completedAt: string;
}
export interface NCR {
    pk: string;
    sk: string;
    ncrId: string;
    tenantId: string;
    machineId: string;
    triggerAlertIds: string[];
    openedAt: string;
    status: NCRStatus;
    impactSummary: string;
    rca?: RCAAnalysis;
    capaIds: string[];
    closedAt?: string;
    closedBy?: string;
}
export interface CAPA {
    pk: string;
    sk: string;
    capaId: string;
    tenantId: string;
    ncrId: string;
    type: CAPAType;
    description: string;
    assignedTo: string;
    dueDate: string;
    status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CLOSED';
    createdAt: string;
    completedAt?: string;
}
export interface APIResponse<T = any> {
    success: boolean;
    data?: T;
    error?: string;
    correlationId: string;
}
export interface PaginatedResponse<T> extends APIResponse<T[]> {
    pagination: {
        nextToken?: string;
        hasMore: boolean;
        total?: number;
    };
}
export interface OTPRequest {
    fullName: string;
    email: string;
    mobile: string;
}
export interface OTPVerification {
    email: string;
    otp: string;
}
export interface JWTPayload {
    userId: string;
    email: string;
    role: UserRole;
    tenantId: string;
    iat: number;
    exp: number;
}
export interface WebSocketMessage {
    type: string;
    payload: any;
    timestamp: string;
    correlationId: string;
}
export interface TelemetryUpdate extends WebSocketMessage {
    type: 'telemetry_update';
    payload: {
        machineId: string;
        sample: TelemetrySample;
    };
}
export interface AlertNotification extends WebSocketMessage {
    type: 'alert_created' | 'alert_updated';
    payload: {
        alert: Alert;
    };
}
export interface SimulationConfig {
    machineId: string;
    usageProfile: UsageProfile;
    degradationPattern?: DegradationPattern;
    intervalMs: number;
    duration?: number;
}
export interface SimulationSession {
    sessionId: string;
    machineId: string;
    config: SimulationConfig;
    startedAt: string;
    status: 'RUNNING' | 'STOPPED' | 'PAUSED';
}
export interface DemoPreset {
    id: string;
    name: string;
    description: string;
    config: SimulationConfig;
    expectedOutcomes: string[];
}
export interface Evidence {
    id: string;
    type: 'telemetry' | 'analysis' | 'document' | 'image';
    s3Key: string;
    filename: string;
    contentType: string;
    size: number;
    checksum: string;
    createdAt: string;
    createdBy: string;
}
export interface AIExplanationRequest {
    alertId: string;
    userRole: UserRole;
    context?: any;
}
export interface AIExplanation {
    alertId: string;
    explanation: string;
    likelyCauses: string[];
    immediateChecks: string[];
    containmentActions: string[];
    preventiveMeasures: string[];
    confidence: number;
    generatedAt: string;
    tokenUsage: {
        input: number;
        output: number;
    };
}
//# sourceMappingURL=types.d.ts.map