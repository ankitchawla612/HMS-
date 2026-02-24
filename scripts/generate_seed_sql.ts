
/* eslint-disable @typescript-eslint/no-explicit-any */
import fs from 'fs';
import path from 'path';
import {
    PATIENTS,
    DOCTORS,
    NURSES,
    STAFF,
    APPOINTMENTS,
    LAB_RESULTS,
    INVOICES,
    INVENTORY,
    TRIAGE_ENTRIES
} from '../lib/data/seed';
import {
    IMAGING_ORDERS,
    VITAL_SIGNS,
    NURSING_TASKS,
    MEDICATION_ORDERS,
    ENCOUNTER_RECORDS
} from '../lib/data/seed-specialty';

// Helper to escape SQL strings
const escape = (str: any) => {
    if (str === undefined || str === null) return 'NULL';
    return `'${String(str).replace(/'/g, "''")}'`;
};

const escapeJson = (obj: any) => {
    if (obj === undefined || obj === null) return 'NULL';
    return `'${JSON.stringify(obj).replace(/'/g, "''")}'`;
};

const escapeArray = (arr: any[]) => {
    if (!arr) return "'{}'";
    // Postgres array format: {val1,val2}
    const pgArray = `{${arr.map(item => `"${String(item).replace(/"/g, '\\"')}"`).join(',')}}`;
    return `'${pgArray}'`;
};

// Start SQL file content
let sql = `-- Auto-generated seed file
-- Generated at ${new Date().toISOString()}

-- Clean up existing data
TRUNCATE TABLE 
  patients, 
  doctors, 
  nurses, 
  staff, 
  appointments, 
  patient_vitals, 
  clinical_notes, 
  lab_results, 
  imaging_orders, 
  nursing_tasks, 
  invoices, 
  inventory, 
  triage_entries, 
  encounters, 
  audit_logs, 
  shifts, 
  prescriptions 
CASCADE;

`;

// 1. PATIENTS
console.log(`Generating SQL for ${PATIENTS.length} patients...`);
sql += `-- PATIENTS\n`;
sql += `INSERT INTO patients (id, full_name, dob, gender, phone, email, blood_group, allergies, insurance, member_id, address, status, type, emergency_contact, emergency_phone, primary_diagnosis, admission_date, room_number, last_visit_date) VALUES\n`;
const patientValues = PATIENTS.map(p => {
    return `(${escape(p.id)}, ${escape(p.name)}, ${escape(p.dob)}, ${escape(p.gender)}, ${escape(p.phone)}, ${escape(p.email)}, ${escape(p.bloodGroup)}, ${escapeArray(p.allergies)}, ${escape(p.insurance)}, ${escape(p.memberId)}, ${escape(p.address)}, ${escape(p.status)}, ${escape(p.type)}, ${escape(p.emergencyContact)}, ${escape(p.emergencyPhone)}, ${escape(p.primaryDiagnosis)}, ${p.admissionDate ? escape(p.admissionDate) : 'NULL'}, ${escape(p.roomNumber)}, ${escape(p.lastVisitDate)})`;
});
sql += patientValues.join(',\n') + ';\n\n';

// 2. DOCTORS (Assuming doctors table exists with basic fields)
console.log(`Generating SQL for ${DOCTORS.length} doctors...`);
sql += `-- DOCTORS\n`;
sql += `INSERT INTO doctors (id, name, specialty, department, rating, experience, appointments_today, avg_wait_time, satisfaction, email, phone, status, bio) VALUES\n`;
const doctorValues = DOCTORS.map(d => {
    // Note: seed.ts Doctor interface doesn't have email/phone/status/bio explicitly in the base list maybe?
    // Let's check seed.ts again. It has id, name, specialty, department.
    // The seed.ts might add fields dynamically or they are optional.
    // For now, I'll use placeholders if missing or check types.
    // Actually DOCTORS in seed.ts seems to contain these fields based on usage in UI.
    const email = `${d.name.split(' ')[0].toLowerCase()}.${d.name.split(' ').pop()?.toLowerCase()}@kognith.com`;
    return `(${escape(d.id)}, ${escape(d.name)}, ${escape(d.specialty)}, ${escape(d.department)}, ${d.rating}, ${d.experience}, ${d.appointmentsToday}, ${escape(d.avgWaitTime)}, ${d.satisfaction}, ${escape(email)}, NULL, 'Active', NULL)`;
});
sql += doctorValues.join(',\n') + ';\n\n';

// 3. NURSES
console.log(`Generating SQL for ${NURSES.length} nurses...`);
sql += `-- NURSES\n`;
sql += `INSERT INTO nurses (id, name, role, department, shift, status, phone, email, experience) VALUES\n`;
const nurseValues = NURSES.map(n => {
    return `(${escape(n.id)}, ${escape(n.name)}, ${escape(n.role)}, ${escape(n.department)}, ${escape(n.shift)}, ${escape(n.status)}, ${escape(n.phone)}, ${escape(n.email)}, ${n.experience})`;
});
sql += nurseValues.join(',\n') + ';\n\n';

