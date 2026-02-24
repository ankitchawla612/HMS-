# Navigation & Routing Plan — Kognith HMS Dashboard

## Current State

### Existing Routes (37 total)

```
app/
├── page.tsx                          # Landing
├── dashboard/page.tsx                # Role-based dashboard hub
├── patients/
│   ├── page.tsx                      # Patient Directory (table)
│   ├── mock-id/page.tsx              # Static demo
│   └── [id]/chart/page.tsx           # Patient EMR Chart ← only clinical detail page
├── opd/
│   ├── page.tsx                      # OPD queue
│   └── [id]/page.tsx                 # Clinical encounter
├── departments/
│   ├── page.tsx                      # Departments directory
│   └── [id]/page.tsx                 # Department detail
├── doctors/
│   ├── page.tsx                      # Doctor listing
│   ├── schedule/page.tsx             # Schedule view
│   └── prescription-demo/page.tsx    # Rx demo
├── pharmacy/
│   ├── page.tsx                      # Pharmacy dashboard
│   ├── dispensing/page.tsx           # Dispensing queue
│   └── inventory/page.tsx            # Drug inventory
├── lab/page.tsx                      # Lab worklist
├── imaging/page.tsx                  # Imaging orders
├── billing/page.tsx                  # Billing operations
├── reports/
│   ├── page.tsx                      # Reports hub
│   ├── analytics/page.tsx            # Analytics
│   └── builder/page.tsx              # Report builder
├── emergency/page.tsx                # Emergency intake
├── icu/page.tsx                      # ICU beds
├── ot/page.tsx                       # Operating theater
├── ipd/page.tsx                      # Inpatient ward
├── critical-care/page.tsx            # Critical care unit
├── anesthesia/page.tsx               # Anesthesia
├── hr/page.tsx                       # Staff management
├── registration/page.tsx             # New patient registration
├── appointments/
│   ├── page.tsx                      # Appointment booking
│   └── confirmed/page.tsx            # Confirmation
├── settings/page.tsx                 # System settings
├── onboarding/page.tsx               # Onboarding wizard
└── test-scoping/page.tsx             # Dev testing
```

**Dynamic routes:** 3 — `/patients/[id]/chart`, `/opd/[id]`, `/departments/[id]`

### Working Navigation

| Source | Target | Method | Status |
|--------|--------|--------|--------|
| Sidebar (14 items) | All top-level routes | `<Link>` | Working |
| PatientDirectory eye icon | `/patients/[id]/chart` | `<Link>` | Working |
| DepartmentsDirectory cards | `/departments/[id]` | `<Link>` | Working |
| CommandPalette patient search | `/patients/[id]/chart` | `router.push()` | Working |
| CommandPalette doctor search | `/hr/staff/[id]` | `router.push()` | **BROKEN** — route doesn't exist |
| CommandPalette shortcuts | `/registration`, `/opd`, `/hr`, `/settings` | `router.push()` | Working |

### Dead-End Buttons (clickable UI with no navigation)

| Component | Button Text | Data Available | Should Navigate To |
|-----------|-------------|---------------|-------------------|
| DoctorDashboard | "View" (appointment row) | `apt.patientId` | `/patients/[id]/chart` |
| PatientDashboard | "View Calendar" | — | `/appointments` |
| AppointmentList | "View Full Clinical Roster" | — | `/opd` |
| CardiologyWidgets | "Review" (ECG queue) | `patient.id` | `/patients/[id]/chart` |
| LabDashboard | "Update" (processing queue) | `lab.id`, `lab.patientId` | `/lab?selected=[id]` |
| BillingDashboard | Invoice table rows | `inv.id`, `inv.patientId` | `/billing?invoice=[id]` |
| Emergency page | Zone buttons, action buttons | Zone name | `/emergency?zone=[name]` |
| All 57 specialty widgets | Various "View"/"Review" buttons | `patient.id` | `/patients/[id]/chart` |
| NurseDashboard | Task queue rows | `task.id`, `task.patientId` | `/patients/[id]/chart` |
| RadiologistDashboard | Worklist rows | `img.id`, `img.patientId` | `/imaging?selected=[id]` |

### Missing Detail Routes

