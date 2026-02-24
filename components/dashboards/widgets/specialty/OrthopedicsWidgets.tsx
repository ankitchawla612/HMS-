import { Scissors, ClipboardCheck, BarChart3 } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function ORScheduleWidget() {
    const patients = getDeptPatients('orthopedics', 4)
    const doctors = getDeptDoctors('orthopedics', 4)
    const procedures = ['TKR Left', 'Hip Replacement', 'ACL Repair', 'Spinal Fusion']
    const times = ['08:00 AM', '10:30 AM', '01:00 PM', '03:30 PM']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Scissors size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">OR Schedule</h3>
                </div>
                <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded-full">{patients.length} Cases</span>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div>
                            <div className="font-bold text-sm text-[#2D2D2D]">{p.name}</div>
                            <div className="text-xs text-gray-500">{procedures[i]} • OR-{i + 1}</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs font-bold text-[#2D2D2D]">{times[i]}</div>
                            <div className="text-[10px] text-gray-500">{doctors[i % doctors.length]?.name}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function PostOpRoundsWidget() {
    const patients = getDeptPatients('orthopedics', 3)
    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><ClipboardCheck size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Post-Op Rounds</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div className="flex justify-between mb-2">
                            <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                            <span className="text-xs font-bold text-amber-600">Day {(p.age % 5) + 1} Post-Op</span>
                        </div>
                        <div className="flex gap-4 text-xs text-gray-500">
                            <span>Pain: {p.age % 6 + 2}/10</span>
                            <span>PT: {i === 0 ? 'Cleared' : 'Pending'}</span>
                            <span>{i < 2 ? 'Not ready' : 'Ready for d/c'}</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function FractureRegistryWidget() {
    const types = [
        { name: 'Distal Radius', count: 12, pct: 35 },
        { name: 'Hip', count: 8, pct: 24 },
        { name: 'Vertebral', count: 7, pct: 21 },
        { name: 'Tibia', count: 7, pct: 20 },
    ]

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><BarChart3 size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Fracture Registry</h3>
            </div>
            <div className="space-y-3">
                {types.map((t, i) => (
                    <div key={i}>
                        <div className="flex justify-between text-xs mb-1">
                            <span className="font-bold text-[#2D2D2D]">{t.name}</span>
                            <span className="text-gray-500">{t.count} ({t.pct}%)</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-amber-400 rounded-full" style={{ width: `${t.pct}%` }} />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
