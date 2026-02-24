import { Eye, TrendingUp, TrendingDown } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients, getDeptDoctors } from "@/lib/data/seed-helpers"

export function OphthoSurgeryQueueWidget() {
    const patients = getDeptPatients('ophthalmology', 4)
    const doctors = getDeptDoctors('ophthalmology', 2)
    const procedures = ['Cataract - Phaco', 'Retinal Detachment Repair', 'Glaucoma Trabeculectomy', 'LASIK']
    const eyes = ['Left', 'Right', 'Left', 'Both']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Eye size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Surgery Queue</h3>
                </div>
                <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{patients.length} Cases</span>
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
                            <div className="text-xs text-gray-500">{procedures[i]} ({eyes[i]} eye)</div>
                        </div>
                        <div className="text-[10px] text-gray-500">{doctors[i % doctors.length]?.name}</div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function VisualAcuityWidget() {
    const patients = getDeptPatients('ophthalmology', 3)
    const acuities = ['20/20', '20/40', '20/100', '20/200']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Eye size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Visual Acuity</h3>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => {
                    const re = acuities[p.age % 4]
                    const le = acuities[(p.age + 1) % 4]
                    const improving = p.age % 3 !== 0
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between mb-1">
                                <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                                {improving
                                    ? <TrendingUp size={14} className="text-green-500" />
                                    : <TrendingDown size={14} className="text-red-500" />}
                            </div>
                            <div className="flex gap-4 text-xs text-gray-500">
                                <span>RE: <strong className="text-[#2D2D2D]">{re}</strong></span>
                                <span>LE: <strong className="text-[#2D2D2D]">{le}</strong></span>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