| Entity | ID Format | Current Route | Needed Route |
|--------|-----------|--------------|-------------|
| Doctor profile | `D-100` | None | `/doctors/[id]` |
| Invoice detail | `INV-2026-0001` | None | `/billing/[id]` |
| Lab result detail | `LR-1000` | Embedded in EMR | `/lab/[id]` (modal or page) |
| Imaging order detail | `IMG-1000` | None | `/imaging/[id]` |
| Appointment detail | `APT-1000` | None (goes to patient chart) | `/appointments/[id]` |

---

## Phase 1: Navigation Utility Layer

### 1A. Create `lib/navigation.ts`

Central navigation helper with typed route definitions. Every navigable entity gets a function:

```typescript
// lib/navigation.ts

export const routes = {
  dashboard: () => '/dashboard',

  // Patients
  patientDirectory: () => '/patients',
  patientChart: (id: string) => `/patients/${id}/chart`,
  patientChartTab: (id: string, tab: string) => `/patients/${id}/chart?tab=${tab}`,

  // Clinical
  opd: () => '/opd',
  opdEncounter: (id: string) => `/opd/${id}`,
  appointments: () => '/appointments',
  appointmentDetail: (id: string) => `/appointments/${id}`,

  // Departments
  departments: () => '/departments',
  department: (id: string) => `/departments/${id}`,

  // Doctors
  doctors: () => '/doctors',
  doctorProfile: (id: string) => `/doctors/${id}`,
  doctorSchedule: () => '/doctors/schedule',

  // Lab
  lab: () => '/lab',
  labResult: (id: string) => `/lab/${id}`,

  // Imaging
  imaging: () => '/imaging',
  imagingOrder: (id: string) => `/imaging/${id}`,

  // Pharmacy
  pharmacy: () => '/pharmacy',
  pharmacyInventory: () => '/pharmacy/inventory',
  pharmacyDispensing: () => '/pharmacy/dispensing',

  // Billing
  billing: () => '/billing',
  invoiceDetail: (id: string) => `/billing/${id}`,

  // Facility
  emergency: () => '/emergency',
  icu: () => '/icu',
  ot: () => '/ot',
  ipd: () => '/ipd',
  criticalCare: () => '/critical-care',

  // Admin
  hr: () => '/hr',
  staffProfile: (id: string) => `/hr/staff/${id}`,
  registration: () => '/registration',
  settings: () => '/settings',
  reports: () => '/reports',
  analytics: () => '/reports/analytics',
} as const
```

### 1B. Create `components/ui/ClickableRow.tsx`

Shared wrapper that makes any list row/card navigable. Handles both `<Link>` for SEO-friendly links and `onClick` for programmatic navigation:

```typescript
// components/ui/ClickableRow.tsx
interface ClickableRowProps {
  href?: string          // Next.js Link href
  onClick?: () => void   // Fallback for non-route actions
  children: React.ReactNode
  className?: string
}
```

### 1C. Create `components/ui/Breadcrumbs.tsx`

Replace the current display-only breadcrumb in Header with a clickable one. Each segment becomes a `<Link>`:

```
Dashboard > Patients > P-1042 > Chart
    ↓          ↓        ↓       (current)
/dashboard  /patients  /patients/P-1042/chart
```

---

## Phase 2: New Detail Routes

### 2A. `/doctors/[id]/page.tsx` — Doctor Profile

**Purpose:** View doctor details, schedule, patient load, ratings

**Data sources:**
- `DOCTORS.find(d => d.id === id)` from seed.ts
- `APPOINTMENTS.filter(a => a.doctorId === id)` for schedule
- `getDeptDoctors()` for department context

**Sections:**
1. Profile header (name, photo, specialty, department, rating, experience)
2. Today's schedule (appointments for this doctor)
3. Patient load (count of assigned patients)
4. Performance metrics (avgWaitTime, satisfaction, appointmentsToday)
5. Contact info (email, phone, license)

**Navigation sources:** CommandPalette, department view doctor cards, care team lists, specialty widgets

### 2B. `/billing/[id]/page.tsx` — Invoice Detail

**Purpose:** View/manage a single invoice with line items and payment history

**Data sources:**
- `INVOICES.find(i => i.id === id)` from seed.ts
- Patient lookup via `PATIENTS.find(p => p.id === invoice.patientId)`

**Sections:**
1. Invoice header (ID, date, status badge, patient name link)
2. Line items table (from `invoice.items[]`)
3. Payment summary (amount, paid, balance)
4. Payment history (mock timeline)
5. Actions: Print, Send, Mark Paid

