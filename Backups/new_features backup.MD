# New Features Plan — Kognith HMS Dashboard

## Current State

### Messaging
- **PatientDashboard** has a hardcoded "Messages" widget with 2 mock messages
- "Message Care Team" button exists but does nothing
- No database table for messages/conversations
- No messaging infrastructure anywhere

### Notifications
- **Header.tsx** has a static bell icon with hardcoded badge "3"
- No onClick handler on the bell
- No notification dropdown, center, or feed
- No database table for notifications
- No notification preferences

### Appointment Scheduling
- **WeeklyCalendar** with day/week/month views — working
- **BookingModal** with multi-step flow (patient → dept → doctor → slot → type) — working UI, fetches doctors from Supabase
- **AppointmentConfirmation** with QR code, reminders toggle — static display
- No check-in, reschedule, or cancel functionality
- No waitlist, no doctor unavailability handling
- No SMS/email reminders

### Report Generation
- **ReportBuilder** with 3-column drag-and-drop interface — working UI
- **AnalyticsDashboard** with 4 KPIs + 8 chart sections — all mock data
- Export buttons (PDF, Excel, JSON) — visual only
- No chart library (all custom SVG)
- No saved reports, scheduling, or actual data execution

---

## Feature 1: In-App Messaging System

### 1A. Database Schema

```sql
-- Conversations (can be 1:1 or group)
CREATE TABLE conversations (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  type text NOT NULL CHECK (type IN ('direct', 'group', 'care_team')),
  title text, -- NULL for direct messages, set for group/care_team
  department text,
  patient_id text, -- For care_team conversations linked to a patient
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Conversation participants
CREATE TABLE conversation_participants (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE,
  user_id text NOT NULL, -- Maps to doctors.id, nurses.id, staff.id, or patients.id
  user_name text NOT NULL,
  user_role text NOT NULL,
  joined_at timestamptz DEFAULT now(),
  last_read_at timestamptz DEFAULT now(),
  is_muted boolean DEFAULT false,
  UNIQUE(conversation_id, user_id)
);

-- Messages
CREATE TABLE messages (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  conversation_id uuid REFERENCES conversations(id) ON DELETE CASCADE,
  sender_id text NOT NULL,
  sender_name text NOT NULL,
  sender_role text NOT NULL,
  content text NOT NULL,
  message_type text DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'file', 'system', 'alert')),
  metadata jsonb, -- For file attachments, system events, etc.
  is_urgent boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  edited_at timestamptz
);
CREATE INDEX idx_messages_conversation ON messages(conversation_id, created_at DESC);
CREATE INDEX idx_messages_sender ON messages(sender_id);
```

### 1B. Components to Create

| Component | Path | Description |
|-----------|------|-------------|
| `MessageInbox` | `components/messaging/MessageInbox.tsx` | Full-page inbox with conversation list and message thread |
| `MessageThread` | `components/messaging/MessageThread.tsx` | Message thread view with send input |
| `MessageComposer` | `components/messaging/MessageComposer.tsx` | Rich text input with file attach, urgency toggle |
| `ConversationList` | `components/messaging/ConversationList.tsx` | Sidebar list of conversations with unread counts |
| `NewConversationModal` | `components/messaging/NewConversationModal.tsx` | Search staff/patients to start new conversation |
| `MessageBubble` | `components/messaging/MessageBubble.tsx` | Individual message display (sent vs received styling) |
| `QuickMessagePopover` | `components/messaging/QuickMessagePopover.tsx` | Floating popover from Header for quick replies |

### 1C. Route

```
app/messages/page.tsx         — Full inbox page
```

### 1D. Integration Points

| Location | Change |
|----------|--------|
| Header.tsx | Add message icon with unread count badge, opens QuickMessagePopover |
| PatientDashboard.tsx | Replace mock messages with real ConversationList for patient's care_team conversations |
| PatientEMRChart.tsx | Add "Message" button on patient header → creates/opens care_team conversation |
| DoctorDashboard.tsx | Add "Messages" widget showing recent conversations |
| NurseDashboard.tsx | Add "Messages" section for shift handoff notes |
| Sidebar.tsx | Add "Messages" nav item (below Dashboard) |

