"use client"

import { useState, useEffect } from "react"
import {
    X,
    Search,
    Plus,
    Trash2,
    Printer,
    Save,
    Send,
    AlertCircle,
    Star,
    FileText,
    Pill,
    History
} from "lucide-react"
import { PrintableRx } from "../print/PrintableRx"
import { supabase } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { createPrescription } from "@/lib/data/supabase-queries"
import { toast } from "sonner"
import { useAuth } from "@/context/AuthContext"
import { useFocusTrap } from "@/hooks/useFocusTrap"
import { checkMedicationSafety, SafetyResult } from "@/lib/pharmacy/guardrails"

// --- Types ---

interface Doctor {
    id: string
    name: string
    specialty: string
    license: string
}

interface Drug {
    id: string
    name: string
    strength: string
    frequency: string
    duration: string
    route: string
    instructions: string
}

interface PrescriptionModalProps {
    isOpen: boolean
    onClose: () => void
    patient: {
        id: string
        name: string
        age?: number
        gender?: string
    } | null
}

// --- Mock Data ---

const MOCK_DRUGS = [
    "Amlodipine 5mg",
    "Metformin 500mg",
    "Amoxicillin 250mg",
    "Atorvastatin 10mg",
    "Paracetamol 500mg",
    "Lisinopril 10mg",
    "Losartan 50mg",
    "Gabapentin 300mg",
]

// --- Main Component ---

