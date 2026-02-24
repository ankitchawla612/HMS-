# Testing & QA Plan — Kognith HMS Dashboard

## Context

The HMS dashboard has **zero testing infrastructure** — no test runner, no test files, no CI pipeline. The project has 93+ .tsx files, 120+ widget components, 11 RBAC roles, 20 specialties, and complex data scoping logic. The codebase has excellent testability due to clear separation: pure functions, deterministic seeded data generators, declarative RBAC matrices, and isolated business logic. This plan establishes a comprehensive test suite prioritizing critical security/RBAC paths first.

---

## Phase 1: Framework Setup

### Install Vitest + React Testing Library

**Why Vitest over Jest:** ESM-native, faster, built-in TypeScript support, recommended by Next.js docs for unit/integration tests.

**Files to create/modify:**

1. **Install dependencies** (devDependencies):
   - `vitest`, `@vitejs/plugin-react`
   - `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`
   - `jsdom`

2. **Create `vitest.config.ts`** (project root):
   - `environment: 'jsdom'` for component tests
   - `globals: true` for describe/it/expect without imports
   - Path alias resolution matching `tsconfig.json` (`@/` → `./`)
   - `setupFiles: ['./vitest.setup.ts']`

3. **Create `vitest.setup.ts`** (project root):
   - Import `@testing-library/jest-dom/vitest` for DOM matchers
   - Mock `next/navigation` (useRouter, usePathname)
   - Mock `@/lib/supabase` with stub client

4. **Add `package.json` scripts:**
   - `"test": "vitest run"`
   - `"test:watch": "vitest"`
   - `"test:coverage": "vitest run --coverage"`

---

## Phase 2: Pure Function Unit Tests (Quick Wins)

### 2A. `lib/__tests__/utils.test.ts`
- **Target:** `cn()` from `lib/utils.ts`
- Tests: merges classes, handles conditionals, resolves Tailwind conflicts
- ~5 test cases

### 2B. `lib/__tests__/rbac.test.ts`
- **Target:** `hasModuleAccess()`, `getFieldAccess()` from `lib/rbac.ts`
- **Critical security tests:**
  - All 11 roles × key modules (clinical, admin, pharmacy, finance, lab)
  - PATIENT role has NO access to admin, hr, pharmacy, finance
  - DOCTOR has VIEW on pharmacy/lab, FULL on clinical
  - SUPER_ADMIN has FULL on everything
  - `getFieldAccess`: BILLING sees insurance but not clinicalNotes
  - `getFieldAccess`: NURSE sees clinicalNotes as Edit, billing as No Access
  - Edge cases: unknown role returns NONE, unknown module returns NONE
- ~40 test cases (parametrized)

### 2C. `lib/data/__tests__/seed-utils.test.ts`
- **Target:** `pick`, `pickN`, `randomInt`, `randomFloat`, `formatDate`, `isoDate`, `daysAgo`, `relativeTime`, `seededRandom` from `lib/data/seed.ts`
- Tests:
  - `seededRandom`: same seed → same sequence, different seeds → different sequences
  - `pick`: returns element from array, throws/handles empty array
  - `pickN`: returns correct count, no duplicates, handles n > arr.length
  - `randomInt`: within bounds (inclusive), min === max case
  - `randomFloat`: within bounds, correct decimal places
  - `formatDate`: produces "Jan 15, 2026" format
  - `isoDate`: produces "2026-01-15" format
  - `daysAgo(0)`: returns today (fixed to Feb 15, 2026)
  - `relativeTime`: "Today", "Yesterday", "3 days ago", date fallback
- ~25 test cases

---

## Phase 3: Data Generation Tests

### 3A. `lib/data/__tests__/seed-generators.test.ts`
- **Target:** All generators from `seed.ts`
- For each generator (patients, doctors, nurses, staff, appointments, labResults, invoices, triageEntries):
  - Produces correct count
  - All required fields present (no undefined)
  - Field values within valid enums (e.g., patient.status ∈ ['Active', 'Discharged', 'Follow-up'])
  - Cross-references valid (appointment.patientId exists in patients)
  - IDs are unique
