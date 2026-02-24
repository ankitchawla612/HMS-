"use client"

import { useState, useMemo } from "react"
import { useAuth } from "@/context/AuthContext"
import { useScopedData } from "@/hooks/useScopedData"
type Patient = { id: string; name: string; age?: number; gender?: string;[key: string]: any }
import { Calendar, Users, FlaskConical, Clock, ArrowUpRight, Activity } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { StatsCard } from "@/components/ui/StatsCard"
import { EmptyState } from "@/components/ui/EmptyState"
import { getSpecialtyConfig, WidgetConfig } from "@/lib/data/specialty-config"
import { PrescriptionModal } from "@/components/doctors/PrescriptionModal"
import { LabOrderModal } from "@/components/doctors/LabOrderModal"
import { ImagingOrderModal } from "@/components/doctors/ImagingOrderModal"
import { DischargeModal } from "@/components/doctors/DischargeModal"
// Specialty Widgets (Lazy Loaded)
import dynamic from "next/dynamic"

// Cardiology
const ECGQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/CardiologyWidgets").then(mod => mod.ECGQueueWidget), { ssr: false })
const CriticalLabsWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/CardiologyWidgets").then(mod => mod.CriticalLabsWidget), { ssr: false })
const CardiacCathLabWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/CardiologyWidgets").then(mod => mod.CardiacCathLabWidget), { ssr: false })

// Pediatrics
const VaccinationTrackerWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PediatricsWidgets").then(mod => mod.VaccinationTrackerWidget), { ssr: false })
const GrowthOutliersWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PediatricsWidgets").then(mod => mod.GrowthOutliersWidget), { ssr: false })
const NeonatalBoardWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PediatricsWidgets").then(mod => mod.NeonatalBoardWidget), { ssr: false })

// Neurology
const StrokeAlertWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/NeurologyWidgets").then(mod => mod.StrokeAlertWidget), { ssr: false })
const EEGMonitorWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/NeurologyWidgets").then(mod => mod.EEGMonitorWidget), { ssr: false })
const SeizureLogWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/NeurologyWidgets").then(mod => mod.SeizureLogWidget), { ssr: false })

// Orthopedics
const ORScheduleWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/OrthopedicsWidgets").then(mod => mod.ORScheduleWidget), { ssr: false })
const PostOpRoundsWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/OrthopedicsWidgets").then(mod => mod.PostOpRoundsWidget), { ssr: false })
const FractureRegistryWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/OrthopedicsWidgets").then(mod => mod.FractureRegistryWidget), { ssr: false })

// Oncology
const ChemoScheduleWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/OncologyWidgets").then(mod => mod.ChemoScheduleWidget), { ssr: false })
const TumorBoardWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/OncologyWidgets").then(mod => mod.TumorBoardWidget), { ssr: false })
const RegimenTrackerWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/OncologyWidgets").then(mod => mod.RegimenTrackerWidget), { ssr: false })

// Surgery
const ORBoardWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/SurgeryWidgets").then(mod => mod.ORBoardWidget), { ssr: false })
const SurgicalSafetyWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/SurgeryWidgets").then(mod => mod.SurgicalSafetyWidget), { ssr: false })
const PostOpCareWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/SurgeryWidgets").then(mod => mod.PostOpCareWidget), { ssr: false })

// Emergency
const TriageQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/EmergencyWidgets").then(mod => mod.TriageQueueWidget), { ssr: false })
const TraumaBayWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/EmergencyWidgets").then(mod => mod.TraumaBayWidget), { ssr: false })
const FastTrackWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/EmergencyWidgets").then(mod => mod.FastTrackWidget), { ssr: false })

// Internal Medicine
const DiagnosticWorkupWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/InternalMedicineWidgets").then(mod => mod.DiagnosticWorkupWidget), { ssr: false })
const DischargeQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/InternalMedicineWidgets").then(mod => mod.DischargeQueueWidget), { ssr: false })
const ClinicalTrialsWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/InternalMedicineWidgets").then(mod => mod.ClinicalTrialsWidget), { ssr: false })

