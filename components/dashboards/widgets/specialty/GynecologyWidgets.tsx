import { Calendar, ShieldCheck } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getFemalePatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function ClinicScheduleWidget() {
    const patients = getFemalePatients('gynecology', 4)
    const doctors = getDeptDoctors('gynecology', 2)
    const types = ['Annual Exam', 'Follow-up', 'Prenatal', 'Consultation']
    const rooms = ['Exam-1', 'Exam-2', 'Exam-3', 'Exam-1']
    const statuses = ['Checked In', 'In Room', 'Waiting', 'Checked In']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><Calendar size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Clinic Schedule</h3>
                </div>
                <span className="text-xs font-bold bg-rose-100 text-rose-700 px-2 py-1 rounded-full">{patients.length} Today</span>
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
                            <div className="text-xs text-gray-500">{types[i]} • {rooms[i]} • {doctors[i % doctors.length]?.name}</div>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${statuses[i] === 'In Room' ? 'bg-blue-100 text-blue-700' : statuses[i] === 'Waiting' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>{statuses[i]}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function ScreeningTrackerWidget() {
    const screenings = [
        { name: 'Pap Smear', compliant: 78, total: 100 },
        { name: 'Mammography', compliant: 65, total: 100 },
        { name: 'HPV Vaccine', compliant: 42, total: 100 },
        { name: 'BRCA Screen', compliant: 23, total: 100 },
    ]

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-rose-50 text-rose-600 rounded-lg"><ShieldCheck size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Screening Compliance</h3>
            </div>
            <div className="space-y-4">
                {screenings.map((s, i) => {
                    const pct = Math.round((s.compliant / s.total) * 100)
                    return (
                        <div key={i}>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="font-bold text-[#2D2D2D]">{s.name}</span>
                                <span className={`font-bold ${pct >= 70 ? 'text-green-600' : pct >= 50 ? 'text-amber-600' : 'text-red-600'}`}>{pct}%</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className={`h-full rounded-full ${pct >= 70 ? 'bg-green-400' : pct >= 50 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${pct}%` }} />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
