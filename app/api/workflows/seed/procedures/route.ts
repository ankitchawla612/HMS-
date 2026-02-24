import { createRouteClient } from "@/lib/supabase/route-client"
import { NextResponse } from "next/server"

const s = (name: string, order: number, roles: string[], sla: number, end = false) => ({
    name, step_order: order, assigned_roles: roles, sla_minutes: sla,
    node_type: end ? "end" : "task_human",
})

const PROCEDURE_TEMPLATES = [
    // ─── Radiology ──────────────────────────────────────────────
    {
        name: "MRI Scan", description: "Full MRI acquisition — referral to report dispatch",
        specialty_category: "Radiology",
        steps: [
            s("Referral Verification",      1, ["RECEPTIONIST"],              10),
            s("Pre-MRI Screening",           2, ["NURSE"],                     15),
            s("Patient Preparation",         3, ["NURSE"],                     10),
            s("MRI Acquisition",             4, ["DOCTOR", "LAB_TECHNICIAN"],  45),
            s("Image Quality Review",        5, ["DOCTOR"],                    15),
            s("Radiologist Report",          6, ["DOCTOR"],                    30),
            s("Report Dispatch",             7, ["RECEPTIONIST"],              10, true),
        ],
    },
    {
        name: "CT Scan", description: "CT with or without contrast — referral to report",
        specialty_category: "Radiology",
        steps: [
            s("Referral Verification",       1, ["RECEPTIONIST"],              10),
            s("Pre-CT Assessment",           2, ["NURSE"],                     10),
            s("Patient Prep & IV Access",    3, ["NURSE"],                     10),
            s("CT Acquisition",              4, ["LAB_TECHNICIAN"],            20),
            s("Radiologist Report",          5, ["DOCTOR"],                    30),
            s("Report Dispatch",             6, ["RECEPTIONIST"],              10, true),
        ],
    },
    {
        name: "Ultrasound", description: "Diagnostic ultrasound — referral to report",
        specialty_category: "Radiology",
        steps: [
            s("Referral Check",              1, ["RECEPTIONIST"],               5),
            s("Patient Preparation",         2, ["NURSE"],                      5),
            s("Ultrasound Examination",      3, ["DOCTOR"],                    20),
            s("Report Generation",           4, ["DOCTOR"],                    15, true),
        ],
    },
    {
        name: "X-Ray", description: "Plain radiograph — referral to report",
        specialty_category: "Radiology",
        steps: [
            s("Referral Check",              1, ["RECEPTIONIST"],               5),
            s("X-Ray Acquisition",           2, ["LAB_TECHNICIAN"],            10),
            s("Radiologist Review & Report", 3, ["DOCTOR"],                    15, true),
        ],
    },
    {
        name: "Mammography", description: "Screening or diagnostic mammography",
        specialty_category: "Radiology",
        steps: [
            s("Registration",                1, ["RECEPTIONIST"],              10),
            s("Patient Preparation",         2, ["NURSE"],                     10),
            s("Mammography Acquisition",     3, ["LAB_TECHNICIAN"],            20),
            s("Radiologist Review",          4, ["DOCTOR"],                    30),
            s("Report Dispatch",             5, ["RECEPTIONIST"],              10, true),
        ],
    },

    // ─── Gastroenterology ────────────────────────────────────────
    {
        name: "Upper Endoscopy (OGD)", description: "OGD — assessment to discharge instructions",
        specialty_category: "Gastroenterology",
        steps: [
            s("Pre-procedure Assessment",    1, ["DOCTOR"],                    30),
            s("Patient Consent",             2, ["NURSE"],                     15),
            s("Patient Prep & Sedation",     3, ["NURSE", "DOCTOR"],           20),
            s("Endoscopy Procedure",         4, ["DOCTOR"],                    25),
            s("Recovery",                    5, ["NURSE"],                     30),
            s("Report & Biopsy Handling",    6, ["DOCTOR"],                    20),
            s("Discharge Instructions",      7, ["NURSE"],                     15, true),
        ],
    },
    {
        name: "Colonoscopy", description: "Colonoscopy — prep verification to report",
        specialty_category: "Gastroenterology",
        steps: [
            s("Pre-procedure Review",        1, ["DOCTOR"],                    30),
            s("Bowel Prep Verification",     2, ["NURSE"],                     15),
            s("Patient Prep & Sedation",     3, ["NURSE", "DOCTOR"],           20),
            s("Colonoscopy Procedure",       4, ["DOCTOR"],                    45),
            s("Recovery",                    5, ["NURSE"],                     30),
            s("Report & Findings",           6, ["DOCTOR"],                    20, true),
        ],
    },
    {
        name: "ERCP", description: "Endoscopic retrograde cholangiopancreatography",
        specialty_category: "Gastroenterology",
        steps: [
            s("Pre-procedure Assessment",    1, ["DOCTOR"],                    30),
            s("Consent & Prep",              2, ["NURSE", "DOCTOR"],           20),
            s("Sedation",                    3, ["DOCTOR", "NURSE"],           15),
            s("ERCP Procedure",              4, ["DOCTOR"],                    60),
            s("Recovery",                    5, ["NURSE"],                     90),
            s("Report & Follow-up Plan",     6, ["DOCTOR"],                    30, true),
        ],
    },

    // ─── Cardiology ──────────────────────────────────────────────
    {
        name: "ECG", description: "12-lead ECG — recording to interpretation",
        specialty_category: "Cardiology",
        steps: [
            s("Patient Registration",        1, ["RECEPTIONIST"],               5),
            s("ECG Recording",               2, ["NURSE"],                     10),
            s("Cardiologist Interpretation", 3, ["DOCTOR"],                    20, true),
        ],
    },
    {
        name: "Echocardiogram", description: "Transthoracic echo — referral to report",
        specialty_category: "Cardiology",
        steps: [
            s("Referral Verification",       1, ["RECEPTIONIST"],              10),
            s("Patient Preparation",         2, ["NURSE"],                     10),
            s("Echo Acquisition",            3, ["DOCTOR"],                    30),
            s("Report Generation",           4, ["DOCTOR"],                    20, true),
        ],
    },
    {
        name: "Stress Test", description: "Exercise / pharmacological stress test with monitoring",
        specialty_category: "Cardiology",
        steps: [
            s("Pre-test Assessment",         1, ["DOCTOR"],                    30),
            s("Patient Preparation",         2, ["NURSE"],                     15),
            s("Stress Test Execution",       3, ["DOCTOR", "NURSE"],           45),
            s("Recovery Monitoring",         4, ["NURSE"],                     30),
            s("Interpretation & Report",     5, ["DOCTOR"],                    20, true),
        ],
    },

    // ─── Laboratory ──────────────────────────────────────────────
    {
        name: "Blood Work-up", description: "Complete blood work — collection to report release",
        specialty_category: "Laboratory",
        steps: [
            s("Test Requisition Verification", 1, ["LAB_TECHNICIAN"],           5),
            s("Sample Collection",             2, ["NURSE"],                   10),
            s("Sample Processing",             3, ["LAB_TECHNICIAN"],          30),
            s("Analysis",                      4, ["LAB_TECHNICIAN"],          45),
            s("Quality Control Review",        5, ["LAB_TECHNICIAN"],          15),
            s("Report Release",                6, ["LAB_TECHNICIAN"],          10, true),
        ],
    },
    {
        name: "Microbiology Culture", description: "Culture & sensitivity — collection to final report",
        specialty_category: "Laboratory",
        steps: [
            s("Sample Collection",           1, ["NURSE"],                     10),
            s("Culture Setup",               2, ["LAB_TECHNICIAN"],            20),
            s("Incubation",                  3, ["LAB_TECHNICIAN"],          1440),
            s("Colony Identification",       4, ["LAB_TECHNICIAN"],            60),
            s("Sensitivity Testing",         5, ["LAB_TECHNICIAN"],           480),
            s("Report Release",              6, ["LAB_TECHNICIAN"],            15, true),
        ],
    },
    {
        name: "Histopathology", description: "Tissue biopsy processing — specimen to signed report",
        specialty_category: "Laboratory",
        steps: [
            s("Specimen Reception",          1, ["LAB_TECHNICIAN"],            10),
            s("Grossing & Cassette Prep",    2, ["LAB_TECHNICIAN"],            60),
            s("Tissue Processing",           3, ["LAB_TECHNICIAN"],           480),
            s("Staining",                    4, ["LAB_TECHNICIAN"],            60),
            s("Pathologist Review",          5, ["DOCTOR"],                    60),
            s("Report Sign-off",             6, ["DOCTOR"],                    20, true),
        ],
    },

    // ─── Pulmonology ─────────────────────────────────────────────
    {
        name: "Bronchoscopy", description: "Flexible bronchoscopy — assessment to recovery",
        specialty_category: "Pulmonology",
        steps: [
            s("Pre-procedure Assessment",    1, ["DOCTOR"],                    30),
            s("Patient Consent & Prep",      2, ["NURSE"],                     20),
            s("Sedation",                    3, ["DOCTOR", "NURSE"],           15),
            s("Bronchoscopy",                4, ["DOCTOR"],                    30),
            s("Recovery",                    5, ["NURSE"],                     60),
            s("Report & BAL Results",        6, ["DOCTOR"],                    30, true),
        ],
    },
    {
        name: "Spirometry / PFT", description: "Pulmonary function test with reversibility",
        specialty_category: "Pulmonology",
        steps: [
            s("Pre-test Screening",          1, ["NURSE"],                     10),
            s("Spirometry Test",             2, ["NURSE"],                     20),
            s("Reversibility Test",          3, ["NURSE"],                     20),
            s("Interpretation",              4, ["DOCTOR"],                    20, true),
        ],
    },

    // ─── Neurology ───────────────────────────────────────────────
    {
        name: "EEG", description: "Electroencephalogram — electrode placement to report",
        specialty_category: "Neurology",
        steps: [
            s("Patient Preparation",         1, ["NURSE"],                     30),
            s("EEG Recording",               2, ["NURSE"],                     45),
            s("Neurologist Analysis",        3, ["DOCTOR"],                    60),
            s("Report Generation",           4, ["DOCTOR"],                    30, true),
        ],
    },
    {
        name: "Nerve Conduction Study", description: "NCS/EMG — assessment to report",
        specialty_category: "Neurology",
        steps: [
            s("Pre-test Assessment",         1, ["DOCTOR"],                    20),
            s("NCS / EMG Testing",           2, ["DOCTOR"],                    45),
            s("Report Generation",           3, ["DOCTOR"],                    30, true),
        ],
    },

    // ─── Surgery ─────────────────────────────────────────────────
    {
        name: "Pre-op Assessment", description: "Pre-surgical workup — history to clearance",
        specialty_category: "General Surgery",
        steps: [
            s("Medical History Review",      1, ["DOCTOR"],                    30),
            s("Physical Examination",        2, ["DOCTOR"],                    30),
            s("Labs & Investigations",       3, ["LAB_TECHNICIAN"],           120),
            s("Anesthesia Consultation",     4, ["DOCTOR"],                    30),
            s("Consent Documentation",       5, ["NURSE"],                     20),
            s("Pre-op Orders",               6, ["DOCTOR"],                    15),
            s("Surgical Clearance",          7, ["DOCTOR"],                    15, true),
        ],
    },
    {
        name: "Post-op Care", description: "Post-surgical monitoring — recovery to discharge",
        specialty_category: "General Surgery",
        steps: [
            s("Post-op Monitoring",          1, ["NURSE"],                     60),
            s("Pain Management",             2, ["NURSE", "DOCTOR"],           30),
            s("Wound Assessment",            3, ["NURSE"],                     30),
            s("Ambulation",                  4, ["NURSE"],                     30),
            s("Discharge Planning",          5, ["DOCTOR", "NURSE"],           30),
            s("Discharge",                   6, ["NURSE"],                     15, true),
        ],
    },

    // ─── Ophthalmology ───────────────────────────────────────────
    {
        name: "Ophthalmic Exam", description: "Comprehensive eye exam — acuity to prescription",
        specialty_category: "Ophthalmology",
        steps: [
            s("Visual Acuity Test",          1, ["NURSE"],                     10),
            s("Refraction",                  2, ["DOCTOR"],                    15),
            s("Slit Lamp Examination",       3, ["DOCTOR"],                    20),
            s("Fundoscopy",                  4, ["DOCTOR"],                    15),
            s("Prescription & Report",       5, ["DOCTOR"],                    10, true),
        ],
    },

    // ─── Orthopedics ─────────────────────────────────────────────
    {
        name: "Fracture Assessment", description: "Fracture workup — assessment to immobilization",
        specialty_category: "Orthopedics",
        steps: [
            s("Initial Assessment",          1, ["DOCTOR"],                    20),
            s("X-Ray / Imaging",             2, ["LAB_TECHNICIAN"],            20),
            s("Orthopedic Review",           3, ["DOCTOR"],                    30),
            s("Treatment Planning",          4, ["DOCTOR"],                    20),
            s("Cast / Splint Application",   5, ["NURSE", "DOCTOR"],           30, true),
        ],
    },

    // ─── Emergency ───────────────────────────────────────────────
    {
        name: "Trauma Assessment", description: "Primary & secondary survey — triage to disposition",
        specialty_category: "Emergency",
        steps: [
            s("Initial Triage",              1, ["NURSE"],                      5),
            s("Primary Survey (ABCDE)",      2, ["DOCTOR"],                    15),
            s("Secondary Survey",            3, ["DOCTOR"],                    30),
            s("Imaging & Labs",              4, ["LAB_TECHNICIAN"],            60),
            s("Specialist Consultation",     5, ["DOCTOR"],                    30),
            s("Treatment Plan & Disposition",6, ["DOCTOR"],                    20, true),
        ],
    },
    {
        name: "Resuscitation Protocol", description: "Code blue CPR management — alert to post-resus care",
        specialty_category: "Emergency",
        steps: [
            s("Code Team Alert",             1, ["NURSE"],                      2),
            s("CPR Initiation",              2, ["NURSE", "DOCTOR"],            5),
            s("Advanced Life Support",       3, ["DOCTOR"],                    30),
            s("Post-Resuscitation Care",     4, ["NURSE", "DOCTOR"],           60),
            s("Family Notification & Docs",  5, ["NURSE"],                     20, true),
        ],
    },
    {
        name: "Acute Stroke Protocol", description: "FAST assessment — triage to thrombolysis decision",
        specialty_category: "Emergency",
        steps: [
            s("Stroke Alert & Triage",       1, ["NURSE"],                      5),
            s("CT Brain",                    2, ["LAB_TECHNICIAN"],            20),
            s("Neurologist Review",          3, ["DOCTOR"],                    15),
            s("Thrombolysis Decision",       4, ["DOCTOR"],                    10),
            s("Treatment Administration",    5, ["NURSE", "DOCTOR"],           30),
            s("Monitoring & Transfer",       6, ["NURSE"],                     60, true),
        ],
    },
    {
        name: "Sepsis Bundle", description: "Sepsis recognition — cultures, antibiotics, resuscitation",
        specialty_category: "Emergency",
        steps: [
            s("Sepsis Recognition",          1, ["NURSE"],                      5),
            s("Blood Cultures",              2, ["LAB_TECHNICIAN"],            10),
            s("IV Access & Labs",            3, ["NURSE"],                     10),
            s("Antibiotic Administration",   4, ["NURSE"],                     30),
            s("Fluid Resuscitation",         5, ["NURSE", "DOCTOR"],           60),
            s("Vasopressor Decision",        6, ["DOCTOR"],                    15),
            s("ICU Transfer if Needed",      7, ["NURSE"],                     30, true),
        ],
    },

    // ─── ICU / Critical Care ─────────────────────────────────────
    {
        name: "ICU Admission", description: "ICU transfer — handover to care plan setup",
        specialty_category: "ICU",
        steps: [
            s("Pre-transfer Assessment",     1, ["DOCTOR"],                    20),
            s("ICU Bed Preparation",         2, ["NURSE"],                     15),
            s("Transfer & Handover",         3, ["NURSE", "DOCTOR"],           30),
            s("Initial ICU Assessment",      4, ["DOCTOR"],                    30),
            s("Lines & Monitoring Setup",    5, ["NURSE"],                     30),
            s("ICU Orders & Care Plan",      6, ["DOCTOR"],                    20, true),
        ],
    },
    {
        name: "Ventilator Management", description: "Intubation to extubation — full weaning protocol",
        specialty_category: "ICU",
        steps: [
            s("Intubation Assessment",       1, ["DOCTOR"],                    15),
            s("Intubation & Confirmation",   2, ["DOCTOR", "NURSE"],           20),
            s("Initial Ventilator Settings", 3, ["DOCTOR"],                    10),
            s("Daily Weaning Assessment",    4, ["DOCTOR", "NURSE"],           30),
            s("Spontaneous Breathing Trial", 5, ["NURSE", "DOCTOR"],           60),
            s("Extubation",                  6, ["DOCTOR", "NURSE"],           15, true),
        ],
    },
    {
        name: "Sedation & Analgesia Protocol", description: "ICU pain & sedation — CPOT/RASS assessment to vacation",
        specialty_category: "ICU",
        steps: [
            s("Pain & Sedation Assessment",  1, ["NURSE"],                     15),
            s("Sedation Target Setting",     2, ["DOCTOR"],                    10),
            s("Medication Administration",   3, ["NURSE"],                     10),
            s("Monitoring & Titration",      4, ["NURSE"],                     30),
            s("Daily Sedation Vacation",     5, ["NURSE", "DOCTOR"],           60, true),
        ],
    },
    {
        name: "Central Line Insertion", description: "CVC insertion — consent to CXR confirmation",
        specialty_category: "ICU",
        steps: [
            s("Consent & Site Selection",    1, ["DOCTOR"],                    10),
            s("Sterile Setup",               2, ["NURSE"],                     15),
            s("Central Line Insertion",      3, ["DOCTOR"],                    20),
            s("CXR Confirmation",            4, ["LAB_TECHNICIAN"],            20),
            s("Documentation & Dressing",    5, ["NURSE"],                     10, true),
        ],
    },
    {
        name: "Daily ICU Rounding", description: "Structured multidisciplinary daily ICU rounds",
        specialty_category: "ICU",
        steps: [
            s("Nursing Assessment Review",   1, ["NURSE"],                     30),
            s("Physician Rounds",            2, ["DOCTOR"],                    45),
            s("Medication Review",           3, ["DOCTOR", "PHARMACIST"],      20),
            s("Care Plan Update",            4, ["DOCTOR"],                    15),
            s("Family Communication",        5, ["DOCTOR", "NURSE"],           15, true),
        ],
    },

    // ─── Pharmacy ────────────────────────────────────────────────
    {
        name: "Prescription Review & Dispensing", description: "Prescription receipt to patient counseling",
        specialty_category: "Pharmacy",
        steps: [
            s("Prescription Receipt",        1, ["PHARMACIST"],                 5),
            s("Clinical Review",             2, ["PHARMACIST"],                15),
            s("Drug Interaction Check",      3, ["PHARMACIST"],                10),
            s("Dispensing",                  4, ["PHARMACIST"],                15),
            s("Patient Counseling",          5, ["PHARMACIST"],                10, true),
        ],
    },
    {
        name: "IV Preparation", description: "Clean room IV compounding — validation to dispatch",
        specialty_category: "Pharmacy",
        steps: [
            s("Prescription Validation",     1, ["PHARMACIST"],                10),
            s("Clean Room Prep",             2, ["PHARMACIST"],                15),
            s("IV Compounding",              3, ["PHARMACIST"],                30),
            s("Quality Check",               4, ["PHARMACIST"],                10),
            s("Labeling & Dispatch",         5, ["PHARMACIST"],                10, true),
        ],
    },
    {
        name: "Discharge Medication Counseling", description: "Medication reconciliation to documented discharge pack",
        specialty_category: "Pharmacy",
        steps: [
            s("Medication Reconciliation",   1, ["PHARMACIST"],                20),
            s("Patient Education",           2, ["PHARMACIST"],                20),
            s("Discharge Pack Preparation",  3, ["PHARMACIST"],                15),
            s("Documentation",               4, ["PHARMACIST"],                10, true),
        ],
    },

    // ─── Obstetrics & Gynecology ─────────────────────────────────
    {
        name: "Antenatal Visit", description: "Routine antenatal check — vitals to next visit planning",
        specialty_category: "Obstetrics & Gynecology",
        steps: [
            s("Weight & BP Check",           1, ["NURSE"],                     10),
            s("Fundal Height Measurement",   2, ["NURSE"],                     10),
            s("Fetal Heart Rate",            3, ["NURSE"],                      5),
            s("Obstetric Review",            4, ["DOCTOR"],                    20),
            s("Investigations if Needed",    5, ["LAB_TECHNICIAN"],            30),
            s("Next Visit Planning",         6, ["DOCTOR", "NURSE"],           10, true),
        ],
    },
    {
        name: "Labor & Delivery Management", description: "Admission to immediate postnatal care",
        specialty_category: "Obstetrics & Gynecology",
        steps: [
            s("Admission Assessment",        1, ["NURSE"],                     20),
            s("CTG Monitoring",              2, ["NURSE"],                     30),
            s("OB Assessment",               3, ["DOCTOR"],                    20),
            s("Active Labor Management",     4, ["NURSE", "DOCTOR"],          240),
            s("Delivery",                    5, ["DOCTOR", "NURSE"],           30),
            s("Immediate Postnatal Care",    6, ["NURSE"],                     60, true),
        ],
    },
    {
        name: "Postnatal Care", description: "Mother & newborn assessment — immunizations to discharge",
        specialty_category: "Obstetrics & Gynecology",
        steps: [
            s("Mother Assessment",           1, ["NURSE"],                     20),
            s("Newborn Assessment",          2, ["NURSE", "DOCTOR"],           30),
            s("Breastfeeding Support",       3, ["NURSE"],                     20),
            s("Immunizations",               4, ["NURSE"],                     15),
            s("Discharge Planning",          5, ["DOCTOR", "NURSE"],           20, true),
        ],
    },
    {
        name: "Gynecological Exam", description: "Comprehensive gynecological consultation",
        specialty_category: "Obstetrics & Gynecology",
        steps: [
            s("History Taking",              1, ["DOCTOR"],                    20),
            s("Physical Examination",        2, ["DOCTOR"],                    20),
            s("Investigations if Needed",    3, ["LAB_TECHNICIAN"],            30),
            s("Consultation & Plan",         4, ["DOCTOR"],                    15, true),
        ],
    },

    // ─── Pediatrics ──────────────────────────────────────────────
    {
        name: "Pediatric Assessment", description: "Child assessment — triage to treatment plan",
        specialty_category: "Pediatrics",
        steps: [
            s("Triage & Vitals",             1, ["NURSE"],                     10),
            s("Weight & Growth Measurement", 2, ["NURSE"],                     10),
            s("Pediatric Examination",       3, ["DOCTOR"],                    20),
            s("Investigations if Needed",    4, ["LAB_TECHNICIAN"],            30),
            s("Diagnosis & Treatment Plan",  5, ["DOCTOR"],                    15, true),
        ],
    },
    {
        name: "Vaccination Protocol", description: "Vaccine administration — registration to observation",
        specialty_category: "Pediatrics",
        steps: [
            s("Registration & Consent",      1, ["RECEPTIONIST"],              10),
            s("Pre-vaccination Assessment",  2, ["NURSE"],                     10),
            s("Vaccine Preparation",         3, ["NURSE"],                      5),
            s("Vaccine Administration",      4, ["NURSE"],                     10),
            s("Post-vaccination Monitoring", 5, ["NURSE"],                     15, true),
        ],
    },
    {
        name: "Neonatal Assessment", description: "Newborn evaluation — delivery room to care plan",
        specialty_category: "Pediatrics",
        steps: [
            s("Delivery Room Assessment",    1, ["DOCTOR", "NURSE"],           15),
            s("APGAR Scoring",               2, ["NURSE"],                      5),
            s("Initial Examination",         3, ["DOCTOR"],                    20),
            s("Investigations",              4, ["LAB_TECHNICIAN"],            30),
            s("Care Plan",                   5, ["DOCTOR"],                    15, true),
        ],
    },

    // ─── Oncology ────────────────────────────────────────────────
    {
        name: "Chemotherapy Protocol", description: "Pre-chemo labs to post-chemo monitoring",
        specialty_category: "Oncology",
        steps: [
            s("Protocol Verification",       1, ["DOCTOR"],                    20),
            s("Pre-chemo Labs",              2, ["LAB_TECHNICIAN"],            60),
            s("Pharmacist Prep Review",      3, ["PHARMACIST"],                20),
            s("IV Access & Premedication",   4, ["NURSE"],                     20),
            s("Chemotherapy Administration", 5, ["NURSE"],                    120),
            s("Post-chemo Monitoring",       6, ["NURSE"],                     60, true),
        ],
    },
    {
        name: "Radiation Therapy Planning", description: "Simulation to first treatment session",
        specialty_category: "Oncology",
        steps: [
            s("Simulation CT",               1, ["LAB_TECHNICIAN"],            60),
            s("Radiation Planning",          2, ["DOCTOR"],                   120),
            s("Plan Verification",           3, ["DOCTOR"],                    30),
            s("Patient Education",           4, ["NURSE"],                     20),
            s("First Treatment Session",     5, ["LAB_TECHNICIAN", "DOCTOR"],  30, true),
        ],
    },
    {
        name: "Oncology Consult", description: "Tumor board consultation — history to treatment plan",
        specialty_category: "Oncology",
        steps: [
            s("History & Records Review",    1, ["DOCTOR"],                    30),
            s("Physical Examination",        2, ["DOCTOR"],                    20),
            s("Tumor Board Discussion",      3, ["DOCTOR"],                    60),
            s("Treatment Plan Discussion",   4, ["DOCTOR"],                    30),
            s("Patient Counseling",          5, ["DOCTOR", "NURSE"],           20, true),
        ],
    },

    // ─── Psychiatry ──────────────────────────────────────────────
    {
        name: "Psychiatric Assessment", description: "Comprehensive psychiatric evaluation — screening to treatment plan",
        specialty_category: "Psychiatry",
        steps: [
            s("Initial Screening",           1, ["NURSE"],                     20),
            s("Psychiatric Evaluation",      2, ["DOCTOR"],                    60),
            s("Risk Assessment",             3, ["DOCTOR"],                    20),
            s("Diagnosis & Formulation",     4, ["DOCTOR"],                    20),
            s("Treatment Plan",              5, ["DOCTOR"],                    20, true),
        ],
    },
    {
        name: "Crisis Intervention", description: "Mental health crisis — safety assessment to disposition",
        specialty_category: "Psychiatry",
        steps: [
            s("Safety Assessment",           1, ["NURSE", "DOCTOR"],           15),
            s("De-escalation",               2, ["NURSE"],                     30),
            s("Psychiatric Evaluation",      3, ["DOCTOR"],                    30),
            s("Treatment Decision",          4, ["DOCTOR"],                    20),
            s("Disposition Planning",        5, ["DOCTOR", "NURSE"],           20, true),
        ],
    },
    {
        name: "Therapy Session", description: "Individual psychotherapy session with progress documentation",
        specialty_category: "Psychiatry",
        steps: [
            s("Check-in & Review",           1, ["DOCTOR"],                    10),
            s("Therapy",                     2, ["DOCTOR"],                    45),
            s("Progress Note",               3, ["DOCTOR"],                    10, true),
        ],
    },

    // ─── Dermatology ─────────────────────────────────────────────
    {
        name: "Skin Biopsy", description: "Skin lesion biopsy — prep to wound care instructions",
        specialty_category: "Dermatology",
        steps: [
            s("Consent & Site Prep",         1, ["DOCTOR"],                    10),
            s("Local Anesthesia",            2, ["DOCTOR"],                     5),
            s("Biopsy Procedure",            3, ["DOCTOR"],                    15),
            s("Specimen Handling",           4, ["LAB_TECHNICIAN"],            10),
            s("Wound Care Instructions",     5, ["NURSE"],                     10, true),
        ],
    },
    {
        name: "Phototherapy", description: "UV phototherapy — dose calculation to post-treatment assessment",
        specialty_category: "Dermatology",
        steps: [
            s("Patient Assessment",          1, ["DOCTOR"],                    15),
            s("UV Dose Calculation",         2, ["DOCTOR"],                    10),
            s("Phototherapy Session",        3, ["NURSE"],                     20),
            s("Post-treatment Assessment",   4, ["NURSE"],                     10, true),
        ],
    },

    // ─── Urology ─────────────────────────────────────────────────
    {
        name: "Cystoscopy", description: "Flexible/rigid cystoscopy — assessment to recovery",
        specialty_category: "Urology",
        steps: [
            s("Pre-procedure Assessment",    1, ["DOCTOR"],                    20),
            s("Patient Consent & Prep",      2, ["NURSE"],                     15),
            s("Local / General Anesthesia",  3, ["DOCTOR", "NURSE"],           15),
            s("Cystoscopy Procedure",        4, ["DOCTOR"],                    20),
            s("Recovery",                    5, ["NURSE"],                     30),
            s("Report & Instructions",       6, ["DOCTOR"],                    15, true),
        ],
    },
    {
        name: "TURP Pre-op", description: "Pre-operative workup for transurethral resection of prostate",
        specialty_category: "Urology",
        steps: [
            s("Urological Assessment",       1, ["DOCTOR"],                    30),
            s("Urodynamics",                 2, ["LAB_TECHNICIAN"],            60),
            s("Anesthesia Consult",          3, ["DOCTOR"],                    30),
            s("Consent & Prep",              4, ["NURSE"],                     20),
            s("Pre-op Orders",               5, ["DOCTOR"],                    15, true),
        ],
    },

    // ─── Endocrinology ───────────────────────────────────────────
    {
        name: "Diabetes Management", description: "Glycemic review — HbA1c to education and goal setting",
        specialty_category: "Endocrinology",
        steps: [
            s("HbA1c & Lab Review",          1, ["LAB_TECHNICIAN"],            30),
            s("Glycemic Assessment",         2, ["DOCTOR"],                    20),
            s("Medication Review",           3, ["DOCTOR"],                    20),
            s("Foot & Eye Check",            4, ["DOCTOR"],                    15),
            s("Education & Goal Setting",    5, ["NURSE"],                     20, true),
        ],
    },
    {
        name: "Thyroid Function Workup", description: "Symptom assessment — TFT draw to ultrasound and plan",
        specialty_category: "Endocrinology",
        steps: [
            s("Symptom Assessment",          1, ["DOCTOR"],                    20),
            s("TFT Blood Draw",              2, ["NURSE", "LAB_TECHNICIAN"],   10),
            s("Thyroid Ultrasound",          3, ["LAB_TECHNICIAN"],            20),
            s("Results Review & Plan",       4, ["DOCTOR"],                    15, true),
        ],
    },

    // ─── Nephrology ──────────────────────────────────────────────
    {
        name: "Dialysis Session", description: "Hemodialysis session — pre-assessment to post-dialysis review",
        specialty_category: "Nephrology",
        steps: [
            s("Pre-dialysis Assessment",     1, ["NURSE"],                     15),
            s("Vascular Access",             2, ["NURSE"],                     20),
            s("Dialysis Initiation",         3, ["NURSE"],                     15),
            s("Session Monitoring",          4, ["NURSE"],                    240),
            s("Post-dialysis Assessment",    5, ["NURSE"],                     30, true),
        ],
    },
    {
        name: "Renal Biopsy", description: "Percutaneous renal biopsy — imaging-guided to specimen processing",
        specialty_category: "Nephrology",
        steps: [
            s("Pre-biopsy Assessment",       1, ["DOCTOR"],                    20),
            s("Imaging Guidance Prep",       2, ["LAB_TECHNICIAN"],            15),
            s("Biopsy Procedure",            3, ["DOCTOR"],                    20),
            s("Post-biopsy Monitoring",      4, ["NURSE"],                    120),
            s("Specimen Processing",         5, ["LAB_TECHNICIAN"],            10, true),
        ],
    },

    // ─── ENT ─────────────────────────────────────────────────────
    {
        name: "Audiometry", description: "Pure-tone audiogram and tympanometry — history to report",
        specialty_category: "ENT",
        steps: [
            s("Patient History",             1, ["DOCTOR"],                    15),
            s("Audiogram Recording",         2, ["LAB_TECHNICIAN"],            30),
            s("Tympanometry",                3, ["LAB_TECHNICIAN"],            15),
            s("Interpretation & Report",     4, ["DOCTOR"],                    20, true),
        ],
    },
    {
        name: "Endoscopic Sinus Procedure", description: "FESS — pre-op assessment to post-op instructions",
        specialty_category: "ENT",
        steps: [
            s("Pre-procedure Assessment",    1, ["DOCTOR"],                    20),
            s("Consent & Prep",              2, ["NURSE"],                     15),
            s("Anesthesia",                  3, ["DOCTOR", "NURSE"],           15),
            s("Endoscopic Procedure",        4, ["DOCTOR"],                    30),
            s("Recovery",                    5, ["NURSE"],                     30),
            s("Post-op Instructions",        6, ["DOCTOR", "NURSE"],           15, true),
        ],
    },
]

