# Plan: Internationalization (i18n)

## Current State

| Metric | Value |
|--------|-------|
| i18n library installed | None |
| Translation files | 0 |
| Locale configuration (next.config.ts) | None |
| HTML lang attribute | Hardcoded `"en"` |
| Hardcoded English strings | 157+ across 51 components |
| Date formatting instances | 18+ (hardcoded to en-US/en-GB) |
| Number formatting instances | 6+ (hardcoded to USD) |
| Currency support | USD only (`$` symbol) |
| RTL support | None |
| Pluralization system | None (basic conditionals) |
| Language selector UI | None |

**Current date formatting pattern:**
```ts
// Hardcoded locale in 18+ places:
new Date(x).toLocaleDateString('en-US', { ... })
new Date(x).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
new Date(x).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
```

**Current currency pattern:**
```ts
// Hardcoded USD in 6+ places:
`$${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}`
`$${(value / 1000).toFixed(0)}K`
```

**Hardcoded string examples:**
- Sidebar: "Dashboard", "Patient Directory", "Registration", "Appointments"
- Headers: "Financial Command", "Live Triage Inbox", "Search patients, records, or tools..."
- Buttons: "Edit Profile", "Print Records", "Book Appointment", "View All"
- Labels: "Total Visits", "Balance", "Allergies:", "Last Visit"
- Status: "Active", "Discharged", "Follow-up", "Pending", "Overdue"

---

## Phase 1: Install & Configure next-intl

### 1A. Install next-intl

```bash
npm install next-intl
```

**Why next-intl:** Built specifically for Next.js App Router, supports RSC, type-safe, ICU message format, lightweight (~5KB).

### 1B. Create message files

**New directory: `messages/`**

**New file: `messages/en.json`**

```json
{
  "common": {
    "search": "Search patients, records, or tools...",
    "viewAll": "View All",
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "loading": "Loading...",
    "noResults": "No results found",
    "confirm": "Confirm",
    "back": "Back"
  },
  "nav": {
    "dashboard": "Dashboard",
    "patientDirectory": "Patient Directory",
    "registration": "Registration",
    "appointments": "Appointments",
    "departments": "Departments",
    "pharmacy": "Pharmacy",
    "laboratory": "Laboratory",
    "billing": "Billing & Finance",
    "hr": "HR & Staff",
    "analytics": "Analytics",
    "settings": "Settings",
    "groups": {
      "overview": "Overview",
      "clinicalOps": "Clinical Ops",
      "adminFinance": "Admin & Finance"
    }
  },
  "patients": {
    "totalVisits": "Total Visits",
    "lastVisit": "Last Visit",
    "balance": "Balance",
    "allergies": "Allergies",
    "editProfile": "Edit Profile",
    "printRecords": "Print Records",
    "shareProfile": "Share Profile",
    "archivePatient": "Archive Patient",
    "status": {
      "active": "Active",
      "discharged": "Discharged",
      "followUp": "Follow-up",
      "critical": "Critical",
      "stable": "Stable"
    }
  },
  "appointments": {
    "bookAppointment": "Book Appointment",
    "selectPatient": "Select Patient",
    "searchByNameOrId": "Search by name or ID...",
    "newPatient": "New Patient",
    "specializationDoctor": "Specialization & Doctor",
    "dateTimeSlots": "Date & Time Slots",
    "additionalNotes": "Additional Notes",
    "addNotesPlaceholder": "Add notes for the doctor...",
    "availableToday": "Available Today",
    "types": {
      "consultation": "Consultation",
      "followUp": "Follow-up",
      "emergency": "Emergency",
      "telemedicine": "Telemedicine"
    }
  },
  "billing": {
    "financialCommand": "Financial Command",
    "description": "Global hospital revenue, billing cycles, and claim settlements.",
    "todaysCollections": "Today's Collections",
    "pendingPayments": "Pending Payments",
    "claimsPending": "Claims Pending",
    "monthlyRevenue": "Monthly Revenue",
    "tabs": {
      "invoices": "Invoices",
      "payments": "Payments",
      "insuranceClaims": "Insurance Claims",
      "reports": "Reports"
    }
  },
  "triage": {
    "liveTriageInbox": "Live Triage Inbox",
    "description": "Incoming clinical intakes from patient mobile app",
    "newIntakes": "New Intakes",
    "noEntries": "No new triage entries",
    "openCommandCenter": "Open Command Center",
    "age": "Age"
  },
  "pharmacy": {
    "totalSkuCount": "Total SKU Count",
    "notAvailable": "N/A"
  },
  "hr": {
    "activeCerts": "Active Certs",
    "expiringSoon": "Expiring Soon",
    "expired": "Expired",
    "compliance": "Compliance"
  },
  "settings": {
    "securityCompliance": "Security & Compliance (HIPAA/NDHM)",
    "abdmConnected": "ABDM Connected",
    "roleBasedAccess": "Role-Based Access"
  },
  "stats": {
    "id": "ID",
    "years": "Yrs"
  }
}
```