// Gastroenterology
const EndoscopyScheduleWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/GastroWidgets").then(mod => mod.EndoscopyScheduleWidget), { ssr: false })
const PrepStatusWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/GastroWidgets").then(mod => mod.PrepStatusWidget), { ssr: false })
const GastroBiopsyTrackerWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/GastroWidgets").then(mod => mod.BiopsyTrackerWidget), { ssr: false })

// Pulmonology
const PFTQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PulmonologyWidgets").then(mod => mod.PFTQueueWidget), { ssr: false })
const VentilatorBoardWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PulmonologyWidgets").then(mod => mod.VentilatorBoardWidget), { ssr: false })
const OxygenTherapyWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PulmonologyWidgets").then(mod => mod.OxygenTherapyWidget), { ssr: false })

// Nephrology
const DialysisSessionWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/NephrologyWidgets").then(mod => mod.DialysisSessionWidget), { ssr: false })
const FluidBalanceWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/NephrologyWidgets").then(mod => mod.FluidBalanceWidget), { ssr: false })
const TransplantListWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/NephrologyWidgets").then(mod => mod.TransplantListWidget), { ssr: false })

// Endocrinology
const DiabetesRegistryWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/EndocrinologyWidgets").then(mod => mod.DiabetesRegistryWidget), { ssr: false })
const ThyroidClinicWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/EndocrinologyWidgets").then(mod => mod.ThyroidClinicWidget), { ssr: false })
const InsulinPumpWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/EndocrinologyWidgets").then(mod => mod.InsulinPumpWidget), { ssr: false })

// Ophthalmology
const OphthoSurgeryQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/OphthalmologyWidgets").then(mod => mod.OphthoSurgeryQueueWidget), { ssr: false })
const VisualAcuityWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/OphthalmologyWidgets").then(mod => mod.VisualAcuityWidget), { ssr: false })

// ENT
const AudiogramQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/ENTWidgets").then(mod => mod.AudiogramQueueWidget), { ssr: false })
const ENTSurgeryScheduleWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/ENTWidgets").then(mod => mod.ENTSurgeryScheduleWidget), { ssr: false })

// Psychiatry
const RiskAssessmentWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PsychiatryWidgets").then(mod => mod.RiskAssessmentWidget), { ssr: false })
const TherapyScheduleWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PsychiatryWidgets").then(mod => mod.TherapyScheduleWidget), { ssr: false })
const MedReviewWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/PsychiatryWidgets").then(mod => mod.MedReviewWidget), { ssr: false })

// Obstetrics
const LaborBoardWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/ObstetricsWidgets").then(mod => mod.LaborBoardWidget), { ssr: false })
const FetalMonitorWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/ObstetricsWidgets").then(mod => mod.FetalMonitorWidget), { ssr: false })
const PostPartumWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/ObstetricsWidgets").then(mod => mod.PostPartumWidget), { ssr: false })

// Gynecology
const ClinicScheduleWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/GynecologyWidgets").then(mod => mod.ClinicScheduleWidget), { ssr: false })
const ScreeningTrackerWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/GynecologyWidgets").then(mod => mod.ScreeningTrackerWidget), { ssr: false })

// Urology
const UROProcedureQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/UrologyWidgets").then(mod => mod.ProcedureQueueWidget), { ssr: false })
const StoneRegistryWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/UrologyWidgets").then(mod => mod.StoneRegistryWidget), { ssr: false })

// Dermatology
const DermBiopsyQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/DermatologyWidgets").then(mod => mod.BiopsyQueueWidget), { ssr: false })
const PhotoTherapyWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/DermatologyWidgets").then(mod => mod.PhotoTherapyWidget), { ssr: false })

// Radiology
const PACSWorklistWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/RadiologyWidgets").then(mod => mod.PACSWorklistWidget), { ssr: false })
const ReportingQueueWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/RadiologyWidgets").then(mod => mod.ReportingQueueWidget), { ssr: false })
const CriticalFindingsWidget = dynamic(() => import("@/components/dashboards/widgets/specialty/RadiologyWidgets").then(mod => mod.CriticalFindingsWidget), { ssr: false })

