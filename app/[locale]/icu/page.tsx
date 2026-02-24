"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { DepartmentConfig } from "@/lib/department-config"
import {
    Activity,
    Wind,
    Zap,
    Search,
    ChevronRight,
    TrendingUp,
    AlertCircle,
    UserCircle2,
    CheckCircle2,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"
import { BedOccupancyMap } from "@/components/admission/BedOccupancyMap"

export default function ICUPage() {
    const [config, setConfig] = useState<DepartmentConfig | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedBlock, setSelectedBlock] = useState("A")

    useEffect(() => {
        async function fetchConfig() {
            try {
                const { data, error } = await supabase
                    .from('departments')
                    .select('*')
                    .eq('id', 'icu')
                    .single();

                if (error) throw error;

                const d: any = data;
                setConfig({
                    id: d.id,
                    title: d.title,
                    serviceLine: d.service_line,
                    theme: d.theme as any,
                    kpis: d.kpis as any,
                    mainView: d.main_view as any,
                    widgets: d.widgets as any
                });
            } catch (err: any) {
                console.error("Error fetching ICU config:", err);
                setError(err.message);
            } finally {
                setIsLoading(false);
            }
        }
        fetchConfig();
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFCFB]">
                <Loader2 className="animate-spin text-[#7FB685]" size={40} />
            </div>
        );
    }

    if (error || !config) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFCFB]">
                <div className="text-center p-8 bg-white rounded-3xl border border-red-100 shadow-xl">
                    <p className="text-red-500 font-bold mb-2">ICU Surveillance Offline</p>
                    <p className="text-[#B8A99A] text-sm">{error || "Record not found"}</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                <div>
                    <div className="flex items-center gap-3 mb-1">
                        <div className="p-2 bg-[#7FB685]/10 rounded-lg text-[#7FB685]">
                            <Activity size={20} />
                        </div>
                        <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">{config.title}</h1>
                    </div>
                    <p className="text-sm text-[#B8A99A] font-medium tracking-wide uppercase">{config.serviceLine} • Live</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B8A99A]" />
                        <input
                            type="text"
                            placeholder="Find Bed or Unit..."
                            className="h-12 bg-white border border-[#B8A99A]/10 rounded-2xl pl-11 pr-4 text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                        />
                    </div>
                    <button className="h-12 px-6 bg-[#2D2D2D] text-white rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95">
                        <UserCircle2 size={18} />
                        <span className="text-sm font-bold text-nowrap">Step-Down List</span>
                    </button>
                </div>
            </header>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
                {config.kpis.map((kpi, i) => {
                    const colors = [
                        { color: "text-[#2D2D2D]", bg: "bg-[#2D2D2D]/5" },
                        { color: "text-blue-500", bg: "bg-blue-50" },
                        { color: "text-[#7FB685]", bg: "bg-[#7FB685]/10" },
                        { color: "text-[#FF9B85]", bg: "bg-[#FF9B85]/10" },
                    ];
                    const { color, bg } = colors[i % colors.length];

                    return (
                        <div key={i} className="bg-white p-6 rounded-[32px] border border-[#B8A99A]/10 shadow-sm group hover:shadow-md transition-all">
                            <div className="flex items-center justify-between mb-4">
                                <div className={cn("p-3 rounded-2xl", bg)}>
                                    <Activity size={22} className={color} />
                                </div>
                                <Activity size={16} className="text-[#B8A99A]/30" />
                            </div>
                            <h4 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">{kpi.label}</h4>
                            <p className="text-xl font-serif font-black text-[#2D2D2D]">{kpi.value}</p>
                            <p className="text-[10px] text-[#B8A99A] mt-1 font-medium">{kpi.subtext}</p>
                        </div>
                    );
                })}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main ICU Board */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[40px] border border-[#B8A99A]/10 shadow-sm overflow-hidden min-h-[600px] flex flex-col">
                        <BedOccupancyMap />
                    </div>
                </div>

                {/* Logistics & Alerts Sidebar */}
                <div className="space-y-8">
                    {/* Render first widget if exists */}
                    {config.widgets[0] && (
                        <div className="bg-white rounded-[40px] p-8 border border-[#B8A99A]/10 shadow-sm">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-lg font-serif font-bold text-[#2D2D2D]">{config.widgets[0].title}</h3>
                                <ChevronRight size={18} className="text-[#B8A99A]" />
                            </div>

                            <div className="space-y-4">
                                {config.widgets[0].items?.map((item: any, i: number) => (
                                    <div key={i} className="p-4 bg-[#FDFCFB] rounded-2xl border border-[#B8A99A]/10">
                                        <div className="flex items-center justify-between mb-2">
                                            <span className="text-xs font-bold text-[#2D2D2D]">{item.label}</span>
                                            <span className="text-[10px] text-[#B8A99A] font-black">{item.value}</span>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className={cn("h-1.5 w-1.5 rounded-full", item.status === 'critical' ? 'bg-red-500' : 'bg-[#FF9B85]')} />
                                                <span className="text-[10px] font-bold text-[#B8A99A] uppercase tracking-widest">Protocol Check</span>
                                            </div>
                                            <span className={cn(
                                                "text-[9px] font-black px-2 py-0.5 rounded-full uppercase",
                                                item.status === 'good' ? 'bg-[#7FB685]/10 text-[#7FB685]' : 'bg-orange-50 text-orange-600'
                                            )}>{item.status}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* VAP / Infection Alert - Kept as constant high-impact UI */}
                    <div className="bg-red-500 rounded-[40px] p-8 text-white relative overflow-hidden">
                        <AlertCircle className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10" />
                        <div className="relative z-10">
                            <div className="flex items-center gap-3 mb-4">
                                <AlertCircle size={20} />
                                <h4 className="text-sm font-black uppercase tracking-widest">Protocol Breach</h4>
                            </div>
                            <p className="text-xl font-serif font-medium leading-tight mb-6">VAP Bundle missed for <br /><span className="font-black underline">Bed 12</span></p>
                            <button className="w-full py-3 bg-white text-red-500 rounded-xl text-xs font-bold hover:bg-white/90 transition-all shadow-lg shadow-red-900/10">
                                Verify Completion
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
