import { AlertTriangle, Calendar, Pill } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function RiskAssessmentWidget() {
    const patients = getDeptPatients('psychiatry', 4)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-violet-50 text-violet-600 rounded-lg"><AlertTriangle size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Risk Assessment</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => {
                    const phq9 = p.age % 15 + 5
                    const risk = phq9 >= 15 ? 'High' : phq9 >= 10 ? 'Moderate' : 'Low'
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className={`block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer ${risk === 'High' ? 'border-l-4 border-l-red-500' : ''}`}
                        >
                            <div className="flex justify-between mb-1">
                                <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${risk === 'High' ? 'bg-red-100 text-red-700' : risk === 'Moderate' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>{risk}</span>
                            </div>
                            <div className="text-xs text-gray-500">PHQ-9: {phq9} • Columbia: {risk}</div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}

export function TherapyScheduleWidget() {
    const patients = getDeptPatients('psychiatry', 4)
    const doctors = getDeptDoctors('psychiatry', 4)
    const types = ['CBT', 'DBT', 'Group Therapy', 'Family Therapy']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-violet-50 text-violet-600 rounded-lg"><Calendar size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Therapy Schedule</h3>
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
                            <div className="text-xs text-gray-500">{types[i]} • {doctors[i % doctors.length]?.name}</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs font-bold text-[#2D2D2D]">{9 + i}:00 AM</div>
                            <div className="text-[10px] text-gray-500">{p.age % 8 + 1} sessions</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function MedReviewWidget() {
    const patients = getDeptPatients('psychiatry', 3)
    const meds = ['Sertraline 100mg', 'Quetiapine 25mg', 'Fluoxetine 20mg']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-violet-50 text-violet-600 rounded-lg"><Pill size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Medication Review</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => {
                    const adherence = p.age % 30 + 70
                    const sideEffects = p.age % 3 === 0
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between mb-1">
                                <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                                <span className={`text-xs font-bold ${adherence >= 90 ? 'text-green-600' : 'text-amber-600'}`}>{adherence}%</span>
                            </div>
                            <div className="text-xs text-gray-500">
                                {meds[i]}{sideEffects && <span className="text-red-500 font-bold ml-2">• Side Effects Reported</span>}
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
