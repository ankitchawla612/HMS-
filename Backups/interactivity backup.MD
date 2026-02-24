# Interactivity Plan — Kognith HMS Dashboard

## Current State

### Functional vs. Visual Audit

**Working Interactions (state management functional):**
- BookingModal — multi-step appointment booking with Supabase doctor fetch
- PrescriptionModal — add/remove drugs, frequency selection, live preview
- PharmacyDispensing — load prescription from Supabase, manage quantities
- LaboratoryModule — test selection, urgency toggle
- PaymentRecordModal — payment method, amount, simulated recording with success screen
- RegistrationForm — step navigation, add/remove emergency contacts
- WeeklyCalendar — doctor selection, open booking modal
- BillingDashboard — view invoice detail, open payment modal

**Dead-End Buttons (no onClick handler or functionality):**

| # | Component | Button | What It Should Do |
|---|-----------|--------|-------------------|
| 1 | ReceptionistDashboard | "Check In" | Update appointment status to checked-in |
| 2 | OPD page | "Check In" | Same as above |
| 3 | OPD page | "+ New Clinical Intake" | Open encounter form for walk-in |
| 4 | AppointmentList | "View Full Clinical Roster" | Navigate to OPD |
| 5 | NurseDashboard | "Administer" (medication) | Mark medication as administered |
| 6 | PharmacistDashboard | "Verify" (prescription) | Mark Rx as verified |
| 7 | PharmacistDashboard | "Flag" (prescription) | Flag Rx for interaction/concern |
| 8 | LaboratoryModule | "Submit Lab Order" | Create lab order in DB |
| 9 | LaboratoryModule | "Print" / "Download" / "Send to EMR" | Export lab report |
| 10 | BillingDashboard | "Print Invoice" | Generate PDF invoice |
| 11 | BillingDashboard | "Email Patient" | Send invoice via email |
| 12 | BillingDashboard | "New Invoice" | Open invoice creation form |
| 13 | PaymentRecordModal | "Print Receipt" / "Email Receipt" | Export/send receipt |
| 14 | PrescriptionModal | "Generate Prescription" | Create Rx PDF |
| 15 | PrescriptionModal | "Save Draft" | Persist Rx to DB |
| 16 | PrescriptionModal | "Load Template" | Load saved Rx templates |
| 17 | IPD page | "Filter Wards" / "Find Bed" | Filter/search bed availability |
| 18 | LabDashboard | "Update" (processing queue) | Update lab result status |
| 19 | DoctorDashboard | "View" (appointment row) | Navigate to patient chart |
| 20 | PatientDashboard | "View Calendar" | Navigate to appointments |
| 21 | All specialty widgets | Various "Review"/"View" buttons | Navigate to patient chart |

### Infrastructure Gaps

| Gap | Current | Needed |
|-----|---------|--------|
| Toast notifications | None | sonner or react-hot-toast |
| Form validation | None (react-hook-form installed but unused) | Zod schemas + react-hook-form integration |
| Modal system | Custom div-based, no a11y | Standardized dialog component |
| Error handling | None | Try-catch wrappers + user-facing errors |
| Loading states | Minimal | Skeleton + spinner patterns |
| Optimistic updates | None | Update UI before DB confirms |

---

## Phase 1: Foundation — Toast, Form Validation, Dialog

### 1A. Install Dependencies

```
npm install sonner zod @hookform/resolvers
```

- **sonner**: Lightweight toast library (3KB, works with Next.js App Router)
- **zod**: TypeScript-first schema validation
- **@hookform/resolvers**: Connects zod to react-hook-form

### 1B. Create Toast Provider

```typescript
// app/layout.tsx — Add <Toaster /> to root layout
import { Toaster } from 'sonner'

// In body:
<Toaster
  position="top-right"
  toastOptions={{
    style: { background: '#FDFCFB', border: '1px solid #E2D9D0', color: '#2D2D2D' },
    className: 'font-sans',
  }}
/>
```

### 1C. Create Shared Dialog Component

```typescript
// components/ui/Dialog.tsx
// Wrapper around native <dialog> element with:
// - Backdrop click to close
// - Escape key to close
// - Focus trap
// - Animation (fade in/out)
// - Consistent styling matching design system
```

Replace all custom modal implementations (PrescriptionModal, PaymentRecordModal, BookingModal, BillingDashboard invoice modal, LaboratoryModule result modal) to use this shared component.

### 1D. Create Form Wrapper

