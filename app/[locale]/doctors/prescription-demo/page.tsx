"use client"

import { useState } from "react"
import { PrescriptionModal } from "@/components/doctors/PrescriptionModal"
import { FileText, Plus } from "lucide-react"

export default function PrescriptionDemoPage() {
    const [modalOpen, setModalOpen] = useState(false)

    return (
        <main className="min-h-screen bg-[#F9F7F5] flex items-center justify-center p-8">
            <div className="max-w-md w-full text-center space-y-8">
                <div className="h-24 w-24 bg-white rounded-[32px] shadow-xl flex items-center justify-center text-[#FF9B85] mx-auto border border-[#B8A99A]/10">
                    <FileText size={48} />
                </div>

                <div className="space-y-3">
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Prescription Engine</h1>
                    <p className="text-sm text-[#B8A99A] leading-relaxed">
                        Generate high-fidelity digital prescriptions with real-time letterhead preview and drug interaction safety checks.
                    </p>
                </div>

                <button
                    onClick={() => setModalOpen(true)}
                    className="h-16 w-full rounded-2xl bg-[#FFCDA2] text-white text-sm font-bold shadow-2xl shadow-[#FFCDA2]/40 hover:bg-[#FFB070] transition-all flex items-center justify-center gap-4"
                >
                    <Plus size={20} strokeWidth={3} /> Start Writing Prescription
                </button>

                <PrescriptionModal isOpen={modalOpen} onClose={() => setModalOpen(false)} patient={{ id: 'demo123', name: 'Demo Patient' }} />
            </div>
        </main>
    )
}