### 1E. Real-time

Use Supabase Realtime subscriptions:

```typescript
// hooks/useMessages.ts
supabase
  .channel('messages')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, payload => {
    // Update conversation thread in real-time
  })
  .subscribe()
```

### 1F. RBAC Rules

| Role | Access |
|------|--------|
| DOCTOR | Can message patients, nurses, staff in their department |
| NURSE | Can message doctors, other nurses, care team |
| PATIENT | Can only message their assigned care team |
| RECEPTIONIST | Can message all roles (scheduling coordination) |
| BILLING | Can message patients (payment inquiries) |
| LAB_TECH | Can message ordering physicians |
| PHARMACIST | Can message prescribing doctors |
| ADMIN/SUPER_ADMIN | Can message anyone, view all conversations |
| SUPPORT | Can message all staff (IT issues) |

---

## Feature 2: Notification Center

### 2A. Database Schema

```sql
-- Notifications
CREATE TABLE notifications (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text NOT NULL, -- Target user
  type text NOT NULL CHECK (type IN (
    'appointment_reminder', 'appointment_confirmed', 'appointment_cancelled',
    'lab_result_ready', 'lab_critical',
    'message_received', 'message_urgent',
    'prescription_ready', 'prescription_expiring',
    'task_assigned', 'task_overdue',
    'discharge_pending', 'admission_new',
    'invoice_due', 'payment_received',
    'system_alert', 'shift_change',
    'imaging_reported', 'imaging_critical'
  )),
  title text NOT NULL,
  body text,
  link text, -- Route to navigate to when clicked
  entity_type text, -- 'patient', 'appointment', 'lab', etc.
  entity_id text, -- ID of the related entity
  priority text DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'critical')),
  is_read boolean DEFAULT false,
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX idx_notifications_user ON notifications(user_id, is_read, created_at DESC);

-- Notification preferences
CREATE TABLE notification_preferences (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id text NOT NULL UNIQUE,
  appointment_reminders boolean DEFAULT true,
  lab_results boolean DEFAULT true,
  messages boolean DEFAULT true,
  task_assignments boolean DEFAULT true,
  billing_alerts boolean DEFAULT true,
  system_alerts boolean DEFAULT true,
  quiet_hours_start time, -- e.g., 22:00
  quiet_hours_end time,   -- e.g., 07:00
  updated_at timestamptz DEFAULT now()
);
```

### 2B. Components to Create

| Component | Path | Description |
|-----------|------|-------------|
| `NotificationCenter` | `components/notifications/NotificationCenter.tsx` | Full-page notification feed with filters |
| `NotificationDropdown` | `components/notifications/NotificationDropdown.tsx` | Header dropdown (latest 10 notifications) |
| `NotificationItem` | `components/notifications/NotificationItem.tsx` | Single notification row with icon, title, time, read status |
| `NotificationBadge` | `components/notifications/NotificationBadge.tsx` | Animated badge with unread count |
| `NotificationPreferences` | `components/notifications/NotificationPreferences.tsx` | Settings panel for notification toggles |

### 2C. Route

```
app/notifications/page.tsx    — Full notification center
```

### 2D. Integration Points

| Location | Change |
|----------|--------|
| Header.tsx | Replace static bell with NotificationBadge + NotificationDropdown |
| Settings page | Add NotificationPreferences panel |
| Sidebar.tsx | Optional: Add "Notifications" nav item |
| All dashboards | Trigger notifications for role-relevant events |

### 2E. Notification Type → Route Mapping

