/**
 * HL7 Ingest API
 * Receives raw HL7 v2 messages from external gateways/LIS.
 */

import { NextRequest, NextResponse } from "next/server";
import { parseHL7v2, routeHL7Message } from "@/lib/fhir/engine";

export async function POST(req: NextRequest) {
    try {
        const rawHL7 = await req.text();

        if (!rawHL7 || rawHL7.trim().length === 0) {
            return NextResponse.json({ error: "Empty HL7 message" }, { status: 400 });
        }

        // 1. Parse the legacy message
        const parsed = parseHL7v2(rawHL7);

        // 2. Route to Kognith internal system
        const result = await routeHL7Message(parsed);

        if (!result.success) {
            return NextResponse.json({
                error: result.error,
                message: "HL7 Parsing failed"
            }, { status: 422 });
        }

        return NextResponse.json({
            success: true,
            message: "HL7 Message processed successfully",
            records_inserted: result.count,
            target_patient: result.patient_id,
            ews: result.ews
        }, { status: 201 });

    } catch (err: any) {
        console.error("Critical error in HL7 ingest:", err);
        return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
    }
}
