const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function testSignup() {
    const email = `test-user-${Date.now()}@example.com`;
    const password = 'Password123!';

    console.log(`Attempting signup for: ${email}`);

    const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: 'Test Staff Member'
            }
        }
    });

    if (error) {
        console.error('Signup failed:', error.message);
        process.exit(1);
    }

    console.log('Signup request sent successfully.');
    console.log('User ID:', data.user?.id);

    if (data.user) {
        console.log('Verifying profile creation...');
        // We wait a bit for the trigger to finish
        await new Promise(r => setTimeout(r, 2000));

        const { data: profile, error: profileError } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', data.user.id)
            .single();

        if (profileError) {
            console.error('Profile not found or error:', profileError.message);
        } else {
            console.log('Profile created successfully:', profile);
        }
    }
}

testSignup();
