# Plan: Logging & Monitoring

## Current State

| Metric | Value |
|--------|-------|
| console.log instances | ~20 (scripts, hooks, form debug) |
| console.error instances | ~25 (supabase-queries, components) |
| console.warn instances | ~2 (useScopedData) |
| Logging libraries installed | 0 |
| Error tracking (Sentry, etc.) | None |
| Analytics (GA, PostHog, etc.) | None |
| Performance monitoring (Web Vitals) | None |
| Custom logger utility | None |
| API request logging | None (console.error on failure only) |
| Health check endpoints | None |
| Error boundaries | None |

**Current error handling pattern (lib/data/supabase-queries.ts):**
```ts
if (error) {
  console.error('Error fetching [resource]:', error);
  throw error;
}
```
18+ query functions follow this pattern. Errors are logged to browser console and re-thrown. No aggregation, no context, no alerting.

**Current hook pattern (hooks/useScopedData.ts):**
```ts
catch (error) {
  console.error("Error fetching scoped data, using fallback:", error);
  // Falls back to mock data
}
```

---

## Phase 1: Client-Side Logger Utility

### 1A. Create structured logger

**New file: `lib/logger.ts`**

```ts
type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogEntry {
  level: LogLevel
  message: string
  context?: Record<string, unknown>
  timestamp: string
  userId?: string
  role?: string
  route?: string
}

const logger = {
  debug(message: string, context?: Record<string, unknown>): void
  info(message: string, context?: Record<string, unknown>): void
  warn(message: string, context?: Record<string, unknown>): void
  error(message: string, error?: Error, context?: Record<string, unknown>): void
}

export default logger
```

**Behavior:**
- In development: outputs to console with color-coded levels and structured context
- In production: suppresses debug/info, sends warn/error to error tracking service (Phase 2)
- Automatically enriches with: timestamp, current route (from `window.location`), user role (from auth context if available)
- Log level controlled by `NEXT_PUBLIC_LOG_LEVEL` env var (default: 'warn' in prod, 'debug' in dev)

### 1B. Replace all console.* calls

**Files to modify (18+ files):**

| File | Current | Replacement |
|------|---------|-------------|
| `lib/data/supabase-queries.ts` | 18× `console.error(...)` | `logger.error('Failed to fetch X', error, { query, params })` |
| `hooks/useScopedData.ts` | 2× `console.log`, 1× `console.warn`, 1× `console.error` | `logger.debug/warn/error(...)` |
| `components/CommandPalette.tsx` | 1× `console.error` | `logger.error(...)` |
| `components/clinical/EncounterForm.tsx` | 1× `console.log` | `logger.debug(...)` |
| `components/hr/CredentialWallet.tsx` | 1× `console.error` | `logger.error(...)` |
| `components/hr/DepartmentManager.tsx` | 3× `console.error` | `logger.error(...)` |
| `components/hr/DutyRoster.tsx` | 1× `console.error` | `logger.error(...)` |
| `components/appointments/BookingModal.tsx` | 1× `console.error` | `logger.error(...)` |
| `components/appointments/WeeklyCalendar.tsx` | 1× `console.error` | `logger.error(...)` |
| `components/doctors/PrescriptionModal.tsx` | 1× `console.error` | `logger.error(...)` |
| `components/doctors/DoctorDirectory.tsx` | 1× `console.error` | `logger.error(...)` |

Leave `scripts/generate_seed_sql.ts` console.log calls as-is (build-time script, not runtime).

### 1C. ESLint rule to prevent raw console usage

**Modify: `eslint.config.mjs`**

```js
rules: {
  'no-console': ['warn', { allow: [] }],
}
```

This warns on any `console.*` in source code, encouraging use of `logger` instead.

---

## Phase 2: Error Tracking (Sentry)

### 2A. Install Sentry

```bash
npm install @sentry/nextjs
npx @sentry/wizard@latest -i nextjs
```

This creates:
- `sentry.client.config.ts`
- `sentry.server.config.ts`
- `sentry.edge.config.ts`
- Updates `next.config.ts` with `withSentryConfig()`
- Creates `app/global-error.tsx`

### 2B. Configure Sentry

**New file: `sentry.client.config.ts`**

```ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,        // 10% of transactions for performance
  replaysSessionSampleRate: 0,   // No session replay by default
  replaysOnErrorSampleRate: 1.0, // Full replay on errors
  integrations: [
    Sentry.replayIntegration(),
  ],
})
```

