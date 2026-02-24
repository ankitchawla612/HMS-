import { supabase } from '../supabase';
import { Role } from '@/lib/rbac';
import { logInfo } from '../logger';

// --- Types ---

export interface DeptViewEntry {
    id: string;
    patient: string;
    patientId: string;
    procedure: string;
    status: string;
    time: string;
    staff: string;
    staffId: string;
    [key: string]: any;
}

export interface DemoUser {
    id: string;
    name: string;
    role: Role;
    department: string;
    specialty?: string;
    assignedWard?: string;
    licensure?: string;
}

// --- Department Mapping ---

export const DEPT_KEY_TO_SEED: Record<string, string> = {
    'cardiology': 'cardiology',
    'neurology': 'neurology',
    'orthopedics': 'orthopedics',
    'pediatrics': 'pediatrics',
    'dermatology': 'dermatology',
    'internal_medicine': 'internal_medicine',
    'surgery': 'surgery',
    'emergency': 'emergency',
    'oncology': 'oncology',
    'gastroenterology': 'gastroenterology',
    'pulmonology': 'pulmonology',
    'nephrology': 'nephrology',
    'endocrinology': 'endocrinology',
    'ophthalmology': 'ophthalmology',
    'ent': 'ent',
    'psychiatry': 'psychiatry',
    'obstetrics': 'obstetrics',
    'gynecology': 'gynecology',
    'urology': 'urology',
    'radiology': 'radiology',
    'icu': 'icu',
    'ot': 'ot',
    'anesthesia': 'anesthesia'
};

// --- In-memory Supabase cache ---
// These are populated on first call, then reused synchronously by all widgets.

let _patients: any[] | null = null;
let _doctors: any[] | null = null;
let _nurses: any[] | null = null;
let _staff: any[] | null = null;
let _appointments: any[] | null = null;
let _labResults: any[] | null = null;
let _invoices: any[] | null = null;
let _inventory: any[] | null = null;
let _imagingOrders: any[] | null = null;
let _nursingTasks: any[] | null = null;
let _vitals: any[] | null = null;
let _triageEntries: any[] | null = null;
let _cachedHospitalId: string | null = null;
let _cacheLoaded: boolean = false;

export async function loadAllData(hospitalId?: string) {
    if (_cacheLoaded && _cachedHospitalId === hospitalId) return;

    logInfo(`Loading cached data for hospital: ${hospitalId || 'Default'}`);

    const buildQuery = (table: string, orderField: string, options?: any) => {
        let q = supabase.from(table as any).select('*');
        if (hospitalId) {
            q = q.eq('hospital_id', hospitalId);
        }
        if (options) {
            return q.order(orderField, options);
        }
        return q.order(orderField);
    };

    const [patients, doctors, nurses, staff, appointments, labResults, invoices, inventory, imagingOrders, nursingTasks, vitals, triageEntries] = await Promise.all([
        buildQuery('patients', 'full_name'),
        buildQuery('doctors', 'name'),
        buildQuery('nurses', 'name'),
        buildQuery('staff', 'name'),
        buildQuery('appointments', 'date', { ascending: false }),
        buildQuery('lab_results', 'created_at', { ascending: false }),
        buildQuery('invoices', 'date', { ascending: false }),
        buildQuery('inventory', 'name'),
        buildQuery('imaging_orders', 'ordered_date', { ascending: false }),
        buildQuery('nursing_tasks', 'due_time'),
        buildQuery('patient_vitals', 'recorded_at', { ascending: false }),
        buildQuery('triage_entries', 'created_at', { ascending: false }),
    ]);

    _patients = patients.data || [];
    _doctors = doctors.data || [];
    _nurses = nurses.data || [];
    _staff = staff.data || [];
    _appointments = appointments.data || [];
    _labResults = labResults.data || [];
    _invoices = invoices.data || [];
    _inventory = inventory.data || [];
    _imagingOrders = imagingOrders.data || [];
    _nursingTasks = nursingTasks.data || [];
    _vitals = vitals.data || [];
    _triageEntries = triageEntries.data || [];
    _cachedHospitalId = hospitalId || null;
    _cacheLoaded = true;
}

// Synchronous accessors — return cached data or empty
function getPatients(): any[] { return _patients || []; }
function getDoctorsAll(): any[] { return _doctors || []; }
function getNursesAll(): any[] { return _nurses || []; }
function getStaffAll(): any[] { return _staff || []; }
function getAppts(): any[] { return _appointments || []; }

export function getTriageEntries(): any[] { return _triageEntries || []; }
export function getAllImagingOrders(): any[] { return _imagingOrders || []; }

// --- Core Getters (Supabase-backed) ---

