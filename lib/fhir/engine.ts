/**
 * Kognith HL7 FHIR Engine
 * Handles HL7 v2 parsing, FHIR R4 routing, and automated clinical scoring.
 */

import { supabase } from "@/lib/supabase";
import { calculateNEWS2, VitalsSnapshot } from "@/lib/clinical/ews";
import { dispatchClinicalAlert } from "@/lib/clinical/notifications";

export interface HL7Message {
    msh: Record<string, string>;
    segments: Array<{ name: string; fields: string[] }>;
}

/**
 * Lightweight HL7 v2 Parser
 * Parses a raw pipe-delimited HL7 message string.
 */
export function parseHL7v2(raw: string): HL7Message {
    const lines = raw.split(/[\r\n]+/).filter(l => l.trim().length > 0);
    const segments = lines.map(line => {
        const fields = line.split('|');
        return {
            name: fields[0],
            fields: fields.slice(1)
        };
    });

    const mshSegment = segments.find(s => s.name === "MSH");
    const msh: Record<string, string> = {};

    if (mshSegment) {
        msh['sending_app'] = mshSegment.fields[2];
        msh['timestamp'] = mshSegment.fields[6];
        msh['message_type'] = mshSegment.fields[8];
    }

    return { msh, segments };
}

/**
 * Clinical Routing Engine
 * Takes a parsed HL7 message and routes data to the appropriate Supabase tables.
 */
export async function routeHL7Message(message: HL7Message) {
    const pid = message.segments.find(s => s.name === "PID");
    const obxs = message.segments.filter(s => s.name === "OBX");

    if (!pid) return { success: false, error: "Missing PID segment" };

    const externalPatientId = pid.fields[2].split('^')[0];

    const { data: patient } = await supabase
        .from('patients')
        .select('id')
        .eq('id', externalPatientId)
        .single();

    if (!patient) return { success: false, error: `Patient ${externalPatientId} not found` };

    // 1. Collect vitals for EWS calculation
    const vitalsData: VitalsSnapshot = {};
    const hospitalId = await getHospitalIdForPatient(patient.id);

    const baseUpdate: any = {
        patient_id: patient.id,
        hospital_id: hospitalId
    };

    for (const obx of obxs) {
        const code = obx.fields[2].split('^')[0];
        const value = parseFloat(obx.fields[4]);

        if (code === "8867-4") vitalsData.pulse = value;
        else if (code === "2708-6") vitalsData.spo2 = value;
        else if (code === "8310-5") vitalsData.temperature = value;
        else if (code === "8480-6") vitalsData.systolicBP = value;
    }

    // 2. Calculate NEWS2 Score
    const { score, level } = calculateNEWS2(vitalsData);

    const results = [];
    for (const obx of obxs) {
        const code = obx.fields[2].split('^')[0];
        const value = parseFloat(obx.fields[4]);
        const timestamp = obx.fields[13] || message.msh.timestamp;

        const update: any = {
            ...baseUpdate,
            recorded_at: timestamp ? formatHL7Date(timestamp) : new Date().toISOString(),
            news2_score: score,
            alert_level: level
        };

        if (code === "8867-4") update.pulse = value;
        else if (code === "2708-6") update.spo2 = value;
        else if (code === "8310-5") update.temp = value;
        else if (code === "8480-6") update.bp_systolic = value;
        else if (code === "8462-4") update.bp_diastolic = value;

        const { data, error } = await supabase
            .from('patient_vitals')
            .insert(update)
            .select()
            .single();

        if (!error) results.push(data);
    }

    // 3. Trigger Critical Alert if necessary
    if (level === 'CRITICAL' || level === 'HIGH') {
        const { data: alertData, error: alertError } = await supabase.from('clinical_alerts').insert({
            patient_id: patient.id,
            alert_type: 'EWS',
            severity: level,
            message: `Automated NEWS2 Score: ${score}. Deterioration risk detected.`,
            status: 'Active',
            hospital_id: hospitalId as string
        }).select().single();

        if (!alertError && alertData) {
            await dispatchClinicalAlert({
                id: alertData.id,
                patientId: patient.id,
                severity: level,
                message: alertData.message
            });
        }
    }

    return { success: true, count: results.length, patient_id: patient.id, ews: { score, level } };
}

/**
 * Formats HL7 YYYYMMDDHHMMSS to ISO string
 */
function formatHL7Date(hl7Date: string): string {
    if (hl7Date.length < 8) return new Date().toISOString();
    const year = hl7Date.substring(0, 4);
    const month = hl7Date.substring(4, 6);
    const day = hl7Date.substring(6, 8);
    const hour = hl7Date.substring(8, 10) || "00";
    const min = hl7Date.substring(10, 12) || "00";
    const sec = hl7Date.substring(12, 14) || "00";

    return `${year}-${month}-${day}T${hour}:${min}:${sec}Z`;
}

async function getHospitalIdForPatient(patientId: string) {
    const { data } = await supabase.from('patients').select('hospital_id').eq('id', patientId).single();
    return data?.hospital_id;
}
