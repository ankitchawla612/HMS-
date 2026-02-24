/**
 * HL7 Loop Verification Script
 * Simulates an external LIS sending a Heart Rate update via HL7 v2.
 */

async function verifyHL7Loop() {
    console.log("--- Starting HL7 Routing Verification ---");

    // Sample Patient ID from our database (Raymond Nakamura)
    const patientId = "05c17746-763b-451a-8d2c-94f781baa757";

    const rawHL7 = [
        `MSH|^~\\&|LAB_SYSTEM|FACILITY|KOGNITH|HMS|20260222035800||ORU^R01|MSG00001|P|2.3`,
        `PID|||${patientId}||DOE^JOHN||19800101|M`,
        `OBX|1|NM|8867-4^Heart Rate^LN||78|bpm|||||F|||20260222035800`,
        `OBX|2|NM|2708-6^Oxygen Saturation^LN||98|%|||||F|||20260222035800`
    ].join('\r');

    try {
        console.log("Sending raw HL7 message to ingestion engine...");
        const response = await fetch('http://localhost:3000/api/hl7', {
            method: 'POST',
            body: rawHL7,
            headers: { 'Content-Type': 'text/plain' }
        });

        const data = await response.json();
        console.log("Response Status:", response.status);
        console.log("Response Data:", data);

        if (response.status === 201) {
            console.log("✅ HL7 Routing Succeeded!");
        } else {
            console.log("❌ HL7 Routing Failed with status:", response.status);
        }

    } catch (err) {
        console.error("❌ Fatal Error in Verification:", err.message);
    }
}

verifyHL7Loop();