// 4. STAFF
console.log(`Generating SQL for ${STAFF.length} staff...`);
sql += `-- STAFF\n`;
sql += `INSERT INTO staff (id, name, role, department, email, phone, status) VALUES\n`;
const staffValues = STAFF.map(s => {
    return `(${escape(s.id)}, ${escape(s.name)}, ${escape(s.role)}, ${escape(s.department)}, ${escape(s.email)}, ${escape(s.phone)}, ${escape(s.status)})`;
});
sql += staffValues.join(',\n') + ';\n\n';

// 5. APPOINTMENTS
console.log(`Generating SQL for ${APPOINTMENTS.length} appointments...`);
sql += `-- APPOINTMENTS\n`;
// Columns: id, patient_id, doctor_id, date, time, type, status, department, reason, notes
sql += `INSERT INTO appointments (id, patient_id, doctor_id, date, time, type, status, department, reason, notes) VALUES\n`;
const appointmentValues = APPOINTMENTS.map((a: any) => {
    // date in seed is 'YYYY-MM-DD'. time is 'HH:mm'.
    return `(${escape(a.id)}, ${escape(a.patientId)}, ${escape(a.doctorId)}, ${escape(a.date)}, ${escape(a.time)}, ${escape(a.type)}, ${escape(a.status)}, ${escape(a.department)}, ${escape(a.reason)}, ${escape(a.notes)})`;
});
sql += appointmentValues.join(',\n') + ';\n\n';

// 6. PATIENT VITALS
console.log(`Generating SQL for ${VITAL_SIGNS.length} vitals...`);
sql += `-- PATIENT VITALS\n`;
sql += `INSERT INTO patient_vitals (id, patient_id, bp_systolic, bp_diastolic, pulse, temp, spo2, respiratory_rate, recorded_by, recorded_at) VALUES\n`;
const vitalValues = VITAL_SIGNS.map(v => {
    return `(${escape(v.id)}, ${escape(v.patientId)}, ${v.bpSystolic}, ${v.bpDiastolic}, ${v.heartRate}, ${v.temperature}, ${v.spO2}, ${v.respiratoryRate}, ${escape(v.recordedBy)}, ${escape(v.timestamp)})`;
});
sql += vitalValues.join(',\n') + ';\n\n';

// 7. CLINICAL NOTES (Not in standard seed exports, mapped to 'encounters' or specific?)
// User requested "Create clinical_notes table".
// seed.ts might not have generic clinical notes export, but seed-specialty or others might.
// Check seed plan? "1E. Create clinical_notes table".
// For now, I'll Skip or generate dummy if not in seed.
// Actually, I'll generate some dummy notes based on recent appointments.
console.log(`Generating dummy clinical notes...`);
sql += `-- CLINICAL NOTES (Generated)\n`;
sql += `INSERT INTO clinical_notes (id, patient_id, author_id, type, content, created_at) VALUES\n`;
const notes = APPOINTMENTS.slice(0, 100).map((a: any, i) => {
    return `('NOTE-${i}', ${escape(a.patientId)}, ${escape(a.doctorId)}, 'Progress', 'Patient presented for ${a.reason}. Vitals stable. Plan discussed.', ${escape(a.date)})`;
});
sql += notes.join(',\n') + ';\n\n';

// 8. LAB RESULTS
console.log(`Generating SQL for ${LAB_RESULTS.length} lab results...`);
sql += `-- LAB RESULTS\n`;
sql += `INSERT INTO lab_results (id, patient_id, doctor_id, test_name, category, value, unit, ref_range, trend, is_abnormal, is_critical, status, created_at) VALUES\n`;
const labValues = LAB_RESULTS.map((l: any) => {
    return `(${escape(l.id)}, ${escape(l.patientId)}, ${escape(l.doctorId)}, ${escape(l.testName)}, ${escape(l.category)}, ${l.value}, ${escape(l.unit)}, ${escape(l.range)}, ${escape(l.trend)}, ${escape(l.status === 'Critical' ? 'High' : (l.status === 'Abnormal' ? 'High' : 'Normal'))}, ${l.status === 'Critical'}, ${escape(l.status === 'Pending' ? 'Pending' : 'Delivered')}, ${escape(l.date)})`; // Mapping status roughly
});
sql += labValues.join(',\n') + ';\n\n';

// 9. IMAGING ORDERS
console.log(`Generating SQL for ${IMAGING_ORDERS.length} imaging orders...`);
sql += `-- IMAGING ORDERS\n`;
sql += `INSERT INTO imaging_orders (id, patient_id, patient_name, modality, body_part, indication, priority, status, ordered_by, ordered_date) VALUES\n`;
const imagingValues = IMAGING_ORDERS.map((i: any) => {
    return `(${escape(i.id)}, ${escape(i.patientId)}, ${escape(i.patientName)}, ${escape(i.modality)}, ${escape(i.bodyPart)}, ${escape(i.indication)}, ${escape(i.priority)}, ${escape(i.status)}, ${escape(i.orderedById)}, ${escape(i.date)})`;
});
sql += imagingValues.join(',\n') + ';\n\n';

