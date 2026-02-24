import { DepartmentConfig } from "@/lib/department-config";
import {
    buildDeptMainViewData,
    getPediatricPatients,
    getFemalePatients,
    getDeptDoctors,
    getDeptPatients,
    getDeptInpatients,
    DEPT_KEY_TO_SEED
} from "./seed-helpers";

// Helper to keep the file cleaner - defines the clinical templates
const CLINICAL_TEMPLATES = {
    cardiology: [
        { procedure: "PCI - LAD Stent", status: "In-Lab", time: "22m" },
        { procedure: "Diagnostic Angio", status: "Prep", time: "10:00 AM" },
        { procedure: "Pace Maker Impl.", status: "Recovery", time: "Post-op" },
        { procedure: "TAVR", status: "Scheduled", time: "1:00 PM" },
    ],
    neurology: [
        { status: "TPA Infusing", time: "15m left", alert: "critical" },
        { status: "CT Angio", time: "In-Progress", alert: "warning" },
        { status: "Post-Ops", time: "Stable", alert: "good" },
    ],
    oncology: [
        { status: "Regimen A", plan: "Wait 15m", column: "Active Infusion" },
        { status: "Bloodwork OK", plan: "Start IV", column: "Pre-medication" },
        { status: "Final Rinse", plan: "Discharge", column: "Observation" },
    ],
    orthopedics: [
        { procedure: "TKR Left", status: "In-OT", time: "45m" },
        { procedure: "ACL Repair", status: "Pre-Op", time: "9:00 AM" },
        { procedure: "Spinal Fusion", status: "Recovery", time: "Stable" },
    ],
    radiology: [
        { modality: "MRI Brain", status: "Scanning", time: "18m rem" },
        { modality: "CT Chest", status: "Prep", time: "9:15 AM" },
        { modality: "X-Ray Chest", status: "Completed", time: "Post-op" },
    ],
    gastroenterology: [
        { procedure: "Colonoscopy", status: "In-Procedure", time: "08:30 AM", room: "Room 1" },
        { procedure: "Endoscopy", status: "Pre-Op", time: "09:15 AM", room: "Room 2" },
        { procedure: "ERCP", status: "Recovery", time: "09:45 AM", room: "Room 3" },
    ],
    nephrology: [
        { status: "Active", hr: "4h", ultra: "2.5L", machine: "M-04" },
        { status: "Starting", hr: "0m", ultra: "0L", machine: "M-02" },
        { status: "Finalizing", hr: "3h 45m", ultra: "1.2L", machine: "M-09" },
    ],
    pulmonology: [
        { status: "PFT Active", time: "10m" },
        { status: "Neb. Treatment", time: "09:20 AM" },
        { status: "CPAP Titration", time: "Completed" },
    ],
    ent: [
        { procedure: "Tonsillectomy", status: "In-Recovery", time: "Post-op" },
        { procedure: "Septoplasty", status: "In-OT", time: "30m" },
        { procedure: "Hearing Aid Fitting", status: "Waiting", time: "10:00 AM" },
    ],
    emergency: [
        { status: "Polytrauma", plan: "In-Radiology", column: "Triage Level 1" },
        { status: "Laceration", plan: "Suturing", column: "Triage Level 2" },
        { status: "Dehydration", plan: "IV Fluids", column: "Observation" },
    ],
    endocrinology: [
        { status: "T1D Control", lastHbA1c: "6.2%", nextVisit: "Mar 10" },
        { status: "Hypothyroidism", lastTSH: "2.4", nextVisit: "Apr 15" },
        { status: "Newly Diagnosed", lastHbA1c: "8.5%", nextVisit: "Feb 22" },
    ],
    gynecology: [
        { procedure: "Routine Check", status: "Waiting", time: "10:30 AM" },
        { procedure: "Ultrasound", status: "In-Progress", time: "09:45 AM" },
        { procedure: "Laparoscopy", status: "Post-Op", time: "Stable" },
    ],
    internal_medicine: [
        { diagnosis: "Lupus?", status: "Investigating" },
        { diagnosis: "Pneumonia", status: "Stable" },
        { diagnosis: "Dehydration", status: "Discharge Plan" },
    ],
    ophthalmology: [
        { status: "Refraction", time: "10m" },
        { status: "Laser Therapy", time: "In-Lab" },
        { status: "Cataract Post-op", time: "Stable" },
    ],
    psychiatry: [
        { status: "Evaluation", plan: "Group Therapy", column: "Admission / Assessment" },
        { status: "Stabilized", plan: "Medication Review", column: "Active Treatment" },
        { status: "Step-down", plan: "Outpatient Referral", column: "Discharge Planning" },
    ],
    surgery: [
        { procedure: "Appendectomy", status: "In-Progress" },
        { procedure: "Hernia Repair", status: "Prep" },
        { procedure: "Choke-surgery", status: "Complete" },
    ],
    urology: [
        { procedure: "Kidney Stone Auth", status: "Scheduled", time: "11:00 AM" },
        { procedure: "Vasectomy", status: "Recovery", time: "Post-op" },
        { procedure: "TURP", status: "In-Procedure", time: "09:00 AM" },
    ],
    dermatology: [
        { procedure: "Punch Biopsy", status: "Prep", time: "09:30 AM" },
        { procedure: "Mohs Surgery", status: "In-Progress", time: "08:45 AM" },
        { procedure: "Laser Therapy", status: "Completed", time: "Post-op" },
    ],
    icu: [
        { status: "Post-Op", plan: "Vent Weaning", column: "Surgical ICU" },
        { status: "Septic Shock", plan: "Vasopressors", column: "Medical ICU" },
    ],
    ot: [
        { procedure: "Cardiovascular", status: "In-OT" }
    ],
    anesthesia: [
        { status: "In-PACU", time: "20m" }
    ],
    pediatrics: [
        { status: "NICU Monitor", time: "Active" },
        { status: "Vaccination", time: "Pending" },
        { status: "Check-up", time: "Completed" }
    ]
};

