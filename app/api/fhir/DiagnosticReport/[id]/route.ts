import { NextRequest, NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { mapToFHIRDiagnosticReport } from "@/lib/fhir";

/**
 * GET /api/fhir/DiagnosticReport/[id]
 * Retrieves a lab result record in FHIR R4 DiagnosticReport format.
 */
export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    try {
        const { data: lab, error } = await supabase
            .from('lab_results')
            .select('*')
            .eq('id', id)
            .single();

        if (error || !lab) {
            return NextResponse.json(
                {
                    resourceType: "OperationOutcome",
                    issue: [
                        {
                            severity: "error",
                            code: "not-found",
                            details: { text: `DiagnosticReport with ID ${id} not found.` }
                        }
                    ]
                },
                { status: 404 }
            );
        }

        const fhirDiagReport = mapToFHIRDiagnosticReport(lab);

        return NextResponse.json(fhirDiagReport, {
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
