export const routes = {
    dashboard: () => '/dashboard',

    // Patients
    patientDirectory: () => '/patients',
    patientChart: (id: string) => `/patients/${id}/chart`,
    patientChartTab: (id: string, tab: string) => `/patients/${id}/chart?tab=${tab}`,

    // Clinical
    opd: () => '/opd',
    opdEncounter: (id: string) => `/opd/${id}`,
    appointments: () => '/appointments',
    appointmentDetail: (id: string) => `/appointments/${id}`,

    // Departments
    departments: () => '/departments',
    department: (id: string) => `/departments/${id}`,

    // Doctors
    doctors: () => '/doctors',
    doctorProfile: (id: string) => `/doctors/${id}`,
    doctorSchedule: () => '/doctors/schedule',

    // Lab
    lab: () => '/lab',
    labResult: (id: string) => `/lab/${id}`,

    // Imaging
    imaging: () => '/imaging',
    imagingOrder: (id: string) => `/imaging/${id}`,

    // Pharmacy
    pharmacy: () => '/pharmacy',
    pharmacyInventory: () => '/pharmacy/inventory',
    pharmacyDispensing: () => '/pharmacy/dispensing',

    // Billing
    billing: () => '/billing',
    invoiceDetail: (id: string) => `/billing/${id}`,

    // Facility
    emergency: () => '/emergency',
    icu: () => '/icu',
    ot: () => '/ot',
    ipd: () => '/ipd',
    criticalCare: () => '/critical-care',

    // Admin
    hr: () => '/hr',
    staffProfile: (id: string) => `/hr/staff/${id}`,
    registration: () => '/registration',
    settings: () => '/settings',
    reports: () => '/reports',
    analytics: () => '/reports/analytics',
} as const;
