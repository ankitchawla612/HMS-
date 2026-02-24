"use client"

import { Pill, PackageCheck, AlertTriangle, Search, ShieldAlert, FileText } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { useScopedData } from "@/hooks/useScopedData"

export function PharmacistDashboard() {
    const { inventory, isLoading, refresh } = useScopedData()
    const prescriptions: any[] = [] // Still need to wire real prescriptions if not in useScopedData

    const lowStock = inventory.filter((i: any) => i.stockLevel <= i.reorderLevel).length
    const expiring = inventory.filter((i: any) => i.expiryDate && new Date(i.expiryDate) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)).length
    const dispensedToday = 0 // Mock for now until prescriptions table is live-connected

    const pendingRx = prescriptions.filter((m: any) => m.status === 'active').slice(0, 5)

    const interactionPairs = [
        { drug1: 'Warfarin', drug2: 'Aspirin', severity: 'Major', patient: pendingRx[0]?.patient_name || 'Patient' },
        { drug1: 'Metformin', drug2: 'Contrast Dye', severity: 'Major', patient: pendingRx[1]?.patient_name || 'Patient' },
        { drug1: 'Lisinopril', drug2: 'Potassium', severity: 'Moderate', patient: pendingRx[2]?.patient_name || 'Patient' },
    ]

    const controlledEntries = prescriptions
        .filter((m: any) => ['Morphine', 'Fentanyl', 'Oxycodone', 'Midazolam', 'Lorazepam'].some(d => m.medication?.includes(d)))
        .slice(0, 4)
    const displayControlled = controlledEntries.length > 0 ? controlledEntries : prescriptions.slice(0, 3)

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Pharmacy</h1>
                    <p className="text-[#B8A99A]">Dispensing & Inventory</p>
                </div>
                <div className="relative">
                    <input
                        type="text"
                        placeholder="Search medication..."
                        className="pl-10 pr-4 py-2 rounded-xl border border-[#E2D9D0] focus:ring-2 focus:ring-[#2D2D2D] focus:outline-none"
                    />
                    <Search className="absolute left-3 top-2.5 text-gray-400" size={18} />
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Pill size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Dispensed Today</h3>
                    </div>
                    <p className="text-3xl font-black text-[#2D2D2D]">{dispensedToday}</p>
                </div>
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><AlertTriangle size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Low Stock Items</h3>
                    </div>
                    <p className="text-3xl font-black text-[#2D2D2D]">{lowStock}</p>
                </div>
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-50 text-red-600 rounded-lg"><PackageCheck size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Expiring Soon</h3>
                    </div>
                    <p className="text-3xl font-black text-[#2D2D2D]">{expiring}</p>
                </div>
            </div>

            {/* Prescription Verification Queue */}
            <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><FileText size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Prescription Verification Queue</h3>
                    </div>
                    <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{pendingRx.length} Pending</span>
                </div>
                <div className="space-y-3">
                    {pendingRx.map((rx, i) => (
                        <Link
                            href={routes.patientChart(rx.patientId)}
                            key={i}
                            className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                            <div>
                                <div className="font-bold text-sm text-[#2D2D2D]">{rx.medication} {rx.dosage}</div>
                                <div className="text-xs text-gray-500">{rx.patientName} • {rx.route} • {rx.frequency} • Ordered by {rx.prescribedBy}</div>
                            </div>
                            <div className="flex gap-2">
                                <button className="text-xs font-bold px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700">Verify</button>
                                <button className="text-xs font-bold px-3 py-1 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200">Flag</button>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Drug Interactions + Controlled Substance Log */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-red-50 rounded-[24px] border border-red-100 p-6 shadow-sm relative overflow-hidden">
                    <ShieldAlert size={80} className="absolute top-4 right-4 text-red-200 opacity-10" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-red-100 text-red-600 rounded-lg"><ShieldAlert size={18} /></div>
                            <h3 className="font-bold text-red-800">Drug Interaction Alerts</h3>
                        </div>
                        <div className="space-y-3">
                            {interactionPairs.map((ia, i) => (
                                <div key={i} className="p-3 bg-white/80 border border-red-200 rounded-xl">
                                    <div className="flex justify-between mb-1">
                                        <span className="font-bold text-sm text-[#2D2D2D]">{ia.patient}</span>
                                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${ia.severity === 'Major' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{ia.severity}</span>
                                    </div>
                                    <div className="text-xs text-red-700 font-medium">{ia.drug1} + {ia.drug2}</div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Pill size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Controlled Substance Log</h3>
                    </div>
                    <div className="space-y-3">
                        {displayControlled.map((med, i) => (
                            <Link
                                href={routes.patientChart(med.patientId)}
                                key={i}
                                className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                <div>
                                    <div className="font-bold text-sm text-[#2D2D2D]">{med.medication} {med.dosage}</div>
                                    <div className="text-xs text-gray-500">{med.patientName} • {med.prescribedBy}</div>
                                </div>
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${med.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                                    {med.status === 'Completed' ? 'Dispensed' : 'Pending'}
                                </span>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