export function DoctorDashboard() {
    const { user } = useAuth()
    const { scopedAppointments, scopedPatients, scopedLabs, isLoading } = useScopedData()
    const specialtyConfig = getSpecialtyConfig(user?.specialty || 'General')



    // Metrics calculation (Memoized)
    const todayAppts = useMemo(() =>
        scopedAppointments.filter(a => a.status === 'scheduled' || a.status === 'in-progress').length,
        [scopedAppointments])

    const pendingLabs = useMemo(() =>
        scopedLabs.filter(l => l.status === 'Pending' || l.status === 'Processing').length,
        [scopedLabs])

    const criticalLabs = useMemo(() =>
        scopedLabs.filter(l => l.isCritical).length,
        [scopedLabs])

    // Function to render widgets based on config
    const renderWidget = (widget: WidgetConfig) => {
        switch (widget.component) {
            // Cardiology
            case 'ECGQueue': return <ECGQueueWidget />
            case 'CriticalLabs': return <CriticalLabsWidget />
            case 'CardiacCathLab': return <CardiacCathLabWidget />
            // Pediatrics
            case 'VaccinationList': return <VaccinationTrackerWidget />
            case 'GrowthOutliers': return <GrowthOutliersWidget />
            case 'NeonatalBoard': return <NeonatalBoardWidget />
            // Neurology
            case 'StrokeAlert': return <StrokeAlertWidget />
            case 'EEGMonitor': return <EEGMonitorWidget />
            case 'SeizureLog': return <SeizureLogWidget />
            // Orthopedics
            case 'ORSchedule': return <ORScheduleWidget />
            case 'PostOpRounds': return <PostOpRoundsWidget />
            case 'FractureRegistry': return <FractureRegistryWidget />
            // Oncology
            case 'ChemoSchedule': return <ChemoScheduleWidget />
            case 'TumorBoard': return <TumorBoardWidget />
            case 'RegimenTracker': return <RegimenTrackerWidget />
            // Surgery
            case 'ORBoard': return <ORBoardWidget />
            case 'SurgicalSafety': return <SurgicalSafetyWidget />
            case 'PostOpCare': return <PostOpCareWidget />
            // Emergency
            case 'TriageQueue': return <TriageQueueWidget />
            case 'TraumaBay': return <TraumaBayWidget />
            case 'FastTrack': return <FastTrackWidget />
            // Internal Medicine
            case 'DiagnosticWorkup': return <DiagnosticWorkupWidget />
            case 'DischargeQueue': return <DischargeQueueWidget />
            case 'ClinicalTrials': return <ClinicalTrialsWidget />
            // Gastroenterology
            case 'EndoscopySchedule': return <EndoscopyScheduleWidget />
            case 'PrepStatus': return <PrepStatusWidget />
            case 'GastroBiopsyTracker': return <GastroBiopsyTrackerWidget />
            // Pulmonology
            case 'PFTQueue': return <PFTQueueWidget />
            case 'VentilatorBoard': return <VentilatorBoardWidget />
            case 'OxygenTherapy': return <OxygenTherapyWidget />
            // Nephrology
            case 'DialysisSession': return <DialysisSessionWidget />
            case 'FluidBalance': return <FluidBalanceWidget />
            case 'TransplantList': return <TransplantListWidget />
            // Endocrinology
            case 'DiabetesRegistry': return <DiabetesRegistryWidget />
            case 'ThyroidClinic': return <ThyroidClinicWidget />
            case 'InsulinPump': return <InsulinPumpWidget />
            // Ophthalmology
            case 'OphthoSurgeryQueue': return <OphthoSurgeryQueueWidget />
            case 'VisualAcuity': return <VisualAcuityWidget />
            // ENT
            case 'AudiogramQueue': return <AudiogramQueueWidget />
            case 'ENTSurgery': return <ENTSurgeryScheduleWidget />
            // Psychiatry
            case 'RiskAssessment': return <RiskAssessmentWidget />
            case 'TherapySchedule': return <TherapyScheduleWidget />
            case 'MedReview': return <MedReviewWidget />
            // Obstetrics
            case 'LaborBoard': return <LaborBoardWidget />
            case 'FetalMonitor': return <FetalMonitorWidget />
            case 'PostPartum': return <PostPartumWidget />
            // Gynecology
            case 'ClinicSchedule': return <ClinicScheduleWidget />
            case 'ScreeningTracker': return <ScreeningTrackerWidget />
            // Urology
            case 'UROProcedureQueue': return <UROProcedureQueueWidget />
            case 'StoneRegistry': return <StoneRegistryWidget />
            // Dermatology
            case 'DermBiopsyQueue': return <DermBiopsyQueueWidget />
            case 'PhotoTherapy': return <PhotoTherapyWidget />
            // Radiology
            case 'PACSWorklist': return <PACSWorklistWidget />
            case 'ReportingQueue': return <ReportingQueueWidget />
            case 'CriticalFindings': return <CriticalFindingsWidget />
            default:
                return (
                    <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
                        <h3 className="font-bold text-[#2D2D2D] mb-4">{widget.title}</h3>
                        <p className="text-gray-400 text-sm">Widget content unavailable</p>
                    </div>
                )
        }
    }

    const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false)
    const [selectedPatientForRx, setSelectedPatientForRx] = useState<Patient | null>(null)

    const [isLabOrderModalOpen, setIsLabOrderModalOpen] = useState(false)
    const [selectedPatientForLab, setSelectedPatientForLab] = useState<Patient | null>(null)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleOpenPrescription = (e: React.MouseEvent, apt: any) => {
        e.preventDefault()
        e.stopPropagation()
        // Find full patient details if possible, or use appointment data
        const patient = scopedPatients.find(p => p.name === apt.patientName) || {
            id: apt.patientId || 'unknown',
            name: apt.patientName,
            age: 30, // Mock if missing
            gender: 'Female', // Mock if missing
        } as Patient
        setSelectedPatientForRx(patient)
        setIsPrescriptionModalOpen(true)
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleOpenLab = (e: React.MouseEvent, apt: any) => {
        e.preventDefault()
        e.stopPropagation()
        const patient = scopedPatients.find(p => p.name === apt.patientName) || {
            id: apt.patientId || 'unknown',
            name: apt.patientName,
            age: 30,
            gender: 'Female',
        } as Patient
        setSelectedPatientForLab(patient)
        setIsLabOrderModalOpen(true)
    }

    const [isImagingModalOpen, setIsImagingModalOpen] = useState(false)
    const [selectedPatientForImaging, setSelectedPatientForImaging] = useState<Patient | null>(null)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleOpenImaging = (e: React.MouseEvent, apt: any) => {
        e.preventDefault()
        e.stopPropagation()
        const patient = scopedPatients.find(p => p.name === apt.patientName) || {
            id: apt.patientId || 'unknown',
            name: apt.patientName,
            age: 30,
            gender: 'Female',
        } as Patient
        setSelectedPatientForImaging(patient)
        setIsImagingModalOpen(true)
    }

    const [isDischargeModalOpen, setIsDischargeModalOpen] = useState(false)
    const [selectedPatientForDischarge, setSelectedPatientForDischarge] = useState<Patient | null>(null)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const handleOpenDischarge = (e: React.MouseEvent, apt: any) => {
        e.preventDefault()
        e.stopPropagation()
        const patient = scopedPatients.find(p => p.name === apt.patientName) || {
            id: apt.patientId || 'unknown',
            name: apt.patientName,
            age: 30,
            gender: 'Female'
        }
        setSelectedPatientForDischarge(patient)
        setIsDischargeModalOpen(true)
    }

    // ... inside render loop for appointments ...
    // Note: I will need to replace the loop content carefully.
    // Instead of replacing the whole loop again which is risky with context size,
    // I will try to target the Prescribe button area and add the Lab button next to it.

    // Actually, I can replace the state definition block first.

    // ... later I will do another replace for the button and modal render


    if (isLoading) {
        return <div className="p-12 text-center text-gray-500">Loading your practice data...</div>
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">
                        Welcome back, {user?.name}
                    </h1>
                    <p className="text-muted mt-1 font-sans flex items-center gap-2">
                        {user?.specialty} | {user?.department} Department
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-${specialtyConfig.themeColor}-100 text-${specialtyConfig.themeColor}-700`}>
                            {specialtyConfig.label} View
                        </span>
                    </p>
                </div>
                <div className="flex gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-[#2D2D2D] text-white rounded-xl text-sm font-bold hover:bg-black transition-colors">
                        <Clock size={16} />
                        My Schedule
                    </button>
                    {/* Specialty Specific Action */}
                    {user?.specialty === 'Cardiology' && (
                        <button className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-600 border border-rose-100 rounded-xl text-sm font-bold hover:bg-rose-100 transition-colors">
                            <Activity size={16} />
                            Cath Lab
                        </button>
                    )}
                </div>
            </div>

            {/* Quick Stats Row */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard
                    label="Today's Appointments"
                    value={todayAppts}
                    icon={Calendar}
                    color="text-blue-600"
                    bg="bg-blue-50"
                />
                <StatsCard
                    label="My Patients"
                    value={scopedPatients.length}
                    icon={Users}
                    color="text-purple-600"
                    bg="bg-purple-50"
                />
                <StatsCard
                    label="Pending Labs"
                    value={pendingLabs}
                    icon={FlaskConical}
                    color="text-orange-600"
                    bg="bg-orange-50"
                />
                <StatsCard
                    label="Critical Results"
                    value={criticalLabs}
                    icon={ArrowUpRight}
                    color="text-red-600"
                    bg="bg-red-50"
                />
            </div>

            {/* Specialty-Specific Layout Zone */}
            {specialtyConfig.layout.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {specialtyConfig.layout.map((widget) => (
                        <div key={widget.id} className={`col-span-1 md:col-span-${widget.gridSpan || 1}`}>
                            {widget.type === 'stat' ? (
                                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full flex flex-col justify-center">
                                    <h3 className="text-muted text-sm font-bold uppercase">{widget.title}</h3>
                                    <div className="text-2xl font-black text-[#2D2D2D] mt-1">{widget.props?.value}</div>
                                    <div className="text-xs text-green-600 font-bold mt-1">{widget.props?.subtext}</div>
                                </div>
                            ) : renderWidget(widget)}
                        </div>
                    ))}
                </div>
            )}


            {/* Main Content Area (Standard) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column: Schedule & Tasks */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-4 md:p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-lg font-bold text-[#2D2D2D]">My Schedule</h3>
                            <select className="text-sm border-none bg-gray-50 rounded-lg px-2 py-1 text-gray-600 font-medium">
                                <option>Today</option>
                                <option>Tomorrow</option>
                            </select>
                        </div>
                        <div className="space-y-3">
                            {scopedAppointments.slice(0, 5).map(apt => (
                                <Link
                                    href={`${routes.appointmentDetail(apt.id)}?from=doctor`}
                                    key={apt.id}
                                    className="flex items-center gap-4 p-4 rounded-xl hover:bg-gray-50 border border-transparent hover:border-gray-100 transition-all cursor-pointer group relative"
                                >
                                    <div className="w-16 text-center">
                                        <div className="text-lg font-bold text-[#2D2D2D]">{apt.startTime}</div>
                                        <div className="text-xs text-gray-400">{apt.duration}m</div>
                                    </div>
                                    <div className="w-1 h-12 rounded-full" style={{ backgroundColor: apt.color }}></div>
                                    <div className="flex-1 min-w-0">
                                        <div className="font-bold text-[#2D2D2D] group-hover:text-blue-600 transition-colors truncate">
                                            {apt.patientName}
                                        </div>
                                        <div className="text-xs text-gray-500 flex gap-2">
                                            <span className="capitalize">{apt.type}</span>
                                            <span>•</span>
                                            <span className={`capitalize ${apt.status === 'scheduled' ? 'text-green-600' : 'text-gray-400'}`}>
                                                {apt.status}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-2 opacity-100 lg:opacity-0 lg:group-hover:opacity-100 transition-opacity mt-3 md:mt-0">
                                        <button
                                            onClick={(e) => handleOpenPrescription(e, apt)}
                                            className="px-3 py-1.5 rounded-lg bg-[#2D2D2D] text-white text-[10px] font-bold shadow-lg shadow-[#2D2D2D]/10 hover:scale-105 transition-all"
                                        >
                                            Prescribe
                                        </button>
                                        <button
                                            onClick={(e) => handleOpenLab(e, apt)}
                                            className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-100 text-[10px] font-bold hover:bg-blue-100 transition-all"
                                        >
                                            Order Lab
                                        </button>
                                        <button
                                            onClick={(e) => handleOpenImaging(e, apt)}
                                            className="px-3 py-1.5 rounded-lg bg-purple-50 text-purple-600 border border-purple-100 text-[10px] font-bold hover:bg-purple-100 transition-all"
                                        >
                                            Imaging
                                        </button>
                                        <button
                                            onClick={(e) => handleOpenDischarge(e, apt)}
                                            className="px-3 py-1.5 rounded-lg bg-green-50 text-green-600 border border-green-100 text-[10px] font-bold hover:bg-green-100 transition-all"
                                        >
                                            Discharge
                                        </button>

                                    </div>
                                </Link>
                            ))}
                            {scopedAppointments.length === 0 && (
                                <EmptyState
                                    icon={Calendar}
                                    title="No Appointments"
                                    description="You have no appointments scheduled for today."
                                    className="border-none bg-transparent py-12"
                                />
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Labs & Notifications */}
                <div className="space-y-6">
                    <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                        <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-bold text-[#2D2D2D]">Lab Results</h3>
                            <span className="text-xs font-bold text-gray-400">Recent</span>
                        </div>
                        <div className="space-y-3">
                            {scopedLabs.slice(0, 5).map(lab => (
                                <Link
                                    href={`${routes.labResult(lab.id)}?from=doctor`}
                                    key={lab.id}
                                    className="flex items-start gap-3 p-3 rounded-xl border border-gray-100 hover:border-blue-100 transition-colors cursor-pointer"
                                >
                                    <div className={`mt-1 h-2 w-2 rounded-full ${lab.isCritical ? 'bg-red-500 animate-pulse' : 'bg-blue-400'}`} />
                                    <div className="flex-1 min-w-0">
                                        <div className="text-sm font-bold text-[#2D2D2D] truncate">{lab.testName}</div>
                                        <div className="text-xs text-gray-500 truncate">{lab.patientName}</div>
                                        <div className="mt-1 flex items-center justify-between">
                                            <span className={`text-xs font-bold ${lab.isCritical ? 'text-red-600' : 'text-gray-600'}`}>
                                                {lab.value} {lab.unit}
                                            </span>
                                            <span className="text-[10px] text-gray-400">{lab.date}</span>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                            {scopedLabs.length === 0 && (
                                <EmptyState
                                    icon={FlaskConical}
                                    title="No Labs"
                                    description="No recent lab results to display."
                                    className="border-none bg-transparent py-8"
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <PrescriptionModal
                isOpen={isPrescriptionModalOpen}
                onClose={() => setIsPrescriptionModalOpen(false)}
                patient={selectedPatientForRx}
            />
            <LabOrderModal
                isOpen={isLabOrderModalOpen}
                onClose={() => setIsLabOrderModalOpen(false)}
                patient={selectedPatientForLab}
            />
            <ImagingOrderModal
                isOpen={isImagingModalOpen}
                onClose={() => setIsImagingModalOpen(false)}
                patient={selectedPatientForImaging}
            />
            <DischargeModal
                isOpen={isDischargeModalOpen}
                onClose={() => setIsDischargeModalOpen(false)}
                patient={selectedPatientForDischarge}
            />
        </div>
    )
}

