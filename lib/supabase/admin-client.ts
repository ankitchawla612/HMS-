import { createClient } from "@supabase/supabase-js"

/**
 * Service-role Supabase client — bypasses Row Level Security.
 * Use ONLY in server-side API routes for privileged cross-tenant operations.
 */
export function createAdminClient() {
    return createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!,
        { auth: { autoRefreshToken: false, persistSession: false } }
    )
}
