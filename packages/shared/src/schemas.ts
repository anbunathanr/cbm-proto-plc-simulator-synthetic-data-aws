// Zod schemas for validation
import { z } from 'zod';

// User schemas
export const UserRoleSchema = z.enum(['PLANT', 'OEM_SERVICE', 'OEM_ENGINEERING', 'QUALITY']);
export const UserStatusSchema = z.enum(['PENDING', 'ACTIVE', 'SUSPENDED']);

export const OTPRequestSchema = z.object({
  fullName: z.string().min(2).max(100),
  email: z.string().email(),
  mobile: z.string().regex(/^\+?[1-9]\d{1,14}$/, 'Invalid mobile number format')
});

export const OTPVerificationSchema = z.object({
  email: z.string().email(),
  otp: z.string().length(6, 'OTP must be 6 digits').regex(/^\d{6}$/, 'OTP must contain only digits')
});

// Machine schemas
export const UsageProfileSchema = z.enum(['normal', 'aggressive', 'poor_pm']);
export const DegradationPatternSchema = z.enum(['A', 'B', 'C']);

export const MachineCreateSchema = z.object({
  displayName: z.string().min(1).max(100),
  designVariant: z.string().min(1).max(50),
  usageProfile: UsageProfileSchema
});

// Telemetry schemas
export const TelemetryTagSchema = z.object({
  name: z.string().min(1).max(50),
  value: z.number(),
  unit: z.string().min(1).max(20),
  timestamp: z.string().datetime()
});

export const TelemetrySampleSchema = z.object({
  machineId: z.string().uuid(),
  tenantId: z.string().uuid(),
  timestamp: z.string().datetime(),
  tags: z.array(TelemetryTagSchema).length(10, 'Must have exactly 10 tags'),
  correlationId: z.string().uuid()
});

// Alert schemas
export const AlertSeveritySchema = z.enum(['EARLY', 'MID', 'LATE']);
export const AlertStatusSchema = z.enum(['OPEN', 'ACKNOWLEDGED', 'CLOSED']);
export const AlertOwnerSchema = z.enum(['PLANT', 'OEM']);

export const AlertCreateSchema = z.object({
  machineId: z.string().uuid(),
  severity: AlertSeveritySchema,
  type: z.string().min(1).max(100),
  summary: z.string().min(1).max(200),
  description: z.string().min(1).max(1000),
  evidenceRefs: z.array(z.string()).optional().default([])
});

export const AlertUpdateSchema = z.object({
  status: AlertStatusSchema.optional(),
  acknowledgedBy: z.string().optional(),
  closedBy: z.string().optional()
});

// NCR schemas
export const NCRStatusSchema = z.enum(['OPEN', 'RCA_PENDING', 'CAPA_PENDING', 'CLOSED']);
export const RCAMethodSchema = z.enum(['5-why', 'fishbone', 'fault-tree']);

export const NCRCreateSchema = z.object({
  machineId: z.string().uuid(),
  triggerAlertIds: z.array(z.string().uuid()),
  impactSummary: z.string().min(1).max(500)
});

export const RCASubmissionSchema = z.object({
  method: RCAMethodSchema,
  analysis: z.any(), // Flexible structure for different RCA methods
});

// CAPA schemas
export const CAPATypeSchema = z.enum(['corrective', 'preventive', 'design']);
export const CAPAStatusSchema = z.enum(['OPEN', 'IN_PROGRESS', 'COMPLETED', 'CLOSED']);

export const CAPACreateSchema = z.object({
  ncrId: z.string().uuid(),
  type: CAPATypeSchema,
  description: z.string().min(1).max(1000),
  assignedTo: z.string().email(),
  dueDate: z.string().datetime()
});

// Simulation schemas
export const SimulationConfigSchema = z.object({
  machineId: z.string().uuid(),
  usageProfile: UsageProfileSchema,
  degradationPattern: DegradationPatternSchema.optional(),
  intervalMs: z.number().min(100).max(60000).default(1000),
  duration: z.number().min(1).max(86400).optional() // Max 24 hours
});

export const EventInjectionSchema = z.object({
  type: z.enum(['utility_dip', 'operator_reset', 'jam_burst']),
  intensity: z.number().min(0.1).max(2.0).default(1.0),
  duration: z.number().min(1).max(300).default(30) // seconds
});

// AI Assistance schemas
export const AIExplanationRequestSchema = z.object({
  alertId: z.string().uuid(),
  userRole: UserRoleSchema,
  context: z.any().optional()
});

// WebSocket schemas
export const WebSocketSubscribeSchema = z.object({
  action: z.literal('subscribe_machine'),
  machineId: z.string().uuid()
});

export const WebSocketUnsubscribeSchema = z.object({
  action: z.literal('unsubscribe_machine'),
  machineId: z.string().uuid()
});

// Pagination schemas
export const PaginationSchema = z.object({
  limit: z.number().min(1).max(100).default(20),
  nextToken: z.string().optional()
});

// Query schemas
export const AlertQuerySchema = z.object({
  machineId: z.string().uuid().optional(),
  severity: AlertSeveritySchema.optional(),
  status: AlertStatusSchema.optional(),
  owner: AlertOwnerSchema.optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional()
}).merge(PaginationSchema);

export const NCRQuerySchema = z.object({
  machineId: z.string().uuid().optional(),
  status: NCRStatusSchema.optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional()
}).merge(PaginationSchema);