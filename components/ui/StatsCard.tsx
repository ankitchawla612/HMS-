import { LucideIcon } from "lucide-react"

interface StatsCardProps {
    label: string
    value: string | number
    icon: LucideIcon
    color: string
    bg: string
}

export function StatsCard({ label, value, icon: Icon, color, bg }: StatsCardProps) {
    return (
        <div className="bg-white p-5 rounded-[20px] border border-[#E2D9D0] shadow-sm flex items-center gap-4">
            <div className={`h-12 w-12 rounded-xl ${bg} ${color} flex items-center justify-center`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-sm text-[#B8A99A] font-medium">{label}</p>
                <p className="text-2xl font-black text-[#2D2D2D]">{value}</p>
            </div>
        </div>
    )
}