```typescript
// components/ui/FormField.tsx
// Shared form field component with:
// - Label (10px uppercase tracking)
// - Input/Select/Textarea variants
// - Error message display
// - Required indicator
// - Design system styling baked in
```

---

## Phase 2: Clinical Workflows

### 2A. Check-In Flow

**Affected files:** ReceptionistDashboard.tsx, OPD page, AppointmentList.tsx

**State machine:**
```
Scheduled → Checked In → In Progress → Completed
                                    → No-Show
         → Cancelled (with reason)
```

**Implementation:**

1. Add `useState` for appointment status in ReceptionistDashboard
2. "Check In" button onClick:
   - Validate patient identity (show confirmation dialog with patient name, DOB, appointment type)
   - Update appointment status to `checked-in` (local state + Supabase if connected)
   - Show success toast: "Patient {name} checked in for {type}"
   - Update badge color on appointment row (yellow → green)
   - Trigger notification to assigned doctor: "Patient checked in"

```typescript
// Zod schema for check-in validation
const checkInSchema = z.object({
  appointmentId: z.string(),
  verifiedBy: z.string(),
  insuranceVerified: z.boolean().optional(),
  notes: z.string().optional(),
})
```

### 2B. Prescribe Medication Workflow

**Affected files:** PrescriptionModal.tsx, DoctorDashboard.tsx

**Currently working:** Drug search, add/remove from list, frequency/duration selection, live preview

**Missing steps to wire:**

1. **"Generate Prescription" button:**
   - Validate all drugs have dosage, frequency, route, duration
   - Generate prescription object with Zod validation
   - Insert into Supabase `prescriptions` table
   - Show success toast: "Prescription created for {patientName}"
   - Trigger notification to pharmacy: "New Rx pending verification"

2. **"Save Draft" button:**
   - Save current prescription state to localStorage or DB with status `draft`
   - Show toast: "Draft saved"
   - Add "Drafts" tab to PrescriptionModal to reload

3. **"Load Template" button:**
   - Predefined prescription templates per specialty:
     - Cardiology: "Post-MI Protocol" (Aspirin + Atorvastatin + Metoprolol)
     - Diabetes: "Type 2 Starter" (Metformin + Glimepiride)
     - Hypertension: "First Line" (Amlodipine + Telmisartan)
   - Load template → populate drug list → allow modifications

```typescript
const prescriptionSchema = z.object({
  patientId: z.string(),
  drugs: z.array(z.object({
    name: z.string().min(1),
    dosage: z.string().min(1),
    frequency: z.string().min(1),
    route: z.enum(['Oral', 'IV', 'IM', 'Subcutaneous', 'Topical']),
    duration: z.string().min(1),
    instructions: z.string().optional(),
  })).min(1, "At least one medication required"),
  notes: z.string().optional(),
})
```

### 2C. Order Lab Tests Workflow

**Affected files:** LaboratoryModule.tsx, DoctorDashboard.tsx

**Currently working:** Test selection checkboxes, urgency toggle

**Wire "Submit Lab Order" button:**

1. Validate at least 1 test selected
2. Create lab order object:
   ```typescript
   const labOrderSchema = z.object({
     patientId: z.string(),
     tests: z.array(z.string()).min(1),
     priority: z.enum(['Routine', 'Urgent', 'STAT']),
     clinicalIndication: z.string().optional(),
     fasting: z.boolean().optional(),
   })
   ```
3. Insert into Supabase `lab_results` table (one row per test, status: 'Pending')
4. Show success toast: "{n} lab tests ordered for {patientName}"
5. Trigger notification to lab: "New lab orders received"
6. Reset selection state

### 2D. Order Imaging Study Workflow

**New component:** `components/imaging/ImagingOrderForm.tsx`

**Form fields:**
- Patient (search/select)
- Modality (X-Ray, CT, MRI, Ultrasound, Mammography)
- Body part (autocomplete based on modality)
- Clinical indication (textarea)
- Priority (Routine, Urgent, STAT)
- Contrast required (toggle)
- Special instructions

```typescript
const imagingOrderSchema = z.object({
  patientId: z.string(),
  modality: z.enum(['X-Ray', 'CT', 'MRI', 'Ultrasound', 'Mammography']),
  bodyPart: z.string().min(1),
  indication: z.string().min(1),
  priority: z.enum(['Routine', 'Urgent', 'STAT']),
  contrastRequired: z.boolean().default(false),
  instructions: z.string().optional(),
})
```

