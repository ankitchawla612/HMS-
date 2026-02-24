# HMS Dashboard — Non-Functional UI Audit Report

**Date:** February 20, 2026  
**Scope:** All 13 pages of the HMS Dashboard  
**Total Issues Found:** 55 broken elements

---

## Global (Header & Sidebar)

| # | Element | Location | Behavior |
|---|---------|----------|----------|
| 1 | Language Selector (`ENGLISH`) | Header | No dropdown appears |
| 2 | Quick Action button | Header | No action/modal |
| 3 | Sign Out button | Sidebar bottom | No logout or redirect |

---

## Dashboard (`/dashboard`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | Export Report button | No action |
| 2 | System Dashboard button | No action |
| 3 | Today's Appointments card | Not clickable |
| 4 | Patients Admitted card | Not clickable |
| 5 | Available Beds card | Not clickable |
| 6 | Pending Lab Results card | Not clickable |
| 7 | Bed Occupancy donut chart segments | No tooltips/click |
| 8 | Bed Occupancy legend items | Not interactive |

---

## Patient Directory (`/patients`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | "Add Patient" button | Opens wrong modal ("Book Appointment") |
| 2 | Filters button | No action |
| 3 | Date Range dropdown | No calendar/dropdown |
| 4 | Department dropdown | No selection menu |
| 5 | Column sort headers | Not sortable |
| 6 | Row action menu (⋯) | No menu opens |
| 7 | Generate Census Report | No action |
| 8 | Patient chart page | Infinite loading ("Syncing EMR...") |

---

## Appointments (`/appointments`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | Day/Month view switches | Calendar stays in Week view |
| 2 | "Today" button | Doesn't navigate to current date |
| 3 | Filters button | No filter panel |
| 4 | Sidebar search (`Search resource...`) | Doesn't filter doctors |
| 5 | Doctor list items (sidebar) | Don't filter calendar |
| 6 | Appointment cards | Not clickable for details |
| 7 | Patient search (booking modal) | Returns no results |
| 8 | "Book Appointment" submit | Stays disabled |

---

## OPD (`/opd`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | "+ New Clinical Intake" button | No action |
| 2 | "View Full Clinical Roster" link | No navigation |
| 3 | Check-in buttons | No state change on click |

---

## Registration (`/registration`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | "Cancel Registration" link | No reset or navigation |

> **Note:** Form inputs and "Next Step" navigation work correctly.

---

## Billing (`/billing`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | "+ New Invoice" button (blue, top) | No action |
| 2 | "New Invoice" button (orange, content) | No action |
| 3 | "Export CSV" button | No download |
| 4 | Table action icons (view/pay/more) | No action |

---

## Lab (`/lab`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | Filters button | No filter menu |
| 2 | "Select All" buttons (per category) | Don't update Order Summary |
| 3 | Individual test cards | Don't add to Order Summary |

---

## Pharmacy (`/pharmacy`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | "New Prescription" button | No action |
| 2 | Filter button (Analytics tab) | No action |
| 3 | Export button (Analytics tab) | No action |
| 4 | "Launch ADR Investigation" button | No action |
| 5 | "Calculate CrCl" button | No calculation |
| 6 | "View All Active Admissions" button | No action |
| 7 | "Enter AMS Portal" link | No navigation |

---

## Imaging (`/imaging`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | Queue patient rows | Not clickable |
| 2 | Stat Alert Monitor items | Not clickable |

---

## IPD (`/ipd`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | "Filter Wards" button | No filter menu |
| 2 | "Find Bed" button | No action |
| 3 | Patient name links (Active Admissions) | No navigation |
| 4 | Ward status cards | Not clickable |

---

## Doctors (`/doctors`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | Filters button | No action |
| 2 | "Book" button on doctor cards | No action |
| 3 | Action menu (⋯) on doctor cards | No menu |

---

## HR (`/hr`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | Filter button | No action |
| 2 | "Auto-Generate Roster" button | No action |
| 3 | "Resolve All Alerts" button | No action |
| 4 | Week/Month view toggles | Don't update calendar |

---

## Settings (`/settings`)

| # | Element | Behavior |
|---|---------|----------|
| 1 | "Apply Changes" button | No save action |
| 2 | Hospital Profile tab | Placeholder ("being provisioned") |

---

## Summary by Category

| Category | Count | Pages Affected |
|----------|-------|----------------|
| Filter/sort controls | 14 | All pages |
| Action buttons (CRUD) | 16 | Patients, Billing, Pharmacy, Lab, OPD, IPD, Doctors, HR |
| Navigation/detail links | 9 | Dashboard, Patients, OPD, IPD, Appointments |
| Export/report buttons | 4 | Dashboard, Patients, Billing, Pharmacy |
| View toggles | 3 | Appointments, HR |
| Chart interactivity | 2 | Dashboard |
| Auth (sign out) | 1 | Global |
| Form saves | 1 | Settings |
| Wrong behavior | 1 | Patients ("Add Patient" → wrong modal) |
| Infinite loading | 1 | Patient Chart |
| Placeholders | 3 | Dashboard cards, Settings Hospital Profile |