This covers the ~157 identified hardcoded strings. Additional strings will be extracted as components are migrated.

**New file: `messages/hi.json`** (Hindi — for India-based HMS)

Same structure, Hindi translations. Placeholder initially — to be filled by translators.

### 1C. Configure next-intl

**New file: `i18n/request.ts`**

```ts
import { getRequestConfig } from 'next-intl/server'

export default getRequestConfig(async () => {
  const locale = 'en' // Default, will be dynamic in Phase 4
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  }
})
```

**Modify: `next.config.ts`**

```ts
import createNextIntlPlugin from 'next-intl/plugin'

const withNextIntl = createNextIntlPlugin()

const nextConfig: NextConfig = { /* ... */ }
export default withNextIntl(nextConfig)
```

### 1D. Add provider to layout

**Modify: `app/layout.tsx`**

```tsx
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'

export default async function RootLayout({ children }) {
  const messages = await getMessages()
  return (
    <html lang="en">
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
```

---

## Phase 2: Migrate Hardcoded Strings

### Migration approach

In each component, replace:
```tsx
// Before
<h2>Financial Command</h2>

// After
import { useTranslations } from 'next-intl'
const t = useTranslations('billing')
<h2>{t('financialCommand')}</h2>
```

### Migration batches

**Batch 1 — Core layout (3 files, highest visibility):**
1. `components/Sidebar.tsx` — 14 nav items + group labels
2. `components/Header.tsx` — Search placeholder, time/date labels
3. `components/Breadcrumbs.tsx` — Route name labels

**Batch 2 — Shared components (5 files):**
1. `components/CommandPalette.tsx` — Search, results labels
2. `components/ui/StatsCard.tsx` — Generic (labels passed as props — no change needed)
3. `components/ui/StatsGrid.tsx` — Section headers
4. `components/TriageFeed.tsx` — 8 strings
5. `components/QuickPatientSidebar.tsx` — Labels

**Batch 3 — Patient views (5 files):**
1. `components/patients/PatientDirectory.tsx` — Table headers, search, filters
2. `components/patients/PatientProfileHeader.tsx` — 12 strings
3. `components/patients/PatientEMRChart.tsx` — Tab names, section headers
4. `components/patients/PatientRegistrationForm.tsx` — Form labels
5. `components/patients/PatientCard.tsx` — Status labels

**Batch 4 — Department views (8 files):**
1. `components/billing/BillingDashboard.tsx` — 10+ strings
2. `components/pharmacy/PharmacyInventory.tsx` — 5+ strings
3. `components/lab/LabDashboard.tsx` — Section headers
4. `components/appointments/BookingModal.tsx` — 15+ strings
5. `components/appointments/WeeklyCalendar.tsx` — Day names, time labels
6. `components/doctors/DoctorDirectory.tsx` — 7+ strings
7. `components/doctors/PrescriptionModal.tsx` — Form labels
8. `components/hr/` — 3 files, credentials/roster labels

**Batch 5 — Role dashboards (11 files):**
- All `components/dashboards/*.tsx` — Section headers, stat labels

**Batch 6 — Specialty widgets (21 files):**
- `components/dashboards/widgets/*.tsx` — Widget titles, labels
- Many widget titles are passed as props from dashboard parent — those are extracted in Batch 5

**Batch 7 — Remaining (analytics, settings, OPD, etc.):**
- ~10 files with miscellaneous hardcoded strings

---

## Phase 3: Date, Number & Currency Formatting

### 3A. Date formatting utility

**New file: `lib/formatters.ts`**

