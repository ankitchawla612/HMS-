import { Baby, Activity } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients } from "@/lib/data/seed-helpers"

export function VaccinationTrackerWidget() {
    const patients = getDeptPatients('pediatrics', 2)
    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-lg"><Baby size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Vaccines Due</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="flex items-center gap-3 hover:bg-gray-50 p-2 rounded-lg transition-colors cursor-pointer"
                    >
                        <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 font-bold text-xs">{p.name.charAt(0)}</div>
                        <div className="flex-1 min-w-0">
                            <div className="text-sm font-bold text-[#2D2D2D] truncate">{p.name}</div>
                            <div className="text-xs text-gray-500 truncate">MMR Dose {i + 1}</div>
                        </div>
                        <span className="text-xs font-bold text-orange-500 shrink-0">Overdue</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function GrowthOutliersWidget() {
    const patients = getDeptPatients('pediatrics', 2)
    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Activity size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Growth Alerts</h3>
            </div>
            <div className="space-y-2">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="block p-3 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                    >
                        <div className="flex justify-between text-sm gap-2">
                            <span className="font-bold text-[#2D2D2D] truncate">{p.name}</span>
                            <span className="text-red-500 font-bold shrink-0">&lt; {(i + 1) * 5}th %tile</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1 truncate">{i === 0 ? 'Weight for Age' : 'Height for Age'}</p>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function NeonatalBoardWidget() {
    const patients = getDeptPatients('pediatrics', 4)
    const beds = ['NICU-A1', 'NICU-A2', 'NICU-B1', 'NICU-B3']
    const weights = ['1.8 kg', '2.2 kg', '1.5 kg', '3.1 kg']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-sky-50 text-sky-600 rounded-lg"><Baby size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">NICU Board</h3>
                </div>
                <span className="text-xs font-bold bg-sky-100 text-sky-700 px-2 py-1 rounded-full">{patients.length} Neonates</span>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-sky-100 flex items-center justify-center text-sky-700 font-bold text-xs">{p.name.charAt(0)}</div>
                            <div className="min-w-0">
                                <div className="text-sm font-bold text-[#2D2D2D] truncate">{p.name}</div>
                                <div className="text-xs text-gray-500 truncate">Bed {beds[i]} • {weights[i]}</div>
                            </div>
                        </div>
                        {i < 2 && <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-red-50 text-red-600 uppercase">Critical</span>}
                    </Link>
                ))}
            </div>
        </div>
    )
}
