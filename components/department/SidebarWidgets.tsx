"use client"

import { WidgetConfig } from "@/lib/department-config";
import { AlertCircle, CheckCircle2, ChevronRight, ListChecks } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function SidebarWidgets({ widgets }: { widgets: WidgetConfig[] }) {
    return (
        <div className="space-y-8">
            {widgets.map((widget, i) => (
                <div
                    key={i}
                    className={cn(
                        "rounded-[40px] p-8 transition-all shadow-sm",
                        widget.type === 'alert' ? "bg-[#2D2D2D] text-white shadow-xl" : "bg-white border border-[#B8A99A]/10"
                    )}
                >
                    <div className="flex items-center gap-3 mb-6">
                        {widget.type === 'alert' ?
                            <AlertCircle className={cn(widget.type === 'alert' ? "text-[#E57373]" : "text-[#B8A99A]")} size={20} /> :
                            <ListChecks className="text-[#B8A99A]" size={20} />
                        }
                        <h3 className={cn("text-lg font-serif font-bold", widget.type === 'alert' ? "text-white" : "text-[#2D2D2D]")}>
                            {widget.title}
                        </h3>
                    </div>

                    <div className="space-y-3">
                        {widget.items?.map((item, j) => (
                            <div
                                key={j}
                                className={cn(
                                    "flex items-center justify-between p-3 rounded-2xl transition-all cursor-pointer",
                                    widget.type === 'alert'
                                        ? "bg-white/5 border border-white/10 hover:bg-white/10"
                                        : "bg-[#FDFCFB] border border-[#B8A99A]/10 hover:bg-white hover:shadow-md"
                                )}
                            >
                                <div>
                                    <p className={cn(
                                        "text-xs font-bold",
                                        widget.type === 'alert' ? "text-white" : "text-[#2D2D2D]"
                                    )}>{item.label}</p>
                                    {item.value && (
                                        <p className={cn(
                                            "text-[10px] font-black uppercase tracking-widest mt-0.5",
                                            widget.type === 'alert' ? "text-white/40" : "text-[#B8A99A]"
                                        )}>{item.value}</p>
                                    )}
                                </div>
                                {item.status && (
                                    <div className={cn(
                                        "h-2 w-2 rounded-full",
                                        item.status === 'critical' ? "bg-[#E57373] animate-pulse" :
                                            item.status === 'warning' ? "bg-[#FFCDA2]" :
                                                item.status === 'good' ? "bg-[#7FB685]" : "bg-[#B8A99A]"
                                    )} />
                                )}
                            </div>
                        ))}
                    </div>

                    {widget.type !== 'alert' && (
                        <button
                            onClick={() => toast.info(`${widget.title}`, { description: `Viewing all ${widget.items?.length || 0} items` })}
                            className="w-full mt-6 py-3 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-2xl text-[10px] font-black text-[#B8A99A] uppercase tracking-[2px] hover:bg-white hover:text-[#2D2D2D] transition-all"
                        >
                            View All
                        </button>
                    )}
                </div>
            ))}
        </div>
    )
}