export function getDeptPatients(deptKey: string, count: number): any[] {
    const dept = DEPT_KEY_TO_SEED[deptKey.toLowerCase()] || deptKey;
    const patients = getPatients();
    const appts = getAppts();

    // Find patients with appointments in this department
    const patientsWithAppts = appts
        .filter((a: any) => a.department?.toLowerCase() === dept.toLowerCase())
        .map((a: any) => patients.find((p: any) => p.id === a.patient_id))
        .filter((p: any): p is any => !!p);

    // Deduplicate
    const seen = new Set<string>();
    const unique = patientsWithAppts.filter((p: any) => {
        if (seen.has(p.id)) return false;
        seen.add(p.id);
        return true;
    });

    // Fill with other patients if not enough
    if (unique.length < count) {
        const offset = deptKey.length * 5;
        let i = 0;
        while (unique.length < count && i < patients.length) {
            const p = patients[(offset + i) % patients.length];
            if (!seen.has(p.id)) {
                unique.push(p);
                seen.add(p.id);
            }
            i++;
        }
    }

    // Normalize shape for components that expect .name, .id
    return unique.slice(0, count).map((p: any) => ({
        id: p.id,
        name: p.full_name || p.name || 'Patient',
        age: p.dob ? Math.floor((Date.now() - new Date(p.dob).getTime()) / 31557600000) : 0,
        gender: p.gender || 'Unknown',
        type: p.type || p.status || 'Outpatient',
        status: p.status || 'Active',
        phone: p.phone || '',
        ...p,
    }));
}

export function getDeptDoctors(deptKey: string, count: number): any[] {
    const dept = DEPT_KEY_TO_SEED[deptKey.toLowerCase()] || deptKey;
    const docs = getDoctorsAll().filter((d: any) => d.department?.toLowerCase() === dept.toLowerCase());
    if (docs.length < count) {
        return [...docs, ...getDoctorsAll()].slice(0, count);
    }
    return docs.slice(0, count);
}

export function getDeptNurses(deptKey: string, count: number): any[] {
    const dept = deptKey.charAt(0).toUpperCase() + deptKey.slice(1);
    const nurses = getNursesAll().filter((n: any) => n.department?.toLowerCase() === dept.toLowerCase());
    if (nurses.length < count) {
        return [...nurses, ...getNursesAll()].slice(0, count);
    }
    return nurses.slice(0, count);
}

export function getDeptInpatients(deptKey: string, count: number = 50): any[] {
    const patients = getDeptPatients(deptKey, count * 3);
    return patients.filter((p: any) => p.type === 'Inpatient' || p.status === 'Admitted').slice(0, count);
}

// --- Specialized Getters ---

export function getPediatricPatients(count: number): any[] {
    const peds = getPatients().filter((p: any) => {
        if (!p.dob) return false;
        const age = Math.floor((Date.now() - new Date(p.dob).getTime()) / 31557600000);
        return age < 18;
    });
    const result: any[] = [];
    if (peds.length === 0) return getDeptPatients('pediatrics', count);
    while (result.length < count) {
        result.push(peds[result.length % peds.length]);
    }
    return result;
}

export function getFemalePatients(deptKey: string, count: number): any[] {
    const females = getPatients().filter((p: any) => p.gender === 'Female');
    if (females.length === 0) return getDeptPatients(deptKey, count);
    const result: any[] = [];
    while (result.length < count) {
        result.push(females[result.length % females.length]);
    }
    return result.slice(0, count);
}

export function getTopDoctors(count: number): any[] {
    return [...getDoctorsAll()].sort((a: any, b: any) => (b.rating || 0) - (a.rating || 0)).slice(0, count);
}

export function getEmergencyPatient(): any {
    const appts = getAppts();
    const erAppt = appts.find((a: any) => a.type === 'Emergency');
    if (erAppt) {
        return getPatients().find((p: any) => p.id === erAppt.patient_id) || getPatients()[0] || { id: '', name: 'Unknown' };
    }
    return getPatients()[0] || { id: '', name: 'Unknown' };
}

// --- View Builders ---

export function buildDeptMainViewData(deptKey: string, clinicalRows: any[]): DeptViewEntry[] {
    const patients = getDeptPatients(deptKey, clinicalRows.length);
    const doctors = getDeptDoctors(deptKey, clinicalRows.length);

    return clinicalRows.map((row, i) => {
        const p = patients[i % patients.length] || { id: '', name: 'Unknown' };
        const d = doctors[i % doctors.length] || { id: '', name: 'Unknown' };

        return {
            ...row,
            id: `${deptKey.substring(0, 3).toUpperCase()}-${100 + i}`,
            patient: p.name || p.full_name || 'Patient',
            patientId: p.id,
            staff: d.name || 'Doctor',
            staffId: d.id,
        };
    });
}

