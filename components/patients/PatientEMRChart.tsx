"use client"

import Link from "next/link"
import { useState, useEffect, useCallback } from "react"
import {
    User,
    Activity,
    Thermometer,
    Heart,
    Wind,
    Scale,
    ClipboardList,
    Pill,
    FlaskConical,
    Image as ImageIcon,
    StickyNote,
    FileText,
    Plus,
    ChevronRight,
    Search,
    Clock,
    AlertCircle,
    MoreVertical,
    ChevronDown,
    Layout,
    TrendingUp,
    Loader2
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useAuth } from "@/context/AuthContext"
import { hasModuleAccess, getFieldAccess } from "@/lib/rbac"
import { supabase } from "@/lib/supabase"
// ICD-10 code reference data (inlined to avoid seed-specialty dependency)
const ICD_CODES: Record<string, string> = {
    'Essential Hypertension': 'I10',
    'Type 2 Diabetes Mellitus': 'E11.9',
    'Atrial Fibrillation': 'I48.91',
    'Congestive Heart Failure': 'I50.9',
    'COPD': 'J44.1',
    'Asthma': 'J45.50',
    'Chronic Kidney Disease': 'N18.3',
    'Hypothyroidism': 'E03.9',
    'Stroke (CVA)': 'I63.9',
    'Pneumonia': 'J18.9',
    'Coronary Artery Disease': 'I25.10',
    'Osteoarthritis': 'M17.9',
    'Major Depressive Disorder': 'F33.0',
    'Anxiety Disorder': 'F41.1',
    'Anemia': 'D64.9',
};
import { routes } from "@/lib/navigation"
import { ClinicalNoteModal } from "@/components/doctors/ClinicalNoteModal"
import { PrescriptionModal } from "@/components/doctors/PrescriptionModal"
import { LabOrderModal } from "@/components/doctors/LabOrderModal"
import { ImagingOrderModal } from "@/components/doctors/ImagingOrderModal"

import { VitalsEntryModal } from "@/components/nurses/VitalsEntryModal"
import { PrintablePatientSummary } from "@/components/print/PrintablePatientSummary"
import { BedAssignmentModal } from "@/components/admission/BedAssignmentModal"
import { VitalSignChart } from "@/components/clinical/VitalSignChart"
import CDSSAlerts from "@/components/clinical/CDSSAlerts"

// --- Components ---

const StatCard = ({ label, value, unit, icon: Icon, color, alert }: any) => (
    <div className="bg-white rounded-[24px] p-6 shadow-[0_4px_25px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10 relative overflow-hidden group">
        <div className={cn("absolute top-0 right-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full opacity-5 group-hover:opacity-10 transition-opacity", color)} />
        <div className="flex justify-between items-start mb-4">
            <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center", color.replace('bg-', 'bg-opacity-10 text-'))}>
                <Icon size={20} />
            </div>
            {alert && (
                <div className="flex items-center gap-1 px-2 py-1 rounded-full bg-red-50 text-red-600 text-[10px] font-bold uppercase tracking-wider">
                    <AlertCircle size={10} /> Abnormal
                </div>
            )}
        </div>
        <div className="space-y-1">
            <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">{label}</p>
            <div className="flex items-baseline gap-1">
                <span className="text-2xl font-serif font-bold text-[#2D2D2D]">{value}</span>
                <span className="text-xs font-bold text-[#B8A99A]">{unit}</span>
            </div>
        </div>
    </div>
)

