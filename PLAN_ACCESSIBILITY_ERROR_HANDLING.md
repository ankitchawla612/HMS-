# Accessibility & Error Handling Plan — Kognith HMS Dashboard

## Current State

### Accessibility Audit Summary

| Category | Status | Severity |
|----------|--------|----------|
| ARIA attributes | Zero across 82 components | Critical |
| Icon-only buttons | 10+ without labels | Critical |
| Image alt text | 1 img tag, no alt | High |
| Form labels | Present but no `htmlFor` linking | Medium |
| Color contrast | `#B8A99A` on light backgrounds fails WCAG AA | Critical |
| Keyboard navigation | CommandPalette good; Sidebar, modals, RoleSwitcher broken | High |
| Focus styles | None — no `focus-visible` anywhere | Critical |
| Focus traps | None — modals don't trap focus | Critical |
| Skip links | Not implemented | High |
| Screen reader support | No landmarks, no live regions, no announcements | Critical |

### Error Handling Audit Summary

| Category | Status | Severity |
|----------|--------|----------|
| `error.tsx` files | Zero in any route segment | High |
| `not-found.tsx` files | Zero | High |
| `loading.tsx` files | Zero | High |
| React ErrorBoundary | Not implemented | High |
| Try-catch | 17 files, but most log to console with no user feedback | Medium |
| User-facing errors | Only 3–4 pages show error UI | High |
| Toast/feedback | Not implemented (no toast library) | High |
| Error monitoring | None (no Sentry/LogRocket) | High |
| Supabase error handling | Errors thrown but no retry/fallback | Medium |

---

## Phase 1: Foundational Accessibility Infrastructure

### 1A. Skip-to-Content Link

**File:** `app/layout.tsx`

Add as first child inside `<body>`:

```tsx
<a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[999] focus:px-4 focus:py-2 focus:bg-[#2D2D2D] focus:text-white focus:rounded-lg focus:text-sm focus:font-bold">
  Skip to main content
</a>
```

Add `id="main-content"` to the `<main>` element.

### 1B. ARIA Landmarks

**File:** `app/layout.tsx`

```tsx
// Sidebar wrapper
<nav aria-label="Main navigation">
  <Sidebar />
</nav>

// Header
<header role="banner">
  <Header />
</header>

// Main content
<main id="main-content" role="main" aria-label="Page content">
  {children}
</main>
```

### 1C. Global Focus Styles

**File:** `app/globals.css`

