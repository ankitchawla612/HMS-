# Kognith HMS — Global Data Integration Plan

> **Date:** Feb 17, 2026
> **Scope:** Eliminate all hardcoded/fake names across the dashboard. Every doctor, patient, nurse, and staff name displayed anywhere in the UI must be backed by a real entity from `lib/data/seed.ts`. Establish integration rules for all future components.

---

## Table of Contents

1. [Problem Statement](#problem-statement)
2. [Current Integration Status](#current-integration-status)
3. [Complete Audit: Every Hardcoded Name](#complete-audit-every-hardcoded-name)
4. [Architecture: seed-helpers.ts Bridge Layer](#architecture-seed-helpersts-bridge-layer)
5. [File-by-File Fix Plan](#file-by-file-fix-plan)
6. [Integration Contract for Future Components](#integration-contract-for-future-components)
7. [Seed Data Extensions for User Journey Widgets](#seed-data-extensions-for-user-journey-widgets)
8. [Implementation Phases](#implementation-phases)

---

## Problem Statement

The seed data generator (`lib/data/seed.ts`) produces **1,040 patients, 80 doctors, 25 nurses, 15 staff** — but only 9 out of 24+ data-consuming files actually import from it. The remaining files use **128+ hardcoded fictional names** (Tony Stark, Bruce Wayne, Walter White, Dr. Strange, etc.) with fake IDs that don't link to any profile in the system.

**Result:** Clicking "Tony Stark" in the Orthopedics department board leads nowhere. The name doesn't exist in the patient directory. The doctor "Dr. Strange" has no profile, no schedule, no appointments. The system is cosmetically populated but structurally disconnected.

**Goal:** Every name in the UI is a clickable, traceable entity backed by seed data. Doctor → has profile, schedule, appointments. Patient → has EMR, labs, billing. Nurse → has shift, department, ward assignment.

---

## Current Integration Status

### Already Integrated (9 components)

| Component | Imports |
|-----------|---------|
| `components/dashboard/StatsGrid.tsx` | `DASHBOARD_STATS` |
| `components/dashboard/AppointmentTimeline.tsx` | `APPOINTMENTS` |
| `components/dashboard/BedOccupancyChart.tsx` | `BED_OCCUPANCY` |
| `components/dashboard/TriageFeed.tsx` | `TRIAGE_ENTRIES` |
| `components/billing/BillingDashboard.tsx` | `INVOICES`, `DASHBOARD_STATS` |
| `components/laboratory/LaboratoryModule.tsx` | `TEST_CATALOG`, `LAB_RESULTS` |
| `components/appointments/BookingModal.tsx` | `PATIENTS` |
| `components/appointments/WeeklyCalendar.tsx` | `APPOINTMENTS` |
| `components/settings/UserManagement.tsx` | `ALL_CLINICAL_STAFF`, `NURSES`, `STAFF` |

### NOT Integrated (14 files with hardcoded names)

| File | Hardcoded Names | Severity |
|------|----------------|----------|
| `lib/data/departments.ts` | 93 names (59 patients + 34 doctors/staff) across 22 depts | CRITICAL |
| `context/AuthContext.tsx` | 6 demo user names | HIGH |
| `components/emergency/EmergencyBanner.tsx` | 1 patient name | MEDIUM |
| `components/pharmacy/ClinicalDashboard.tsx` | 4 patient names | MEDIUM |
| `components/pharmacy/CompoundingQueue.tsx` | 3 patient names | MEDIUM |
| `components/doctors/DoctorSchedule.tsx` | 4 patient names + 1 doctor name | MEDIUM |
| `components/doctors/PrescriptionModal.tsx` | 1 patient name + 1 doctor name | MEDIUM |
| `components/reports/AnalyticsDashboard.tsx` | 3 doctor names | MEDIUM |
| `app/patients/mock-id/page.tsx` | 1 full patient profile | MEDIUM |
| `app/anesthesia/page.tsx` | 4 patient names | MEDIUM |
| `app/opd/page.tsx` | 1 doctor name | LOW |
| `components/opd/AppointmentList.tsx` | 3 patient names | LOW |
| `components/settings/SettingsDashboard.tsx` | 3 staff names in audit logs | LOW |

**Total: ~128 hardcoded human names across 14 files.**

---

## Complete Audit: Every Hardcoded Name

### 1. `lib/data/departments.ts` — 93 Names

#### Hardcoded Patient Names (59 across 22 departments)

| Department | Patients | IDs Used |
|-----------|----------|----------|
| Cardiology | James Wilson (STEMI), Esther Green, Robert Fox, Michael Brown | C-101 to C-104 |
| Pediatrics | Baby Boy Smith, Baby Girl Jones, Tommy Chen, Sarah Miller, Twin A Davis | P-001 to P-005 |
| Obstetrics | Maria Garcia, Linda Kim, Jennifer Wu, Rachel Green | O-201 to O-204 |
| Neurology | Arthur Dent, Ford Prefect, Marvin Paranoid | N-401 to N-403 |
| Oncology | Ellen Ripley, Sarah Connor, John McClane | Onc-01 to Onc-03 |
| Orthopedics | Tony Stark, Steve Rogers, Bruce Wayne | Ortho-1 to Ortho-3 |
| Radiology | Dana Scully, Fox Mulder, Walter Skinner | R-01 to R-03 |
| Gastroenterology | Anthony Bourdain, Gordon Ramsay, Bobby Flay | GI-1 to GI-3 |
| Nephrology | Matt Murdock, Foggy Nelson, Karen Page | Neo-01 to Neo-03 |
| Pulmonology | Walter White, Skyler White, Hank Schrader | Pul-01 to Pul-03 |
| ENT | Phineas Flynn, Ferb Fletcher, Candace Flynn | ENT-01 to ENT-03 |
| Emergency | Bruce Banner, Natasha Romanoff, Clint Barton | ER-01 to ER-03 |
| Endocrinology | Steve Rogers, Bucky Barnes, Sam Wilson | Endo-01 to Endo-03 |
| Gynecology | Wanda Maximoff, Carol Danvers, Gamora Zen | Gyn-01 to Gyn-03 |
| Internal Medicine | Greg House, James Wilson, Robert Chase | IM-01 to IM-03 |
| Ophthalmology | Matt Murdock, Scott Summers, Nick Fury | Eye-01 to Eye-03 |
| Psychiatry | Tyler Durden, Marla Singer, Robert Paulson | MH-01 to MH-03 |
| Surgery | Bruce Wayne, Arthur Curry, Victor Stone | Surg-01 to Surg-03 |
| Urology | Hank Hill, Dale Gribble, Cotton Hill | U-01 to U-03 |
| Dermatology | Peter Parker, Bruce Banner, Tony Stark | D-01 to D-03 |
| ICU | Steve Rogers, Bucky Barnes | ICU-01 to ICU-02 |
| OT | Tony Stark | OT-01 |
| Anesthesia | Natasha Romanoff | An-01 |

**None of these IDs match seed.ts format (`P-1000` to `P-2039`).**

#### Hardcoded Doctor/Staff Names (34 across 22 departments)

| Department | Staff Names |
|-----------|------------|
| Cardiology | Dr. Sharma (x2), Dr. Lee, Dr. Patel |
| Neurology | Dr. Zaphod, Dr. Trillian, Dr. Eddie |
| Orthopedics | Dr. Strange, Dr. Banner, Dr. Grayson |
| Radiology | Rad. Miller (x2), Rad. Scully |
| Pulmonology | Tech. Jesse, RN Marie, Tech. Gus |
| ENT | Dr. Doofenshmirtz, Dr. Perry, Audiologist Stacy |
| Obstetrics | Dr. Wilson (widget) |
| Gynecology | Dr. Agatha, Dr. Rambeau, Dr. Quill |
| Ophthalmology | Dr. Nelson, Dr. Grey, Dr. Hill |
| Dermatology | Dr. Octavius, Dr. Stern, Dr. Richards |
| Surgery | Dr. Alfred, Dr. Mera, Dr. Silas |
| Urology | Dr. Barber, Dr. Boomhauer, Dr. Khan |
| Internal Medicine | Team Foreman, Team Cameron, Team House |
| OT | Dr. Strange |
| Anesthesia | Dr. Banner |
| Endocrinology | Dr. House (KPI subtext) |

**None of these match seed.ts doctor names (`Dr. {FirstName} {LastName}` format, IDs `D-100` to `D-179`).**

### 2. `context/AuthContext.tsx` — 6 Names

| Role | Hardcoded Name | Hardcoded Department |
|------|---------------|---------------------|
| DOCTOR | "Dr. Marcus Thorne" | "Surgery" |
| NURSE | "Head Nurse Elena" | "General" |
| BILLING | "Fin. Executive Sarah" | "General" |
| PATIENT | "Sarah Jenkins" | "General" |
| SUPER_ADMIN | "System Architect" | "General" |
| HOSPITAL_ADMIN | "Admin Alex" | "General" |

### 3. `components/emergency/EmergencyBanner.tsx` — 1 Name

- Line 36-37: `"Harold Simmons"` with ID `"EM-9021"`, condition `"Acute Cardiac Distress"`

### 4. `components/pharmacy/ClinicalDashboard.tsx` — 4 Names

- `"John Doe"` (P-101), `"Jane Smith"` (P-102), `"Robert Wilson"` (P-103), `"Emily Brown"` (P-104)
- In `MED_REC_QUEUE` array with ward assignments and alerts

### 5. `components/pharmacy/CompoundingQueue.tsx` — 3 Names

- `"John Doe"` (IV-501), `"Baby Girl Smith"` (TPN-202), `"Robert Wilson"` (CH-303)
- In `COMPOUNDING_QUEUE` array

### 6. `components/doctors/DoctorSchedule.tsx` — 5 Names

- Patients: `"Alice J."`, `"Michael R."`, `"John Doe"` in `MOCK_APPOINTMENTS`
- Doctor: `"Dr. James Wilson"` as the schedule owner (line 80)

### 7. `components/doctors/PrescriptionModal.tsx` — 2 Names

- Patient: `"Maya Kapoor"` (lines 141, 328)
- Doctor fallback: `"Dr. James Wilson"` (line 398)
- Note: `MOCK_DRUGS` (8 drug names) are medication names, not people — these can stay

### 8. `components/reports/AnalyticsDashboard.tsx` — 3 Names

- `"Dr. Sarah Jenkins"` — Cardiology, 124 patients, 4.9 score
- `"Dr. Marcus Thorne"` — Surgery, 89 patients, 4.8 score
- `"Dr. Elena Rodriguez"` — Emergency, 156 patients, 4.7 score
- Also has `PATIENT_VOLUME_DATA`, `DEPT_PERFORMANCE`, `REVENUE_BREAKDOWN` with hardcoded numbers (not names — lower priority)

### 9. `app/patients/mock-id/page.tsx` — 1 Full Profile

- Complete `MOCK_PATIENT` object: `"Sarah"` `"Jenkins"`, age 32, P-8842, with full demographics
- ID `P-8842` doesn't exist in seed (seed range: `P-1000` to `P-2039`)

### 10. `app/anesthesia/page.tsx` — 4 Names

- `"John Doe"` (P-101), `"Sarah Jenkins"` (P-105), `"Michael Brown"` (P-108), `"Emily White"` (P-112)
- In `PATIENT_JOURNEY` array with phase/room/status data

### 11. `app/opd/page.tsx` — 1 Name

- `"Dr. Sarah Chen"` hardcoded in Active Consultants sidebar with initials "SC"

### 12. `components/opd/AppointmentList.tsx` — 3 Names

- `"Rahul Sharma"`, `"Anjali Gupta"`, `"Vikram Singh"` in inline mock data (lines 13-18)

### 13. `components/settings/SettingsDashboard.tsx` — 3 Names

- Audit logs: `"Dr. Sarah Chen"`, `"Admin"`, `"Nurse Joy"` with actions and timestamps

---

## Architecture: seed-helpers.ts Bridge Layer

### Why a Bridge Layer?

`seed.ts` generates raw arrays. Components need department-scoped, role-filtered, format-specific data. A bridge layer (`seed-helpers.ts`) provides convenience functions so that each component doesn't have to reinvent filtering logic.

### Architecture Diagram

```
┌─────────────────────────────────────────────────────────┐
│                      seed.ts                             │
│  PATIENTS (1040) | DOCTORS (80) | NURSES (25) | STAFF   │
│  APPOINTMENTS | LAB_RESULTS | INVOICES | INVENTORY       │
│  + lookup helpers: getPatientById, getDoctorById, etc.  │
└────────────────────────┬────────────────────────────────┘
                         │
              ┌──────────▼──────────┐
              │   seed-helpers.ts    │ ← NEW FILE
              │                     │
              │ Department scoping: │
              │  getDeptPatients()  │
              │  getDeptDoctors()   │
              │  getDeptNurses()    │
              │  getDeptInpatients()│
              │                     │
              │ Special filters:    │
              │  getPediatricPts()  │
              │  getFemalePatients()│
              │  getTopDoctors()    │
              │  getEmergencyPt()   │
              │                     │
              │ View builders:      │
              │  buildDeptMainView()│
              │  getDemoUser()      │
              │  getAuditEntries()  │
              │                     │
              │ Journey helpers:    │
              │  getDeptAppts()     │
              │  getDeptLabResults()│
              │  getDeptInvoices()  │
              │  getDeptInventory() │
              │  getStaffByRole()   │
              └──────────┬──────────┘
                         │
         ┌───────────────┼───────────────┐
         │               │               │
    ┌────▼────┐    ┌────▼─────┐   ┌────▼────────┐
    │ Existing │    │ Dept     │   │ Future User │
    │ 14 files │    │ Config   │   │ Journey     │
    │ (fixes)  │    │ (22 depts)│  │ Components  │
    └─────────┘    └──────────┘   └─────────────┘
```

### Key Functions in seed-helpers.ts

| Function | Signature | Purpose |
|----------|-----------|---------|
| `getDeptPatients` | `(deptKey: string, count: number) → Patient[]` | N patients linked to a department |
| `getDeptDoctors` | `(deptKey: string, count: number) → Doctor[]` | N doctors for a department |
| `getDeptNurses` | `(deptKey: string, count: number) → Nurse[]` | N nurses for a department |
| `getDeptInpatients` | `(deptKey: string) → Patient[]` | Inpatients in a department (for ward boards) |
| `getPediatricPatients` | `(count: number) → Patient[]` | Patients age < 18 (for Pediatrics/NICU) |
| `getFemalePatients` | `(deptKey: string, count: number) → Patient[]` | Female patients (for OB/GYN) |
| `buildDeptMainViewData` | `(deptKey: string, clinicalRows: any[]) → DeptViewEntry[]` | Injects real names into department board templates |
| `getDemoUser` | `(role: string) → {id, name, department}` | Maps RBAC role to real seed entity |
| `getEmergencyPatient` | `() → Patient` | Returns an emergency department patient |
| `getTopDoctors` | `(count: number) → Doctor[]` | Top-rated doctors (for analytics) |
| `getAuditTrailEntries` | `() → AuditEntry[]` | Audit logs with real staff names |
| `getDeptAppointments` | `(deptKey: string, count: number) → Appointment[]` | Department-scoped appointments |
| `getDeptLabResults` | `(deptKey: string, count: number) → LabResult[]` | Department-scoped lab results |
| `getDeptInvoices` | `(deptKey: string, count: number) → Invoice[]` | Department-scoped invoices |
| `getDeptInventory` | `(category: string) → InventoryItem[]` | Inventory by drug category |
| `getStaffByRole` | `(role: string, count: number) → StaffMember[]` | Staff filtered by role |

### Department Key Mapping

```
DEPT_KEY_TO_SEED = {
  cardiology     → "Cardiology"
  neurology      → "Neurology"
  orthopedics    → "Orthopedics"
  pediatrics     → "Pediatrics"
  dermatology    → "Dermatology"
  internal_medicine → "Internal Medicine"
  surgery        → "Surgery"
  emergency      → "Emergency"
  oncology       → "Oncology"
  gastroenterology → "Gastroenterology"
  pulmonology    → "Pulmonology"
  nephrology     → "Nephrology"
  endocrinology  → "Endocrinology"
  ophthalmology  → "Ophthalmology"
  ent            → "ENT"
  psychiatry     → "Psychiatry"
  obstetrics     → "Obstetrics"
  gynecology     → "Gynecology"
  urology        → "Urology"
  radiology      → "Radiology"
  icu            → "Surgery"      (cross-department: draws from Surgery + Emergency)
  ot             → "Surgery"      (Operating Theatre = surgical patients)
  anesthesia     → "Surgery"      (Perioperative = surgical patients)
}
```

---

## File-by-File Fix Plan

### Fix 1: `lib/data/departments.ts` (93 names — BIGGEST)

**Strategy:** Keep clinical context (procedures, statuses, diagnoses) as static templates. Replace identity data (names, IDs) with seed-backed values via `buildDeptMainViewData()`.

**Before (Cardiology):**
```typescript
data: [
  { id: "C-101", patient: "James Wilson (STEMI)", procedure: "PCI - LAD Stent", status: "In-Lab", time: "22m", staff: "Dr. Sharma" },
  { id: "C-102", patient: "Esther Green", procedure: "Diagnostic Angio", status: "Prep", time: "10:00 AM", staff: "Dr. Lee" },
]
```

**After (Cardiology):**
```typescript
data: buildDeptMainViewData('cardiology', [
  { procedure: "PCI - LAD Stent", status: "In-Lab", time: "22m" },
  { procedure: "Diagnostic Angio", status: "Prep", time: "10:00 AM" },
  { procedure: "Pace Maker Impl.", status: "Recovery", time: "Post-op" },
  { procedure: "TAVR", status: "Scheduled", time: "1:00 PM" },
])
```

`buildDeptMainViewData` automatically pulls N Cardiology patients + N Cardiology doctors from seed and injects `id`, `patient`, `patientId`, `staff`, `staffId` into each row.

**All 22 departments follow this pattern.** Special handling:

| Department | Special Handling |
|-----------|-----------------|
| Pediatrics | Use `getPediatricPatients()` — filters by age < 18 |
| Obstetrics | Use `getFemalePatients('obstetrics', N)` — female only |
| Gynecology | Use `getFemalePatients('gynecology', N)` — female only |
| ICU / OT / Anesthesia | Use Surgery + Emergency patient/doctor pools |

**Widget staff references** (e.g., `"OB Attending", value: "Dr. Wilson"`):
```typescript
{ label: "OB Attending", value: getDeptDoctors('obstetrics', 1)[0].name, status: "good" }
```

**Widget patient references** (e.g., `"CGM Failure", value: "Steve Rogers"`):
```typescript
{ label: "CGM Failure", value: getDeptPatients('endocrinology', 1)[0].name, status: "warning" }
```

### Fix 2: `context/AuthContext.tsx` (6 names)

Replace the demo user switch statement with `getDemoUser(role)`:

```typescript
import { getDemoUser } from '@/lib/data/seed-helpers';

// Replace lines 56-66:
const demoInfo = getDemoUser(role);
const simulatedUser: User = {
  id: demoInfo.id,
  name: demoInfo.name,
  role: role,
  department: demoInfo.department,
};
```

**Mapping:**
- `DOCTOR` → `DOCTORS[0]` (real name, real department, real ID)
- `NURSE` → `NURSES[0]`
- `BILLING` → first STAFF with role `"Billing Executive"`
- `PATIENT` → `PATIENTS[0]`
- `SUPER_ADMIN` → `STAFF[last]` with department `"Administration"`
- `HOSPITAL_ADMIN` → `STAFF[0]` with department `"Administration"`

### Fix 3: `components/emergency/EmergencyBanner.tsx` (1 name)

```typescript
import { getEmergencyPatient } from '@/lib/data/seed-helpers';
const ep = getEmergencyPatient();

// Replace hardcoded state:
{ id: ep.id, name: ep.name, triage: "EMERGENCY", waitTime: 14, condition: ep.primaryDiagnosis }
```

### Fix 4: `components/pharmacy/ClinicalDashboard.tsx` (4 names)

```typescript
import { PATIENTS } from '@/lib/data/seed';

const MED_REC_QUEUE = [
  { id: PATIENTS[0].id, name: PATIENTS[0].name, ward: "Ward 5", status: "Pending", priority: "High", alerts: [`Allergy: ${PATIENTS[0].allergies[0]}`] },
  { id: PATIENTS[1].id, name: PATIENTS[1].name, ward: "ICU A", status: "In-Review", priority: "Critical", alerts: ["High Dose Warning"] },
  { id: PATIENTS[2].id, name: PATIENTS[2].name, ward: "Ward 2", status: "Completed", priority: "Normal", alerts: [] },
  { id: PATIENTS[3].id, name: PATIENTS[3].name, ward: "ER", status: "Pending", priority: "Emergency", alerts: ["Interaction: Aspirin/Warfarin"] },
];
```

### Fix 5: `components/pharmacy/CompoundingQueue.tsx` (3 names)

```typescript
import { PATIENTS } from '@/lib/data/seed';

const COMPOUNDING_QUEUE = [
  { id: "IV-501", patient: PATIENTS[4].name, items: ["Vancomycin 1g", "NS 250ml"], ... },
  { id: "TPN-202", patient: PATIENTS[5].name, items: ["Neonatal TPN", "Lipids"], ... },
  { id: "CH-303", patient: PATIENTS[6].name, items: ["5-FU 2400mg", "Oxaliplatin"], ... },
];
```

### Fix 6: `components/doctors/DoctorSchedule.tsx` (5 names)

```typescript
import { DOCTORS, getDoctorAppointments } from '@/lib/data/seed';

// Replace MOCK_APPOINTMENTS with real appointment data:
const currentDoctor = DOCTORS[0];
const realAppts = getDoctorAppointments(currentDoctor.id).slice(0, 4);
const APPOINTMENTS_DATA = [
  ...realAppts.map(a => ({ id: a.id, title: a.type, patient: a.patientName, time: a.startTime, duration: `${a.duration}m`, type: 'booked' })),
  { id: "brk", title: "Break", time: "11:00 AM", duration: "30m", type: "break" },
  { id: "avl", title: "Available", time: "04:30 PM", duration: "30m", type: "available" },
];

// Replace "Dr. James Wilson" with currentDoctor.name
```

### Fix 7: `components/doctors/PrescriptionModal.tsx` (2 names)

```typescript
import { PATIENTS, DOCTORS } from '@/lib/data/seed';

// "Maya Kapoor" (lines 141, 328) → PATIENTS[20].name
// "Dr. James Wilson" (line 398 fallback) → DOCTORS[0].name
// MOCK_DRUGS stays — they're drug names, not people
```

### Fix 8: `components/reports/AnalyticsDashboard.tsx` (3 names)

```typescript
import { getTopDoctors } from '@/lib/data/seed-helpers';

const topDocs = getTopDoctors(3);
// Replace hardcoded "Leading Practitioners" table with topDocs.map(...)
// Each doc has: name, department, appointmentsToday, satisfaction, rating
```

### Fix 9: `app/patients/mock-id/page.tsx` (1 full profile)

```typescript
import { PATIENTS } from '@/lib/data/seed';

const seedPt = PATIENTS[0];
const MOCK_PATIENT = {
  id: seedPt.id,
  firstName: seedPt.name.split(' ')[0],
  lastName: seedPt.name.split(' ')[1] || '',
  age: seedPt.age,
  gender: seedPt.gender,
  bloodType: seedPt.bloodGroup,
  phone: seedPt.phone,
  email: seedPt.email,
  address: seedPt.address,
  lastVisit: seedPt.lastVisit,
  totalVisits: 14,
  outstandingBalance: "$120.00",
  allergies: seedPt.allergies,
  insurance: { provider: seedPt.insurance, status: "Active" },
};
```

### Fix 10: `app/anesthesia/page.tsx` (4 names)

```typescript
import { PATIENTS } from '@/lib/data/seed';

const anesPts = PATIENTS.slice(30, 34);
const PATIENT_JOURNEY = [
  { name: anesPts[0].name, mrn: anesPts[0].id, phase: "Intra-op", ... },
  { name: anesPts[1].name, mrn: anesPts[1].id, phase: "PACU / Recovery", ... },
  { name: anesPts[2].name, mrn: anesPts[2].id, phase: "Holding / Block Room", ... },
  { name: anesPts[3].name, mrn: anesPts[3].id, phase: "Pre-op Clinic", ... },
];
```

### Fix 11: `app/opd/page.tsx` (1 name)

```typescript
import { getDeptDoctors } from '@/lib/data/seed-helpers';

const opdDoc = getDeptDoctors('cardiology', 1)[0];
// Replace "Dr. Sarah Chen" → opdDoc.name
// Replace initials "SC" → opdDoc.name.split(' ').map(n => n[0]).join('')
```

### Fix 12: `components/opd/AppointmentList.tsx` (3 names)

```typescript
import { APPOINTMENTS } from '@/lib/data/seed';

useEffect(() => {
  const todayAppts = APPOINTMENTS.slice(0, 3);
  setAppointments(todayAppts.map((a, i) => ({
    id: i + 1,
    patient: a.patientName,
    time: a.startTime,
    status: a.status === 'completed' ? 'Completed' : a.status === 'in-progress' ? 'Checked In' : 'Pending',
    reason: a.type,
  })));
}, []);
```

### Fix 13: `components/settings/SettingsDashboard.tsx` (3 names)

```typescript
import { getAuditTrailEntries } from '@/lib/data/seed-helpers';

const auditLogs = getAuditTrailEntries();
// Returns entries with DOCTORS[0].name, STAFF[0].name, NURSES[0].name
```

### Fix 14: `lib/data/seed.ts` (Minor additions)

- Export `SEED_DEPARTMENTS` array (already done — renamed from `DEPARTMENTS`)
- Add `getDepartmentNurses(dept)` helper (already done)
- Guard console.log with `process.env.NODE_ENV === 'development'` (already done)

---

## Integration Contract for Future Components

All new components from `PLAN_SEGMENTED_ACCESS_AND_USER_JOURNEYS.md` (~50 components, ~150 widgets) MUST follow these rules:

### Rule 1: Zero Hardcoded Human Names

Every patient name, doctor name, nurse name, and staff name must come from `seed.ts` via `seed-helpers.ts`. No exceptions. No "John Doe". No "Dr. Smith". No placeholder names.

### Rule 2: Use Department-Scoped Helpers

| Component Type | Required Helpers |
|---------------|-----------------|
| **Doctor Dashboard** — my patients | `getDeptPatients(user.department, N)` |
| **Doctor Dashboard** — my appointments | `getDeptAppointments(user.department, N)` |
| **Doctor Dashboard** — pending lab results | `getDeptLabResults(user.department, N)` |
| **Nurse Dashboard** — ward bed board | `getDeptInpatients(user.department)` |
| **Nurse Dashboard** — medication due | Seed extension: `getPatientMedications(patientId)` |
| **Billing Dashboard** — department revenue | `getDeptInvoices(deptKey, N)` |
| **Billing Dashboard** — doctor revenue | `DOCTORS` + `APPOINTMENTS` cross-join |
| **HR Dashboard** — staff census | `getStaffByRole(role, N)` |
| **HR Dashboard** — shift coverage | `NURSES` + `DOCTORS` grouped by department/shift |
| **Lab Dashboard** — sample pipeline | `LAB_RESULTS` filtered by status |
| **Pharmacist Dashboard** — dispensing queue | `INVENTORY` + seed extension prescriptions |
| **Radiologist Dashboard** — imaging worklist | Seed extension: imaging orders |
| **Patient Portal** — my data | `getPatientById(user.id)` + all `getPatient*` helpers |

### Rule 3: Specialty Dashboards Must Use Department Scoping

Each of the 20 specialty dashboards (Cardiologist, Neurologist, Gastroenterologist, etc.) must:
- Pull patients: `getDeptPatients(specialtyDeptKey, N)`
- Pull doctors: `getDeptDoctors(specialtyDeptKey, N)`
- Pull lab results: `getDeptLabResults(specialtyDeptKey, N)`
- Pull appointments: `getDeptAppointments(specialtyDeptKey, N)`
- Clinical context (procedures, protocols, scoring systems) = static config
- Names and IDs = always from seed

### Rule 4: Patient EMR Chart — All Tabs Must Use Seed Lookups

All EMR tab components must:
- Receive `patientId` as prop
- Use `getPatientLabResults(patientId)` for lab data
- Use `getPatientInvoices(patientId)` for billing data
- Use `getPatientAppointments(patientId)` for visit history
- Doctor names in results must resolve via `getDoctorById()`

### Rule 5: Cross-Module Widgets Must Join Seed Data

- **Billing → Pharmacy:** `INVOICES` + `INVENTORY` joined on department
- **Billing → Lab:** `LAB_RESULTS` grouped by `orderedBy` doctor → department
- **Billing → Radiology:** Seed extension imaging orders → billing items
- **HR → Utilization:** `APPOINTMENTS.filter(a => a.doctorId === id).length` per doctor
- **HR → Nursing:** `NURSES` grouped by department × shift for coverage matrix
- **HR → Beds:** `BED_OCCUPANCY` + `PATIENTS.filter(p => p.type === 'Inpatient')`

---

## Seed Data Extensions for User Journey Widgets

The current seed covers patients, doctors, nurses, staff, appointments, labs, invoices, inventory, triage. The user journey widgets need additional data types:

| Data Type | ~Count | Generator Pattern | Used By |
|-----------|--------|-------------------|---------|
| **Imaging Orders** | 200 | Link PATIENTS × modalities (X-Ray, CT, MRI, USG, Mammo) with status/priority | Radiologist worklist, Patient imaging tab |
| **Vital Signs** | 500 | Link PATIENTS × timestamps × vitals (BP, HR, Temp, SpO2, RR) | Nurse ward board, Patient vitals tab, Doctor rounding |
| **Nursing Tasks** | 100 | Link PATIENTS × task types (vitals check, med admin, wound care, I/O) | Nurse task queue, MAR |
| **Prescriptions** | 300 | Link PATIENTS × DOCTORS × INVENTORY drugs with dosage/frequency | Pharmacy dispensing, Doctor Rx, Patient meds tab, Drug interaction checker |
| **Shift Records** | 80 | Link DOCTORS/NURSES × departments × dates × shift types | HR duty roster, Shift coverage matrix |
| **Encounters** | 200 | Link PATIENTS × DOCTORS × dates with SOAP notes and diagnoses | Patient encounter history, EMR timeline |

All generated using the same seeded RNG pattern in `seed.ts`, linking to existing IDs.

---

## Implementation Phases

### Phase 1: Foundation
1. Create `lib/data/seed-helpers.ts` with all bridge functions
2. Finalize `seed.ts` exports (SEED_DEPARTMENTS, getDepartmentNurses — already done)

### Phase 2: AuthContext
3. Wire `context/AuthContext.tsx` to `getDemoUser()`

### Phase 3: departments.ts (biggest)
4. Transform all 22 department `mainView.data` arrays to use `buildDeptMainViewData()`
5. Replace all widget staff/patient name references

### Phase 4: Components (11 files)
6. Fix files #3-13 from the fix list above

### Phase 5: Seed Extensions
7. Add imaging orders, vitals, nursing tasks, prescriptions, shifts, encounters to `seed.ts`

### Phase 6: Verification
8. `grep -rn` for any remaining hardcoded person names
9. `next build` — confirm zero TypeScript errors
10. Manually test: switch all 11 RBAC roles → verify names match seed entities
11. Click patient/doctor names in department boards → verify valid profiles load
12. Verify departments page renders all 22 departments with seed-backed data

---

## Summary

| Metric | Value |
|--------|-------|
| Files to create | 1 (`seed-helpers.ts`) |
| Files to modify | 14 |
| Hardcoded names eliminated | ~128 |
| Bridge functions created | ~17 |
| Future components governed | ~50 components, ~150 widgets |
| Seed data extensions needed | 6 new data types |
| Integration rules established | 5 binding rules |
