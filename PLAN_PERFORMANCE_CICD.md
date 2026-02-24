# Performance Optimization & CI/CD Plan — Kognith HMS Dashboard

## Current State

### Performance Audit

| Area | Status | Impact |
|------|--------|--------|
| Code splitting | None — all 57 widgets eagerly imported | Large initial bundle |
| `next/dynamic` | Not used anywhere | No lazy loading |
| `React.lazy()` / Suspense | Not used | No concurrent rendering |
| `next/image` | Not used — only lucide-react `Image` icon | No image optimization |
| Virtualization | Not used — lists render all items | Slow on large datasets |
| `useMemo` / `useCallback` | 5 files only | Unnecessary re-renders |
| `next.config.ts` | 7 lines, essentially empty | No optimizations configured |
| Data caching | None | Redundant Supabase fetches |
| Prefetching | None | Slow navigation transitions |

### CI/CD Audit

| Area | Status | Impact |
|------|--------|--------|
| GitHub Actions | Not configured | No automated checks |
| ESLint | Configured (`eslint.config.mjs`) with Core Web Vitals | Working |
| Prettier | Not configured | Inconsistent formatting |
| Husky / pre-commit hooks | Not configured | Broken code can be committed |
| lint-staged | Not configured | Full lint on every commit |
| Docker | Not configured | Inconsistent environments |
| `.env.example` | Missing (`.env.local` exists with live creds) | Onboarding friction |
| Vercel config | Not configured | Default deployment |
| TypeScript strict | Enabled | Good |

### Key Metrics

- **DoctorDashboard:** 27 import statements, 316 lines
- **PatientEMRChart:** 892 lines (largest component)
- **Specialty widgets:** 57 widgets across 21 files, all eagerly loaded
- **Total component lines:** ~14,800 across all components
- **Seed data:** 1,040 patients + 80 doctors + 500 vitals + 300 labs + 200 imaging orders

---

## Phase 1: Code Splitting & Lazy Loading

### 1A. Lazy Load Specialty Widgets

**File:** `components/dashboards/DoctorDashboard.tsx`

