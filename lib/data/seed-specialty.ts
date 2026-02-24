import {
    Doctor, Patient, Nurse, StaffMember,
    pick, randomInt, randomFloat, formatDate, daysAgo,
    PATIENTS, DOCTORS, NURSES, STAFF
} from './seed';

// Re-export types if needed, or define new ones
export interface ImagingOrder {
    id: string;
    patientId: string;
    patientName: string;
    modality: 'X-Ray' | 'CT' | 'MRI' | 'Ultrasound' | 'Mammography';
    bodyPart: string;
    indication: string;
    priority: 'Routine' | 'Urgent' | 'STAT';
    status: 'Scheduled' | 'In-Progress' | 'Completed' | 'Reported';
    orderedBy: string; // Doctor Name
    orderedById: string; // Doctor ID
    date: string;
}

export interface VitalSignRecord {
    id: string;
    patientId: string;
    timestamp: string;
    bpSystolic: number;
    bpDiastolic: number;
    heartRate: number;
    temperature: number;
    spO2: number;
    respiratoryRate: number;
    recordedBy: string; // Nurse Name
}

export interface NursingTask {
    id: string;
    patientId: string;
    patientName: string;
    roomNumber: string;
    type: 'Medication' | 'Vitals' | 'Wound Care' | 'Assessment' | 'IV Care';
    status: 'Pending' | 'In-Progress' | 'Completed';
    priority: 'High' | 'Medium' | 'Low';
    dueTime: string;
    assignedTo?: string; // Nurse ID
}

export interface StaffShift {
    id: string;
    staffId: string;
    staffName: string;
    role: string;
    department: string;
    date: string;
    shift: 'Morning' | 'Afternoon' | 'Night';
    location: string; // Ward A, ICU, OPD
}

export interface MedicationOrder {
    id: string;
    patientId: string;
    patientName: string;
    medication: string;
    dosage: string;
    frequency: string;
    route: 'Oral' | 'IV' | 'IM' | 'Subcutaneous' | 'Topical';
    prescribedBy: string;
    prescribedById: string;
    status: 'Active' | 'Discontinued' | 'Completed' | 'On Hold';
    startDate: string;
    indication: string;
}

export interface EncounterRecord {
    id: string;
    patientId: string;
    patientName: string;
    type: 'Outpatient Visit' | 'Inpatient Admission' | 'Emergency' | 'Telehealth';
    department: string;
    attendingPhysician: string;
    attendingPhysicianId: string;
    date: string;
    chiefComplaint: string;
    disposition: 'Admitted' | 'Discharged' | 'Transferred' | 'Observation';
    icdCode: string;
}

export const ICD_CODES: Record<string, string> = {
    'Essential Hypertension': 'I10',
    'Type 2 Diabetes Mellitus': 'E11.9',
    'Atrial Fibrillation': 'I48.91',
    'Congestive Heart Failure': 'I50.9',
    'COPD': 'J44.1',
    'Asthma': 'J45.50',
    'Chronic Kidney Disease': 'N18.3',
    'Hypothyroidism': 'E03.9',
    'Stroke (CVA)': 'I63.9',
    'Pneumonia': 'J18.9',
    'Coronary Artery Disease': 'I25.10',
    'Osteoarthritis': 'M17.9',
    'Major Depressive Disorder': 'F33.0',
    'Anxiety Disorder': 'F41.1',
    'Anemia': 'D64.9',
};

// Medical Licensure mapping
export const SPECIALTY_LICENSES: Record<string, string> = {
    'Cardiology': 'MD, FACC',
    'Neurology': 'MD, FAAN',
    'Orthopedics': 'MD, FAAOS',
    'Pediatrics': 'MD, FAAP',
    'Surgery': 'MD, FACS',
    'Internal Medicine': 'MD, FACP',
    'Emergency': 'MD, FACEP',
    'Oncology': 'MD, FASCO',
    'Radiology': 'MD, FACR',
    'Dermatology': 'MD, FAAD',
};

// Data Generation Functions