```ts
import { useFormatter } from 'next-intl'

// next-intl provides useFormatter() which wraps Intl.DateTimeFormat
// with the current locale automatically

// Usage in components:
const format = useFormatter()
format.dateTime(new Date(patient.lastVisit), {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
})
// → "Feb 15, 2026" (en) / "15 फ़र॰ 2026" (hi)

format.relativeTime(new Date(note.created_at))
// → "2 hours ago" (en) / "2 घंटे पहले" (hi)
```

### 3B. Replace hardcoded date formatting

**Files to modify (18+ date formatting instances):**

| File | Current | Replacement |
|------|---------|-------------|
| `Header.tsx` | `toLocaleTimeString([], {...})` | `format.dateTime(now, { hour: '2-digit', minute: '2-digit' })` |
| `Header.tsx` | `toLocaleDateString([], {...})` | `format.dateTime(now, { weekday: 'short', day: 'numeric', month: 'short' })` |
| `PatientEMRChart.tsx` (7×) | `toLocaleDateString()` / `toLocaleString()` | `format.dateTime(date, {...})` |
| `CredentialWallet.tsx` | `toLocaleDateString('en-GB', {...})` | `format.dateTime(date, {...})` |
| `DutyRoster.tsx` | `toLocaleDateString('en-GB', {...})` | `format.dateTime(date, {...})` |
| `PatientDirectory.tsx` | `toLocaleDateString('en-US', {...})` | `format.dateTime(date, {...})` |
| `PharmacyInventory.tsx` | `toLocaleDateString()` | `format.dateTime(date, {...})` |

### 3C. Currency formatting

**Add to `lib/formatters.ts`:**

```ts
// Usage:
format.number(1234.50, { style: 'currency', currency: 'USD' })
// → "$1,234.50" (en-US)
// → "₹1,234.50" (if configured for INR)

// Compact format for large numbers:
format.number(125000, { notation: 'compact', compactDisplay: 'short' })
// → "125K" (en) / "1.25 लाख" (hi)
```

**Files to modify (6+ currency instances):**

| File | Current | Replacement |
|------|---------|-------------|
| `BillingDashboard.tsx` (billing/) | `` `$${value.toLocaleString(...)}` `` | `format.number(value, { style: 'currency', currency })` |
| `BillingDashboard.tsx` (dashboards/) | `` `$${value.toLocaleString()}` `` | `format.number(value, { style: 'currency', currency })` |
| `PharmacyInventory.tsx` | `toLocaleString()` | `format.number(value)` |

### 3D. Currency configuration

**Add to `messages/en.json`:**

```json
{
  "config": {
    "currency": "USD",
    "dateFormat": "MM/DD/YYYY",
    "timezone": "America/New_York"
  }
}
```

**Add to `messages/hi.json`:**

```json
{
  "config": {
    "currency": "INR",
    "dateFormat": "DD/MM/YYYY",
    "timezone": "Asia/Kolkata"
  }
}
```

Currency is then read from messages and passed to `format.number()`.

---

## Phase 4: Locale Routing & Switching

### 4A. Locale middleware

**New file: `middleware.ts`** (project root)

```ts
import createMiddleware from 'next-intl/middleware'

export default createMiddleware({
  locales: ['en', 'hi'],
  defaultLocale: 'en',
  localePrefix: 'as-needed', // No /en prefix for default locale
})

export const config = {
  matcher: ['/((?!api|_next|.*\\..*).*)'],
}
```

### 4B. Dynamic locale in request config

**Modify: `i18n/request.ts`**

```ts
import { getRequestConfig } from 'next-intl/server'
import { routing } from './routing'

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale
  if (!locale || !routing.locales.includes(locale)) {
    locale = routing.defaultLocale
  }
  return {
    locale,
    messages: (await import(`../messages/${locale}.json`)).default,
  }
})
```

**New file: `i18n/routing.ts`**

```ts
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['en', 'hi'],
  defaultLocale: 'en',
})
```

### 4C. Language selector UI

**New file: `components/ui/LocaleSelector.tsx`**

```tsx
'use client'
import { useLocale } from 'next-intl'
import { useRouter, usePathname } from 'next/navigation'
import { Globe } from 'lucide-react'

// Dropdown showing available languages
// Placed in Header.tsx or Settings page
// On select: redirects to same page with new locale prefix
```