The DoctorDashboard imports all 57 specialty widgets at module level but only renders 3 at a time (based on the doctor's specialty). Convert to `next/dynamic`:

```typescript
// Before (current — 27 eagerly loaded imports):
import { ECGQueueWidget, CriticalLabsWidget, CardiacCathLabWidget } from './widgets/specialty/CardiologyWidgets'
import { StrokeAlertWidget, EEGMonitorWidget, SeizureLogWidget } from './widgets/specialty/NeurologyWidgets'
// ... 25 more imports

// After (lazy loaded by specialty):
import dynamic from 'next/dynamic'

const SPECIALTY_WIDGETS = {
  cardiology: dynamic(() => import('./widgets/specialty/CardiologyWidgets'), { ssr: false }),
  neurology: dynamic(() => import('./widgets/specialty/NeurologyWidgets'), { ssr: false }),
  orthopedics: dynamic(() => import('./widgets/specialty/OrthopedicsWidgets'), { ssr: false }),
  // ... 17 more specialties
}
```

**Impact:** Only the active specialty's widget file is loaded. Reduces initial JS bundle by ~80% for the DoctorDashboard route.

### 1B. Lazy Load Dashboard Components

**File:** `app/dashboard/page.tsx`

Only one dashboard renders based on role. Lazy load all 11:

```typescript
const DashboardComponents = {
  DOCTOR: dynamic(() => import('@/components/dashboards/DoctorDashboard').then(m => ({ default: m.DoctorDashboard }))),
  NURSE: dynamic(() => import('@/components/dashboards/NurseDashboard').then(m => ({ default: m.NurseDashboard }))),
  // ... 9 more roles
}
```

### 1C. Lazy Load Heavy Page Components

| Component | Route | Size | Lazy Load? |
|-----------|-------|------|-----------|
| PatientEMRChart | `/patients/[id]/chart` | 892 lines | Yes — wrap EMR tabs in Suspense |
| ReportBuilder | `/reports/builder` | ~500 lines | Yes |
| WeeklyCalendar | `/appointments` | ~400 lines | Yes |
| PharmacyDispensing | `/pharmacy/dispensing` | 479 lines | Yes |
| LaboratoryModule | `/lab` | 464 lines | Yes |
| PrescriptionModal | Modal (on demand) | 430 lines | Already on-demand via state |

### 1D. Suspense Boundaries

Wrap lazy components with `<Suspense>` and loading skeletons:

```tsx
import { Suspense } from 'react'
import Loading from './loading'

<Suspense fallback={<Loading />}>
  <LazyDashboard />
</Suspense>
```

**Integration with Phase 5 of PLAN_ACCESSIBILITY_ERROR_HANDLING:** Use the `loading.tsx` skeleton files as Suspense fallbacks.

---

## Phase 2: Data Optimization

### 2A. Memoize Expensive Computations

Add `useMemo` to components that filter/sort large datasets:

| Component | Computation | Array Size | Add `useMemo` |
|-----------|-------------|-----------|----------------|
| DoctorDashboard | `scopedAppointments.filter(...)` | 500 | Yes |
| NurseDashboard | `scopedPatients.filter(p => p.type === 'Inpatient')` | 1,040 | Yes |
| LabDashboard | 4x `scopedLabs.filter(...)` | 300 | Yes |
| BillingDashboard | `scopedInvoices.reduce(...)` + 4 filters | 250 | Yes |
| PatientDirectory | Client-side sort + paginate | 1,040 | Yes |
| PatientEMRChart | Tab content rendering | Varies | Memoize inactive tabs |

### 2B. Virtualize Long Lists

Install `react-window` for lists >50 items:

```
npm install react-window @types/react-window
```

**Components needing virtualization:**

| Component | List | Item Count | Type |
|-----------|------|-----------|------|
| PatientDirectory | Patient table | Up to 1,040 | FixedSizeList |
| PharmacyInventory | Drug inventory | 40+ | FixedSizeList |
| LaboratoryModule | Lab results history | 300 | FixedSizeList |
| ReportBuilder | Report results table | Variable (could be 1000s) | FixedSizeList |

### 2C. SWR or React Query for Data Caching

Consider adding `swr` for Supabase queries (lightweight, Next.js native):

```
npm install swr
```

```typescript
// lib/data/use-query.ts
import useSWR from 'swr'
import { supabase } from '@/lib/supabase'

export function usePatients() {
  return useSWR('patients', async () => {
    const { data, error } = await supabase.from('patients').select('*')
    if (error) throw error
    return data
  }, {
    revalidateOnFocus: false,
    dedupingInterval: 30000, // Cache for 30s
  })
}
```

**Benefits:** Automatic deduplication, caching, revalidation, error retry.

### 2D. Prefetch Critical Routes

**File:** `components/Sidebar.tsx`

Next.js `<Link>` already prefetches by default. But add explicit prefetching for high-traffic transitions:

```tsx
// In Sidebar, prefetch the dashboard on mount (always visited first):
import { useRouter } from 'next/navigation'
const router = useRouter()
useEffect(() => {
  router.prefetch('/dashboard')
  router.prefetch('/patients')
}, [])
```

---

## Phase 3: Image & Asset Optimization

### 3A. Configure `next.config.ts`

```typescript
// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  // Image optimization
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'euvxflsulcjkmgemgche.supabase.co' },
      { protocol: 'https', hostname: 'ui-avatars.com' },
    ],
    formats: ['image/avif', 'image/webp'],
  },

  // Enable experimental features
  experimental: {
    optimizePackageImports: ['lucide-react'], // Tree-shake lucide icons
  },

  // Headers for caching
  async headers() {
    return [
      {
        source: '/:all*(svg|jpg|png|webp|avif)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },
}

export default nextConfig
```

### 3B. Replace `<img>` with `next/image`

```tsx
// Before:
<img src={patient.photo} />

// After:
import Image from 'next/image'
<Image src={patient.photo} alt={patient.name} width={48} height={48} className="rounded-full" />
```

### 3C. Optimize Lucide Icon Imports

With `optimizePackageImports: ['lucide-react']`, Next.js will tree-shake unused icons. Currently the app imports 100+ icons but many components only use 3–5.

---

## Phase 4: Bundle Analysis

### 4A. Install Bundle Analyzer

```
npm install -D @next/bundle-analyzer
```

```typescript
// next.config.ts — conditional analyzer
import withBundleAnalyzer from '@next/bundle-analyzer'

const config = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
})(nextConfig)

export default config
```

**Script:**
```json
"analyze": "ANALYZE=true next build"
```

### 4B. Target Bundle Sizes

| Route | Current (estimated) | Target |
|-------|-------------------|--------|
| `/dashboard` (Doctor) | ~350KB JS (all widgets) | <100KB (lazy widgets) |
| `/dashboard` (other roles) | ~200KB | <80KB |
| `/patients/[id]/chart` | ~250KB | <120KB |
| `/patients` | ~150KB | <100KB |
| Shared (layout + sidebar) | ~100KB | <80KB |

---

## Phase 5: CI/CD Pipeline

### 5A. GitHub Actions — CI Workflow

**New file:** `.github/workflows/ci.yml`

```yaml
name: CI

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

jobs:
  lint:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run lint

  typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npx tsc --noEmit

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run test
      - run: npm run test:coverage

  build:
    runs-on: ubuntu-latest
    needs: [lint, typecheck, test]
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: npm
      - run: npm ci
      - run: npm run build
```

### 5B. Prettier Configuration

**New file:** `.prettierrc`

```json
{
  "semi": false,
  "singleQuote": true,
  "tabWidth": 4,
  "trailingComma": "all",
  "printWidth": 120,
  "bracketSpacing": true,
  "arrowParens": "always",
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

```
npm install -D prettier prettier-plugin-tailwindcss
```

**Script:**
```json
"format": "prettier --write \"**/*.{ts,tsx,js,jsx,json,css,md}\"",
"format:check": "prettier --check \"**/*.{ts,tsx,js,jsx,json,css,md}\""
```

### 5C. Husky + lint-staged

```
npm install -D husky lint-staged
npx husky init
```

**File:** `.husky/pre-commit`

```bash
npx lint-staged
```

**File:** `.lintstagedrc.json`

```json
{
  "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
  "*.{json,css,md}": ["prettier --write"]
}
```

### 5D. Environment Documentation

**New file:** `.env.example`

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key

# Optional: Analytics
# NEXT_PUBLIC_ANALYTICS_ID=

# Optional: Error Reporting
# SENTRY_DSN=
```

### 5E. Package.json Scripts Update

```json
{
  "scripts": {
    "dev": "next dev --turbopack",
    "build": "next build",
    "start": "next start",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write \"**/*.{ts,tsx,js,jsx,json,css,md}\"",
    "format:check": "prettier --check \"**/*.{ts,tsx,js,jsx,json,css,md}\"",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:coverage": "vitest run --coverage",
    "analyze": "ANALYZE=true next build",
    "prepare": "husky"
  }
}
```

---

## Phase 6: Docker Configuration

### 6A. Dockerfile

**New file:** `Dockerfile`

```dockerfile
FROM node:20-alpine AS base

# Dependencies
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# Builder
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

# Runner
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
```

### 6B. Docker Compose (development)

**New file:** `docker-compose.yml`

```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=${NEXT_PUBLIC_SUPABASE_ANON_KEY}
    volumes:
      - .:/app
      - /app/node_modules
      - /app/.next
```

### 6C. Add `output: 'standalone'` to next.config.ts

For Docker builds, enable standalone output:

```typescript
const nextConfig: NextConfig = {
  output: 'standalone',
  // ... rest of config
}
```

### 6D. `.dockerignore`

**New file:** `.dockerignore`

```
node_modules
.next
.git
*.md
.env*
.github
```

---

## File Summary

| Phase | New Files | Modified Files | Description |
|-------|-----------|----------------|-------------|
| 1 | — | `DoctorDashboard.tsx`, `dashboard/page.tsx`, 5 heavy pages | Lazy loading |
| 2 | `lib/data/use-query.ts` | ~8 components with filters/sorts | Memoization, virtualization, caching |
| 3 | — | `next.config.ts`, 1 img component | Image + icon optimization |
| 4 | — | `next.config.ts`, `package.json` | Bundle analyzer |
| 5 | `.github/workflows/ci.yml`, `.prettierrc`, `.lintstagedrc.json`, `.env.example` | `package.json`, `.husky/pre-commit` | CI/CD pipeline |
| 6 | `Dockerfile`, `docker-compose.yml`, `.dockerignore` | `next.config.ts` | Containerization |
| **Total** | **~8 new files** | **~18 modified files** | |

---

## Execution Order

| Step | Phase | Changes | Depends On |
|------|-------|---------|------------|
| 1 | next.config.ts optimization (3A, 3C) | `next.config.ts` | — |
| 2 | Lazy load dashboards (1B) | `app/dashboard/page.tsx` | — |
| 3 | Lazy load specialty widgets (1A) | `DoctorDashboard.tsx` | — |
| 4 | Suspense boundaries (1D) | 5+ page files | Steps 2, 3 |
| 5 | Memoize computations (2A) | 6 dashboard files | — |
| 6 | Bundle analyzer (4A) | `next.config.ts`, `package.json` | Step 1 |
| 7 | Prettier + format (5B) | `.prettierrc`, `package.json` | — |
| 8 | Husky + lint-staged (5C) | `.husky/`, `.lintstagedrc.json` | Step 7 |
| 9 | GitHub Actions CI (5A) | `.github/workflows/ci.yml` | Steps 7, 8 |
| 10 | Environment docs (5D) | `.env.example` | — |
| 11 | Virtualize long lists (2B) | 4 component files | — |
| 12 | SWR data caching (2C) | `lib/data/use-query.ts` + components | — |
| 13 | Docker (6A–6D) | 3 new files + `next.config.ts` | Step 1 |

---

## Verification Checklist

### Performance
- [ ] `npm run analyze` — DoctorDashboard route JS < 100KB
- [ ] Specialty widgets load on-demand (check Network tab)
- [ ] Dashboard renders in < 1s on throttled 3G
- [ ] Patient Directory scrolls smoothly with 1,040 rows (virtualized)
- [ ] No unnecessary re-renders in React DevTools Profiler
- [ ] Lighthouse Performance score > 90

### CI/CD
- [ ] `npm run lint` passes with 0 errors
- [ ] `npm run format:check` passes (all files formatted)
- [ ] `npm run typecheck` passes (tsc --noEmit)
- [ ] `npm run test` passes all tests
- [ ] `npm run build` succeeds with 0 errors
- [ ] GitHub Actions CI runs on PR and blocks merge on failure
- [ ] Pre-commit hook runs lint-staged on `git commit`
- [ ] `.env.example` documents all required environment variables
- [ ] Docker build succeeds: `docker build -t hms-dashboard .`
- [ ] Docker run works: `docker run -p 3000:3000 hms-dashboard`