- Use small test arrays (10 patients, 5 doctors) for speed
- ~30 test cases

### 3B. `lib/data/__tests__/seed-specialty-generators.test.ts`
- **Target:** All generators from `seed-specialty.ts`
- Same pattern: count, field presence, enum validation, cross-reference checks
- Specific checks:
  - `generateImagingOrders`: modality ∈ ['X-Ray','CT','MRI','Ultrasound','Mammography']
  - `generateVitalSigns`: bpSystolic 90–160, spO2 92–100
  - `generateNursingTasks`: status uses hyphenated 'In-Progress' not 'In Progress'
  - `generateMedicationOrders`: route ∈ ['Oral','IV','IM','Subcutaneous','Topical']
  - `generateEncounterRecords`: icdCode is valid (exists in ICD_CODES values)
- ~25 test cases

---

## Phase 4: Business Logic Tests

### 4A. `lib/data/__tests__/scoped-data.test.ts`
- **Target:** `getScopedPatients`, `getScopedAppointments`, `getScopedLabs`, `getScopedInvoices` from `lib/data/scoped-data.ts`
- **Critical security tests (data isolation per role):**
  - SUPER_ADMIN sees all patients, appointments, labs, invoices
  - DOCTOR sees only their department appointments
  - NURSE sees only assigned ward inpatients
  - BILLING sees all invoices but getScopedPatients returns all (for lookup)
  - PATIENT sees empty (no scoped data access)
  - LAB_TECH sees all labs
  - RECEPTIONIST sees all patients and appointments
  - Null/undefined user returns empty arrays
- Mock user objects with different Role enum values
- ~25 test cases

### 4B. `lib/data/__tests__/seed-helpers.test.ts`
- **Target:** Key helpers from `seed-helpers.ts`
- Tests:
  - `getDeptPatients('cardiology', 5)`: returns 5 patients, all linked to Cardiology
  - `getDeptDoctors('surgery', 3)`: returns doctors from Surgery department
  - `getDeptInpatients`: only returns patients with type 'Inpatient'
  - `getPediatricPatients`: only patients with age < 18
  - `getFemalePatients`: only patients with gender 'Female'
  - `getPatientImagingOrders(patientId)`: filters IMAGING_ORDERS correctly
  - `getPatientPrescriptions(patientId)`: filters MEDICATION_ORDERS correctly
  - `getDeptImagingOrders('radiology', 5)`: returns imaging orders from radiology doctors
  - `buildDeptMainViewData`: injects correct patient/staff names
  - `DEPT_KEY_TO_SEED` mapping: 'icu' → 'Surgery', 'ot' → 'Surgery', etc.
- ~20 test cases

---

## Phase 5: Hook & Context Tests

### 5A. `hooks/__tests__/useScopedData.test.ts`
- **Target:** `useScopedData` hook
- Setup: Mock `useAuth()` to return different roles
- Tests:
  - Returns `scopedPatients`, `scopedAppointments`, `scopedLabs`, `scopedInvoices`
  - `isLoading` starts true, becomes false
  - Data changes when role changes (via mocked useAuth)
  - `refresh()` callback re-filters data
- Use `renderHook` from `@testing-library/react` with AuthProvider wrapper
- ~8 test cases

### 5B. `hooks/__tests__/useDepartmentData.test.ts`
- **Target:** `useDepartmentData` hook
- Setup: Mock `useScopedData` return value
- Tests:
  - `metrics.totalPatients` matches patient count
  - `metrics.occupancyRate` calculated correctly (inpatients / 50 × 100)
  - `inpatientList` only contains Inpatient type
  - `metrics.criticalCases` counts patients with critical keywords in diagnosis
- ~6 test cases

