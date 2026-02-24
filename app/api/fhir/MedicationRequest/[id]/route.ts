import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapToFHIRMedicationRequest } from "@/lib/fhir";

/**
 * GET /api/fhir/MedicationRequest/[id]
 * Retrieves a prescription record in FHIR R4 MedicationRequest format.
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const { data: prescription, error } = await supabase
            .from('prescriptions')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !prescription) {
            return NextResponse.json(
                {
                    resourceType: "OperationOutcome",
                    issue: [
                        {
                            severity: "error",
                            code: "not-found",
                            details: { text: `MedicationRequest with ID ${id} not found.` }
                        }
                    ]
                },
                { status: 404 }
            );
        }

        const fhirMedReq = mapToFHIRMedicationRequest(prescription);

        return NextResponse.json(fhirMedReq, {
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
