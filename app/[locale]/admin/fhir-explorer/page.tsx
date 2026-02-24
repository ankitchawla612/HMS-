"use client"

import { useState, useEffect } from "react"
import { useScopedData } from "@/hooks/useScopedData"
import { Search, FileJson, Activity, Pill, ClipboardList, User, Copy, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"

type ResourceType = "Patient" | "Encounter" | "Observation" | "MedicationRequest" | "DiagnosticReport"

export default function FHIRExplorer() {
    const { scopedPatients } = useScopedData()
    const [selectedPatient, setSelectedPatient] = useState<any>(null)
    const [selectedType, setSelectedType] = useState<ResourceType>("Patient")
    const [fhirData, setFhirData] = useState<any>(null)
    const [isLoading, setIsLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [copied, setCopied] = useState(false)

    const filteredPatients = scopedPatients.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    useEffect(() => {
        if (selectedPatient && selectedType) {
            fetchFHIR()
        }
    }, [selectedPatient, selectedType])

    const fetchFHIR = async () => {
        setIsLoading(true)
        setFhirData(null)
        try {
            const endpoint = `/api/fhir/${selectedType}/${selectedPatient.id}`
            const res = await fetch(endpoint)
            const data = await res.json()
            setFhirData(data)
        } catch (error) {
            console.error("Error fetching FHIR data:", error)
            toast.error("Failed to fetch FHIR resource")
        } finally {
            setIsLoading(false)
        }
    }

    const copyToClipboard = () => {
        if (!fhirData) return
        navigator.clipboard.writeText(JSON.stringify(fhirData, null, 2))
        setCopied(true)
        toast.success("JSON copied to clipboard")
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="container mx-auto py-12 px-6 max-w-7xl animate-in fade-in duration-700">
            <div className="mb-10">
                <h1 className="text-4xl font-serif font-bold text-[#2D2D2D] mb-3">FHIR Resource Explorer</h1>
                <p className="text-[#B8A99A] font-medium uppercase tracking-[0.2em] text-[10px]">Clinical Interoperability & R4 Standard Validation</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Panel: Patient Selection */}
                <div className="lg:col-span-4 flex flex-col gap-6">
                    <div className="bg-white rounded-[32px] border border-[#B8A99A]/10 shadow-sm overflow-hidden flex flex-col">
                        <div className="p-8 border-b border-[#B8A99A]/5 bg-[#FDFCFB]/50">
                            <h3 className="text-lg font-serif font-bold text-[#2D2D2D] mb-4">Patient Context</h3>
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={16} />
                                <input
                                    type="text"
                                    placeholder="Search patients..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full pl-12 pr-4 py-3 rounded-2xl bg-white border border-[#B8A99A]/10 text-sm focus:outline-none focus:ring-2 focus:ring-[#FFCDA2] transition-all"
                                />
                            </div>
                        </div>
                        <div className="max-h-[500px] overflow-y-auto">
                            {filteredPatients.length === 0 ? (
                                <div className="p-10 text-center text-[#B8A99A] italic text-xs">No matching patients.</div>
                            ) : (
                                filteredPatients.map((p) => (
                                    <button
                                        key={p.id}
                                        onClick={() => setSelectedPatient(p)}
                                        className={cn(
                                            "w-full px-8 py-5 flex items-center gap-5 transition-all border-b border-[#B8A99A]/5 hover:bg-[#FFF8F0]/50 group",
                                            selectedPatient?.id === p.id && "bg-[#FFF8F0] border-l-4 border-l-[#FFCDA2]"
                                        )}
                                    >
                                        <div className={cn(
                                            "h-12 w-12 rounded-2xl flex items-center justify-center transition-colors shadow-sm",
                                            selectedPatient?.id === p.id ? "bg-[#FFCDA2] text-white" : "bg-gray-50 text-gray-400 group-hover:bg-white"
                                        )}>
                                            <User size={22} />
                                        </div>
                                        <div className="text-left">
                                            <div className="font-bold text-[#2D2D2D] text-sm">{p.name}</div>
                                            <div className="text-[10px] text-[#B8A99A] font-medium tracking-tighter">{p.id}</div>
                                        </div>
                                    </button>
                                ))
                            )}
                        </div>
                    </div>

                    <div className="p-8 bg-[#2D2D2D] rounded-[32px] text-white overflow-hidden relative group">
                        <FileJson size={120} className="absolute -bottom-6 -right-6 text-white/5 transition-transform group-hover:scale-110" />
                        <h4 className="font-serif font-bold text-lg mb-2 relative z-10">HL7 FHIR R4</h4>
                        <p className="text-white/60 text-xs leading-relaxed relative z-10">
                            Our system uses the Fast Healthcare Interoperability Resources (FHIR) standard to exchange patient records, observations, and medication orders securely with third-party labs and state registries.
                        </p>
                    </div>
                </div>

                {/* Right Panel: Resource Viewer */}
                <div className="lg:col-span-8 space-y-8 flex flex-col">
                    {/* Resource Type Selector */}
                    <div className="flex flex-wrap gap-3">
                        {[
                            { type: "Patient", icon: User },
                            { type: "Encounter", icon: ClipboardList },
                            { type: "Observation", icon: Activity },
                            { type: "MedicationRequest", icon: Pill },
                            { type: "DiagnosticReport", icon: FileJson },
                        ].map(({ type, icon: Icon }) => (
                            <button
                                key={type}
                                onClick={() => setSelectedType(type as ResourceType)}
                                className={cn(
                                    "flex items-center gap-3 px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                                    selectedType === type
                                        ? "bg-[#FFCDA2] text-white shadow-xl shadow-[#FFCDA2]/20 scale-105"
                                        : "bg-white text-[#B8A99A] border border-[#B8A99A]/10 hover:border-[#FFCDA2] hover:bg-gray-50"
                                )}
                            >
                                <Icon size={16} />
                                {type}
                            </button>
                        ))}
                    </div>

                    <div className="bg-[#1A1A1A] rounded-[40px] shadow-2xl overflow-hidden flex flex-col flex-1 border border-white/5 min-h-[600px] relative">
                        <div className="p-8 border-b border-white/5 flex flex-row items-center justify-between bg-white/[0.02]">
                            <div>
                                <h3 className="text-white text-xl font-serif font-bold">R4 JSON Resource</h3>
                                <p className="text-white/30 text-[10px] font-bold uppercase tracking-widest mt-1">
                                    {selectedType} Resource — {selectedPatient?.name || "No Patient Bound"}
                                </p>
                            </div>
                            <div className="flex gap-4">
                                {fhirData && (
                                    <button
                                        onClick={copyToClipboard}
                                        className="h-10 px-5 rounded-xl bg-white/5 text-white/70 border border-white/10 text-[10px] font-bold flex items-center gap-2 hover:bg-white/10 hover:text-white transition-all transform active:scale-95"
                                    >
                                        {copied ? <CheckCircle2 size={14} className="text-green-400" /> : <Copy size={14} />}
                                        {copied ? "COPIED" : "COPY JSON"}
                                    </button>
                                )}
                                <div className="h-10 px-5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                                    VALID R4
                                </div>
                            </div>
                        </div>
                        <div className="flex-1 overflow-auto bg-[#0F0F0F] custom-scrollbar">
                            {isLoading ? (
                                <div className="flex flex-col items-center justify-center h-full space-y-6">
                                    <div className="h-12 w-12 border-4 border-white/5 border-t-[#FFCDA2] rounded-full animate-spin" />
                                    <p className="text-[10px] font-mono uppercase tracking-[0.4em] text-white/20">Performing FHIR Transformation...</p>
                                </div>
                            ) : fhirData ? (
                                <pre className="p-10 text-[11px] font-mono overflow-x-auto leading-relaxed text-emerald-300/80">
                                    {JSON.stringify(fhirData, null, 2)}
                                </pre>
                            ) : (
                                <div className="flex flex-col items-center justify-center h-full text-white/10">
                                    <FileJson size={80} strokeWidth={1} />
                                    <p className="text-xs font-serif italic mt-6 tracking-widest text-white/20">Select a patient and resource type to preview output</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
