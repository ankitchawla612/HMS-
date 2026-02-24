import { Activity, Gauge } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients } from "@/lib/data/seed-helpers"

export function DiabetesRegistryWidget() {
    const patients = getDeptPatients('endocrinology', 3)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Activity size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Diabetes Registry</h3>
                </div>
            </div>
            <div className="space-y-3">
                {patients.map((p, i) => {
                    const hba1c = ((p.age % 5) + 7) + (p.age % 10) * 0.1
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between mb-1">
                                <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                                <span className={`text-sm font-black ${hba1c > 9 ? 'text-red-600' : hba1c > 7 ? 'text-amber-600' : 'text-green-600'}`}>{hba1c.toFixed(1)}%</span>
                            </div>
                            <div className="text-xs text-gray-500">HbA1c • Last check: {(i + 1) * 15}d ago</div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}

export function ThyroidClinicWidget() {
    const patients = getDeptPatients('endocrinology', 4)
    const diagnoses = ['Hypothyroidism', 'Hyperthyroidism', 'Multinodular Goiter', 'Hypothyroidism']
    const doses = ['75mcg Levothyroxine', '10mg Methimazole', 'Monitoring Only', '100mcg Levothyroxine']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Activity size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Thyroid Clinic</h3>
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
                            <div className="text-xs text-gray-500">{diagnoses[i]} • {doses[i]}</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs font-bold text-[#2D2D2D]">TSH {((p.age % 8) + 1) + (p.age % 10) * 0.1}</div>
                            <div className="text-[10px] text-gray-500">mIU/L</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function InsulinPumpWidget() {
    const patients = getDeptPatients('endocrinology', 3)
    const pumps = ['Medtronic 780G', 'Omnipod 5', 'Tandem t:slim X2']

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-amber-50 text-amber-600 rounded-lg"><Gauge size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Insulin Pumps</h3>
            </div>
            <div className="space-y-4">
                {patients.map((p, i) => {
                    const reservoir = 40 + (p.age % 50)
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="block hover:bg-gray-50 p-2 rounded-xl transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between text-xs mb-1">
                                <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                                <span className="text-gray-500">{pumps[i]}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                                    <div className={`h-full rounded-full ${reservoir > 30 ? 'bg-amber-400' : 'bg-red-400'}`} style={{ width: `${reservoir}%` }} />
                                </div>
                                <span className="text-[10px] font-bold text-gray-500">{reservoir}%</span>
                            </div>
                            <div className="text-[10px] text-gray-500 mt-0.5">Basal: {((p.age % 10 + 5) * 0.1).toFixed(1)} u/h</div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}
