import { Baby, Activity, Heart } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getFemalePatients } from "@/lib/data/seed-helpers"

export function LaborBoardWidget() {
    const patients = getFemalePatients('obstetrics', 4)
    const rooms = ['LDR-1', 'LDR-2', 'LDR-3', 'LDR-4']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-pink-50 text-pink-600 rounded-lg"><Baby size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Labor Board</h3>
                </div>
                <span className="text-xs font-bold bg-pink-100 text-pink-700 px-2 py-1 rounded-full">{patients.length} Active</span>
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
                            <span className="text-[10px] font-black text-pink-600">{rooms[i]}</span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 text-xs">
                            <div><span className="text-gray-500">GA:</span> <strong>{36 + (p.age % 5)}w</strong></div>
                            <div><span className="text-gray-500">Dil:</span> <strong>{p.age % 10}cm</strong></div>
                            <div><span className="text-gray-500">Ctx:</span> <strong>q{[2, 3, 5][p.age % 3]}m</strong></div>
                            <div><span className="text-gray-500">FHR:</span> <strong>{p.age % 40 + 120}</strong></div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function FetalMonitorWidget() {
    const patients = getFemalePatients('obstetrics', 3)
    const nstStatus = ['Reactive', 'Non-Reactive', 'Equivocal']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-pink-50 text-pink-600 rounded-lg"><Activity size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Fetal Monitor</h3>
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
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${nstStatus[i] === 'Reactive' ? 'bg-green-100 text-green-700' : nstStatus[i] === 'Non-Reactive' ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'}`}>{nstStatus[i]}</span>
                        </div>
                        <div className="text-xs text-gray-500">
                            Baseline FHR: {p.age % 40 + 120} bpm • {p.age % 2 === 0 ? 'Accelerations present' : 'No accelerations'}
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function PostPartumWidget() {
    const patients = getFemalePatients('obstetrics', 4)
    const feeding = ['Breastfeeding', 'Formula', 'Mixed', 'Breastfeeding']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-pink-50 text-pink-600 rounded-lg"><Heart size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Post-Partum</h3>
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
                            <div className="text-xs text-gray-500">{p.age % 48 + 2}h PP • {feeding[i]}</div>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${i >= 2 ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{i >= 2 ? 'D/C Ready' : 'Monitoring'}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
