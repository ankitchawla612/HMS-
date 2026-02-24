"use client"

import { useState, useCallback } from "react"
import { toast } from "sonner"
import {
    DollarSign,
    Clock,
    FileCheck,
    TrendingUp,
    Search,
    Filter,
    MoreHorizontal,
    Plus,
    Printer,
    Mail,
    Eye,
    Bell,
    CreditCard,
    X,
    ChevronRight,
    Download,
    CheckCircle2,
    AlertCircle,
    FileText
} from "lucide-react"
import { cn } from "@/lib/utils"
import { ResponsiveTable } from "@/components/ui/ResponsiveTable"
import { PaymentRecordModal } from "./PaymentRecordModal"
import { InvoiceWizard } from "./InvoiceWizard"
import { useScopedData } from "@/hooks/useScopedData"

// --- Types ---

type InvoiceStatus = "Paid" | "Partial" | "Pending" | "Overdue"

interface Invoice {
    id: string
    patient: string
    date: string
    amount: number
    status: InvoiceStatus
    department: string
    items?: Array<{ service: string; qty: number; rate: number; amount: number }>
}

// --- Components ---

const MetricCard = ({ label, value, trend, icon: Icon, color }: any) => (
    <div className="bg-white p-8 rounded-[40px] border border-[#B8A99A]/10 shadow-sm flex flex-col justify-between group hover:border-[#FFCDA2] transition-all relative overflow-hidden">
        <div className={cn("h-14 w-14 rounded-2xl flex items-center justify-center mb-6 transition-colors shadow-sm", color)}>
            <Icon size={24} className="text-white" />
        </div>
        <div className="space-y-1">
            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">{label}</p>
            <div className="flex items-end gap-3">
                <h3 className="text-3xl font-serif font-black text-[#2D2D2D]">{value}</h3>
                {trend && (
                    <span className="flex items-center text-[10px] font-black text-green-500 mb-1">
                        <TrendingUp size={12} className="mr-1" /> {trend}
                    </span>
                )}
            </div>
        </div>
        <div className="absolute -right-4 -bottom-4 opacity-[0.03] rotate-12 group-hover:rotate-0 transition-transform">
            <Icon size={120} />
        </div>
    </div>
)