**New file: `sentry.server.config.ts`**

```ts
import * as Sentry from '@sentry/nextjs'

Sentry.init({
  dsn: process.env.SENTRY_DSN,
  environment: process.env.NODE_ENV,
  tracesSampleRate: 0.1,
})
```

### 2C. Wire logger to Sentry

**Modify: `lib/logger.ts`**

```ts
error(message: string, err?: Error, context?: Record<string, unknown>) {
  console.error(message, err, context)
  if (typeof window !== 'undefined' && process.env.NODE_ENV === 'production') {
    Sentry.captureException(err ?? new Error(message), {
      extra: context,
      tags: { route: window.location.pathname },
    })
  }
}
```

### 2D. User context enrichment

**Modify: `context/AuthContext.tsx`**

After successful login/role switch, set Sentry user context:

```ts
Sentry.setUser({
  id: user.id,
  role: user.role,
  department: user.department,
})
```

On sign out: `Sentry.setUser(null)`

### 2E. Environment variables

**Modify: `.env.example`** (create if not exists)

```
NEXT_PUBLIC_SENTRY_DSN=
SENTRY_DSN=
SENTRY_AUTH_TOKEN=
SENTRY_ORG=
SENTRY_PROJECT=
```

---

## Phase 3: Performance Monitoring

### 3A. Web Vitals reporting

**New file: `lib/web-vitals.ts`**

```ts
import { onCLS, onFCP, onINP, onLCP, onTTFB } from 'web-vitals'

export function reportWebVitals() {
  onCLS(sendToAnalytics)
  onFCP(sendToAnalytics)
  onINP(sendToAnalytics)
  onLCP(sendToAnalytics)
  onTTFB(sendToAnalytics)
}

function sendToAnalytics(metric: { name: string; value: number; id: string }) {
  // In production: send to Sentry performance
  // In development: log to console
  logger.info(`[Web Vital] ${metric.name}: ${metric.value.toFixed(2)}`, {
    metricId: metric.id,
  })
}
```

Install: `npm install web-vitals`

### 3B. Instrument in root layout

**Modify: `app/layout.tsx`**

```tsx
'use client'
import { useEffect } from 'react'
import { reportWebVitals } from '@/lib/web-vitals'

// In a client component wrapper:
useEffect(() => { reportWebVitals() }, [])
```

Or use Next.js built-in `reportWebVitals` export if available in v16.

### 3C. Route change tracking

**New file: `components/RouteTracker.tsx`**

```tsx
'use client'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'
import logger from '@/lib/logger'

export function RouteTracker() {
  const pathname = usePathname()
  const startTime = useRef(Date.now())

  useEffect(() => {
    const duration = Date.now() - startTime.current
    logger.info('Route change', { pathname, durationMs: duration })
    startTime.current = Date.now()
  }, [pathname])

  return null
}
```

**Modify: `app/(dashboard)/layout.tsx`** — Add `<RouteTracker />`.

---

## Phase 4: API Request Monitoring

### 4A. Supabase query wrapper with timing

**Modify: `lib/data/supabase-queries.ts`**

Wrap each query function with timing and structured logging:

```ts
async function trackedQuery<T>(
  name: string,
  queryFn: () => Promise<{ data: T | null; error: any }>
): Promise<T> {
  const start = performance.now()
  const { data, error } = await queryFn()
  const duration = performance.now() - start

  if (error) {
    logger.error(`Query failed: ${name}`, error, { durationMs: duration })
    throw error
  }

  logger.debug(`Query success: ${name}`, { durationMs: duration, rowCount: Array.isArray(data) ? data.length : 1 })
  return data as T
}
```

Apply to all 18+ query functions.

### 4B. Slow query alerting

In the `trackedQuery` wrapper, flag slow queries:

```ts
if (duration > 2000) {
  logger.warn(`Slow query: ${name}`, { durationMs: duration })
}
```

---

## Phase 5: Health Check & Status

### 5A. Health check API route

**New file: `app/api/health/route.ts`**

```ts
import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase'

export async function GET() {
  const start = Date.now()

  // Check Supabase connectivity
  const supabase = createClient()
  const { error } = await supabase.from('patients').select('id').limit(1)

  return NextResponse.json({
    status: error ? 'degraded' : 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    checks: {
      database: error ? 'down' : 'up',
    },
    responseTimeMs: Date.now() - start,
  })
}
```

