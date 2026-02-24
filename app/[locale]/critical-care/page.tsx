"use client"

import Link from "next/link";
import { ChevronRight, HeartPulse, ShieldAlert, Activity, Scissors, Thermometer } from "lucide-react";
import { cn } from "@/lib/utils";

const CRITICAL_MODULES = [
    {
        id: "emergency",
        title: "Emergency Command",
        desc: "Casualty Triage & Patient Flow",
        href: "/emergency",
        icon: ShieldAlert,
        color: "text-red-500 bg-red-50"
    },
    {
        id: "icu",
        title: "ICU Command Center",
        desc: "High-Acuity Bed & Vent Mgmt",
        href: "/icu",
        icon: Activity,
        color: "text-blue-500 bg-blue-50"
    },
    {
        id: "ot",
        title: "Operating Theatre",
        desc: "Surgical Schedule & Turnover",
        href: "/ot",
        icon: Scissors,
        color: "text-[#2D2D2D] bg-[#2D2D2D]/5"
    },
    {
        id: "anesthesia",
        title: "Anesthesia Journey",
        desc: "Perioperative & PACU Tracking",
        href: "/anesthesia",
        icon: Thermometer,
        color: "text-[#FF9B85] bg-[#FF9B85]/10"
    }
];

export default function CriticalCareDirectory() {
    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <header className="flex items-center gap-3 mb-10">
                <div className="p-2 bg-[#2D2D2D]/5 rounded-lg text-[#2D2D2D]">
                    <HeartPulse size={20} />
                </div>
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Critical Care Directory</h1>
                    <p className="text-sm text-[#B8A99A] font-medium tracking-wide uppercase">High-Acuity & Procedural Zones</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {CRITICAL_MODULES.map((mod) => (
                    <Link
                        key={mod.id}
                        href={mod.href}
                        className="bg-white p-6 rounded-[32px] border border-[#B8A99A]/10 shadow-sm group hover:shadow-md hover:-translate-y-1 transition-all"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <div className={cn("p-3 rounded-2xl", mod.color)}>
                                <mod.icon size={22} />
                            </div>
                            <div className="h-8 w-8 rounded-full bg-[#FDFCFB] flex items-center justify-center group-hover:bg-[#FFF8F0] transition-colors">
                                <ChevronRight size={16} className="text-[#B8A99A] group-hover:text-[#2D2D2D]" />
                            </div>
                        </div>

                        <h3 className="text-xl font-serif font-bold text-[#2D2D2D] mb-1 group-hover:text-[#FF9B85] transition-colors">
                            {mod.title}
                        </h3>
                        <p className="text-xs text-[#B8A99A] font-black uppercase tracking-widest mb-6">
                            {mod.desc}
                        </p>

                        <div className="flex items-center gap-2">
                            <div className="flex -space-x-2">
                                <div className="h-6 w-6 rounded-full bg-[#E0E0E0] border-2 border-white" />
                                <div className="h-6 w-6 rounded-full bg-[#D0D0D0] border-2 border-white" />
                            </div>
                            <span className="text-[10px] font-bold text-[#2D2D2D] bg-[#2D2D2D]/5 px-2 py-1 rounded-full">
                                Enter Module
                            </span>
                        </div>
                    </Link>
                ))}
            </div>
        </div>
    )
}
