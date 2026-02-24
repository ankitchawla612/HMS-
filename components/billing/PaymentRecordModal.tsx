"use client"

import { useState, useEffect } from "react"
import {
    X,
    Banknote,
    CreditCard,
    Smartphone,
    FileText,
    Building2,
    Calendar,
    Check,
    Printer,
    Mail,
    Plus,
    ChevronRight
} from "lucide-react"
import { cn } from "@/lib/utils"
import { toast } from "sonner"
import { recordPayment } from "@/lib/data/supabase-queries"
import { useAuth } from "@/context/AuthContext"

interface PaymentRecordModalProps {
    isOpen: boolean
    onClose: () => void
    invoiceId: string
    outstandingAmount: number
    onSuccess: () => void
}

type PaymentMethod = "Cash" | "Card" | "UPI" | "Cheque" | "Transfer"

export function PaymentRecordModal({ isOpen, onClose, invoiceId, outstandingAmount, onSuccess }: PaymentRecordModalProps) {
    const { user } = useAuth()
    const [method, setMethod] = useState<PaymentMethod>("Cash")
    const [amount, setAmount] = useState(outstandingAmount)
    const [isSuccess, setIsSuccess] = useState(false)
    const [isProcessing, setIsProcessing] = useState(false)

    // Form Fields
    const [reference, setReference] = useState("")
    const [date, setDate] = useState(new Date().toISOString().split('T')[0])

    useEffect(() => {
        setAmount(outstandingAmount)
    }, [outstandingAmount])

    if (!isOpen) return null

    const handleRecord = async () => {
        if (!user?.hospital_id) {
            toast.error("Auth error", { description: "Hospital ID not found" })
            return
        }

        setIsProcessing(true)
        try {
            await recordPayment({
                hospital_id: user.hospital_id,
                invoice_id: invoiceId,
                amount: amount,
                method: method,
                date: date,
                reference: reference || `RCP-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
                status: 'Completed'
            })
            setIsSuccess(true)
            onSuccess()
        } catch (error: any) {
            console.error("Payment recording failed:", error)
            toast.error("Failed to record payment", { description: error.message })
        } finally {
            setIsProcessing(false)
        }
    }

    const paymentMethods = [
        { id: "Cash", label: "Cash", icon: Banknote },
        { id: "Card", label: "Card", icon: CreditCard },
        { id: "UPI", label: "UPI", icon: Smartphone },
        { id: "Cheque", label: "Cheque", icon: FileText },
        { id: "Transfer", label: "Transfer", icon: Building2 },
    ]

    const remainingBalance = outstandingAmount - amount

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-charcoal/40 backdrop-blur-md animate-in fade-in duration-300"
                onClick={onClose}
            />

            <div className="bg-white w-[480px] rounded-[48px] shadow-2xl relative overflow-hidden animate-in zoom-in-95 duration-300">

                {isSuccess ? (
                    <div className="p-12 text-center flex flex-col items-center animate-in fade-in duration-500">
                        <div className="h-24 w-24 rounded-full bg-green-500 flex items-center justify-center text-white mb-8 shadow-xl shadow-green-500/30 scale-110 animate-bounce">
                            <Check size={48} strokeWidth={3} />
                        </div>
                        <h2 className="text-2xl font-serif font-black text-charcoal mb-2">Payment Recorded</h2>
                        <p className="text-sm text-[#B8A99A] font-medium mb-10">Invoice {invoiceId} has been updated successfully.</p>

                        <div className="w-full space-y-3">
                            <button className="w-full h-14 rounded-2xl bg-[#FFCDA2] text-white text-sm font-bold shadow-lg shadow-[#FFCDA2]/20 flex items-center justify-center gap-3 hover:bg-[#FFB070] transition-all">
                                <Printer size={18} /> Print Receipt
                            </button>
                            <button className="w-full h-14 rounded-2xl bg-white border border-[#B8A99A]/15 text-xs font-black uppercase tracking-widest text-charcoal flex items-center justify-center gap-3 hover:bg-gray-50 transition-all">
                                <Mail size={16} /> Email Receipt
                            </button>
                            <button onClick={onClose} className="w-full h-12 text-xs font-bold text-[#B8A99A] hover:text-charcoal transition-colors pt-4">
                                Done
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="flex flex-col h-full">
                        {/* Header */}
                        <div className="p-10 border-b border-[#B8A99A]/10 bg-[#FDFCFB]">
                            <div className="flex justify-between items-start mb-6">
                                <div>
                                    <h2 className="text-xl font-serif font-black text-charcoal">Record Payment</h2>
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mt-1">{invoiceId}</p>
                                </div>
                                <button onClick={onClose} className="h-10 w-10 rounded-full bg-white border border-[#B8A99A]/15 flex items-center justify-center text-[#B8A99A] hover:text-charcoal transition-all">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-[9px] font-black text-[#B8A99A] uppercase tracking-[0.2em] mb-1">Outstanding Balance</span>
                                <h3 className="text-4xl font-serif font-black text-[#FF9B85]">${outstandingAmount.toFixed(2)}</h3>
                            </div>
                        </div>

                        {/* Scrollable Form */}
                        <div className="p-10 space-y-8 overflow-y-auto max-h-[60vh] scrollbar-hide">

                            {/* Amount Input */}
                            <div className="space-y-3">
                                <label className="text-[10px] font-black text-charcoal uppercase tracking-widest px-1">Amount to Pay</label>
                                <div className="relative">
                                    <span className="absolute left-6 top-1/2 -translate-y-1/2 font-mono text-lg font-black text-[#FF9B85]">$</span>
                                    <input
                                        type="number"
                                        value={amount}
                                        onChange={(e) => setAmount(Number(e.target.value))}
                                        className="w-full h-16 pl-12 pr-6 rounded-2xl bg-gray-50/50 border border-[#B8A99A]/15 outline-none focus:border-[#FFCDA2] font-mono text-xl font-black text-charcoal transition-all shadow-inner"
                                    />
                                </div>
                            </div>

                            {/* Payment Methods */}
                            <div className="space-y-4">
                                <label className="text-[10px] font-black text-charcoal uppercase tracking-widest px-1">Payment Method</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {paymentMethods.map((pm) => (
                                        <button
                                            key={pm.id}
                                            onClick={() => setMethod(pm.id as PaymentMethod)}
                                            className={cn(
                                                "h-16 rounded-2xl border flex items-center gap-4 px-5 transition-all",
                                                method === pm.id
                                                    ? "bg-[#FFCDA2]/10 border-[#FFCDA2] shadow-sm ring-1 ring-[#FFCDA2]/20"
                                                    : "bg-white border-[#B8A99A]/15 hover:border-[#B8A99A]/30 text-[#B8A99A]"
                                            )}
                                        >
                                            <div className={cn(
                                                "h-8 w-8 rounded-lg flex items-center justify-center transition-all",
                                                method === pm.id ? "bg-[#FFCDA2] text-white" : "bg-gray-50 text-[#B8A99A]"
                                            )}>
                                                <pm.icon size={16} />
                                            </div>
                                            <span className={cn("text-xs font-bold", method === pm.id ? "text-charcoal" : "text-[#B8A99A]")}>{pm.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Conditional Fields */}
                            <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                                {method === "Card" && (
                                    <div className="space-y-4">
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest ml-1">Last 4 Digits</label>
                                                <input type="text" placeholder="••••" maxLength={4} className="w-full h-12 px-4 rounded-xl border border-[#B8A99A]/15 outline-none text-xs font-mono" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest ml-1">Auth Code</label>
                                                <input type="text" placeholder="XXXXXX" className="w-full h-12 px-4 rounded-xl border border-[#B8A99A]/15 outline-none text-xs font-mono" />
                                            </div>
                                        </div>
                                    </div>
                                )}
                                {method === "Cheque" && (
                                    <div className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest ml-1">Cheque Number</label>
                                            <input type="text" placeholder="Enter cheque number" className="w-full h-12 px-4 rounded-xl border border-[#B8A99A]/15 outline-none text-xs" />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest ml-1">Bank Name</label>
                                            <input type="text" placeholder="e.g. Chase Bank" className="w-full h-12 px-4 rounded-xl border border-[#B8A99A]/15 outline-none text-xs" />
                                        </div>
                                    </div>
                                )}
                                {method === "UPI" && (
                                    <div className="space-y-2">
                                        <label className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest ml-1">Transaction ID/U TR</label>
                                        <input type="text" placeholder="Enter Ref ID" className="w-full h-12 px-4 rounded-xl border border-[#B8A99A]/15 outline-none text-xs" />
                                    </div>
                                )}
                            </div>

                            {/* Generic Fields */}
                            <div className="grid grid-cols-2 gap-6">
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-charcoal uppercase tracking-widest px-1">Payment Date</label>
                                    <div className="relative">
                                        <Calendar size={14} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" />
                                        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full h-12 pl-10 pr-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs font-bold outline-none" />
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    <label className="text-[10px] font-black text-charcoal uppercase tracking-widest px-1">Receipt No.</label>
                                    <input type="text" defaultValue="RCP-9921" className="w-full h-12 px-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs font-bold outline-none" />
                                </div>
                            </div>
                        </div>

                        {/* Sticky Summary & Footer */}
                        <div className="p-10 border-t border-[#B8A99A]/10 bg-[#FDFCFB]">
                            <div className="flex justify-between items-center mb-10 bg-white p-6 rounded-3xl border border-[#B8A99A]/10 shadow-sm">
                                <div className="flex flex-col">
                                    <span className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">New Balance</span>
                                    <span className={cn(
                                        "text-lg font-black",
                                        remainingBalance <= 0 ? "text-green-500" : "text-coral-500"
                                    )}>
                                        ${remainingBalance.toFixed(2)}
                                    </span>
                                </div>
                                <div className="h-10 w-[1px] bg-[#B8A99A]/20" />
                                <div className="flex flex-col text-right">
                                    <span className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">Payment Share</span>
                                    <span className="text-xs font-black text-charcoal">
                                        {((amount / outstandingAmount) * 100).toFixed(0)}% Settled
                                    </span>
                                </div>
                            </div>

                            <div className="flex gap-4">
                                <button onClick={onClose} className="flex-1 h-14 rounded-2xl border border-[#B8A99A]/15 text-xs font-black uppercase tracking-widest text-charcoal hover:bg-gray-50 transition-all">
                                    Cancel
                                </button>
                                <button
                                    onClick={handleRecord}
                                    disabled={isProcessing || amount <= 0}
                                    className="flex-[1.5] h-14 rounded-2xl bg-[#FFCDA2] text-white text-sm font-bold shadow-xl shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center justify-center gap-3 disabled:opacity-50 disabled:grayscale transition-all"
                                >
                                    {isProcessing ? (
                                        <span className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    ) : (
                                        <>Record Payment <ChevronRight size={18} /></>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