### 5B. Status page component (optional)

**New file: `app/status/page.tsx`**

Simple page that calls `/api/health` and displays system status. Only accessible to SUPER_ADMIN / HOSPITAL_ADMIN roles.

---

## Phase 6: Audit Logging (Security Events)

### 6A. Audit log table

**SQL migration (for PLAN_BACKEND_INTEGRATION.md):**

```sql
CREATE TABLE audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  user_id UUID REFERENCES auth.users(id),
  action TEXT NOT NULL,
  resource_type TEXT NOT NULL,
  resource_id TEXT,
  metadata JSONB,
  ip_address TEXT,
  user_agent TEXT
);

CREATE INDEX idx_audit_log_user ON audit_log(user_id);
CREATE INDEX idx_audit_log_action ON audit_log(action);
CREATE INDEX idx_audit_log_timestamp ON audit_log(timestamp);
```

### 6B. Audit logger utility

**New file: `lib/audit.ts`**

```ts
type AuditAction =
  | 'login' | 'logout' | 'role_switch'
  | 'patient_view' | 'patient_create' | 'patient_update'
  | 'prescription_create' | 'lab_order_create'
  | 'invoice_create' | 'invoice_update'
  | 'discharge_create' | 'appointment_create'
  | 'report_export' | 'settings_update'

export async function auditLog(action: AuditAction, resourceType: string, resourceId?: string, metadata?: Record<string, unknown>): Promise<void>
```

- Inserts into `audit_log` table via Supabase
- Non-blocking (fire-and-forget, errors logged but don't break UI)
- HIPAA-relevant: tracks who accessed what patient data and when

### 6C. Wire audit logging into key flows

**Files to modify:**
- `context/AuthContext.tsx` — Log login, logout, role_switch
- `components/patients/PatientEMRChart.tsx` — Log patient_view
- Future workflow components (prescribe, discharge, etc.) — Log create actions

---

## File Summary

| Action | File | Phase |
|--------|------|-------|
| **New** | `lib/logger.ts` | 1A |
| **New** | `sentry.client.config.ts` | 2B |
| **New** | `sentry.server.config.ts` | 2B |
| **New** | `sentry.edge.config.ts` | 2B |
| **New** | `app/global-error.tsx` | 2A |
| **New** | `lib/web-vitals.ts` | 3A |
| **New** | `components/RouteTracker.tsx` | 3C |
| **New** | `app/api/health/route.ts` | 5A |
| **New** | `app/status/page.tsx` | 5B (optional) |
| **New** | `lib/audit.ts` | 6B |
| **New** | `.env.example` | 2E |
| **Modify** | `lib/data/supabase-queries.ts` | 1B, 4A |
| **Modify** | `hooks/useScopedData.ts` | 1B |
| **Modify** | 9 component files (console.error) | 1B |
| **Modify** | `eslint.config.mjs` | 1C |
| **Modify** | `next.config.ts` | 2A |
| **Modify** | `context/AuthContext.tsx` | 2D, 6C |
| **Modify** | `app/layout.tsx` | 3B |
| **Modify** | `app/(dashboard)/layout.tsx` | 3C |

**New files:** 10–11 | **Modified files:** ~15

---

## Execution Order

1. **Phase 1** (Logger) — Foundation. Replace console.* with structured logger.
2. **Phase 2** (Sentry) — Error tracking in production. Wire logger → Sentry.
3. **Phase 3** (Web Vitals) — Performance monitoring.
4. **Phase 4** (API monitoring) — Query timing and slow query alerts.
5. **Phase 5** (Health check) — Operational status endpoint.
6. **Phase 6** (Audit log) — Security/compliance logging. Depends on database being set up (PLAN_BACKEND_INTEGRATION.md).

---

## Dependencies

- **Phase 1** — No external dependencies
- **Phase 2** — `@sentry/nextjs` (~400KB, tree-shakeable)
- **Phase 3** — `web-vitals` (~2KB)
- **Phase 6** — Requires Supabase audit_log table (coordinate with PLAN_BACKEND_INTEGRATION.md)

---

## Testing Strategy

- Verify logger output in browser DevTools (development mode)
- Verify no console.* in production build (ESLint + build check)
- Trigger intentional errors → verify they appear in Sentry
- Check Web Vitals reporting on page load
- Hit `/api/health` → verify JSON response
- Verify audit_log records after login/patient view actions