**Navigation sources:** BillingDashboard invoice table rows, patient EMR billing tab

### 2C. `/appointments/[id]/page.tsx` — Appointment Detail

**Purpose:** View appointment details, clinical context, check-in flow

**Data sources:**
- `APPOINTMENTS.find(a => a.id === id)` from seed.ts
- Patient and doctor lookups

**Sections:**
1. Appointment header (date, time, duration, type badge, status)
2. Patient card (link to patient chart)
3. Provider card (link to doctor profile)
4. Clinical context (department, reason/notes)
5. Actions: Reschedule, Cancel, Start Encounter (→ `/opd/[id]`)

**Navigation sources:** DoctorDashboard schedule, ReceptionistDashboard queue, PatientDashboard upcoming care

### 2D. `/lab/[id]/page.tsx` — Lab Result Detail

**Purpose:** View detailed lab result with reference ranges, trend, and clinical context

**Data sources:**
- `LAB_RESULTS.find(l => l.id === id)` from seed.ts
- Patient lookup

**Sections:**
1. Result header (test name, category, date, status, critical flag)
2. Value display (value, unit, reference range, trend arrow)
3. Patient link
4. Ordering provider info
5. History/trend chart (mock: last 5 values)
6. Actions: Validate, Print, Flag Abnormal

**Navigation sources:** LabDashboard processing queue, DoctorDashboard lab panel, patient EMR labs tab

### 2E. `/imaging/[id]/page.tsx` — Imaging Order Detail

**Purpose:** View imaging order details, report, and PACS placeholder

**Data sources:**
- `IMAGING_ORDERS.find(o => o.id === id)` from seed-specialty.ts
- Patient lookup

**Sections:**
1. Order header (modality badge, body part, priority, status)
2. Clinical indication
3. Ordering provider (link to doctor profile)
4. Patient info (link to patient chart)
5. Report placeholder (for radiologist to enter findings)
6. Image viewer placeholder (PACS integration point)

**Navigation sources:** RadiologistDashboard worklist, patient EMR imaging tab, DoctorDashboard

### 2F. `/hr/staff/[id]/page.tsx` — Staff Profile

**Purpose:** Fix broken CommandPalette route. View staff member details.

**Data sources:**
- Check `DOCTORS`, `NURSES`, `STAFF` arrays by ID
- `STAFF_SHIFTS.filter(s => s.staffId === id)` for schedule

**Sections:**
1. Profile header (name, role, department, status)
2. Shift schedule (current week)
3. Contact info
4. Performance/activity summary

**Navigation sources:** CommandPalette doctor search, HR page staff list, department view staff cards

---

## Phase 3: Wire Dashboard Widgets → Detail Pages

### 3A. DoctorDashboard Navigation

**File:** `components/dashboards/DoctorDashboard.tsx`

| Element | Current Behavior | Wire To |
|---------|-----------------|---------|
| Appointment row "View" button | No onClick | `routes.patientChart(apt.patientId)` |
| Lab result row click | Hover only | `routes.labResult(lab.id)` |
| "My Patients" count card | Display only | `routes.patientDirectory()` with dept filter |

**Implementation:** Import `Link` from `next/link`, import `routes` from `lib/navigation`, wrap button elements.

### 3B. NurseDashboard Navigation

**File:** `components/dashboards/NurseDashboard.tsx`

| Element | Wire To |
|---------|---------|
| Task queue patient name | `routes.patientChart(task.patientId)` |
| Medication due patient name | `routes.patientChart(med.patientId)` |
| Inpatient count card | `routes.ipd()` |
| Vitals alert patient | `routes.patientChartTab(patientId, 'vitals')` |

### 3C. PatientDashboard Navigation

**File:** `components/dashboards/PatientDashboard.tsx`

| Element | Wire To |
|---------|---------|
| "View Calendar" button | `routes.appointments()` |
| Upcoming appointment row | `routes.appointmentDetail(apt.id)` |
| Medication row | `routes.pharmacy()` |
| Lab result row | `routes.labResult(lab.id)` |
| Doctor name in care team | `routes.doctorProfile(doctor.id)` |
| Quick Action: Appointments | `routes.appointments()` |
| Quick Action: Lab Results | `routes.lab()` |
| Quick Action: Medications | `routes.pharmacy()` |

### 3D. BillingDashboard Navigation

**File:** `components/dashboards/BillingDashboard.tsx`

