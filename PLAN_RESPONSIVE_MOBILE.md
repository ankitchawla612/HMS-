# Plan: Responsive Design & Mobile Optimization

## Current State

| Metric | Value |
|--------|-------|
| Total components | 82 |
| Components with responsive breakpoints | 27 (33%) |
| Components desktop-only (no breakpoints) | 55 (67%) |
| Responsive class instances total | ~71 |
| CSS media queries | 0 |
| Touch handlers (onTouchStart/End) | 0 |
| useMediaQuery / window.innerWidth | 0 |
| Mobile navigation (collapsible sidebar) | No |
| Tables with overflow-x-auto | ~3 of 12+ |
| PWA manifest / service worker | None |

**Tailwind config:** Using Tailwind CSS v4 with PostCSS plugin. No tailwind.config.ts file. Default breakpoints only (sm: 640px, md: 768px, lg: 1024px, xl: 1280px, 2xl: 1536px).

**Sidebar:** Fixed 280px expanded / 72px collapsed. No responsive collapse. No mobile overlay.

**Layout:** `<body class="flex h-screen overflow-hidden">` with fixed sidebar + flex-1 main content. Works on desktop, breaks on mobile.

**Existing responsive patterns (partial list):**
- `StatsGrid.tsx` — `sm:grid-cols-2 lg:grid-cols-4` (good)
- `PatientProfileHeader.tsx` — `flex-col md:flex-row`, `grid-cols-1 sm:grid-cols-2` (good)
- `PatientDirectory.tsx` — `md:flex-row`, `overflow-x-auto` on table (partial)
- `Header.tsx` — `hidden xl:flex` on one element (minimal)
- All other components — fixed widths, no breakpoints

---

## Phase 1: Mobile Navigation Foundation

### 1A. Create `useMediaQuery` hook

**New file: `hooks/useMediaQuery.ts`**

```ts
export function useMediaQuery(query: string): boolean
export function useIsMobile(): boolean   // < 768px
export function useIsTablet(): boolean   // 768px–1024px
export function useIsDesktop(): boolean  // > 1024px
```

- Uses `window.matchMedia` with SSR-safe fallback (default to desktop)
- Returns boolean that updates on resize
- Used throughout the app for conditional rendering

### 1B. Mobile sidebar overlay

**Modify: `components/Sidebar.tsx`**

- On mobile (`< 768px`): sidebar hidden by default, slides in as full-height overlay with backdrop
- Hamburger menu button visible only on mobile (in Header)
- Swipe-right from left edge opens sidebar (optional touch gesture)
- Clicking backdrop or navigation item closes sidebar
- On tablet (`768px–1024px`): sidebar collapsed (72px icons only) by default
- On desktop (`> 1024px`): current behavior (280px expanded, collapsible)

**Modify: `components/Header.tsx`**

- Add hamburger button (`<Menu />` icon) visible only on mobile
- Move search to full-width on mobile (remove avatar/time if needed)

### 1C. Mobile-safe layout wrapper

**Modify: `app/(dashboard)/layout.tsx`**

- Remove `overflow-hidden` on body for mobile (allow native scroll)
- Main content area: `ml-0 md:ml-[72px] lg:ml-[280px]` (responsive margin)
- Add safe-area-inset padding for notched devices: `pb-[env(safe-area-inset-bottom)]`

---

## Phase 2: Responsive Grid System

### 2A. Dashboard stat grids (11 dashboards)

All 11 role dashboards use stat card grids. Ensure all follow responsive pattern:

```
grid-cols-1 sm:grid-cols-2 lg:grid-cols-4
```

**Files to modify:**
1. `components/dashboards/AdminDashboard.tsx` — Fixed grid-cols-4 → responsive
2. `components/dashboards/DoctorDashboard.tsx` — Fixed grid-cols-4 → responsive
3. `components/dashboards/NurseDashboard.tsx` — Fixed grid-cols-4 → responsive
4. `components/dashboards/PharmacistDashboard.tsx` — Fixed grid-cols-3 → responsive
5. `components/dashboards/ReceptionistDashboard.tsx` — Fixed grid-cols-4 → responsive
6. `components/dashboards/BillingDashboard.tsx` — Fixed grid-cols-4 → responsive
7. `components/dashboards/LabDashboard.tsx` — Uses StatsGrid (already responsive)
8. `components/dashboards/RadiologistDashboard.tsx` — Fixed grid → responsive
9. `components/dashboards/PatientDashboard.tsx` — Fixed grid → responsive
10. `components/dashboards/SupportDashboard.tsx` — Fixed grid → responsive
11. `components/dashboards/SuperAdminDashboard.tsx` — Fixed grid → responsive

