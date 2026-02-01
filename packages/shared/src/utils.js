"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.calculateChecksum = exports.extractTenantFromEmail = exports.hasPermission = exports.getRolePermissions = exports.createSuccessResponse = exports.createErrorResponse = exports.CBMError = exports.isValidUUID = exports.isValidEmail = exports.createNCRExportS3Key = exports.createEvidenceS3Key = exports.createTelemetryS3Key = exports.isExpired = exports.addMinutes = exports.getCurrentTimestamp = exports.createCAPASK = exports.createNCRSK = exports.createAlertSK = exports.createAlertPK = exports.createMachineSK = exports.createTenantPK = exports.createUserPK = exports.generateOTP = exports.generateCorrelationId = exports.generateId = void 0;
// Shared utility functions
const uuid_1 = require("uuid");
// ID generation utilities
const generateId = () => (0, uuid_1.v4)();
exports.generateId = generateId;
const generateCorrelationId = () => `corr_${(0, uuid_1.v4)()}`;
exports.generateCorrelationId = generateCorrelationId;
const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};
exports.generateOTP = generateOTP;
// DynamoDB key utilities
const createUserPK = (email) => `USER#${email}`;
exports.createUserPK = createUserPK;
const createTenantPK = (tenantId) => `TENANT#${tenantId}`;
exports.createTenantPK = createTenantPK;
const createMachineSK = (machineId) => `MACHINE#${machineId}`;
exports.createMachineSK = createMachineSK;
const createAlertPK = (tenantId, machineId) => `TENANT#${tenantId}#MACHINE#${machineId}`;
exports.createAlertPK = createAlertPK;
const createAlertSK = (timestamp, alertId) => `ALERT#${timestamp}#${alertId}`;
exports.createAlertSK = createAlertSK;
const createNCRSK = (ncrId) => `NCR#${ncrId}`;
exports.createNCRSK = createNCRSK;
const createCAPASK = (capaId) => `CAPA#${capaId}`;
exports.createCAPASK = createCAPASK;
// Time utilities
const getCurrentTimestamp = () => new Date().toISOString();
exports.getCurrentTimestamp = getCurrentTimestamp;
const addMinutes = (date, minutes) => {
    return new Date(date.getTime() + minutes * 60000);
};
exports.addMinutes = addMinutes;
const isExpired = (timestamp, expiryMinutes) => {
    const created = new Date(timestamp);
    const expiry = (0, exports.addMinutes)(created, expiryMinutes);
    return new Date() > expiry;
};
exports.isExpired = isExpired;
// S3 key utilities
const createTelemetryS3Key = (tenantId, machineId, timestamp) => {
    const date = new Date(timestamp);
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hour = String(date.getUTCHours()).padStart(2, '0');
    const minute = String(date.getUTCMinutes()).padStart(2, '0');
    return `raw/${tenantId}/${machineId}/${year}/${month}/${day}/${hour}/${minute}.jsonl`;
};
exports.createTelemetryS3Key = createTelemetryS3Key;
const createEvidenceS3Key = (tenantId, alertId, filename) => {
    return `exports/${tenantId}/evidence/${alertId}/${filename}`;
};
exports.createEvidenceS3Key = createEvidenceS3Key;
const createNCRExportS3Key = (tenantId, ncrId, format) => {
    return `exports/${tenantId}/ncr/${ncrId}.${format}`;
};
exports.createNCRExportS3Key = createNCRExportS3Key;
// Validation utilities
const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
};
exports.isValidEmail = isValidEmail;
const isValidUUID = (uuid) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    return uuidRegex.test(uuid);
};
exports.isValidUUID = isValidUUID;
// Error utilities
class CBMError extends Error {
    code;
    statusCode;
    correlationId;
    constructor(message, code, statusCode = 500, correlationId) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.correlationId = correlationId;
        this.name = 'CBMError';
    }
}
exports.CBMError = CBMError;
const createErrorResponse = (error, correlationId) => {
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
exports.createErrorResponse = createErrorResponse;
const createSuccessResponse = (data, correlationId) => {
    return {
        success: true,
        data,
        correlationId
    };
};
exports.createSuccessResponse = createSuccessResponse;
// Role utilities
const getRolePermissions = (role) => {
    const permissions = {
        PLANT: ['view_machine_status', 'acknowledge_alerts', 'close_alerts'],
        OEM_SERVICE: ['view_all_machines', 'view_correlations', 'download_evidence'],
        OEM_ENGINEERING: ['view_analytics', 'view_design_insights', 'cross_machine_analysis'],
        QUALITY: ['manage_ncr', 'manage_capa', 'view_audit_trails', 'export_evidence']
    };
    return permissions[role] || [];
};
exports.getRolePermissions = getRolePermissions;
const hasPermission = (userRole, requiredPermission) => {
    const permissions = (0, exports.getRolePermissions)(userRole);
    return permissions.includes(requiredPermission);
};
exports.hasPermission = hasPermission;
// Tenant utilities
const extractTenantFromEmail = (email) => {
    // Simple tenant extraction based on email domain
    // In production, this would be more sophisticated
    const domain = email.split('@')[1];
    return domain.replace(/\./g, '-').toLowerCase();
};
exports.extractTenantFromEmail = extractTenantFromEmail;
// Checksum utilities
const calculateChecksum = (data) => {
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
exports.calculateChecksum = calculateChecksum;
//# sourceMappingURL=utils.js.map