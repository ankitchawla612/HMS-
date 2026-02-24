import { Wind, Activity } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients } from "@/lib/data/seed-helpers"

export function PFTQueueWidget() {
    const patients = getDeptPatients('pulmonology', 4)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-sky-50 text-sky-600 rounded-lg"><Wind size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">PFT Queue</h3>
                </div>
                <span className="text-xs font-bold bg-sky-100 text-sky-700 px-2 py-1 rounded-full">{patients.length} Scheduled</span>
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
                            <div className="text-xs text-gray-500">Last FEV1: {p.age % 40 + 60}% pred</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs font-bold text-[#2D2D2D]">{9 + i}:{i % 2 === 0 ? '00' : '30'} AM</div>
                            <div className={`text-[10px] font-bold ${p.age % 2 === 0 ? 'text-green-600' : 'text-amber-600'}`}>{p.age % 2 === 0 ? 'BD Withheld' : 'BD Active'}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function VentilatorBoardWidget() {
    const patients = getDeptPatients('pulmonology', 3).filter(p => p.type === 'Inpatient').slice(0, 3)

    return (
        <div className="bg-blue-50 p-6 rounded-[24px] border border-blue-100 shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg"><Wind size={18} /></div>
                <h3 className="font-bold text-blue-900">Ventilator Board</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="block bg-white/60 p-3 rounded-xl border border-blue-100 backdrop-blur-sm hover:bg-white/80 transition-colors cursor-pointer"
                    >
                        <div className="font-bold text-sm text-[#2D2D2D] mb-2">{p.name}</div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                            <div>
                                <div className="text-[10px] text-blue-600 font-bold">FiO2</div>
                                <div className="font-bold text-[#2D2D2D]">{p.age % 30 + 40}%</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-blue-600 font-bold">PEEP</div>
                                <div className="font-bold text-[#2D2D2D]">{p.age % 5 + 5}</div>
                            </div>
                            <div>
                                <div className="text-[10px] text-blue-600 font-bold">Vt</div>
                                <div className="font-bold text-[#2D2D2D]">{p.age * 4 + 300}mL</div>
                            </div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function OxygenTherapyWidget() {
    const patients = getDeptPatients('pulmonology', 4)
    const devices = ['Nasal Cannula', 'Simple Mask', 'NRB', 'HFNC']
    const flows = ['2L/min', '6L/min', '15L/min', '40L/min']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-lg"><Activity size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">O2 Therapy</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => {
                    const spo2 = 92 + (p.age % 8)
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                            <div>
                                <div className="font-bold text-sm text-[#2D2D2D]">{p.name}</div>
                                <div className="text-xs text-gray-500">{devices[i]} @ {flows[i]}</div>
                            </div>
                            <span className={`text-sm font-black ${spo2 >= 95 ? 'text-green-600' : 'text-red-600'}`}>{spo2}%</span>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
