/**
 * FHIR (Fast Healthcare Interoperability Resources) Utilities
 * Maps Kognith internal database models to FHIR R4 resources.
 */

export interface FHIRPatient {
    resourceType: "Patient";
    id: string;
    identifier: Array<{
        system?: string;
        value: string;
    }>;
    name: Array<{
        use: string;
        text: string;
        family?: string;
        given?: string[];
    }>;
    telecom?: Array<{
        system: string;
        value: string;
        use: string;
    }>;
    gender: "male" | "female" | "other" | "unknown";
    birthDate?: string;
    address?: Array<{
        line: string[];
        city?: string;
        state?: string;
        postalCode?: string;
        country?: string;
    }>;
    active: boolean;
}

export interface FHIREncounter {
    resourceType: "Encounter";
    id: string;
    status: "planned" | "arrived" | "triaged" | "in-progress" | "onleave" | "finished" | "cancelled" | "entered-in-error" | "unknown";
    class: {
        system: string;
        code: string;
        display?: string;
    };
    subject: {
        reference: string;
    };
    period?: {
        start: string;
        end?: string;
    };
    reasonCode?: Array<{
        text: string;
    }>;
}

export interface FHIRObservation {
    resourceType: "Observation";
    id: string;
    status: "final" | "preliminary";
    category: Array<{
        coding: Array<{
            system: string;
            code: string;
            display?: string;
        }>;
    }>;
    code: {
        coding: Array<{
            system: string;
            code: string;
            display?: string;
        }>;
        text: string;
    };
    subject: {
        reference: string;
    };
    effectiveDateTime: string;
    valueQuantity?: {
        value: number;
        unit: string;
        system: string;
        code: string;
    };
    component?: Array<{
        code: {
            coding: Array<{
                system: string;
                code: string;
                display?: string;
            }>;
            text: string;
        };
        valueQuantity: {
            value: number;
            unit: string;
            system: string;
            code: string;
        };
    }>;
}

export interface FHIRMedicationRequest {
    resourceType: "MedicationRequest";
    id: string;
    status: "active" | "completed" | "cancelled" | "stopped" | "on-hold";
    intent: "order";
    medicationCodeableConcept: {
        text: string;
    };
    subject: {
        reference: string;
    };
    authoredOn?: string;
    requester?: {
        display: string;
    };
    dosageInstruction?: Array<{
        text: string;
    }>;
}

export interface FHIRDiagnosticReport {
    resourceType: "DiagnosticReport";
    id: string;
    status: "final" | "partial" | "preliminary";
    category: Array<{
        coding: Array<{
            system: string;
            code: string;
            display?: string;
        }>;
    }>;
    code: {
        text: string;
    };
    subject: {
        reference: string;
    };
    effectiveDateTime: string;
    issued?: string;
    result?: Array<{
        display: string;
    }>;
    conclusion?: string;
}

/**
 * Maps a Supabase patient record to a FHIR Patient resource
 */
export function mapToFHIRPatient(dbPatient: any): FHIRPatient {
    return {
        resourceType: "Patient",
        id: dbPatient.id,
        identifier: [
            {
                system: "https://kognith.com/identifiers/patient",
                value: dbPatient.id
            }
        ],
        active: dbPatient.status !== "Inactive",
        name: [
            {
                use: "official",
                text: dbPatient.full_name,
            }
        ],
        telecom: dbPatient.phone ? [
            {
                system: "phone",
                value: dbPatient.phone,
                use: "mobile"
            }
        ] : [],
        gender: mapGenderToFHIR(dbPatient.gender),
        birthDate: dbPatient.dob,
        address: dbPatient.address ? [
            {
                line: [dbPatient.address],
                // We don't have separate fields for city/state in current schema
            }
        ] : []
    };
}

/**
 * Maps a Supabase appointment/encounter to a FHIR Encounter resource
 */
export function mapToFHIREncounter(dbEncounter: any): FHIREncounter {
    return {
        resourceType: "Encounter",
        id: dbEncounter.id,
        status: mapStatusToFHIR(dbEncounter.status),
        class: {
            system: "http://terminology.hl7.org/CodeSystem/v3-ActCode",
            code: "AMB", // Ambulatory for now
            display: "ambulatory"
        },
        subject: {
            reference: `Patient/${dbEncounter.patient_id}`
        },
        period: {
            start: dbEncounter.date || dbEncounter.created_at,
        }
    };
}

/**
 * Maps a vital signs record to a FHIR Observation resource
 * Supports composite BP or single metrics (Pulse, SpO2, Temp)
 */
