"use client"

import { useState } from "react"
import { X, Check, AlertCircle, CreditCard, UserCheck, ShieldCheck } from "lucide-react"
import { cn } from "@/lib/utils"
import { checkInPatient } from "@/lib/data/supabase-queries"
import { logError } from "@/lib/logger"

interface CheckInModalProps {
    isOpen: boolean
    onClose: () => void
    appointment: any
    onCheckInComplete: () => void
}

export function CheckInModal({ isOpen, onClose, appointment, onCheckInComplete }: CheckInModalProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [step, setStep] = useState(1)
    const [formData, setFormData] = useState({
        verifyIdentity: false,
        verifyInsurance: false,
        collectCopay: false,
        copayAmount: "",
        priority: "Standard"
    })

    if (!isOpen || !appointment) return null

    const handleSubmit = async () => {
        setIsLoading(true)
        try {
            await checkInPatient(appointment.id, formData)
            onCheckInComplete()
            onClose()
        } catch (error) {
            logError("Check-in failed:", error)
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
                {/* Header */}
                <div className="p-6 border-b border-[#B8A99A]/10 bg-[#FDFCFB] flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-serif font-bold text-[#2D2D2D]" id="checkin-title">Patient Check-In</h2>
                        <p className="text-xs font-medium text-[#B8A99A]">Appointment #{appointment.id.slice(0, 8)}</p>
                    </div>
                    <button
                        onClick={onClose}
                        aria-label="Close check-in modal"
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-[#B8A99A]"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6" role="form" aria-labelledby="checkin-title">
                    {/* Patient Card */}
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-[#FFF8F0] border border-[#FFCDA2]/20">
                        <div className="h-12 w-12 rounded-full bg-[#FFCDA2] flex items-center justify-center text-white font-serif font-bold text-xl">
                            {appointment.patient_name?.charAt(0)}
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-[#2D2D2D]">{appointment.patient_name}</h3>
                            <div className="flex items-center gap-2 text-xs text-[#B8A99A]">
                                <span>{appointment.type} Visit</span>
                                <span>•</span>
                                <span>{new Date(appointment.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                        </div>
                    </div>

                    {/* Steps */}
                    <div className="space-y-4">
                        <label className={cn(
                            "flex items-center gap-3 p-4 rounded-xl border transition-all cursor-pointer",
                            formData.verifyIdentity ? "bg-green-50 border-green-200" : "bg-white border-[#B8A99A]/20 hover:border-[#FFCDA2]"
                        )}>
                            <input
                                type="checkbox"
                                checked={formData.verifyIdentity}
                                onChange={(e) => setFormData({ ...formData, verifyIdentity: e.target.checked })}
                                className="h-5 w-5 accent-[#FF9B85]"
                            />
                            <div className="flex items-center gap-3 flex-1">
                                <div className={cn("p-2 rounded-lg", formData.verifyIdentity ? "bg-green-100 text-green-600" : "bg-gray-100 text-[#B8A99A]")}>
                                    <UserCheck size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[#2D2D2D]">Verify Identity</p>
                                    <p className="text-[10px] text-[#B8A99A]">Confirm Name & DOB match records</p>
                                </div>
                            </div>
                        </label>

                        <label className={cn(
                            "flex items-center gap-3 p-4 rounded-xl border transition-all cursor-pointer",
                            formData.verifyInsurance ? "bg-green-50 border-green-200" : "bg-white border-[#B8A99A]/20 hover:border-[#FFCDA2]"
                        )}>
                            <input
                                type="checkbox"
                                checked={formData.verifyInsurance}
                                onChange={(e) => setFormData({ ...formData, verifyInsurance: e.target.checked })}
                                className="h-5 w-5 accent-[#FF9B85]"
                            />
                            <div className="flex items-center gap-3 flex-1">
                                <div className={cn("p-2 rounded-lg", formData.verifyInsurance ? "bg-green-100 text-green-600" : "bg-gray-100 text-[#B8A99A]")}>
                                    <ShieldCheck size={18} />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-[#2D2D2D]">Verify Insurance</p>
                                    <p className="text-[10px] text-[#B8A99A]">Active coverage confirmed</p>
                                </div>
                            </div>
                        </label>

                        <div className={cn(
                            "p-4 rounded-xl border transition-all",
                            formData.collectCopay ? "bg-[#FFF8F0] border-[#FFCDA2]" : "bg-white border-[#B8A99A]/20"
                        )}>
                            <label className="flex items-center gap-3 cursor-pointer mb-3">
                                <input
                                    type="checkbox"
                                    checked={formData.collectCopay}
                                    onChange={(e) => setFormData({ ...formData, collectCopay: e.target.checked })}
                                    className="h-5 w-5 accent-[#FF9B85]"
                                />
                                <div className="flex items-center gap-3 flex-1">
                                    <div className={cn("p-2 rounded-lg", formData.collectCopay ? "bg-[#FFCDA2] text-white" : "bg-gray-100 text-[#B8A99A]")}>
                                        <CreditCard size={18} />
                                    </div>
                                    <div>
                                        <p className="text-sm font-bold text-[#2D2D2D]">Collect Co-pay</p>
                                        <p className="text-[10px] text-[#B8A99A]">Process payment now</p>
                                    </div>
                                </div>
                            </label>

                            {formData.collectCopay && (
                                <div className="pl-11 animate-in slide-in-from-top-2">
                                    <input
                                        type="text"
                                        aria-label="Co-pay amount"
                                        placeholder="Enter Amount (e.g. $25.00)"
                                        className="w-full h-10 px-3 rounded-lg border border-[#B8A99A]/20 text-sm focus:outline-none focus:border-[#FFCDA2]"
                                        value={formData.copayAmount}
                                        onChange={(e) => setFormData({ ...formData, copayAmount: e.target.value })}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="p-6 border-t border-[#B8A99A]/10 bg-gray-50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 rounded-xl border border-[#B8A99A]/20 text-sm font-bold text-[#B8A99A] hover:bg-white hover:text-[#2D2D2D] transition-all"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSubmit}
                        disabled={!formData.verifyIdentity || isLoading}
                        className="px-6 py-2.5 rounded-xl bg-[#2D2D2D] text-white text-sm font-bold hover:bg-black disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-lg shadow-[#2D2D2D]/20"
                    >
                        {isLoading ? (
                            <>Processing...</>
                        ) : (
                            <>
                                <Check size={16} /> Confirm Check-In
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    )
}
