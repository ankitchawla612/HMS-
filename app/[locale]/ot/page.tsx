"use client"

import { useState, useEffect } from "react"
import { supabase } from "@/lib/supabase"
import { DepartmentConfig } from "@/lib/department-config"
import { SurgeryChecklistModal } from "@/components/ot/SurgeryChecklistModal"
import { SurgerySchedulerModal } from "@/components/ot/SurgerySchedulerModal"
import { AnesthesiaLogModal } from "@/components/ot/AnesthesiaLogModal"
import {
    Scissors,
    Clock,
    Calendar,
    Activity,
    Search,
    ChevronRight,
    TrendingUp,
    AlertCircle,
    RotateCw,
    ShieldCheck,
    Loader2
} from "lucide-react"
import { cn } from "@/lib/utils"

export default function OTPage() {
    const [config, setConfig] = useState<DepartmentConfig | null>(null);
    const [rooms, setRooms] = useState<any[]>([]);
    const [surgeries, setSurgeries] = useState<any[]>([]);
    const [supplies, setSupplies] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Modal state
    const [selectedSurgeryId, setSelectedSurgeryId] = useState<string | null>(null);
    const [isChecklistOpen, setIsChecklistOpen] = useState(false);
    const [isSchedulerOpen, setIsSchedulerOpen] = useState(false);
    const [isAnesthesiaLogOpen, setIsAnesthesiaLogOpen] = useState(false);

    const fetchData = async () => {
        try {
            // 1. Fetch Department Info
            const { data: deptData, error: deptError } = await supabase
                .from('departments')
                .select('*')
                .eq('id', 'ot')
                .single();

            if (deptError) throw deptError;

            // 2. Fetch Live Rooms
            const { data: roomsData } = await supabase
                .from('operating_theater_rooms')
                .select('*')
                .order('name');

            // 3. Fetch Live Surgeries (Joined with Patient and Doctor)
            const { data: surgeriesData } = await supabase
                .from('surgeries')
                .select('*, patients(full_name), surgeon:doctors!surgeries_surgeon_id_fkey(name)')
                .eq('status', 'In-Progress');

            // 4. Fetch Sterile Supplies
            const { data: suppliesData } = await supabase
                .from('sterile_supplies')
                .select('*')
                .order('kit_name');

            setRooms(roomsData || []);
            setSurgeries(surgeriesData || []);
            setSupplies(suppliesData || []);

            const d: any = deptData;
            setConfig({
                id: d.id,
                title: d.title,
                serviceLine: d.service_line,
                theme: d.theme as any,
                kpis: d.kpis as any,
                mainView: {
                    ...d.main_view,
                    data: ((surgeriesData as any[]) || []).map((s: any) => ({
                        surgeryId: s.id,
                        id: s.room_id ? ((roomsData as any[])?.find(r => r.id === s.room_id)?.name.split(' ').pop()) : '?',
                        procedure: s.procedure_name,
                        patient: s.patients?.full_name,
                        status: s.status,
                        staff: s.surgeon?.name
                    }))
                },
                widgets: [
                    {
                        type: 'list',
                        title: 'Sterile Supply Readiness',
                        items: ((suppliesData as any[]) || []).map((item: any) => ({
                            label: item.kit_name,
                            value: item.status,
                            status: item.status === 'Sterile' ? 'good' : 'warning'
                        }))
                    }
                ]
            });
        } catch (err: any) {
            console.error("Error fetching OT data:", err);
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    }

    useEffect(() => {
        fetchData();
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFCFB]">
                <Loader2 className="animate-spin text-[#2D2D2D]" size={40} />
            </div>
        );
    }

    if (error || !config) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#FDFCFB]">
                <div className="text-center p-8 bg-white rounded-3xl border border-red-100 shadow-xl">
                    <p className="text-red-500 font-bold mb-2">OT Control Suite Offline</p>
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
                        <div className="p-2 bg-[#2D2D2D]/5 rounded-lg text-[#2D2D2D]">
                            <Scissors size={20} />
                        </div>
                        <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">{config.title}</h1>
                    </div>
                    <p className="text-sm text-[#B8A99A] font-medium tracking-wide uppercase">{config.serviceLine} • Live Data</p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="relative group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#B8A99A]" />
                        <input
                            type="text"
                            placeholder="Find Surgeon or Case..."
                            className="h-12 bg-white border border-[#B8A99A]/10 rounded-2xl pl-11 pr-4 text-sm w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#FFCDA2]"
                        />
                    </div>
                    <button
                        onClick={() => setIsSchedulerOpen(true)}
                        className="h-12 px-6 bg-[#2D2D2D] text-white rounded-2xl flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95"
                    >
                        <Calendar size={18} />
                        <span className="text-sm font-bold text-nowrap">Schedule Surgery</span>
                    </button>
                </div>
            </header>

            {/* Performance KPIs */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
                {config.kpis.map((kpi, i) => (
                    <div key={i} className="bg-white p-6 rounded-[32px] border border-[#B8A99A]/10 shadow-sm flex items-center gap-6 group hover:shadow-md transition-all">
                        <div className={cn("p-4 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/5")}>
                            <Activity size={24} className="text-[#FF9B85]" />
                        </div>
                        <div>
                            <h4 className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">{kpi.label}</h4>
                            <div className="flex items-baseline gap-2">
                                <p className="text-2xl font-serif font-black text-[#2D2D2D]">{kpi.value}</p>
                                <span className="text-[10px] text-[#B8A99A] font-bold">{kpi.subtext}</span>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* OT Live Board */}
                <div className="lg:col-span-2 space-y-6">
                    <div className="bg-white rounded-[40px] border border-[#B8A99A]/10 shadow-sm overflow-hidden">
                        <div className="p-8 border-b border-[#B8A99A]/10 flex items-center justify-between bg-[#FDFCFB]/50">
                            <div>
                                <h3 className="text-xl font-serif font-bold text-[#2D2D2D]">Active Surgeries</h3>
                                <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest mt-1">Real-time Kognith Engine</p>
                            </div>
                            <Activity size={20} className="text-[#7FB685] animate-pulse" />
                        </div>

                        <div className="divide-y divide-[#B8A99A]/5">
                            {config.mainView.data.length > 0 ? (
                                config.mainView.data.map((ot: any, i: number) => (
                                    <div
                                        key={i}
                                        onClick={() => {
                                            if (ot.surgeryId) {
                                                setSelectedSurgeryId(ot.surgeryId);
                                                setIsChecklistOpen(true);
                                            }
                                        }}
                                        className="p-8 hover:bg-[#FFF8F0]/30 transition-all cursor-pointer group"
                                    >
                                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                                            <div className="flex items-center gap-6 min-w-[240px]">
                                                <div className="h-16 w-16 shrink-0 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/10 flex flex-col items-center justify-center">
                                                    <span className="text-[10px] font-black text-[#B8A99A] uppercase">UNIT</span>
                                                    <span className="text-xl font-serif font-black text-[#2D2D2D]">{ot.id}</span>
                                                </div>
                                                <div>
                                                    <h4 className="text-lg font-bold text-[#2D2D2D] group-hover:text-[#FF9B85] transition-colors">{ot.procedure}</h4>
                                                    <p className="text-xs text-[#B8A99A] font-medium uppercase tracking-widest">{ot.patient}</p>
                                                </div>
                                            </div>

                                            <div className="flex flex-1 items-center gap-8">
                                                <div className="flex-1 space-y-2">
                                                    <div className="flex items-center justify-between text-[10px] font-black text-[#B8A99A] uppercase tracking-widest">
                                                        <span>{ot.status}</span>
                                                        <span className="text-[#2D2D2D]">{ot.staff}</span>
                                                    </div>
                                                    <div className="h-2 w-full bg-[#B8A99A]/10 rounded-full overflow-hidden">
                                                        <div
                                                            className={cn(
                                                                "h-full rounded-full bg-[#7FB685] transition-all duration-1000"
                                                            )}
                                                            style={{ width: "65%" }}
                                                        />
                                                    </div>
                                                </div>
                                                <div className="flex flex-col items-center gap-2">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            if (ot.surgeryId) {
                                                                setSelectedSurgeryId(ot.surgeryId);
                                                                setIsAnesthesiaLogOpen(true);
                                                            }
                                                        }}
                                                        className="h-8 px-4 bg-[#F5F2F0] hover:bg-[#E2D9D0] text-[#2D2D2D] rounded-lg text-[10px] font-bold transition-all flex items-center gap-1"
                                                    >
                                                        <Activity size={12} />
                                                        LOG
                                                    </button>
                                                    <div className="flex flex-col items-center gap-1">
                                                        <div className="h-8 w-8 rounded-full bg-[#7FB685]/10 text-[#7FB685] flex items-center justify-center">
                                                            <RotateCw size={14} className="animate-spin-slow" />
                                                        </div>
                                                        <span className="text-[8px] font-black text-[#B8A99A] uppercase">Live</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="p-12 text-center">
                                    <p className="text-[#B8A99A] font-serif italic">No surgeries currently in progress.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Readiness & Actions Sidebar */}
                <div className="space-y-8">
                    {/* Implant Readiness Card */}
                    {config.widgets[0] && (
                        <div className="bg-[#2D2D2D] rounded-[40px] p-8 text-white shadow-xl">
                            <div className="flex items-center gap-3 mb-6">
                                <ShieldCheck className="text-[#7FB685]" size={20} />
                                <h3 className="text-lg font-serif font-bold">{config.widgets[0].title}</h3>
                            </div>
                            <div className="space-y-4">
                                {config.widgets[0].items?.map((ready: any, i: number) => (
                                    <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-white/5 border border-white/10">
                                        <div>
                                            <p className="text-xs font-bold">{ready.label}</p>
                                            <p className="text-[9px] text-white/40 uppercase font-black">{ready.value}</p>
                                        </div>
                                        <span className={cn(
                                            "text-[10px] font-black uppercase tracking-widest",
                                            ready.status === 'good' ? 'text-[#7FB685]' : 'text-orange-400'
                                        )}>{ready.status}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Quick Actions */}
                    <div className="bg-white rounded-[40px] p-8 border border-[#B8A99A]/10 shadow-sm">
                        <h3 className="text-lg font-serif font-bold text-[#2D2D2D] mb-6">Critical Actions</h3>
                        <div className="space-y-3">
                            <button className="w-full h-14 bg-[#FF9B85] text-white rounded-2xl flex items-center justify-between px-6 hover:bg-[#E57373] transition-all shadow-lg active:scale-95">
                                <span className="text-sm font-bold">New Emergency Case</span>
                                <AlertCircle size={18} />
                            </button>
                            <button
                                onClick={() => {
                                    if (surgeries.length > 0) {
                                        setSelectedSurgeryId(surgeries[0].id);
                                        setIsChecklistOpen(true);
                                    }
                                }}
                                className="w-full h-14 bg-[#FDFCFB] text-[#2D2D2D] border border-[#B8A99A]/20 rounded-2xl flex items-center justify-between px-6 hover:bg-[#FFF8F0] transition-all active:scale-95"
                            >
                                <span className="text-sm font-bold">WHO Safety Checklist</span>
                                <ShieldCheck size={18} />
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Checklist Modal */}
            <SurgeryChecklistModal
                surgeryId={selectedSurgeryId}
                isOpen={isChecklistOpen}
                onClose={() => setIsChecklistOpen(false)}
            />

            {/* Scheduler Modal */}
            <SurgerySchedulerModal
                isOpen={isSchedulerOpen}
                onClose={() => setIsSchedulerOpen(false)}
                onScheduled={() => fetchData()}
            />

            {/* Anesthesia Log Modal */}
            <AnesthesiaLogModal
                surgeryId={selectedSurgeryId}
                isOpen={isAnesthesiaLogOpen}
                onClose={() => setIsAnesthesiaLogOpen(false)}
            />
        </div>
    )
}