export function PrescriptionModal({ isOpen, onClose, patient }: PrescriptionModalProps) {
    const { user } = useAuth()
    const [doctors, setDoctors] = useState<Doctor[]>([])
    const [prescribingDoctor, setPrescribingDoctor] = useState<Doctor | null>(null)
    const [isLoading, setIsLoading] = useState(true)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [search, setSearch] = useState("")
    const [selectedDrug, setSelectedDrug] = useState<Partial<Drug>>({
        strength: "5mg",
        frequency: "OD",
        duration: "7 Days",
        route: "Oral",
        instructions: "After Meals"
    })
    const [prescriptionList, setPrescriptionList] = useState<Drug[]>([])
    const [safetyResult, setSafetyResult] = useState<SafetyResult | null>(null)
    const [patientData, setPatientData] = useState<any>(null)
    const containerRef = useFocusTrap(isOpen)

    useEffect(() => {
        async function fetchDoctors() {
            try {
                const { data, error } = await supabase
                    .from('doctors')
                    .select('id, name, specialty, license')
                    .order('name');
                if (error) throw error;

                const mapped: Doctor[] = ((data as any[]) || []).map(d => ({
                    id: d.id,
                    name: d.name,
                    specialty: d.specialty || 'General Practitioner',
                    license: d.license || 'REG-PENDING-HMS'
                }));
                setDoctors(mapped);
                // Attempt to auto-select current logged-in doctor if possible
                if (user?.name) {
                    // This is a rough match, ideally we link user.id to doctor.id
                    const currentDoc = mapped.find(d => d.name === user.name) || mapped[0]
                    setPrescribingDoctor(currentDoc)
                } else if (mapped.length > 0) {
                    setPrescribingDoctor(mapped[0]);
                }
            } catch (err) {
                console.error("Error fetching prescribing doctors:", err);
            } finally {
                setIsLoading(false);
            }
        }
        if (isOpen) fetchDoctors();
    }, [isOpen, user]);

    // Fetch patient details (allergies) and existing meds
    useEffect(() => {
        async function fetchPatientSafetyContext() {
            if (!isOpen || !patient?.id) return
            try {
                const { data: pat } = await supabase.from('patients').select('*').eq('id', patient.id).single()
                const { data: meds } = await supabase.from('prescriptions').select('medication').eq('patient_id', patient.id).eq('status', 'active')

                setPatientData({
                    ...(pat as any),
                    activeMeds: (meds as any[])?.map((m: any) => m.medication) || []
                })
            } catch (err) {
                console.error("Error fetching patient safety context:", err)
            }
        }
        fetchPatientSafetyContext()
    }, [isOpen, patient?.id])

    // Run safety checks on every change
    useEffect(() => {
        if (!selectedDrug.name && prescriptionList.length === 0) {
            setSafetyResult(null)
            return
        }

        const existingMedsInPrescription = prescriptionList.map(d => d.name).filter(Boolean) as string[]
        const currentActiveMeds = patientData?.activeMeds || []

        const result = checkMedicationSafety({
            patientId: patient?.id || '',
            medication: selectedDrug.name || '',
            existingMedications: [...existingMedsInPrescription, ...currentActiveMeds],
            allergies: Array.isArray(patientData?.allergies) ? patientData.allergies : []
        })

        setSafetyResult(result)
    }, [selectedDrug.name, prescriptionList, patientData, patient?.id])

    const addDrug = () => {
        if (!selectedDrug.name) return
        const newDrug = {
            ...selectedDrug,
            id: Math.random().toString(36).substr(2, 9),
        } as Drug
        setPrescriptionList([...prescriptionList, newDrug])
        setSearch("")
        setSelectedDrug({
            strength: "5mg",
            frequency: "OD",
            duration: "7 Days",
            route: "Oral",
            instructions: "After Meals"
        })
    }

    const removeDrug = (id: string) => {
        setPrescriptionList(prescriptionList.filter(d => d.id !== id))
    }

    const handleGeneratePrescription = async () => {
        if (!patient || !prescribingDoctor || prescriptionList.length === 0) {
            toast.error("Please add medications and ensure patient/doctor details are correct.")
            return
        }

        setIsSubmitting(true)
        try {
            // In a real app, we might save each drug as a line item or a JSON blob.
            // For this schema, we'll save one record per drug or a summary.
            // Looking at schema: 'prescriptions' table has 'medication', 'dosage', 'frequency', etc.
            // This suggests one row per medication.
            // We should loop insert.

            const promises = prescriptionList.map(drug =>
                createPrescription({
                    patient_id: patient.id,
                    doctor_id: prescribingDoctor.id,
                    medication: drug.name,
                    dosage: drug.strength,
                    frequency: drug.frequency,
                    route: drug.route,
                    indication: drug.instructions, // mapping instructions to indication for now
                    start_date: new Date().toISOString(),
                    status: 'active'
                })
            )

            await Promise.all(promises)

            toast.success("Prescription generated successfully")
            onClose()
            setPrescriptionList([])
        } catch (error) {
            console.error(error)
            toast.error("Failed to generate prescription")
        } finally {
            setIsSubmitting(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Overlay */}
            <div
                className="absolute inset-0 bg-[#2D2D2D]/40 backdrop-blur-md animate-in fade-in duration-300"
                onClick={onClose}
            />

            {/* Modal Container */}
            <div ref={containerRef} className="relative w-full max-w-[1100px] h-[85vh] bg-white rounded-[32px] shadow-2xl overflow-hidden flex animate-in zoom-in-95 duration-300">

                {/* --- Left Section: Drug Entry (60%) --- */}
                <div className="w-[60%] border-r border-[#B8A99A]/10 flex flex-col pt-8 bg-[#FDFCFB]/50">

                    {/* Header */}
                    <div className="px-10 mb-8 flex justify-between items-start">
                        <div>
                            <h2 className="text-2xl font-serif font-bold text-[#2D2D2D] mb-1">New Prescription</h2>
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-muted uppercase tracking-widest">Patient:</span>
                                <span className="text-xs font-bold text-[#2D2D2D]">{patient?.name || "Unknown"}</span>
                                {patient?.id && (
                                    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-red-50 border border-red-100 animate-pulse">
                                        <AlertCircle size={10} className="text-red-500" />
                                        <span className="text-[9px] font-black text-red-500 uppercase">Allergy Check</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto px-10 pb-10 space-y-8 scrollbar-hide">

                        {/* Drug Search */}
                        <div className="space-y-4">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted" size={18} />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search medication name..."
                                    aria-label="Search medication name"
                                    className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white border border-[#B8A99A]/15 shadow-sm outline-none focus:border-[#FFCDA2] transition-colors text-sm font-medium"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {MOCK_DRUGS.slice(0, 4).map(drug => (
                                    <button
                                        key={drug}
                                        onClick={() => {
                                            setSelectedDrug({ ...selectedDrug, name: drug })
                                            setSearch(drug)
                                        }}
                                        className="px-4 py-2 rounded-full bg-white border border-muted-light/10 text-[10px] font-bold text-muted hover:border-[#FFCDA2] hover:text-[#FF9B85] transition-all flex items-center gap-2"
                                    >
                                        <Star size={12} /> {drug}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Entry Form */}
                        <div className="grid grid-cols-2 gap-6 p-8 rounded-3xl bg-white border border-[#B8A99A]/10 shadow-sm relative">
                            <div className="space-y-2 col-span-2">
                                <label className="text-[10px] font-black text-muted uppercase tracking-widest">Selected Drug</label>
                                <div className="h-12 px-4 rounded-xl bg-gray-50 flex items-center text-sm font-bold text-[#2D2D2D] border border-gray-100">
                                    {selectedDrug.name || "None Selected"}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-[10px] font-black text-muted uppercase tracking-widest">Frequency</label>
                                <div className="flex gap-1 p-1 bg-gray-50 rounded-xl border border-gray-100">
                                    {["OD", "BD", "TDS", "QID"].map(f => (
                                        <button
                                            key={f}
                                            onClick={() => setSelectedDrug({ ...selectedDrug, frequency: f })}
                                            className={cn(
                                                "flex-1 py-2 rounded-lg text-[10px] font-black transition-all",
                                                selectedDrug.frequency === f ? "bg-white text-[#FF9B85] shadow-sm" : "text-muted"
                                            )}
                                        >{f}</button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label htmlFor="drug-duration" className="text-[10px] font-black text-muted uppercase tracking-widest">Duration</label>
                                <select
                                    id="drug-duration"
                                    className="w-full h-11 px-4 rounded-xl bg-gray-50 border border-gray-100 text-xs font-bold outline-none"
                                    onChange={(e) => setSelectedDrug({ ...selectedDrug, duration: e.target.value })}
                                    value={selectedDrug.duration}
                                >
                                    <option>7 Days</option>
                                    <option>15 Days</option>
                                    <option>1 Month</option>
                                </select>
                            </div>

                            <div className="space-y-2 col-span-2">
                                <label htmlFor="drug-instructions" className="text-[10px] font-black text-muted uppercase tracking-widest">Instructions</label>
                                <div className="flex flex-wrap gap-2 mb-3">
                                    {["Before Meals", "After Meals", "Empty Stomach"].map(ins => (
                                        <button
                                            type="button"
                                            key={ins}
                                            onClick={() => setSelectedDrug({ ...selectedDrug, instructions: ins })}
                                            className={cn(
                                                "px-3 py-1.5 rounded-lg text-[9px] font-bold border transition-all",
                                                selectedDrug.instructions === ins ? "bg-[#FFCDA2]/10 border-[#FFCDA2] text-[#FF9B85]" : "bg-white border-muted-light/10 text-muted"
                                            )}
                                        >{ins}</button>
                                    ))}
                                </div>
                                <textarea
                                    id="drug-instructions"
                                    className="w-full p-4 rounded-xl bg-gray-50 border border-gray-100 text-xs font-medium outline-none h-20 resize-none"
                                    placeholder="Additional custom instructions..."
                                    value={selectedDrug.instructions === 'Before Meals' || selectedDrug.instructions === 'After Meals' || selectedDrug.instructions === 'Empty Stomach' ? '' : selectedDrug.instructions}
                                    onChange={(e) => setSelectedDrug({ ...selectedDrug, instructions: e.target.value })}
                                ></textarea>
                            </div>

                            <button
                                onClick={addDrug}
                                disabled={!selectedDrug.name}
                                className="col-span-2 h-14 rounded-2xl bg-[#FFCDA2] text-white text-sm font-bold shadow-xl shadow-[#FFCDA2]/20 hover:bg-[#FFB070] disabled:opacity-50 disabled:grayscale transition-all flex items-center justify-center gap-3"
                            >
                                <Plus size={20} /> Add Medication to Rx
                            </button>
                        </div>

                        {/* Drug Interaction Alerts */}
                        {safetyResult && !safetyResult.safe && (
                            <div className={cn(
                                "p-4 rounded-2xl border flex items-center gap-4 animate-in slide-in-from-top-2",
                                safetyResult.severity === 'CRITICAL' ? "bg-red-50 border-red-100" : "bg-orange-50 border-orange-100"
                            )}>
                                <div className={cn(
                                    "h-10 w-10 rounded-full text-white flex items-center justify-center",
                                    safetyResult.severity === 'CRITICAL' ? "bg-red-500" : "bg-orange-500"
                                )}>
                                    <AlertCircle size={20} />
                                </div>
                                <div className="flex-1">
                                    <p className={cn(
                                        "text-[11px] font-black uppercase tracking-widest",
                                        safetyResult.severity === 'CRITICAL' ? "text-red-500" : "text-orange-500"
                                    )}>
                                        {safetyResult.severity} SAFETY ALERT
                                    </p>
                                    <div className="space-y-1 mt-1">
                                        {safetyResult.conflicts.map((c, i) => (
                                            <p key={i} className={cn(
                                                "text-[10px] font-bold",
                                                safetyResult.severity === 'CRITICAL' ? "text-red-400" : "text-orange-400"
                                            )}>{c}</p>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Added Drugs List */}
                        <div className="space-y-4">
                            <h3 className="text-[10px] font-black text-muted uppercase tracking-[0.2em]">Active Prescription Items</h3>
                            <div className="space-y-3">
                                {prescriptionList.map(drug => (
                                    <div key={drug.id} className="p-4 rounded-2xl bg-white border border-[#B8A99A]/10 flex items-center justify-between group shadow-sm">
                                        <div className="flex items-center gap-4">
                                            <div className="h-10 w-10 rounded-xl bg-[#FFF8F0] flex items-center justify-center text-[#FF9B85]">
                                                <Pill size={18} />
                                            </div>
                                            <div>
                                                <p className="text-sm font-bold text-[#2D2D2D]">{drug.name}</p>
                                                <p className="text-[10px] text-[#B8A99A] font-medium">{drug.frequency} • {drug.duration} • {drug.instructions}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => removeDrug(drug.id)}
                                            className="h-9 w-9 rounded-lg hover:bg-red-50 hover:text-red-500 text-muted transition-all flex items-center justify-center opacity-0 group-hover:opacity-100"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                                {prescriptionList.length === 0 && (
                                    <div className="h-32 rounded-2xl border-2 border-dashed border-muted-light/10 flex flex-col items-center justify-center text-muted">
                                        <FileText size={24} className="mb-2 opacity-30" />
                                        <p className="text-[10px] font-black uppercase tracking-widest opacity-50">Empty Prescription</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="p-8 border-t border-[#B8A99A]/10 bg-white flex items-center justify-between">
                        <button onClick={onClose} className="px-6 py-2 text-xs font-bold text-muted hover:text-[#2D2D2D]">Cancel</button>
                        <div className="flex gap-4">
                            <button className="h-11 px-6 rounded-xl border border-muted-light/20 text-xs font-bold text-muted flex items-center gap-2 hover:bg-gray-50 transition-all">
                                <History size={16} /> Load Template
                            </button>
                            <button
                                onClick={handleGeneratePrescription}
                                disabled={isSubmitting || prescriptionList.length === 0}
                                className="h-11 px-8 rounded-xl bg-[#2D2D2D] text-white text-xs font-bold shadow-xl shadow-[#2D2D2D]/20 hover:scale-105 transition-all disabled:opacity-50 disabled:scale-100"
                            >
                                {isSubmitting ? "Generating..." : "Generate Prescription"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* --- Right Section: Live Preview (40%) --- */}
                <div className="w-[40%] bg-white p-12 flex flex-col items-center overflow-y-auto">

                    <div className="w-full max-w-[420px] bg-white aspect-[1/1.4] shadow-[0_10px_40px_rgba(0,0,0,0.06)] border border-gray-100 p-10 flex flex-col relative select-none">

                        {/* Letterhead */}
                        <div className="border-b-2 border-[#2D2D2D] pb-6 mb-8 flex justify-between items-start">
                            <div>
                                <h1 className="text-lg font-serif font-black text-[#2D2D2D] leading-none mb-1">KOGNITH CLINICAL OS</h1>
                                <p className="text-[8px] text-[#B8A99A] uppercase tracking-widest font-bold">248 Healthcare Blvd, San Francisco</p>
                            </div>
                            <div className="text-right">
                                <p className="text-[9px] font-black text-[#2D2D2D]">+1 800 244 901</p>
                                <p className="text-[8px] text-[#B8A99A] uppercase tracking-wider font-bold">info@kognith.hospital</p>
                            </div>
                        </div>

                        {/* Patient Detail Row */}
                        <div className="columns-2 gap-8 mb-10 w-full">
                            <div className="space-y-2">
                                <p className="text-[7px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Patient Name</p>
                                <p className="text-xs font-bold text-[#2D2D2D]">{patient?.name || "..."}</p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-[7px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Referral ID</p>
                                <p className="text-xs font-bold text-[#2D2D2D]">HMS-{patient?.id ? patient.id.substr(0, 4) : "000"}</p>
                            </div>
                            <div className="space-y-2 mt-4">
                                <p className="text-[7px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Date</p>
                                <p className="text-xs font-bold text-[#2D2D2D]">{new Date().toLocaleDateString()}</p>
                            </div>
                            <div className="space-y-2 mt-4">
                                <p className="text-[7px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Sex / Age</p>
                                <p className="text-xs font-bold text-[#2D2D2D]">{patient?.gender || "?"} / {patient?.age || "?"}y</p>
                            </div>
                        </div>

                        {/* RX Symbol */}
                        <div className="text-4xl font-serif font-black text-[#2D2D2D] mb-4 opacity-10">Rx</div>

                        {/* Prescribed Items */}
                        <div className="flex-1 space-y-6">
                            {prescriptionList.map((drug, i) => (
                                <div key={i} className="space-y-1">
                                    <div className="flex items-baseline justify-between border-b border-gray-50 pb-1">
                                        <p className="text-xs font-bold text-[#2D2D2D]">{i + 1}. {drug.name}</p>
                                        <p className="text-[9px] font-black text-[#FF9B85]">{drug.duration}</p>
                                    </div>
                                    <div className="flex items-center gap-4 text-[9px] font-medium text-[#B8A99A] pl-4">
                                        <span>• {drug.frequency}</span>
                                        <span>• {drug.route}</span>
                                        <span>• {drug.instructions}</span>
                                    </div>
                                </div>
                            ))}
                            {prescriptionList.length === 0 && (
                                <div className="h-32 flex items-center justify-center border border-dashed border-gray-100 rounded-lg">
                                    <p className="text-[8px] font-bold text-[#B8A99A] uppercase tracking-widest opacity-30">No Medications Added</p>
                                </div>
                            )}
                        </div>
                        {/* Doctor Selector */}
                        <div className="flex flex-col items-end gap-2">
                            <label className="text-[8px] font-black text-[#B8A99A] uppercase tracking-widest">Prescribing Doctor</label>
                            <select
                                className="h-10 px-4 bg-white border border-[#B8A99A]/20 rounded-xl text-[10px] font-bold text-[#2D2D2D] outline-none focus:border-[#FFCDA2]"
                                value={prescribingDoctor?.id}
                                onChange={(e) => {
                                    const d = doctors.find(doc => doc.id === e.target.value);
                                    if (d) setPrescribingDoctor(d);
                                }}
                            >
                                {doctors.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                ))}
                            </select>
                        </div>

                        {/* Footer / Signature */}
                        <div className="mt-12 pt-8 border-t border-gray-50 flex justify-between items-end">
                            <div className="space-y-4">
                                <div className="h-10 w-24 border-b border-[#2D2D2D]/20 flex items-center justify-center opacity-30">
                                    <span className="text-[9px] font-serif italic">Digital Seal</span>
                                </div>
                                <p className="text-[7px] font-black text-[#B8A99A] uppercase tracking-widest">Validated via Digital PKI</p>
                            </div>
                            <div className="text-right">
                                <div className="text-xs font-serif italic text-[#2D2D2D] mb-1">{prescribingDoctor?.name || user?.name || "Doctor"}</div>
                                <p className="text-[7px] font-black text-[#B8A99A] uppercase tracking-tight">{prescribingDoctor?.specialty || "Specialist"}</p>
                                <p className="text-[7px] font-black text-[#B8A99A] uppercase tracking-tight">Reg No: {prescribingDoctor?.license || "MED-9921-SF"}</p>
                            </div>
                        </div>
                    </div>

                    {/* Preview Actions */}
                    <div className="mt-10 flex gap-4">
                        <button
                            onClick={() => window.print()}
                            className="h-12 px-6 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/15 text-[#B8A99A] hover:text-[#2D2D2D] transition-all flex items-center gap-3"
                        >
                            <Printer size={18} /> <span className="text-xs font-bold">Print Rx</span>
                        </button>
                        <button className="h-12 px-6 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/15 text-[#B8A99A] hover:text-[#2D2D2D] transition-all flex items-center gap-3">
                            <Save size={18} /> <span className="text-xs font-bold">Save Draft</span>
                        </button>
                        <button className="h-12 px-6 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/15 text-[#B8A99A] hover:text-[#2D2D2D] transition-all flex items-center gap-3">
                            <Send size={18} /> <span className="text-xs font-bold">Email Patient</span>
                        </button>
                    </div>
                </div>

                {/* Printable Component (Hidden unless printing) */}
                <PrintableRx
                    patient={patient}
                    doctor={prescribingDoctor}
                    medications={prescriptionList}
                    date={new Date().toLocaleDateString()}
                />

                {/* Close Button */}
                <button
                    onClick={onClose}
                    aria-label="Close prescription modal"
                    className="absolute top-8 right-8 h-12 w-12 rounded-full bg-white shadow-xl flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all z-50 hover:rotate-90"
                >
                    <X size={24} />
                </button>
            </div>
        </div>
    )
}
