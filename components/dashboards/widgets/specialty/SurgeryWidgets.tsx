import { Stethoscope, ShieldCheck, Heart } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function ORBoardWidget() {
    const patients = getDeptPatients('surgery', 4)
    const doctors = getDeptDoctors('surgery', 4)
    const procedures = ['Appendectomy', 'Hernia Repair', 'Cholecystectomy', 'Bowel Resection']
    const statuses = ['In-Progress', 'Closing', 'Prep', 'In-Progress']
    const elapsed = ['1h 20m', '2h 05m', '—', '45m']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><Stethoscope size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">OR Board</h3>
                </div>
                <span className="text-xs font-bold bg-slate-100 text-slate-700 px-2 py-1 rounded-full">4 Active</span>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div>
                            <div className="text-[10px] font-black text-[#B8A99A] uppercase">OR-{i + 1}</div>
                            <div className="font-bold text-sm text-[#2D2D2D]">{p.name}</div>
                            <div className="text-xs text-gray-500">{procedures[i]} • {doctors[i % doctors.length]?.name}</div>
                        </div>
                        <div className="text-right">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${statuses[i] === 'In-Progress' ? 'bg-blue-100 text-blue-700' : statuses[i] === 'Closing' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>{statuses[i]}</span>
                            <div className="text-xs text-gray-500 mt-1">{elapsed[i]}</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function SurgicalSafetyWidget() {
    const patients = getDeptPatients('surgery', 3)
    const checks = ['Sign-In Complete', 'Time-Out Complete', 'Sign-Out Complete']
    const status = [true, true, false]

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><ShieldCheck size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Surgical Safety</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div className="flex justify-between mb-2">
                            <span className="font-bold text-sm text-[#2D2D2D]">{p.name} (OR-{i + 1})</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className={`h-5 w-5 rounded-md flex items-center justify-center ${status[i] ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                                {status[i] ? '✓' : '—'}
                            </div>
                            <span className={`text-xs ${status[i] ? 'text-green-600 font-bold' : 'text-gray-400'}`}>{checks[i]}</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function PostOpCareWidget() {
    const patients = getDeptPatients('surgery', 4)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><Heart size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">PACU Recovery</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => {
                    const aldrete = p.age % 5 + 6
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                            <div>
                                <div className="font-bold text-sm text-[#2D2D2D]">{p.name}</div>
                                <div className="text-xs text-gray-500">Pain: {i + 2}/10 • Transfer: ~{(i + 1) * 20}m</div>
                            </div>
                            <div className="text-right">
                                <span className={`text-sm font-black ${aldrete >= 9 ? 'text-green-600' : 'text-amber-600'}`}>{aldrete}/10</span>
                                <div className="text-[10px] text-gray-500">Aldrete</div>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