### 2E. Discharge Workflow

**New component:** `components/clinical/DischargeForm.tsx`

**Trigger points:** NurseDashboard inpatient list, IPD page bed card, PatientEMRChart

**Multi-step flow:**

1. **Pre-Discharge Checklist:**
   - [ ] Medications reconciled
   - [ ] Follow-up appointment scheduled
   - [ ] Lab results reviewed
   - [ ] Patient education completed
   - [ ] Insurance pre-authorization (if applicable)

2. **Discharge Summary Form:**
   ```typescript
   const dischargeSchema = z.object({
     patientId: z.string(),
     admissionDate: z.string(),
     dischargeDate: z.string(),
     dischargeDiagnosis: z.string().min(1),
     procedures: z.array(z.string()),
     dischargeMedications: z.array(z.object({
       name: z.string(),
       dosage: z.string(),
       frequency: z.string(),
       duration: z.string(),
     })),
     followUpDate: z.string().optional(),
     followUpDoctor: z.string().optional(),
     instructions: z.string(),
     condition: z.enum(['Improved', 'Stable', 'Unchanged', 'Deteriorated', 'AMA']),
   })
   ```

3. **Confirmation:**
   - Show discharge summary preview
   - "Confirm Discharge" button
   - Update patient status to 'Discharged'
   - Free up bed in BedOccupancy
   - Generate discharge summary document
   - Notify billing: "Patient discharged — finalize invoice"

---

## Phase 3: Administrative Workflows

### 3A. Invoice Generation

**Affected files:** BillingDashboard.tsx

**New component:** `components/billing/InvoiceCreationForm.tsx`

**Wire "New Invoice" button:**

1. Open InvoiceCreationForm dialog
2. Form fields:
   - Patient (search/select)
   - Department
   - Line items (add/remove):
     - Description (Consultation, Procedure, Medication, Lab Test, Room Charge, etc.)
     - Quantity
     - Unit price
     - Auto-calculated total
   - Discount (% or flat)
   - Tax
   - Insurance coverage toggle
   - Notes

```typescript
const invoiceSchema = z.object({
  patientId: z.string(),
  department: z.string(),
  items: z.array(z.object({
    description: z.string().min(1),
    quantity: z.number().min(1),
    unitPrice: z.number().min(0),
  })).min(1),
  discount: z.number().min(0).default(0),
  taxRate: z.number().min(0).default(0),
  notes: z.string().optional(),
})
```

3. "Create Invoice" → insert into DB → show success toast
4. Navigate to invoice detail page

### 3B. Pharmacy Verification

**Affected files:** PharmacistDashboard.tsx

**Wire "Verify" button:**
1. Open verification dialog showing:
   - Patient allergies (from patient record)
   - Drug interactions check (cross-reference active medications)
   - Dosage validation (within therapeutic range)
   - Insurance formulary check
2. "Approve" → update prescription status to 'Verified'
3. "Reject" → enter reason → update status to 'Rejected' → notify prescribing doctor
4. Toast: "Prescription verified" or "Prescription rejected — {reason}"

**Wire "Flag" button:**
1. Open flag dialog:
   - Reason: Drug interaction, Dosage concern, Allergy alert, Formulary issue, Other
   - Notes textarea
2. Create flag record
3. Notify prescribing doctor
4. Add visual flag indicator on Rx row

### 3C. Lab Result Update

**Affected files:** LabDashboard.tsx, LaboratoryModule.tsx

**Wire "Update" button (processing queue):**
1. Open status update dialog:
   - New status: Processing → Ready, Processing → Cancelled
   - Result value (numeric input)
   - Unit
   - Reference range (auto-filled from test type)
   - Critical flag (auto-set if outside critical range)
   - Notes
2. Validate result is numeric and within plausible range
3. Update lab_result status and value in DB
4. If critical: trigger notification to ordering doctor + patient
5. Toast: "Lab result updated — {testName}: {value} {unit}"

**Wire "Validate" on result detail modal:**
1. Senior technician reviews result
2. "Validate" → mark as validated → release to patient portal
3. "Reject" → send back for re-run → notify tech

### 3D. Bed Management (IPD)

**Affected files:** IPD page

**Wire "Find Bed" button:**
1. Open bed search dialog:
   - Ward filter (Ward A, B, ICU, NICU, etc.)
   - Bed type (General, Semi-Private, Private, ICU)
   - Gender preference
