import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
    try {
        const body = await req.json()
        const { hospitalName, hospitalType, adminName, adminEmail, password, planId } = body

        if (!hospitalName || !adminName || !adminEmail || !password) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
        }

        // Initialize Supabase Admin Client (Service Role bypassing RLS)
        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

        if (!supabaseUrl || !supabaseServiceKey) {
            throw new Error('Missing Supabase Service Role environment variables')
        }

        const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
            auth: {
                autoRefreshToken: false,
                persistSession: false
            }
        })

        // 1. Create the Hospital Record
        const { data: hospitalData, error: hospitalError } = await supabaseAdmin
            .from('hospitals')
            .insert({
                name: hospitalName,
                slug: hospitalName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
                type: hospitalType || 'Clinic',
                subscription_tier: planId || 'starter'
            })
            .select()
            .single()

        if (hospitalError || !hospitalData) {
            console.error('Failed to create hospital:', hospitalError)
            return NextResponse.json({ error: 'Failed to create hospital record' }, { status: 500 })
        }

        const newHospitalId = hospitalData.id

        // 2. Create the Admin User in Supabase Auth
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: adminEmail,
            password: password,
            email_confirm: true, // Auto-confirm the email for the admin
            user_metadata: {
                full_name: adminName,
                role: 'Admin'
            }
        })

        if (authError || !authData.user) {
            console.error('Failed to create admin user:', authError)
            // Rollback hospital creation if user creation fails
            await supabaseAdmin.from('hospitals').delete().eq('id', newHospitalId)
            return NextResponse.json({ error: authError?.message || 'Failed to create admin account' }, { status: 500 })
        }

        const userId = authData.user.id

        // 3. Update the Profile Record
        // Wait briefly for the DB trigger `handle_new_user` to finish creating the profile
        await new Promise(resolve => setTimeout(resolve, 1000));

        const { error: profileError } = await supabaseAdmin
            .from('profiles')
            .update({
                hospital_id: newHospitalId,
                role: 'Admin',
                onboarding_completed: true,
                full_name: adminName
            })
            .eq('id', userId)

        if (profileError) {
            console.error('Failed to link profile:', profileError)
            return NextResponse.json({ error: 'Failed to link admin profile to hospital' }, { status: 500 })
        }

        // 4. Seed Initial Data for the New Tenant

        // Let's create some dummy patients for immediate interaction
        const { error: seedError } = await supabaseAdmin.from('patients').insert([
            { hospital_id: newHospitalId, full_name: 'John Doe', dob: '1980-05-15', gender: 'Male', status: 'Active', type: 'Inpatient' },
            { hospital_id: newHospitalId, full_name: 'Jane Smith', dob: '1992-11-20', gender: 'Female', status: 'Active', type: 'Outpatient' }
        ])

        if (seedError) {
            console.warn('Failed to seed patients:', seedError)
        }

        // Create an introductory clinical alert
        const { error: alertError } = await supabaseAdmin.from('clinical_alerts').insert({
            hospital_id: newHospitalId,
            patient_id: (await supabaseAdmin.from('patients').select('id').eq('hospital_id', newHospitalId).limit(1).single()).data?.id || userId, // Fallback if no patients seeded (impossible given foreign key but type safety)
            alert_type: 'SYSTEM',
            severity: 'LOW',
            message: `Welcome to Kognith HMS! Your workspace for ${hospitalName} is successfully provisioned. Data is fully isolated.`,
            status: 'Active' // Fixed the casing to match constraints from previous steps likely
        })

        if (alertError) {
            console.warn('Failed to seed welcome alert:', alertError)
        }


        return NextResponse.json({
            success: true,
            message: 'Tenant Provisioned Successfully',
            hospitalId: newHospitalId
        }, { status: 201 })

    } catch (err: any) {
        console.error('Provisioning Exception:', err)
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 })
    }
}
