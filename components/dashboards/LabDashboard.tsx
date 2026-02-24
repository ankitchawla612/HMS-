"use client"

import { useScopedData } from "@/hooks/useScopedData"
import { FlaskConical, TestTubes, FileDigit, AlertOctagon, Cpu, BarChart3 } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { StatsCard } from "@/components/ui/StatsCard"
import { ResponsiveTable } from "@/components/ui/ResponsiveTable"

export function LabDashboard() {
    const { scopedLabs } = useScopedData()

    const pending = scopedLabs.filter(l => l.status === 'Pending').length
    const processing = scopedLabs.filter(l => l.status === 'Processing').length
    const critical = scopedLabs.filter(l => l.isCritical).length
    const completedToday = scopedLabs.filter(l => l.status === 'Ready' || l.status === 'Delivered').length

    // Equipment status
    const equipment = [
        { name: 'Hematology Analyzer', model: 'Sysmex XN-1000', status: 'Online', qc: 'Passed' },
        { name: 'Chemistry Analyzer', model: 'Beckman AU5800', status: 'Online', qc: 'Passed' },
        { name: 'Coagulation', model: 'Stago STA-R', status: 'Maintenance', qc: 'Due' },
        { name: 'Blood Gas', model: 'Radiometer ABL90', status: 'Online', qc: 'Passed' },
        { name: 'Urinalysis', model: 'Siemens Clinitek', status: 'Online', qc: 'Passed' },
    ]

    // TAT breakdown by category
    const tatCategories = [
        { category: 'CBC', target: 60, actual: 42 },
        { category: 'BMP', target: 60, actual: 55 },
        { category: 'LFT', target: 90, actual: 78 },
        { category: 'Coagulation', target: 45, actual: 52 },
        { category: 'Urinalysis', target: 30, actual: 18 },
        { category: 'Troponin', target: 30, actual: 22 },
    ]

    return (
        <div className="space-y-6">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Laboratory Access</h1>
                    <p className="text-[#B8A99A]">Sample Processing & Results</p>
                </div>
                {critical > 0 && (
                    <div className="bg-red-50 text-red-600 px-4 py-2 rounded-xl border border-red-100 font-bold flex gap-2 animate-pulse">
                        <AlertOctagon size={20} />
                        {critical} CRITICAL RESULTS PENDING REVIEW
                    </div>
                )}
            </header>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard label="To Collect" value={pending} icon={TestTubes} bg="bg-blue-50" color="text-blue-600" />
                <StatsCard label="Processing" value={processing} icon={FlaskConical} bg="bg-yellow-50" color="text-yellow-600" />
                <StatsCard label="Completed Today" value={completedToday} icon={FileDigit} bg="bg-green-50" color="text-green-600" />
                <StatsCard label="Critical" value={critical} icon={AlertOctagon} bg="bg-red-50" color="text-red-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <h3 className="font-bold text-[#2D2D2D] mb-4">Processing Queue</h3>
                    <div className="space-y-3">

                        <ResponsiveTable
                            data={scopedLabs.filter(l => l.status === 'Processing' || l.status === 'Pending').slice(0, 6)}
                            keyField="id"
                            columns={[
                                {
                                    header: "Status",
                                    className: "p-3 w-[60px]",
                                    cell: (lab: any) => (
                                        <div className={`p-2 rounded-lg w-10 h-10 flex items-center justify-center ${lab.status === 'Processing' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                                            <FlaskConical size={18} />
                                        </div>
                                    )
                                },
                                {
                                    header: "Details",
                                    className: "p-3",
                                    cell: (lab: any) => (
                                        <div>
                                            <div className="font-bold text-[#2D2D2D]">{lab.testName}</div>
                                            <div className="text-xs text-gray-500">{lab.patientName} • {lab.id}</div>
                                        </div>
                                    )
                                },
                                {
                                    header: "Action",
                                    className: "p-3 text-right",
                                    cell: () => (
                                        <button className="text-xs font-bold px-3 py-1 bg-[#2D2D2D] text-white rounded-lg">Update</button>
                                    )
                                }
                            ]}
                            renderMobileItem={(lab: any) => (
                                <Link
                                    href={routes.labResult(lab.id)}
                                    key={lab.id}
                                    className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer mb-2"
                                >
                                    <div className="flex items-center gap-3">
                                        <div className={`p-2 rounded-lg ${lab.status === 'Processing' ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-500'}`}>
                                            <FlaskConical size={18} />
                                        </div>
                                        <div>
                                            <div className="font-bold text-[#2D2D2D]">{lab.testName}</div>
                                            <div className="text-xs text-gray-500">{lab.patientName} • {lab.id}</div>
                                        </div>
                                    </div>
                                    <button className="text-xs font-bold px-3 py-1 bg-[#2D2D2D] text-white rounded-lg">Update</button>
                                </Link>
                            )}
                        />

                    </div>
                </div>

                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <h3 className="font-bold text-[#2D2D2D] mb-4">Recent Critical Results</h3>
                    <div className="space-y-3">
                        {scopedLabs.filter(l => l.isCritical).slice(0, 5).map(lab => (
                            <Link
                                href={routes.labResult(lab.id)}
                                key={lab.id}
                                className="flex items-center gap-4 p-3 border-l-4 border-l-red-500 bg-red-50/50 rounded-r-xl hover:bg-red-100/50 transition-colors cursor-pointer"
                            >
                                <div className="flex-1">
                                    <div className="font-bold text-[#2D2D2D]">{lab.testName}</div>
                                    <div className="text-xs text-gray-500">{lab.patientName}</div>
                                </div>
                                <div className="text-right">
                                    <div className="font-black text-red-600">{lab.value} {lab.unit}</div>
                                    <div className="text-[10px] text-gray-400">Ref: {lab.refRange}</div>
                                </div>
                            </Link>
                        ))}
                        {critical === 0 && <div className="text-gray-400 text-sm text-center py-8">No critical results.</div>}
                    </div>
                </div>
            </div>

            {/* Equipment Status + TAT Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Cpu size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Equipment Status</h3>
                    </div>
                    <div className="space-y-3">
                        {equipment.map((e, i) => (
                            <div key={i} className="flex items-center justify-between p-3 border rounded-xl">
                                <div>
                                    <div className="font-bold text-sm text-[#2D2D2D]">{e.name}</div>
                                    <div className="text-xs text-gray-500">{e.model}</div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${e.status === 'Online' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                                        {e.status}
                                    </span>
                                    <span className={`text-[10px] font-bold ${e.qc === 'Passed' ? 'text-green-600' : 'text-amber-600'}`}>
                                        QC: {e.qc}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><BarChart3 size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">TAT Breakdown</h3>
                    </div>
                    <div className="space-y-3">
                        {tatCategories.map((t, i) => {
                            const withinTarget = t.actual <= t.target
                            return (
                                <div key={i}>
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="font-bold text-[#2D2D2D]">{t.category}</span>
                                        <span className={`font-bold ${withinTarget ? 'text-green-600' : 'text-red-600'}`}>
                                            {t.actual}m / {t.target}m target
                                        </span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div className={`h-full rounded-full ${withinTarget ? 'bg-green-400' : 'bg-red-400'}`} style={{ width: `${Math.min(100, (t.actual / t.target) * 100)}%` }} />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </div >
    )
}

