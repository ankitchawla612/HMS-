import { Search, CheckCircle, Microscope } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function EndoscopyScheduleWidget() {
    const patients = getDeptPatients('gastroenterology', 4)
    const doctors = getDeptDoctors('gastroenterology', 2)
    const procedures = ['Colonoscopy', 'Upper Endoscopy', 'ERCP', 'EUS']
    const rooms = ['Endo-1', 'Endo-2', 'Endo-1', 'Endo-3']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Search size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Endoscopy Schedule</h3>
                </div>
                <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded-full">{patients.length} Cases</span>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 cursor-pointer transition-colors"
                    >
                        <div>
                            <div className="font-bold text-sm text-[#2D2D2D]">{p.name}</div>
                            <div className="text-xs text-gray-500">{procedures[i]} • {rooms[i]}</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs font-bold text-[#2D2D2D]">{doctors[i % doctors.length]?.name}</div>
                            <div className="text-[10px] text-gray-500">{8 + i}:{i % 2 === 0 ? '00' : '30'} AM</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function PrepStatusWidget() {
    const patients = getDeptPatients('gastroenterology', 3)
    const statuses = ['Complete', 'Partial', 'Not Started']
    const pcts = [100, 60, 0]

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><CheckCircle size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Prep Status</h3>
            </div>
            <div className="space-y-4">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="block hover:bg-gray-50 p-2 rounded-xl transition-colors cursor-pointer"
                    >
                        <div className="flex justify-between text-xs mb-1">
                            <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                            <span className={`font-bold ${pcts[i] === 100 ? 'text-green-600' : pcts[i] > 0 ? 'text-yellow-600' : 'text-red-500'}`}>{statuses[i]}</span>
                        </div>
                        <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${pcts[i] === 100 ? 'bg-green-400' : pcts[i] > 0 ? 'bg-yellow-400' : 'bg-gray-200'}`} style={{ width: `${pcts[i]}%` }} />
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function BiopsyTrackerWidget() {
    const patients = getDeptPatients('gastroenterology', 3)
    const sites = ['Colon - Ascending', 'Stomach - Antrum', 'Duodenum']
    const statuses = ['Pending', 'In-Progress', 'Resulted']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Microscope size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Biopsy Tracker</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div className="flex justify-between mb-1">
                            <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${statuses[i] === 'Resulted' ? 'bg-green-100 text-green-700' : statuses[i] === 'In-Progress' ? 'bg-blue-100 text-blue-700' : 'bg-gray-100 text-gray-600'}`}>{statuses[i]}</span>
                        </div>
                        <div className="text-xs text-gray-500">{sites[i]} • {i + 2}d ago</div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
