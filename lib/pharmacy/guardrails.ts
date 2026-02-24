/**
 * Kognith Pharmacy Guardrails
 * Mock Medication Safety Logic for preventing DDIs and Allergy conflicts.
 */

export interface MedicationSafetyCheck {
    patientId: string;
    medication: string;
    existingMedications: string[];
    allergies: string[];
}

export interface SafetyResult {
    safe: boolean;
    conflicts: string[];
    severity: 'INFO' | 'WARNING' | 'CRITICAL';
}

/**
 * Mock DDI Database
 */
const DDI_MAP: Record<string, string[]> = {
    'Sildenafil': ['Isosorbide Mononitrate', 'Nitroglycerin'],
    'Warfarin': ['Aspirin', 'Ibuprofen', 'Naproxen'],
    'Simvastatin': ['Amiodarone', 'Diltiazem', 'Verapamil'],
    'Metformin': ['Iodinated Contrast'],
    'Lisnopril': ['Spironolactone', 'Potassium Supplements']
};

/**
 * Checks for Drug-Drug Interactions and Allergy conflicts.
 */
export function checkMedicationSafety(check: MedicationSafetyCheck): SafetyResult {
    const conflicts: string[] = [];
    let severity: 'INFO' | 'WARNING' | 'CRITICAL' = 'INFO';

    // 1. Allergy Check
    const normalizedMed = check.medication.toLowerCase();
    for (const allergy of check.allergies) {
        if (normalizedMed.includes(allergy.toLowerCase())) {
            conflicts.push(`ALLERGY CONFLICT: Patient is allergic to ${allergy}.`);
            severity = 'CRITICAL';
        }
    }

    // 2. Drug-Drug Interaction (DDI) Check
    // We check if the new medication interacts with any of the existing ones
    const interactions = DDI_MAP[check.medication] || [];
    for (const existing of check.existingMedications) {
        if (interactions.includes(existing)) {
            conflicts.push(`DDI CONFLICT: ${check.medication} interacts with ${existing}.`);
            if (severity !== 'CRITICAL') severity = 'WARNING';
        }
    }

    return {
        safe: conflicts.length === 0,
        conflicts,
        severity
    };
}
