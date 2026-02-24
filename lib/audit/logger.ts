/**
 * Kognith Clinical Audit Logger
 * Standardized utility for tracking PHI access and clinical actions.
 */

import { supabase } from "@/lib/supabase";

export interface AuditContext {
    actor_id?: string;
    ip_address?: string;
}

/**
 * Logs a specific access event to clinical data
 */
export async function logClinicalAccess(
    resourceType: 'FHIR_PATIENT' | 'DICOM_IMAGE' | 'LAB_RESULT',
    resourceId: string,
    accessType: 'VIEW' | 'EXPORT' | 'SEARCH',
    context: AuditContext = {}
) {
    const { actor_id, ip_address } = context;

    const { error } = await supabase
        .from('clinical_access_logs')
        .insert({
            actor_id: actor_id || null,
            resource_type: resourceType,
            resource_id: resourceId,
            access_type: accessType,
            ip_address: ip_address || 'unknown'
        });

    if (error) {
        console.error("[AUDIT] Failed to log clinical access:", error.message);
    }
}
