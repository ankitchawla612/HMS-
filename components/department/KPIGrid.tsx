import { KPIConfig } from "@/lib/department-config";
import { Activity, TrendingUp, TrendingDown, Users, Clock, Zap, HeartPulse, Baby, Syringe, Scissors, AlertTriangle, BedDouble, Timer } from "lucide-react";
import { cn } from "@/lib/utils";

// Icon Map
const iconMap: Record<string, any> = {
    Activity, TrendingUp, Users, Clock, Zap, HeartPulse, Baby, Syringe, Scissors, AlertTriangle, BedDouble, Timer
};

export function KPIGrid({ kpis }: { kpis: KPIConfig[] }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {kpis.map((kpi, i) => {
                const Icon = iconMap[kpi.iconName] || Activity;
                const isCritical = kpi.value === '100%' || (kpi.trend === 'down' && kpi.value.includes('%'));
                const isAtCapacity = kpi.value === '100%';

                return (
                    <div key={i} className={cn(
                        "bg-white p-6 rounded-[32px] border shadow-[0_4px_24px_rgba(0,0,0,0.02)] group hover:shadow-md transition-all",
                        isAtCapacity
                            ? "border-[#E57373]/40 ring-2 ring-[#E57373]/10 animate-pulse-subtle"
                            : isCritical
                                ? "border-[#FFCDA2]/40"
                                : "border-[#B8A99A]/10"
                    )}>
                        <div className="flex items-center justify-between mb-4">
                            <div className={cn(
                                "p-3 rounded-2xl border",
                                isAtCapacity
                                    ? "bg-[#E57373]/5 border-[#E57373]/10"
                                    : "bg-[#FDFCFB] border-[#B8A99A]/5"
                            )}>
                                <Icon size={22} className={isAtCapacity ? "text-[#E57373]" : "text-[#2D2D2D]"} />
                            </div>
                            {kpi.trend && (
                                <div className={cn(
                                    "flex items-center gap-1 text-[10px] font-bold px-2 py-1 rounded-full uppercase",
                                    kpi.trend === 'up' ? "text-[#7FB685] bg-[#7FB685]/10" :
                                        kpi.trend === 'down' ? "text-[#E57373] bg-[#E57373]/10" : "text-[#B8A99A] bg-[#B8A99A]/10"
                                )}>
                                    {kpi.trend === 'up' ? <TrendingUp size={10} /> : kpi.trend === 'down' ? <TrendingDown size={10} /> : null}
                                    <span>{kpi.trend}</span>
                                </div>
                            )}
                        </div>
                        <h4 className="text-[10px] font-black text-[#8A7A6A] tracking-widest mb-1">{kpi.label}</h4>
                        <p className={cn(
                            "text-2xl font-serif font-black",
                            isAtCapacity ? "text-[#E57373]" : "text-[#2D2D2D]"
                        )}>{kpi.value}</p>
                        {kpi.subtext && <p className="text-[10px] text-[#8A7A6A] mt-1 font-medium">{kpi.subtext}</p>}
                    </div>
                )
            })}
        </div>
    );
}
