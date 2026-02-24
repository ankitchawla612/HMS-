/**
 * Kognith Alert Multiplexing Service
 * Dispatches clinical alerts to multiple channels (Dashboard, Mobile, Pager Simulator).
 */

export interface ClinicalAlert {
    id: string;
    patientId: string;
    severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    message: string;
}

export async function dispatchClinicalAlert(alert: ClinicalAlert) {
    console.log(`[MULTIPLEXER] Processing Alert ${alert.id} (Severity: ${alert.severity})`);

    const channels = [];

    // 1. Dashboard Channel (Always)
    channels.push(dispatchToDashboard(alert));

    // 2. Mobile/Push Channel (High/Critical)
    if (alert.severity === 'HIGH' || alert.severity === 'CRITICAL') {
        channels.push(dispatchToMobile(alert));
    }

    // 3. Pager/Urgent Channel (Critical Only)
    if (alert.severity === 'CRITICAL') {
        channels.push(dispatchToPager(alert));
    }

    await Promise.all(channels);
    console.log(`[MULTIPLEXER] Alert ${alert.id} successfully dispatched to ${channels.length} channels.`);
}

async function dispatchToDashboard(alert: ClinicalAlert) {
    // Simulator: In real app, this might trigger a Supabase broadcast or keep-alive update
    console.log(` -> Pushed to Nurse/Doctor Dashboard`);
}

async function dispatchToMobile(alert: ClinicalAlert) {
    console.log(` -> Sent via Push Notification to assigned Dr.`);
}

async function dispatchToPager(alert: ClinicalAlert) {
    console.log(` -> URGENT: Pager broadcast to Rapid Response Team`);
}