2. Show available beds with real-time status
3. "Assign" → allocate bed to patient → update bed status
4. Toast: "Bed {bedNumber} assigned to {patientName}"

**Wire "Filter Wards" button:**
1. Ward multi-select dropdown
2. Filter bed grid to show only selected wards
3. Persistent filter via URL search params

---

## Phase 4: Patient-Facing Workflows

### 4A. Appointment Request (Patient Dashboard)

**Affected file:** PatientDashboard.tsx

**Wire Quick Action buttons:**

| Button | Action |
|--------|--------|
| "Appointments" | Navigate to `/appointments` with BookingModal pre-opened |
| "Lab Results" | Navigate to `/lab` filtered to patient's results |
| "Medications" | Navigate to `/pharmacy` with patient's active prescriptions |
| "Vitals" | Navigate to `/patients/{id}/chart?tab=Vitals` |
| "View Calendar" | Navigate to `/appointments` |

### 4B. Patient Messaging

Wire "Message Care Team" button → open NewConversationModal pre-filtered to patient's assigned doctors/nurses (depends on Feature 1 from PLAN_NEW_FEATURES.md).

### 4C. Patient Feedback Form

**New component:** `components/patient/FeedbackForm.tsx`

After appointment completion, prompt patient to rate:
- Overall experience (1-5 stars)
- Wait time rating
- Doctor communication
- Facility cleanliness
- Free-text comments

---

## Phase 5: Export & Print Actions

### 5A. PDF Generation Utility

```typescript
// lib/export/pdf.ts
// Uses @react-pdf/renderer for structured documents:
// - Invoice PDF
// - Prescription PDF
// - Lab report PDF
// - Discharge summary PDF

interface PDFTemplate {
  type: 'invoice' | 'prescription' | 'labReport' | 'dischargeSummary'
  data: Record<string, any>
  hospitalInfo: { name: string; address: string; logo: string }
}
```

### 5B. Wire All Print/Export Buttons

| Button | Component | Template |
|--------|-----------|----------|
| "Print Invoice" | BillingDashboard | Invoice PDF |
| "Print Receipt" | PaymentRecordModal | Payment receipt PDF |
| "Print Rx" | PrescriptionModal | Prescription PDF |
| "Print" lab report | LaboratoryModule | Lab report PDF |
| "Download" lab report | LaboratoryModule | Lab report PDF (download) |
| "Email Patient" | BillingDashboard | Send invoice PDF via email |
| "Email Receipt" | PaymentRecordModal | Send receipt PDF via email |
| "Send to EMR" | LaboratoryModule | Attach lab PDF to patient chart |

### 5C. Print Styling

```css
/* globals.css — Add print media query */
@media print {
  .no-print { display: none !important; }
  body { background: white; }
  /* Hide sidebar, header, navigation */
  nav, header, .sidebar { display: none !important; }
}
```

---

## Phase 6: Registration Form Completion

### 6A. Wire RegistrationForm with react-hook-form + Zod

**Affected file:** `components/registration/RegistrationForm.tsx` (or create new)

```typescript
const registrationSchema = z.object({
  // Step 1: Personal
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  dob: z.string().min(1, "Date of birth is required"),
  gender: z.enum(['Male', 'Female', 'Other']),

  // Step 2: Contact
  phone: z.string().regex(/^\+?[\d\s-]{10,}$/, "Valid phone number required"),
  email: z.string().email().optional(),
  address: z.string().optional(),
  emergencyContacts: z.array(z.object({
    name: z.string().min(1),
    relation: z.string().min(1),
    phone: z.string().min(1),
  })).min(1, "At least one emergency contact required"),

  // Step 3: Medical
  bloodGroup: z.enum(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).optional(),
  allergies: z.string().optional(),
  chronicConditions: z.string().optional(),
  pastSurgeries: z.string().optional(),

  // Step 4: Insurance
  insuranceProvider: z.string().optional(),
  policyId: z.string().optional(),
  memberId: z.string().optional(),
})
```

### 6B. Submission Flow

1. Validate all steps with Zod schema
2. Show validation errors on respective steps (if user skipped)
3. "Complete Registration" →
   - Insert into Supabase `patients` table
   - Generate patient ID (P-XXXX format)
   - Show success screen with patient ID
   - Option: "Book Appointment" → navigate to BookingModal
   - Trigger notification to front desk

---

## File Summary