```css
/* Visible focus indicator for keyboard users */
*:focus-visible {
  outline: 2px solid #FF9B85;
  outline-offset: 2px;
  border-radius: 4px;
}

/* Remove default outline only when NOT using keyboard */
*:focus:not(:focus-visible) {
  outline: none;
}

/* Screen reader only utility (supplement Tailwind's sr-only) */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

### 1D. Color Contrast Fixes

Replace failing color combinations across the codebase:

| Current | Problem | Replacement |
|---------|---------|-------------|
| `text-[#B8A99A]` on `bg-[#FDFCFB]` | Contrast ratio ~2.5:1 (fails AA) | `text-[#8A7D71]` (ratio 4.6:1) for secondary text |
| `text-[#B8A99A]/50` (placeholders) | Extreme failure | `text-[#9A8E82]` or `placeholder:text-[#9A8E82]` |
| `text-[#B8A99A]` on `bg-[#FFF8F0]` | Fails AA | Use `text-[#8A7D71]` |

**Files to modify:** All 82 component files use `text-[#B8A99A]` — use find-and-replace for secondary label text. Keep `text-[#B8A99A]` only where background is `bg-white` (passes at 3.0:1 for large text).

**Strategy:** Create a CSS variable system:
```css
:root {
  --color-muted: #8A7D71;       /* WCAG AA compliant on all light bgs */
  --color-muted-light: #B8A99A; /* Only on white bg for large text */
}
```

---

## Phase 2: Component-Level Accessibility

### 2A. Icon-Only Button Labels

Add `aria-label` to every icon-only button:

| Component | Button | aria-label |
|-----------|--------|------------|
| Sidebar.tsx | Collapse toggle | `"Collapse sidebar"` / `"Expand sidebar"` |
| Sidebar.tsx | Logout button | `"Sign out"` |
| Header.tsx | Notification bell | `"Notifications"` |
| Header.tsx | Quick action button | `"Quick actions"` |
| Header.tsx | Search trigger | `"Search (Cmd+K)"` |
| PrescriptionModal | Close (X) button | `"Close prescription form"` |
| BookingModal | Close (X) button | `"Close booking form"` |
| PaymentRecordModal | Close (X) button | `"Close payment form"` |
| BillingDashboard | Invoice modal close | `"Close invoice details"` |
| LaboratoryModule | Result modal close | `"Close lab result"` |
| PatientEMRChart | Document download buttons | `"Download {doc.title}"` |
| PatientDirectory | View chart (eye icon) | `"View patient chart"` |
| PatientDirectory | Pagination prev/next | `"Previous page"` / `"Next page"` |

**Total buttons to fix:** ~20

### 2B. Form Input Labels

Fix label-input associations:

```tsx
// Before:
<p className="text-[10px] ...">Full Name</p>
<input className="..." />

// After:
<label htmlFor="fullName" className="text-[10px] ...">Full Name</label>
<input id="fullName" className="..." />
```

**Files to modify:**
- `PatientRegistrationForm.tsx` — 12 inputs
- `BookingModal.tsx` — 5 inputs
- `PrescriptionModal.tsx` — 8 inputs
- `PaymentRecordModal.tsx` — 6 inputs
- `EncounterForm.tsx` — 4 inputs
- `CommandPalette.tsx` — search input (add `aria-label="Search patients, doctors, or commands"`)
- `Header.tsx` — search trigger (add `aria-label`)

### 2C. Image Alt Text

```tsx
// PatientProfileHeader.tsx — add alt text
<img src={patient.photo} alt={`Photo of ${patient.name}`} />

// For decorative images/icons:
<img src="..." alt="" aria-hidden="true" />
```

### 2D. RoleSwitcher Accessibility

**File:** `components/auth/RoleSwitcher.tsx`

```tsx
// Trigger button
<button
  aria-label={`Current role: ${currentRole}. Click to switch role`}
  aria-haspopup="listbox"
  aria-expanded={isOpen}
>

// Dropdown
<ul role="listbox" aria-label="Select role">
  {roles.map(role => (
    <li
      role="option"
      aria-selected={role === currentRole}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') selectRole(role)
        if (e.key === 'ArrowDown') focusNext()
        if (e.key === 'ArrowUp') focusPrev()
        if (e.key === 'Escape') close()
      }}
    >
```

### 2E. Sidebar Keyboard Navigation

**File:** `components/Sidebar.tsx`

Add arrow key navigation between nav items:

```tsx
// On the <nav> element:
<nav
  aria-label="Main navigation"
  onKeyDown={(e) => {
    if (e.key === 'ArrowDown') focusNextItem()
    if (e.key === 'ArrowUp') focusPrevItem()
    if (e.key === 'Home') focusFirstItem()
    if (e.key === 'End') focusLastItem()
  }}
>
```

Each nav link should have `role="menuitem"` and `tabIndex={isFocused ? 0 : -1}` for roving tabindex pattern.

---

## Phase 3: Modal Accessibility

### 3A. Focus Trap Utility

**New file:** `lib/useFocusTrap.ts`

```typescript
// Custom hook for trapping focus within a modal:
// - Traps Tab/Shift+Tab within modal bounds
// - Sets initial focus to first focusable element
// - Returns focus to trigger element on close
// - Handles Escape key to close
export function useFocusTrap(isOpen: boolean, onClose: () => void) {
  // Implementation using refs and event listeners
}
```

### 3B. Apply to All Modals

| Modal | File | Changes |
|-------|------|---------|
| PrescriptionModal | `components/doctors/PrescriptionModal.tsx` | Add `useFocusTrap`, `role="dialog"`, `aria-modal="true"`, `aria-label` |
| BookingModal | `components/appointments/BookingModal.tsx` | Same pattern |
| PaymentRecordModal | `components/billing/PaymentRecordModal.tsx` | Same pattern |
| Invoice Detail Modal | `components/dashboards/BillingDashboard.tsx` | Same pattern |
| Lab Result Modal | `components/lab/LaboratoryModule.tsx` | Same pattern |

**Each modal gets:**
```tsx
<div
  role="dialog"
  aria-modal="true"
  aria-label="Prescription form"
  aria-describedby="modal-description"
  ref={modalRef}
>
```

### 3C. Overlay Keyboard Support

All modal overlays currently only support click-to-close. Add:

```tsx
<div
  className="fixed inset-0 bg-black/50 z-40"
  onClick={onClose}
  onKeyDown={(e) => e.key === 'Escape' && onClose()}
  tabIndex={-1}
  aria-hidden="true"
/>
```

---

## Phase 4: Live Regions & Announcements

### 4A. Screen Reader Announcements

**New file:** `components/ui/LiveRegion.tsx`

```tsx
// Polite announcement for non-urgent updates
<div aria-live="polite" aria-atomic="true" className="sr-only">
  {message}
</div>

// Assertive announcement for critical alerts
<div aria-live="assertive" aria-atomic="true" className="sr-only">
  {criticalMessage}
</div>
```

### 4B. Integration Points

| Event | Announcement Type | Message |
|-------|-------------------|---------|
| Patient checked in | `polite` | "Patient {name} checked in successfully" |
| Critical lab result | `assertive` | "Critical lab result: {test} value {value}" |
| SpO2 alert (EMR) | `assertive` | "Low oxygen alert: SpO2 at {value}%" |
| Form submission success | `polite` | "Form submitted successfully" |
| Form validation error | `assertive` | "{count} errors found. First error: {message}" |
| Page navigation | `polite` | "Navigated to {pageName}" |
| Role switch | `polite` | "Role switched to {roleName}" |
| Loading complete | `polite` | "Content loaded" |

---

## Phase 5: Error Boundaries & Route Error Files

### 5A. Global Error Boundary

**New file:** `app/error.tsx`

```tsx
'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="bg-white rounded-[32px] p-12 shadow-lg border border-red-100 max-w-md text-center">
        <div className="h-16 w-16 rounded-2xl bg-red-50 text-red-500 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle size={32} />
        </div>
        <h2 className="text-xl font-serif font-bold text-[#2D2D2D] mb-2">Something went wrong</h2>
        <p className="text-sm text-[#8A7D71] mb-6">{error.message || 'An unexpected error occurred.'}</p>
        <button onClick={reset} className="px-6 py-3 bg-[#2D2D2D] text-white rounded-xl font-bold text-sm">
          Try Again
        </button>
      </div>
    </div>
  )
}
```

### 5B. Not Found Page

**New file:** `app/not-found.tsx`

```tsx
export default function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center">
        <p className="text-8xl font-serif font-black text-[#FFCDA2] mb-4">404</p>
        <h2 className="text-xl font-serif font-bold text-[#2D2D2D] mb-2">Page Not Found</h2>
        <p className="text-sm text-[#8A7D71] mb-6">The page you're looking for doesn't exist.</p>
        <Link href="/dashboard" className="px-6 py-3 bg-[#2D2D2D] text-white rounded-xl font-bold text-sm">
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
```

### 5C. Loading Skeletons

**New file:** `app/loading.tsx` (global)

```tsx
export default function Loading() {
  return (
    <div className="p-8 space-y-6 animate-pulse">
      <div className="h-8 w-64 bg-gray-200 rounded-xl" />
      <div className="grid grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-24 bg-gray-100 rounded-[20px]" />
        ))}
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="h-64 bg-gray-100 rounded-[24px]" />
        <div className="h-64 bg-gray-100 rounded-[24px]" />
      </div>
    </div>
  )
}
```

Create per-route loading files for critical pages:

| Route | File | Skeleton Shape |
|-------|------|----------------|
| `/dashboard` | `app/dashboard/loading.tsx` | 4 stat cards + 2 panels |
| `/patients` | `app/patients/loading.tsx` | Search bar + table rows |
| `/patients/[id]/chart` | `app/patients/[id]/chart/loading.tsx` | Patient header + tabs + content |
| `/departments/[id]` | `app/departments/[id]/loading.tsx` | Department header + KPI grid |

### 5D. Route-Specific Error Files

Create `error.tsx` for routes that fetch data from Supabase:

| Route | File | Error Context |
|-------|------|---------------|
| `/patients` | `app/patients/error.tsx` | Patient directory fetch failure |
| `/patients/[id]/chart` | `app/patients/[id]/chart/error.tsx` | EMR data fetch failure |
| `/departments/[id]` | `app/departments/[id]/error.tsx` | Department data failure |
| `/lab` | `app/lab/error.tsx` | Lab results fetch failure |
| `/billing` | `app/billing/error.tsx` | Invoice data failure |

**Total error files:** 6 (1 global + 5 route-specific)

---

## Phase 6: User-Facing Error Feedback

### 6A. Error Toast Pattern

After installing `sonner` (from PLAN_INTERACTIVITY Phase 1):

```typescript
import { toast } from 'sonner'

// On Supabase query failure:
try {
  const data = await fetchPatients()
} catch (err) {
  toast.error('Failed to load patients', {
    description: 'Please check your connection and try again.',
    action: { label: 'Retry', onClick: () => refetch() },
  })
}
```

### 6B. Inline Error States

For components that fetch data, add error state UI:

```tsx
// Pattern for data-fetching components:
const [error, setError] = useState<string | null>(null)

if (error) {
  return (
    <div className="p-8 text-center border-2 border-dashed border-red-200 rounded-[24px] bg-red-50/50">
      <AlertTriangle className="mx-auto mb-3 text-red-400" size={32} />
      <p className="text-sm font-bold text-[#2D2D2D] mb-1">Failed to load data</p>
      <p className="text-xs text-[#8A7D71] mb-4">{error}</p>
      <button onClick={retry} className="px-4 py-2 bg-[#2D2D2D] text-white rounded-lg text-xs font-bold">
        Retry
      </button>
    </div>
  )
}
```

### 6C. Components to Add Error States

| Component | Current Error Handling | Add |
|-----------|----------------------|-----|
| PatientEMRChart | console.error only | Inline error + toast |
| PatientDirectory | console.error only | Inline error + toast |
| CommandPalette | Silent failure | Toast on search error |
| PrescriptionModal | console.error | Toast + form error display |
| BookingModal | console.error | Toast + step error display |
| PharmacyDispensing | console.error | Inline error |
| useScopedData hook | Fallback to seed (good!) | Add toast warning: "Using offline data" |

### 6D. Supabase Query Wrapper

**New file:** `lib/data/safe-query.ts`

```typescript
// Wrap Supabase queries with retry + error normalization:
export async function safeQuery<T>(
  queryFn: () => Promise<{ data: T | null; error: any }>,
  options?: { retries?: number; fallback?: T }
): Promise<T> {
  let lastError: any
  for (let i = 0; i <= (options?.retries ?? 1); i++) {
    const { data, error } = await queryFn()
    if (!error && data) return data
    lastError = error
    if (i < (options?.retries ?? 1)) {
      await new Promise(r => setTimeout(r, 1000 * (i + 1))) // Exponential backoff
    }
  }
  if (options?.fallback) return options.fallback
  throw new Error(lastError?.message || 'Query failed')
}
```

---

## Phase 7: Empty States

### 7A. Shared Empty State Component

**New file:** `components/ui/EmptyState.tsx`

```tsx
interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}
```

### 7B. Components Needing Empty States

| Component | When Empty | Message |
|-----------|-----------|---------|
| PatientDirectory | No patients found | "No patients match your search" |
| DoctorDashboard schedule | No appointments today | "No appointments scheduled for today" |
| LabDashboard processing queue | No pending labs | "All samples processed" |
| BillingDashboard invoices | No invoices | "No invoices for today" |
| NurseDashboard tasks | No tasks | "All tasks completed" |
| PatientDashboard messages | No messages | "No messages from your care team" |
| EMR Chart labs tab | No lab results | "No lab results found" (already done) |
| EMR Chart imaging tab | No imaging orders | "No imaging orders found" (already done) |

---

## File Summary

| Phase | New Files | Modified Files | Description |
|-------|-----------|----------------|-------------|
| 1 | — | `layout.tsx`, `globals.css` | Skip links, landmarks, focus styles, contrast |
| 2 | — | ~25 component files | Button labels, form labels, img alt, keyboard nav |
| 3 | `lib/useFocusTrap.ts` | 5 modal files | Modal focus traps, dialog roles |
| 4 | `components/ui/LiveRegion.tsx` | ~10 files | Screen reader announcements |
| 5 | `app/error.tsx`, `app/not-found.tsx`, `app/loading.tsx`, 4 route loading files, 5 route error files | — | Error boundaries, 404, skeletons |
| 6 | `lib/data/safe-query.ts` | ~7 data-fetching components | Error toasts, inline errors, retry |
| 7 | `components/ui/EmptyState.tsx` | ~8 components | Empty state UI |
| **Total** | **~14 new files** | **~55 modified files** | |

---

## Execution Order

| Step | Phase | Changes | Depends On |
|------|-------|---------|------------|
| 1 | Focus styles + skip link (1A, 1C) | `globals.css`, `layout.tsx` | — |
| 2 | ARIA landmarks (1B) | `layout.tsx` | — |
| 3 | Color contrast fixes (1D) | ~82 component files | — |
| 4 | Icon button labels (2A) | ~15 files | — |
| 5 | Form label associations (2B) | ~7 form files | — |
| 6 | Focus trap utility (3A) | `lib/useFocusTrap.ts` | Step 1 |
| 7 | Modal accessibility (3B, 3C) | 5 modal files | Step 6 |
| 8 | Keyboard nav (2D, 2E) | Sidebar, RoleSwitcher | Step 1 |
| 9 | Error boundaries (5A–5D) | 12 new route files | — |
| 10 | Loading skeletons (5C) | 5 loading files | — |
| 11 | Safe query wrapper (6D) | `lib/data/safe-query.ts` | — |
| 12 | Error toasts + inline errors (6A–6C) | 7 component files | Step 11 + sonner from PLAN_INTERACTIVITY |
| 13 | Live regions (4A, 4B) | `LiveRegion.tsx` + 10 files | Step 7 |
| 14 | Empty states (7A, 7B) | `EmptyState.tsx` + 8 files | — |

---

## Verification Checklist

### Accessibility
- [ ] Skip link visible on first Tab press, jumps to main content
- [ ] All icon-only buttons have `aria-label` (test with screen reader)
- [ ] All form inputs have associated labels (check with axe DevTools)
- [ ] Color contrast passes WCAG AA (4.5:1 for normal text, 3:1 for large text)
- [ ] Entire app navigable by keyboard only (Tab, Shift+Tab, Enter, Escape, Arrows)
- [ ] Focus ring visible on all interactive elements
- [ ] Modals trap focus, return focus on close
- [ ] RoleSwitcher operable with keyboard
- [ ] Sidebar navigable with arrow keys
- [ ] Screen reader announces page changes, form errors, critical alerts
- [ ] Run axe-core audit: 0 critical/serious issues

### Error Handling
- [ ] Visiting `/nonexistent` shows 404 page
- [ ] Component crash shows error boundary, not blank page
- [ ] Slow network shows loading skeleton, not blank page
- [ ] Supabase query failure shows inline error with retry button
- [ ] Failed searches show toast error message
- [ ] Auth failure shows meaningful error, not silent redirect
- [ ] `useScopedData` fallback to seed shows "offline mode" indicator
