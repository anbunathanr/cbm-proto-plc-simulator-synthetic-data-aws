import { z } from 'zod';
export declare const UserRoleSchema: z.ZodEnum<["PLANT", "OEM_SERVICE", "OEM_ENGINEERING", "QUALITY"]>;
export declare const UserStatusSchema: z.ZodEnum<["PENDING", "ACTIVE", "SUSPENDED"]>;
export declare const OTPRequestSchema: z.ZodObject<{
    fullName: z.ZodString;
    email: z.ZodString;
    mobile: z.ZodString;
}, "strip", z.ZodTypeAny, {
    fullName: string;
    email: string;
    mobile: string;
}, {
    fullName: string;
    email: string;
    mobile: string;
}>;
export declare const OTPVerificationSchema: z.ZodObject<{
    email: z.ZodString;
    otp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    otp: string;
}, {
    email: string;
    otp: string;
}>;
export declare const UsageProfileSchema: z.ZodEnum<["normal", "aggressive", "poor_pm"]>;
export declare const DegradationPatternSchema: z.ZodEnum<["A", "B", "C"]>;
export declare const MachineCreateSchema: z.ZodObject<{
    displayName: z.ZodString;
    designVariant: z.ZodString;
    usageProfile: z.ZodEnum<["normal", "aggressive", "poor_pm"]>;
}, "strip", z.ZodTypeAny, {
    displayName: string;
    designVariant: string;
    usageProfile: "normal" | "aggressive" | "poor_pm";
}, {
    displayName: string;
    designVariant: string;
    usageProfile: "normal" | "aggressive" | "poor_pm";
}>;
export declare const TelemetryTagSchema: z.ZodObject<{
    name: z.ZodString;
    value: z.ZodNumber;
    unit: z.ZodString;
    timestamp: z.ZodString;
}, "strip", z.ZodTypeAny, {
    value: number;
    name: string;
    unit: string;
    timestamp: string;
}, {
    value: number;
    name: string;
    unit: string;
    timestamp: string;
}>;
export declare const TelemetrySampleSchema: z.ZodObject<{
    machineId: z.ZodString;
    tenantId: z.ZodString;
    timestamp: z.ZodString;
    tags: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        value: z.ZodNumber;
        unit: z.ZodString;
        timestamp: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        value: number;
        name: string;
        unit: string;
        timestamp: string;
    }, {
        value: number;
        name: string;
        unit: string;
        timestamp: string;
    }>, "many">;
    correlationId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    timestamp: string;
    machineId: string;
    tenantId: string;
    tags: {
        value: number;
        name: string;
        unit: string;
        timestamp: string;
    }[];
    correlationId: string;
}, {
    timestamp: string;
    machineId: string;
    tenantId: string;
    tags: {
        value: number;
        name: string;
        unit: string;
        timestamp: string;
    }[];
    correlationId: string;
}>;
export declare const AlertSeveritySchema: z.ZodEnum<["EARLY", "MID", "LATE"]>;
export declare const AlertStatusSchema: z.ZodEnum<["OPEN", "ACKNOWLEDGED", "CLOSED"]>;
export declare const AlertOwnerSchema: z.ZodEnum<["PLANT", "OEM"]>;
export declare const AlertCreateSchema: z.ZodObject<{
    machineId: z.ZodString;
    severity: z.ZodEnum<["EARLY", "MID", "LATE"]>;
    type: z.ZodString;
    summary: z.ZodString;
    description: z.ZodString;
    evidenceRefs: z.ZodDefault<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
}, "strip", z.ZodTypeAny, {
    type: string;
    machineId: string;
    severity: "EARLY" | "MID" | "LATE";
    summary: string;
    description: string;
    evidenceRefs: string[];
}, {
    type: string;
    machineId: string;
    severity: "EARLY" | "MID" | "LATE";
    summary: string;
    description: string;
    evidenceRefs?: string[] | undefined;
}>;
export declare const AlertUpdateSchema: z.ZodObject<{
    status: z.ZodOptional<z.ZodEnum<["OPEN", "ACKNOWLEDGED", "CLOSED"]>>;
    acknowledgedBy: z.ZodOptional<z.ZodString>;
    closedBy: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status?: "OPEN" | "ACKNOWLEDGED" | "CLOSED" | undefined;
    acknowledgedBy?: string | undefined;
    closedBy?: string | undefined;
}, {
    status?: "OPEN" | "ACKNOWLEDGED" | "CLOSED" | undefined;
    acknowledgedBy?: string | undefined;
    closedBy?: string | undefined;
}>;
export declare const NCRStatusSchema: z.ZodEnum<["OPEN", "RCA_PENDING", "CAPA_PENDING", "CLOSED"]>;
export declare const RCAMethodSchema: z.ZodEnum<["5-why", "fishbone", "fault-tree"]>;
export declare const NCRCreateSchema: z.ZodObject<{
    machineId: z.ZodString;
    triggerAlertIds: z.ZodArray<z.ZodString, "many">;
    impactSummary: z.ZodString;
}, "strip", z.ZodTypeAny, {
    machineId: string;
    triggerAlertIds: string[];
    impactSummary: string;
}, {
    machineId: string;
    triggerAlertIds: string[];
    impactSummary: string;
}>;
export declare const RCASubmissionSchema: z.ZodObject<{
    method: z.ZodEnum<["5-why", "fishbone", "fault-tree"]>;
    analysis: z.ZodAny;
}, "strip", z.ZodTypeAny, {
    method: "5-why" | "fishbone" | "fault-tree";
    analysis?: any;
}, {
    method: "5-why" | "fishbone" | "fault-tree";
    analysis?: any;
}>;
export declare const CAPATypeSchema: z.ZodEnum<["corrective", "preventive", "design"]>;
export declare const CAPAStatusSchema: z.ZodEnum<["OPEN", "IN_PROGRESS", "COMPLETED", "CLOSED"]>;
export declare const CAPACreateSchema: z.ZodObject<{
    ncrId: z.ZodString;
    type: z.ZodEnum<["corrective", "preventive", "design"]>;
    description: z.ZodString;
    assignedTo: z.ZodString;
    dueDate: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "corrective" | "preventive" | "design";
    description: string;
    ncrId: string;
    assignedTo: string;
    dueDate: string;
}, {
    type: "corrective" | "preventive" | "design";
    description: string;
    ncrId: string;
    assignedTo: string;
    dueDate: string;
}>;
export declare const SimulationConfigSchema: z.ZodObject<{
    machineId: z.ZodString;
    usageProfile: z.ZodEnum<["normal", "aggressive", "poor_pm"]>;
    degradationPattern: z.ZodOptional<z.ZodEnum<["A", "B", "C"]>>;
    intervalMs: z.ZodDefault<z.ZodNumber>;
    duration: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    usageProfile: "normal" | "aggressive" | "poor_pm";
    machineId: string;
    intervalMs: number;
    degradationPattern?: "A" | "B" | "C" | undefined;
    duration?: number | undefined;
}, {
    usageProfile: "normal" | "aggressive" | "poor_pm";
    machineId: string;
    degradationPattern?: "A" | "B" | "C" | undefined;
    intervalMs?: number | undefined;
    duration?: number | undefined;
}>;
export declare const EventInjectionSchema: z.ZodObject<{
    type: z.ZodEnum<["utility_dip", "operator_reset", "jam_burst"]>;
    intensity: z.ZodDefault<z.ZodNumber>;
    duration: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    type: "utility_dip" | "operator_reset" | "jam_burst";
    duration: number;
    intensity: number;
}, {
    type: "utility_dip" | "operator_reset" | "jam_burst";
    duration?: number | undefined;
    intensity?: number | undefined;
}>;
export declare const AIExplanationRequestSchema: z.ZodObject<{
    alertId: z.ZodString;
    userRole: z.ZodEnum<["PLANT", "OEM_SERVICE", "OEM_ENGINEERING", "QUALITY"]>;
    context: z.ZodOptional<z.ZodAny>;
}, "strip", z.ZodTypeAny, {
    alertId: string;
    userRole: "PLANT" | "OEM_SERVICE" | "OEM_ENGINEERING" | "QUALITY";
    context?: any;
}, {
    alertId: string;
    userRole: "PLANT" | "OEM_SERVICE" | "OEM_ENGINEERING" | "QUALITY";
    context?: any;
}>;
export declare const WebSocketSubscribeSchema: z.ZodObject<{
    action: z.ZodLiteral<"subscribe_machine">;
    machineId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    machineId: string;
    action: "subscribe_machine";
}, {
    machineId: string;
    action: "subscribe_machine";
}>;
export declare const WebSocketUnsubscribeSchema: z.ZodObject<{
    action: z.ZodLiteral<"unsubscribe_machine">;
    machineId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    machineId: string;
    action: "unsubscribe_machine";
}, {
    machineId: string;
    action: "unsubscribe_machine";
}>;
export declare const PaginationSchema: z.ZodObject<{
    limit: z.ZodDefault<z.ZodNumber>;
    nextToken: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    nextToken?: string | undefined;
}, {
    limit?: number | undefined;
    nextToken?: string | undefined;
}>;
export declare const AlertQuerySchema: z.ZodObject<{
    machineId: z.ZodOptional<z.ZodString>;
    severity: z.ZodOptional<z.ZodEnum<["EARLY", "MID", "LATE"]>>;
    status: z.ZodOptional<z.ZodEnum<["OPEN", "ACKNOWLEDGED", "CLOSED"]>>;
    owner: z.ZodOptional<z.ZodEnum<["PLANT", "OEM"]>>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
} & {
    limit: z.ZodDefault<z.ZodNumber>;
    nextToken: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    status?: "OPEN" | "ACKNOWLEDGED" | "CLOSED" | undefined;
    machineId?: string | undefined;
    severity?: "EARLY" | "MID" | "LATE" | undefined;
    nextToken?: string | undefined;
    owner?: "PLANT" | "OEM" | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}, {
    status?: "OPEN" | "ACKNOWLEDGED" | "CLOSED" | undefined;
    machineId?: string | undefined;
    severity?: "EARLY" | "MID" | "LATE" | undefined;
    limit?: number | undefined;
    nextToken?: string | undefined;
    owner?: "PLANT" | "OEM" | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}>;
export declare const NCRQuerySchema: z.ZodObject<{
    machineId: z.ZodOptional<z.ZodString>;
    status: z.ZodOptional<z.ZodEnum<["OPEN", "RCA_PENDING", "CAPA_PENDING", "CLOSED"]>>;
    startDate: z.ZodOptional<z.ZodString>;
    endDate: z.ZodOptional<z.ZodString>;
} & {
    limit: z.ZodDefault<z.ZodNumber>;
    nextToken: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    limit: number;
    status?: "OPEN" | "CLOSED" | "RCA_PENDING" | "CAPA_PENDING" | undefined;
    machineId?: string | undefined;
    nextToken?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}, {
    status?: "OPEN" | "CLOSED" | "RCA_PENDING" | "CAPA_PENDING" | undefined;
    machineId?: string | undefined;
    limit?: number | undefined;
    nextToken?: string | undefined;
    startDate?: string | undefined;
    endDate?: string | undefined;
}>;
//# sourceMappingURL=schemas.d.ts.map