// Special Data Builders
const PEDIATRIC_DATA = CLINICAL_TEMPLATES.pediatrics.map((row, i) => {
    const pts = getPediatricPatients(5);
    const p = pts[i % pts.length];
    return { ...row, id: `P-${1000 + i}`, patient: p.name, age: `${p.age}y`, diagnosis: p.primaryDiagnosis };
});

const OB_DATA = getFemalePatients('obstetrics', 4).map((p, i) => {
    const templates = [
        { status: "3cm / -2", plan: "Induction", column: "Active Labor" },
        { status: "Triage", plan: "R/O Pre-Eclampsia", column: "Triage / Assess" },
        { status: "Complete / +2", plan: "Pushing", column: "Active Labor" },
        { status: "Baby Boy", plan: "Discharge Tmrw", column: "Post-Partum Recovery" }
    ];
    return { ...templates[i], id: `OB-${200 + i}`, patient: p.name };
});


// --- Department Configuration ---
export const DEPARTMENTS: Record<string, DepartmentConfig> = {
    cardiology: {
        id: "cardiology",
        title: "Cardiology Command",
        serviceLine: "Heart & Vascular Institute",
        theme: "medical",
        kpis: [
            { label: "Door-to-Balloon", value: "48m", subtext: "Target: <60m", trend: "up", iconName: "Timer" },
            { label: "CCU Occupancy", value: "92%", subtext: "11/12 Beds", trend: "down", iconName: "Activity" },
            { label: "Cath Lab", value: "Active", subtext: "2 Procedures", trend: "neutral", iconName: "Zap" },
            { label: "HF Readmissions", value: "4.2%", subtext: "30-day rate", trend: "up", iconName: "HeartPulse" },
        ],
        mainView: {
            title: "Cath Lab & Interventional Queue",
            type: "list",
            data: buildDeptMainViewData('cardiology', CLINICAL_TEMPLATES.cardiology)
        },
        widgets: [
            {
                title: "Acute Coronary Syndrome Alerts",
                type: "alert",
                items: [
                    { label: "Troponin I > 50ng/L", value: `Bed 4 (${getDeptPatients('emergency', 1)[0]?.name})`, status: "critical", subtext: "Requires Consult" },
                    { label: "Unstable Angina", value: "Ward 3A", status: "warning", subtext: "Chest pain onset" }
                ]
            },
            {
                title: "Device Checks Due",
                type: "list",
                items: [
                    { label: "ICD Interrogation", value: "Today", status: "neutral" },
                    { label: "Holter Returns", value: "3 Pending", status: "good" }
                ]
            }
        ]
    },
    pediatrics: {
        id: "pediatrics",
        title: "Pediatrics & NICU",
        serviceLine: "Women & Children's Health",
        theme: "women-child",
        kpis: [
            { label: "NICU Census", value: "18", subtext: "2 Intubated", trend: "neutral", iconName: "Baby" },
            { label: "Vaccine Due", value: "12", subtext: "Inpatient Catch-up", trend: "down", iconName: "Syringe" },
            { label: "Growth Deviations", value: "3", subtext: "<3rd Percentile", trend: "up", iconName: "TrendingUp" },
            { label: "Admissions", value: "5", subtext: "Respiratory Season", trend: "up", iconName: "Users" },
        ],
        mainView: {
            title: "Unit Census & Acuity",
            type: "kanban",
            columns: ["NICU (Level III)", "HDU (Level II)", "General Ward"],
            data: PEDIATRIC_DATA
        },
        widgets: [
            {
                title: "Safety Bundles",
                type: "list",
                items: [
                    { label: "CLABSI Prevention", value: "100%", status: "good" },
                    { label: "Safe Sleep Audit", value: "98%", status: "good" }
                ]
            },
            {
                title: "Parent Teaching",
                type: "alert",
                items: [
                    { label: "Asthma Action Plan", value: "Pending - Bed 4", status: "warning" },
                    { label: "Car Seat Challenge", value: "Due - Bed 2", status: "neutral" }
                ]
            }
        ]
    },
    obstetrics: {
        id: "obstetrics",
        title: "Obstetrics (L&D)",
        serviceLine: "Women & Children's Health",
        theme: "women-child",
        kpis: [
            { label: "Active Labor", value: "4", subtext: "2 Inductions", trend: "up", iconName: "Activity" },
            { label: "C-Section Rate", value: "18%", subtext: "Last 24h", trend: "down", iconName: "Scissors" },
            { label: "Neonatal Alert", value: "1", subtext: "Meconium", trend: "neutral", iconName: "AlertTriangle" },
            { label: "Postpartum", value: "12", subtext: "Capacity 15", trend: "neutral", iconName: "BedDouble" },
        ],
        mainView: {
            title: "Labor & Delivery Board",
            type: "kanban",
            columns: ["Triage / Assess", "Active Labor", "Post-Partum Recovery"],
            data: OB_DATA
        },
        widgets: [
            {
                title: "High Risk Watchlist",
                type: "alert",
                items: [
                    { label: "Pre-Eclampsia", value: "BP 150/98 - Bed 2", status: "critical" },
                    { label: "GDM Insulin", value: "Due - Bed 5", status: "warning" }
                ]
            },
            {
                title: "Staffing",
                type: "list",
                items: [
                    { label: "Midwives", value: "4 on floor", status: "good" },
                    { label: "OB Attending", value: getDeptDoctors('obstetrics', 1)[0]?.name || "Dr. OnCall", status: "good" }
                ]
            }
        ]
    },
    neurology: {
        id: "neurology",
        title: "Neurological Sciences",
        serviceLine: "Brain & Spine Institute",
        theme: "medical",
        kpis: [
            { label: "Stroke Team ETA", value: "4m", subtext: "Average Response", trend: "up", iconName: "Zap" },
            { label: "EMU Occupancy", value: "100%", subtext: "Monitoring Active", trend: "neutral", iconName: "Activity" },
            { label: "EEG Backlog", value: "2h", subtext: "Urgent status", trend: "down", iconName: "Timer" },
            { label: "Neuro-ICU Ops", value: "Optimal", subtext: "Staffed", trend: "neutral", iconName: "CheckCircle" },
        ],
        mainView: {
            title: "TPA & Stroke Alerts",
            type: "list",
            data: buildDeptMainViewData('neurology', CLINICAL_TEMPLATES.neurology)
        },
        widgets: [
            {
                title: "EEG Monitoring Zone",
                type: "alert",
                items: [
                    { label: "Seizure Activity", value: `Bed 8 (${getDeptPatients('neurology', 1)[0]?.name})`, status: "critical", subtext: "Visual check req" },
                    { label: "Lead Detached", value: "Bed 3", status: "warning" }
                ]
            }
        ]
    },
    oncology: {
        id: "oncology",
        title: "Clinical Oncology",
        serviceLine: "Cancer Research Center",
        theme: "medical",
        kpis: [
            { label: "Infusion Chairs", value: "14/15", subtext: "High Demand", trend: "up", iconName: "Chair" },
            { label: "Trial Enrollment", value: "42", subtext: "+3 this month", trend: "up", iconName: "FlaskConical" },
            { label: "Radiation Slot", value: "95%", subtext: "Utilization", trend: "neutral", iconName: "Sun" },
            { label: "Patient NPS", value: "4.9", subtext: "Care satisfaction", trend: "up", iconName: "Star" },
        ],
        mainView: {
            title: "Infusion Suite Status",
            type: "kanban",
            columns: ["Check-in", "Pre-medication", "Active Infusion", "Observation"],
            data: buildDeptMainViewData('oncology', CLINICAL_TEMPLATES.oncology)
        },
        widgets: [
            {
                title: "Chemo Pharmacy Alerts",
                type: "alert",
                items: [
                    { label: "Custom Compounding", value: `Ready - ${getDeptPatients('oncology', 1)[0]?.id || 'P-1'}`, status: "good" },
                    { label: "Protocol Deviation", value: `Review Req - ${getDeptPatients('oncology', 2)[1]?.name || 'Bed 12'}`, status: "critical" }
                ]
            }
        ]
    },
    orthopedics: {
        id: "orthopedics",
        title: "Orthopedics & Spine",
        serviceLine: "Musculoskeletal Health",
        theme: "surgical",
        kpis: [
            { label: "Joint Replacements", value: "8", subtext: "Scheduled Today", trend: "neutral", iconName: "Hammer" },
            { label: "Post-Op Ambulation", value: "85%", subtext: "Target 24h", trend: "up", iconName: "Footprints" },
            { label: "Trauma Alerts", value: "2", subtext: "Pelvic Fracture", trend: "up", iconName: "ShieldAlert" },
            { label: "Cast Room", value: "Busy", subtext: "Wait: 20m", trend: "neutral", iconName: "Bandage" },
        ],
        mainView: {
            title: "Surgical Case Tracking",
            type: "list",
            data: buildDeptMainViewData('orthopedics', CLINICAL_TEMPLATES.orthopedics)
        },
        widgets: [
            {
                title: "Equipment Availability",
                type: "list",
                items: [
                    { label: "Robotic Arm (Mako)", value: "In-Use", status: "warning" },
                    { label: "Sterile Trays", value: "6 Ready", status: "good" }
                ]
            }
        ]
    },
    radiology: {
        id: "radiology",
        title: "Medical Imaging (Radiology)",
        serviceLine: "Diagnostics & Imaging",
        theme: "medical",
        kpis: [
            { label: "MRI Wait Time", value: "45m", subtext: "Target <30m", trend: "down", iconName: "Timer" },
            { label: "CT Throughput", value: "12/h", subtext: "Optimal", trend: "up", iconName: "Zap" },
            { label: "Stat Reports", value: "3", subtext: "Pending Review", trend: "neutral", iconName: "FileText" },
            { label: "Modality Uptime", value: "98.5%", subtext: "Last 7 days", trend: "up", iconName: "Settings" },
        ],
        mainView: {
            title: "Imaging Modality Queue",
            type: "list",
            data: buildDeptMainViewData('radiology', CLINICAL_TEMPLATES.radiology)
        },
        widgets: [
            {
                title: "Stat Alert Monitor",
                type: "alert",
                items: [
                    { label: "Acute ICH", value: `MRI 2 (${getDeptPatients('radiology', 1)[0]?.name})`, status: "critical", subtext: "Radiologist notified" },
                    { label: "Pulmonary Embolism", value: "CT - Bed 4", status: "critical" }
                ]
            }
        ]
    },
    gastroenterology: {
        id: "gastroenterology",
        title: "Gastroenterology & GI Lab",
        serviceLine: "Internal Medicine",
        theme: "surgical",
        kpis: [
            { label: "Endoscopy Rooms", value: "3/4", subtext: "Active", trend: "neutral", iconName: "Building" },
            { label: "Scopes Sterilized", value: "12", subtext: "Ready", trend: "up", iconName: "CheckCircle" },
            { label: "Procedure Count", value: "18", subtext: "Scheduled", trend: "up", iconName: "Activity" },
            { label: "Recovery Beds", value: "6/8", subtext: "Occupied", trend: "neutral", iconName: "Bed" },
        ],
        mainView: {
            title: "GI Suite Schedule",
            type: "schedule",
            data: buildDeptMainViewData('gastroenterology', CLINICAL_TEMPLATES.gastroenterology)
        },
        widgets: [
            {
                title: "Infection Control",
                type: "list",
                items: [
                    { label: "Scope Audit", value: "100%", status: "good" },
                    { label: "PPS Score", value: "4.8", status: "good" }
                ]
            }
        ]
    },
    nephrology: {
        id: "nephrology",
        title: "Nephrology & Dialysis",
        serviceLine: "Internal Medicine",
        theme: "medical",
        kpis: [
            { label: "Dialysis Chairs", value: "8/10", subtext: "Shift 1", trend: "neutral", iconName: "Activity" },
            { label: "Water Quality", value: "Pass", subtext: "TDS < 10", trend: "neutral", iconName: "Waves" },
            { label: "Transplant List", value: "24", subtext: "Active candidates", trend: "up", iconName: "Heart" },
            { label: "Lab Alerts", value: "2", subtext: "K+ > 6.0", trend: "neutral", iconName: "AlertCircle" },
        ],
        mainView: {
            title: "Dialysis Shift Registry",
            type: "grid",
            data: buildDeptMainViewData('nephrology', CLINICAL_TEMPLATES.nephrology)
        },
        widgets: [
            {
                title: "Stat Lab Results",
                type: "alert",
                items: [
                    { label: "Potassium 6.8", value: "Unit 4", status: "critical" },
                    { label: "Creatinine Trend", value: "+0.5 - Unit 2", status: "warning" }
                ]
            }
        ]
    },
    pulmonology: {
        id: "pulmonology",
        title: "Pulmonology & Respiratory",
        serviceLine: "Internal Medicine",
        theme: "medical",
        kpis: [
            { label: "PFT Lab", value: "Wait: 15m", subtext: "Efficient", trend: "down", iconName: "Wind" },
            { label: "Ventilator Support", value: "5", subtext: "Inpatient requests", trend: "up", iconName: "Activity" },
            { label: "Bronchoscopy", value: "2", subtext: "Scheduled", trend: "neutral", iconName: "Stethoscope" },
            { label: "Nebulizations", value: "42", subtext: "Administered today", trend: "up", iconName: "Cloud" },
        ],
        mainView: {
            title: "Respiratory Care Queue",
            type: "list",
            data: buildDeptMainViewData('pulmonology', CLINICAL_TEMPLATES.pulmonology)
        },
        widgets: [
            {
                title: "Asthma/COPD Alerts",
                type: "alert",
                items: [
                    { label: "Status Asthmaticus", value: "Bed 12", status: "critical" },
                    { label: "O2 Sat < 88%", value: "Bed 4", status: "warning" }
                ]
            }
        ]
    },
    ent: {
        id: "ent",
        title: "ENT & Audiology",
        serviceLine: "Surgical Services",
        theme: "surgical",
        kpis: [
            { label: "Audiology Queue", value: "4", subtext: "Wait: 20m", trend: "up", iconName: "Volume2" },
            { label: "OT Turnover", value: "25m", subtext: "Efficient", trend: "down", iconName: "Clock" },
            { label: "Endoscopy ENT", value: "3", subtext: "Ready", trend: "neutral", iconName: "Activity" },
            { label: "Patient Flow", value: "Good", subtext: "85% Throughput", trend: "up", iconName: "TrendingUp" },
        ],
        mainView: {
            title: "Otolaryngology Procedure Queue",
            type: "list",
            data: buildDeptMainViewData('ent', CLINICAL_TEMPLATES.ent)
        },
        widgets: [
            {
                title: "Audiology Alerts",
                type: "alert",
                items: [
                    { label: "Equipment Calibration", value: "Booth 2", status: "warning" },
                    { label: "Urgent Consult", value: "ED - Room 4", status: "critical" }
                ]
            }
        ]
    },
    emergency: {
        id: "emergency",
        title: "Emergency & Trauma",
        serviceLine: "Acute Care Services",
        theme: "critical",
        kpis: [
            { label: "Triage wait", value: "12m", subtext: "Target <15m", trend: "up", iconName: "Clock" },
            { label: "LWBS Rate", value: "0.8%", subtext: "Low", trend: "down", iconName: "UserMinus" },
            { label: "Trauma Teams", value: "2", subtext: "Active", trend: "neutral", iconName: "ShieldAlert" },
            { label: "Ambulance Diversion", value: "None", subtext: "Open", trend: "neutral", iconName: "Truck" },
        ],
        mainView: {
            title: "ER Live Triage Board",
            type: "kanban",
            columns: ["Triage Level 1", "Triage Level 2", "Triage Level 3", "Observation"],
            data: buildDeptMainViewData('emergency', CLINICAL_TEMPLATES.emergency)
        },
        widgets: [
            {
                title: "Bed Management",
                type: "list",
                items: [
                    { label: "Trauma Bays", value: "1 Available", status: "warning" },
                    { label: "Fast Track", value: "4 Beds Open", status: "good" }
                ]
            }
        ]
    },
    endocrinology: {
        id: "endocrinology",
        title: "Endocrinology & Metabolism",
        serviceLine: "Internal Medicine",
        theme: "medical",
        kpis: [
            { label: "Diabetic Checks", value: "18", subtext: "Completed", trend: "up", iconName: "CheckCircle" },
            { label: "GLP-1 Waitlist", value: "45", subtext: "High Demand", trend: "up", iconName: "History" },
            { label: "Thyroid Clinic", value: "Active", subtext: getDeptDoctors('endocrinology', 1)[0]?.name || "Dr. OnCall", trend: "neutral", iconName: "Activity" },
            { label: "HbA1c Alerts", value: "5", subtext: ">9.0%", trend: "up", iconName: "AlertTriangle" },
        ],
        mainView: {
            title: "Chronic Care Registry",
            type: "grid",
            data: buildDeptMainViewData('endocrinology', CLINICAL_TEMPLATES.endocrinology)
        },
        widgets: [
            {
                title: "Glucose Monitoring Alerts",
                type: "alert",
                items: [
                    { label: "Hypoglycemia Check", value: `Bed 4 (${getDeptPatients('endocrinology', 2)[1]?.name})`, status: "critical" },
                    { label: "CGM Failure", value: getDeptPatients('endocrinology', 1)[0]?.name || "Patient", status: "warning" }
                ]
            }
        ]
    },
    gynecology: {
        id: "gynecology",
        title: "Gynecology Service",
        serviceLine: "Women & Children's Health",
        theme: "women-child",
        kpis: [
            { label: "Colposcopy Queue", value: "2", subtext: "Wait: 15m", trend: "neutral", iconName: "Aperture" },
            { label: "Surgery Slots", value: "4", subtext: "Available", trend: "up", iconName: "Calendar" },
            { label: "Results Pending", value: "12", subtext: "Pap Smear", trend: "down", iconName: "FileText" },
            { label: "Unit Occupancy", value: "75%", subtext: "Optimal", trend: "neutral", iconName: "Activity" },
        ],
        mainView: {
            title: "Gynecological Services Board",
            type: "list",
            data: buildDeptMainViewData('gynecology', CLINICAL_TEMPLATES.gynecology)
        },
        widgets: [
            {
                title: "Screening Alerts",
                type: "list",
                items: [
                    { label: "Abnormal Pap", value: "3 Pending Call", status: "warning" },
                    { label: "Mammogram Due", value: "Clinical check req", status: "neutral" }
                ]
            }
        ]
    },
    internal_medicine: {
        id: "internal_medicine",
        title: "Internal Medicine",
        serviceLine: "Internal Medicine",
        theme: "medical",
        kpis: [
            { label: "General Census", value: "48", subtext: "Ward 3 & 4", trend: "up", iconName: "Users" },
            { label: "Discharge ETA", value: "3h", subtext: "Average", trend: "down", iconName: "Timer" },
            { label: "Consult Requests", value: "8", subtext: "Pending", trend: "neutral", iconName: "MessageSquare" },
            { label: "Patient Acuity", value: "Medium", subtext: "Stable unit", trend: "neutral", iconName: "BarChart" },
        ],
        mainView: {
            title: "Internal Medicine Ward Board",
            type: "list",
            data: buildDeptMainViewData('internal_medicine', CLINICAL_TEMPLATES.internal_medicine)
        },
        widgets: [
            {
                title: "Rounding Progress",
                type: "list",
                items: [
                    { label: "Morning Rounds", value: "95% Complete", status: "good" },
                    { label: "Clinical Audit", value: "In-Progress", status: "neutral" }
                ]
            }
        ]
    },
    ophthalmology: {
        id: "ophthalmology",
        title: "Ophthalmology (Eye Center)",
        serviceLine: "Surgical Services",
        theme: "medical",
        kpis: [
            { label: "Visual Acuity tests", value: "12", subtext: "Today", trend: "up", iconName: "Eye" },
            { label: "Cataract Surgery", value: "4", subtext: "Completed", trend: "up", iconName: "Scissors" },
            { label: "Laser Suite", value: "Active", subtext: "3 Procedures", trend: "neutral", iconName: "Target" },
            { label: "Patient Satisfaction", value: "4.8", subtext: "Excellent", trend: "up", iconName: "Star" },
        ],
        mainView: {
            title: "Eye Clinic Patient Flow",
            type: "list",
            data: buildDeptMainViewData('ophthalmology', CLINICAL_TEMPLATES.ophthalmology)
        },
        widgets: [
            {
                title: "Diagnostic Equipment",
                type: "list",
                items: [
                    { label: "OCT Scanner", value: "Ready", status: "good" },
                    { label: "Fundus Camera", value: "In-Use", status: "warning" }
                ]
            }
        ]
    },
    psychiatry: {
        id: "psychiatry",
        title: "Behavioral Health & Psychiatry",
        serviceLine: "Mental Health Services",
        theme: "medical",
        kpis: [
            { label: "Unit Acuity", value: "High", subtext: "Staffing Level 2", trend: "up", iconName: "Activity" },
            { label: "Patient Check-ins", value: "100%", subtext: "Q15m completed", trend: "neutral", iconName: "CheckCircle" },
            { label: "Therapy Groups", value: "4", subtext: "Scheduled today", trend: "neutral", iconName: "Users" },
            { label: "Safety Incidents", value: "0", subtext: "Last 48h", trend: "down", iconName: "ShieldCheck" },
        ],
        mainView: {
            title: "Milieu Status Board",
            type: "kanban",
            columns: ["Admission / Assessment", "Active Treatment", "Discharge Planning"],
            data: buildDeptMainViewData('psychiatry', CLINICAL_TEMPLATES.psychiatry)
        },
        widgets: [
            {
                title: "Safety Alerts",
                type: "alert",
                items: [
                    { label: "1:1 Observation", value: "Bed 102", status: "critical" },
                    { label: "Restraint Review", value: "None active", status: "good" }
                ]
            }
        ]
    },
    surgery: {
        id: "surgery",
        title: "General & Laparoscopic Surgery",
        serviceLine: "Surgical Services",
        theme: "surgical",
        kpis: [
            { label: "OT Utilization", value: "92%", subtext: "Highly Active", trend: "up", iconName: "PieChart" },
            { label: "Surgical Cases", value: "12", subtext: "Scheduled today", trend: "neutral", iconName: "Activity" },
            { label: "OT Turnover", value: "32m", subtext: "Target <45m", trend: "down", iconName: "Zap" },
            { label: "Post-op Recovery", value: "95%", subtext: "Safe discharge", trend: "up", iconName: "Check" },
        ],
        mainView: {
            title: "OT Activity Live Tracker",
            type: "list",
            data: buildDeptMainViewData('surgery', CLINICAL_TEMPLATES.surgery)
        },
        widgets: [
            {
                title: "Sterile Supply Alerts",
                type: "alert",
                items: [
                    { label: "Tray Backlog", value: "3 Pending", status: "warning" },
                    { label: "Flash Sterilize", value: "None active", status: "good" }
                ]
            }
        ]
    },
    urology: {
        id: "urology",
        title: "Urology & Renal Surgery",
        serviceLine: "Surgical Services",
        theme: "surgical",
        kpis: [
            { label: "Cystoscopy Suite", value: "Busy", subtext: "3 cases today", trend: "neutral", iconName: "Activity" },
            { label: "ESWL Availability", value: "Open", subtext: "Maintenance OK", trend: "neutral", iconName: "Zap" },
            { label: "Cath Lab Requests", value: "5", subtext: "Inpatient", trend: "up", iconName: "Stethoscope" },
            { label: "Post-TURP Monitoring", value: "3", subtext: "Stable", trend: "neutral", iconName: "Activity" },
        ],
        mainView: {
            title: "Urological Procedure Board",
            type: "list",
            data: buildDeptMainViewData('urology', CLINICAL_TEMPLATES.urology)
        },
        widgets: [
            {
                title: "Device Management",
                type: "list",
                items: [
                    { label: "Foley Catheters", value: "12 active", status: "neutral" },
                    { label: "Stents Pending", value: "2 Removal", status: "warning" }
                ]
            }
        ]
    },
    dermatology: {
        id: "dermatology",
        title: "Dermatology & Skin Center",
        serviceLine: "Internal Medicine",
        theme: "medical",
        kpis: [
            { label: "Procedure Wait", value: "10m", subtext: "Biopsy slots", trend: "down", iconName: "Timer" },
            { label: "Daily Volume", value: "24", subtext: "Outpatients", trend: "up", iconName: "Users" },
            { label: "Tele-Derm Requests", value: "8", subtext: "Pending view", trend: "neutral", iconName: "Camera" },
            { label: "Biopsy TAT", value: "48h", subtext: "Average", trend: "down", iconName: "History" },
        ],
        mainView: {
            title: "Procedure Suite Queue",
            type: "list",
            data: buildDeptMainViewData('dermatology', CLINICAL_TEMPLATES.dermatology)
        },
        widgets: [
            {
                title: "Lab Integration",
                type: "list",
                items: [
                    { label: "Pathology Ready", value: "4 Cases", status: "good" },
                    { label: "Culture Results", value: `Pending - ${getDeptPatients('dermatology', 1)[0]?.id}`, status: "warning" }
                ]
            }
        ]
    },
    icu: {
        id: "icu",
        title: "ICU Command Center",
        serviceLine: "Critical Care Services",
        theme: "critical",
        kpis: [
            { label: "Unit Occupancy", value: "95%", subtext: "19/20 Beds", trend: "up", iconName: "Activity" },
            { label: "Ventilator Days", value: "12", subtext: "Average", trend: "neutral", iconName: "Wind" },
            { label: "Bundle Comp.", value: "98%", subtext: "ABCDEF Protocol", trend: "up", iconName: "CheckCircle" },
            { label: "Staff Ratio", value: "1:1", subtext: "Critical Staffing", trend: "neutral", iconName: "Users" },
        ],
        mainView: {
            title: "Intensive Care Unit Board",
            type: "kanban",
            columns: ["Medical ICU", "Surgical ICU", "Neuro ICU"],
            data: buildDeptMainViewData('icu', CLINICAL_TEMPLATES.icu)
        },
        widgets: [
            {
                title: "Safety Alerts",
                type: "alert",
                items: [
                    { label: "Central Line Audit", value: `Bed 4 (${getDeptPatients('icu', 1)[0]?.name})`, status: "warning" },
                    { label: "VAP Prevention", value: "Compliant", status: "good" }
                ]
            }
        ]
    },
    ot: {
        id: "ot",
        title: "Operating Theatre",
        serviceLine: "Surgical Services",
        theme: "critical",
        kpis: [
            { label: "Case Volume", value: "14", subtext: "Scheduled", trend: "up", iconName: "Scissors" },
            { label: "OT Turnover", value: "28m", subtext: "Median", trend: "down", iconName: "Timer" },
            { label: "Emergency Slots", value: "2", subtext: "Available", trend: "neutral", iconName: "ShieldAlert" },
            { label: "Utilization", value: "88%", subtext: "Peak", trend: "up", iconName: "Activity" },
        ],
        mainView: {
            title: "OT Activity Tracker",
            type: "list",
            data: buildDeptMainViewData('ot', CLINICAL_TEMPLATES.ot)
        },
        widgets: [
            {
                title: "Device Management",
                type: "list",
                items: [
                    { label: "Robotic Suite", value: "Ready", status: "good" },
                    { label: "Sterile Supply", value: "Check Req", status: "warning" }
                ]
            }
        ]
    },
    anesthesia: {
        id: "anesthesia",
        title: "Anesthesia Journey",
        serviceLine: "Critical Care Services",
        theme: "critical",
        kpis: [
            { label: "Active PACU", value: "5", subtext: "Beds Occupied", trend: "up", iconName: "Bed" },
            { label: "Pain Consults", value: "8", subtext: "Pending", trend: "neutral", iconName: "Syringe" },
            { label: "Safety Checks", value: "100%", subtext: "Compliant", trend: "neutral", iconName: "ShieldCheck" },
            { label: "Turnover ETA", value: "15m", subtext: "Target 20m", trend: "down", iconName: "Clock" },
        ],
        mainView: {
            title: "Perioperative Tracking",
            type: "list",
            data: buildDeptMainViewData('anesthesia', CLINICAL_TEMPLATES.anesthesia)
        },
        widgets: [
            {
                title: "Medication Alerts",
                type: "alert",
                items: [
                    { label: "Narcotic Inventory", value: "Low - Unit 4", status: "warning" },
                    { label: "Stat Consult", value: `Bed 12 (${getDeptPatients('anesthesia', 1)[0]?.name})`, status: "critical" }
                ]
            }
        ]
    }
}
