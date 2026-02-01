export declare const generateId: () => string;
export declare const generateCorrelationId: () => string;
export declare const generateOTP: () => string;
export declare const createUserPK: (email: string) => string;
export declare const createTenantPK: (tenantId: string) => string;
export declare const createMachineSK: (machineId: string) => string;
export declare const createAlertPK: (tenantId: string, machineId: string) => string;
export declare const createAlertSK: (timestamp: string, alertId: string) => string;
export declare const createNCRSK: (ncrId: string) => string;
export declare const createCAPASK: (capaId: string) => string;
export declare const getCurrentTimestamp: () => string;
export declare const addMinutes: (date: Date, minutes: number) => Date;
export declare const isExpired: (timestamp: string, expiryMinutes: number) => boolean;
export declare const createTelemetryS3Key: (tenantId: string, machineId: string, timestamp: string) => string;
export declare const createEvidenceS3Key: (tenantId: string, alertId: string, filename: string) => string;
export declare const createNCRExportS3Key: (tenantId: string, ncrId: string, format: string) => string;
export declare const isValidEmail: (email: string) => boolean;
export declare const isValidUUID: (uuid: string) => boolean;
export declare class CBMError extends Error {
    code: string;
    statusCode: number;
    correlationId?: string | undefined;
    constructor(message: string, code: string, statusCode?: number, correlationId?: string | undefined);
}
export declare const createErrorResponse: (error: Error | CBMError, correlationId: string) => {
    success: boolean;
    error: string;
    code: string;
    correlationId: string;
};
export declare const createSuccessResponse: <T>(data: T, correlationId: string) => {
    success: boolean;
    data: T;
    correlationId: string;
};
export declare const getRolePermissions: (role: string) => string[];
export declare const hasPermission: (userRole: string, requiredPermission: string) => boolean;
export declare const extractTenantFromEmail: (email: string) => string;
export declare const calculateChecksum: (data: string) => string;
//# sourceMappingURL=utils.d.ts.map