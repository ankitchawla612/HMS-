import { Monitor, FileText, AlertTriangle } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptImagingOrders, getDeptDoctors } from "@/lib/data/seed-helpers"

export function PACSWorklistWidget() {
    const orders = getDeptImagingOrders('radiology', 5)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><Monitor size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">PACS Worklist</h3>
                </div>
                <span className="text-xs font-bold bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full">{orders.length} Studies</span>
            </div>
            <div className="space-y-3">
                {orders.map((o, i) => (
                    <Link
                        href={routes.patientChart(o.patientId)}
                        key={i}
                        className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div>
                            <div className="font-bold text-sm text-[#2D2D2D]">{o.patientName}</div>
                            <div className="text-xs text-gray-500">{o.modality} • {o.bodyPart} • {o.orderedBy}</div>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${o.priority === 'STAT' ? 'bg-red-100 text-red-700' : o.priority === 'Urgent' ? 'bg-amber-100 text-amber-700' : 'bg-gray-100 text-gray-600'}`}>{o.priority}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function ReportingQueueWidget() {
    const orders = getDeptImagingOrders('radiology', 4).filter(o => o.status === 'Completed' || o.status === 'In-Progress')
    const doctors = getDeptDoctors('radiology', 2)
    const tatTargets = ['30 min', '1 hr', '2 hr', '24 hr']

    // If not enough completed orders, take from all orders
    const studies = orders.length >= 3 ? orders.slice(0, 4) : getDeptImagingOrders('radiology', 4)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg"><FileText size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Reporting Queue</h3>
                </div>
                <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded-full">{studies.length} Pending</span>
            </div>
            <div className="space-y-3">
                {studies.map((s, i) => (
                    <Link
                        href={routes.patientChart(s.patientId)}
                        key={i}
                        className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div>
                            <div className="font-bold text-sm text-[#2D2D2D]">{s.patientName}</div>
                            <div className="text-xs text-gray-500">{s.modality} {s.bodyPart} • {doctors[i % doctors.length]?.name}</div>
                        </div>
                        <div className="text-right">
                            <div className="text-[10px] font-bold text-gray-500">TAT: {tatTargets[i]}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function CriticalFindingsWidget() {
    const orders = getDeptImagingOrders('radiology', 3)
    const findings = [
        'Pulmonary embolism identified on CT chest',
        'Acute subdural hematoma on CT head',
        'Tension pneumothorax on chest X-ray',
    ]
    const notified = ['Dr. ' + orders[0]?.orderedBy?.split(' ').pop() || 'Smith', 'Dr. ' + orders[1]?.orderedBy?.split(' ').pop() || 'Jones', 'Dr. ' + orders[2]?.orderedBy?.split(' ').pop() || 'Brown']

    return (
        <div className="bg-red-50 p-6 rounded-[24px] border border-red-100 shadow-sm h-full relative overflow-hidden">
            <AlertTriangle size={80} className="absolute top-4 right-4 text-red-200 opacity-10" />
            <div className="relative z-10">
                <div className="flex items-center gap-2 mb-4">
                    <div className="p-2 bg-red-100 text-red-600 rounded-lg"><AlertTriangle size={18} /></div>
                    <h3 className="font-bold text-red-800">Critical Findings</h3>
                </div>
                <div className="space-y-3">
                    {orders.map((o, i) => (
                        <Link
                            href={routes.patientChart(o.patientId)}
                            key={i}
                            className="block p-3 bg-white/80 border border-red-200 rounded-xl hover:bg-white/95 transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between mb-1">
                                <span className="font-bold text-sm text-[#2D2D2D]">{o.patientName}</span>
                                <span className="text-[10px] font-black text-red-600 uppercase">STAT</span>
                            </div>
                            <div className="text-xs text-red-700 font-medium mb-1">{findings[i]}</div>
                            <div className="text-[10px] text-gray-500">Notified: {notified[i]} • {o.modality}</div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}
