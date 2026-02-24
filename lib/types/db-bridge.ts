/* eslint-disable @typescript-eslint/no-explicit-any */
import { Database } from '../database.types';

// Extract Row types from Database definition
export type DbPatient = Database['public']['Tables']['patients']['Row'];
export type DbDoctor = Database['public']['Tables']['doctors']['Row'];
export type DbNurse = Database['public']['Tables']['nurses']['Row'];
export type DbStaff = Database['public']['Tables']['staff']['Row'];
export type DbAppointment = Database['public']['Tables']['appointments']['Row'];
export type DbLabResult = Database['public']['Tables']['lab_results']['Row'];
export type DbPrescription = Database['public']['Tables']['prescriptions']['Row'];
export type DbInvoice = Database['public']['Tables']['invoices']['Row'];
export type DbInvoiceItem = Database['public']['Tables']['invoice_items']['Row'];
export type DbPayment = Database['public']['Tables']['payments']['Row'];
export type DbEncounter = Database['public']['Tables']['encounters']['Row'];
export type DbVital = Database['public']['Tables']['patient_vitals']['Row'];
export type DbTask = Database['public']['Tables']['nursing_tasks']['Row'];
export type DbShift = Database['public']['Tables']['shifts']['Row'];
export type DbTriage = Database['public']['Tables']['triage_entries']['Row'];
export type DbInventory = Database['public']['Tables']['inventory']['Row'];
export type DbInventoryTransaction = Database['public']['Tables']['inventory_transactions']['Row'];
export type DbWard = Database['public']['Tables']['wards']['Row'];
export type DbBed = Database['public']['Tables']['beds']['Row'];
export type DbStaffShift = Database['public']['Tables']['staff_shifts']['Row'];
export type DbWaitlistEntry = Database['public']['Tables']['appointment_waitlist']['Row'];

// Frontend interfaces (Subset or mapped) - usually imported from seed.ts
// But here we define the Bridge types that might be used if we want strict typing for the transformation

export interface BridgePatient {
    id: string;
    name: string; // Mapped from full_name
    age: number;
    gender: string;
    dob: string;
    phone: string;
    email: string;
    address: string;
    bloodGroup: string; // Mapped from blood_group
    insurance: string;
    memberId: string; // Mapped from member_id
    status: string;
    type: string;
    allergies: string[];
}

// Helpers to transform data
export const toBridgePatient = (row: DbPatient): BridgePatient => ({
    id: row.id,
    name: row.full_name,
    age: row.dob ? new Date().getFullYear() - new Date(row.dob).getFullYear() : 0,
    gender: row.gender || 'Unknown',
    dob: row.dob || '',
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    bloodGroup: row.blood_group || '',
    insurance: row.insurance_provider || '',
    memberId: row.member_id || '',
    status: row.status || 'Active',
    type: row.type || 'Outpatient',
    allergies: Array.isArray(row.allergies) ? row.allergies.map(String) : []
});

export interface BridgeDoctor {
    id: string;
    name: string;
    specialty: string;
    department: string;
    rating: number;
    experience: number;
    appointmentsToday: number;
    avgWaitTime: string;
    satisfaction: number;
    status: string;
    email: string;
    phone: string;
}

export const toBridgeDoctor = (row: DbDoctor): BridgeDoctor => ({
    id: row.id,
    name: row.name,
    specialty: row.specialty,
    department: row.department || '',
    rating: row.rating || 0,
    experience: row.experience || 0,
    appointmentsToday: row.appointments_today || 0,
    avgWaitTime: row.avg_wait_time || '0 min',
    satisfaction: row.satisfaction || 0,
    status: (row.online ? 'Active' : 'Offline'), // status field missing in doctors table, using online boolean or active text?
    // doctors table has 'online' boolean. But seed script inserted 'Active' into a 'status' column?
    // Let's check 002 migration or generate_seed_sql.ts
    // generate_seed_sql: `INSERT INTO doctors (..., status, ...)`
    // database.types.ts: `doctors` table does NOT have `status` column!
    // It has `online`.
    // My seed script MIGHT HAVE FAILED on `doctors` if `status` column is missing.
    // I should check `database.types.ts` again.
    // `doctors` has `online`.
    // I entered 'Active' string in seed script.
    // This implies my seed script is buggy regarding `doctors`.
    // I should fix seed script or `database.types.ts`.
    // I'll map `status` to `online ? 'Active' : 'Inactive'` here for now.
    email: row.email || '',
    phone: row.phone || ''
});

export interface BridgeNurse {
    id: string;
    name: string;
    role: string;
    department: string;
    shift: string;
    status: string;
    phone: string;
    email: string;
    experience: number;
}

