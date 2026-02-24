import { Radio, Scissors } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function AudiogramQueueWidget() {
    const patients = getDeptPatients('ent', 4)
    const tests = ['Pure Tone Audiometry', 'Tympanometry', 'OAE', 'Pure Tone Audiometry']
    const degrees = ['Normal', 'Mild', 'Moderate', 'Severe']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Radio size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Audiogram Queue</h3>
                </div>
                <span className="text-xs font-bold bg-purple-100 text-purple-700 px-2 py-1 rounded-full">{patients.length} Tests</span>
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
                            <div className="text-xs text-gray-500">{tests[i]} • {p.age % 40 + 20} dB</div>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${degrees[i] === 'Normal' ? 'bg-green-100 text-green-700' : degrees[i] === 'Mild' ? 'bg-yellow-100 text-yellow-700' : degrees[i] === 'Moderate' ? 'bg-orange-100 text-orange-700' : 'bg-red-100 text-red-700'}`}>{degrees[i]}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function ENTSurgeryScheduleWidget() {
    const patients = getDeptPatients('ent', 3)
    const doctors = getDeptDoctors('ent', 2)
    const procedures = ['Tonsillectomy', 'Septoplasty', 'FESS']
    const statuses = ['Pre-Op', 'In-OT', 'Recovery']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Scissors size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">ENT Surgery</h3>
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
                            <div className="text-xs text-gray-500">{procedures[i]} • OR-{i + 1} • {doctors[i % doctors.length]?.name}</div>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${statuses[i] === 'In-OT' ? 'bg-blue-100 text-blue-700' : statuses[i] === 'Pre-Op' ? 'bg-gray-100 text-gray-600' : 'bg-green-100 text-green-700'}`}>{statuses[i]}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
