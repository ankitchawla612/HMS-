import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import { resolve } from 'path';

// Load env vars
dotenv.config({ path: resolve(__dirname, '../.env.local') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

const supabase = createClient(supabaseUrl, supabaseKey);

async function seedShifts() {
    console.log('Fetching staff profiles...');
    const { data: profiles, error: profileErr } = await supabase
        .from('profiles')
        .select('*'); // Removed the .in('role', ['Doctor', 'Nurse']) filter as data might not explicitly have these roles right now

    if (profileErr || !profiles) {
        console.error('Failed to fetch profiles:', profileErr);
        return;
    }

    // Filter to those with a hospital_id
    const validProfiles = profiles.filter(p => p.hospital_id);
    console.log(`Found ${validProfiles.length} staff members with hospital associations.`);

    if (validProfiles.length === 0) {
        console.log("No valid profiles found to assign shifts to.");
        return;
    }

    const shiftsToInsert = [];
    const shiftTypes = ['Morning', 'Evening', 'Night', 'On-Call'];

    // Generate shifts for the current week
    const startOfWeek = new Date();
    startOfWeek.setHours(0, 0, 0, 0);
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay() + 1); // Monday

    for (const profile of validProfiles) {
        // Assign 5 shifts per week randomly
        for (let i = 0; i < 5; i++) {
            const shiftDate = new Date(startOfWeek);
            shiftDate.setDate(shiftDate.getDate() + Math.floor(Math.random() * 7));
            
            // Random shift type, biased towards Morning/Evening
            const rand = Math.random();
            const type = rand < 0.4 ? 'Morning' : rand < 0.8 ? 'Evening' : rand < 0.95 ? 'Night' : 'On-Call';
            
            // Set times based on type
            const startTime = new Date(shiftDate);
            const endTime = new Date(shiftDate);
            
            if (type === 'Morning') {
                startTime.setHours(8, 0, 0, 0);
                endTime.setHours(16, 0, 0, 0);
            } else if (type === 'Evening') {
                startTime.setHours(16, 0, 0, 0);
                endTime.setHours(0, 0, 0, 0);
                endTime.setDate(endTime.getDate() + 1);
            } else if (type === 'Night') {
                startTime.setHours(0, 0, 0, 0);
                endTime.setHours(8, 0, 0, 0);
            } else {
                // On-Call is 24h
                startTime.setHours(8, 0, 0, 0);
                endTime.setHours(8, 0, 0, 0);
                endTime.setDate(endTime.getDate() + 1);
            }

            shiftsToInsert.push({
                hospital_id: profile.hospital_id,
                staff_id: profile.id,
                start_time: startTime.toISOString(),
                end_time: endTime.toISOString(),
                shift_type: type,
                status: 'Published'
            });
        }
    }

    console.log(`Inserting ${shiftsToInsert.length} shifts...`);

    // Batch insert
    const batchSize = 100;
    for (let i = 0; i < shiftsToInsert.length; i += batchSize) {
        const batch = shiftsToInsert.slice(i, i + batchSize);
        const { error: insertErr } = await supabase.from('staff_shifts').insert(batch);
        if (insertErr) {
            console.error(`Error inserting batch ${i}:`, insertErr);
        } else {
            console.log(`Inserted batch ${i} to ${i + batchSize}`);
        }
    }

    console.log('Seeding complete.');
}

seedShifts().catch(console.error);