### 5C. `context/__tests__/AuthContext.test.tsx`
- **Target:** `AuthProvider`, `useAuth`
- Setup: Mock `@/lib/supabase` module
- Tests:
  - `useAuth()` throws when used outside provider
  - Demo mode: role switching updates user object
  - `getDemoUser(Role.DOCTOR)` returns doctor from seed data
  - `signOut()` clears session
- ~6 test cases

---

## Phase 6: Component Smoke Tests

### 6A. `components/dashboards/__tests__/dashboard-smoke.test.tsx`
- **Target:** All 11 role dashboards render without crashing
- For each: `AdminDashboard`, `DoctorDashboard`, `NurseDashboard`, `PharmacistDashboard`, `ReceptionistDashboard`, `BillingDashboard`, `LabDashboard`, `RadiologistDashboard`, `PatientDashboard`, `SupportDashboard`, `SuperAdminDashboard`
- Setup: Wrap in AuthProvider with mocked role
- Test: `render(<XDashboard />)` doesn't throw, key heading text is present
- ~11 test cases

### 6B. `components/dashboards/widgets/__tests__/specialty-widgets-smoke.test.tsx`
- **Target:** All 57 specialty widget exports render without crashing
- Import all widgets from each of the 20 specialty files
- Test: `render(<Widget />)` doesn't throw, renders a container element
- ~57 test cases (parametrized)

### 6C. `components/ui/__tests__/StatsCard.test.tsx`
- **Target:** Shared `StatsCard` component
- Tests: renders label, value, icon; applies color/bg classes correctly
- ~4 test cases

### 6D. Edge Cases & Stress Tests
- **Target:** System robustness
- **Stress Test:** Generate 10,000 items (patients, labs) to verify generator performance < 200ms
- **Auth Corruption:** Mock `localStorage` with malformed JSON → `AuthProvider` should gracefully fallback to guest
- **Race Conditions:** `useScopedData` unmount during fetch → no validation state update warnings
- **Config Resilience:** `specialty-config.ts` with unknown specialty string → returns default layout (not crash)
- ~5 test cases

---

## Test File Summary

| File | Target | Cases | Priority |
|------|--------|-------|----------|
| `lib/__tests__/rbac.test.ts` | RBAC access control | ~40 | **P0** |
| `lib/data/__tests__/scoped-data.test.ts` | Data isolation | ~25 | **P0** |
| `lib/__tests__/utils.test.ts` | cn() utility | ~5 | P2 |
| `lib/data/__tests__/seed-utils.test.ts` | Helper functions | ~25 | P1 |
| `lib/data/__tests__/seed-generators.test.ts` | Data generators | ~30 | P1 |
| `lib/data/__tests__/seed-specialty-generators.test.ts` | Specialty generators | ~25 | P1 |
| `lib/data/__tests__/seed-helpers.test.ts` | Dept helpers | ~20 | P1 |
| `hooks/__tests__/useScopedData.test.ts` | Scoped data hook | ~8 | P1 |
| `hooks/__tests__/useDepartmentData.test.ts` | Dept data hook | ~6 | P2 |
| `context/__tests__/AuthContext.test.tsx` | Auth context | ~6 | P1 |
| `dashboards/__tests__/dashboard-smoke.test.tsx` | 11 dashboards | ~11 | P1 |
| `widgets/__tests__/specialty-widgets-smoke.test.tsx` | 57 widgets | ~57 | P2 |
| `ui/__tests__/StatsCard.test.tsx` | Shared component | ~4 | P2 |
| **Total** | | **~262** | |

---

## Verification

1. `npm run test` — all ~262 tests pass
2. `npm run test:coverage` — verify coverage report, target ≥80% on `lib/` directory
3. P0 tests (RBAC + scoped-data) cover all 11 roles × critical modules
4. No test uses `Math.random()` — all use seeded data or fixed inputs
5. Tests run in <30 seconds total (Vitest parallel execution)
