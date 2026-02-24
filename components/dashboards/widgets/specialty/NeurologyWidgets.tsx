import { AlertCircle, Activity, Zap } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients } from "@/lib/data/seed-helpers"

export function StrokeAlertWidget() {
    const patients = getDeptPatients('neurology', 3)
    const types = ['Ischemic Stroke', 'TIA', 'Hemorrhagic']
    return (
        <div className="bg-red-50 p-6 rounded-[24px] border border-red-100 shadow-sm h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><AlertCircle size={100} className="text-red-500" /></div>
            <div className="relative z-10">
                <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2"><AlertCircle size={18} /> Active Stroke Codes</h3>
                <div className="space-y-2">
                    {patients.map((p, i) => (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="block bg-white/60 p-3 rounded-xl border border-red-100 backdrop-blur-sm hover:bg-white/80 transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                                    <p className="text-xs text-red-700 mt-0.5">{types[i]}</p>
                                </div>
                                <div className="text-right">
                                    <span className="font-black text-red-600">NIHSS {p.age % 20 + 3}</span>
                                    <p className="text-[10px] text-red-500">{i * 12 + 8}m onset</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}

export function EEGMonitorWidget() {
    const patients = getDeptPatients('neurology', 4)
    const statuses = ['Active', 'Active', 'Reviewing', 'Complete']
    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-violet-50 text-violet-600 rounded-lg"><Activity size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">EEG Monitoring</h3>
                </div>
                <span className="text-xs font-bold bg-violet-100 text-violet-700 px-2 py-1 rounded-full">{patients.length} Patients</span>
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
                            <div className="text-xs text-gray-500">{i * 3 + 2}h monitoring • {p.age % 4} seizures</div>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${statuses[i] === 'Active' ? 'bg-violet-100 text-violet-700' : statuses[i] === 'Reviewing' ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>{statuses[i]}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function SeizureLogWidget() {
    const patients = getDeptPatients('neurology', 3)
    const types = ['Tonic-Clonic', 'Absence', 'Focal']
    const meds = ['Levetiracetam 500mg', 'Valproate 250mg', 'Carbamazepine 200mg']
    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-violet-50 text-violet-600 rounded-lg"><Zap size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Seizure Log</h3>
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
                            <span className="text-[10px] font-bold text-violet-600">{types[i]}</span>
                        </div>
                        <div className="text-xs text-gray-500">Duration: {(i + 1) * 45}s • Current: {meds[i]}</div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