| Element | Wire To |
|---------|---------|
| Invoice table row click | `routes.invoiceDetail(inv.id)` |
| Patient name in invoice | `routes.patientChart(inv.patientId)` |
| Revenue dept bar click | `routes.department(deptKey)` |

### 3E. LabDashboard Navigation

**File:** `components/dashboards/LabDashboard.tsx`

| Element | Wire To |
|---------|---------|
| "Update" button on queue item | `routes.labResult(lab.id)` |
| Critical result patient name | `routes.patientChart(lab.patientId)` |
| Critical result row | `routes.labResult(lab.id)` |

### 3F. RadiologistDashboard Navigation

**File:** `components/dashboards/RadiologistDashboard.tsx`

| Element | Wire To |
|---------|---------|
| Worklist row click | `routes.imagingOrder(img.id)` |
| Patient name in worklist | `routes.patientChart(img.patientId)` |

### 3G. ReceptionistDashboard Navigation

**File:** `components/dashboards/ReceptionistDashboard.tsx`

| Element | Wire To |
|---------|---------|
| "New Patient" action | `routes.registration()` |
| Appointment row patient | `routes.patientChart(apt.patientId)` |
| "Check In" action | `routes.opdEncounter(apt.id)` |
| Queue entry click | `routes.patientChart(entry.patientId)` |

### 3H. AdminDashboard Navigation

**File:** `components/dashboards/AdminDashboard.tsx`

| Element | Wire To |
|---------|---------|
| Triage feed entry | `routes.patientChart(entry.patientId)` |
| Department stat card | `routes.department(deptKey)` |
| Staff count card | `routes.hr()` |

### 3I. SupportDashboard Navigation

**File:** `components/dashboards/SupportDashboard.tsx`

| Element | Wire To |
|---------|---------|
| Ticket row click | (Future: ticket detail page) |
| Module status row | `routes.settings()` |

### 3J. PharmacistDashboard Navigation

**File:** `components/dashboards/PharmacistDashboard.tsx`

| Element | Wire To |
|---------|---------|
| Prescription queue row patient | `routes.patientChart(rx.patientId)` |
| Inventory alert item | `routes.pharmacyInventory()` |
| Controlled substance log | `routes.pharmacyDispensing()` |

---

## Phase 4: Specialty Widget Navigation

### 4A. Shared widget navigation pattern

All 57 specialty widgets follow the same pattern — patient rows with `patient.id` available. Create a shared click handler:

```typescript
// In each widget, wrap patient rows with Link:
import Link from 'next/link'
import { routes } from '@/lib/navigation'

// Before:
<div className="...">{patient.name}</div>

// After:
<Link href={routes.patientChart(patient.id)} className="... hover:underline">
  {patient.name}
</Link>
```

### 4B. Widget-by-widget wiring plan

| Widget File | Widgets | Navigation Target |
|-------------|---------|-------------------|
| CardiologyWidgets.tsx | ECGQueue, CriticalLabs, CathLab | Patient chart |
| NeurologyWidgets.tsx | StrokeAlert, EEGMonitor, SeizureLog | Patient chart |
| OrthopedicsWidgets.tsx | ORSchedule, PostOpRounds, FractureRegistry | Patient chart |
| PediatricsWidgets.tsx | VaccinationTracker, GrowthOutliers, NeonatalBoard | Patient chart |
| OncologyWidgets.tsx | ChemoSchedule, TumorBoard, RegimenTracker | Patient chart |
| SurgeryWidgets.tsx | ORBoard, SurgicalSafety, PostOpCare | Patient chart |
| EmergencyWidgets.tsx | TriageQueue, TraumaBay, FastTrack | Patient chart + Emergency |
| InternalMedicineWidgets.tsx | DiagnosticWorkup, DischargeQueue, ClinicalTrials | Patient chart |
| GastroWidgets.tsx | EndoscopySchedule, PrepStatus, BiopsyTracker | Patient chart |
| PulmonologyWidgets.tsx | PFTQueue, VentilatorBoard, OxygenTherapy | Patient chart |
| NephrologyWidgets.tsx | DialysisSession, FluidBalance, TransplantList | Patient chart |
| EndocrinologyWidgets.tsx | DiabetesRegistry, ThyroidClinic, InsulinPump | Patient chart |
| OphthalmologyWidgets.tsx | SurgeryQueue, VisualAcuity | Patient chart |
| ENTWidgets.tsx | AudiogramQueue, SurgerySchedule | Patient chart |
| PsychiatryWidgets.tsx | RiskAssessment, TherapySchedule, MedReview | Patient chart |
| ObstetricsWidgets.tsx | LaborBoard, FetalMonitor, PostPartum | Patient chart |
| GynecologyWidgets.tsx | ClinicSchedule, ScreeningTracker | Patient chart |
| UrologyWidgets.tsx | ProcedureQueue, StoneRegistry | Patient chart |
| DermatologyWidgets.tsx | BiopsyQueue, PhotoTherapy | Patient chart |
| RadiologyWidgets.tsx | PACSWorklist, ReportingQueue, CriticalFindings | Imaging order detail |

