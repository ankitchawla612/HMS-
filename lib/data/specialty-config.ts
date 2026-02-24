import {
    Heart, Baby, Brain, Bone, Stethoscope, Target, Scissors, Siren,
    Wind, Droplets, Gauge, Eye, Ear, BrainCircuit, HeartPulse,
    ShieldCheck, CircleDot, Sun, Monitor, Activity as ActivityIcon
} from "lucide-react";

export interface WidgetConfig {
    id: string;
    type: 'stat' | 'chart' | 'list' | 'alert' | 'custom';
    title: string;
    component?: string; // Key for WidgetRegistry
    gridSpan?: number; // 1-4
    props?: Record<string, any>;
}

export interface SpecialtyConfig {
    id: string;
    label: string;
    icon: any;
    themeColor: string;
    layout: WidgetConfig[];
}

export const SPECIALTY_CONFIG: Record<string, SpecialtyConfig> = {
    'Cardiology': {
        id: 'cardiology',
        label: 'Cardiology',
        icon: Heart,
        themeColor: 'rose',
        layout: [
            { id: 'cath-lab', type: 'custom', title: 'Cardiac Cath Lab', gridSpan: 2, component: 'CardiacCathLab' },
            { id: 'ecg-review', type: 'list', title: 'Pending ECG Reviews', gridSpan: 2, component: 'ECGQueue' },
            { id: 'troponin', type: 'alert', title: 'Elevated Troponin Alerts', gridSpan: 4, component: 'CriticalLabs' }
        ]
    },
    'Pediatrics': {
        id: 'pediatrics',
        label: 'Pediatrics',
        icon: Baby,
        themeColor: 'sky',
        layout: [
            { id: 'vaccinations', type: 'list', title: 'Vaccinations Due', gridSpan: 2, component: 'VaccinationList' },
            { id: 'growth-outliers', type: 'list', title: 'Growth Chart Outliers', gridSpan: 2, component: 'GrowthOutliers' },
            { id: 'neonatal', type: 'list', title: 'NICU Board', gridSpan: 4, component: 'NeonatalBoard' }
        ]
    },
    'Neurology': {
        id: 'neurology',
        label: 'Neurology',
        icon: Brain,
        themeColor: 'violet',
        layout: [
            { id: 'stroke-alert', type: 'alert', title: 'Active Stroke Codes', gridSpan: 4, component: 'StrokeAlert' },
            { id: 'eeg-monitoring', type: 'list', title: 'Long-term EEG Monitoring', gridSpan: 2, component: 'EEGMonitor' },
            { id: 'seizure-log', type: 'list', title: 'Seizure Log', gridSpan: 2, component: 'SeizureLog' }
        ]
    },
    'Orthopedics': {
        id: 'orthopedics',
        label: 'Orthopedics',
        icon: Bone,
        themeColor: 'amber',
        layout: [
            { id: 'or-schedule', type: 'list', title: 'OR Schedule', gridSpan: 2, component: 'ORSchedule' },
            { id: 'post-op', type: 'list', title: 'Post-Op Rounds', gridSpan: 2, component: 'PostOpRounds' },
            { id: 'fracture-registry', type: 'chart', title: 'Fracture Registry', gridSpan: 4, component: 'FractureRegistry' }
        ]
    },
    'Oncology': {
        id: 'oncology',
        label: 'Oncology',
        icon: Target,
        themeColor: 'emerald',
        layout: [
            { id: 'chemo-schedule', type: 'list', title: 'Chemo Schedule', gridSpan: 2, component: 'ChemoSchedule' },
            { id: 'tumor-board', type: 'list', title: 'Tumor Board', gridSpan: 2, component: 'TumorBoard' },
            { id: 'regimen-tracker', type: 'chart', title: 'Regimen Tracker', gridSpan: 4, component: 'RegimenTracker' }
        ]
    },
    'Surgery': {
        id: 'surgery',
        label: 'General Surgery',
        icon: Scissors,
        themeColor: 'blue',
        layout: [
            { id: 'or-board', type: 'list', title: 'OR Board', gridSpan: 2, component: 'ORBoard' },
            { id: 'surgical-safety', type: 'list', title: 'Surgical Safety Checklist', gridSpan: 2, component: 'SurgicalSafety' },
            { id: 'post-op-care', type: 'list', title: 'Post-Op Care', gridSpan: 4, component: 'PostOpCare' }
        ]
    },
    'Emergency': {
        id: 'emergency',
        label: 'Emergency Medicine',
        icon: Siren,
        themeColor: 'red',
        layout: [
            { id: 'trauma-bay', type: 'alert', title: 'Trauma Bay', gridSpan: 4, component: 'TraumaBay' },
            { id: 'triage-queue', type: 'list', title: 'Triage Queue', gridSpan: 2, component: 'TriageQueue' },
            { id: 'fast-track', type: 'list', title: 'Fast Track', gridSpan: 2, component: 'FastTrack' }
        ]
    },
    'Internal Medicine': {
        id: 'internal_medicine',
        label: 'Internal Medicine',
        icon: Stethoscope,
        themeColor: 'slate',
        layout: [
            { id: 'diagnostic-workup', type: 'list', title: 'Diagnostic Workup', gridSpan: 2, component: 'DiagnosticWorkup' },
            { id: 'discharge-queue', type: 'list', title: 'Discharge Queue', gridSpan: 2, component: 'DischargeQueue' },
            { id: 'clinical-trials', type: 'chart', title: 'Clinical Trials', gridSpan: 4, component: 'ClinicalTrials' }
        ]
    },
    'Gastroenterology': {
        id: 'gastroenterology',
        label: 'Gastroenterology',
        icon: ActivityIcon,
        themeColor: 'orange',
        layout: [
            { id: 'endoscopy-schedule', type: 'list', title: 'Endoscopy Schedule', gridSpan: 2, component: 'EndoscopySchedule' },
            { id: 'prep-status', type: 'chart', title: 'Bowel Prep Status', gridSpan: 2, component: 'PrepStatus' },
            { id: 'gastro-biopsy', type: 'list', title: 'Biopsy Tracker', gridSpan: 4, component: 'GastroBiopsyTracker' }
        ]
    },
    'Pulmonology': {
        id: 'pulmonology',
        label: 'Pulmonology',
        icon: Wind,
        themeColor: 'cyan',
        layout: [
            { id: 'pft-queue', type: 'list', title: 'PFT Queue', gridSpan: 2, component: 'PFTQueue' },
            { id: 'ventilator-board', type: 'alert', title: 'Ventilator Board', gridSpan: 4, component: 'VentilatorBoard' },
            { id: 'oxygen-therapy', type: 'list', title: 'Oxygen Therapy', gridSpan: 2, component: 'OxygenTherapy' }
        ]
    },
    'Nephrology': {
        id: 'nephrology',
        label: 'Nephrology',
        icon: Droplets,
        themeColor: 'teal',
        layout: [
            { id: 'dialysis-session', type: 'list', title: 'Dialysis Sessions', gridSpan: 2, component: 'DialysisSession' },
            { id: 'fluid-balance', type: 'chart', title: 'Fluid Balance', gridSpan: 2, component: 'FluidBalance' },
            { id: 'transplant-list', type: 'list', title: 'Transplant Waitlist', gridSpan: 4, component: 'TransplantList' }
        ]
    },
    'Endocrinology': {
        id: 'endocrinology',
        label: 'Endocrinology',
        icon: Gauge,
        themeColor: 'lime',
        layout: [
            { id: 'diabetes-registry', type: 'list', title: 'Diabetes Registry', gridSpan: 2, component: 'DiabetesRegistry' },
            { id: 'thyroid-clinic', type: 'list', title: 'Thyroid Clinic', gridSpan: 2, component: 'ThyroidClinic' },
            { id: 'insulin-pump', type: 'chart', title: 'Insulin Pump Management', gridSpan: 4, component: 'InsulinPump' }
        ]
    },
    'Ophthalmology': {
        id: 'ophthalmology',
        label: 'Ophthalmology',
        icon: Eye,
        themeColor: 'blue',
        layout: [
            { id: 'ophtho-surgery', type: 'list', title: 'Surgery Queue', gridSpan: 2, component: 'OphthoSurgeryQueue' },
            { id: 'visual-acuity', type: 'list', title: 'Visual Acuity', gridSpan: 2, component: 'VisualAcuity' }
        ]
    },
    'ENT': {
        id: 'ent',
        label: 'ENT',
        icon: Ear,
        themeColor: 'purple',
        layout: [
            { id: 'audiogram-queue', type: 'list', title: 'Audiogram Queue', gridSpan: 2, component: 'AudiogramQueue' },
            { id: 'ent-surgery', type: 'list', title: 'ENT Surgery Schedule', gridSpan: 2, component: 'ENTSurgery' }
        ]
    },
    'Psychiatry': {
        id: 'psychiatry',
        label: 'Psychiatry',
        icon: BrainCircuit,
        themeColor: 'violet',
        layout: [
            { id: 'risk-assessment', type: 'list', title: 'Risk Assessment', gridSpan: 2, component: 'RiskAssessment' },
            { id: 'therapy-schedule', type: 'list', title: 'Therapy Schedule', gridSpan: 2, component: 'TherapySchedule' },
            { id: 'med-review', type: 'list', title: 'Medication Review', gridSpan: 4, component: 'MedReview' }
        ]
    },
    'Obstetrics': {
        id: 'obstetrics',
        label: 'Obstetrics',
        icon: HeartPulse,
        themeColor: 'pink',
        layout: [
            { id: 'labor-board', type: 'list', title: 'Labor Board', gridSpan: 2, component: 'LaborBoard' },
            { id: 'fetal-monitor', type: 'list', title: 'Fetal Monitoring', gridSpan: 2, component: 'FetalMonitor' },
            { id: 'post-partum', type: 'list', title: 'Post-Partum', gridSpan: 4, component: 'PostPartum' }
        ]
    },
    'Gynecology': {
        id: 'gynecology',
        label: 'Gynecology',
        icon: ShieldCheck,
        themeColor: 'rose',
        layout: [
            { id: 'clinic-schedule', type: 'list', title: 'Clinic Schedule', gridSpan: 2, component: 'ClinicSchedule' },
            { id: 'screening-tracker', type: 'chart', title: 'Screening Compliance', gridSpan: 2, component: 'ScreeningTracker' }
        ]
    },
    'Urology': {
        id: 'urology',
        label: 'Urology',
        icon: CircleDot,
        themeColor: 'cyan',
        layout: [
            { id: 'uro-procedure-queue', type: 'list', title: 'Procedure Queue', gridSpan: 2, component: 'UROProcedureQueue' },
            { id: 'stone-registry', type: 'list', title: 'Stone Registry', gridSpan: 2, component: 'StoneRegistry' }
        ]
    },
    'Dermatology': {
        id: 'dermatology',
        label: 'Dermatology',
        icon: Sun,
        themeColor: 'amber',
        layout: [
            { id: 'derm-biopsy', type: 'list', title: 'Biopsy Queue', gridSpan: 2, component: 'DermBiopsyQueue' },
            { id: 'phototherapy', type: 'chart', title: 'Phototherapy', gridSpan: 2, component: 'PhotoTherapy' }
        ]
    },
    'Radiology': {
        id: 'radiology',
        label: 'Radiology',
        icon: Monitor,
        themeColor: 'indigo',
        layout: [
            { id: 'pacs-worklist', type: 'list', title: 'PACS Worklist', gridSpan: 2, component: 'PACSWorklist' },
            { id: 'reporting-queue', type: 'list', title: 'Reporting Queue', gridSpan: 2, component: 'ReportingQueue' },
            { id: 'critical-findings', type: 'alert', title: 'Critical Findings', gridSpan: 4, component: 'CriticalFindings' }
        ]
    },
    'General': {
        id: 'general',
        label: 'General Practice',
        icon: Stethoscope,
        themeColor: 'slate',
        layout: [
            { id: 'rounds', type: 'list', title: 'Ward Rounds', gridSpan: 4 }
        ]
    }
};

export const getSpecialtyConfig = (specialty: string): SpecialtyConfig => {
    return SPECIALTY_CONFIG[specialty] || SPECIALTY_CONFIG['General'];
};