### 2B. Dashboard widget grids

Each dashboard has a widget section (typically `grid-cols-2` or `grid-cols-3`). Make responsive:

```
grid-cols-1 lg:grid-cols-2 xl:grid-cols-3
```

Same 11 dashboard files as above — update widget grid sections.

### 2C. Specialty widget internal layouts

**57 specialty widgets across 21 files.** Most use internal grids or flex layouts.

Apply responsive breakpoints to widgets with multi-column layouts:
- Widgets with side-by-side content → `flex-col md:flex-row`
- Widgets with 2-3 column grids → `grid-cols-1 md:grid-cols-2`
- Chart widgets → ensure chart containers have `min-h-[200px]` and responsive width

**Files (all in `components/dashboards/widgets/`):**
- `cardiology-widgets.tsx` through `urology-widgets.tsx` (21 files)
- Focus on widgets that have explicit multi-column layouts

---

## Phase 3: Responsive Tables

### 3A. Table wrapper component

**New file: `components/ui/ResponsiveTable.tsx`**

```tsx
// On desktop: standard table
// On mobile: horizontal scroll with shadow indicators OR card layout
interface ResponsiveTableProps {
  headers: string[]
  rows: ReactNode[][]
  mobileCardRenderer?: (row: any, index: number) => ReactNode
}
```

- Default: wraps table in `overflow-x-auto` with left/right scroll shadows
- Optional: `mobileCardRenderer` prop renders each row as a card on mobile
- Sticky first column option for ID/name

### 3B. Apply to existing tables

**Files to modify:**
1. `components/patients/PatientDirectory.tsx` — Patient table (already has overflow-x-auto, add card mode)
2. `components/billing/BillingDashboard.tsx` — Invoice table
3. `components/pharmacy/PharmacyInventory.tsx` — Inventory table
4. `components/lab/LabDashboard.tsx` — Lab results table
5. `components/hr/DutyRoster.tsx` — Roster grid
6. `components/hr/CredentialWallet.tsx` — Credentials list
7. `components/doctors/DoctorDirectory.tsx` — Doctor list
8. `components/appointments/WeeklyCalendar.tsx` — Calendar grid (special case — see below)

### 3C. Weekly calendar mobile view

**Modify: `components/appointments/WeeklyCalendar.tsx`**

- Desktop: current 7-column week view
- Mobile: single-day view with day selector (horizontal date strip at top)
- Swipe left/right to change day

---

## Phase 4: Component-Level Responsive Fixes

### 4A. Fixed-width containers

Replace all fixed pixel widths with responsive alternatives:

| Component | Current | Target |
|-----------|---------|--------|
| `Sidebar.tsx` | `w-[280px]` | Handled in Phase 1B |
| `QuickPatientSidebar.tsx` | `w-[400px]` | `w-full md:w-[400px]` |
| `CommandPalette.tsx` | `max-w-2xl` | `max-w-[95vw] md:max-w-2xl` |
| `BookingModal.tsx` | `max-w-4xl` | `max-w-[95vw] md:max-w-4xl` |
| `PatientEMRChart.tsx` | Various fixed widths | Responsive flex/grid |
| `AnalyticsDashboard.tsx` | Fixed layouts | Responsive grid |

### 4B. Typography scaling

Add responsive font sizes for headings in `globals.css`:

```css
h1 { font-size: 24px; }       /* mobile default */
@media (min-width: 768px) { h1 { font-size: 36px; } }

h2 { font-size: 20px; }
@media (min-width: 768px) { h2 { font-size: 26px; } }
```

### 4C. Modal/dialog responsiveness

All modals should be full-screen on mobile, centered on desktop:

```
w-full h-full md:w-auto md:h-auto md:max-w-2xl md:rounded-[24px]
```