export function getDemoUser(role: Role): DemoUser {
    switch (role) {
        case Role.DOCTOR: {
            const cardDoc = getDoctorsAll().find((d: any) => d.department === 'cardiology') || getDoctorsAll()[0];
            return {
                id: cardDoc?.id || 'DOC-001',
                name: cardDoc?.name || 'Dr. Unknown',
                role: Role.DOCTOR,
                department: cardDoc?.department || 'Cardiology',
                specialty: cardDoc?.specialty || 'General',
                licensure: "MD, FACC"
            };
        }
        case Role.NURSE: {
            const nurse = getNursesAll()[0];
            return {
                id: nurse?.id || 'NUR-001',
                name: nurse?.name || 'Nurse',
                role: Role.NURSE,
                department: nurse?.department || 'General',
            };
        }
        case Role.RECEPTIONIST: {
            const recept = getStaffAll().find((s: any) => s.role === 'Receptionist') || getStaffAll()[0];
            return {
                id: recept?.id || 'REC-001',
                name: recept?.name || 'Receptionist',
                role: Role.RECEPTIONIST,
                department: 'Administration'
            };
        }
        case Role.BILLING: {
            const billing = getStaffAll().find((s: any) => s.role === 'Billing Specialist') || getStaffAll()[0];
            return {
                id: billing?.id || 'BIL-001',
                name: billing?.name || 'Billing',
                role: Role.BILLING,
                department: 'Finance'
            };
        }
        case Role.PATIENT: {
            const pt = getPatients()[0];
            return {
                id: pt?.id || 'PAT-001',
                name: pt?.full_name || pt?.name || 'Patient',
                role: Role.PATIENT,
                department: 'General'
            };
        }
        case Role.HOSPITAL_ADMIN: {
            const admin = getStaffAll().find((s: any) => s.role === 'IT Administrator') || getStaffAll()[0];
            return {
                id: admin?.id || 'ADM-001',
                name: admin?.name || 'Admin',
                role: Role.HOSPITAL_ADMIN,
                department: 'Administration'
            };
        }
        case Role.SUPER_ADMIN: {
            const sysAdmin = getStaffAll()[getStaffAll().length - 1];
            return {
                id: sysAdmin?.id || 'SYS-001',
                name: sysAdmin?.name || 'Super Admin',
                role: Role.SUPER_ADMIN,
                department: 'IT'
            };
        }
        default:
            return {
                id: 'GUEST-001',
                name: 'Guest User',
                role: Role.PATIENT,
                department: 'General'
            };
    }
}

export function getAuditTrailEntries() {
    const actions = ['Viewed Patient Record', 'Updated Clinical Notes', 'Prescribed Medication', 'Discharged Patient'];
    const doctors = getDeptDoctors('cardiology', 2);
    const nurses = getDeptNurses('cardiology', 2);
    const staffMembers = getStaffAll().slice(0, 2);
    const users = [...doctors, ...nurses, ...staffMembers];

    return Array.from({ length: 6 }).map((_, i) => {
        const user = users[i % users.length] || { name: 'Staff', id: '' };
        let role = 'Staff';
        if ('specialty' in user) role = 'Doctor';
        else if ('shift' in user) role = 'Nurse';
        else if ('role' in user) role = (user as any).role;

        return {
            id: `LOG-${1000 + i}`,
            user: user.name,
            role: role,
            action: actions[i % actions.length],
            timestamp: `${i * 15 + 5} mins ago`
        };
    });
}

// --- Journey Helpers ---

export function getDeptAppointments(deptKey: string, count: number): any[] {
    const dept = DEPT_KEY_TO_SEED[deptKey.toLowerCase()] || deptKey;
    return getAppts().filter((a: any) => a.department?.toLowerCase() === dept.toLowerCase()).slice(0, count);
}

export function getDeptLabResults(deptKey: string, count: number): any[] {
    return (_labResults || []).slice(0, count);
}

export function getDeptInvoices(deptKey: string, count: number): any[] {
    return (_invoices || []).slice(0, count);
}

export function getStaffByRole(role: string, count: number): any[] {
    return getStaffAll().filter((s: any) => s.role === role).slice(0, count);
}

// --- Specialty Data Helpers ---

export function getPatientImagingOrders(patientId: string): any[] {
    return (_imagingOrders || []).filter((o: any) => o.patient_id === patientId);
}

export function getPatientVitalSigns(patientId: string, limit = 10): any[] {
    return (_vitals || []).filter((v: any) => v.patient_id === patientId).slice(0, limit);
}

export function getPatientNursingTasks(patientId: string): any[] {
    return (_nursingTasks || []).filter((t: any) => t.patient_id === patientId);
}

export function getPatientPrescriptions(patientId: string): any[] {
    // This would need a prescriptions cache, for now return empty
    return [];
}

export function getDeptImagingOrders(deptKey: string, count: number): any[] {
    const orders = _imagingOrders || [];
    if (orders.length >= count) return orders.slice(0, count);
    return orders.slice(0, count);
}