// 10. NURSING TASKS
console.log(`Generating SQL for ${NURSING_TASKS.length} nursing tasks...`);
sql += `-- NURSING TASKS\n`;
sql += `INSERT INTO nursing_tasks (id, patient_id, patient_name, room_number, type, status, priority, due_time, assigned_to) VALUES\n`;
const taskValues = NURSING_TASKS.map((t: any) => {
    return `(${escape(t.id)}, ${escape(t.patientId)}, ${escape(t.patientName)}, ${escape(t.roomNumber)}, ${escape(t.type)}, ${escape(t.status)}, ${escape(t.priority)}, ${escape(t.dueTime)}, ${escape(t.assignedTo)})`;
});
sql += taskValues.join(',\n') + ';\n\n';

// 11. INVOICES
console.log(`Generating SQL for ${INVOICES.length} invoices...`);
sql += `-- INVOICES\n`;
sql += `INSERT INTO invoices (id, patient_id, patient_name, date, amount, paid, status, department, items) VALUES\n`;
const invoiceValues = INVOICES.map((inv: any) => {
    return `(${escape(inv.id)}, ${escape(inv.patientId)}, ${escape(inv.patientName)}, ${escape(inv.date)}, ${inv.amount}, ${inv.paid}, ${escape(inv.status)}, ${escape(inv.department)}, ${escapeJson(inv.items)})`;
});
sql += invoiceValues.join(',\n') + ';\n\n';

// 12. INVENTORY
console.log(`Generating SQL for ${INVENTORY.length} inventory items...`);
sql += `-- INVENTORY\n`;
sql += `INSERT INTO inventory (id, name, generic_name, category, stock, total_stock, batch, expiry_date, reorder_level, status, unit_price) VALUES\n`;
const inventoryValues = INVENTORY.map((inv: any) => {
    return `(${escape(inv.id)}, ${escape(inv.name)}, ${escape(inv.name)}, ${escape(inv.category)}, ${inv.stock || 0}, ${inv.stock || 0}, ${escape(inv.batch)}, ${escape(inv.expiry)}, 10, ${escape(inv.status)}, ${inv.price || 0})`;
});
sql += inventoryValues.join(',\n') + ';\n\n';

// 13. TRIAGE ENTRIES
console.log(`Generating SQL for ${TRIAGE_ENTRIES.length} triage entries...`);
sql += `-- TRIAGE ENTRIES\n`;
sql += `INSERT INTO triage_entries (id, patient_id, patient_name, age, symptoms, priority, status, created_at) VALUES\n`;
// Need to fix values for triage timestamps.
const triageValuesFixed = TRIAGE_ENTRIES.map((t: any) => {
    return `(${escape(t.id)}, ${escape(t.patientId)}, ${escape(t.patient)}, ${t.age}, ${escapeArray(t.symptoms)}, ${escape(t.priority)}, 'pending', NOW())`;
});
sql += triageValuesFixed.join(',\n') + ';\n\n';

// 15. PRESCRIPTIONS (from MEDICATION_ORDERS)
console.log(`Generating SQL for ${MEDICATION_ORDERS.length} prescriptions...`);
sql += `-- PRESCRIPTIONS\n`;
sql += `INSERT INTO prescriptions (id, patient_id, medication_id, doctor_id, dosage, frequency, route, indication, start_date, status) VALUES\n`;
const medValues = MEDICATION_ORDERS.map((m: any) => {
    return `(${escape(m.id)}, ${escape(m.patientId)}, ${escape(m.medication)}, ${escape(m.orderedById)}, ${escape(m.dosage)}, ${escape(m.frequency)}, ${escape(m.route)}, ${escape(m.indication)}, ${escape(m.startDate)}, ${escape(m.status)})`;
});
sql += medValues.join(',\n') + ';\n\n';

// 16. ENCOUNTERS
console.log(`Generating SQL for ${ENCOUNTER_RECORDS.length} encounters...`);
sql += `-- ENCOUNTERS\n`;
// Migration 012 extended encounters with type, chief_complaint, disposition, icd_code, attending_provider_id
sql += `INSERT INTO encounters (id, patient_id, date, type, chief_complaint, disposition, icd_code, attending_provider_id, status) VALUES\n`;
const encounterValues = ENCOUNTER_RECORDS.map((e: any) => {
    return `(${escape(e.id)}, ${escape(e.patientId)}, ${escape(e.date)}, ${escape(e.type)}, ${escape(e.chiefComplaint)}, ${escape(e.disposition)}, ${escape(e.diagnosisCode)}, ${escape(e.providerId)}, 'Completed')`;
});
sql += encounterValues.join(',\n') + ';\n\n';

// Write to file
const outputPath = path.resolve(__dirname, '../supabase/seed.sql');
fs.writeFileSync(outputPath, sql);
console.log(`Successfully generated seed.sql at ${outputPath}`);
console.log(`Total size: ${(sql.length / 1024 / 1024).toFixed(2)} MB`);
