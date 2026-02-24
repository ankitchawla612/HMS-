import { Droplets, ArrowUpDown, Heart } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { getDeptPatients } from "@/lib/data/seed-helpers"

export function DialysisSessionWidget() {
    const patients = getDeptPatients('nephrology', 3)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Droplets size={18} /></div>
                    <h3 className="font-bold text-[#2D2D2D]">Dialysis Sessions</h3>
                </div>
                <span className="text-xs font-bold bg-blue-100 text-blue-700 px-2 py-1 rounded-full">{patients.length} Active</span>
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
                            <span className="text-[10px] font-black text-blue-600">M-0{i + 1}</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                            <div><span className="text-gray-500">Duration:</span> <span className="font-bold">4h</span></div>
                            <div><span className="text-gray-500">UF Goal:</span> <span className="font-bold">{p.age % 3 + 1}.5L</span></div>
                            <div><span className="text-gray-500">Qb:</span> <span className="font-bold">{p.age % 100 + 250}mL/m</span></div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}

export function FluidBalanceWidget() {
    const patients = getDeptPatients('nephrology', 3)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><ArrowUpDown size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Fluid Balance</h3>
            </div>
            <div className="space-y-4">
                {patients.map((p, i) => {
                    const intake = 1200 + p.age * 10
                    const output = 800 + p.age * 8
                    const balance = intake - output
                    const maxVal = Math.max(intake, output)
                    return (
                        <Link
                            href={routes.patientChart(p.id)}
                            key={i}
                            className="block hover:bg-gray-50 p-2 rounded-xl transition-colors cursor-pointer"
                        >
                            <div className="flex justify-between text-xs mb-1">
                                <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                                <span className={`font-bold ${balance > 0 ? 'text-blue-600' : 'text-green-600'}`}>{balance > 0 ? '+' : ''}{balance}mL</span>
                            </div>
                            <div className="flex gap-1 h-3">
                                <div className="bg-blue-200 rounded-l-full" style={{ width: `${(intake / maxVal) * 50}%` }} title={`In: ${intake}mL`} />
                                <div className="bg-green-200 rounded-r-full" style={{ width: `${(output / maxVal) * 50}%` }} title={`Out: ${output}mL`} />
                            </div>
                            <div className="flex justify-between text-[10px] text-gray-500 mt-0.5">
                                <span>In: {intake}mL</span>
                                <span>Out: {output}mL</span>
                            </div>
                        </Link>
                    )
                })}
            </div>
        </div>
    )
}

export function TransplantListWidget() {
    const patients = getDeptPatients('nephrology', 4)

    return (
        <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><Heart size={18} /></div>
                <h3 className="font-bold text-[#2D2D2D]">Transplant Waitlist</h3>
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
                            <div className="text-xs text-gray-500">{p.bloodGroup} • PRA {p.age % 80 + 10}%</div>
                        </div>
                        <div className="text-right">
                            <div className="text-xs font-bold text-[#2D2D2D]">{p.age % 24 + 6}mo</div>
                            <div className="text-[10px] text-gray-500">on waitlist</div>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
