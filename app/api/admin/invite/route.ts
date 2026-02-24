import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Note: We initialize supabaseAdmin inside the handler to prevent build-time errors
// if env variables are not present during static analysis.

export async function POST(req: Request) {
    try {
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

        if (!supabaseUrl || !supabaseServiceKey) {
            console.error("Missing Supabase configuration");
            return NextResponse.json({ error: 'Server configuration error' }, { status: 500 });
        }

        const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

        const body = await req.json();
        const { email, role, department, name, hospital_id } = body;

        // 1. Basic Validation
        if (!email || !role || !hospital_id) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // 2. Invite the user via Supabase Auth Admin API
        // This generates a secure token and emails them a magic link
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
            data: {
                full_name: name || '',
            }
        });

        if (authError) {
            console.error("Auth Admin Invite Error:", authError);
            return NextResponse.json({ error: authError.message }, { status: 500 });
        }

        const newUserId = authData?.user?.id;

        if (newUserId) {
            // 3. Populate their Custom Claims / Profile Record via Service Role (bypassing RLS)
            const { error: profileError } = await supabaseAdmin
                .from('profiles')
                .update({
                    role: role,
                    department: department,
                    hospital_id: hospital_id,
                    onboarding_completed: false // They must go through the glassmorphic onboarding UX
                })
                .eq('id', newUserId);

            if (profileError) {
                console.error("Profile Link Error:", profileError);
                // We don't fail the whole request here as the invite *did* send, 
                // but the profile linkage might need manual cleanup if it fails.
            }
        }

        return NextResponse.json({
            success: true,
            message: 'Invitation sent successfully',
            user_id: newUserId
        }, { status: 200 });

    } catch (error: any) {
        console.error("Invite API Route Exception:", error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