**Total widget files to modify:** 20 files, ~57 widgets

---

## Phase 5: Breadcrumb & Back Navigation

### 5A. Clickable breadcrumbs

**File:** `components/Header.tsx`

Replace current display-only breadcrumb with clickable `<Link>` segments. Route-to-label mapping:

```typescript
const ROUTE_LABELS: Record<string, string> = {
  'dashboard': 'Dashboard',
  'patients': 'Patients',
  'chart': 'EMR Chart',
  'doctors': 'Doctors',
  'departments': 'Departments',
  'lab': 'Laboratory',
  'imaging': 'Imaging',
  'billing': 'Billing',
  'pharmacy': 'Pharmacy',
  'opd': 'OPD',
  'emergency': 'Emergency',
  'icu': 'ICU',
  'ot': 'Operating Theater',
  'ipd': 'Inpatient',
  'hr': 'HR & Staff',
  'reports': 'Reports',
  'analytics': 'Analytics',
  'settings': 'Settings',
  'registration': 'Registration',
  'appointments': 'Appointments',
  'inventory': 'Inventory',
  'dispensing': 'Dispensing',
  'schedule': 'Schedule',
}
```

Each breadcrumb segment is a `<Link>` to its cumulative path:
- `/patients/P-1042/chart` renders as: **Patients** > **P-1042** > **EMR Chart**
- Clicking "Patients" navigates to `/patients`

### 5B. Entity name resolution in breadcrumbs

For dynamic segments like patient IDs, resolve to human-readable names:

```typescript
// In breadcrumb component
if (segment.match(/^P-\d+$/)) {
  const patient = PATIENTS.find(p => p.id === segment)
  return patient?.name || segment
}
if (segment.match(/^D-\d+$/)) {
  const doctor = DOCTORS.find(d => d.id === segment)
  return doctor?.name || segment
}
```

### 5C. Back button on detail pages

All new detail pages (2A–2F) should include a contextual back button:

```typescript
// At top of detail page
<button onClick={() => router.back()} className="...">
  <ArrowLeft size={16} /> Back
</button>
```

---

## Phase 6: CommandPalette Fixes & Enhancements

### 6A. Fix broken doctor navigation route

**File:** `components/CommandPalette.tsx`

```typescript
// Current (broken):
router.push(`/hr/staff/${item.id}`)

// Fix:
router.push(routes.doctorProfile(item.id))
// → /doctors/D-100
```

### 6B. Add entity-type search results

Extend CommandPalette to search and navigate to more entity types:

| Search Type | Route | Source Data |
|-------------|-------|-------------|
| Patient | `/patients/[id]/chart` | Supabase patients table |
| Doctor | `/doctors/[id]` | Supabase doctors table |
| Department | `/departments/[id]` | Static DEPARTMENTS config |
| Lab Result | `/lab/[id]` | `LAB_RESULTS` by test name |
| Invoice | `/billing/[id]` | `INVOICES` by ID |

### 6C. Add quick navigation shortcuts

```typescript
const quickActions = [
  { label: 'New Registration', route: routes.registration(), icon: UserPlus },
  { label: 'Schedule Appointment', route: routes.appointments(), icon: Calendar },
  { label: 'OPD Queue', route: routes.opd(), icon: Stethoscope },
  { label: 'Emergency', route: routes.emergency(), icon: Siren },
  { label: 'Lab Results', route: routes.lab(), icon: Flask },
  { label: 'Imaging', route: routes.imaging(), icon: Image },
  { label: 'Pharmacy', route: routes.pharmacy(), icon: Pill },
  { label: 'Billing', route: routes.billing(), icon: Receipt },
]
```

---

