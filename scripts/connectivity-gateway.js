/**
 * Kognith Scalable Connectivity Gateway
 * A production-grade service simulation for multi-device medical telemetry.
 */

const { createClient } = require('@supabase/supabase-js');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env.local') });

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

// Map of active device connections
// In a real system, this would be a Redis store or a physical gateway registry
const activeDevices = new Map();

/**
 * Simulates a device connecting to the gateway
 */
async function registerDevice(deviceId, patientId, type) {
    console.log(`[GATEWAY] Registering device ${deviceId} [${type}] for Patient ${patientId}`);

    activeDevices.set(deviceId, {
        patientId,
        type,
        lastHeartbeat: Date.now(),
        status: 'ONLINE'
    });

    // Log to audit logs or device status table if exists
}

/**
 * Core Multiplexer: Ingests data from any device and routes to Supabase
 */
async function ingestTelemetry(deviceId, payload) {
    const device = activeDevices.get(deviceId);
    if (!device) {
        console.error(`[GATEWAY] Unauthorized device: ${deviceId}`);
        return;
    }

    device.lastHeartbeat = Date.now();

    // Multiplexing logic: Route to Realtime channel and/or Database
    // 1. Broadcast to Realtime (Low-latency display)
    const channelName = `device_stream:${device.patientId}`;
    await supabase.channel(channelName).send({
        type: 'broadcast',
        event: 'vitals_update',
        payload: {
            deviceId,
            timestamp: new Date().toISOString(),
            ...payload
        }
    });

    // 2. Persistent Storage (Throttled/Batched)
    // To avoid database churn, we usually only persist if significant change or fixed interval
    if (Math.random() > 0.8) { // 20% of signals are persisted to DB for long-term trends
        const { error } = await supabase.from('patient_vitals').insert({
            patient_id: device.patientId,
            ...payload,
            recorded_at: new Date().toISOString()
        });
        if (error) console.error("[GATEWAY] DB Insert Error:", error.message);
    }
}

/**
 * Heartbeat Monitor: Detects device dropouts
 */
function startHeartbeatMonitor() {
    setInterval(() => {
        const now = Date.now();
        activeDevices.forEach((info, id) => {
            if (now - info.lastHeartbeat > 10000) { // 10s timeout
                if (info.status !== 'OFFLINE') {
                    console.warn(`[GATEWAY] Device ${id} went OFFLINE (Timeout)`);
                    info.status = 'OFFLINE';
                }
            }
        });
    }, 5000);
}

// --- Simulation Logic ---

async function runSimulation() {
    startHeartbeatMonitor();

    // Simulate multiple ICU beds
    const patients = [
        { id: '05c17746-763b-451a-8d2c-94f781baa757', name: 'Raymond Nakamura' },
        { id: '4b7f9634-edab-4fec-94a8-6f3ffa5a5b80', name: 'Steven Sanchez' }
    ];

    for (const p of patients) {
        await registerDevice(`MONITOR-${p.id.slice(0, 4)}`, p.id, 'ICU_BED_MONITOR');
    }

    console.log("[GATEWAY] Connectivity Gateway Service Started.");

    setInterval(() => {
        activeDevices.forEach((info, id) => {
            if (info.status === 'ONLINE') {
                const payload = {
                    pulse: 60 + Math.floor(Math.random() * 40),
                    spo2: 95 + Math.floor(Math.random() * 5),
                    temp: 36.5 + (Math.random() * 1.5)
                };
                ingestTelemetry(id, payload);
            }
        });
    }, 2000);
}

runSimulation();
