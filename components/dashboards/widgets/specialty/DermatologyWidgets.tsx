import { Microscope, Sun } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients } from "@/lib/data/seed-helpers"

export function BiopsyQueueWidget() {
    const patients = getDeptPatients('dermatology', 4)
    const lesions = ['Pigmented Nevus', 'Basal Cell', 'Squamous Cell', 'Melanocytic']
    const sites = ['Left Forearm', 'Nose', 'Right Shoulder', 'Back']
    const pathStatuses = ['Pending', 'Reported', 'Pending', 'In Review']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Microscope size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Biopsy Queue</h3>
                </div>
                <span className="text-xs font-bold bg-amber-100 text-amber-700 px-2 py-1 rounded-full">{patients.filter((_, i) => pathStatuses[i] === 'Pending').length} Pending</span>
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
                            <div className="text-xs text-gray-500">{lesions[i]} • {sites[i]}</div>
                        </div>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase ${pathStatuses[i] === 'Reported' ? 'bg-green-100 text-green-700' : pathStatuses[i] === 'In Review' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>{pathStatuses[i]}</span>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function PhotoTherapyWidget() {
    const patients = getDeptPatients('dermatology', 3)
    const uvTypes = ['NB-UVB', 'PUVA', 'NB-UVB']
    const sessions = [18, 12, 24]
    const targets = [30, 20, 36]
    const doses = ['2.4 J/cm²', '1.8 J/cm²', '3.1 J/cm²']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Sun size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Phototherapy</h3>
            </div>
            <div className="space-y-4">
                {patients.map((p, i) => {
                    const pct = Math.round((sessions[i] / targets[i]) * 100)
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between mb-1">
                                <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                                <span className="text-[10px] font-black text-amber-600">{uvTypes[i]}</span>
                            </div>
                            <div className="text-xs text-gray-500 mb-2">Cumulative: {doses[i]} • {sessions[i]}/{targets[i]} sessions</div>
                            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                <div className="h-full bg-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
