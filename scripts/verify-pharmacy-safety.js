/**
 * Pharmacy Guardrails Verification Script
 */

const { checkMedicationSafety } = require('./lib/pharmacy/guardrails');

function testSafety() {
    console.log("--- Testing Pharmacy Safety Guardrails ---");

    // Case 1: Safe order
    const case1 = checkMedicationSafety({
        patientId: 'p1',
        medication: 'Amoxicillin',
        existingMedications: ['Paracetamol'],
        allergies: ['Peanuts']
    });
    console.log("Case 1 (Amoxicillin):", case1.safe ? "✅ SAFE" : "❌ CONFLICT", case1.conflicts);

    // Case 2: Allergy Conflict
    const case2 = checkMedicationSafety({
        patientId: 'p1',
        medication: 'Aspirin',
        existingMedications: ['Lantus'],
        allergies: ['Aspirin', 'Penicillin']
    });
    console.log("Case 2 (Aspirin Allergy):", case2.safe ? "✅ SAFE" : "❌ CONFLICT", case2.conflicts);

    // Case 3: DDI Conflict
    const case3 = checkMedicationSafety({
        patientId: 'p1',
        medication: 'Sildenafil',
        existingMedications: ['Nitroglycerin'],
        allergies: []
    });
    console.log("Case 3 (Sildenafil + Nitroglycerin):", case3.safe ? "✅ SAFE" : "❌ CONFLICT", case3.conflicts);
}

// Since the lib is likely ESM and this might be run via node directly, 
// I'll wrap it in a try-catch for the import or just use commonjs for the script if it works.
// Actually lib is likely TS/ESM. I'll use a hack or just assume I can run it if I transpile.
// Better: implement the test in a way that works with the environment.
testSafety();
