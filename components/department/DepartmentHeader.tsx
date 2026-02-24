"use client"

import { LucideIcon, Stethoscope, HeartPulse, Brain, Baby, Bone } from "lucide-react";
import { DepartmentConfig } from "@/lib/department-config";
import { Search, Plus } from "lucide-react";
import { toast } from "sonner";

// Helper to map theme to colors
const getThemeColor = (theme: string) => {
    switch (theme) {
        case 'critical': return 'text-red-500 bg-red-50';
        case 'women-child': return 'text-[#FF9B85] bg-[#FF9B85]/10';
        case 'surgical': return 'text-blue-500 bg-blue-50';
        default: return 'text-[#2D2D2D] bg-[#2D2D2D]/5';
    }
};

const getThemeIcon = (theme: string) => {
    switch (theme) {
        case 'critical': return HeartPulse;
        case 'women-child': return Baby;
        case 'surgical': return Bone;
        default: return Stethoscope;
    }
};

export function DepartmentHeader({ config }: { config: DepartmentConfig }) {
    const Icon = getThemeIcon(config.theme);
    const themeClass = getThemeColor(config.theme);

    return (
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
            <div>
                <div className="flex items-center gap-3 mb-1">
                    <div className={`p-2 rounded-lg ${themeClass}`}>
                        <Icon size={20} />
                    </div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">{config.title}</h1>
                </div>
                <p className="text-sm text-[#8A7A6A] font-medium tracking-wide">{config.serviceLine}</p>
            </div>

            <div className="flex items-center gap-3">
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8A7A6A]" />
                    <input
                        type="text"
                        placeholder="Search records..."
                        className="h-12 bg-white border border-[#B8A99A]/10 rounded-2xl pl-11 pr-4 text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                    />
                </div>
                <button
                    onClick={() => toast.info('New Entry', { description: `Create a new record in ${config.title}` })}
                    className="h-12 px-6 bg-[#2D2D2D] text-white rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95"
                >
                    <Plus size={18} />
                    <span className="text-sm font-bold text-nowrap">Add to Queue</span>
                </button>
            </div>
        </header>
    );
}
