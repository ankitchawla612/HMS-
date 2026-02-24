import { FlaskConical, LogOut, Beaker } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients } from "@/lib/data/seed-helpers"

export function DiagnosticWorkupWidget() {
    const patients = getDeptPatients('internal_medicine', 4)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-slate-100 text-slate-600 rounded-lg"><FlaskConical size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Diagnostic Workup</h3>
                </div>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div className="font-bold text-sm text-[#2D2D2D] mb-2">{p.name}</div>
                        <div className="flex gap-3">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-600">{(p.age % 3) + 1} Labs</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-violet-50 text-violet-600">{p.age % 2 + 1} Imaging</span>
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-600">{p.age % 2} Consults</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function DischargeQueueWidget() {
    const patients = getDeptPatients('internal_medicine', 4).filter(p => p.type === 'Inpatient').slice(0, 4)
    const checks = ['Labs', 'Med Rec', 'Social', 'Transport']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-green-50 text-green-600 rounded-lg"><LogOut size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Discharge Queue</h3>
                </div>
                <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full">{patients.length} Ready</span>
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
                            <span className="text-xs text-gray-500">{(p.age % 7) + 1}d stay</span>
                        </div>
                        <div className="flex gap-2">
                            {checks.map((c, j) => (
                                <div key={j} className={`h-2 w-2 rounded-full ${j <= i ? 'bg-green-500' : 'bg-gray-200'}`} title={c} />
                            ))}
                            <span className="text-[10px] text-gray-500 ml-1">{i + 1}/{checks.length}</span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function ClinicalTrialsWidget() {
    const trials = [
        { name: 'HEART-2026', enrolled: 28, target: 50, status: 'Recruiting' },
        { name: 'DIAB-PREVENT', enrolled: 42, target: 60, status: 'Active' },
        { name: 'NEURO-CARE', enrolled: 15, target: 40, status: 'Recruiting' },
    ]

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Beaker size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Clinical Trials</h3>
            </div>
            <div className="space-y-4">
                {trials.map((t, i) => {
                    const pct = Math.round((t.enrolled / t.target) * 100)
                    return (
                        <div key={i}>
                            <div className="flex justify-between text-xs mb-1">
                                <span className="font-bold text-[#2D2D2D]">{t.name}</span>
                                <span className="text-gray-500">{t.enrolled}/{t.target} • {t.status}</span>
                            </div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-purple-400 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                        </div>
                    )
                })}
            </div>
        </div>
    )
}
