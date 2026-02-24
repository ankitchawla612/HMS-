import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapToFHIRObservation } from "@/lib/fhir";

/**
 * GET /api/fhir/Observation/[id]
 * Retrieves a vital sign record in FHIR R4 Observation format.
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const { data: vital, error } = await supabase
            .from('patient_vitals')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !vital) {
            return NextResponse.json(
                {
                    resourceType: "OperationOutcome",
                    issue: [
                        {
                            severity: "error",
                            code: "not-found",
                            details: { text: `Observation with ID ${id} not found.` }
                        }
                    ]
                },
                { status: 404 }
            );
        }

        const fhirObservation = mapToFHIRObservation(vital);

        return NextResponse.json(fhirObservation, {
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