| Phase | New Files | Modified Files | Description |
|-------|-----------|----------------|-------------|
| 1 | `Dialog.tsx`, `FormField.tsx` | `layout.tsx` (toast) | Foundation |
| 2 | `DischargeForm.tsx`, `ImagingOrderForm.tsx` | `PrescriptionModal.tsx`, `LaboratoryModule.tsx`, `ReceptionistDashboard.tsx`, `NurseDashboard.tsx` | Clinical workflows |
| 3 | `InvoiceCreationForm.tsx` | `BillingDashboard.tsx`, `PharmacistDashboard.tsx`, `LabDashboard.tsx`, IPD page | Admin workflows |
| 4 | `FeedbackForm.tsx` | `PatientDashboard.tsx` | Patient workflows |
| 5 | `lib/export/pdf.ts` + 4 templates | All components with print buttons | Export & print |
| 6 | — | `RegistrationForm.tsx` | Registration completion |
| **Total** | **~10 new files** | **~15 modified files** | |

---

## Execution Order

| Step | Phase | Changes | Depends On |
|------|-------|---------|------------|
| 1 | Install sonner + zod + @hookform/resolvers | `package.json` | — |
| 2 | Toast provider (1B) | `layout.tsx` | Step 1 |
| 3 | Dialog component (1C) | `components/ui/Dialog.tsx` | — |
| 4 | FormField component (1D) | `components/ui/FormField.tsx` | — |
| 5 | Check-in flow (2A) | `ReceptionistDashboard.tsx`, OPD page | Steps 2, 3 |
| 6 | Prescription wiring (2B) | `PrescriptionModal.tsx` | Steps 2, 3, 4 |
| 7 | Lab order submission (2C) | `LaboratoryModule.tsx` | Steps 2, 3, 4 |
| 8 | Imaging order form (2D) | New component | Steps 3, 4 |
| 9 | Discharge workflow (2E) | New component + IPD/NurseDashboard | Steps 2, 3, 4 |
| 10 | Invoice generation (3A) | New component + BillingDashboard | Steps 3, 4 |
| 11 | Pharmacy verification (3B) | `PharmacistDashboard.tsx` | Steps 2, 3 |
| 12 | Lab result update (3C) | `LabDashboard.tsx`, `LaboratoryModule.tsx` | Steps 2, 3 |
| 13 | Bed management (3D) | IPD page | Steps 2, 3 |
| 14 | Patient workflows (4A–4C) | `PatientDashboard.tsx`, new FeedbackForm | Steps 2, 3 |
| 15 | PDF generation (5A) | `lib/export/pdf.ts` | — |
| 16 | Wire all print/export buttons (5B–5C) | 8+ components | Step 15 |
| 17 | Registration form wiring (6A–6B) | `RegistrationForm.tsx` | Steps 2, 4 |

---

## Verification Checklist

### Clinical Workflows
- [ ] Check-in button updates appointment status + shows toast
- [ ] Prescription "Generate" validates drugs + creates DB record + shows toast
- [ ] Prescription "Save Draft" persists to localStorage/DB
- [ ] Lab order "Submit" creates lab_result rows + notifies lab
- [ ] Imaging order form validates + creates imaging_order row
- [ ] Discharge form validates checklist + creates discharge summary + frees bed

### Administrative Workflows
- [ ] "New Invoice" opens form → creates invoice → navigates to detail
- [ ] "Verify" prescription checks allergies + interactions → updates status
- [ ] "Flag" prescription records reason → notifies doctor
- [ ] Lab "Update" changes status + value → notifies if critical
- [ ] "Find Bed" shows available beds → assigns on click

### Export/Print
- [ ] Invoice PDF generates with correct line items and totals
- [ ] Prescription PDF generates with drug list and instructions
- [ ] Lab report PDF generates with results and reference ranges
- [ ] "Email Patient" sends PDF attachment (or shows "email sent" toast placeholder)

### Registration
- [ ] All 4 steps validate with Zod (show field errors)
- [ ] "Complete Registration" inserts into Supabase patients table
- [ ] Patient ID generated and shown on success screen
- [ ] Toast: "Patient registered successfully"

### Foundation
- [ ] Toast notifications appear on all success/error actions
- [ ] Dialog component has focus trap + escape close + backdrop click
- [ ] All forms show inline validation errors
- [ ] Loading spinners on all async operations
- [ ] No dead-end buttons remain (all 21 listed buttons are functional)
