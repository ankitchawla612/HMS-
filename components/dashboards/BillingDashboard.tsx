"use client"

import { useRouter } from "next/navigation"
import { routes } from "@/lib/navigation"
import { useScopedData } from "@/hooks/useScopedData"
import { DollarSign, Receipt, FileClock, Building2, ArrowRight } from "lucide-react"
import { StatsCard } from "@/components/ui/StatsCard"

export function BillingDashboard() {
    const router = useRouter()
    const { scopedInvoices } = useScopedData()

    const todayInv = scopedInvoices
    const pending = todayInv.filter(i => i.status === 'Pending').length
    const revenue = todayInv.reduce((sum, i) => sum + i.paid, 0)

    // Insurance claims pipeline
    const claimsSubmitted = todayInv.filter(i => i.status === 'Pending').length
    const claimsProcessing = Math.max(1, Math.floor(claimsSubmitted * 0.6))
    const claimsApproved = todayInv.filter(i => i.status === 'Paid').length
    const claimsDenied = todayInv.filter(i => i.status === 'Overdue').length

    // Revenue by department (approximated from invoices)
    const deptRevenue = [
        { dept: 'Cardiology', amount: Math.round(revenue * 0.22) },
        { dept: 'Surgery', amount: Math.round(revenue * 0.28) },
        { dept: 'Internal Med', amount: Math.round(revenue * 0.18) },
        { dept: 'Emergency', amount: Math.round(revenue * 0.15) },
        { dept: 'Pediatrics', amount: Math.round(revenue * 0.10) },
        { dept: 'Other', amount: Math.round(revenue * 0.07) },
    ]
    const maxRevenue = Math.max(...deptRevenue.map(d => d.amount), 1)

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Financial Overview</h1>
                <p className="text-[#B8A99A]">Billing & Insurance Claims</p>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard label="Daily Revenue" value={`$${revenue.toLocaleString()}`} icon={DollarSign} bg="bg-green-50" color="text-green-600" />
                <StatsCard label="Pending Invoices" value={pending} icon={FileClock} bg="bg-orange-50" color="text-orange-600" />
                <StatsCard label="Claims Processing" value={claimsProcessing} icon={Receipt} bg="bg-blue-50" color="text-blue-600" />
                <StatsCard label="Claims Denied" value={claimsDenied} icon={FileClock} bg="bg-red-50" color="text-red-600" />
            </div>

            {/* Insurance Claims Pipeline */}
            <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-6">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Receipt size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Insurance Claims Pipeline</h3>
                </div>
                <div className="flex items-center justify-between gap-2">
                    {[
                        { label: 'Submitted', count: claimsSubmitted, color: 'bg-gray-100 text-gray-700' },
                        { label: 'Processing', count: claimsProcessing, color: 'bg-blue-100 text-blue-700' },
                        { label: 'Approved', count: claimsApproved, color: 'bg-green-100 text-green-700' },
                        { label: 'Denied', count: claimsDenied, color: 'bg-red-100 text-red-700' },
                    ].map((stage, i) => (
                        <div key={i} className="flex items-center gap-2 flex-1">
                            <div className={`flex-1 p-4 rounded-xl text-center ${stage.color}`}>
                                <div className="text-2xl font-black">{stage.count}</div>
                                <div className="text-[10px] font-bold uppercase tracking-wider mt-1">{stage.label}</div>
                            </div>
                            {i < 3 && <ArrowRight size={16} className="text-gray-300 flex-shrink-0" />}
                        </div>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Revenue by Department */}
                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Building2 size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Revenue by Department</h3>
                    </div>
                    <div className="space-y-3">
                        {deptRevenue.map((d, i) => (
                            <div key={i}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="font-bold text-[#2D2D2D]">{d.dept}</span>
                                    <span className="font-bold text-green-600">${d.amount.toLocaleString()}</span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div className="h-full bg-green-400 rounded-full" style={{ width: `${(d.amount / maxRevenue) * 100}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Invoices */}
                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <h3 className="font-bold text-[#2D2D2D] mb-4">Recent Invoices</h3>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="text-[#B8A99A] font-medium border-b border-gray-100">
                                <tr>
                                    <th className="pb-3 text-xs uppercase tracking-wider">Patient</th>
                                    <th className="pb-3 text-xs uppercase tracking-wider">Amount</th>
                                    <th className="pb-3 text-xs uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-50">
                                {scopedInvoices.slice(0, 6).map(inv => (
                                    <tr
                                        key={inv.id}
                                        className="hover:bg-gray-50 cursor-pointer"
                                        onClick={() => router.push(routes.invoiceDetail(inv.id))}
                                    >
                                        <td className="py-3 font-bold text-[#2D2D2D]">{inv.patient}</td>
                                        <td className="py-3 font-medium">${inv.amount}</td>
                                        <td className="py-3">
                                            <span className={`px-2 py-1 rounded-md text-xs font-bold ${inv.status === 'Paid' ? 'bg-green-100 text-green-700' : inv.status === 'Pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                                                {inv.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    )
}