export function generateImagingOrders(patients: Patient[], doctors: Doctor[], count: number): ImagingOrder[] {
    const orders: ImagingOrder[] = [];
    const modalities = ['X-Ray', 'CT', 'MRI', 'Ultrasound', 'Mammography'];
    const parts = ['Chest', 'Abdomen', 'Head', 'Spine', 'Knee', 'Shoulder', 'Pelvis'];
    const priorities = ['Routine', 'Routine', 'Routine', 'Urgent', 'STAT'];
    const statuses = ['Scheduled', 'In-Progress', 'Completed', 'Reported'];

    for (let i = 0; i < count; i++) {
        const patient = pick(patients);
        const doctor = pick(doctors);
        const daysBack = randomInt(0, 14);

        orders.push({
            id: `IMG-${String(1000 + i).padStart(4, '0')}`,
            patientId: patient.id,
            patientName: patient.name,
            modality: pick(modalities) as any,
            bodyPart: pick(parts),
            indication: patient.primaryDiagnosis,
            priority: pick(priorities) as any,
            status: pick(statuses) as any,
            orderedBy: doctor.name,
            orderedById: doctor.id,
            date: formatDate(daysAgo(daysBack)),
        });
    }
    return orders;
}

export function generateVitalSigns(patients: Patient[], count: number): VitalSignRecord[] {
    const vitals: VitalSignRecord[] = [];

    // Only generate for inpatients or emergency
    const activePatients = patients.filter(p => p.type !== 'Outpatient');

    for (let i = 0; i < count; i++) {
        const patient = pick(activePatients) || pick(patients);
        const daysBack = randomInt(0, 2);

        vitals.push({
            id: `VS-${String(1000 + i).padStart(4, '0')}`,
            patientId: patient.id,
            timestamp: daysAgo(daysBack).toISOString(),
            bpSystolic: randomInt(90, 160),
            bpDiastolic: randomInt(60, 100),
            heartRate: randomInt(60, 110),
            temperature: randomFloat(36.5, 38.5, 1),
            spO2: randomInt(92, 100),
            respiratoryRate: randomInt(12, 24),
            recordedBy: NURSES.length > 0 ? pick(NURSES).name : 'Nurse Staff',
        });
    }
    return vitals;
}

export function generateNursingTasks(patients: Patient[], count: number): NursingTask[] {
    const tasks: NursingTask[] = [];
    const inpatients = patients.filter(p => p.type === 'Inpatient');

    for (let i = 0; i < count; i++) {
        const patient = pick(inpatients) || pick(patients);

        tasks.push({
            id: `TSK-${String(100 + i).padStart(3, '0')}`,
            patientId: patient.id,
            patientName: patient.name,
            roomNumber: patient.roomNumber || 'Wait',
            type: pick(['Medication', 'Vitals', 'Wound Care', 'Assessment', 'IV Care']) as any,
            status: pick(['Pending', 'Pending', 'In-Progress', 'Completed']) as any,
            priority: pick(['High', 'Medium', 'Low']) as any,
            dueTime: `${randomInt(8, 20)}:00`,
        });
    }
    return tasks;
}

// --- Medication Orders ---

const MEDICATIONS = [
    { name: 'Metoprolol 50mg', dosage: '50mg', route: 'Oral' as const },
    { name: 'Lisinopril 10mg', dosage: '10mg', route: 'Oral' as const },
    { name: 'Atorvastatin 40mg', dosage: '40mg', route: 'Oral' as const },
    { name: 'Amlodipine 5mg', dosage: '5mg', route: 'Oral' as const },
    { name: 'Furosemide 40mg', dosage: '40mg', route: 'IV' as const },
    { name: 'Metformin 500mg', dosage: '500mg', route: 'Oral' as const },
    { name: 'Omeprazole 20mg', dosage: '20mg', route: 'Oral' as const },
    { name: 'Albuterol Inhaler', dosage: '2 puffs', route: 'Oral' as const },
    { name: 'Warfarin 5mg', dosage: '5mg', route: 'Oral' as const },
    { name: 'Levothyroxine 50mcg', dosage: '50mcg', route: 'Oral' as const },
    { name: 'Sertraline 50mg', dosage: '50mg', route: 'Oral' as const },
    { name: 'Gabapentin 300mg', dosage: '300mg', route: 'Oral' as const },
    { name: 'Pantoprazole 40mg', dosage: '40mg', route: 'IV' as const },
    { name: 'Losartan 50mg', dosage: '50mg', route: 'Oral' as const },
    { name: 'Carvedilol 12.5mg', dosage: '12.5mg', route: 'Oral' as const },
    { name: 'Aspirin 81mg', dosage: '81mg', route: 'Oral' as const },
    { name: 'Clopidogrel 75mg', dosage: '75mg', route: 'Oral' as const },
    { name: 'Insulin Glargine 20u', dosage: '20 units', route: 'Subcutaneous' as const },
    { name: 'Prednisone 10mg', dosage: '10mg', route: 'Oral' as const },
    { name: 'Morphine 5mg', dosage: '5mg', route: 'IV' as const },
];

