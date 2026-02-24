/**
 * Kognith PACS Integration Layer
 * Simulates a DICOM PACS Query/Retrieve service.
 */

import { supabase } from "@/lib/supabase";

export interface DICOMStudyMetadata {
    id: string;
    patient_id: string;
    study_instance_uid: string;
    accession_number: string;
    modality: string;
    description: string;
    study_date: string;
    storage_path: string;
}

/**
 * Query PACS for a patient's imaging studies
 */
export async function queryPACS(query: { patient_id?: string; accession_number?: string }) {
    let request = supabase.from('dicom_studies').select('*');

    if (query.patient_id) {
        request = request.eq('patient_id', query.patient_id);
    }

    if (query.accession_number) {
        request = request.eq('accession_number', query.accession_number);
    }

    const { data, error } = await request.order('study_date', { ascending: false });

    if (error) {
        console.error("PACS Query failed:", error);
        throw new Error("Unable to query PACS database");
    }

    return data as DICOMStudyMetadata[];
}

/**
 * Simulates a DICOM C-STORE operation (Storing a new study into the PACS)
 */
export async function storeToPACS(study: Omit<DICOMStudyMetadata, 'id' | 'study_date' | 'hospital_id'>) {
    const { data, error } = await supabase
        .from('dicom_studies')
        // @ts-ignore
        .insert({
            ...study,
            study_date: new Date().toISOString().split('T')[0]
        })
        .select()
        .single();

    if (error) {
        console.error("PACS Store failed:", error);
        throw new Error("Unable to store metadata in PACS");
    }

    return data;
}

/**
 * Resolves a DICOM image WADO (Web Access to DICOM Objects) URL
 * In a real PACS, this would be a full WADO-RS URL.
 * Here we return a path to our Supabase storage or a mock sample.
 */
export function getWadoUrl(storagePath: string): string {
    // If it's a relative path, assume it's in our standard 'dicom' bucket
    if (!storagePath.startsWith('http')) {
        return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/dicom/${storagePath}`;
    }
    return storagePath;
}