export function mapToFHIRObservation(dbVital: any): FHIRObservation {
    const resource: FHIRObservation = {
        resourceType: "Observation",
        id: dbVital.id,
        status: "final",
        category: [{
            coding: [{
                system: "http://terminology.hl7.org/CodeSystem/observation-category",
                code: "vital-signs",
                display: "Vital Signs"
            }]
        }],
        code: {
            coding: [],
            text: "Vital Signs"
        },
        subject: {
            reference: `Patient/${dbVital.patient_id}`
        },
        effectiveDateTime: dbVital.recorded_at
    };

    // If it's a BP record (composite)
    if (dbVital.bp_systolic && dbVital.bp_diastolic) {
        resource.code = {
            coding: [{
                system: "http://loinc.org",
                code: "85354-9",
                display: "Blood pressure panel with all children optional"
            }],
            text: "Blood Pressure"
        };
        resource.component = [
            {
                code: {
                    coding: [{ system: "http://loinc.org", code: "8480-6", display: "Systolic blood pressure" }],
                    text: "Systolic"
                },
                valueQuantity: { value: dbVital.bp_systolic, unit: "mmHg", system: "http://unitsofmeasure.org", code: "mm[Hg]" }
            },
            {
                code: {
                    coding: [{ system: "http://loinc.org", code: "8462-4", display: "Diastolic blood pressure" }],
                    text: "Diastolic"
                },
                valueQuantity: { value: dbVital.bp_diastolic, unit: "mmHg", system: "http://unitsofmeasure.org", code: "mm[Hg]" }
            }
        ];
    } else if (dbVital.pulse) {
        resource.code = { coding: [{ system: "http://loinc.org", code: "8867-4", display: "Heart rate" }], text: "Heart Rate" };
        resource.valueQuantity = { value: dbVital.pulse, unit: "bpm", system: "http://unitsofmeasure.org", code: "{beats}/min" };
    } else if (dbVital.spo2) {
        resource.code = { coding: [{ system: "http://loinc.org", code: "2708-6", display: "Oxygen saturation in Arterial blood" }], text: "SpO2" };
        resource.valueQuantity = { value: dbVital.spo2, unit: "%", system: "http://unitsofmeasure.org", code: "%" };
    } else if (dbVital.temp) {
        resource.code = { coding: [{ system: "http://loinc.org", code: "8310-5", display: "Body temperature" }], text: "Temperature" };
        resource.valueQuantity = { value: dbVital.temp, unit: "°C", system: "http://unitsofmeasure.org", code: "Cel" };
    }

    return resource;
}

/**
 * Maps a prescription/medication to a FHIR MedicationRequest resource
 */
export function mapToFHIRMedicationRequest(dbMed: any): FHIRMedicationRequest {
    return {
        resourceType: "MedicationRequest",
        id: dbMed.id,
        status: dbMed.status === "Active" ? "active" : "completed",
        intent: "order",
        medicationCodeableConcept: {
            text: dbMed.medication || dbMed.item_name
        },
        subject: {
            reference: `Patient/${dbMed.patient_id}`
        },
        authoredOn: dbMed.created_at,
        requester: {
            display: dbMed.prescribing_provider || dbMed.ordered_by || "Unknown Provider"
        },
        dosageInstruction: [
            {
                text: `${dbMed.dosage} ${dbMed.frequency} ${dbMed.route || ""}`.trim()
            }
        ]
    };
}

/**
 * Maps a lab result to a FHIR DiagnosticReport resource
 */
export function mapToFHIRDiagnosticReport(dbLab: any): FHIRDiagnosticReport {
    return {
        resourceType: "DiagnosticReport",
        id: dbLab.id,
        status: dbLab.status === "Final" ? "final" : "preliminary",
        category: [{
            coding: [{
                system: "http://terminology.hl7.org/CodeSystem/v2-0074",
                code: "LAB",
                display: "Laboratory"
            }]
        }],
        code: {
            text: dbLab.test_name || "Diagnostic Report"
        },
        subject: {
            reference: `Patient/${dbLab.patient_id}`
        },
        effectiveDateTime: dbLab.collected_at || dbLab.created_at,
        issued: dbLab.reported_at,
        conclusion: dbLab.interpretation || dbLab.result_summary
    };
}

function mapGenderToFHIR(gender: string): "male" | "female" | "other" | "unknown" {
    const g = gender?.toLowerCase();
    if (g === "male" || g === "m") return "male";
    if (g === "female" || g === "f") return "female";
    if (g === "other") return "other";
    return "unknown";
}

function mapStatusToFHIR(status: string): any {
    const s = status?.toLowerCase();
    switch (s) {
        case 'scheduled':
        case 'confirmed': return 'planned';
        case 'arrived':
        case 'checked-in': return 'arrived';
        case 'in-progress':
        case 'admitted': return 'in-progress';
        case 'completed':
        case 'discharged': return 'finished';
        case 'cancelled': return 'cancelled';
        default: return 'unknown';
    }
}