const FREQUENCIES = ['Once daily', 'Twice daily', 'Three times daily', 'Every 8 hours', 'Every 12 hours', 'As needed', 'At bedtime'];

export function generateMedicationOrders(patients: Patient[], doctors: Doctor[], count: number): MedicationOrder[] {
    const orders: MedicationOrder[] = [];
    const statuses: MedicationOrder['status'][] = ['Active', 'Active', 'Active', 'Discontinued', 'Completed', 'On Hold'];

    for (let i = 0; i < count; i++) {
        const patient = pick(patients);
        const doctor = pick(doctors);
        const med = pick(MEDICATIONS);
        const daysBack = randomInt(0, 30);

        orders.push({
            id: `RX-${String(1000 + i).padStart(4, '0')}`,
            patientId: patient.id,
            patientName: patient.name,
            medication: med.name,
            dosage: med.dosage,
            frequency: pick(FREQUENCIES),
            route: med.route,
            prescribedBy: doctor.name,
            prescribedById: doctor.id,
            status: pick(statuses),
            startDate: formatDate(daysAgo(daysBack)),
            indication: patient.primaryDiagnosis,
        });
    }
    return orders;
}

// --- Staff Shifts ---

export function generateStaffShifts(nurses: Nurse[], staff: StaffMember[], count: number): StaffShift[] {
    const shifts: StaffShift[] = [];
    const allStaff = [...nurses.map(n => ({ id: n.id, name: n.name, role: n.role, department: n.department })),
                      ...staff.map(s => ({ id: s.id, name: s.name, role: s.role, department: s.department }))];
    const shiftTypes: StaffShift['shift'][] = ['Morning', 'Afternoon', 'Night'];
    const locations = ['Ward A', 'Ward B', 'ICU', 'OPD', 'Emergency', 'OT', 'NICU'];

    for (let i = 0; i < count; i++) {
        const member = pick(allStaff);
        const daysBack = randomInt(0, 7);

        shifts.push({
            id: `SHF-${String(100 + i).padStart(3, '0')}`,
            staffId: member.id,
            staffName: member.name,
            role: member.role,
            department: member.department,
            date: formatDate(daysAgo(daysBack)),
            shift: pick(shiftTypes),
            location: pick(locations),
        });
    }
    return shifts;
}

// --- Encounter Records ---

const DISPOSITIONS: EncounterRecord['disposition'][] = ['Admitted', 'Discharged', 'Discharged', 'Transferred', 'Observation'];
const ENCOUNTER_TYPES: EncounterRecord['type'][] = ['Outpatient Visit', 'Outpatient Visit', 'Inpatient Admission', 'Emergency', 'Telehealth'];

export function generateEncounterRecords(patients: Patient[], doctors: Doctor[], count: number): EncounterRecord[] {
    const records: EncounterRecord[] = [];
    const icdKeys = Object.keys(ICD_CODES);

    for (let i = 0; i < count; i++) {
        const patient = pick(patients);
        const doctor = pick(doctors);
        const daysBack = randomInt(0, 60);
        const matchingIcd = icdKeys.find(k => patient.primaryDiagnosis.includes(k.split(' ')[0]));

        records.push({
            id: `ENC-${String(1000 + i).padStart(4, '0')}`,
            patientId: patient.id,
            patientName: patient.name,
            type: pick(ENCOUNTER_TYPES),
            department: doctor.department,
            attendingPhysician: doctor.name,
            attendingPhysicianId: doctor.id,
            date: formatDate(daysAgo(daysBack)),
            chiefComplaint: patient.primaryDiagnosis,
            disposition: pick(DISPOSITIONS),
            icdCode: matchingIcd ? ICD_CODES[matchingIcd] : pick(Object.values(ICD_CODES)),
        });
    }
    return records;
}

// --- Pre-generated Data Arrays ---

export const IMAGING_ORDERS = generateImagingOrders(PATIENTS, DOCTORS, 200);
export const VITAL_SIGNS = generateVitalSigns(PATIENTS, 500);
export const NURSING_TASKS = generateNursingTasks(PATIENTS, 100);
export const MEDICATION_ORDERS = generateMedicationOrders(PATIENTS, DOCTORS, 300);
export const STAFF_SHIFTS = generateStaffShifts(NURSES, STAFF, 80);
export const ENCOUNTER_RECORDS = generateEncounterRecords(PATIENTS, DOCTORS, 200);
