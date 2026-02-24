/**
 * Kognith Clinical Intelligence: NEWS2 Scoring Engine
 * Implementation of the National Early Warning Score 2 (UK Standard)
 */

export interface VitalsSnapshot {
    respirationRate?: number;
    spo2?: number;
    onOxygen?: boolean;
    systolicBP?: number;
    pulse?: number;
    consciousness?: 'A' | 'C' | 'V' | 'P' | 'U'; // Alert, Confusion, Voice, Pain, Unresponsive
    temperature?: number;
}

export function calculateNEWS2(vitals: VitalsSnapshot): { score: number; level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' } {
    let score = 0;

    // 1. Respiration Rate
    if (vitals.respirationRate !== undefined) {
        if (vitals.respirationRate <= 8 || vitals.respirationRate >= 25) score += 3;
        else if (vitals.respirationRate >= 21) score += 2;
        else if (vitals.respirationRate <= 11) score += 1;
    }

    // 2. SpO2 (Scale 1 - Standard)
    if (vitals.spo2 !== undefined) {
        if (vitals.spo2 <= 91) score += 3;
        else if (vitals.spo2 <= 93) score += 2;
        else if (vitals.spo2 <= 95) score += 1;
    }

    // 3. Air or Oxygen
    if (vitals.onOxygen) score += 2;

    // 4. Systolic Blood Pressure
    if (vitals.systolicBP !== undefined) {
        if (vitals.systolicBP <= 90 || vitals.systolicBP >= 220) score += 3;
        else if (vitals.systolicBP <= 100) score += 2;
        else if (vitals.systolicBP <= 110) score += 1;
    }

    // 5. Pulse
    if (vitals.pulse !== undefined) {
        if (vitals.pulse <= 40 || vitals.pulse >= 131) score += 3;
        else if (vitals.pulse >= 111) score += 2;
        else if (vitals.pulse <= 50 || vitals.pulse >= 91) score += 1;
    }

    // 6. Consciousness (ACVPU)
    if (vitals.consciousness && vitals.consciousness !== 'A') {
        score += 3;
    }

    // 7. Temperature
    if (vitals.temperature !== undefined) {
        if (vitals.temperature <= 35.0) score += 3;
        else if (vitals.temperature >= 39.1) score += 2;
        else if (vitals.temperature <= 36.0 || vitals.temperature >= 38.1) score += 1;
    }

    // Determine Alert Level
    let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (score >= 7) level = 'CRITICAL';
    else if (score >= 5) level = 'HIGH';
    else if (score >= 3) level = 'MEDIUM';

    return { score, level };
}
