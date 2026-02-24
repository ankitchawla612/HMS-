// ============================================================
// Kognith HMS — Centralized Synthetic Data Generator
// 1000+ patients, 70+ clinical staff, full ecosystem population
// ============================================================

// ---------- Helpers ----------
export function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}
import { logInfo } from "../logger";

const rng = seededRandom(42);

export function pick<T>(arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function pickN<T>(arr: T[], n: number): T[] {
  const shuffled = [...arr].sort(() => rng() - 0.5);
  return shuffled.slice(0, n);
}

export function randomInt(min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function randomFloat(min: number, max: number, decimals = 2): number {
  return parseFloat((rng() * (max - min) + min).toFixed(decimals));
}

export function formatDate(d: Date): string {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${months[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}, ${d.getFullYear()}`;
}

export function isoDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

export function daysAgo(n: number): Date {
  const d = new Date(2026, 1, 15); // Feb 15, 2026 — "today"
  d.setDate(d.getDate() - n);
  return d;
}

export function relativeTime(daysBack: number): string {
  if (daysBack === 0) return 'Today';
  if (daysBack < 1) return `${Math.round(daysBack * 24)} hours ago`;
  if (daysBack === 1) return 'Yesterday';
  if (daysBack < 7) return `${daysBack} days ago`;
  return formatDate(daysAgo(daysBack));
}

// ---------- Name pools ----------
const FIRST_NAMES_MALE = [
  'James', 'Robert', 'Michael', 'William', 'David', 'Richard', 'Joseph', 'Thomas', 'Charles', 'Christopher',
  'Daniel', 'Matthew', 'Anthony', 'Mark', 'Donald', 'Steven', 'Andrew', 'Paul', 'Joshua', 'Kenneth',
  'Kevin', 'Brian', 'George', 'Timothy', 'Ronald', 'Edward', 'Jason', 'Jeffrey', 'Ryan', 'Jacob',
  'Gary', 'Nicholas', 'Eric', 'Jonathan', 'Stephen', 'Larry', 'Justin', 'Scott', 'Brandon', 'Benjamin',
  'Samuel', 'Raymond', 'Gregory', 'Frank', 'Alexander', 'Patrick', 'Jack', 'Dennis', 'Jerry', 'Tyler',
  'Aiden', 'Marcus', 'Cody', 'Guy', 'Raj', 'Omar', 'Chen', 'Wei', 'Hiroshi', 'Arjun',
  'Sanjay', 'Mohammed', 'Carlos', 'Diego', 'Luis', 'Pedro', 'Andre', 'Victor', 'Ivan', 'Dmitri',
  'Liam', 'Noah', 'Oliver', 'Ethan', 'Lucas', 'Mason', 'Logan', 'Elijah', 'Sebastian', 'Henry',
];

const FIRST_NAMES_FEMALE = [
  'Mary', 'Patricia', 'Jennifer', 'Linda', 'Barbara', 'Elizabeth', 'Susan', 'Jessica', 'Sarah', 'Karen',
  'Lisa', 'Nancy', 'Betty', 'Margaret', 'Sandra', 'Ashley', 'Dorothy', 'Kimberly', 'Emily', 'Donna',
  'Michelle', 'Carol', 'Amanda', 'Melissa', 'Deborah', 'Stephanie', 'Rebecca', 'Sharon', 'Laura', 'Cynthia',
  'Kathleen', 'Amy', 'Angela', 'Shirley', 'Anna', 'Brenda', 'Pamela', 'Emma', 'Nicole', 'Helen',
  'Esther', 'Jane', 'Arlene', 'Elena', 'Maya', 'Priya', 'Aisha', 'Fatima', 'Yuki', 'Mei',
  'Ananya', 'Deepika', 'Isabella', 'Sophia', 'Olivia', 'Ava', 'Mia', 'Charlotte', 'Amelia', 'Harper',
  'Evelyn', 'Abigail', 'Ella', 'Grace', 'Victoria', 'Natalie', 'Zoey', 'Penelope', 'Lily', 'Hannah',
  'Nora', 'Riley', 'Leah', 'Stella', 'Violet', 'Claire', 'Aurora', 'Lucy', 'Aria', 'Camila',
];

const LAST_NAMES = [
  'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez',
  'Hernandez', 'Lopez', 'Gonzalez', 'Wilson', 'Anderson', 'Thomas', 'Taylor', 'Moore', 'Jackson', 'Martin',
  'Lee', 'Perez', 'Thompson', 'White', 'Harris', 'Sanchez', 'Clark', 'Ramirez', 'Lewis', 'Robinson',
  'Walker', 'Young', 'Allen', 'King', 'Wright', 'Scott', 'Torres', 'Nguyen', 'Hill', 'Flores',
  'Green', 'Adams', 'Nelson', 'Baker', 'Hall', 'Rivera', 'Campbell', 'Mitchell', 'Carter', 'Roberts',
  'Chen', 'Patel', 'Kim', 'Singh', 'Shah', 'Kumar', 'Park', 'Tanaka', 'Nakamura', 'Suzuki',
  'Gupta', 'Sharma', 'Kapoor', 'Thorne', 'Fox', 'Howard', 'Fisher', 'Cooper', 'Jenkins', 'Hawkins',
  'McCoy', 'Chawla', 'Blunt', 'House', 'Vaughan', 'Reid', 'Cruz', 'Morales', 'Reyes', 'Ortiz',
];

// ---------- Medical constants ----------
export const SEED_DEPARTMENTS = [
  'Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Dermatology',
  'Internal Medicine', 'Surgery', 'Emergency', 'Oncology', 'Gastroenterology',
  'Pulmonology', 'Nephrology', 'Endocrinology', 'Ophthalmology', 'ENT',
  'Psychiatry', 'Obstetrics', 'Gynecology', 'Urology', 'Radiology',
];

const SPECIALTIES: Record<string, string[]> = {
  Cardiology: ['Cardiologist', 'Interventional Cardiologist', 'Electrophysiologist'],
  Neurology: ['Neurologist', 'Neurosurgeon', 'Neuro-Interventionist'],
  Orthopedics: ['Orthopedic Surgeon', 'Sports Medicine Specialist', 'Joint Replacement Surgeon'],
  Pediatrics: ['Pediatrician', 'Neonatologist', 'Pediatric Surgeon'],
  Dermatology: ['Dermatologist', 'Cosmetic Dermatologist'],
  'Internal Medicine': ['Internist', 'Hospitalist', 'Intensivist'],
  Surgery: ['General Surgeon', 'Laparoscopic Surgeon', 'Trauma Surgeon'],
  Emergency: ['Emergency Medicine Physician', 'Critical Care Specialist'],
  Oncology: ['Medical Oncologist', 'Radiation Oncologist', 'Surgical Oncologist'],
  Gastroenterology: ['Gastroenterologist', 'Hepatologist'],
  Pulmonology: ['Pulmonologist', 'Sleep Medicine Specialist'],
  Nephrology: ['Nephrologist', 'Transplant Nephrologist'],
  Endocrinology: ['Endocrinologist', 'Diabetologist'],
  Ophthalmology: ['Ophthalmologist', 'Retina Specialist'],
  ENT: ['ENT Surgeon', 'Audiologist'],
  Psychiatry: ['Psychiatrist', 'Clinical Psychologist'],
  Obstetrics: ['Obstetrician', 'Maternal-Fetal Medicine Specialist'],
  Gynecology: ['Gynecologist', 'Reproductive Endocrinologist'],
  Urology: ['Urologist', 'Uro-Oncologist'],
  Radiology: ['Radiologist', 'Interventional Radiologist'],
};

const NURSE_ROLES = [
  'Staff Nurse', 'Senior Nurse', 'Head Nurse', 'ICU Nurse', 'OT Nurse',
  'Pediatric Nurse', 'ER Nurse', 'Oncology Nurse', 'Neonatal Nurse',
];

const STAFF_ROLES = [
  'Receptionist', 'Lab Technician', 'Pharmacist', 'Billing Executive',
  'Radiographer', 'Physiotherapist', 'Dietitian', 'Medical Social Worker',
];

const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const ALLERGIES = [
  'Penicillin', 'Sulfa drugs', 'Aspirin', 'Ibuprofen', 'Codeine',
  'Latex', 'Peanuts', 'Shellfish', 'Eggs', 'Soy',
  'Dust mites', 'Pollen', 'Pet dander', 'Mold', 'None known',
];

const DIAGNOSES = [
  'Essential Hypertension', 'Type 2 Diabetes Mellitus', 'Acute Upper Respiratory Infection',
  'Chronic Obstructive Pulmonary Disease', 'Acute Gastritis', 'Urinary Tract Infection',
  'Lumbar Disc Herniation', 'Migraine', 'Iron Deficiency Anemia', 'Hypothyroidism',
  'Generalized Anxiety Disorder', 'Major Depressive Episode', 'Atrial Fibrillation',
  'Acute Bronchitis', 'Allergic Rhinitis', 'Osteoarthritis', 'Peptic Ulcer Disease',
  'Acute Appendicitis', 'Pneumonia', 'Acute Myocardial Infarction',
  'Congestive Heart Failure', 'Chronic Kidney Disease', 'Asthma',
  'Cellulitis', 'Deep Vein Thrombosis', 'Fracture - Distal Radius',
  'Cholecystitis', 'Pancreatitis', 'Seizure Disorder', 'Stroke (CVA)',
];

const INSURANCE_PLANS = [
  'Blue Cross Blue Shield', 'Aetna Gold', 'Cigna HealthSpring', 'UnitedHealth Choice Plus',
  'Kognith Premium Care', 'Humana Medicare Advantage', 'Kaiser Permanente', 'Self-Pay',
  'Medicaid', 'State Employee Health Plan', 'Tricare Prime', 'Anthem PPO',
];

const HOSPITALS = [
  'Kognith General Hospital', 'Mount Sinai Medical Center', 'NYU Langone Health',
  'Lenox Hill Hospital', 'CityMD Urgent Care', 'Memorial Sloan Kettering',
  'Johns Hopkins Hospital', 'Cleveland Clinic', 'Mayo Clinic',
  'Beth Israel Deaconess', 'Brigham and Women\'s', 'Mass General Hospital',
];

// ---------- Interfaces ----------
export interface Patient {
  id: string;
  name: string;
  age: number;
  gender: 'Male' | 'Female';
  phone: string;
  email: string;
  dob: string;
  bloodGroup: string;
  allergies: string[];
  insurance: string;
  memberId: string;
  address: string;
  lastVisit: string;
  lastVisitDate: string;
  status: 'Active' | 'Discharged' | 'Follow-up';
  type: 'Outpatient' | 'Inpatient' | 'Emergency';
  photo: null;
  emergencyContact: string;
  emergencyPhone: string;
  primaryDiagnosis: string;
  admissionDate?: string;
  roomNumber?: string;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  department: string;
  rating: number;
  experience: number;
  appointmentsToday: number;
  avgWaitTime: string;
  satisfaction: number;
  photo: string | null;
  online: boolean;
  email: string;
  phone: string;
  license: string;
  hospital: string;
  priceCash: number;
  acceptsInsurance: boolean;
}

export interface Nurse {
  id: string;
  name: string;
  role: string;
  department: string;
  shift: 'Morning' | 'Afternoon' | 'Night';
  status: 'Active' | 'On Leave' | 'Off Duty';
  phone: string;
  email: string;
  experience: number;
  lastActive: string;
}

export interface StaffMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  status: 'Active' | 'Inactive';
  lastActive: string;
  avatar?: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  department: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  type: 'Consultation' | 'Follow-up' | 'Emergency' | 'Telemedicine';
  status: 'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'no-show' | 'emergency';
  color: string;
  day: number;
  notes?: string;
}

export interface LabResult {
  id: string;
  patientId: string;
  patientName: string;
  testName: string;
  category: string;
  date: string;
  status: 'Pending' | 'Processing' | 'Ready' | 'Delivered';
  value?: number;
  unit?: string;
  refRange?: string;
  trend?: 'up' | 'down' | 'stable';
  isCritical?: boolean;
  isAbnormal?: 'High' | 'Low' | 'Normal';
  orderedBy?: string;
}

export interface Invoice {
  id: string;
  patientId: string;
  patient: string;
  date: string;
  amount: number;
  paid: number;
  status: 'Paid' | 'Partial' | 'Pending' | 'Overdue';
  department: string;
  items: { service: string; qty: number; rate: number; amount: number }[];
}

export interface InventoryItem {
  id: string;
  name: string;
  genericName: string;
  category: string;
  stock: number;
  totalStock: number;
  batch: string;
  expiry: string;
  expiryDate?: string;
  reorderLevel: number;
  status: 'Normal' | 'Low' | 'Expiring' | 'Out';
  unitPrice: number;
}

export interface TriageEntry {
  id: string;
  patientId: string;
  patient: string;
  age: number;
  symptoms: string[];
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  time: string;
  status: 'pending' | 'reviewing' | 'admitted' | 'discharged';
}

export interface BedInfo {
  label: string;
  value: number;
  color: string;
  count: number;
}

// ============================================================
// DATA GENERATION
// ============================================================

// ---------- Generate 1040 patients ----------
export function generatePatients(count: number): Patient[] {
  const patients: Patient[] = [];
  const statuses: Array<'Active' | 'Discharged' | 'Follow-up'> = ['Active', 'Discharged', 'Follow-up'];
  const types: Array<'Outpatient' | 'Inpatient' | 'Emergency'> = ['Outpatient', 'Inpatient', 'Emergency'];
  const typeWeights = [0.55, 0.30, 0.15]; // realistic distribution
  const streets = ['Oak St', 'Elm Ave', 'Pine Dr', 'Maple Ln', 'Cedar Blvd', 'Birch Way', 'Willow Ct', 'Spruce Rd'];
  const cities = ['New York', 'Brooklyn', 'Queens', 'Manhattan', 'Bronx', 'Jersey City', 'Newark', 'Hoboken'];

  for (let i = 0; i < count; i++) {
    const isFemale = rng() > 0.48;
    const gender: 'Male' | 'Female' = isFemale ? 'Female' : 'Male';
    const firstName = pick(isFemale ? FIRST_NAMES_FEMALE : FIRST_NAMES_MALE);
    const lastName = pick(LAST_NAMES);
    const name = `${firstName} ${lastName}`;
    const age = randomInt(1, 92);
    const daysBack = randomInt(0, 365);
    const visitDaysBack = randomInt(0, 60);

    const dobYear = 2026 - age;
    const dobMonth = randomInt(1, 12);
    const dobDay = randomInt(1, 28);

    const r = rng();
    let patientType: 'Outpatient' | 'Inpatient' | 'Emergency';
    if (r < typeWeights[0]) patientType = 'Outpatient';
    else if (r < typeWeights[0] + typeWeights[1]) patientType = 'Inpatient';
    else patientType = 'Emergency';

    const allergyCount = randomInt(0, 3);
    const patientAllergies = allergyCount === 0 ? ['None known'] : pickN(ALLERGIES.filter(a => a !== 'None known'), allergyCount);

    const emergencyFirstName = pick(isFemale ? FIRST_NAMES_MALE : FIRST_NAMES_FEMALE);

    const patient: Patient = {
      id: `P-${String(1000 + i).padStart(4, '0')}`,
      name,
      age,
      gender,
      phone: `+1 (${randomInt(200, 999)}) ${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@email.com`,
      dob: `${dobYear}-${String(dobMonth).padStart(2, '0')}-${String(dobDay).padStart(2, '0')}`,
      bloodGroup: pick(BLOOD_GROUPS),
      allergies: patientAllergies,
      insurance: pick(INSURANCE_PLANS),
      memberId: `${pick(['XYZ', 'ABC', 'MED', 'INS', 'HCP'])}-${randomInt(100000000, 999999999)}`,
      address: `${randomInt(1, 9999)} ${pick(streets)}, ${pick(cities)}, NY ${randomInt(10000, 11999)}`,
      lastVisit: relativeTime(visitDaysBack),
      lastVisitDate: isoDate(daysAgo(visitDaysBack)),
      status: pick(statuses),
      type: patientType,
      photo: null,
      emergencyContact: `${emergencyFirstName} ${lastName}`,
      emergencyPhone: `+1 (${randomInt(200, 999)}) ${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
      primaryDiagnosis: pick(DIAGNOSES),
      ...(patientType === 'Inpatient' ? {
        admissionDate: isoDate(daysAgo(randomInt(0, 14))),
        roomNumber: `${pick(['A', 'B', 'C', 'D'])}${randomInt(100, 450)}`,
      } : {}),
    };
    patients.push(patient);
  }
  return patients;
}

// ---------- Generate 35 doctors ----------
export function generateDoctors(count: number): Doctor[] {
  const doctors: Doctor[] = [];
  const deptKeys = Object.keys(SPECIALTIES);

  for (let i = 0; i < count; i++) {
    const dept = deptKeys[i % deptKeys.length];
    const specialty = pick(SPECIALTIES[dept]);
    const isFemale = rng() > 0.55;
    const firstName = pick(isFemale ? FIRST_NAMES_FEMALE : FIRST_NAMES_MALE);
    const lastName = pick(LAST_NAMES);
    const experience = randomInt(3, 30);

    doctors.push({
      id: `D-${String(100 + i).padStart(3, '0')}`,
      name: `Dr. ${firstName} ${lastName}`,
      specialty,
      department: dept,
      rating: randomFloat(3.5, 5.0, 1),
      experience,
      appointmentsToday: randomInt(2, 18),
      avgWaitTime: `${randomInt(8, 45)} min`,
      satisfaction: randomInt(82, 99),
      photo: null,
      online: rng() > 0.3,
      email: `dr.${firstName.toLowerCase()}.${lastName.toLowerCase()}@kognith.com`,
      phone: `+1 (${randomInt(200, 999)}) ${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
      license: `ML-${randomInt(100000, 999999)}`,
      hospital: pick(HOSPITALS),
      priceCash: randomInt(100, 500),
      acceptsInsurance: rng() > 0.2,
    });
  }
  return doctors;
}

// ---------- Generate 25 nurses ----------
export function generateNurses(count: number): Nurse[] {
  const nurses: Nurse[] = [];
  const shifts: Array<'Morning' | 'Afternoon' | 'Night'> = ['Morning', 'Afternoon', 'Night'];
  const nurseStatuses: Array<'Active' | 'On Leave' | 'Off Duty'> = ['Active', 'Active', 'Active', 'On Leave', 'Off Duty'];

  for (let i = 0; i < count; i++) {
    const isFemale = rng() > 0.15; // nursing skews female
    const firstName = pick(isFemale ? FIRST_NAMES_FEMALE : FIRST_NAMES_MALE);
    const lastName = pick(LAST_NAMES);

    nurses.push({
      id: `N-${String(100 + i).padStart(3, '0')}`,
      name: `${firstName} ${lastName}`,
      role: pick(NURSE_ROLES),
      department: pick(SEED_DEPARTMENTS),
      shift: pick(shifts),
      status: pick(nurseStatuses),
      phone: `+1 (${randomInt(200, 999)}) ${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@kognith.com`,
      experience: randomInt(1, 20),
      lastActive: relativeTime(randomInt(0, 3)),
    });
  }
  return nurses;
}

// ---------- Generate 15 other staff ----------
export function generateStaff(count: number): StaffMember[] {
  const staff: StaffMember[] = [];

  for (let i = 0; i < count; i++) {
    const isFemale = rng() > 0.45;
    const firstName = pick(isFemale ? FIRST_NAMES_FEMALE : FIRST_NAMES_MALE);
    const lastName = pick(LAST_NAMES);
    const role = pick(STAFF_ROLES);

    const deptMap: Record<string, string> = {
      'Receptionist': 'Front Desk',
      'Lab Technician': 'Laboratory',
      'Pharmacist': 'Pharmacy',
      'Billing Executive': 'Finance',
      'Radiographer': 'Radiology',
      'Physiotherapist': 'Rehabilitation',
      'Dietitian': 'Nutrition',
      'Medical Social Worker': 'Social Services',
    };

    staff.push({
      id: `S-${String(100 + i).padStart(3, '0')}`,
      name: `${firstName} ${lastName}`,
      role,
      department: deptMap[role] || 'General',
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}@kognith.com`,
      phone: `+1 (${randomInt(200, 999)}) ${randomInt(100, 999)}-${randomInt(1000, 9999)}`,
      status: rng() > 0.1 ? 'Active' : 'Inactive',
      lastActive: relativeTime(randomInt(0, 7)),
    });
  }
  return staff;
}

// ---------- Generate appointments ----------
export function generateAppointments(patients: Patient[], doctors: Doctor[], count: number): Appointment[] {
  const appointments: Appointment[] = [];
  const types: Array<'Consultation' | 'Follow-up' | 'Emergency' | 'Telemedicine'> = ['Consultation', 'Follow-up', 'Emergency', 'Telemedicine'];
  const typeColors: Record<string, string> = {
    Consultation: '#FFCDA2',
    'Follow-up': '#7FB685',
    Emergency: '#FF9B85',
    Telemedicine: '#A2C4FF',
  };
  const statuses: Array<'scheduled' | 'in-progress' | 'completed' | 'cancelled' | 'no-show'> = ['scheduled', 'scheduled', 'completed', 'completed', 'completed', 'in-progress', 'cancelled', 'no-show'];
  const hours = ['07:00', '07:30', '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30', '17:00', '17:30', '18:00'];
  const durations = [15, 30, 30, 30, 45, 45, 60, 60, 90];

  for (let i = 0; i < count; i++) {
    const patient = pick(patients);
    const doctor = pick(doctors);
    const type = pick(types);
    const startTime = pick(hours);
    const duration = pick(durations);
    const day = randomInt(0, 6);
    const daysFromMonday = day;
    const apptDate = daysAgo(6 - daysFromMonday); // This week Mon-Sun

    const [h, m] = startTime.split(':').map(Number);
    const endMinutes = h * 60 + m + duration;
    const endH = Math.floor(endMinutes / 60);
    const endM = endMinutes % 60;
    const endTime = `${String(endH).padStart(2, '0')}:${String(endM).padStart(2, '0')}`;

    const status = type === 'Emergency' ? 'emergency' as const : pick(statuses);

    appointments.push({
      id: `APT-${String(1000 + i).padStart(4, '0')}`,
      patientId: patient.id,
      patientName: patient.name,
      doctorId: doctor.id,
      doctorName: doctor.name,
      department: doctor.department,
      date: isoDate(apptDate),
      startTime,
      endTime,
      duration,
      type,
      status,
      color: typeColors[type],
      day,
    });
  }
  return appointments;
}

// ---------- Generate lab results ----------
const LAB_TESTS: Array<{ name: string; category: string; unit: string; refMin: number; refMax: number; price: number }> = [
  { name: 'Hemoglobin', category: 'Hematology', unit: 'g/dL', refMin: 12.0, refMax: 17.5, price: 25 },
  { name: 'WBC Count', category: 'Hematology', unit: '×10³/µL', refMin: 4.5, refMax: 11.0, price: 30 },
  { name: 'Platelet Count', category: 'Hematology', unit: '×10³/µL', refMin: 150, refMax: 400, price: 30 },
  { name: 'RBC Count', category: 'Hematology', unit: '×10⁶/µL', refMin: 4.2, refMax: 5.9, price: 30 },
  { name: 'ESR', category: 'Hematology', unit: 'mm/hr', refMin: 0, refMax: 20, price: 20 },
  { name: 'Blood Glucose (Fasting)', category: 'Biochemistry', unit: 'mg/dL', refMin: 70, refMax: 100, price: 35 },
  { name: 'Blood Glucose (PP)', category: 'Biochemistry', unit: 'mg/dL', refMin: 70, refMax: 140, price: 35 },
  { name: 'HbA1c', category: 'Biochemistry', unit: '%', refMin: 4.0, refMax: 5.6, price: 80 },
  { name: 'Serum Creatinine', category: 'Biochemistry', unit: 'mg/dL', refMin: 0.7, refMax: 1.3, price: 40 },
  { name: 'Blood Urea Nitrogen', category: 'Biochemistry', unit: 'mg/dL', refMin: 7, refMax: 20, price: 40 },
  { name: 'ALT (SGPT)', category: 'Biochemistry', unit: 'U/L', refMin: 7, refMax: 56, price: 45 },
  { name: 'AST (SGOT)', category: 'Biochemistry', unit: 'U/L', refMin: 10, refMax: 40, price: 45 },
  { name: 'Total Bilirubin', category: 'Biochemistry', unit: 'mg/dL', refMin: 0.1, refMax: 1.2, price: 40 },
  { name: 'Serum Albumin', category: 'Biochemistry', unit: 'g/dL', refMin: 3.5, refMax: 5.5, price: 35 },
  { name: 'Total Cholesterol', category: 'Biochemistry', unit: 'mg/dL', refMin: 0, refMax: 200, price: 50 },
  { name: 'LDL Cholesterol', category: 'Biochemistry', unit: 'mg/dL', refMin: 0, refMax: 100, price: 50 },
  { name: 'HDL Cholesterol', category: 'Biochemistry', unit: 'mg/dL', refMin: 40, refMax: 60, price: 50 },
  { name: 'Triglycerides', category: 'Biochemistry', unit: 'mg/dL', refMin: 0, refMax: 150, price: 50 },
  { name: 'Sodium', category: 'Biochemistry', unit: 'mEq/L', refMin: 136, refMax: 145, price: 30 },
  { name: 'Potassium', category: 'Biochemistry', unit: 'mEq/L', refMin: 3.5, refMax: 5.0, price: 30 },
  { name: 'Calcium', category: 'Biochemistry', unit: 'mg/dL', refMin: 8.5, refMax: 10.5, price: 35 },
  { name: 'TSH', category: 'Immunology', unit: 'mIU/L', refMin: 0.4, refMax: 4.0, price: 80 },
  { name: 'Free T4', category: 'Immunology', unit: 'ng/dL', refMin: 0.8, refMax: 1.8, price: 70 },
  { name: 'Vitamin D3', category: 'Immunology', unit: 'ng/mL', refMin: 30, refMax: 100, price: 120 },
  { name: 'Vitamin B12', category: 'Immunology', unit: 'pg/mL', refMin: 200, refMax: 900, price: 100 },
  { name: 'Ferritin', category: 'Immunology', unit: 'ng/mL', refMin: 20, refMax: 250, price: 90 },
  { name: 'CRP', category: 'Immunology', unit: 'mg/L', refMin: 0, refMax: 10, price: 60 },
  { name: 'Urine Routine', category: 'Microbiology', unit: '-', refMin: 0, refMax: 0, price: 25 },
  { name: 'Blood Culture', category: 'Microbiology', unit: '-', refMin: 0, refMax: 0, price: 150 },
  { name: 'Troponin I', category: 'Biochemistry', unit: 'ng/mL', refMin: 0, refMax: 0.04, price: 200 },
];

export function generateLabResults(patients: Patient[], doctors: Doctor[], count: number): LabResult[] {
  const results: LabResult[] = [];
  const statuses: Array<'Pending' | 'Processing' | 'Ready' | 'Delivered'> = ['Pending', 'Processing', 'Ready', 'Ready', 'Ready', 'Delivered'];

  for (let i = 0; i < count; i++) {
    const patient = pick(patients);
    const test = pick(LAB_TESTS);
    const status = pick(statuses);
    const daysBack = randomInt(0, 30);

    let value: number | undefined;
    let isAbnormal: 'High' | 'Low' | 'Normal' | undefined;
    let isCritical: boolean | undefined;
    let trend: 'up' | 'down' | 'stable' | undefined;

    if (status === 'Ready' || status === 'Delivered') {
      if (test.refMax > 0) {
        const range = test.refMax - test.refMin;
        const r = rng();
        if (r < 0.7) {
          value = randomFloat(test.refMin, test.refMax);
          isAbnormal = 'Normal';
        } else if (r < 0.85) {
          value = randomFloat(test.refMax, test.refMax + range * 0.5);
          isAbnormal = 'High';
          isCritical = value > test.refMax + range * 0.4;
        } else {
          value = randomFloat(Math.max(0, test.refMin - range * 0.5), test.refMin);
          isAbnormal = 'Low';
          isCritical = value < test.refMin - range * 0.4;
        }
        trend = pick(['up', 'down', 'stable']);
      }
    }

    results.push({
      id: `LR-${String(1000 + i).padStart(4, '0')}`,
      patientId: patient.id,
      patientName: patient.name,
      testName: test.name,
      category: test.category,
      date: formatDate(daysAgo(daysBack)),
      status,
      value,
      unit: test.unit !== '-' ? test.unit : undefined,
      refRange: test.refMax > 0 ? `${test.refMin} - ${test.refMax}` : undefined,
      trend,
      isCritical,
      isAbnormal,
      orderedBy: pick(doctors).name,
    });
  }
  return results;
}

// ---------- Generate invoices ----------
const SERVICES = [
  { service: 'OPD Consultation', rate: 150 },
  { service: 'Specialist Consultation', rate: 300 },
  { service: 'Emergency Consultation', rate: 500 },
  { service: 'ICU Per Day', rate: 2500 },
  { service: 'General Ward Per Day', rate: 800 },
  { service: 'Private Room Per Day', rate: 1500 },
  { service: 'Echocardiogram', rate: 850 },
  { service: 'X-Ray', rate: 200 },
  { service: 'CT Scan', rate: 1200 },
  { service: 'MRI Scan', rate: 2000 },
  { service: 'Ultrasound', rate: 400 },
  { service: 'Blood Panel (Complete)', rate: 320 },
  { service: 'Urinalysis', rate: 50 },
  { service: 'Minor Surgical Procedure', rate: 3000 },
  { service: 'Major Surgery', rate: 15000 },
  { service: 'Physiotherapy Session', rate: 120 },
  { service: 'Hospital Facility Fee', rate: 130 },
  { service: 'Medication (per prescription)', rate: 75 },
  { service: 'Dressing & Wound Care', rate: 80 },
  { service: 'IV Fluid Administration', rate: 150 },
];

export function generateInvoices(patients: Patient[], count: number): Invoice[] {
  const invoices: Invoice[] = [];
  const invoiceStatuses: Array<'Paid' | 'Partial' | 'Pending' | 'Overdue'> = ['Paid', 'Paid', 'Paid', 'Partial', 'Pending', 'Overdue'];

  for (let i = 0; i < count; i++) {
    const patient = pick(patients);
    const itemCount = randomInt(1, 5);
    const items = pickN(SERVICES, itemCount).map(s => {
      const qty = randomInt(1, 3);
      return { service: s.service, qty, rate: s.rate, amount: s.rate * qty };
    });
    const total = items.reduce((sum, it) => sum + it.amount, 0);
    const status = pick(invoiceStatuses);
    const paid = status === 'Paid' ? total : status === 'Partial' ? Math.round(total * randomFloat(0.2, 0.8)) : 0;
    const daysBack = randomInt(0, 90);

    invoices.push({
      id: `INV-2026-${String(i + 1).padStart(4, '0')}`,
      patientId: patient.id,
      patient: patient.name,
      date: isoDate(daysAgo(daysBack)),
      amount: total,
      paid,
      status,
      department: pick(SEED_DEPARTMENTS),
      items,
    });
  }
  return invoices;
}

// ---------- Generate inventory ----------
const DRUG_CATALOG: Array<{ name: string; generic: string; category: string; unitPrice: number }> = [
  { name: 'Amoxicillin 500mg', generic: 'Penicillin Antibiotic', category: 'Antibiotics', unitPrice: 1.2 },
  { name: 'Azithromycin 250mg', generic: 'Macrolide Antibiotic', category: 'Antibiotics', unitPrice: 2.5 },
  { name: 'Ciprofloxacin 500mg', generic: 'Fluoroquinolone', category: 'Antibiotics', unitPrice: 1.8 },
  { name: 'Ceftriaxone 1g', generic: 'Cephalosporin', category: 'Antibiotics', unitPrice: 8.0 },
  { name: 'Metronidazole 400mg', generic: 'Nitroimidazole', category: 'Antibiotics', unitPrice: 0.8 },
  { name: 'Paracetamol 500mg', generic: 'Acetaminophen', category: 'Analgesics', unitPrice: 0.2 },
  { name: 'Ibuprofen 400mg', generic: 'NSAID', category: 'Analgesics', unitPrice: 0.5 },
  { name: 'Diclofenac 50mg', generic: 'NSAID', category: 'Analgesics', unitPrice: 0.6 },
  { name: 'Tramadol 50mg', generic: 'Opioid Analgesic', category: 'Analgesics', unitPrice: 1.5 },
  { name: 'Morphine 10mg', generic: 'Opioid', category: 'Analgesics', unitPrice: 3.0 },
  { name: 'Metformin 500mg', generic: 'Biguanide', category: 'Antidiabetics', unitPrice: 0.4 },
  { name: 'Glimepiride 2mg', generic: 'Sulfonylurea', category: 'Antidiabetics', unitPrice: 0.8 },
  { name: 'Insulin Glargine', generic: 'Long-acting Insulin', category: 'Antidiabetics', unitPrice: 25.0 },
  { name: 'Amlodipine 5mg', generic: 'CCB', category: 'Cardiovascular', unitPrice: 0.6 },
  { name: 'Lisinopril 10mg', generic: 'ACE Inhibitor', category: 'Cardiovascular', unitPrice: 0.8 },
  { name: 'Atorvastatin 20mg', generic: 'Statin', category: 'Cardiovascular', unitPrice: 1.0 },
  { name: 'Metoprolol 50mg', generic: 'Beta Blocker', category: 'Cardiovascular', unitPrice: 0.7 },
  { name: 'Losartan 50mg', generic: 'ARB', category: 'Cardiovascular', unitPrice: 0.9 },
  { name: 'Warfarin 5mg', generic: 'Anticoagulant', category: 'Cardiovascular', unitPrice: 0.5 },
  { name: 'Clopidogrel 75mg', generic: 'Antiplatelet', category: 'Cardiovascular', unitPrice: 1.2 },
  { name: 'Omeprazole 20mg', generic: 'PPI', category: 'Gastrointestinal', unitPrice: 0.6 },
  { name: 'Pantoprazole 40mg', generic: 'PPI', category: 'Gastrointestinal', unitPrice: 0.8 },
  { name: 'Ondansetron 4mg', generic: 'Anti-emetic', category: 'Gastrointestinal', unitPrice: 1.5 },
  { name: 'Salbutamol Inhaler', generic: 'Beta-2 Agonist', category: 'Respiratory', unitPrice: 5.0 },
  { name: 'Montelukast 10mg', generic: 'Leukotriene Antagonist', category: 'Respiratory', unitPrice: 1.2 },
  { name: 'Cetirizine 10mg', generic: 'Antihistamine', category: 'Allergy', unitPrice: 0.3 },
  { name: 'Prednisolone 5mg', generic: 'Corticosteroid', category: 'Anti-inflammatory', unitPrice: 0.4 },
  { name: 'Dexamethasone 4mg', generic: 'Corticosteroid', category: 'Anti-inflammatory', unitPrice: 1.0 },
  { name: 'Levothyroxine 50mcg', generic: 'Thyroid Hormone', category: 'Endocrine', unitPrice: 0.5 },
  { name: 'Sertraline 50mg', generic: 'SSRI', category: 'Psychiatry', unitPrice: 0.8 },
  { name: 'Alprazolam 0.5mg', generic: 'Benzodiazepine', category: 'Psychiatry', unitPrice: 0.6 },
  { name: 'Midazolam 5mg', generic: 'Benzodiazepine', category: 'Anesthesia', unitPrice: 3.5 },
  { name: 'Propofol 200mg', generic: 'IV Anesthetic', category: 'Anesthesia', unitPrice: 15.0 },
  { name: 'Heparin 5000IU', generic: 'Anticoagulant', category: 'Cardiovascular', unitPrice: 8.0 },
  { name: 'Normal Saline 500ml', generic: 'NaCl 0.9%', category: 'IV Fluids', unitPrice: 2.0 },
  { name: 'Ringer Lactate 500ml', generic: 'Electrolyte Solution', category: 'IV Fluids', unitPrice: 2.5 },
  { name: 'Dextrose 5% 500ml', generic: 'Glucose Solution', category: 'IV Fluids', unitPrice: 2.0 },
  { name: 'Folic Acid 5mg', generic: 'Vitamin B9', category: 'Supplements', unitPrice: 0.2 },
  { name: 'Calcium + Vit D3', generic: 'Supplement', category: 'Supplements', unitPrice: 0.5 },
  { name: 'Iron Sucrose 100mg', generic: 'IV Iron', category: 'Supplements', unitPrice: 12.0 },
];

export function generateInventory(): InventoryItem[] {
  return DRUG_CATALOG.map((drug, i) => {
    const totalStock = randomInt(100, 1000);
    const stock = randomInt(0, totalStock);
    const reorderLevel = Math.round(totalStock * 0.2);
    const monthsToExpiry = randomInt(-1, 24);
    const expiryDate = new Date(2026, 1 + monthsToExpiry, 1);

    let status: 'Normal' | 'Low' | 'Expiring' | 'Out';
    if (stock === 0) status = 'Out';
    else if (stock < reorderLevel) status = 'Low';
    else if (monthsToExpiry < 2) status = 'Expiring';
    else status = 'Normal';

    return {
      id: `MED-${String(100 + i).padStart(3, '0')}`,
      name: drug.name,
      genericName: drug.generic,
      category: drug.category,
      stock,
      totalStock,
      batch: `BAT-${randomInt(100, 999)}`,
      expiry: formatDate(expiryDate),
      expiryDate: isoDate(expiryDate),
      reorderLevel,
      status,
      unitPrice: drug.unitPrice,
    };
  });
}

// ---------- Generate triage entries ----------
const TRIAGE_SYMPTOMS: Record<string, string[][]> = {
  CRITICAL: [
    ['Chest pain', 'Radiating to left arm', 'Diaphoresis'],
    ['Severe dyspnea', 'SpO2 < 88%', 'Cyanosis'],
    ['Unresponsive', 'GCS < 8', 'Irregular breathing'],
    ['Massive hemorrhage', 'Hypotension', 'Tachycardia'],
    ['Anaphylaxis', 'Stridor', 'Urticaria'],
  ],
  HIGH: [
    ['Severe abdominal pain', 'Rigidity', 'Fever'],
    ['Acute headache', 'Neck stiffness', 'Photophobia'],
    ['Compound fracture', 'Visible bone', 'Severe pain'],
    ['High-grade fever', 'Altered consciousness'],
    ['Severe back pain', 'Lower limb numbness'],
  ],
  MEDIUM: [
    ['Persistent cough', 'Mild fever', 'Fatigue'],
    ['Moderate abdominal pain', 'Nausea'],
    ['Laceration requiring sutures'],
    ['Moderate asthma exacerbation', 'Wheezing'],
    ['Urinary symptoms', 'Flank pain'],
  ],
  LOW: [
    ['Mild headache', 'No red flags'],
    ['Minor sprain', 'Swelling'],
    ['Upper respiratory symptoms'],
    ['Follow-up wound check'],
    ['Prescription refill needed'],
  ],
};

export function generateTriageEntries(patients: Patient[], count: number): TriageEntry[] {
  const entries: TriageEntry[] = [];
  const priorities: Array<'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW'> = ['CRITICAL', 'HIGH', 'HIGH', 'MEDIUM', 'MEDIUM', 'MEDIUM', 'LOW'];
  const triageStatuses: Array<'pending' | 'reviewing' | 'admitted' | 'discharged'> = ['pending', 'pending', 'reviewing', 'admitted', 'discharged'];

  for (let i = 0; i < count; i++) {
    const patient = pick(patients);
    const priority = pick(priorities);
    const symptoms = pick(TRIAGE_SYMPTOMS[priority]);
    const minutesAgo = randomInt(1, 180);

    entries.push({
      id: `T-${String(900 + i).padStart(3, '0')}`,
      patientId: patient.id,
      patient: patient.name,
      age: patient.age,
      symptoms,
      priority,
      time: minutesAgo < 60 ? `${minutesAgo}m ago` : `${Math.round(minutesAgo / 60)}h ago`,
      status: pick(triageStatuses),
    });
  }
  return entries;
}

// ============================================================
// GENERATE AND EXPORT ALL DATA
// ============================================================

export const PATIENTS = generatePatients(1040);
export const DOCTORS = generateDoctors(80);
export const NURSES = generateNurses(25);
export const STAFF = generateStaff(15);

// Combined staff for user management views
export const ALL_CLINICAL_STAFF: StaffMember[] = [
  ...DOCTORS.map(d => ({
    id: d.id,
    name: d.name,
    role: 'Doctor',
    department: d.department,
    email: d.email,
    phone: d.phone,
    status: 'Active' as const,
    lastActive: relativeTime(randomInt(0, 2)),
  })),
  ...NURSES.map(n => ({
    id: n.id,
    name: n.name,
    role: n.role,
    department: n.department,
    email: n.email,
    phone: n.phone,
    status: n.status === 'Active' ? 'Active' as const : 'Inactive' as const,
    lastActive: n.lastActive,
  })),
  ...STAFF,
];

export const APPOINTMENTS = generateAppointments(PATIENTS, DOCTORS, 500);
export const LAB_RESULTS = generateLabResults(PATIENTS, DOCTORS, 300);
export const INVOICES = generateInvoices(PATIENTS, 250);
export const INVENTORY = generateInventory();
export const TRIAGE_ENTRIES = generateTriageEntries(PATIENTS, 25);

// ---------- Aggregate stats ----------
export const DASHBOARD_STATS = {
  todayAppointments: APPOINTMENTS.filter(a => a.date === isoDate(daysAgo(0))).length || 42,
  patientsAdmitted: PATIENTS.filter(p => p.type === 'Inpatient' && p.status === 'Active').length,
  availableBeds: 200 - PATIENTS.filter(p => p.type === 'Inpatient' && p.status === 'Active').length,
  pendingLabResults: LAB_RESULTS.filter(r => r.status === 'Pending' || r.status === 'Processing').length,
  todayRevenue: INVOICES.filter(inv => inv.date === isoDate(daysAgo(0))).reduce((s, inv) => s + inv.paid, 0),
  pendingPayments: INVOICES.filter(inv => inv.status === 'Pending' || inv.status === 'Overdue').reduce((s, inv) => s + (inv.amount - inv.paid), 0),
  insurancePending: INVOICES.filter(inv => inv.status === 'Partial').length,
  monthlyRevenue: INVOICES.filter(inv => {
    const d = new Date(inv.date);
    return d.getMonth() === 1 && d.getFullYear() === 2026;
  }).reduce((s, inv) => s + inv.paid, 0),
  lowStockAlerts: INVENTORY.filter(it => it.status === 'Low' || it.status === 'Out').length,
  expiringSoon: INVENTORY.filter(it => it.status === 'Expiring').length,
  todayDispensed: randomInt(40, 120),
  totalInventoryItems: INVENTORY.length,
};

export const BED_OCCUPANCY: BedInfo[] = (() => {
  const totalBeds = 200;
  const occupied = PATIENTS.filter(p => p.type === 'Inpatient' && p.status === 'Active').length;
  const maintenance = randomInt(3, 8);
  const reserved = randomInt(2, 6);
  const available = Math.max(0, totalBeds - occupied - maintenance - reserved);
  return [
    { label: 'Occupied', value: Math.round((occupied / totalBeds) * 100), color: '#FFCDA2', count: occupied },
    { label: 'Available', value: Math.round((available / totalBeds) * 100), color: '#7FB685', count: available },
    { label: 'Maintenance', value: Math.round((maintenance / totalBeds) * 100), color: '#B8A99A', count: maintenance },
    { label: 'Reserved', value: Math.round((reserved / totalBeds) * 100), color: '#FFE4C9', count: reserved },
  ];
})();

// ---------- Test catalog (for lab ordering) ----------
export const TEST_CATALOG: Record<string, Array<{ id: string; name: string; category: string; price: number }>> = {};
LAB_TESTS.forEach((test, i) => {
  if (!TEST_CATALOG[test.category]) TEST_CATALOG[test.category] = [];
  TEST_CATALOG[test.category].push({
    id: `T-${String(i + 1).padStart(3, '0')}`,
    name: test.name,
    category: test.category,
    price: test.price,
  });
});

// ---------- Quick lookup helpers ----------
export function getPatientById(id: string): Patient | undefined {
  return PATIENTS.find(p => p.id === id);
}

export function getDoctorById(id: string): Doctor | undefined {
  return DOCTORS.find(d => d.id === id);
}

export function getPatientAppointments(patientId: string): Appointment[] {
  return APPOINTMENTS.filter(a => a.patientId === patientId);
}

export function getDoctorAppointments(doctorId: string): Appointment[] {
  return APPOINTMENTS.filter(a => a.doctorId === doctorId);
}

export function getPatientLabResults(patientId: string): LabResult[] {
  return LAB_RESULTS.filter(r => r.patientId === patientId);
}

export function getPatientInvoices(patientId: string): Invoice[] {
  return INVOICES.filter(inv => inv.patientId === patientId);
}

export function getDepartmentDoctors(dept: string): Doctor[] {
  return DOCTORS.filter(d => d.department === dept);
}

export function getDepartmentPatients(dept: string): Patient[] {
  const deptDoctorIds = getDepartmentDoctors(dept).map(d => d.id);
  const patientIds = new Set(APPOINTMENTS.filter(a => deptDoctorIds.includes(a.doctorId)).map(a => a.patientId));
  return PATIENTS.filter(p => patientIds.has(p.id));
}

export function getDepartmentNurses(dept: string): Nurse[] {
  return NURSES.filter(n => n.department === dept);
}

// ---------- Summary ----------
if (typeof process !== 'undefined' && process.env.NODE_ENV === 'development') {
  logInfo(`[Kognith Seed] Generated: ${PATIENTS.length} patients, ${DOCTORS.length} doctors, ${NURSES.length} nurses, ${STAFF.length} staff, ${APPOINTMENTS.length} appointments, ${LAB_RESULTS.length} lab results, ${INVOICES.length} invoices, ${INVENTORY.length} inventory items, ${TRIAGE_ENTRIES.length} triage entries`);
}