```typescript
const NOTIFICATION_ROUTES: Record<string, (entityId: string) => string> = {
  appointment_reminder: (id) => `/appointments/${id}`,
  appointment_confirmed: (id) => `/appointments/${id}`,
  lab_result_ready: (id) => `/lab/${id}`,
  lab_critical: (id) => `/lab/${id}`,
  message_received: (id) => `/messages?conversation=${id}`,
  prescription_ready: (id) => `/pharmacy`,
  task_assigned: (id) => `/dashboard`,
  invoice_due: (id) => `/billing/${id}`,
  imaging_reported: (id) => `/imaging/${id}`,
  system_alert: () => `/settings`,
}
```

### 2F. Real-time

```typescript
// hooks/useNotifications.ts
const { data: unreadCount } = useQuery(
  supabase.from('notifications').select('id', { count: 'exact' })
    .eq('user_id', userId).eq('is_read', false)
)

// Real-time listener for new notifications
supabase.channel('notifications')
  .on('postgres_changes', {
    event: 'INSERT', schema: 'public', table: 'notifications',
    filter: `user_id=eq.${userId}`
  }, payload => {
    // Show toast, update badge count, play sound
  })
  .subscribe()
```

---

## Feature 3: Appointment Scheduling Workflows

### 3A. Current State Gaps

| Feature | Status | Priority |
|---------|--------|----------|
| Booking flow | Working (BookingModal) | Done |
| Calendar view | Working (WeeklyCalendar) | Done |
| Confirmation display | Working (AppointmentConfirmation) | Done |
| Check-in flow | Missing | High |
| Reschedule | Missing | High |
| Cancel with reason | Missing | High |
| No-show tracking | Missing | Medium |
| Waitlist | Missing | Medium |
| Doctor unavailability | Missing | Medium |
| Appointment reminders | Missing | Low |
| SMS/email integration | Missing | Low |

### 3B. Components to Create

| Component | Path | Description |
|-----------|------|-------------|
| `CheckInFlow` | `components/appointments/CheckInFlow.tsx` | Multi-step: verify identity → confirm insurance → assign queue → check in |
| `RescheduleModal` | `components/appointments/RescheduleModal.tsx` | Pick new date/time with doctor availability check |
| `CancelModal` | `components/appointments/CancelModal.tsx` | Cancel reason selection + confirmation |
| `WaitlistManager` | `components/appointments/WaitlistManager.tsx` | Queue management for walk-ins and cancellation fill |
| `DoctorAvailability` | `components/appointments/DoctorAvailability.tsx` | Block time slots, set recurring unavailability |
| `AppointmentStatusTimeline` | `components/appointments/AppointmentStatusTimeline.tsx` | Visual timeline: Booked → Confirmed → Checked In → In Progress → Completed |

### 3C. Appointment State Machine

```
                ┌──────────────┐
                │   Scheduled  │
                └──────┬───────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
    ┌──────────┐ ┌──────────┐ ┌──────────┐
    │ Cancelled│ │ No-Show  │ │Checked In│
    └──────────┘ └──────────┘ └─────┬────┘
                                    │
                              ┌─────▼────┐
                              │In Progress│
                              └─────┬────┘
                                    │
                              ┌─────▼────┐
                              │ Completed │
                              └──────────┘
```

### 3D. Database Changes

```sql
-- Appointment status history
CREATE TABLE appointment_status_history (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  appointment_id text NOT NULL,
  from_status text,
  to_status text NOT NULL,
  changed_by text NOT NULL,
  reason text,
  created_at timestamptz DEFAULT now()
);

-- Doctor availability blocks
CREATE TABLE doctor_availability (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  doctor_id text REFERENCES doctors(id),
  date date NOT NULL,
  start_time time NOT NULL,
  end_time time NOT NULL,
  type text CHECK (type IN ('available', 'blocked', 'lunch', 'meeting')),
  is_recurring boolean DEFAULT false,
  recurrence_pattern text, -- 'daily', 'weekly', 'monthly'
  created_at timestamptz DEFAULT now()
);

-- Waitlist
CREATE TABLE waitlist (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  patient_id text NOT NULL,
  patient_name text NOT NULL,
  department text NOT NULL,
  preferred_doctor_id text,
  preferred_date date,
  priority text DEFAULT 'normal',
  status text DEFAULT 'waiting' CHECK (status IN ('waiting', 'offered', 'booked', 'expired')),
  notes text,
  created_at timestamptz DEFAULT now()
);
```

