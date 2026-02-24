import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapToFHIREncounter } from "@/lib/fhir";

/**
 * GET /api/fhir/Encounter/[id]
 * Retrieves an encounter record in FHIR R4 format.
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        // We first check the appointments table (standard for OPD)
        let { data: encounterData, error } = await supabase
            .from('appointments')
            .select('*')
            .eq('id', id)
            .single();

        let encounter: any = encounterData;

        // If not found in appointments, check encounters table (standard for IPD/Emergency)
        if (error || !encounter) {
            const { data: enc, error: encError } = await supabase
                .from('encounters')
                .select('*')
                .eq('id', id)
                .single();

            encounter = enc;
            error = encError;
        }

        if (error || !encounter) {
            return NextResponse.json(
                {
                    resourceType: "OperationOutcome",
                    issue: [
                        {
                            severity: "error",
                            code: "not-found",
                            details: { text: `Encounter with ID ${id} not found.` }
                        }
                    ]
                },
                { status: 404 }
            );
        }

        const fhirEncounter = mapToFHIREncounter(encounter);

        return NextResponse.json(fhirEncounter, {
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
