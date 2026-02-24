import { Syringe, Diamond } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function ProcedureQueueWidget() {
    const patients = getDeptPatients('urology', 4)
    const doctors = getDeptDoctors('urology', 2)
    const procedures = ['Cystoscopy', 'TURP', 'Lithotripsy', 'Prostate Biopsy']
    const rooms = ['Proc-1', 'OR-3', 'Litho Suite', 'Proc-2']
    const times = ['8:00 AM', '9:30 AM', '11:00 AM', '1:00 PM']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-cyan-50 text-cyan-600 rounded-lg"><Syringe size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Procedure Queue</h3>
                </div>
                <span className="text-xs font-bold bg-cyan-100 text-cyan-700 px-2 py-1 rounded-full">{patients.length} Scheduled</span>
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
                            <div className="text-xs text-gray-500">{procedures[i]} • {rooms[i]} • {doctors[i % doctors.length]?.name}</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs font-bold text-[#2D2D2D]">{times[i]}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function StoneRegistryWidget() {
    const patients = getDeptPatients('urology', 4)
    const stones = [
        { size: '4mm', location: 'Left UVJ', hu: 450, plan: 'MET' },
        { size: '12mm', location: 'Right Renal Pelvis', hu: 1200, plan: 'PCNL' },
        { size: '7mm', location: 'Left Proximal Ureter', hu: 800, plan: 'URS' },
        { size: '3mm', location: 'Right Distal Ureter', hu: 350, plan: 'MET' },
    ]

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-cyan-50 text-cyan-600 rounded-lg"><Diamond size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Stone Registry</h3>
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
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${stones[i].plan === 'MET' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>{stones[i].plan}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs text-gray-500">
                            <div><span className="text-gray-400">Size:</span> <strong className="text-[#2D2D2D]">{stones[i].size}</strong></div>
                            <div><span className="text-gray-400">HU:</span> <strong className="text-[#2D2D2D]">{stones[i].hu}</strong></div>
                            <div className="col-span-1 truncate">{stones[i].location}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