### 3E. Integration Points

| Location | Change |
|----------|--------|
| ReceptionistDashboard | Add CheckInFlow trigger on appointment rows |
| AppointmentConfirmation | Add Reschedule/Cancel buttons wired to modals |
| WeeklyCalendar | Show doctor availability blocks as gray zones |
| OPD page | Add waitlist sidebar |
| DoctorDashboard | Show today's schedule with check-in status indicators |
| PatientDashboard | Show appointment status timeline for upcoming visits |

---

## Feature 4: Report Generation Engine

### 4A. Current State Gaps

| Feature | Status | Priority |
|---------|--------|----------|
| Report Builder UI | Working (drag-and-drop) | Done |
| Analytics dashboard UI | Working (mock data) | Done |
| Actual data execution | Missing | High |
| PDF generation | Missing | High |
| Excel export | Missing | High |
| Saved reports | Missing | Medium |
| Scheduled reports | Missing | Medium |
| Chart library | Missing (custom SVG) | Medium |
| Drill-down interactivity | Missing | Low |

### 4B. Install Chart Library

**Recharts** (recommended — React-native, composable, Tailwind-friendly):

```
npm install recharts
```

Replace custom SVG charts in AnalyticsDashboard with Recharts components:
- LineChart for Patient Volume Trend
- BarChart for Department Performance
- PieChart for Revenue Breakdown
- ComposedChart for Appointment Analytics

### 4C. Report Execution Engine

```typescript
// lib/reports/query-engine.ts

interface ReportQuery {
  columns: string[]        // Fields to include
  groupBy?: string[]       // Aggregation fields
  filters?: ReportFilter[] // Conditional filters
  sortBy?: { field: string; direction: 'asc' | 'desc' }
  dateRange?: { from: string; to: string }
}

interface ReportFilter {
  field: string
  operator: 'eq' | 'gt' | 'lt' | 'contains' | 'between'
  value: string | number | [string, string]
}

// Execute against seed data (Phase 1) or Supabase (Phase 2)
async function executeReport(query: ReportQuery): Promise<ReportResult> {
  // Map field names to data sources
  // Apply filters
  // Group and aggregate
  // Sort results
  // Return tabular data
}
```

### 4D. Export Implementations

| Format | Library | Implementation |
|--------|---------|---------------|
| PDF | `@react-pdf/renderer` | Render report as React components → PDF stream |
| Excel | `xlsx` (SheetJS) | Convert tabular data → workbook → download |
| CSV | Built-in | Serialize data → text/csv → download |
| JSON | Built-in | `JSON.stringify` → download |

### 4E. Components to Create/Modify

| Component | Path | Description |
|-----------|------|-------------|
| `ReportRunner` | `components/reports/ReportRunner.tsx` | Execute query, display results, show loading |
| `ReportChart` | `components/reports/ReportChart.tsx` | Recharts wrapper for report visualization |
| `SavedReports` | `components/reports/SavedReports.tsx` | List of saved report configs with re-run |
| `ExportButton` | `components/reports/ExportButton.tsx` | Unified export dropdown (PDF/Excel/CSV/JSON) |
| `ReportScheduler` | `components/reports/ReportScheduler.tsx` | Schedule frequency picker + email recipients |
| `AnalyticsDashboard` | Modify existing | Replace mock data with real queries |
| `ReportBuilder` | Modify existing | Wire "Run Query" button to ReportRunner |

### 4F. Database Schema

