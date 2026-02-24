"use client"

import { Calendar, BedSingle, CheckCircle2, FlaskConical, ArrowUpRight, ArrowDownRight } from "lucide-react"
import { cn } from "@/lib/utils"
import { useScopedData } from "@/hooks/useScopedData"
import Link from "next/link"

export function StatsGrid() {
    const { scopedAppointments, scopedPatients, scopedLabs, isLoading } = useScopedData();

    // Calculate dynamic stats
    // 1. Today's Appointments
    // Assuming date is ISO string YYYY-MM-DD
    const today = new Date().toISOString().split('T')[0];
    const todayAppointmentsCount = scopedAppointments.filter(a => a.date === today).length;

    // 2. Patients Admitted
    // Assuming status 'Inpatient' or 'Admitted'
    const admittedCount = scopedPatients.filter(p => p.type === 'Inpatient').length;

    // 3. Available Beds
    // Total beds hardcoded or fetched? Let's assume total 150 for demo.
    const TOTAL_BEDS = 150;
    const availableBeds = Math.max(0, TOTAL_BEDS - admittedCount);

    // 4. Pending Lab Results
    const pendingLabsCount = scopedLabs.filter(l => l.status === 'Pending' || l.status === 'Processing').length;

    const stats = [
        {
            name: "Today's Appointments",
            value: isLoading ? "..." : String(todayAppointmentsCount),
            trend: "+12.5%",
            trendUp: true,
            icon: Calendar,
            href: "/opd",
        },
        {
            name: "Patients Admitted",
            value: isLoading ? "..." : String(admittedCount),
            trend: "+4.2%",
            trendUp: true,
            icon: BedSingle,
            href: "/ipd",
        },
        {
            name: "Available Beds",
            value: isLoading ? "..." : String(availableBeds),
            trend: "-2.1%",
            trendUp: false,
            icon: CheckCircle2,
            href: "/ipd",
        },
        {
            name: "Pending Lab Results",
            value: isLoading ? "..." : String(pendingLabsCount),
            trend: "+8.4%",
            trendUp: true,
            icon: FlaskConical,
            href: "/lab",
        }
    ]

    return (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
                <Link
                    key={stat.name}
                    href={stat.href}
                    className="group relative rounded-[20px] border border-[#B8A99A]/10 bg-[#FDFCFB] p-6 shadow-[0_4px_20px_rgba(0,0,0,0.04)] transition-all hover:shadow-lg hover:border-[#FFCDA2]/30 cursor-pointer block"
                >
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#FFCDA2]/30 text-[#2D2D2D] transition-transform group-hover:scale-110">
                            <stat.icon className="h-6 w-6" />
                        </div>
                        <div className={cn(
                            "flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full",
                            stat.trendUp ? "bg-[#7FB685]/10 text-[#7FB685]" : "bg-[#E57373]/10 text-[#FF9B85]"
                        )}>
                            {stat.trendUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                            {stat.trend}
                        </div>
                    </div>

                    <div className="space-y-1">
                        <h2 className="font-serif text-[40px] font-bold text-[#2D2D2D] leading-none">
                            {stat.value}
                        </h2>
                        <p className="text-[12px] font-bold text-[#8A7A6A] uppercase tracking-[2px] mt-2">
                            {stat.name}
                        </p>
                    </div>
                </Link>
            ))}
        </div>
    )
}
