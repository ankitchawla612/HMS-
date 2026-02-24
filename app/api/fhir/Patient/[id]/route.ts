import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapToFHIRPatient } from "@/lib/fhir";

/**
 * GET /api/fhir/Patient/[id]
 * Retrieves a patient record in FHIR R4 format.
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const { data: patient, error } = await supabase
            .from('patients')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !patient) {
            return NextResponse.json(
                {
                    resourceType: "OperationOutcome",
                    issue: [
                        {
                            severity: "error",
                            code: "not-found",
                            details: { text: `Patient with ID ${id} not found.` }
                        }
                    ]
                },
                { status: 404 }
            );
        }

        const fhirPatient = mapToFHIRPatient(patient);

        return NextResponse.json(fhirPatient, {
            headers: {
                'Content-Type': 'application/fhir+json',
                'Access-Control-Allow-Origin': '*',
                'Access-Control-Allow-Methods': 'GET, OPTIONS',
            }
        });

    } catch (err: any) {
        return NextResponse.json(
            {
                resourceType: "OperationOutcome",
                issue: [
                    {
                        severity: "fatal",
                        code: "exception",
                        details: { text: err.message }
                    }
                ]
            },
            { status: 500 }
        );
    }
}
