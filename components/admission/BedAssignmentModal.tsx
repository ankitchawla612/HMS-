"use client"

import { useState, useEffect } from "react"
import { X, Bed, LayoutGrid, CheckCircle2 } from "lucide-react"
import { cn } from "@/lib/utils"
import { assignBed, getAvailableBeds } from "@/lib/data/supabase-queries"
import { toast } from "sonner"

interface BedAssignmentModalProps {
    isOpen: boolean
    onClose: () => void
    patient: any
    onAssignComplete: () => void
}

export function BedAssignmentModal({ isOpen, onClose, patient, onAssignComplete }: BedAssignmentModalProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [selectedDept, setSelectedDept] = useState("Cardiology Ward")
    const [beds, setBeds] = useState<any[]>([])
    const [selectedBed, setSelectedBed] = useState<string | null>(null)

    // Mock Departments
    const departments = ["Cardiology Ward", "ICU", "General Ward", "Emergency"]

    useEffect(() => {
        if (isOpen) {
            loadBeds()
        }
    }, [isOpen, selectedDept])

    const loadBeds = async () => {
        setIsLoading(true)
        try {
            const data = await getAvailableBeds(selectedDept)
            setBeds(data)
            setSelectedBed(null)
        } catch (error) {
            console.error(error)
        } finally {
            setIsLoading(false)
        }
    }

    const handleAssign = async () => {
        if (!selectedBed || !patient) return

        setIsSaving(true)
        try {
            const bed = beds.find(b => b.id === selectedBed)
            await assignBed(patient.id, selectedDept, bed.roomNumber)
            toast.success(`Patient admitted to ${selectedDept}`, {
                description: `Bed ${bed.roomNumber} assigned successfully.`
            })
            onAssignComplete()
            onClose()
        } catch (error) {
            console.error(error)
            toast.error("Failed to assign bed")
        } finally {
            setIsSaving(false)
        }
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300 flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="p-6 border-b border-[#B8A99A]/10 bg-[#FDFCFB] flex items-center justify-between shrink-0">
                    <div>
                        <h2 className="text-xl font-serif font-bold text-[#2D2D2D]" id="bed-modal-title">Bed Assignment</h2>
                        <p className="text-xs font-medium text-[#B8A99A]">Admit {patient?.full_name}</p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close bed assignment modal"
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-[#B8A99A]"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Content */}
                <div className="flex flex-1 overflow-hidden">
                    {/* Sidebar / Dept Selection */}
                    <div className="w-64 bg-gray-50 border-r border-[#B8A99A]/10 p-4 space-y-2 overflow-y-auto" role="tablist" aria-label="Departments">
                        <div className="text-xs font-bold text-[#B8A99A] uppercase tracking-widest mb-4 px-2" id="wards-label">Wards & Units</div>
                        {departments.map(dept => (
                            <button
                                key={dept}
                                onClick={() => setSelectedDept(dept)}
                                role="tab"
                                aria-selected={selectedDept === dept}
                                aria-controls="bed-grid"
                                className={cn(
                                    "w-full text-left px-4 py-3 rounded-xl text-sm font-bold transition-all flex items-center gap-3",
                                    selectedDept === dept
                                        ? "bg-white text-[#2D2D2D] shadow-sm ring-1 ring-[#E2D9D0]"
                                        : "text-[#B8A99A] hover:bg-white/50 hover:text-[#5C5C5C]"
                                )}
                            >
                                <LayoutGrid size={16} />
                                {dept}
                            </button>
                        ))}
                    </div>

                    {/* Bed Grid */}
                    <div
                        id="bed-grid"
                        role="tabpanel"
                        aria-labelledby="wards-label"
                        className="flex-1 p-6 overflow-y-auto bg-white relative"
                    >
                        {isLoading ? (
                            <div className="absolute inset-0 flex items-center justify-center text-[#B8A99A] text-sm font-bold">
                                Loading beds...
                            </div>
                        ) : (
                            <div className="grid grid-cols-3 lg:grid-cols-4 gap-4">
                                {beds.map((bed) => (
                                    <button
                                        key={bed.id}
                                        disabled={bed.isOccupied}
                                        onClick={() => setSelectedBed(bed.id)}
                                        aria-label={`Bed ${bed.roomNumber}, ${bed.type}, ${bed.isOccupied ? 'Occupied' : 'Available'}`}
                                        aria-pressed={selectedBed === bed.id}
                                        className={cn(
                                            "relative p-4 rounded-xl border-2 transition-all text-left group",
                                            bed.isOccupied
                                                ? "bg-gray-50 border-transparent opacity-60 cursor-not-allowed"
                                                : selectedBed === bed.id
                                                    ? "bg-[#FFF8F0] border-[#FFCDA2] shadow-md shadow-[#FFCDA2]/10"
                                                    : "bg-white border-[#B8A99A]/10 hover:border-[#FFCDA2]/50 hover:shadow-sm"
                                        )}
                                    >
                                        <div className="flex justify-between items-start mb-2">
                                            <div className={cn(
                                                "p-2 rounded-lg",
                                                bed.isOccupied ? "bg-gray-200 text-gray-400" :
                                                    selectedBed === bed.id ? "bg-[#FFCDA2] text-white" : "bg-blue-50 text-blue-500"
                                            )}>
                                                <Bed size={18} />
                                            </div>
                                            {bed.isOccupied && <span className="text-[10px] font-bold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">OCCUPIED</span>}
                                            {selectedBed === bed.id && <CheckCircle2 size={16} className="text-[#FF9B85]" />}
                                        </div>
                                        <div className="font-bold text-[#2D2D2D]">{bed.roomNumber}</div>
                                        <div className="text-xs text-[#B8A99A]">{bed.type}</div>
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Footer */}
                <div className="p-6 border-t border-[#B8A99A]/10 bg-gray-50 flex justify-end gap-3 shrink-0">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-xl border border-[#B8A99A]/20 text-sm font-bold text-[#B8A99A] hover:bg-white hover:text-[#2D2D2D] transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleAssign}
                        disabled={!selectedBed || isSaving}
                        className="px-6 py-2.5 rounded-xl bg-[#2D2D2D] text-white text-sm font-bold hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-lg shadow-[#2D2D2D]/20"
                    >
                        {isSaving ? "Admitting..." : "Admit Patient"}
                    </button>
                </div>
            </div>
        </div>
    )
}