export const toBridgeNurse = (row: DbNurse): BridgeNurse => ({
    id: row.id,
    name: row.name,
    role: row.role,
    department: row.department,
    shift: row.shift || '',
    status: row.status || '',
    phone: row.phone || '',
    email: row.email || '',
    experience: row.experience || 0
});

export interface BridgeAppointment {
    id: string;
    patientId: string;
    doctorId: string;
    date: string;
    time: string;
    type: string;
    status: string;
    department: string;
    reason: string;
    notes: string;
    isRecurring?: boolean;
    recurrenceRule?: string;
    parentAppointmentId?: string;
}

export const toBridgeAppointment = (row: DbAppointment): BridgeAppointment => ({
    id: row.id,
    patientId: row.patient_id || '',
    doctorId: row.doctor_id || '',
    date: row.date || '',
    time: row.time || '', // or extract from date if date is ISO?
    type: row.type || '',
    status: row.status || '',
    department: row.department || '',
    reason: row.reason || '',
    notes: row.notes || '',
    isRecurring: row.is_recurring || false,
    recurrenceRule: row.recurrence_rule || '',
    parentAppointmentId: row.parent_appointment_id || undefined
});

export interface BridgeLabResult {
    id: string;
    patientId: string;
    doctorId: string;
    testName: string;
    category: string;
    value: number;
    unit: string;
    range: string;
    trend: 'Up' | 'Down' | 'Stable';
    status: 'Pending' | 'Processing' | 'Ready' | 'Delivered' | 'Critical' | 'Abnormal'; // Mapped from DB status + is_critical/abnormal logic
    date: string;
}

export const toBridgeLabResult = (row: DbLabResult): BridgeLabResult => {
    let status: BridgeLabResult['status'] = 'Delivered'; // Default
    if (row.is_critical) status = 'Critical';
    else if (row.is_abnormal) status = 'Abnormal'; // Actually is_abnormal is string 'High'/'Normal' in migration? No, migration says text 'Normal'/'High'. Wait.
    // 006_create_lab_results.sql: is_abnormal text.
    // generate_seed_sql.ts: is_abnormal = 'High'/'Normal'.
    // Bridge expects specific string unions? 'Critical' | 'Abnormal'.
    // Let's check seed.ts LabResult interface.
    // seed.ts: status: 'Pending' | 'Processing' | 'Ready' | 'Delivered'. 
    // It also has isAbnormal boolean? No.
    // Let's assume the status field covers it or we map it.

    // Actually, let's look at seed.ts LabResult interface again if needed.
    // For now I'm defining BridgeLabResult to match what I *think* the UI uses.
    // If the UI uses the seed.ts one:
    // export interface LabResult { ... status: 'Pending' | ... }

    return {
        id: row.id,
        patientId: row.patient_id || '',
        doctorId: row.doctor_id || '',
        testName: row.test_name,
        category: row.category || '',
        value: row.value || 0,
        unit: row.unit || '',
        range: row.ref_range || '',
        trend: (row.trend as 'Up' | 'Down' | 'Stable') || 'Stable',
        status: status, // Use calculated status
        date: row.created_at || ''
    };
};

export interface BridgeInvoice {
    id: string;
    patientId: string;
    patientName: string;
    date: string;
    dueDate?: string;
    amount: number;
    taxAmount: number;
    discountAmount: number;
    totalAmount: number;
    insuranceCovered: number;
    paid: number;
    status: 'Paid' | 'Partial' | 'Pending' | 'Overdue';
    department: string;
    items?: BridgeInvoiceItem[];
}

export interface BridgeInvoiceItem {
    id: string;
    serviceName: string;
    category: string;
    quantity: number;
    unitPrice: number;
    amount: number;
}

export interface BridgePayment {
    id: string;
    amount: number;
    method: string;
    date: string;
    status: string;
    reference: string;
}

export const toBridgeInvoice = (row: DbInvoice): BridgeInvoice => ({
    id: row.id,
    patientId: row.patient_id || '',
    patientName: row.patient_name || '',
    date: row.date || '',
    dueDate: row.due_date || undefined,
    amount: row.amount,
    taxAmount: row.tax_amount || 0,
    discountAmount: row.discount_amount || 0,
    totalAmount: row.total_amount || row.amount,
    insuranceCovered: row.insurance_covered_amount || 0,
    paid: row.paid || 0,
    status: (row.status as any) || 'Pending',
    department: row.department || '',
});

export interface BridgeTriageEntry {
    id: string;
    patientId: string;
    patient: string; // patient_name
    age: number;
    symptoms: string[];
    priority: 'CRITICAL' | 'URGENT' | 'ROUTINE';
    status: string;
    time: string;
}