## Phase 7: Cross-Page Context Passing

### 7A. URL search params for context

When navigating from a dashboard widget to a detail page, pass contextual info via search params:

```typescript
// From DoctorDashboard → patient chart with appointment context
routes.patientChart(apt.patientId) + `?from=schedule&appointmentId=${apt.id}`

// From LabDashboard → patient chart focused on labs tab
routes.patientChartTab(lab.patientId, 'labs') + `&highlight=${lab.id}`

// From BillingDashboard → patient chart focused on billing
routes.patientChartTab(inv.patientId, 'billing')

// From EmergencyWidgets → emergency page with triage context
routes.emergency() + `?priority=CRITICAL&patientId=${entry.patientId}`
```

### 7B. Detail page back-link context

Detail pages should read `from` param to customize the back button:

```typescript
// In /doctors/[id]/page.tsx
const searchParams = useSearchParams()
const from = searchParams.get('from')

// Render contextual back link
<Link href={from === 'department' ? routes.department(doctor.department) : routes.doctors()}>
  ← Back to {from === 'department' ? doctor.department : 'Doctors'}
</Link>
```

### 7C. EMR Chart tab deep-linking

`PatientEMRChart.tsx` should read `tab` from URL and set `activeTab`:

```typescript
const searchParams = useSearchParams()
const tabParam = searchParams.get('tab')

useEffect(() => {
  if (tabParam && ['Vitals','Labs','Notes','Medications','Overview','Diagnoses','Imaging','Documents'].includes(tabParam)) {
    setActiveTab(tabParam)
  }
}, [tabParam])
```

---

## File Summary

| Phase | Files Created | Files Modified | Description |
|-------|--------------|----------------|-------------|
| 1 | `lib/navigation.ts`, `components/ui/ClickableRow.tsx`, `components/ui/Breadcrumbs.tsx` | — | Navigation utility layer |
| 2 | `app/doctors/[id]/page.tsx`, `app/billing/[id]/page.tsx`, `app/appointments/[id]/page.tsx`, `app/lab/[id]/page.tsx`, `app/imaging/[id]/page.tsx`, `app/hr/staff/[id]/page.tsx` | — | 6 new detail routes |
| 3 | — | 10 dashboard files | Wire dashboard → detail pages |
| 4 | — | 20 specialty widget files | Wire widgets → patient chart |
| 5 | — | `components/Header.tsx` | Clickable breadcrumbs + back nav |
| 6 | — | `components/CommandPalette.tsx` | Fix broken route + enhancements |
| 7 | — | `PatientEMRChart.tsx`, all detail pages | URL context passing + deep-linking |
| **Total** | **9 new files** | **33 modified files** | |

---

## Execution Order

| Step | Phase | Changes | Depends On |
|------|-------|---------|------------|
| 1 | Navigation utility (1A) | `lib/navigation.ts` | — |
| 2 | ClickableRow component (1B) | `components/ui/ClickableRow.tsx` | — |
| 3 | New detail routes (2A–2F) | 6 new page files | Step 1 |
| 4 | Fix CommandPalette (6A) | `CommandPalette.tsx` | Step 1 |
| 5 | Wire dashboards (3A–3J) | 10 dashboard files | Steps 1, 3 |
| 6 | Wire specialty widgets (4A–4B) | 20 widget files | Steps 1, 3 |
| 7 | Clickable breadcrumbs (5A–5C) | `Header.tsx` | Step 1 |
| 8 | Tab deep-linking (7C) | `PatientEMRChart.tsx` | Step 1 |
| 9 | Context passing (7A–7B) | All detail pages | Steps 3, 8 |

---

## Verification Checklist

- [ ] `npm run build` passes with zero errors after each phase
- [ ] Every "View"/"Review"/"Details" button in dashboards navigates somewhere
- [ ] CommandPalette patient search → `/patients/[id]/chart` works
- [ ] CommandPalette doctor search → `/doctors/[id]` works (fix broken route)
- [ ] All 57 specialty widgets have clickable patient names → patient chart
- [ ] Breadcrumbs are clickable on all pages
- [ ] Detail pages have working back navigation
- [ ] EMR Chart `?tab=labs` deep-link opens the Labs tab
- [ ] No dead-end buttons remain in any dashboard
- [ ] RBAC check: navigation targets respect `hasModuleAccess()` — sidebar already handles this; detail pages should 403 if role lacks access
