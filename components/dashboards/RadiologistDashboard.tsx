"use client"

import { ScanLine, Image, AlertOctagon, Clock, BarChart3, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptImagingOrders, getAllImagingOrders } from "@/lib/data/seed-helpers"

export function RadiologistDashboard() {
    const allOrders = getAllImagingOrders()
    const pendingScans = allOrders.filter(o => o.status === 'Scheduled' || o.status === 'In-Progress').length
    const reportedToday = allOrders.filter(o => o.status === 'Reported').length
    const criticalFindings = allOrders.filter(o => o.priority === 'STAT').length

    const worklist = getDeptImagingOrders('radiology', 5)

    // TAT metrics per modality
    const modalities = ['X-Ray', 'CT', 'MRI', 'Ultrasound', 'Mammography'] as const
    const tatMetrics = modalities.map(mod => {
        const count = allOrders.filter(o => o.modality === mod).length
        const reported = allOrders.filter(o => o.modality === mod && o.status === 'Reported').length
        return { modality: mod, total: count, reported, tat: mod === 'MRI' ? '48 min' : mod === 'CT' ? '32 min' : mod === 'X-Ray' ? '15 min' : mod === 'Ultrasound' ? '25 min' : '60 min' }
    })

    // Protocol adherence
    const protocols = [
        { name: 'Contrast Protocol', adherence: 96 },
        { name: 'Radiation Safety', adherence: 99 },
        { name: 'Patient ID Verification', adherence: 100 },
        { name: 'Report Turnaround', adherence: 88 },
    ]

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Radiology & Imaging</h1>
                    <p className="text-[#B8A99A]">PACS Worklist</p>
                </div>
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><ScanLine size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Pending Scans</h3>
                    </div>
                    <p className="text-3xl font-black text-[#2D2D2D]">{pendingScans}</p>
                </div>
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Image size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Reported Today</h3>
                    </div>
                    <p className="text-3xl font-black text-[#2D2D2D]">{reportedToday}</p>
                </div>
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertOctagon size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">STAT Studies</h3>
                    </div>
                    <p className="text-3xl font-black text-[#2D2D2D]">{criticalFindings}</p>
                </div>
            </div>

            <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                <h3 className="text-lg font-bold text-[#2D2D2D] mb-4">Modality Worklist</h3>
                <div className="space-y-3">
                    {worklist.map((item, i) => (
                        <Link
                            href={routes.imagingOrder(item.id)}
                            key={i}
                            className="flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50 border-l-4 border-l-transparent hover:border-l-blue-500 transition-all cursor-pointer"
                        >
                            <div className="flex gap-4 items-center">
                                <div className={`text-xs font-bold px-2 py-1 rounded uppercase ${item.priority === 'STAT' ? 'bg-red-100 text-red-700' : item.priority === 'Urgent' ? 'bg-amber-100 text-amber-700' : 'bg-blue-50 text-blue-700'}`}>
                                    {item.priority}
                                </div>
                                <div>
                                    <div className="font-bold text-[#2D2D2D]">{item.modality} {item.bodyPart}</div>
                                    <div className="text-xs text-gray-500">{item.patientName} ({item.id})</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                                <Clock size={14} />
                                {item.orderedBy}
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* TAT Metrics + Protocol Adherence */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><BarChart3 size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">TAT by Modality</h3>
                    </div>
                    <div className="space-y-3">
                        {tatMetrics.map((m, i) => (
                            <div key={i} className="flex items-center justify-between p-3 border rounded-xl">
                                <div>
                                    <div className="font-bold text-sm text-[#2D2D2D]">{m.modality}</div>
                                    <div className="text-xs text-gray-500">{m.total} studies • {m.reported} reported</div>
                                </div>
                                <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-lg">{m.tat}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-green-50 text-green-600 rounded-lg"><ShieldCheck size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Protocol Adherence</h3>
                    </div>
                    <div className="space-y-4">
                        {protocols.map((p, i) => (
                            <div key={i}>
                                <div className="flex justify-between text-xs mb-1">
                                    <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                                    <span className={`font-bold ${p.adherence >= 95 ? 'text-green-600' : p.adherence >= 90 ? 'text-amber-600' : 'text-red-600'}`}>{p.adherence}%</span>
                                </div>
                                <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${p.adherence >= 95 ? 'bg-green-400' : p.adherence >= 90 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${p.adherence}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    )
}