**Modify: `components/Header.tsx`** — Add `<LocaleSelector />` next to theme toggle.

### 4D. Modify layout for locale

**Modify: `app/layout.tsx`**

```tsx
import { getLocale, getMessages } from 'next-intl/server'

export default async function RootLayout({ children }) {
  const locale = await getLocale()
  const messages = await getMessages()
  return (
    <html lang={locale}>
      <body>
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
```

---

## Phase 5: Pluralization & ICU Messages

### 5A. Complex message patterns

next-intl supports ICU MessageFormat syntax:

```json
{
  "patients": {
    "allergyCount": "{count, plural, =0 {No allergies} one {1 Allergy} other {{count} Allergies}}",
    "visitCount": "{count, plural, one {1 Visit} other {{count} Visits}}",
    "resultsFound": "{count, plural, =0 {No results found} one {1 result found} other {{count} results found}}"
  }
}
```

Usage:
```tsx
t('allergyCount', { count: patient.allergies.length })
// → "No allergies" / "1 Allergy" / "3 Allergies"
```

### 5B. Apply pluralization to existing patterns

**Files to modify:**
- `PatientProfileHeader.tsx` — Allergy count, visit count
- `PatientDirectory.tsx` — Results count
- `BillingDashboard.tsx` — Invoice count, payment count
- `CredentialWallet.tsx` — Certificate count

---

## Phase 6: RTL Support (Future)

### 6A. Tailwind RTL configuration

If Arabic/Hebrew/Urdu is added:

```css
[dir="rtl"] {
  /* Flip horizontal spacing and alignment */
}
```

Use Tailwind logical properties: `ps-4` (padding-start) instead of `pl-4` (padding-left).

### 6B. RTL-aware layout

- Sidebar flips to right side
- Text alignment flips
- Icons that imply direction (arrows, chevrons) flip

**Note:** This phase is deferred until an RTL language is actually requested. The foundation (next-intl, CSS variables) supports it — only layout adjustments are needed.

---

## File Summary

| Action | File | Phase |
|--------|------|-------|
| **New** | `messages/en.json` | 1B |
| **New** | `messages/hi.json` | 1B |
| **New** | `i18n/request.ts` | 1C |
| **New** | `i18n/routing.ts` | 4B |
| **New** | `lib/formatters.ts` | 3A |
| **New** | `components/ui/LocaleSelector.tsx` | 4C |
| **New** | `middleware.ts` | 4A |
| **Modify** | `next.config.ts` | 1C |
| **Modify** | `app/layout.tsx` | 1D, 4D |
| **Modify** | `components/Header.tsx` | 4C |
| **Modify** | ~51 component files (string extraction) | 2 |
| **Modify** | ~10 files (date formatting) | 3B |
| **Modify** | ~5 files (currency formatting) | 3C |
| **Modify** | ~5 files (pluralization) | 5B |

**New files:** 7 | **Modified files:** ~55–65

---

## Execution Order

1. **Phase 1** (Setup) — Install next-intl, create en.json, configure provider. App works exactly as before but with i18n infrastructure.
2. **Phase 2** (String migration) — Batch-by-batch extraction of hardcoded strings. Each batch can be verified independently.
3. **Phase 3** (Formatters) — Replace hardcoded date/number/currency formatting with locale-aware alternatives.
4. **Phase 4** (Routing) — Add locale middleware, language selector. Second language becomes switchable.
5. **Phase 5** (Pluralization) — Refine messages with ICU plural rules.
6. **Phase 6** (RTL) — Deferred until needed.

---

## Supported Locales (Initial)

| Locale | Language | Status |
|--------|----------|--------|
| `en` | English | Default, fully translated |
| `hi` | Hindi | Placeholder, needs professional translation |

Additional locales can be added by creating `messages/{locale}.json` and adding the locale to the routing config.

---

## Testing Strategy

- Switch between en/hi and verify all strings change
- Verify date formatting adapts to locale (Feb 15, 2026 vs 15 फ़र॰ 2026)
- Verify currency formatting adapts ($ vs ₹)
- Verify pluralization works for 0, 1, and many
- Verify no hardcoded English strings remain (search for common English words in JSX)
- Verify locale persists across page navigation
- Verify SEO: `<html lang>` attribute matches selected locale
- Lighthouse i18n audit: no issues
