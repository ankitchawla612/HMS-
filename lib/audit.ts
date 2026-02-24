
import { supabase } from './supabase'
import { logError } from './logger'

export type AuditSeverity = 'info' | 'warn' | 'error' | 'critical'

export interface AuditEvent {
    actor_id?: string
    action: string
    resource_type: string
    resource_id?: string
    metadata?: Record<string, any>
    severity?: AuditSeverity
}

/**
 * Logs an event to the audit_logs table.
 * This is used for compliance (HIPAA/GDPR) to track critical actions.
 */
export async function logAuditEvent(event: AuditEvent) {
    try {
        const { action, resource_type, resource_id, metadata, severity = 'info' } = event;

        // Get current user if actor_id is not provided
        let actorId = event.actor_id;
        if (!actorId) {
            const { data: { user } } = await supabase.auth.getUser();
            actorId = user?.id;
        }

        if (!actorId) {
            // If we can't find a user, we still log but with a warning in our system logger
            logError("Audit Log: Attempted to log event without actor_id", { action, resource_type });
        }

        const { error } = await supabase
            .from('audit_logs')
            .insert({
                actor_id: actorId,
                action,
                resource_type,
                resource_id,
                metadata,
                severity
            } as any);

        if (error) {
            logError("Failed to write to audit_logs table", error, { action, resource_type });
        }
    } catch (err) {
        logError("Critical error in logAuditEvent", err);
    }
}