const ClinicalNote = ({ date, time, author, type, content }: any) => (
    <div className="relative pl-8 pb-10 group last:pb-0">
        {/* Timeline Line */}
        <div className="absolute left-[11px] top-2 bottom-0 w-px bg-[#B8A99A]/20 group-last:bg-transparent" />
        {/* Timeline Dot */}
        <div className="absolute left-0 top-1.5 h-6 w-6 rounded-full border-2 border-white bg-[#FFCDA2] shadow-sm z-10" />

        <div className="bg-white rounded-[24px] p-6 shadow-[0_2px_15px_rgba(0,0,0,0.02)] border border-[#B8A99A]/10 hover:border-[#FFCDA2]/30 transition-all">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                <div className="flex items-center gap-4">
                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-xs font-serif font-bold text-[#B8A99A]">
                        {author?.split(' ').map((n: any) => n[0]).join('') || '??'}
                    </div>
                    <div>
                        <p className="text-sm font-bold text-[#2D2D2D]">{author}</p>
                        <p className="text-[10px] text-[#B8A99A] font-medium">{date} • {time}</p>
                    </div>
                </div>
                <span className="px-3 py-1 rounded-full bg-[#FFF8F0] border border-[#FFCDA2]/20 text-[10px] font-bold text-[#FF9B85] uppercase tracking-widest">
                    {type}
                </span>
            </div>

            <div className="space-y-4 text-sm text-[#2D2D2D] leading-relaxed">
                {content.split('\n').map((line: string, i: number) => {
                    const parts = line.split(':');
                    if (parts.length < 2) return <p key={i}>{line}</p>;
                    return (
                        <div key={i} className="flex gap-4">
                            <span className="w-20 text-[10px] font-black text-[#FF9B85] uppercase tracking-tighter mt-1">{parts[0]}</span>
                            <p className="flex-1">{parts.slice(1).join(':').trim()}</p>
                        </div>
                    );
                })}
            </div>
        </div>
    </div>
)

// --- Main Component ---

interface PatientEMRChartProps {
    patientId: string;
}

export function PatientEMRChart({ patientId }: PatientEMRChartProps) {
    const { role } = useAuth()
    const [activeTab, setActiveTab] = useState("Vitals")
    const [patient, setPatient] = useState<any>(null)
    const [vitals, setVitals] = useState<any[]>([])
    const [notes, setNotes] = useState<any[]>([])
    const [medications, setMedications] = useState<any[]>([])
    const [labResults, setLabResults] = useState<any[]>([])
    const [imagingOrders, setImagingOrders] = useState<any[]>([])
    const [encounters, setEncounters] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    // Modal States
    const [isNoteModalOpen, setIsNoteModalOpen] = useState(false)
    const [isPrescriptionModalOpen, setIsPrescriptionModalOpen] = useState(false)
    const [isLabModalOpen, setIsLabModalOpen] = useState(false)
    const [isImagingModalOpen, setIsImagingModalOpen] = useState(false)
    const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false)
    const [isAdmitOpen, setIsAdmitOpen] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")

    // --- Filtered Data ---
    const filteredNotes = notes.filter(n =>
        n.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        n.type.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (n.author?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
    )

    const filteredMedications = medications.filter(m =>
        m.medication.toLowerCase().includes(searchQuery.toLowerCase()) ||
        m.indication?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (m.doctor?.name || "").toLowerCase().includes(searchQuery.toLowerCase())
    )

    const filteredLabs = labResults.filter(l =>
        l.test_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.category.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const filteredEncounters = encounters.filter(e =>
        (e.chief_complaint || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.type || "").toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.diagnosis || "").toLowerCase().includes(searchQuery.toLowerCase())
    )

    const fetchPatientData = useCallback(async () => {
        try {
            setIsLoading(true)

            // 1. Fetch Patient Profile
            const { data: pData, error: pError } = await supabase
                .from('patients')
                .select('*')
                .eq('id', patientId)
                .single()

            if (pError) throw pError
            setPatient(pData)

            // 2. Fetch Historical Vitals
            const { data: vData, error: vError } = await supabase
                .from('patient_vitals' as any)
                .select('*')
                .eq('patient_id', patientId)
                .order('recorded_at', { ascending: false })
                .limit(20)

            if (!vError && vData) {
                setVitals(vData)
            }

            // 3. Fetch Clinical Notes
            const { data: nData, error: nError } = await supabase
                .from('clinical_notes' as any)
                .select('*, author:doctors(name)')
                .eq('patient_id', patientId)
                .order('created_at', { ascending: false })

            if (!nError) {
                setNotes(nData || [])
            }

            // 4. Fetch Prescriptions
            const { data: mData, error: mError } = await supabase
                .from('prescriptions' as any)
                .select('*, doctor:doctors(name)')
                .eq('patient_id', patientId)
                .order('created_at', { ascending: false })

            if (!mError) {
                setMedications(mData || [])
            }

            // 5. Fetch Lab Results
            const { data: lData, error: lError } = await supabase
                .from('lab_results' as any)
                .select('*, doctor:doctors(name)')
                .eq('patient_id', patientId)
                .order('created_at', { ascending: false })

            if (!lError) {
                setLabResults(lData || [])
            }

            // 6. Fetch Imaging Orders
            const { data: iData, error: iError } = await supabase
                .from('imaging_orders' as any)
                .select('*')
                .eq('patient_id', patientId)
                .order('ordered_date', { ascending: false })

            if (!iError) {
                setImagingOrders(iData || [])
            }

            // 7. Fetch Encounters
            const { data: eData, error: eError } = await supabase
                .from('encounters' as any)
                .select('*, doctor:doctors(name)') // Assuming attending_provider_id points to doctor or just store name? Schema has attending_provider_id.
                // Let's assume we can fetch name if we join. But standard 'encounters' might not have FK setup easily in this query without exact relation name.
                // For now, raw fetch.
                .eq('patient_id', patientId)
                .order('date', { ascending: false })

            if (!eError) {
                setEncounters(eData || [])
            }

        } catch (err) {
            console.error("Error fetching patient EMR data:", err)
        } finally {
            setIsLoading(false)
        }
    }, [patientId])

    useEffect(() => {
        if (patientId) fetchPatientData()
    }, [patientId, fetchPatientData])

    const navItems = [
        { name: "Overview", icon: Layout, module: "clinical" },
        { name: "Vitals", icon: Activity, module: "clinical" },
        { name: "Diagnoses", icon: ClipboardList, module: "clinical" },
        { name: "Medications", icon: Pill, module: "clinical" },
        { name: "Lab Results", icon: FlaskConical, module: "lab" },
        { name: "Imaging", icon: ImageIcon, module: "clinical" },
        { name: "Notes", icon: StickyNote, module: "clinical" },
        { name: "Documents", icon: FileText, module: "clinical" },
    ].filter(item => hasModuleAccess(role, item.module))

    const canViewNotes = getFieldAccess(role, "clinicalNotes") !== "X"

    const calculateAge = (dob: string) => {
        if (!dob) return "N/A"
        const birthDate = new Date(dob)
        const ageDifMs = Date.now() - birthDate.getTime()
        const ageDate = new Date(ageDifMs)
        return Math.abs(ageDate.getUTCFullYear() - 1970)
    }

    if (isLoading) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#F9F7F5]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-[#FFCDA2]" />
                    <p className="text-sm font-serif font-bold text-[#B8A99A]">Syncing EMR Environment...</p>
                </div>
            </div>
        )
    }

    if (!patient) {
        return (
            <div className="flex h-screen items-center justify-center bg-[#F9F7F5]">
                <div className="text-center space-y-4">
                    <p className="text-lg font-serif font-bold text-[#2D2D2D]">Patient Not Found</p>
                    <Link href="/patients" className="text-[#FF9B85] font-bold text-sm underline">Return to Directory</Link>
                </div>
            </div>
        )
    }

    return (
        <div className="flex h-screen bg-[#F9F7F5] overflow-hidden">
            {patient && (
                <>
                    <ClinicalNoteModal
                        isOpen={isNoteModalOpen}
                        onClose={() => setIsNoteModalOpen(false)}
                        patientId={patient.id}
                        patientName={patient.full_name}
                        onNoteCreated={fetchPatientData}
                    />
                    <PrescriptionModal
                        isOpen={isPrescriptionModalOpen}
                        onClose={() => setIsPrescriptionModalOpen(false)}
                        patient={{
                            id: patient.id,
                            name: patient.full_name,
                            age: Number(calculateAge(patient.dob)),
                            gender: patient.gender
                        }}
                    />
                    <LabOrderModal
                        isOpen={isLabModalOpen}
                        onClose={() => setIsLabModalOpen(false)}
                        patient={{
                            id: patient.id,
                            name: patient.full_name,
                            age: Number(calculateAge(patient.dob)),
                            gender: patient.gender
                        }}
                    />
                    <ImagingOrderModal
                        isOpen={isImagingModalOpen}
                        onClose={() => setIsImagingModalOpen(false)}
                        patient={{
                            id: patient.id,
                            name: patient.full_name,
                            age: Number(calculateAge(patient.dob)),
                            gender: patient.gender
                        }}
                    />
                    <VitalsEntryModal
                        isOpen={isVitalsModalOpen}
                        onClose={() => setIsVitalsModalOpen(false)}
                        patientId={patient.id}
                        patientName={patient.full_name}
                        onVitalsRecorded={fetchPatientData}
                    />

                    {/* Printable Summary (Hidden) */}
                    <PrintablePatientSummary
                        patient={patient}
                        vitals={vitals}
                        medications={medications}
                        conditions={encounters} // Assuming encounters has diagnosis
                        notes={notes}
                        date={new Date().toLocaleDateString()}
                    />

                    <BedAssignmentModal
                        isOpen={isAdmitOpen}
                        onClose={() => setIsAdmitOpen(false)}
                        patient={patient}
                        onAssignComplete={() => {
                            fetchPatientData()
                            toast.success("Patient admitted successfully")
                        }}
                    />
                </>
            )}

            {/* --- Fixed Left Sidebar (280px) --- */}
            <aside className="w-[320px] bg-white border-r border-[#B8A99A]/10 flex flex-col pt-8">
                {/* Patient Quick Info */}
                <div className="px-6 mb-8">
                    <div className="bg-[#FDFCFB] rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-[0_4px_20px_rgba(0,0,0,0.02)] relative">
                        <div className={cn("absolute top-4 right-4 h-2 w-2 rounded-full ring-4", patient.status === 'Active' ? 'bg-green-500 ring-green-50' : 'bg-gray-400 ring-gray-100')} />
                        <div className="flex flex-col items-center text-center">
                            <div className="h-20 w-20 rounded-full border-2 border-[#FFCDA2] p-1 mb-4">
                                <div className="h-full w-full rounded-full bg-gradient-to-br from-[#FFCDA2] to-[#FF9B85] flex items-center justify-center text-white text-2xl font-serif font-bold shadow-inner">
                                    {patient.full_name.charAt(0)}
                                </div>
                            </div>
                            <h2 className="text-2xl font-serif font-bold text-[#2D2D2D] mb-1">{patient.full_name}</h2>
                            <p className="text-xs font-bold text-[#8A7A6A] uppercase tracking-widest mb-4">Patient ID: {patient.id.split('-')[0].toUpperCase()}</p>

                            <button
                                onClick={() => window.print()}
                                className="mx-auto mb-6 px-4 py-2 rounded-full border border-[#B8A99A]/20 text-[#8A7A6A] hover:bg-[#B8A99A]/10 hover:text-[#2D2D2D] transition-all text-[10px] font-bold uppercase tracking-wider flex items-center gap-2"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                                Print Record
                            </button>

                            <div className="grid grid-cols-2 gap-4 w-full pt-4 border-t border-[#B8A99A]/5">
                                <div>
                                    <p className="text-[9px] font-bold text-[#8A7A6A] uppercase tracking-widest">Age / Sex</p>
                                    <p className="text-sm font-bold text-[#2D2D2D]">{calculateAge(patient.dob)}y • {patient.gender}</p>
                                </div>
                                {getFieldAccess(role, "bloodGroup") !== "X" && (
                                    <div>
                                        <p className="text-[9px] font-bold text-[#8A7A6A] uppercase tracking-widest">Blood Type</p>
                                        <p className="text-sm font-bold text-[#2D2D2D]">{patient.blood_group || 'N/A'}</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Navigation Tabs */}
                <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
                    {navItems.map((tab) => (
                        <button
                            key={tab.name}
                            onClick={() => setActiveTab(tab.name)}
                            className={cn(
                                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl text-sm font-bold transition-all group",
                                activeTab === tab.name
                                    ? "bg-[#FFF8F0] text-[#FF9B85] shadow-sm shadow-[#FFCDA2]/5"
                                    : "text-[#B8A99A] hover:bg-gray-50 hover:text-[#2D2D2D]"
                            )}
                        >
                            <div className={cn(
                                "h-8 w-8 rounded-lg flex items-center justify-center transition-all",
                                activeTab === tab.name ? "bg-[#FFCDA2] text-white" : "bg-[#FDFCFB] text-[#B8A99A] group-hover:bg-[#FFCDA2]/10"
                            )}>
                                <tab.icon size={16} />
                            </div>
                            {tab.name}
                            {activeTab === tab.name && <ChevronRight size={16} className="ml-auto" />}
                        </button>
                    ))}
                </nav>

                {/* Action Bottom */}
                <div className="p-6 border-t border-[#B8A99A]/10 space-y-2">
                    <button
                        onClick={() => setIsAdmitOpen(true)}
                        className="w-full h-11 bg-white border-2 border-[#B8A99A]/15 text-[#B8A99A] rounded-xl text-xs font-bold hover:bg-[#FFF8F0] hover:text-[#FF9B85] hover:border-[#FFCDA2] transition-all flex items-center justify-center gap-2"
                    >
                        <MoreVertical size={16} /> Admit / Transfer
                    </button>
                </div>
            </aside>

            {/* --- Main Content Area --- */}
            <main className="flex-1 overflow-y-auto pt-10 px-12 pb-24 relative scroll-smooth">

                {/* Header Ribbon */}
                <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-[#FF9B85] uppercase tracking-[0.4em]">Charting Engine</span>
                            <span className="h-1 w-1 rounded-full bg-[#B8A99A]" />
                            <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">{activeTab} View</span>
                        </div>
                        <h1 className="text-4xl font-serif font-bold text-[#2D2D2D]">Patient Electronic Record</h1>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="h-11 px-6 rounded-full bg-white border border-[#B8A99A]/20 flex items-center gap-3 shadow-sm">
                            <Search size={16} className="text-[#B8A99A]" />
                            <input
                                type="text"
                                aria-label="Search within patient chart"
                                placeholder="Search within chart..."
                                className="bg-transparent border-none text-xs outline-none w-48 font-medium"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <button
                            aria-label="View history log"
                            className="h-11 w-11 rounded-full bg-white border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all"
                        >
                            <Clock size={18} />
                        </button>
                    </div>
                </header>

                <CDSSAlerts patientId={patient.id} />

                {/* Tab Content */}
                <div className="space-y-12">

                    {/* Vitals Section */}
                    <section className={cn("space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500", activeTab === "Vitals" ? "block" : "hidden")}>
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Clinical Vitals</h3>
                            <div className="flex gap-2">
                                <button className="h-9 px-4 rounded-full bg-[#FFCDA2]/10 text-[#FF9B85] text-[10px] font-bold uppercase tracking-wider">Historical Logs</button>
                                {getFieldAccess(role, "clinicalNotes") === "E" && (
                                    <button
                                        onClick={() => setIsVitalsModalOpen(true)}
                                        className="h-9 px-4 rounded-full bg-[#FFCDA2] text-white text-[10px] font-bold shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2"
                                    >
                                        <Plus size={14} /> Record New
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Stat Cards Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
                            <StatCard label="Blood Pressure" value={vitals[0] ? `${vitals[0].bp_systolic}/${vitals[0].bp_diastolic}` : "---/--"} unit="mmHg" icon={Heart} color="bg-rose-500" />
                            <StatCard label="Pulse Rate" value={vitals[0]?.pulse || "--"} unit="bpm" icon={Activity} color="bg-emerald-500" />
                            <StatCard label="Body Temp" value={vitals[0]?.temp || "--"} unit="°F" icon={Thermometer} color="bg-amber-500" />
                            <StatCard label="SpO2 Level" value={vitals[0]?.spo2 || "--"} unit="%" icon={Wind} color="bg-blue-500" alert={vitals[0]?.spo2 < 95} />
                            <StatCard label="Body Weight" value={vitals[0]?.weight || "--"} unit="kg" icon={Scale} color="bg-indigo-500" />
                        </div>

                        {/* Trend Charts Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            <div className="bg-white rounded-[40px] p-8 shadow-sm border border-[#B8A99A]/10 min-h-[400px]">
                                <VitalSignChart data={vitals} type="bp" title="Blood Pressure" patientId={patient.id} />
                            </div>
                            <div className="bg-white rounded-[40px] p-8 shadow-sm border border-[#B8A99A]/10 min-h-[400px]">
                                <VitalSignChart data={vitals} type="pulse" title="Heart Rate" patientId={patient.id} />
                            </div>
                            <div className="bg-white rounded-[40px] p-8 shadow-sm border border-[#B8A99A]/10 min-h-[400px]">
                                <VitalSignChart data={vitals} type="spo2" title="Oxygen Saturation" patientId={patient.id} />
                            </div>
                            <div className="bg-white rounded-[40px] p-8 shadow-sm border border-[#B8A99A]/10 min-h-[400px]">
                                <VitalSignChart data={vitals} type="temp" title="Temperature" patientId={patient.id} />
                            </div>
                        </div>

                        {/* Trend Chart (Showing current levels as indicators) */}
                        <div className="bg-white rounded-[32px] p-8 shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-4">
                                    <div className="h-10 w-10 rounded-xl bg-[#FFF8F0] flex items-center justify-center text-[#FF9B85]">
                                        <Activity size={20} />
                                    </div>
                                    <div>
                                        <h4 className="text-lg font-serif font-bold text-[#2D2D2D]">Vitals Assessment</h4>
                                        <p className="text-[10px] text-[#B8A99A] font-medium tracking-tight uppercase">Latest recorded metrics</p>
                                    </div>
                                </div>
                            </div>

                            <div className="flex flex-col gap-6">
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">
                                        <span>Systolic Blood Pressure</span>
                                        <span>{vitals[0]?.bp_systolic || 0} / 200</span>
                                    </div>
                                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-[#FF9B85] transition-all duration-1000"
                                            style={{ width: `${(vitals[0]?.bp_systolic / 200) * 100 || 0}%` }}
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <div className="flex justify-between text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">
                                        <span>SpO2 Oxygen Saturation</span>
                                        <span>{vitals[0]?.spo2 || 0}%</span>
                                    </div>
                                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className={cn("h-full transition-all duration-1000", vitals[0]?.spo2 < 95 ? "bg-red-400" : "bg-blue-400")}
                                            style={{ width: `${vitals[0]?.spo2 || 0}%` }}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mt-12 flex items-center gap-3 p-4 bg-[#FDFCFB] rounded-2xl border border-[#B8A99A]/10">
                                <AlertCircle size={16} className="text-[#FF9B85]" />
                                <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest leading-relaxed">
                                    {vitals[0] ? `Latest reading recorded on ${new Date(vitals[0].recorded_at).toLocaleString()}` : 'No vitals recorded for this patient yet.'}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Clinical Notes Section */}
                    {canViewNotes ? (
                        <section className={cn("space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500", activeTab === "Notes" ? "block" : "hidden")}>
                            <div className="flex items-center justify-between">
                                <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Clinical Chronology</h3>
                                {getFieldAccess(role, "clinicalNotes") === "E" && (
                                    <button
                                        onClick={() => setIsNoteModalOpen(true)}
                                        className="h-10 px-6 rounded-full bg-[#FFCDA2] text-white text-xs font-bold shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2"
                                    >
                                        <Plus size={16} /> Create SOAP Note
                                    </button>
                                )}
                            </div>

                            <div className="space-y-2">
                                <div className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.3em] mb-4 pl-8">Timeline Archives</div>
                                {filteredNotes.length === 0 ? (
                                    <div className="pl-8 py-10 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest italic">{searchQuery ? "No matching notes found." : "No clinical notes entries found."}</div>
                                ) : (
                                    filteredNotes.map((note) => (
                                        <ClinicalNote
                                            key={note.id}
                                            author={note.author?.name || "Kognith Staff"}
                                            date={new Date(note.created_at).toLocaleDateString()}
                                            time={new Date(note.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            type={note.type}
                                            content={note.content}
                                        />
                                    ))
                                )}
                            </div>
                        </section>
                    ) : (
                        <div className={cn("h-96 w-full rounded-[32px] border-2 border-dashed border-[#B8A99A]/10 bg-white/50 flex flex-col items-center justify-center text-center p-12", activeTab === "Notes" ? "flex" : "hidden")}>
                            <div className="h-20 w-20 rounded-full bg-red-50 shadow-xl flex items-center justify-center text-red-500 mb-6 font-bold">
                                !
                            </div>
                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D] mb-2">Access Restricted</h3>
                            <p className="text-sm text-[#B8A99A] max-w-sm">You do not have permission to view clinical chronology notes for this patient.</p>
                        </div>
                    )}

                    {/* Medications Section */}
                    <section className={cn("space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500", activeTab === "Medications" ? "block" : "hidden")}>
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Current Medications</h3>
                            <button
                                onClick={() => setIsPrescriptionModalOpen(true)}
                                className="h-10 px-6 rounded-full bg-[#FFCDA2] text-white text-xs font-bold shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2"
                            >
                                <Plus size={16} /> New Prescription
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            {filteredMedications.length === 0 ? (
                                <div className="p-20 text-center border-2 border-dashed border-[#B8A99A]/10 rounded-[32px] bg-white/50">
                                    <Pill size={40} className="mx-auto text-[#FF9B85] mb-4 opacity-50" />
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest italic">{searchQuery ? "No matching prescriptions." : "No active prescriptions found."}</p>
                                </div>
                            ) : (
                                filteredMedications.map((m) => (
                                    <div key={m.id} className="bg-white p-6 rounded-[28px] border border-[#B8A99A]/10 shadow-sm flex items-center justify-between group hover:shadow-md hover:border-[#FFCDA2]/30 transition-all">
                                        <div className="flex items-center gap-6">
                                            <div className="h-12 w-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center">
                                                <Pill size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-[#2D2D2D]">{m.medication}</p>
                                                <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-widest">{m.dosage} • {m.frequency}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-8">
                                            <div className="text-right">
                                                <p className="text-[9px] font-bold text-[#B8A99A] uppercase tracking-widest">Prescribed By</p>
                                                <p className="text-xs font-bold text-[#2D2D2D]">Dr. {m.doctor?.name || "Kognith Provider"}</p>
                                            </div>
                                            <span className={cn(
                                                "px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                m.status === 'active' ? "bg-green-50 text-green-600" : "bg-gray-100 text-gray-500"
                                            )}>
                                                {m.status}
                                            </span>
                                            <button
                                                aria-label="More options for this medication"
                                                className="h-10 w-10 rounded-full border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A] hover:bg-[#2D2D2D] hover:text-white transition-all"
                                            >
                                                <MoreVertical size={18} />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </section>

                    {/* Lab Results Section */}
                    <section className={cn("space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500", activeTab === "Lab Results" ? "block" : "hidden")}>
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Diagnostic Investigations</h3>
                            <button
                                onClick={() => setIsLabModalOpen(true)}
                                className="h-10 px-6 rounded-full bg-[#FFCDA2] text-white text-xs font-bold shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2"
                            >
                                <Plus size={16} /> Order Test
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {filteredLabs.length === 0 ? (
                                <div className="col-span-2 p-20 text-center border-2 border-dashed border-[#B8A99A]/10 rounded-[32px] bg-white/50">
                                    <FlaskConical size={40} className="mx-auto text-[#FF9B85] mb-4 opacity-50" />
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest italic">{searchQuery ? "No matching lab results." : "No lab results entries found."}</p>
                                </div>
                            ) : (
                                filteredLabs.map((l) => (
                                    <Link href={`${routes.labResult(l.id)}?from=patient`} key={l.id} className="block group">
                                        <div className="bg-white p-8 rounded-[32px] border border-[#B8A99A]/10 shadow-sm relative overflow-hidden group-hover:shadow-lg hover:border-[#FFCDA2]/30 transition-all">
                                            {l.is_critical && (
                                                <div className="absolute top-0 right-0 px-4 py-1 bg-red-500 text-white text-[8px] font-black uppercase tracking-[0.2em] rounded-bl-xl rotate-0">
                                                    Critical
                                                </div>
                                            )}
                                            <div className="flex items-start justify-between mb-6">
                                                <div>
                                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">{l.category}</p>
                                                    <h4 className="text-lg font-serif font-bold text-[#2D2D2D]">{l.test_name}</h4>
                                                </div>
                                                <div className={cn(
                                                    "h-12 w-12 rounded-2xl flex items-center justify-center",
                                                    l.is_abnormal === 'High' || l.is_abnormal === 'Low' ? "bg-red-50 text-red-500" : "bg-[#FDFCFB] text-[#B8A99A]"
                                                )}>
                                                    <Activity size={24} className={l.is_critical ? "animate-pulse" : ""} />
                                                </div>
                                            </div>

                                            <div className="flex items-end justify-between">
                                                <div>
                                                    <div className="flex items-baseline gap-2">
                                                        <span className={cn(
                                                            "text-3xl font-black",
                                                            l.is_abnormal === 'High' || l.is_abnormal === 'Low' ? "text-red-500" : "text-[#2D2D2D]"
                                                        )}>{l.value}</span>
                                                        <span className="text-xs font-bold text-[#B8A99A] uppercase">{l.unit}</span>
                                                    </div>
                                                    <p className="text-[10px] font-medium text-[#B8A99A] mt-2">Ref Range: {l.ref_range}</p>
                                                </div>
                                                <div className="text-right">
                                                    <div className="flex items-center gap-1 justify-end text-emerald-500 mb-1">
                                                        <TrendingUp size={12} />
                                                        <span className="text-[10px] font-black uppercase tracking-tighter">{l.trend}</span>
                                                    </div>
                                                    <p className="text-[10px] text-[#B8A99A] font-medium">{new Date(l.created_at).toLocaleDateString()}</p>
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))
                            )}
                        </div>
                    </section>

                    {/* Overview Tab */}
                    <section className={cn("space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500", activeTab === "Overview" ? "block" : "hidden")}>
                        <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Patient Overview</h3>

                        {/* Patient Summary Card */}
                        <div className="bg-white rounded-[32px] p-8 shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-[#FFF8F0] flex items-center justify-center text-[#FF9B85]">
                                    <User size={20} />
                                </div>
                                <div>
                                    <h4 className="text-lg font-serif font-bold text-[#2D2D2D]">Demographics & Contact</h4>
                                    <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-tight">Patient identification details</p>
                                </div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest mb-1">Full Name</p>
                                    <p className="text-sm font-bold text-[#2D2D2D]">{patient.full_name}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest mb-1">Date of Birth</p>
                                    <p className="text-sm font-bold text-[#2D2D2D]">{patient.dob ? new Date(patient.dob).toLocaleDateString() : 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest mb-1">Gender</p>
                                    <p className="text-sm font-bold text-[#2D2D2D]">{patient.gender || 'N/A'}</p>
                                </div>
                                {getFieldAccess(role, "bloodGroup") !== "X" && (
                                    <div>
                                        <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest mb-1">Blood Group</p>
                                        <p className="text-sm font-bold text-[#2D2D2D]">{patient.blood_group || 'N/A'}</p>
                                    </div>
                                )}
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest mb-1">Phone</p>
                                    <p className="text-sm font-bold text-[#2D2D2D]">{patient.phone || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest mb-1">Email</p>
                                    <p className="text-sm font-bold text-[#2D2D2D] truncate">{patient.email || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest mb-1">Insurance</p>
                                    <p className="text-sm font-bold text-[#2D2D2D]">{patient.insurance || 'N/A'}</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest mb-1">Status</p>
                                    <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                        patient.status === 'Active' ? "bg-green-50 text-green-600" : patient.status === 'Discharged' ? "bg-gray-100 text-gray-500" : "bg-amber-50 text-amber-600"
                                    )}>{patient.status}</span>
                                </div>
                            </div>
                        </div>

                        {/* Active Problem List */}
                        <div className="bg-white rounded-[32px] p-8 shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-[#FFF8F0] flex items-center justify-center text-[#FF9B85]">
                                    <ClipboardList size={20} />
                                </div>
                                <div>
                                    <h4 className="text-lg font-serif font-bold text-[#2D2D2D]">Active Problem List</h4>
                                    <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-tight">Current diagnoses and conditions</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {Object.entries(ICD_CODES).slice(0, 6).map(([name, code], i) => (
                                    <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-[#B8A99A]/10 hover:bg-[#FFF8F0] transition-colors">
                                        <div className="flex items-center gap-4">
                                            <div className={cn("h-2 w-2 rounded-full", i < 3 ? "bg-red-400" : "bg-amber-400")} />
                                            <div>
                                                <p className="text-sm font-bold text-[#2D2D2D]">{name}</p>
                                                <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-widest">ICD-10: {code}</p>
                                            </div>
                                        </div>
                                        <span className={cn("text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                                            i < 3 ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600"
                                        )}>{i < 3 ? 'Active' : 'Monitoring'}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Encounters */}
                        <div className="bg-white rounded-[32px] p-8 shadow-[0_4px_30px_rgba(0,0,0,0.04)] border border-[#B8A99A]/10">
                            <div className="flex items-center gap-4 mb-6">
                                <div className="h-10 w-10 rounded-xl bg-[#FFF8F0] flex items-center justify-center text-[#FF9B85]">
                                    <Clock size={20} />
                                </div>
                                <div>
                                    <h4 className="text-lg font-serif font-bold text-[#2D2D2D]">Recent Encounters</h4>
                                    <p className="text-[10px] text-[#B8A99A] font-medium uppercase tracking-tight">Latest clinical interactions</p>
                                </div>
                            </div>
                            <div className="space-y-3">
                                {filteredEncounters.length === 0 ? (
                                    <div className="p-4 text-center text-[10px] uppercase text-[#B8A99A] italic">{searchQuery ? "No matching encounters." : "No prior encounters."}</div>
                                ) : (
                                    filteredEncounters.slice(0, 5).map((enc, i) => (
                                        <div key={i} className="flex items-center justify-between p-4 rounded-2xl border border-[#B8A99A]/10 hover:bg-[#FFF8F0] transition-colors">
                                            <div className="flex items-center gap-4">
                                                <div className={cn("h-10 w-10 rounded-xl flex items-center justify-center text-white",
                                                    enc.type === 'Emergency' ? "bg-red-400" : enc.type === 'Inpatient' ? "bg-blue-400" : enc.type === 'Telehealth' ? "bg-purple-400" : "bg-green-400"
                                                )}>
                                                    <Activity size={18} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-[#2D2D2D]">{enc.chief_complaint || 'General Checkup'}</p>
                                                    <p className="text-[10px] text-[#B8A99A] font-medium">{enc.attending_provider_id || 'Staff'} • {enc.type}</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider",
                                                    enc.type === 'Emergency' ? "bg-red-100 text-red-700" : enc.type === 'Inpatient' ? "bg-blue-100 text-blue-700" : enc.type === 'Telehealth' ? "bg-purple-100 text-purple-700" : "bg-green-100 text-green-700"
                                                )}>{enc.type}</span>
                                                <p className="text-[10px] text-[#B8A99A] mt-1">{new Date(enc.date).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Diagnoses Tab */}
                    <section className={cn("space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500", activeTab === "Diagnoses" ? "block" : "hidden")}>
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Diagnoses & Problem List</h3>
                            {getFieldAccess(role, "clinicalNotes") === "E" && (
                                <button className="h-10 px-6 rounded-full bg-[#FFCDA2] text-white text-xs font-bold shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2">
                                    <Plus size={16} /> Add Diagnosis
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            {Object.entries(ICD_CODES).map(([name, code], i) => {
                                const severity = i < 3 ? 'High' : i < 8 ? 'Moderate' : 'Low'
                                const status = i < 10 ? 'Active' : 'Resolved'
                                const onsetDays = (i + 1) * 45

                                return (
                                    <div key={i} className="bg-white p-6 rounded-[28px] border border-[#B8A99A]/10 shadow-sm hover:shadow-md hover:border-[#FFCDA2]/30 transition-all">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-start gap-4">
                                                <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center",
                                                    severity === 'High' ? "bg-red-50 text-red-500" : severity === 'Moderate' ? "bg-amber-50 text-amber-500" : "bg-green-50 text-green-500"
                                                )}>
                                                    <ClipboardList size={24} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-bold text-[#2D2D2D]">{name}</p>
                                                    <div className="flex items-center gap-3 mt-1">
                                                        <span className="text-[10px] font-black text-[#FF9B85] bg-[#FFF8F0] px-2 py-0.5 rounded-full">{code}</span>
                                                        <span className="text-[10px] text-[#B8A99A] uppercase tracking-widest">Onset: {onsetDays} days ago</span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3">
                                                <span className={cn("text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                                                    severity === 'High' ? "bg-red-50 text-red-600" : severity === 'Moderate' ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600"
                                                )}>{severity}</span>
                                                <span className={cn("text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest",
                                                    status === 'Active' ? "bg-blue-50 text-blue-600" : "bg-gray-100 text-gray-500"
                                                )}>{status}</span>
                                            </div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </section>

                    {/* Imaging Tab */}
                    <section className={cn("space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500", activeTab === "Imaging" ? "block" : "hidden")}>
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Imaging Studies</h3>
                            <button
                                onClick={() => setIsImagingModalOpen(true)}
                                className="h-10 px-6 rounded-full bg-[#FFCDA2] text-white text-xs font-bold shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2"
                            >
                                <Plus size={16} /> Order Study
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {imagingOrders.length === 0 ? (
                                <div className="col-span-2 p-20 text-center border-2 border-dashed border-[#B8A99A]/10 rounded-[32px] bg-white/50">
                                    <ImageIcon size={40} className="mx-auto text-[#FF9B85] mb-4 opacity-50" />
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest italic">No imaging orders found.</p>
                                </div>
                            ) : (
                                imagingOrders.map((img, i) => {
                                    const modalityColors: Record<string, string> = {
                                        'X-Ray': 'bg-blue-50 text-blue-600',
                                        'CT': 'bg-purple-50 text-purple-600',
                                        'MRI': 'bg-indigo-50 text-indigo-600',
                                        'Ultrasound': 'bg-teal-50 text-teal-600',
                                        'Mammography': 'bg-pink-50 text-pink-600',
                                    }

                                    return (
                                        <Link href={`${routes.imagingOrder(img.id)}?from=patient`} key={i} className="block group">
                                            <div className="bg-white p-8 rounded-[32px] border border-[#B8A99A]/10 shadow-sm relative overflow-hidden group-hover:shadow-lg hover:border-[#FFCDA2]/30 transition-all">
                                                {img.priority === 'STAT' && (
                                                    <div className="absolute top-0 right-0 px-4 py-1 bg-red-500 text-white text-[8px] font-black uppercase tracking-[0.2em] rounded-bl-xl">STAT</div>
                                                )}
                                                <div className="flex items-start justify-between mb-6">
                                                    <div>
                                                        <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">{img.modality}</p>
                                                        <h4 className="text-lg font-serif font-bold text-[#2D2D2D]">{img.body_part}</h4>
                                                    </div>
                                                    <div className={cn("h-12 w-12 rounded-2xl flex items-center justify-center", modalityColors[img.modality] || 'bg-gray-50 text-gray-600')}>
                                                        <ImageIcon size={24} />
                                                    </div>
                                                </div>
                                                <div className="space-y-2 mb-4">
                                                    <div className="flex justify-between text-xs">
                                                        <span className="text-[#B8A99A]">Indication</span>
                                                        <span className="font-bold text-[#2D2D2D] text-right max-w-[60%] truncate">{img.indication}</span>
                                                    </div>
                                                    <div className="flex justify-between text-xs">
                                                        <span className="text-[#B8A99A]">Ordered By</span>
                                                        <span className="font-bold text-[#2D2D2D]">{img.ordered_by || 'Provider'}</span>
                                                    </div>
                                                    <div className="flex justify-between text-xs">
                                                        <span className="text-[#B8A99A]">Date</span>
                                                        <span className="font-bold text-[#2D2D2D]">{new Date(img.ordered_date).toLocaleDateString()}</span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                        img.status === 'Reported' ? "bg-green-50 text-green-600" : img.status === 'Completed' ? "bg-blue-50 text-blue-600" : img.status === 'In-Progress' ? "bg-amber-50 text-amber-600" : "bg-gray-100 text-gray-500"
                                                    )}>{img.status}</span>
                                                    <span className={cn("px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                                                        img.priority === 'STAT' ? "bg-red-50 text-red-600" : img.priority === 'Urgent' ? "bg-amber-50 text-amber-600" : "bg-gray-100 text-gray-500"
                                                    )}>{img.priority}</span>
                                                </div>
                                            </div>
                                        </Link>
                                    )
                                })
                            )}
                        </div>
                    </section>

                    {/* Documents Tab */}
                    <section className={cn("space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500", activeTab === "Documents" ? "block" : "hidden")}>
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Clinical Documents</h3>
                            <button className="h-10 px-6 rounded-full bg-[#FFCDA2] text-white text-xs font-bold shadow-md shadow-[#FFCDA2]/20 flex items-center gap-2">
                                <Plus size={16} /> Upload Document
                            </button>
                        </div>

                        <div className="grid grid-cols-1 gap-4">
                            {[
                                { title: 'Discharge Summary', category: 'Clinical', date: 'Jan 15, 2025', author: 'Dr. Sarah Wilson', size: '2.4 MB', format: 'PDF' },
                                { title: 'Referral Letter — Cardiology', category: 'Referral', date: 'Jan 10, 2025', author: 'Dr. Michael Chen', size: '1.1 MB', format: 'PDF' },
                                { title: 'Lab Report — Comprehensive Metabolic Panel', category: 'Lab', date: 'Jan 8, 2025', author: 'Dr. Emily Brown', size: '856 KB', format: 'PDF' },
                                { title: 'Surgical Consent Form', category: 'Legal', date: 'Dec 20, 2024', author: 'Patient', size: '420 KB', format: 'PDF' },
                                { title: 'Pre-Authorization — MRI Spine', category: 'Insurance', date: 'Dec 15, 2024', author: patient.insurance || 'Insurance', size: '180 KB', format: 'PDF' },
                                { title: 'Radiology Report — Chest X-Ray', category: 'Imaging', date: 'Dec 10, 2024', author: 'Dr. James Lee', size: '1.8 MB', format: 'DICOM' },
                                { title: 'Physical Therapy Progress Note', category: 'Clinical', date: 'Dec 5, 2024', author: 'Dr. Rachel Kim', size: '640 KB', format: 'PDF' },
                            ].map((doc, i) => {
                                const catColors: Record<string, string> = {
                                    'Clinical': 'bg-blue-50 text-blue-600',
                                    'Referral': 'bg-purple-50 text-purple-600',
                                    'Lab': 'bg-green-50 text-green-600',
                                    'Legal': 'bg-amber-50 text-amber-600',
                                    'Insurance': 'bg-teal-50 text-teal-600',
                                    'Imaging': 'bg-indigo-50 text-indigo-600',
                                }

                                return (
                                    <div key={i} className="bg-white p-6 rounded-[28px] border border-[#B8A99A]/10 shadow-sm flex items-center justify-between group hover:shadow-md hover:border-[#FFCDA2]/30 transition-all">
                                        <div className="flex items-center gap-6">
                                            <div className="h-12 w-12 rounded-2xl bg-[#FFF8F0] text-[#FF9B85] flex items-center justify-center">
                                                <FileText size={24} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-[#2D2D2D]">{doc.title}</p>
                                                <div className="flex items-center gap-3 mt-1">
                                                    <span className={cn("text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest", catColors[doc.category] || 'bg-gray-100 text-gray-600')}>{doc.category}</span>
                                                    <span className="text-[10px] text-[#B8A99A]">{doc.date}</span>
                                                    <span className="text-[10px] text-[#B8A99A]">• {doc.author}</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-[10px] font-bold text-[#B8A99A] uppercase">{doc.format}</p>
                                                <p className="text-[10px] text-[#B8A99A]">{doc.size}</p>
                                            </div>
                                            <button className="h-10 w-10 rounded-full border border-[#B8A99A]/10 flex items-center justify-center text-[#B8A99A] hover:bg-[#2D2D2D] hover:text-white transition-all opacity-0 group-hover:opacity-100">
                                                <ChevronDown size={18} />
                                            </button>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </section >

                </div>
            </main>

            {/* Floating Alert (Toast-like) */}
            {
                vitals[0]?.spo2 < 95 && (
                    <div className="fixed bottom-10 right-10 z-50 animate-in slide-in-from-right-10">
                        <div className="h-16 px-6 rounded-2xl bg-white shadow-2xl border border-red-100 flex items-center gap-4">
                            <div className="h-10 w-10 rounded-full bg-red-50 text-red-500 flex items-center justify-center">
                                <AlertCircle size={20} />
                            </div>
                            <div>
                                <p className="text-[11px] font-black text-red-500 uppercase tracking-widest">Critical Alert</p>
                                <p className="text-[10px] font-bold text-[#B8A99A]">Hypoxia Risk: SpO2 {vitals[0].spo2}% detected.</p>
                            </div>
                            <button className="h-8 px-4 rounded-lg bg-red-500 text-white text-[9px] font-bold uppercase ml-4 shadow-lg shadow-red-200">Respond</button>
                        </div>
                    </div>
                )
            }

        </div>
    )
}