**Files to modify:**
- `components/appointments/BookingModal.tsx`
- `components/doctors/PrescriptionModal.tsx`
- `components/CommandPalette.tsx`
- Any future dialog components

### 4D. Padding/spacing normalization

- Desktop: `p-8` content padding
- Mobile: `p-4` content padding
- Apply via layout wrapper: `px-4 md:px-6 lg:px-8`

**Modify: `app/(dashboard)/layout.tsx`** — Update main content padding

---

## Phase 5: Touch Optimization

### 5A. Touch target sizes

Ensure all interactive elements meet 44x44px minimum:

- Icon buttons: `min-w-[44px] min-h-[44px]`
- Table row click targets: full-row clickable area
- Sidebar nav items: already adequate (48px height)
- Tab buttons: ensure adequate padding

**Audit and fix across:**
- `components/ui/StatsCard.tsx`
- `components/Sidebar.tsx` (collapse button)
- `components/Header.tsx` (notification bell, avatar)
- All icon-only buttons (20+ across codebase)

### 5B. Pull-to-refresh (optional)

**New file: `hooks/usePullToRefresh.ts`**

- Detects overscroll pull-down gesture on mobile
- Triggers data refresh via `useScopedData().refresh()`
- Shows spinner indicator
- Only active on touch devices

---

## Phase 6: Progressive Web App (Optional)

### 6A. PWA manifest

**New file: `public/manifest.json`**

```json
{
  "name": "Kognith HMS Dashboard",
  "short_name": "Kognith HMS",
  "start_url": "/",
  "display": "standalone",
  "background_color": "#FDFCFB",
  "theme_color": "#FFCDA2",
  "icons": [...]
}
```

### 6B. Service worker (basic offline shell)

**New file: `public/sw.js`** (or via `next-pwa`)

- Cache app shell (layout, sidebar, fonts)
- Offline fallback page
- Not a full offline-first app — just graceful degradation

### 6C. Add to home screen

**Modify: `app/layout.tsx`**

- Add `<link rel="manifest" href="/manifest.json" />`
- Add `<meta name="theme-color" content="#FFCDA2" />`
- Add Apple-specific meta tags for iOS

---

## File Summary

| Action | File | Phase |
|--------|------|-------|
| **New** | `hooks/useMediaQuery.ts` | 1A |
| **New** | `components/ui/ResponsiveTable.tsx` | 3A |
| **New** | `hooks/usePullToRefresh.ts` | 5B (optional) |
| **New** | `public/manifest.json` | 6A (optional) |
| **New** | `public/sw.js` | 6B (optional) |
| **Modify** | `components/Sidebar.tsx` | 1B |
| **Modify** | `components/Header.tsx` | 1B |
| **Modify** | `app/(dashboard)/layout.tsx` | 1C, 4D |
| **Modify** | `app/layout.tsx` | 6C |
| **Modify** | `app/globals.css` | 4B |
| **Modify** | 11 dashboard files | 2A, 2B |
| **Modify** | ~21 widget files | 2C |
| **Modify** | 8 table/list components | 3B, 3C |
| **Modify** | 6 modal/fixed-width components | 4A, 4C |
| **Modify** | 20+ icon-button components | 5A |

**New files:** 2–5 | **Modified files:** ~55–70

---

## Execution Order

1. **Phase 1** (Foundation) — useMediaQuery, mobile sidebar, layout — enables all other phases
2. **Phase 2** (Grids) — Biggest visual impact, systematic across dashboards
3. **Phase 3** (Tables) — High-value for data-heavy views
4. **Phase 4** (Component fixes) — Polish pass on modals, typography, spacing
5. **Phase 5** (Touch) — Mobile UX refinement
6. **Phase 6** (PWA) — Optional, adds installability

---

## Testing Strategy

- Chrome DevTools responsive mode: test at 375px (iPhone SE), 390px (iPhone 14), 768px (iPad), 1024px (iPad Pro), 1440px (desktop)
- Verify sidebar collapse/overlay at each breakpoint
- Verify all tables scroll or convert to cards on mobile
- Verify no horizontal overflow on any page at 375px
- Verify touch targets ≥ 44px on all interactive elements
- Lighthouse mobile audit: target ≥ 90 accessibility, ≥ 80 performance
