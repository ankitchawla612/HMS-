"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, Printer, Send, CreditCard, Receipt, FileText, CheckCircle, Clock, AlertCircle } from "lucide-react"
import { useSupabaseRecord } from "@/hooks/useSupabaseLookup"
import { routes } from "@/lib/navigation"
import { cn } from "@/lib/utils"

export default function InvoiceDetailPage() {
    const router = useRouter()
    const { id } = useParams()

    // Fetch invoice and patient from Supabase by ID
    const { data: invoice, isLoading: invoiceLoading } = useSupabaseRecord('invoices', id)
    const { data: patient, isLoading: patientLoading } = useSupabaseRecord('patients', invoice?.patient_id)

    // Mock payment history and line items since they aren't in the base seed interface fully
    const MOCK_ITEMS = [
        { id: 1, desc: "General Consultation (OPD)", qty: 1, price: 150 },
        { id: 2, desc: "CBC Panel (Lab)", qty: 1, price: 75 },
        { id: 3, desc: "Pharmacy Dispensing Fee", qty: 1, price: 25 },
    ]

    if (!invoice || !patient) {
        return (
            <div className="p-8 text-center bg-[#FDFCFB] min-h-screen flex flex-col items-center justify-center">
                <Receipt size={48} className="text-[#B8A99A] mb-4" />
                <h2 className="text-xl font-bold text-charcoal">Invoice not found</h2>
                <button onClick={() => router.back()} className="mt-4 text-[#B8A99A] hover:text-[#2D2D2D] font-bold text-sm">
                    ← Return to Billing
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                {/* Navigation Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                const from = new URLSearchParams(window.location.search).get('from')
                                if (from === 'patient') router.push(routes.patientChart(invoice.patientId))
                                else router.push(routes.billing())
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:bg-gray-50 text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors shadow-sm"
                        >
                            <ArrowLeft size={16} />
                            <span>Back to {new URLSearchParams(window.location.search).get('from') === 'patient' ? 'Patient' : 'Billing'}</span>
                        </button>
                        <div className="h-8 w-px bg-[#B8A99A]/20" />
                        <div>
                            <h1 className="text-2xl font-black text-charcoal">Invoice Details</h1>
                            <div className="flex items-center gap-2 text-xs font-bold text-[#B8A99A] uppercase tracking-wider">
                                <span>#{invoice.id}</span>
                                <span className="text-[#B8A99A]/50">•</span>
                                <span>{invoice.date}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3 relative z-10">
                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:border-[#B8A99A]/30 text-sm font-bold text-charcoal transition-all shadow-sm">
                            <Printer size={16} className="text-[#B8A99A]" />
                            Print
                        </button>
                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:border-[#B8A99A]/30 text-sm font-bold text-charcoal transition-all shadow-sm">
                            <Send size={16} className="text-[#B8A99A]" />
                            Email
                        </button>
                        {invoice.status === 'Pending' && (
                            <button className="flex items-center gap-2 px-6 py-2 rounded-xl bg-[#2D2D2D] text-white hover:bg-black text-sm font-bold transition-all shadow-lg hover:shadow-xl">
                                <CreditCard size={16} className="text-[#FFCDA2]" />
                                Record Payment
                            </button>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Main Invoice Sheet */}
                    <div className="col-span-12 lg:col-span-8">
                        <div className="bg-white rounded-[24px] shadow-xl shadow-[#B8A99A]/5 border border-[#B8A99A]/10 overflow-hidden relative">
                            {/* Watermark/Decoration */}
                            <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                                <FileText size={400} />
                            </div>

                            {/* Invoice Header */}
                            <div className="p-8 border-b border-[#B8A99A]/10 bg-gray-50/50">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-4">
                                        <div>
                                            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">Billed To</p>
                                            <Link href={routes.patientChart(patient.id)} className="group block">
                                                <h3 className="text-xl font-bold text-charcoal group-hover:text-[#FFCDA2] transition-colors">{patient.name}</h3>
                                                <p className="text-sm text-[#B8A99A] font-medium mt-1">Patient ID: {patient.id}</p>
                                            </Link>
                                        </div>
                                        <div>
                                            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">Payment Status</p>
                                            <div className={cn(
                                                "inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold border",
                                                invoice.status === 'Paid'
                                                    ? "bg-[#82E0AA]/10 text-[#27AE60] border-[#82E0AA]/20"
                                                    : "bg-[#F5B041]/10 text-[#D35400] border-[#F5B041]/20"
                                            )}>
                                                {invoice.status === 'Paid' ? <CheckCircle size={12} /> : <Clock size={12} />}
                                                {invoice.status}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="h-12 w-12 bg-charcoal rounded-lg flex items-center justify-center text-[#FFCDA2] font-black text-xl mb-4 ml-auto">
                                            K
                                        </div>
                                        <p className="font-bold text-charcoal text-sm">Kognith Hospital</p>
                                        <p className="text-xs text-[#B8A99A] mt-1">123 Healing Blvd<br />Medical District, CA 90210</p>
                                    </div>
                                </div>
                            </div>

                            {/* Line Items */}
                            <div className="p-8">
                                <table className="w-full">
                                    <thead>
                                        <tr className="border-b border-[#B8A99A]/10">
                                            <th className="text-left text-[10px] font-black text-[#B8A99A] uppercase tracking-widest pb-4 pl-2">Description</th>
                                            <th className="text-center text-[10px] font-black text-[#B8A99A] uppercase tracking-widest pb-4">Qty</th>
                                            <th className="text-right text-[10px] font-black text-[#B8A99A] uppercase tracking-widest pb-4 pr-2">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#B8A99A]/5">
                                        {MOCK_ITEMS.map((item) => (
                                            <tr key={item.id} className="group">
                                                <td className="py-4 pl-2 text-sm font-medium text-charcoal group-hover:bg-gray-50 transition-colors rounded-l-lg">{item.desc}</td>
                                                <td className="py-4 text-center text-sm font-bold text-[#B8A99A] group-hover:bg-gray-50 transition-colors">{item.qty}</td>
                                                <td className="py-4 pr-2 text-right text-sm font-bold text-charcoal group-hover:bg-gray-50 transition-colors rounded-r-lg">${item.price.toFixed(2)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Totals */}
                            <div className="p-8 bg-gray-50/80 border-t border-[#B8A99A]/10">
                                <div className="flex flex-col items-end gap-3">
                                    <div className="flex items-center justify-between w-48 text-sm">
                                        <span className="font-medium text-[#B8A99A]">Subtotal</span>
                                        <span className="font-bold text-charcoal">${invoice.amount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex items-center justify-between w-48 text-sm">
                                        <span className="font-medium text-[#B8A99A]">Tax (5%)</span>
                                        <span className="font-bold text-charcoal">${(invoice.amount * 0.05).toFixed(2)}</span>
                                    </div>
                                    <div className="h-px w-48 bg-[#B8A99A]/20 my-1" />
                                    <div className="flex items-center justify-between w-48 text-lg">
                                        <span className="font-black text-charcoal">Total</span>
                                        <span className="font-black text-[#2D2D2D]">${(invoice.amount * 1.05).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        {/* Payment History Card */}
                        <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm">
                            <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-6">Payment History</h3>
                            <div className="space-y-6 relative before:absolute before:left-[15px] before:top-2 before:bottom-2 before:w-px before:bg-[#B8A99A]/20">
                                <div className="relative pl-8">
                                    <div className="absolute left-[11px] top-1 h-2 w-2 rounded-full bg-[#B8A99A]" />
                                    <p className="text-xs font-bold text-charcoal">Invoice Created</p>
                                    <p className="text-[10px] font-medium text-[#B8A99A] mt-0.5">{invoice.date} • System Auto-gen</p>
                                </div>
                                {invoice.status === 'Paid' && (
                                    <div className="relative pl-8">
                                        <div className="absolute left-[11px] top-1 h-2 w-2 rounded-full bg-[#82E0AA]" />
                                        <p className="text-xs font-bold text-charcoal">Payment Received</p>
                                        <p className="text-[10px] font-medium text-[#B8A99A] mt-0.5">{invoice.date} • Insurance Claim</p>
                                        <p className="text-xs font-bold text-[#27AE60] mt-1">${invoice.amount.toFixed(2)}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="bg-[#2D2D2D] rounded-[24px] p-6 text-white text-center">
                            <AlertCircle size={32} className="mx-auto text-[#FFCDA2] mb-3" />
                            <h3 className="font-bold text-sm mb-1">Need Assistance?</h3>
                            <p className="text-xs text-white/60 mb-4">Contact the billing department for adjustments.</p>
                            <button className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-xs transition-colors border border-white/5">
                                Contact Billing Support
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
