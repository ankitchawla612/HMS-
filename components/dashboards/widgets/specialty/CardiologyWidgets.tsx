import { HeartPulse, AlertCircle, Activity } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function ECGQueueWidget() {
    const patients = getDeptPatients('cardiology', 3)
    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><HeartPulse size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">ECG Review Queue</h3>
                </div>
                <span className="text-xs font-bold bg-rose-100 text-rose-700 px-2 py-1 rounded-full">3 Pending</span>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                        <div className="min-w-0">
                            <div className="font-bold text-sm text-[#2D2D2D] truncate">{p.name}</div>
                            <div className="text-xs text-gray-500 truncate">ID: {p.id} • 10m ago</div>
                        </div>
                        <button className="text-xs font-bold text-white bg-rose-500 hover:bg-rose-600 px-3 py-1.5 rounded-lg transition-colors shrink-0">Review</button>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function CriticalLabsWidget() {
    return (
        <div className="bg-red-50 p-6 rounded-[24px] border border-red-100 shadow-sm h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><AlertCircle size={100} className="text-red-500" /></div>
            <div className="relative z-10">
                <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2"><AlertCircle size={18} /> Critical Troponin Elev.</h3>
                <div className="space-y-2">
                    <div className="bg-white/60 p-3 rounded-xl border border-red-100 backdrop-blur-sm">
                        <div className="flex justify-between items-start">
                            <span className="font-bold text-[#2D2D2D]">Bed 4 (CCU)</span>
                            <span className="font-black text-red-600">450 ng/L</span>
                        </div>
                        <p className="text-xs text-red-700 mt-1">Delta +150% in 2h</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export function CardiacCathLabWidget() {
    const patients = getDeptPatients('cardiology', 3)
    const doctors = getDeptDoctors('cardiology', 3)
    const procedures = ['PCI - LAD Stent', 'Diagnostic Angiography', 'TAVR Evaluation']
    const statuses = ['In-Lab', 'Pre-Op', 'Recovery']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><Activity size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Cath Lab Queue</h3>
                </div>
                <span className="text-xs font-bold bg-rose-100 text-rose-700 px-2 py-1 rounded-full">{patients.length} Cases</span>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="block p-3 border rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                        <div className="flex items-center justify-between mb-1">
                            <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase shrink-0 ${statuses[i] === 'In-Lab' ? 'bg-rose-100 text-rose-700' : statuses[i] === 'Pre-Op' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>{statuses[i]}</span>
                        </div>
                        <div className="text-xs text-gray-500 truncate">{procedures[i]} • {doctors[i % doctors.length]?.name}</div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