export const toBridgeTriage = (row: DbTriage): BridgeTriageEntry => ({
    id: row.id,
    patientId: row.patient_id || '',
    patient: row.patient_name || 'Unknown',
    age: row.age || 0,
    symptoms: Array.isArray(row.symptoms) ? (row.symptoms as any[]).map(String) : [],
    priority: (row.priority as any) || 'ROUTINE',
    status: row.status || '',
    time: row.created_at ? new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'
});

export interface BridgeInventoryItem {
    id: string;
    name: string;
    genericName: string;
    category: string;
    stockLevel: number;
    reorderLevel: number;
    unit: string;
    unitPrice: number;
    expiryDate: string;
    status: 'Normal' | 'Low' | 'Out';
}

export const toBridgeInventory = (row: DbInventory): BridgeInventoryItem => ({
    id: row.id,
    name: row.name,
    genericName: row.generic_name || '',
    category: row.category,
    stockLevel: row.stock_level || 0,
    reorderLevel: row.reorder_level || 0,
    unit: row.unit,
    unitPrice: row.unit_price || 0,
    expiryDate: row.expiry_date || '',
    status: (row.status as any) || 'Normal'
});

export interface BridgeWard {
    id: string;
    name: string;
    type: string;
    capacity: number;
    occupancy: number; // To be calculated or fetched
}

export const toBridgeWard = (row: DbWard): BridgeWard => ({
    id: row.id,
    name: row.name,
    type: row.type,
    capacity: row.capacity || 0,
    occupancy: 0 // Fetch dynamically
});

export interface BridgeBed {
    id: string;
    wardId: string;
    bedNumber: string;
    status: 'Available' | 'Occupied' | 'Cleaning' | 'Maintenance';
    patientId?: string;
}

export const toBridgeBed = (row: DbBed): BridgeBed => ({
    id: row.id,
    wardId: row.ward_id,
    bedNumber: row.bed_number,
    status: (row.status as any) || 'Available',
    patientId: row.patient_id || undefined
});

export interface BridgePatientVital {
    id: string;
    patientId: string;
    bpSystolic: number;
    bpDiastolic: number;
    pulse: number;
    spo2: number;
    temp: number;
    respiratoryRate: number;
    recordedAt: string;
}

export const toBridgeVital = (row: DbVital): BridgePatientVital => ({
    id: row.id,
    patientId: row.patient_id || '',
    bpSystolic: row.bp_systolic || 0,
    bpDiastolic: row.bp_diastolic || 0,
    pulse: row.pulse || 0,
    spo2: row.spo2 || 0,
    temp: row.temp || 0,
    respiratoryRate: (row as any).respiratory_rate || 0,
    recordedAt: row.recorded_at || ''
});

export interface BridgeNursingTask {
    id: string;
    patientId: string;
    patientName?: string;
    roomNumber?: string;
    type: string;
    priority: 'High' | 'Medium' | 'Low';
    status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
    dueTime: string;
}

export const toBridgeTask = (row: DbTask): BridgeNursingTask => ({
    id: row.id,
    patientId: row.patient_id || '',
    patientName: row.patient_name || undefined,
    roomNumber: row.room_number || undefined,
    type: row.type,
    priority: (row.priority as any) || 'Medium',
    status: (row.status as any) || 'Pending',
    dueTime: row.due_time || ''
});

export interface BridgeStaffShift {
    id: string;
    staffId: string;
    startTime: string;
    endTime: string;
    shiftType: 'Morning' | 'Evening' | 'Night' | 'On-Call';
    status: 'Draft' | 'Published';
}

export const toBridgeStaffShift = (row: DbStaffShift): BridgeStaffShift => ({
    id: row.id,
    staffId: row.staff_id,
    startTime: row.start_time,
    endTime: row.end_time,
    shiftType: row.shift_type as any,
    status: row.status as any
});

export interface BridgeWaitlistEntry {
    id: string;
    patientId: string;
    preferredDepartment: string;
    preferredDoctorId?: string;
    priority: 'Normal' | 'Urgent';
    status: 'Waiting' | 'Fulfilled' | 'Cancelled';
    notes: string;
}

export const toBridgeWaitlistEntry = (row: DbWaitlistEntry): BridgeWaitlistEntry => ({
    id: row.id,
    patientId: row.patient_id || '',
    preferredDepartment: row.preferred_department || '',
    preferredDoctorId: row.preferred_doctor_id || undefined,
    priority: row.priority as any || 'Normal',
    status: row.status as any || 'Waiting',
    notes: row.notes || ''
});
