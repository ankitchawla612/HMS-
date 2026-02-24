import { AlertOctagon, Zap, Clock } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors, getTriageEntries } from "@/lib/data/seed-helpers"

export function TriageQueueWidget() {
    const allEntries = getTriageEntries()
    const entries = allEntries.filter((t: any) => t.status === 'pending' || t.status === 'reviewing').slice(0, 5)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-red-50 text-red-600 rounded-lg"><AlertOctagon size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Triage Queue</h3>
                </div>
                <span className="text-xs font-bold bg-red-100 text-red-700 px-2 py-1 rounded-full">{entries.length} Waiting</span>
            </div>
            <div className="space-y-3">
                {entries.map((e: any, i: number) => (
                    <Link
                        href={routes.emergency()}
                        key={i}
                        className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div className="flex items-center gap-3">
                            <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${e.priority === 'CRITICAL' ? 'bg-red-500 text-white' : e.priority === 'HIGH' ? 'bg-orange-100 text-orange-700' : e.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>{e.priority}</span>
                            <div>
                                <div className="font-bold text-sm text-[#2D2D2D]">{e.patient}</div>
                                <div className="text-xs text-gray-500">{e.symptoms[0]}</div>
                            </div>
                        </div>
                        <span className="text-xs text-gray-500">{e.time}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function TraumaBayWidget() {
    const patients = getDeptPatients('emergency', 3)
    const doctors = getDeptDoctors('emergency', 3)
    const mechanisms = ['MVA', 'Fall from Height', 'Penetrating Trauma']

    return (
        <div className="bg-red-50 p-6 rounded-[24px] border border-red-100 shadow-sm h-full relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10"><Zap size={100} className="text-red-500" /></div>
            <div className="relative z-10">
                <h3 className="font-bold text-red-800 mb-4 flex items-center gap-2"><Zap size={18} /> Trauma Bays</h3>
                <div className="space-y-2">
                    {patients.map((p, i) => (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="block bg-white/60 p-3 rounded-xl border border-red-100 backdrop-blur-sm hover:bg-white/80 transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between items-start">
                                <div>
                                    <div className="text-[10px] font-black text-red-600 uppercase">Bay {i + 1}</div>
                                    <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                                    <p className="text-xs text-red-700 mt-0.5">{mechanisms[i]}</p>
                                </div>
                                <div className="text-right">
                                    <span className="font-black text-red-600">GCS {p.age % 5 + 10}</span>
                                    <p className="text-[10px] text-gray-600">{doctors[i % doctors.length]?.name}</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            </div>
        </div>
    )
}

export function FastTrackWidget() {
    const patients = getDeptPatients('emergency', 5)
    const complaints = ['Laceration', 'Sprain', 'UTI Symptoms', 'Allergic Reaction', 'Minor Burns']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><Clock size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Fast Track</h3>
                </div>
                <span className="text-xs font-bold bg-orange-100 text-orange-700 px-2 py-1 rounded-full">{patients.length} Patients</span>
            </div>
            <div className="space-y-2">
                {patients.map((p, i) => (
                    <Link
                        href={routes.patientChart(p.id)}
                        key={i}
                        className="flex items-center justify-between p-2 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
                    >
                        <div>
                            <div className="font-bold text-sm text-[#2D2D2D]">{p.name}</div>
                            <div className="text-xs text-gray-500">{complaints[i]}</div>
                        </div>
                        <span className="text-xs text-orange-600 font-bold">{i * 8 + 12}m wait</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}