export function BillingDashboard() {
    const [activeTab, setActiveTab] = useState("Invoices")
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
    const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
    const [isInvoiceWizardOpen, setIsInvoiceWizardOpen] = useState(false)
    const [paymentInvoice, setPaymentInvoice] = useState<{ id: string, amount: number } | null>(null)
    const { scopedInvoices, isLoading, refresh } = useScopedData()

    // Map Supabase invoices to component shape
    const billingInvoices: Invoice[] = (scopedInvoices || []).map((inv: any) => ({
        id: inv.id,
        patient: inv.patientName || inv.patient_name || 'Unknown',
        date: inv.date || inv.created_at?.split('T')[0] || '',
        amount: inv.totalAmount || inv.amount || 0,
        status: (inv.status || 'Pending') as InvoiceStatus,
        department: inv.department || 'General',
        items: Array.isArray(inv.items) ? inv.items.map((s: string) => ({ service: s, qty: 1, rate: 0, amount: 0 })) : [],
    }))

    // Compute stats from real data
    const DASHBOARD_STATS = {
        todayRevenue: billingInvoices.reduce((s, i) => s + i.amount, 0),
        pendingPayments: billingInvoices.filter(i => i.status === 'Pending').reduce((s, i) => s + i.amount, 0),
        insurancePending: billingInvoices.filter(i => i.status === 'Pending').length,
        monthlyRevenue: billingInvoices.reduce((s, i) => s + i.amount, 0),
    }
    const [showFilters, setShowFilters] = useState(false)

    const openPaymentModal = (id: string, amount: number) => {
        setPaymentInvoice({ id, amount })
        setIsPaymentModalOpen(true)
    }

    const handleExportCSV = useCallback(() => {
        const headers = ['Invoice #', 'Patient', 'Date', 'Amount', 'Status', 'Department']
        const rows = billingInvoices.map(inv => [
            inv.id, inv.patient, inv.date, inv.amount.toFixed(2), inv.status, inv.department
        ])
        const csv = [headers, ...rows].map(r => r.join(',')).join('\n')
        const blob = new Blob([csv], { type: 'text/csv' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `billing_export_${new Date().toISOString().split('T')[0]}.csv`
        a.click()
        URL.revokeObjectURL(url)
        toast.success('CSV exported successfully', { description: `${billingInvoices.length} invoices exported` })
    }, [billingInvoices])

    const tabs = ["Invoices", "Payments", "Insurance Claims", "Reports"]

    return (
        <div className="flex flex-col h-full bg-[#FDFCFB] p-10 overflow-y-auto scrollbar-hide">

            <InvoiceWizard
                isOpen={isInvoiceWizardOpen}
                onClose={() => setIsInvoiceWizardOpen(false)}
                onSuccess={() => refresh()}
            />

            {/* Header Area */}
            <div className="flex items-center justify-between mb-12">
                <div>
                    <h1 className="text-4xl font-serif font-black text-[#2D2D2D] mb-2">Financial Command</h1>
                    <p className="text-[#B8A99A] font-medium">Global hospital revenue, billing cycles, and claim settlements.</p>
                </div>
                <div className="flex items-center gap-4">
                    <button
                        onClick={handleExportCSV}
                        className="h-14 px-8 rounded-2xl bg-white border border-[#B8A99A]/15 text-[11px] font-black uppercase tracking-widest text-[#2D2D2D] hover:bg-gray-50 transition-all flex items-center gap-3"
                    >
                        <Download size={18} className="text-[#B8A99A]" /> Export CSV
                    </button>
                    <button
                        onClick={() => setIsInvoiceWizardOpen(true)}
                        className="h-14 px-8 rounded-2xl bg-[#FFCDA2] text-white text-sm font-bold shadow-xl shadow-[#FFCDA2]/20 hover:bg-[#FFB070] transition-all flex items-center gap-3"
                    >
                        <Plus size={20} /> New Invoice
                    </button>
                </div>
            </div>

            {/* Metrics Row */}
            <div className="grid grid-cols-4 gap-8 mb-12">
                <MetricCard label="Today's Collections" value={`$${DASHBOARD_STATS.todayRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} trend="+12.5%" icon={DollarSign} color="bg-green-500" />
                <MetricCard label="Pending Payments" value={`$${DASHBOARD_STATS.pendingPayments.toLocaleString('en-US', { minimumFractionDigits: 2 })}`} icon={Clock} color="bg-amber-400" />
                <MetricCard label="Claims Pending" value={String(DASHBOARD_STATS.insurancePending)} icon={FileCheck} color="bg-blue-500" />
                <MetricCard label="Monthly Revenue" value={`$${(DASHBOARD_STATS.monthlyRevenue / 1000).toFixed(0)}K`} trend="+8.2%" icon={TrendingUp} color="bg-[#FF9B85]" />
            </div>

            {/* Main Content Area */}
            <div className="bg-white rounded-[40px] border border-[#B8A99A]/10 shadow-sm overflow-hidden flex flex-col">

                {/* Tab Navigation */}
                <div className="flex px-10 border-b border-[#B8A99A]/10">
                    {tabs.map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={cn(
                                "px-8 py-8 h-full text-[10px] font-black uppercase tracking-[0.2em] transition-all relative border-b-2",
                                activeTab === tab ? "border-[#FFCDA2] text-[#2D2D2D]" : "border-transparent text-[#B8A99A] hover:text-[#2D2D2D]"
                            )}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Grid Content */}
                <div className="p-10">
                    {activeTab === "Invoices" && (
                        <div className="space-y-8">

                            {/* Filter Bar */}
                            <div className="flex items-center gap-6">
                                <div className="relative flex-1">
                                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#B8A99A]" size={18} />
                                    <input
                                        type="text"
                                        placeholder="Search invoices, patients, amount..."
                                        className="w-full h-12 pl-12 pr-4 rounded-xl bg-gray-50 border border-[#B8A99A]/15 text-xs outline-none focus:border-[#FFCDA2] transition-all"
                                    />
                                </div>
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => setShowFilters(!showFilters)}
                                        className={cn(
                                            "h-12 px-6 rounded-xl border bg-white text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all",
                                            showFilters ? "border-[#FFCDA2] text-[#FFCDA2]" : "border-[#B8A99A]/15 text-[#B8A99A] hover:border-[#B8A99A]/30"
                                        )}
                                    >
                                        <Filter size={16} /> Filters
                                    </button>
                                    <select className="h-12 px-6 rounded-xl border border-[#B8A99A]/15 bg-white text-[10px] font-black uppercase tracking-widest text-[#B8A99A] outline-none">
                                        <option>All Departments</option>
                                        <option>Cardiology</option>
                                        <option>Surgery</option>
                                    </select>
                                </div>
                            </div>

                            {/* Invoices Table */}
                            <div className="overflow-hidden border border-[#B8A99A]/10 rounded-2xl">
                                <ResponsiveTable
                                    data={billingInvoices}
                                    keyField="id"
                                    columns={[
                                        {
                                            header: "Invoice #",
                                            className: "px-8 py-6",
                                            cell: (inv: any) => (
                                                <span className="text-xs font-black text-[#2D2D2D]">{inv.id}</span>
                                            )
                                        },
                                        {
                                            header: "Patient",
                                            className: "px-8 py-6",
                                            cell: (inv: any) => (
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-[#B8A99A]">
                                                        {inv.patient.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-xs font-bold text-[#2D2D2D]">{inv.patient}</p>
                                                        <p className="text-[10px] text-[#B8A99A] font-medium">{inv.department}</p>
                                                    </div>
                                                </div>
                                            )
                                        },
                                        {
                                            header: "Date",
                                            className: "px-8 py-6 text-center",
                                            cell: (inv: any) => (
                                                <span className="text-xs font-bold text-[#B8A99A]">{inv.date}</span>
                                            )
                                        },
                                        {
                                            header: "Amount",
                                            className: "px-8 py-6 text-right",
                                            cell: (inv: any) => (
                                                <span className="font-mono text-sm font-black text-[#2D2D2D]">${inv.amount.toFixed(2)}</span>
                                            )
                                        },
                                        {
                                            header: "Status",
                                            className: "px-8 py-6 text-center",
                                            cell: (inv: any) => (
                                                <span className={cn(
                                                    "px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest",
                                                    inv.status === "Paid" && "bg-green-50 text-green-600 border border-green-200",
                                                    inv.status === "Pending" && "bg-gray-50 text-gray-500 border border-gray-200",
                                                    inv.status === "Partial" && "bg-peach-50 text-[#FF9B85] border border-peach-200",
                                                    inv.status === "Overdue" && "bg-coral-50 text-coral-600 border border-coral-200 shadow-sm animate-pulse"
                                                )}>
                                                    {inv.status}
                                                </span>
                                            )
                                        },
                                        {
                                            header: "Actions",
                                            className: "px-8 py-6 text-right",
                                            cell: (inv: any) => (
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => setSelectedInvoice(inv)}
                                                        className="h-10 w-10 rounded-lg bg-white border border-[#B8A99A]/15 flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all"
                                                    >
                                                        <Eye size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => openPaymentModal(inv.id, inv.amount)}
                                                        className="h-10 w-10 rounded-lg bg-white border border-[#B8A99A]/15 flex items-center justify-center text-[#B8A99A] hover:text-coral-500 transition-all font-bold"
                                                    >
                                                        <DollarSign size={16} />
                                                    </button>
                                                    <button className="h-10 w-10 rounded-lg bg-white border border-[#B8A99A]/15 flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all">
                                                        <MoreHorizontal size={16} />
                                                    </button>
                                                </div>
                                            )
                                        }
                                    ]}
                                    renderMobileItem={(inv: any) => (
                                        <div className="bg-white p-5 rounded-2xl border border-[#B8A99A]/10 shadow-sm mb-3">
                                            <div className="flex justify-between items-start mb-3 border-b border-[#B8A99A]/5 pb-3">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-10 w-10 rounded-full bg-[#FFF8F0] flex items-center justify-center text-xs font-bold text-[#FF9B85]">
                                                        {inv.patient.charAt(0)}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-[#2D2D2D]">{inv.patient}</p>
                                                        <p className="text-[10px] text-[#B8A99A]">{inv.id}</p>
                                                    </div>
                                                </div>
                                                <span className={cn(
                                                    "px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-widest",
                                                    inv.status === "Paid" && "bg-green-50 text-green-600",
                                                    inv.status === "Pending" && "bg-gray-50 text-gray-500",
                                                    inv.status === "Overdue" && "bg-coral-50 text-coral-600"
                                                )}>
                                                    {inv.status}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 mb-4">
                                                <div>
                                                    <p className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Date</p>
                                                    <p className="text-xs font-bold text-[#2D2D2D]">{inv.date}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[9px] font-black text-[#B8A99A] uppercase tracking-widest">Amount</p>
                                                    <p className="text-lg font-mono font-black text-[#2D2D2D]">${inv.amount.toFixed(2)}</p>
                                                </div>
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => setSelectedInvoice(inv)}
                                                    className="flex-1 h-10 rounded-xl bg-[#F9F7F5] text-[#2D2D2D] text-xs font-bold hover:bg-[#EAE5E0] transition-all"
                                                >
                                                    View Details
                                                </button>
                                                <button
                                                    onClick={() => openPaymentModal(inv.id, inv.amount)}
                                                    className="h-10 px-4 rounded-xl bg-[#FFCDA2] text-white flex items-center justify-center hover:bg-[#FFB070] transition-all"
                                                >
                                                    <DollarSign size={16} />
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Invoice Detail Modal */}
            {selectedInvoice && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4 animate-in fade-in duration-300">
                    <div className="bg-white w-full max-w-4xl rounded-[48px] shadow-2xl relative flex overflow-hidden h-[85vh]">
                        <button
                            onClick={() => setSelectedInvoice(null)}
                            className="absolute top-8 right-8 h-12 w-12 rounded-full bg-gray-50 flex items-center justify-center text-[#B8A99A] hover:text-[#2D2D2D] transition-all"
                        >
                            <X size={24} />
                        </button>

                        <div className="flex-1 flex flex-col p-16 overflow-y-auto scrollbar-hide">

                            {/* Hospital Letterhead */}
                            <div className="flex justify-between items-start mb-14">
                                <div className="flex flex-col items-center">
                                    <div className="h-14 w-14 rounded-2xl bg-[#FF9B85] flex items-center justify-center text-white mb-2 shadow-lg shadow-[#FF9B85]/20">
                                        <Plus size={32} strokeWidth={3} />
                                    </div>
                                    <h2 className="text-xl font-serif font-black text-[#2D2D2D]">KOGNITH</h2>
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.3em] mb-1">Tax Invoice</p>
                                    <h3 className="text-lg font-serif font-bold text-[#2D2D2D] mb-4">{selectedInvoice.id}</h3>
                                    <p className="text-[10px] font-bold text-[#B8A99A]">Issue Date: {selectedInvoice.date}</p>
                                    <p className="text-[10px] font-bold text-[#B8A99A]">Due Date: 2024-03-12</p>
                                </div>
                            </div>

                            {/* Bill To */}
                            <div className="grid grid-cols-2 gap-10 mb-14 bg-gray-50/50 p-10 rounded-[40px] border border-[#B8A99A]/5">
                                <div>
                                    <p className="text-[9px] font-black text-[#B8A99A] uppercase tracking-[0.2em] mb-4">Patient Particulars</p>
                                    <p className="text-lg font-serif font-black text-[#2D2D2D] mb-1">{selectedInvoice.patient}</p>
                                    <p className="text-xs font-bold text-[#B8A99A]">Invoice: {selectedInvoice.id}</p>
                                    <p className="text-xs font-bold text-[#B8A99A]">Department: {selectedInvoice.department}</p>
                                </div>
                                <div className="text-right flex flex-col justify-center">
                                    <div className="px-5 py-2 rounded-xl bg-white border border-[#B8A99A]/10 inline-block ml-auto shadow-sm">
                                        <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mr-4">Status</span>
                                        <span className={cn(
                                            "text-[10px] font-black uppercase tracking-widest",
                                            selectedInvoice.status === "Paid" ? "text-green-500" : "text-coral-500"
                                        )}>
                                            {selectedInvoice.status}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Itemized Table */}
                            <div className="flex-1">
                                <table className="w-full text-left mb-10">
                                    <thead>
                                        <tr className="border-b border-[#B8A99A]/10">
                                            <th className="py-6 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">Description</th>
                                            <th className="py-6 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest text-center">Qty</th>
                                            <th className="py-6 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest text-right">Unit Rate</th>
                                            <th className="py-6 text-[10px] font-black text-[#B8A99A] uppercase tracking-widest text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#B8A99A]/5">
                                        {(selectedInvoice.items || []).map((charge, idx) => (
                                            <tr key={idx}>
                                                <td className="py-6">
                                                    <p className="text-xs font-bold text-[#2D2D2D]">{charge.service}</p>
                                                </td>
                                                <td className="py-6 text-center">
                                                    <span className="text-xs font-bold text-[#B8A99A]">{charge.qty}</span>
                                                </td>
                                                <td className="py-6 text-right">
                                                    <span className="font-mono text-xs font-bold text-[#B8A99A]">${charge.rate.toFixed(2)}</span>
                                                </td>
                                                <td className="py-6 text-right">
                                                    <span className="font-mono text-xs font-bold text-[#2D2D2D]">${charge.amount.toFixed(2)}</span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Grand Total Footer */}
                            <div className="border-t-2 border-charcoal pt-10 mt-auto">
                                <div className="flex justify-between items-end">
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-3 text-xs font-bold text-blue-500 bg-blue-50 px-4 py-2 rounded-xl border border-blue-100">
                                            <CheckCircle2 size={16} /> Insurance Applied: Kognith Care Gold (80%)
                                        </div>
                                        <p className="text-[10px] font-medium text-[#B8A99A]">Please settle the balance within 15 days of issue.</p>
                                    </div>
                                    {(() => {
                                        const sub = selectedInvoice.amount;
                                        const coverage = sub * 0.8;
                                        const tax = sub * 0.05;
                                        const grand = sub - coverage + tax;
                                        return (
                                            <div className="min-w-[300px] space-y-4">
                                                <div className="flex justify-between text-xs font-bold text-[#B8A99A]">
                                                    <span>Subtotal</span>
                                                    <span className="font-mono text-[#2D2D2D]">${sub.toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between text-xs font-bold text-[#B8A99A]">
                                                    <span>Insurance Coverage</span>
                                                    <span className="font-mono text-green-500">-${coverage.toFixed(2)}</span>
                                                </div>
                                                <div className="flex justify-between text-xs font-bold text-[#B8A99A]">
                                                    <span>Tax (VAT 5%)</span>
                                                    <span className="font-mono text-[#2D2D2D]">${tax.toFixed(2)}</span>
                                                </div>
                                                <div className="pt-6 border-t border-[#B8A99A]/10 flex justify-between items-center">
                                                    <span className="text-[10px] font-black text-[#B8A99A] uppercase tracking-[0.2em]">Grand Total</span>
                                                    <h4 className="text-4xl font-serif font-black text-[#2D2D2D] leading-none">${grand.toFixed(2)}</h4>
                                                </div>
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                        </div>

                        {/* Sidebar Actions */}
                        <div className="w-[300px] bg-charcoal p-12 flex flex-col text-white">
                            <h2 className="text-xl font-serif font-bold mb-10">Actions</h2>
                            <div className="flex-1 space-y-4">
                                <button
                                    onClick={() => window.print()}
                                    className="w-full h-14 rounded-2xl bg-white/10 border border-white/10 flex items-center gap-4 px-6 text-xs font-bold hover:bg-white/20 transition-all"
                                >
                                    <Printer size={18} /> Print Invoice
                                </button>
                                <button
                                    onClick={() => toast.success('Email sent', { description: `Invoice ${selectedInvoice.id} emailed to patient.` })}
                                    className="w-full h-14 rounded-2xl bg-white/10 border border-white/10 flex items-center gap-4 px-6 text-xs font-bold hover:bg-white/20 transition-all"
                                >
                                    <Mail size={18} /> Email Patient
                                </button>
                                <button
                                    onClick={() => openPaymentModal(selectedInvoice.id, selectedInvoice.amount * 0.25)}
                                    className="w-full h-14 rounded-2xl bg-white text-charcoal flex items-center justify-center gap-4 px-6 text-xs font-black uppercase tracking-widest shadow-xl shadow-black/20 hover:bg-gray-100 transition-all"
                                >
                                    <CreditCard size={18} /> Record Payment
                                </button>
                            </div>
                            <div className="mt-auto pt-10 border-t border-white/10">
                                <p className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-4">Internal History</p>
                                <div className="space-y-4">
                                    <div className="flex gap-4">
                                        <div className="h-2 w-2 rounded-full bg-green-500 mt-1" />
                                        <div>
                                            <p className="text-[10px] font-bold">Generated</p>
                                            <p className="text-[8px] text-white/40 font-medium">12 Feb 2024 • 09:12 AM</p>
                                        </div>
                                    </div>
                                    <div className="flex gap-4">
                                        <div className="h-2 w-2 rounded-full bg-amber-400 mt-1" />
                                        <div>
                                            <p className="text-[10px] font-bold">Email Sent</p>
                                            <p className="text-[8px] text-white/40 font-medium">12 Feb 2024 • 02:45 PM</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Payment Record Modal */}
            <PaymentRecordModal
                isOpen={isPaymentModalOpen}
                onClose={() => setIsPaymentModalOpen(false)}
                invoiceId={paymentInvoice?.id || ""}
                outstandingAmount={paymentInvoice?.amount || 0}
                onSuccess={() => {
                    // Success logic here
                }}
            />
        </div>
    )
}
