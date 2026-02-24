# Plan: Dark Mode & Theming System

## Current State

| Metric | Value |
|--------|-------|
| Hardcoded hex colors in components | ~1,948 instances |
| Brand colors used | 6 (#FFCDA2, #2D2D2D, #B8A99A, #FDFCFB, #FF9B85, #FFF8F0) |
| CSS variables defined | 12 (in globals.css @theme block) |
| CSS variables actually used in components | ~9 (fonts + bg/fg) |
| `dark:` Tailwind prefix usage | 0 in production |
| darkMode config in Tailwind | Not configured |
| next-themes installed | No |
| Theme context/provider | None |
| Components using Tailwind semantic colors | ~5% |
| Components using hardcoded hex | ~95% |

**Current CSS variable system (globals.css):**
```css
@theme inline {
  --color-background: var(--background);   /* #FDFCFB */
  --color-foreground: var(--foreground);   /* #2D2D2D */
  --color-primary: #FFCDA2;
  --color-primary-foreground: #2D2D2D;
  --color-accent: #FFF8F0;
  --color-accent-foreground: #2D2D2D;
  --color-muted: #B8A99A;
  --color-card: #FDFCFB;
  --color-card-foreground: #2D2D2D;
  --color-border: #E5E5E5;
  --color-success: #7FB685;
  --color-alert: #FF9B85;
  --color-critical: #E57373;
}
```

**Problem:** These variables exist but components don't use them — they inline `bg-[#FDFCFB]`, `text-[#2D2D2D]`, etc. directly.

---

## Phase 1: Design Token System

### 1A. Expand CSS variable palette

**Modify: `app/globals.css`**

Define a complete light/dark token set. The `@theme inline` block registers tokens with Tailwind v4, making them usable as `bg-background`, `text-foreground`, `border-border`, etc.

```css
@theme inline {
  /* Surfaces */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-surface: var(--surface);
  --color-surface-foreground: var(--surface-foreground);

  /* Brand */
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);

  /* Semantic */
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-border: var(--border);
  --color-ring: var(--ring);
  --color-input: var(--input);

  /* Status */
  --color-success: var(--success);
  --color-success-foreground: var(--success-foreground);
  --color-alert: var(--alert);
  --color-alert-foreground: var(--alert-foreground);
  --color-critical: var(--critical);
  --color-critical-foreground: var(--critical-foreground);

  /* Fonts */
  --font-sans: var(--font-sans);
  --font-serif: var(--font-serif);
}

:root {
  /* Surfaces — Light */
  --background: #FDFCFB;
  --foreground: #2D2D2D;
  --card: #FFFFFF;
  --card-foreground: #2D2D2D;
  --surface: #F5F0EB;
  --surface-foreground: #2D2D2D;

  /* Brand — Light */
  --primary: #FFCDA2;
  --primary-foreground: #2D2D2D;
  --accent: #FFF8F0;
  --accent-foreground: #2D2D2D;

  /* Semantic — Light */
  --muted: #F5F0EB;
  --muted-foreground: #8A7D71;
  --border: #E2D9D0;
  --ring: #FFCDA2;
  --input: #E2D9D0;

  /* Status — Light */
  --success: #7FB685;
  --success-foreground: #FFFFFF;
  --alert: #FF9B85;
  --alert-foreground: #FFFFFF;
  --critical: #E57373;
  --critical-foreground: #FFFFFF;
}

.dark {
  /* Surfaces — Dark */
  --background: #1A1A1A;
  --foreground: #E8E0D8;
  --card: #242424;
  --card-foreground: #E8E0D8;
  --surface: #2E2E2E;
  --surface-foreground: #E8E0D8;

  /* Brand — Dark */
  --primary: #FFCDA2;
  --primary-foreground: #1A1A1A;
  --accent: #3A2E22;
  --accent-foreground: #FFCDA2;

  /* Semantic — Dark */
  --muted: #2E2E2E;
  --muted-foreground: #A09488;
  --border: #3A3A3A;
  --ring: #FFCDA2;
  --input: #3A3A3A;

  /* Status — Dark */
  --success: #7FB685;
  --success-foreground: #1A1A1A;
  --alert: #FF9B85;
  --alert-foreground: #1A1A1A;
  --critical: #E57373;
  --critical-foreground: #1A1A1A;
}
```

**Design rationale for dark palette:**
- Background `#1A1A1A` — warm dark (not pure black, avoids OLED halation)
- Card `#242424` — slightly elevated surface
- Primary `#FFCDA2` — same peach accent (brand consistency, high contrast on dark)
- Text `#E8E0D8` — warm off-white (not pure white, reduces eye strain)
- Muted text `#A09488` — warm gray (passes WCAG AA on `#242424`)

### 1B. Create color mapping reference

**New file: `lib/theme.ts`**

```ts
// Mapping of hardcoded hex → semantic Tailwind class
// Used as a reference during migration (not runtime)
export const COLOR_MIGRATION_MAP = {
  // Backgrounds
  'bg-[#FDFCFB]': 'bg-background',
  'bg-white': 'bg-card',
  'bg-[#FFF8F0]': 'bg-accent',
  'bg-[#FFCDA2]': 'bg-primary',
  'bg-[#2D2D2D]': 'bg-foreground',
  'bg-[#F5F0EB]': 'bg-muted',

  // Text
  'text-[#2D2D2D]': 'text-foreground',
  'text-[#B8A99A]': 'text-muted-foreground',
  'text-[#8A7D71]': 'text-muted-foreground',
  'text-white': 'text-card',

  // Borders
  'border-[#E2D9D0]': 'border-border',
  'border-[#B8A99A]': 'border-border',
  'border-[#E5E5E5]': 'border-border',

  // Status
  'text-[#7FB685]': 'text-success',
  'bg-[#7FB685]': 'bg-success',
  'text-[#FF9B85]': 'text-alert',
  'bg-[#FF9B85]': 'bg-alert',
  'text-[#E57373]': 'text-critical',
  'bg-[#E57373]': 'bg-critical',
} as const
```

---

## Phase 2: Install Theme Provider

### 2A. Install next-themes

```bash
npm install next-themes
```

### 2B. Create theme provider wrapper

**New file: `components/ThemeProvider.tsx`**

```tsx
'use client'
import { ThemeProvider as NextThemesProvider } from 'next-themes'

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  )
}
```

- `attribute="class"` — adds `.dark` class to `<html>`, matches our CSS selectors
- `enableSystem` — respects OS preference
- `disableTransitionOnChange` — prevents flash during theme switch

### 2C. Wire into root layout

**Modify: `app/layout.tsx`**

```tsx
import { ThemeProvider } from '@/components/ThemeProvider'

// In the body:
<ThemeProvider>
  {children}
</ThemeProvider>
```

### 2D. Theme toggle button

**New file: `components/ui/ThemeToggle.tsx`**

```tsx
'use client'
import { useTheme } from 'next-themes'
import { Sun, Moon, Monitor } from 'lucide-react'

// Cycles: light → dark → system
// Shows current state icon
// Placed in Header.tsx next to notification bell
```

**Modify: `components/Header.tsx`** — Add `<ThemeToggle />` to header actions area.

---

## Phase 3: Migrate Hardcoded Colors (Bulk)

This is the largest phase. ~1,948 hardcoded hex instances across ~82 component files must be replaced with semantic Tailwind classes.

### Migration rules

| Hardcoded Pattern | Replacement | Notes |
|-------------------|-------------|-------|
| `bg-[#FDFCFB]` | `bg-background` | Page backgrounds |
| `bg-white` | `bg-card` | Card/widget backgrounds |
| `bg-[#FFF8F0]` | `bg-accent` | Light accent backgrounds |
| `bg-[#FFCDA2]` | `bg-primary` | Primary buttons/badges |
| `bg-[#2D2D2D]` | `bg-foreground` | Dark buttons/badges |
| `bg-[#F5F0EB]` | `bg-muted` | Muted backgrounds |
| `text-[#2D2D2D]` | `text-foreground` | Primary text |
| `text-[#B8A99A]` | `text-muted-foreground` | Secondary/muted text |
| `text-[#8A7D71]` | `text-muted-foreground` | Accessible muted text |
| `text-white` | `text-primary-foreground` (on primary bg) or `text-card` | White text |
| `border-[#E2D9D0]` | `border-border` | Standard borders |
| `border-[#B8A99A]` | `border-border` | Muted borders |
| `border-[#E5E5E5]` | `border-border` | Light borders |
| `text-[#7FB685]` / `bg-[#7FB685]` | `text-success` / `bg-success` | Success status |
| `text-[#FF9B85]` / `bg-[#FF9B85]` | `text-alert` / `bg-alert` | Warning/alert status |
| `text-[#E57373]` / `bg-[#E57373]` | `text-critical` / `bg-critical` | Critical/error status |

### Migration batches

**Batch 1 — Core layout (highest impact, 4 files):**
1. `components/Sidebar.tsx` — ~100 color instances
2. `components/Header.tsx` — ~50 color instances
3. `app/(dashboard)/layout.tsx`
4. `components/Breadcrumbs.tsx` — ~40 color instances

**Batch 2 — Shared components (6 files):**
1. `components/ui/StatsCard.tsx`
2. `components/CommandPalette.tsx` — ~120 instances
3. `components/QuickPatientSidebar.tsx` — ~100 instances
4. `components/ui/StatsGrid.tsx` — ~80 instances
5. `components/TriageFeed.tsx` — ~90 instances
6. `components/ui/SidebarManager.tsx`

**Batch 3 — Patient views (5 files):**
1. `components/patients/PatientDirectory.tsx` — ~200 instances
2. `components/patients/PatientProfileHeader.tsx` — ~110 instances
3. `components/patients/PatientEMRChart.tsx` — ~150+ instances
4. `components/patients/PatientRegistrationForm.tsx`
5. `components/patients/PatientCard.tsx`

**Batch 4 — Role dashboards (11 files):**
- All files in `components/dashboards/` — each has 50–150 hardcoded colors

**Batch 5 — Department views (8 files):**
1. `components/billing/BillingDashboard.tsx` — ~150 instances
2. `components/pharmacy/PharmacyInventory.tsx` — ~180 instances
3. `components/lab/LabDashboard.tsx`
4. `components/appointments/BookingModal.tsx`
5. `components/appointments/WeeklyCalendar.tsx`
6. `components/doctors/DoctorDirectory.tsx`
7. `components/doctors/PrescriptionModal.tsx`
8. `components/hr/` (3 files)

**Batch 6 — Specialty widgets (21 files, ~57 widgets):**
- All files in `components/dashboards/widgets/`
- Widget shell pattern: `bg-white p-6 rounded-[24px] border border-[#E2D9D0]` → `bg-card p-6 rounded-[24px] border border-border`

**Batch 7 — Remaining components (~20 files):**
- Analytics, settings, OPD, department directory, etc.

### Migration approach per file

1. Find-and-replace hardcoded hex → semantic class
2. For opacity variants like `border-[#B8A99A]/20` → `border-border/20` (Tailwind v4 supports opacity on semantic colors)
3. For inline `style={{ color: '#2D2D2D' }}` — convert to className or use CSS variable: `style={{ color: 'var(--foreground)' }}`
4. For SVG fill/stroke colors in chart components — use CSS variables in style objects
5. Verify visual correctness after each batch

---

## Phase 4: Chart & SVG Theming

### 4A. Chart color palette

Several components render charts/SVGs with inline style colors. These need CSS variable treatment.

**Files with inline style colors:**
- `components/dashboards/widgets/` — Various chart widgets using Recharts
- `components/ui/BedOccupancyChart.tsx` — SVG with hardcoded fills
- `components/analytics/AnalyticsDashboard.tsx` — Chart colors

**Approach:** Create a chart color palette in `lib/theme.ts`:

```ts
export function useChartColors() {
  // Returns CSS variable values that update with theme
  return {
    primary: 'var(--primary)',
    success: 'var(--success)',
    alert: 'var(--alert)',
    critical: 'var(--critical)',
    muted: 'var(--muted)',
    foreground: 'var(--foreground)',
  }
}
```

### 4B. Recharts theme integration

For Recharts components, set colors via CSS variables in style props:
```tsx
<Bar fill="var(--primary)" />
<Line stroke="var(--success)" />
```

---

## Phase 5: Dark Mode Polish

### 5A. Shadow adjustments

Light mode shadows are subtle and warm. Dark mode needs different treatment:

```css
.dark {
  /* Shadows use darker tones, not gray */
  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 4px 6px rgba(0, 0, 0, 0.4);
}
```

**Modify: `app/globals.css`** — Add shadow variables and apply to widget shell pattern.

### 5B. Image/icon adjustments

- Lucide icons inherit `currentColor` — will automatically adapt (no changes needed)
- Any decorative images or illustrations may need dark variants or opacity adjustment
- Avatar/profile images: add subtle border in dark mode to separate from background

### 5C. Scrollbar theming

```css
.dark ::-webkit-scrollbar-track { background: #1A1A1A; }
.dark ::-webkit-scrollbar-thumb { background: #3A3A3A; }
```

### 5D. Focus ring colors

Ensure focus rings are visible in both themes:
```css
:root { --ring: #FFCDA2; }
.dark { --ring: #FFCDA2; }  /* Same — peach is visible on both */
```

---

## Phase 6: Theme Persistence & System Preference

Handled by `next-themes` out of the box:
- Stores preference in `localStorage` key `theme`
- Respects `prefers-color-scheme` when set to "system"
- No flash of wrong theme (next-themes injects script in `<head>`)
- `suppressHydrationWarning` on `<html>` element (required by next-themes)

**Modify: `app/layout.tsx`** — Add `suppressHydrationWarning` to `<html>` tag.

---

## File Summary

| Action | File | Phase |
|--------|------|-------|
| **New** | `lib/theme.ts` | 1B, 4A |
| **New** | `components/ThemeProvider.tsx` | 2B |
| **New** | `components/ui/ThemeToggle.tsx` | 2D |
| **Modify** | `app/globals.css` | 1A, 5A, 5C, 5D |
| **Modify** | `app/layout.tsx` | 2C, 6 |
| **Modify** | `components/Header.tsx` | 2D |
| **Modify** | ~82 component files | 3 (color migration) |
| **Modify** | ~5 chart/SVG components | 4 |

**New files:** 3 | **Modified files:** ~85

---

## Execution Order

1. **Phase 1** (Tokens) — Define all CSS variables. No visual change yet.
2. **Phase 2** (Provider) — Install next-themes, add toggle. Theme switching works but only affects token-based elements.
3. **Phase 3** (Migration) — Batch-by-batch replacement. Visual correctness verified after each batch. This is 80% of the work.
4. **Phase 4** (Charts) — Handle Recharts and SVG colors.
5. **Phase 5** (Polish) — Shadows, scrollbars, focus rings.
6. **Phase 6** (Persistence) — Already handled by next-themes; just verify.

---

## Testing Strategy

- Toggle between light/dark/system in the UI
- Verify every page in both themes — no white text on white background, no invisible borders
- Check all status colors (success/alert/critical) remain distinguishable in dark mode
- Verify charts are readable in dark mode
- Check WCAG AA contrast ratios for all text in dark mode (use browser DevTools)
- Verify no flash of wrong theme on page load
- Test system preference detection (change OS theme → app follows)
