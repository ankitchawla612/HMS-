const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

// 1. Initialize Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error("Missing Supabase credentials in .env.local");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// 2. Configuration
// A mock hospital and patient to stream data for
const HOSPITAL_ID = '1628d30e-8656-4035-b10d-d5af0462f8e1';
const PATIENT_ID = 'mock-patient-123'; // The ID we'll listen for on the frontend
const INTERVAL_MS = 2000; // Broadcast every 2 seconds

// 3. Vitals State & Fluctuation Logic
let currentVitals = {
    heartRate: 72,
    oxygen: 98,
    systolic: 120,
    diastolic: 80,
    temperature: 36.5
};

function generateFluctuation(base, maxChange) {
    const change = (Math.random() * maxChange * 2) - maxChange;
    return base + change;
}

function updateVitals() {
    // Add realistic, slight fluctuations
    currentVitals.heartRate = Math.round(generateFluctuation(currentVitals.heartRate, 3));

    // Keep values within realistic human bounds
    currentVitals.heartRate = Math.max(50, Math.min(130, currentVitals.heartRate));

    currentVitals.oxygen = Math.round(generateFluctuation(currentVitals.oxygen, 1));
    currentVitals.oxygen = Math.max(88, Math.min(100, currentVitals.oxygen));

    currentVitals.systolic = Math.round(generateFluctuation(currentVitals.systolic, 4));
    currentVitals.systolic = Math.max(90, Math.min(160, currentVitals.systolic));

    currentVitals.diastolic = Math.round(generateFluctuation(currentVitals.diastolic, 3));
    currentVitals.diastolic = Math.max(60, Math.min(100, currentVitals.diastolic));

    currentVitals.temperature = Number(generateFluctuation(currentVitals.temperature, 0.1).toFixed(1));
    currentVitals.temperature = Math.max(35.5, Math.min(38.5, currentVitals.temperature));

    return { ...currentVitals, timestamp: new Date().toISOString() };
}

// 4. Broadcasting Logic
async function startStreaming() {
    console.log(`Starting IoT Monitor Simulation for Patient: ${PATIENT_ID}`);
    console.log(`Broadcasting to channel: device_stream:${PATIENT_ID}`);

    // Connect to the generic channel for this patient
    const channel = supabase.channel(`device_stream:${PATIENT_ID}`);

    channel.subscribe((status) => {
        if (status === 'SUBSCRIBED') {
            console.log('Successfully connected to Supabase Realtime ✅');

            setInterval(async () => {
                const vitals = updateVitals();

                // Send the mock IoT data payload
                await channel.send({
                    type: 'broadcast',
                    event: 'vitals_update',
                    payload: vitals,
                });

                console.log(`[${new Date().toLocaleTimeString()}] Sent: HR ${vitals.heartRate} | SpO2 ${vitals.oxygen}% | BP ${vitals.systolic}/${vitals.diastolic}`);
            }, INTERVAL_MS);
        } else {
            console.error('Subscription status:', status);
        }
    });
}

startStreaming();
