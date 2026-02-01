"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.NCRQuerySchema = exports.AlertQuerySchema = exports.PaginationSchema = exports.WebSocketUnsubscribeSchema = exports.WebSocketSubscribeSchema = exports.AIExplanationRequestSchema = exports.EventInjectionSchema = exports.SimulationConfigSchema = exports.CAPACreateSchema = exports.CAPAStatusSchema = exports.CAPATypeSchema = exports.RCASubmissionSchema = exports.NCRCreateSchema = exports.RCAMethodSchema = exports.NCRStatusSchema = exports.AlertUpdateSchema = exports.AlertCreateSchema = exports.AlertOwnerSchema = exports.AlertStatusSchema = exports.AlertSeveritySchema = exports.TelemetrySampleSchema = exports.TelemetryTagSchema = exports.MachineCreateSchema = exports.DegradationPatternSchema = exports.UsageProfileSchema = exports.OTPVerificationSchema = exports.OTPRequestSchema = exports.UserStatusSchema = exports.UserRoleSchema = void 0;
// Zod schemas for validation
const zod_1 = require("zod");
// User schemas
exports.UserRoleSchema = zod_1.z.enum(['PLANT', 'OEM_SERVICE', 'OEM_ENGINEERING', 'QUALITY']);
exports.UserStatusSchema = zod_1.z.enum(['PENDING', 'ACTIVE', 'SUSPENDED']);
exports.OTPRequestSchema = zod_1.z.object({
    fullName: zod_1.z.string().min(2).max(100),
    email: zod_1.z.string().email(),
    mobile: zod_1.z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid mobile number format')
});
exports.OTPVerificationSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    otp: zod_1.z.string().length(6, 'OTP must be 6 digits').regex(/^\d{6}$/, 'OTP must contain only digits')
});
// Machine schemas
exports.UsageProfileSchema = zod_1.z.enum(['normal', 'aggressive', 'poor_pm']);
exports.DegradationPatternSchema = zod_1.z.enum(['A', 'B', 'C']);
exports.MachineCreateSchema = zod_1.z.object({
    displayName: zod_1.z.string().min(1).max(100),
    designVariant: zod_1.z.string().min(1).max(50),
    usageProfile: exports.UsageProfileSchema
});
// Telemetry schemas
exports.TelemetryTagSchema = zod_1.z.object({
    name: zod_1.z.string().min(1).max(50),
    value: zod_1.z.number(),
    unit: zod_1.z.string().min(1).max(20),
    timestamp: zod_1.z.string().datetime()
});
exports.TelemetrySampleSchema = zod_1.z.object({
    machineId: zod_1.z.string().uuid(),
    tenantId: zod_1.z.string().uuid(),
    timestamp: zod_1.z.string().datetime(),
    tags: zod_1.z.array(exports.TelemetryTagSchema).length(10, 'Must have exactly 10 tags'),
    correlationId: zod_1.z.string().uuid()
});
// Alert schemas
exports.AlertSeveritySchema = zod_1.z.enum(['EARLY', 'MID', 'LATE']);
exports.AlertStatusSchema = zod_1.z.enum(['OPEN', 'ACKNOWLEDGED', 'CLOSED']);
exports.AlertOwnerSchema = zod_1.z.enum(['PLANT', 'OEM']);
exports.AlertCreateSchema = zod_1.z.object({
    machineId: zod_1.z.string().uuid(),
    severity: exports.AlertSeveritySchema,
    type: zod_1.z.string().min(1).max(100),
    summary: zod_1.z.string().min(1).max(200),
    description: zod_1.z.string().min(1).max(1000),
    evidenceRefs: zod_1.z.array(zod_1.z.string()).optional().default([])
});
exports.AlertUpdateSchema = zod_1.z.object({
    status: exports.AlertStatusSchema.optional(),
    acknowledgedBy: zod_1.z.string().optional(),
    closedBy: zod_1.z.string().optional()
});
// NCR schemas
exports.NCRStatusSchema = zod_1.z.enum(['OPEN', 'RCA_PENDING', 'CAPA_PENDING', 'CLOSED']);
exports.RCAMethodSchema = zod_1.z.enum(['5-why', 'fishbone', 'fault-tree']);
exports.NCRCreateSchema = zod_1.z.object({
    machineId: zod_1.z.string().uuid(),
    triggerAlertIds: zod_1.z.array(zod_1.z.string().uuid()),
    impactSummary: zod_1.z.string().min(1).max(500)
});
exports.RCASubmissionSchema = zod_1.z.object({
    method: exports.RCAMethodSchema,
    analysis: zod_1.z.any(), // Flexible structure for different RCA methods
});
// CAPA schemas
exports.CAPATypeSchema = zod_1.z.enum(['corrective', 'preventive', 'design']);
exports.CAPAStatusSchema = zod_1.z.enum(['OPEN', 'IN_PROGRESS', 'COMPLETED', 'CLOSED']);
exports.CAPACreateSchema = zod_1.z.object({
    ncrId: zod_1.z.string().uuid(),
    type: exports.CAPATypeSchema,
    description: zod_1.z.string().min(1).max(1000),
    assignedTo: zod_1.z.string().email(),
    dueDate: zod_1.z.string().datetime()
});
// Simulation schemas
exports.SimulationConfigSchema = zod_1.z.object({
    machineId: zod_1.z.string().uuid(),
    usageProfile: exports.UsageProfileSchema,
    degradationPattern: exports.DegradationPatternSchema.optional(),
    intervalMs: zod_1.z.number().min(100).max(60000).default(1000),
    duration: zod_1.z.number().min(1).max(86400).optional() // Max 24 hours
});
exports.EventInjectionSchema = zod_1.z.object({
    type: zod_1.z.enum(['utility_dip', 'operator_reset', 'jam_burst']),
    intensity: zod_1.z.number().min(0.1).max(2.0).default(1.0),
    duration: zod_1.z.number().min(1).max(300).default(30) // seconds
});
// AI Assistance schemas
exports.AIExplanationRequestSchema = zod_1.z.object({
    alertId: zod_1.z.string().uuid(),
    userRole: exports.UserRoleSchema,
    context: zod_1.z.any().optional()
});
// WebSocket schemas
exports.WebSocketSubscribeSchema = zod_1.z.object({
    action: zod_1.z.literal('subscribe_machine'),
    machineId: zod_1.z.string().uuid()
});
exports.WebSocketUnsubscribeSchema = zod_1.z.object({
    action: zod_1.z.literal('unsubscribe_machine'),
    machineId: zod_1.z.string().uuid()
});
// Pagination schemas
exports.PaginationSchema = zod_1.z.object({
    limit: zod_1.z.number().min(1).max(100).default(20),
    nextToken: zod_1.z.string().optional()
});
// Query schemas
exports.AlertQuerySchema = zod_1.z.object({
    machineId: zod_1.z.string().uuid().optional(),
    severity: exports.AlertSeveritySchema.optional(),
    status: exports.AlertStatusSchema.optional(),
    owner: exports.AlertOwnerSchema.optional(),
    startDate: zod_1.z.string().datetime().optional(),
    endDate: zod_1.z.string().datetime().optional()
}).merge(exports.PaginationSchema);
exports.NCRQuerySchema = zod_1.z.object({
    machineId: zod_1.z.string().uuid().optional(),
    status: exports.NCRStatusSchema.optional(),
    startDate: zod_1.z.string().datetime().optional(),
    endDate: zod_1.z.string().datetime().optional()
}).merge(exports.PaginationSchema);
//# sourceMappingURL=schemas.js.map