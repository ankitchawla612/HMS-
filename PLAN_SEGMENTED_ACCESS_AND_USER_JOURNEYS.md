# Plan: Segmented Access Architecture & User Journeys (Phase 30-31)

This document outlines the architectural strategy for implementing Role-Based Data Access (RBAC) at the data fetching level, ensuring that users only see what is relevant to their specific role and department.

## 1. The Core Problem
In the initial prototype, all users (Doctors, Nurses, Admins) saw the complete list of 1000+ patients and all appointments. This is:
1.  **Unrealistic**: A cardiologist shouldn't browse Neurology patients.
2.  **Unsafe**: Privacy violations (HIPAA/GDPR).
3.  **Cluttered**: Operational inefficiency.

## 2. The Solution: "Data Scoping Engine"
We implemented a middleware logic `lib/data/scoped-data.ts` that intercepts all data requests and filters them based on the current user's context.

### Architecture
- **Input**: `User` object (from AuthContext) + `Raw Data` (full arrays).
- **Logic**: A set of pure functions (`getScopedPatients`, `getScopedAppointments`, etc.) that apply filter rules.
- **Output**: `Scoped Data` (subset relevant to user).

### Key Components implemented
1.  **`lib/data/scoped-data.ts`**: The central rules engine.
    - *Doctors* -> See patients in their Department OR assigned to them.
    - *Nurses* -> See patients in their assigned Ward.
    - *Admins* -> See everything.
2.  **`hooks/useScopedData.ts`**: A React hook that automatically re-runs the scoping logic whenever the `User` context changes (e.g., switching roles in demo mode).
3.  **`AuthContext` Enhancements**: Added `specialty`, `assignedWard`, and `licensure` fields to the User object.

## 3. User Journeys (Implemented)

### Journey A: The Cardiologist (Dr. Sharma)
> "I want to focus on my heart patients and cath lab schedule."

1.  **Login**: Dr. Sharma logs in. Context loaded with `role: DOCTOR`, `department: Cardiology`.
2.  **Dashboard**: Sees `Cardiology` specific widgets (ECG Queue, Cath Lab Status) via `DoctorDashboard.tsx`.
3.  **Patient List**: Visiting `/patients` triggers `getScopedPatients`. The list is filtered to show only patients admitted to the Cardiology ward or having appointments with Cardiology.
4.  **Result**: Dr. Sharma sees 45 relevant patients instead of 1200.

### Journey B: The Ward Nurse (Nurse Ratched)
> "I need to know who is in Bed 4 and what meds they need."

1.  **Login**: Nurse logs in. Context loaded with `role: NURSE`, `assignedWard: ICU-A`.
2.  **Dashboard**: Sees `NurseDashboard.tsx` with a view of "My Ward".
3.  **Scoping**: `getScopedPatients` filters for `currentLocation == ICU-A`.
4.  **Result**: Nurse sees distinct cards for the 8 patients currently in her unit.

### Journey C: The Hospital Admin
> "I need to see the big picture."

1.  **Login**: Admin logs in.
2.  **Scoping**: `getScopedPatients` returns `App.patients` (all 1200).
3.  **Result**: Full visibility for audit and billing purposes.

## 4. Implementation Status
- [x] **Scoping Engine**: Implemented in `lib/data/scoped-data.ts`.
- [x] **Hooks**: `useScopedData` hook integrated into main dashboards.
- [x] **Seed Data**: Expanded `seed-specialty.ts` to include department-specific tasks and shifts.
- [x] **Verification**: Verified using the "Role Switcher" capability in the header.

## 5. Future Enhancements
- **Row Level Security (RLS)**: Move this logic from the frontend (TypeScript) to the Database (PostgreSQL Policies) when fully migrating to Supabase for production security.