export async function POST() {
    const supabase = await createRouteClient()
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

    const { data: profile } = await supabase
        .from("profiles")
        .select("hospital_id, role")
        .eq("id", session.user.id)
        .single()

    if (!profile) return NextResponse.json({ error: "Profile not found" }, { status: 400 })
    if (!["SUPER_ADMIN", "HOSPITAL_ADMIN"].includes(profile.role)) {
        return NextResponse.json({ error: "Admin access required" }, { status: 403 })
    }

    const results: { name: string; id?: string; skipped?: boolean; error?: string }[] = []

    for (const template of PROCEDURE_TEMPLATES) {
        const { steps, specialty_category, ...defData } = template

        const { data: existing } = await supabase
            .from("workflow_definitions")
            .select("id")
            .eq("hospital_id", profile.hospital_id)
            .eq("name", defData.name)
            .maybeSingle()

        if (existing) { results.push({ name: defData.name, id: existing.id, skipped: true }); continue }

        const { data: def, error: defError } = await supabase
            .from("workflow_definitions")
            .insert({
                hospital_id: profile.hospital_id,
                name: defData.name,
                description: `[${specialty_category}] ${defData.description}`,
                workflow_type: "clinical",
                entity_type: "patient",
                trigger_roles: ["DOCTOR", "NURSE", "RECEPTIONIST"],
                is_active: true,
                version: 1,
                created_by: session.user.id,
                canvas_data: { nodes: [], edges: [] },
                steps: [],
            })
            .select()
            .single()

        if (defError || !def) { results.push({ name: defData.name, error: defError?.message }); continue }

        const stepInserts = steps.map(step => ({
            definition_id: def.id,
            hospital_id: profile.hospital_id,
            step_order: step.step_order,
            name: step.name,
            node_type: step.node_type,
            assigned_roles: step.assigned_roles,
            sla_minutes: step.sla_minutes,
            conditions: {},
            required_fields: [],
            position: { x: step.step_order * 220, y: 200 },
        }))

        const { error: stepsError } = await supabase
            .from("workflow_step_templates")
            .insert(stepInserts)

        if (stepsError) {
            results.push({ name: defData.name, id: def.id, error: stepsError.message })
        } else {
            results.push({ name: defData.name, id: def.id })
        }
    }

    const created = results.filter(r => r.id && !r.skipped && !r.error).length
    const skipped = results.filter(r => r.skipped).length
    const errors  = results.filter(r => r.error).length

    return NextResponse.json({ created, skipped, errors, results })
}