```sql
-- Saved reports
CREATE TABLE saved_reports (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  description text,
  query jsonb NOT NULL, -- Serialized ReportQuery
  created_by text NOT NULL,
  department text,
  is_template boolean DEFAULT false,
  schedule_cron text, -- NULL = manual only, '0 8 * * 1' = weekly Monday 8am
  schedule_recipients text[], -- Email addresses
  last_run_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Report execution history
CREATE TABLE report_runs (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  report_id uuid REFERENCES saved_reports(id),
  run_by text,
  status text CHECK (status IN ('running', 'completed', 'failed')),
  row_count integer,
  duration_ms integer,
  result_url text, -- S3/storage URL for cached results
  created_at timestamptz DEFAULT now()
);
```

### 4G. Pre-Built Report Templates

| Template | Query | Target Role |
|----------|-------|-------------|
| Daily Census | Patients by status, department, bed occupancy | ADMIN |
| Revenue Summary | Invoices by department, status, date range | BILLING |
| Lab TAT Report | Lab results by category, avg turnaround time | LAB_TECH |
| Appointment Volume | Appointments by type, department, doctor, outcome | RECEPTIONIST |
| Medication Usage | Prescriptions by drug, frequency, department | PHARMACIST |
| Imaging Workload | Orders by modality, priority, radiologist | RADIOLOGIST |
| Discharge Summary | Discharges by department, LOS, readmission risk | NURSE |
| Staff Utilization | Shifts by department, role, attendance | HR |

---

## File Summary

| Feature | New Files | Modified Files | New DB Tables |
|---------|-----------|----------------|---------------|
| Messaging | 7 components + 1 route + 1 hook | 6 dashboards + Header + Sidebar | 3 |
| Notifications | 5 components + 1 route + 1 hook | Header + Settings + Sidebar | 2 |
| Scheduling Workflows | 6 components | 6 dashboards + Calendar + OPD | 3 |
| Report Generation | 6 components + 1 lib | ReportBuilder + AnalyticsDashboard | 2 |
| **Total** | **27 new files** | **~20 modified files** | **10 new tables** |

---

## Execution Order

| Step | Feature | Changes | Depends On |
|------|---------|---------|------------|
| 1 | Notification DB + types | SQL migrations + TypeScript types | — |
| 2 | Notification components | 5 components + Header integration | Step 1 |
| 3 | Messaging DB + types | SQL migrations + TypeScript types | — |
| 4 | Messaging components | 7 components + route | Step 3 |
| 5 | Dashboard messaging integration | 6 dashboard files | Step 4 |
| 6 | Scheduling DB + types | SQL migrations + TypeScript types | — |
| 7 | Scheduling components | 6 components | Step 6 |
| 8 | Dashboard scheduling integration | ReceptionistDashboard + OPD + Calendar | Step 7 |
| 9 | Install Recharts | `npm install recharts` | — |
| 10 | Report execution engine | `lib/reports/query-engine.ts` | — |
| 11 | Report components | 6 components | Steps 9, 10 |
| 12 | Report DB + saved reports | SQL migrations + templates | Step 11 |
| 13 | Real-time subscriptions | Messaging + Notifications hooks | Steps 2, 4 |

---

## Verification Checklist

- [ ] Messaging: Can send and receive messages between doctor and patient
- [ ] Messaging: Real-time delivery (message appears without refresh)
- [ ] Messaging: Unread count badge updates on Header
- [ ] Notifications: Bell icon shows correct unread count
- [ ] Notifications: Dropdown shows latest 10 notifications
- [ ] Notifications: Clicking notification navigates to correct entity
- [ ] Notifications: Preference toggles persist
- [ ] Scheduling: Check-in flow updates appointment status
- [ ] Scheduling: Reschedule picks new slot and updates DB
- [ ] Scheduling: Cancel records reason and updates status
- [ ] Scheduling: Waitlist shows available slots from cancellations
- [ ] Reports: "Run Query" executes against real data
- [ ] Reports: PDF export downloads a valid PDF
- [ ] Reports: Excel export downloads a valid .xlsx
- [ ] Reports: Saved reports can be re-run
- [ ] Reports: Analytics dashboard shows live data from queries
- [ ] `npm run build` passes after each feature
