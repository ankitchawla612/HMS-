/**
 * Kognith Laboratory Message Parser (LIS Gateway)
 * Decodes diagnostic data from analyzers and LIS providers.
 */

import { supabase } from "@/lib/supabase";

export interface LabResultEntry {
    test_name: string;
    value: number;
    unit: string;
    ref_range: string;
    interpretation?: string;
    is_critical?: boolean;
}

/**
 * LIS Gateway Router
 * Decodes messages and persists them.
 */
export async function processLabMessage(raw: string, format: "HL7" | "ASTM") {
    let resultEntries: LabResultEntry[] = [];
    let patientId: string = "";

    if (format === "HL7") {
        ({ resultEntries, patientId } = parseHL7LabMessage(raw));
    } else {
        ({ resultEntries, patientId } = parseASTMLabMessage(raw));
    }

    if (!patientId || resultEntries.length === 0) {
        throw new Error("Invalid lab message: missing patient or results");
    }

    const hospitalId = await getHospitalIdForPatient(patientId);

    const inserts = resultEntries.map(entry => ({
        patient_id: patientId,
        test_name: entry.test_name,
        value: entry.value,
        unit: entry.unit,
        ref_range: entry.ref_range,
        interpretation: entry.interpretation,
        is_critical: entry.is_critical,
        status: "Final",
        hospital_id: hospitalId
    }));

    const { data, error } = await supabase
        .from('lab_results')
        .insert(inserts);

    if (error) {
        console.error("Failed to store lab results:", error);
        throw new Error("Database error during lab result ingestion");
    }

    return { success: true, count: inserts.length, patientId };
}

/**
 * HL7 v2 ORU (Observation Result) Parser for Lab
 */
function parseHL7LabMessage(raw: string) {
    const lines = raw.split(/[\r\n]+/);
    let patientId = "";
    const resultEntries: LabResultEntry[] = [];

    lines.forEach(line => {
        const fields = line.split('|');
        const segment = fields[0];

        if (segment === "PID") {
            patientId = fields[3].split('^')[0];
        } else if (segment === "OBX") {
            // OBX-3: Identifier, OBX-5: Value, OBX-6: Units, OBX-7: Ref Range, OBX-8: Flag
            const testName = fields[3].split('^')[1] || fields[3].split('^')[0];
            const value = parseFloat(fields[5]);
            const unit = fields[6];
            const refRange = fields[7];
            const flag = fields[8]; // 'H' (High), 'L' (Low), 'HH' (Critical High)

            resultEntries.push({
                test_name: testName,
                value,
                unit,
                ref_range: refRange,
                interpretation: flag,
                is_critical: flag && flag.includes('HH') || flag === 'LL'
            });
        }
    });

    return { patientId, resultEntries };
}

/**
 * Simplified ASTM Parser (Common in benchtop analyzers)
 * Raw data often looks like: P|1|PAT-ID\n...R|1|^Glucose|120|mg/dL|70-110|H
 */
function parseASTMLabMessage(raw: string) {
    const lines = raw.split(/[\r\n]+/);
    let patientId = "";
    const resultEntries: LabResultEntry[] = [];

    lines.forEach(line => {
        const fields = line.split('|');
        const segment = fields[0];

        if (segment === "P") {
            patientId = fields[2];
        } else if (segment === "R") {
            // R-2: Test Name, R-3: Value, R-4: Units, R-5: Ref Range, R-6: Result Flag
            const testName = fields[2].replace(/\^/g, '');
            const value = parseFloat(fields[3]);
            resultEntries.push({
                test_name: testName,
                value,
                unit: fields[4],
                ref_range: fields[5],
                interpretation: fields[6],
                is_critical: fields[6] === "AA" || fields[6] === "HH"
            });
        }
    });

    return { patientId, resultEntries };
}

async function getHospitalIdForPatient(patientId: string) {
    const { data } = await supabase.from('patients').select('hospital_id').eq('id', patientId).single();
    return data?.hospital_id;
}
