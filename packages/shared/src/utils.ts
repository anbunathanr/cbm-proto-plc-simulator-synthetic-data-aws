// Shared utility functions
import { v4 as uuidv4 } from 'uuid';

// ID generation utilities
export const generateId = (): string => uuidv4();

export const generateCorrelationId = (): string => `corr_${uuidv4()}`;

export const generateOTP = (): string => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// DynamoDB key utilities
export const createUserPK = (email: string): string => `USER#${email}`;

export const createTenantPK = (tenantId: string): string => `TENANT#${tenantId}`;

export const createMachineSK = (machineId: string): string => `MACHINE#${machineId}`;

export const createAlertPK = (tenantId: string, machineId: string): string => 
  `TENANT#${tenantId}#MACHINE#${machineId}`;

export const createAlertSK = (timestamp: string, alertId: string): string => 
  `ALERT#${timestamp}#${alertId}`;

export const createNCRSK = (ncrId: string): string => `NCR#${ncrId}`;

export const createCAPASK = (capaId: string): string => `CAPA#${capaId}`;

// Time utilities
export const getCurrentTimestamp = (): string => new Date().toISOString();

export const addMinutes = (date: Date, minutes: number): Date => {
  return new Date(date.getTime() + minutes * 60000);
};

export const isExpired = (timestamp: string, expiryMinutes: number): boolean => {
  const created = new Date(timestamp);
  const expiry = addMinutes(created, expiryMinutes);
  return new Date() > expiry;
};

// S3 key utilities
export const createTelemetryS3Key = (
  tenantId: string, 
  machineId: string, 
  timestamp: string
): string => {
  const date = new Date(timestamp);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  const hour = String(date.getUTCHours()).padStart(2, '0');
  const minute = String(date.getUTCMinutes()).padStart(2, '0');
  
  return `raw/${tenantId}/${machineId}/${year}/${month}/${day}/${hour}/${minute}.jsonl`;
};

export const createEvidenceS3Key = (
  tenantId: string,
  alertId: string,
  filename: string
): string => {
  return `exports/${tenantId}/evidence/${alertId}/${filename}`;
};

export const createNCRExportS3Key = (
  tenantId: string,
  ncrId: string,
  format: string
): string => {
  return `exports/${tenantId}/ncr/${ncrId}.${format}`;
};

// Validation utilities
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

// Error utilities
export class CBMError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode: number = 500,
    public correlationId?: string
  ) {
    super(message);
    this.name = 'CBMError';
  }
}

export const createErrorResponse = (
  error: Error | CBMError,
  correlationId: string
) => {
  if (error instanceof CBMError) {
    return {
      success: false,
      error: error.message,
      code: error.code,
      correlationId: error.correlationId || correlationId
    };
  }
  
  return {
    success: false,
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    correlationId
  };
};

export const createSuccessResponse = <T>(
  data: T,
  correlationId: string
) => {
  return {
    success: true,
    data,
    correlationId
  };
};

// Role utilities
export const getRolePermissions = (role: string): string[] => {
  const permissions: Record<string, string[]> = {
    PLANT: ['view_machine_status', 'acknowledge_alerts', 'close_alerts'],
    OEM_SERVICE: ['view_all_machines', 'view_correlations', 'download_evidence'],
    OEM_ENGINEERING: ['view_analytics', 'view_design_insights', 'cross_machine_analysis'],
    QUALITY: ['manage_ncr', 'manage_capa', 'view_audit_trails', 'export_evidence']
  };
  
  return permissions[role] || [];
};

export const hasPermission = (userRole: string, requiredPermission: string): boolean => {
  const permissions = getRolePermissions(userRole);
  return permissions.includes(requiredPermission);
};

// Tenant utilities
export const extractTenantFromEmail = (email: string): string => {
  // Simple tenant extraction based on email domain
  // In production, this would be more sophisticated
  const domain = email.split('@')[1];
  return domain.replace(/\./g, '-').toLowerCase();
};

// Checksum utilities
export const calculateChecksum = (data: string): string => {
  // Simple checksum implementation
  // In production, use crypto.createHash('sha256')
  let hash = 0;
  for (let i = 0; i < data.length; i++) {
    const char = data.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(16);
};