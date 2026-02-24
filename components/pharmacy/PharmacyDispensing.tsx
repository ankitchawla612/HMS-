"use client"

import { useState, useEffect, useCallback, useMemo } from "react"
import {
    Search,
    QrCode,
    User as UserIcon,
    Pill,
    CheckCircle2,
    AlertCircle,
    Plus,
    Minus,
    Trash2,
    Printer,
    Save,
    CreditCard,
    ChevronRight,
    ChevronLeft,
    FileText,
    ShieldCheck,
    Zap,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"

// --- Types ---

interface PrescriptionDrug {
    id: string
    name: string
    dosage: string
    frequency: string
    prescribedQty: number
    availableQty: number
    price: number
    status: string
    substitute?: {
        name: string
        price: number
        stock: number
    }
}

interface PatientData {
    id: string
    name: string
    age: string
    gender: string
    insurance: string
    coverage: number
}

// --- Main Interface ---

export function PharmacyDispensing() {
    const [searchQuery, setSearchQuery] = useState("")
    const [patient, setPatient] = useState<PatientData | null>(null)
    const [drugs, setDrugs] = useState<PrescriptionDrug[]>([])
    const [loading, setLoading] = useState(false)
    const [selectedDrugs, setSelectedDrugs] = useState<string[]>([])
    const [quantities, setQuantities] = useState<Record<string, number>>({})
    const [showReceipt, setShowReceipt] = useState(true)
    const [discount, setDiscount] = useState(0)
    const [pendingCount, setPendingCount] = useState(0)

    const fetchQueueStatus = useCallback(async () => {
        const { count } = await supabase
            .from('prescriptions' as any)
            .select('*', { count: 'exact', head: true })
            .eq('status', 'pending')
        setPendingCount(count || 0)
    }, [])

    useEffect(() => {
        fetchQueueStatus()
    }, [fetchQueueStatus])

    const loadPrescription = useCallback(async (identifier: string) => {
        try {
            setLoading(true)
            // 1. Find the prescription(s) first
            // We search by patient name or prescription ID (UUID)
            let prescData: any[] = []

            // Try searching by ID if it's a UUID
            if (identifier.length > 30) {
                const { data } = await supabase
                    .from('prescriptions' as any)
                    .select('*, patients(full_name, dob, gender, insurance_provider)')
                    .eq('id', identifier)
                prescData = data || []
            } else {
                // Search by patient name in associated table
                const { data } = await supabase
                    .from('prescriptions' as any)
                    .select('*, patients!inner(full_name, dob, gender, insurance_provider)')
                    .ilike('patients.full_name', `%${identifier}%`)
                    .eq('status', 'pending')
                    .limit(5)
                prescData = data || []
            }

            if (prescData.length === 0) {
                setPatient(null)
                setDrugs([])
                return
            }

            // Group by patient if needed, but for now we take the first patient found
            const mainPresc = prescData[0]
            const patientInfo = mainPresc.patients

            // Calculate age
            const birthDate = new Date(patientInfo.dob)
            const age = new Date().getFullYear() - birthDate.getFullYear()

            setPatient({
                id: mainPresc.patient_id,
                name: patientInfo.full_name,
                age: `${age}Y`,
                gender: patientInfo.gender,
                insurance: patientInfo.insurance_provider || "Standard Plan",
                coverage: 0.8 // Standard 80% coverage for now
            })

            // 2. Fetch all drugs for this patient's pending prescriptions
            // We also need to join with inventory to get price and stock
            const drugDetails: PrescriptionDrug[] = await Promise.all(prescData.map(async (p) => {
                const { data: invData } = await (supabase
                    .from('inventory' as any)
                    .select('*')
                    .ilike('name', `%${p.medication}%`)
                    .limit(1)
                    .single() as any)

                const inv = invData || { stock: 0, unit_price: 10.0, status: 'Normal' } // Fallback

                return {
                    id: p.id,
                    name: p.medication,
                    dosage: p.dosage,
                    frequency: p.frequency,
                    prescribedQty: 10, // Default qty if not in DB
                    availableQty: inv.stock,
                    price: parseFloat(inv.unit_price),
                    status: inv.status
                }
            }))

            setDrugs(drugDetails)

            // Set default selections and quantities
            const initialSelections = drugDetails.filter(d => d.availableQty > 0).map(d => d.id)
            setSelectedDrugs(initialSelections)

            const initialQtys: Record<string, number> = {}
            drugDetails.forEach(d => {
                initialQtys[d.id] = d.prescribedQty
            })
            setQuantities(initialQtys)

        } catch (err) {
            console.error("Error loading prescription:", err)
        } finally {
            setLoading(false)
        }
    }, [])

    // Load initial data if none selected
    useEffect(() => {
        if (!patient && !loading) {
            // Pick a random pending prescription to start
            (supabase.from('prescriptions' as any)
                .select('patient_id')
                .eq('status', 'pending')
                .limit(1)
                .single() as any)
                .then(({ data }: any) => {
                    if (data) loadPrescription(data.patient_id)
                })
        }
    }, [patient, loading, loadPrescription])

    const toggleDrug = (id: string) => {
        setSelectedDrugs(prev => prev.includes(id) ? prev.filter(d => d !== id) : [...prev, id])
    }

    const updateQty = (id: string, delta: number) => {
        setQuantities(prev => ({ ...prev, [id]: Math.max(1, (prev[id] || 0) + delta) }))
    }

    const subtotal = useMemo(() => {
        return drugs.reduce((sum, drug) => {
            if (selectedDrugs.includes(drug.id)) return sum + (drug.price * (quantities[drug.id] || 0))
            return sum
        }, 0)
    }, [drugs, selectedDrugs, quantities])

    const insuranceDiscount = subtotal * (patient?.coverage || 0)
    const tax = subtotal * 0.05
    const finalTotal = subtotal - insuranceDiscount - discount + tax

    return (
        <div className="flex flex-col h-full bg-[#FDFCFB]">

            {/* Top Navigation Bar */}
            <div className="h-24 bg-white border-b border-[#B8A99A]/10 px-8 flex items-center justify-between shadow-sm relative z-20">
                <div className="flex items-center gap-10">
                    <div className="relative w-[480px]">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={20} />
                        <input
                            type="text"
                            placeholder="Search patient or Prescription ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && loadPrescription(searchQuery)}
                            className="w-full h-14 pl-12 pr-4 rounded-2xl bg-gray-50/50 border border-[#B8A99A]/15 focus:border-[#FFCDA2] shadow-inner text-sm outline-none transition-all placeholder:text-[#B8A99A]/50"
                        />
                        {loading && <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 text-[#FFCDA2] animate-spin" size={20} />}
                    </div>
                    <button className="h-14 px-6 rounded-2xl border border-[#B8A99A]/15 bg-white text-[#2D2D2D] flex items-center gap-3 hover:bg-gray-50 transition-all font-bold text-sm">
                        <QrCode size={20} className="text-[#FF9B85]" />
                        Scan Rx
                    </button>
                </div>

                <div className="flex items-center gap-6">
                    <div className="flex -space-x-3">
                        <div className="h-10 w-10 rounded-full border-2 border-white bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs shadow-sm">AM</div>
                        <div className="h-10 w-10 rounded-full border-2 border-white bg-peach-100 flex items-center justify-center text-[#FF9B85] font-bold text-xs shadow-sm">JD</div>
                    </div>
                    <div className="flex flex-col items-end">
                        <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest leading-none mb-1">Queue Status</span>
                        <span className="text-sm font-black text-coral-500">{pendingCount} Pending</span>
                    </div>
                </div>
            </div>

            {/* Main Workspace Area */}
            <div className="flex-1 flex overflow-hidden">

                {/* Left Column: Prescription & Selection */}
                <div className="flex-1 overflow-y-auto p-10 scrollbar-hide">
                    <div className="max-w-4xl mx-auto space-y-10">

                        {/* Patient Header Card */}
                        <div className="bg-white p-8 rounded-[40px] border border-[#B8A99A]/10 shadow-sm flex items-center gap-8 relative overflow-hidden group">
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] text-[#2D2D2D] scale-150 rotate-12 transition-transform group-hover:rotate-0">
                                <UserIcon size={120} />
                            </div>
                            <div className="h-20 w-20 rounded-[32px] bg-[#FFCDA2]/10 flex items-center justify-center text-[#FF9B85]">
                                <UserIcon size={36} />
                            </div>
                            <div className="flex-1">
                                {patient ? (
                                    <>
                                        <div className="flex items-center gap-4 mb-2">
                                            <h2 className="text-2xl font-serif font-bold text-[#2D2D2D]">{patient.name}</h2>
                                            <span className="px-3 py-1 rounded-full bg-gray-100 text-[10px] font-black uppercase text-[#B8A99A] tracking-widest">{patient.id.slice(0, 8)}</span>
                                        </div>
                                        <div className="flex gap-6 items-center">
                                            <div className="flex items-center gap-2 text-xs font-bold text-[#B8A99A]">
                                                <span className="h-1.5 w-1.5 rounded-full bg-green-500" /> {patient.gender} • {patient.age}
                                            </div>
                                            <div className="flex items-center gap-2 text-xs font-bold text-blue-500 bg-blue-50 px-3 py-1 rounded-full">
                                                <ShieldCheck size={14} /> {patient.insurance}
                                            </div>
                                        </div>
                                    </>
                                ) : (
                                    <div className="space-y-4">
                                        <div className="h-8 w-64 bg-gray-100 animate-pulse rounded-lg" />
                                        <div className="h-4 w-48 bg-gray-50 animate-pulse rounded-lg" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Prescribed Item List */}
                        <div className="space-y-4 pb-20">
                            <h3 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.3em] px-2 mb-6">Prescribed Items</h3>

                            {drugs.length === 0 && !loading ? (
                                <div className="text-center py-20 bg-white rounded-[32px] border border-dashed border-[#B8A99A]/20">
                                    <Pill className="mx-auto h-12 w-12 text-[#B8A99A]/20 mb-4" />
                                    <p className="text-sm font-bold text-[#B8A99A]">No pending medications found</p>
                                </div>
                            ) : (
                                drugs.map((drug) => (
                                    <div key={drug.id} className="space-y-3">
                                        <div className={cn(
                                            "bg-white p-6 rounded-[32px] border transition-all flex items-center gap-6",
                                            selectedDrugs.includes(drug.id) ? "border-[#FFCDA2] shadow-md ring-1 ring-[#FFCDA2]/20" : "border-[#B8A99A]/10 hover:border-[#B8A99A]/30"
                                        )}>
                                            <div
                                                onClick={() => drug.availableQty > 0 && toggleDrug(drug.id)}
                                                className={cn(
                                                    "h-7 w-7 rounded-lg border-2 flex items-center justify-center transition-all cursor-pointer",
                                                    selectedDrugs.includes(drug.id) ? "bg-[#FFCDA2] border-[#FFCDA2] shadow-sm" : "bg-white border-[#B8A99A]/20 hover:border-[#B8A99A]/40",
                                                    drug.availableQty === 0 && "opacity-20 cursor-not-allowed"
                                                )}
                                            >
                                                {selectedDrugs.includes(drug.id) && <CheckCircle2 size={16} className="text-white" />}
                                            </div>

                                            <div className="flex-1">
                                                <div className="flex items-center gap-4 mb-1">
                                                    <p className="font-serif font-bold text-lg text-[#2D2D2D]">{drug.name}</p>
                                                    <span className="text-xs font-medium text-[#B8A99A]">{drug.dosage} • {drug.frequency}</span>
                                                </div>
                                                <div className="flex items-center gap-6">
                                                    <span className="text-[10px] font-bold text-[#B8A99A] flex items-center gap-1.5">
                                                        <FileText size={12} /> Prescribed: {drug.prescribedQty} units
                                                    </span>
                                                    <span className={cn(
                                                        "text-[10px] font-black uppercase tracking-tighter flex items-center gap-1.5",
                                                        drug.availableQty > 50 ? "text-green-500" : drug.availableQty > 0 ? "text-coral-500" : "text-red-500"
                                                    )}>
                                                        {drug.availableQty === 0 ? <AlertCircle size={12} /> : <Zap size={12} />}
                                                        {drug.availableQty === 0 ? "Out of Stock" : `Available: ${drug.availableQty}`}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-6">
                                                <div className="flex items-center gap-3 bg-gray-50 p-1 rounded-xl border border-gray-100">
                                                    <button onClick={() => updateQty(drug.id, -1)} className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all"><Minus size={14} /></button>
                                                    <span className="w-8 text-center text-sm font-black text-[#2D2D2D]">{quantities[drug.id] || 0}</span>
                                                    <button onClick={() => updateQty(drug.id, 1)} className="h-8 w-8 rounded-lg bg-white flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all"><Plus size={14} /></button>
                                                </div>
                                                <p className="text-lg font-black text-[#2D2D2D] w-20 text-right">${(drug.price * (quantities[drug.id] || 0)).toFixed(2)}</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </div>

                {/* Right Column: Billing Summary */}
                <div className="w-[440px] bg-white border-l border-[#B8A99A]/10 flex flex-col shadow-2xl relative z-10">
                    <div className="p-10 flex-1 flex flex-col overflow-y-auto scrollbar-hide">
                        <h2 className="text-xl font-serif font-bold text-[#2D2D2D] mb-8 flex items-center gap-3">
                            <CreditCard size={24} className="text-[#FF9B85]" />
                            Billing Summary
                        </h2>

                        <div className="space-y-6 mb-10">
                            {selectedDrugs.map(id => {
                                const drug = drugs.find(d => d.id === id)
                                if (!drug) return null
                                const qty = quantities[id] || 0

                                return (
                                    <div key={id} className="flex justify-between items-start animate-in fade-in duration-300">
                                        <div className="flex-1">
                                            <p className="text-[11px] font-black text-[#2D2D2D] uppercase tracking-wider">{drug.name}</p>
                                            <p className="text-[10px] text-[#B8A99A] font-medium">${drug.price.toFixed(2)} × {qty}</p>
                                        </div>
                                        <p className="text-[11px] font-black text-[#2D2D2D]">${(drug.price * qty).toFixed(2)}</p>
                                    </div>
                                )
                            })}
                        </div>

                        <div className="mt-auto space-y-5 pt-8 border-t border-[#B8A99A]/10">
                            <div className="flex justify-between items-center bg-[#FDFCFB] p-4 rounded-2xl border border-[#B8A99A]/10">
                                <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Apply Discount</span>
                                <input
                                    type="number"
                                    value={discount}
                                    onChange={(e) => setDiscount(Number(e.target.value))}
                                    placeholder="0.00"
                                    className="w-20 bg-transparent text-right font-black text-[#2D2D2D] outline-none"
                                />
                            </div>

                            <div className="space-y-3 px-1">
                                <div className="flex justify-between text-xs text-[#B8A99A] font-bold">
                                    <span>Subtotal</span>
                                    <span className="text-[#2D2D2D]">${subtotal.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs text-[#B8A99A] font-bold">
                                    <span>Insurance Coverage ({((patient?.coverage || 0) * 100).toFixed(0)}%)</span>
                                    <span className="text-blue-500">-${insuranceDiscount.toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between text-xs text-[#B8A99A] font-bold">
                                    <span>Tax (5%)</span>
                                    <span className="text-[#2D2D2D]">${tax.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-[#B8A99A]/10 flex justify-between items-end">
                                <div>
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em] mb-1">Amount Payable</p>
                                    <h3 className="text-4xl font-serif font-black text-[#FF9B85] leading-none">${finalTotal.toFixed(2)}</h3>
                                </div>
                                <div className="flex flex-col items-end gap-2">
                                    <span className="text-[8px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Currency</span>
                                    <span className="text-xs font-black text-[#2D2D2D]">USD / $</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Receipt Toggle Area */}
                    <div className="h-20 border-t border-[#B8A99A]/10 flex items-center justify-between px-8 bg-gray-50/50">
                        <button
                            onClick={() => setShowReceipt(!showReceipt)}
                            className="flex items-center gap-2 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest hover:text-[#2D2D2D] transition-colors"
                        >
                            {showReceipt ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
                            {showReceipt ? "Hide Preview" : "Show Receipt"}
                        </button>
                        <div className="flex gap-2">
                            <button className="h-10 w-10 rounded-xl bg-white border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:text-[#FF9B85] transition-all">
                                <Printer size={16} />
                            </button>
                            <button className="h-10 w-10 rounded-xl bg-white border border-[#B8A99A]/20 flex items-center justify-center text-[#B8A99A] hover:text-[#FF9B85] transition-all">
                                <Save size={16} />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Collapsible Receipt Preview Sidebar */}
                {showReceipt && (
                    <div className="w-[320px] bg-[#FDFCFB] border-l border-[#B8A99A]/10 p-8 flex flex-col animate-in slide-in-from-right-full duration-500 shadow-inner">
                        <div className="bg-white flex-1 rounded-2xl shadow-xl p-8 border border-[#B8A99A]/10 flex flex-col items-center text-center relative overflow-hidden">
                            <div className="absolute top-0 left-0 right-0 h-1 bg-[#FFCDA2]" />

                            <div className="w-12 h-12 rounded-full bg-peach-50 flex items-center justify-center text-[#FF9B85] mb-4">
                                <Pill size={24} />
                            </div>
                            <h4 className="text-xs font-serif font-bold text-[#2D2D2D] uppercase tracking-widest mb-1">Kognith Pharmacy</h4>
                            <p className="text-[8px] text-[#B8A99A] font-bold mb-6">TAX INVOICE • #INV-{Math.floor(Math.random() * 90000) + 10000}</p>

                            <div className="w-full border-t border-dashed border-gray-200 py-4 space-y-2">
                                {selectedDrugs.map(id => {
                                    const drug = drugs.find(d => d.id === id)
                                    if (!drug) return null
                                    return (
                                        <div key={id} className="flex justify-between text-[8px] font-black text-charcoal uppercase tracking-tighter">
                                            <span>{quantities[id]}x {drug.name}</span>
                                            <span>${(drug.price * (quantities[id] || 0)).toFixed(2)}</span>
                                        </div>
                                    )
                                })}
                            </div>

                            <div className="w-full border-t border-dashed border-gray-200 py-4 mt-auto">
                                <div className="flex justify-between text-xs font-black text-coral-500 uppercase tracking-widest">
                                    <span>Total</span>
                                    <span>${finalTotal.toFixed(2)}</span>
                                </div>
                            </div>

                            <div className="mb-4">
                                <QrCode size={40} className="text-[#2D2D2D] opacity-20" />
                            </div>
                            <p className="text-[7px] text-[#B8A99A] font-bold uppercase tracking-widest">Thank you for Choosing Kognith</p>
                        </div>

                        <div className="mt-6 flex flex-col gap-3">
                            <button className="h-12 w-full rounded-xl bg-white border border-[#B8A99A]/20 text-[9px] font-black uppercase tracking-widest text-[#B8A99A] hover:text-[#2D2D2D] transition-all">
                                Print Label (Individual)
                            </button>
                            <button className="h-14 w-full rounded-2xl bg-[#FFCDA2] text-white text-sm font-bold shadow-xl shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all">
                                Complete Transaction
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}
