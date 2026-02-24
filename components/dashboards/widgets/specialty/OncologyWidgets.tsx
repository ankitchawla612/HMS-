import { Droplets, Users, TrendingUp } from "lucide-react"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function ChemoScheduleWidget() {
    const patients = getDeptPatients('oncology', 4)
    const doctors = getDeptDoctors('oncology', 2)
    const regimens = ['FOLFOX', 'CHOP', 'AC-T', 'Carboplatin+Taxol']
    const durations = [3, 4, 6, 2]

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Droplets size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Chemo Schedule</h3>
                </div>
                <span className="text-xs font-bold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full">{patients.length} Infusions</span>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <div key={i} className="p-3 border rounded-xl hover:bg-gray-50">
                        <div className="flex justify-between mb-1">
                            <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                            <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">Cycle {i + 1}</span>
                        </div>
                        <div className="text-xs text-gray-500">{regimens[i]} • {durations[i]}h infusion • {doctors[i % doctors.length]?.name}</div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export function TumorBoardWidget() {
    const patients = getDeptPatients('oncology', 3)
    const doctors = getDeptDoctors('oncology', 3)
    const times = ['09:00 AM', '09:30 AM', '10:00 AM']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><Users size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Tumor Board</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <div key={i} className="p-3 border rounded-xl">
                        <div className="flex justify-between mb-1">
                            <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                            <span className="text-xs text-gray-500">{times[i]}</span>
                        </div>
                        <div className="text-xs text-gray-500">{p.primaryDiagnosis} • Presenting: {doctors[i % doctors.length]?.name}</div>
                    </div>
                ))}
            </div>
        </div>
    )
}

export function RegimenTrackerWidget() {
    const patients = getDeptPatients('oncology', 3)
    const totalCycles = [8, 6, 12]

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg"><TrendingUp size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Regimen Tracker</h3>
            </div>
            <div className="space-y-4">
                {patients.map((p, i) => {
                    const current = (p.age % 6) + 1
                    const total = totalCycles[i]
                    const pct = Math.round((current / total) * 100)
                    return (
                        <div key={i}>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                                <span className="text-gray-500">Cycle {current}/{total}</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-emerald-400 rounded-full transition-all" style={{ width: `${pct}%` }} />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
