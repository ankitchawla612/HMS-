"use client"

import { Clock, User, AlertCircle, Inbox } from "lucide-react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { cn } from "@/lib/utils"
import { useScopedData } from "@/hooks/useScopedData"
import { useRealtimeSubscription } from "@/hooks/useRealtimeSubscription"

export function TriageFeed() {
    const { scopedTriage, refresh } = useScopedData();

    // Subscribe to realtime updates for triage entries
    useRealtimeSubscription(() => {
        // console.log("Realtime triage update")
        refresh()
    })

    // Use top 5 from real data
    const triageEscalations = scopedTriage.slice(0, 5);

    return (
        <div className="rounded-2xl border border-[#B8A99A]/10 bg-white shadow-[0_4px_24px_rgba(0,0,0,0.02)] p-6 overflow-hidden">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h2 className="text-xl font-bold tracking-tight text-[#2D2D2D]">Live Triage Inbox</h2>
                    <p className="text-sm text-[#8A7A6A]">Incoming clinical intakes from patient mobile app</p>
                </div>
                <div className="flex items-center gap-2 rounded-full bg-[#FFF8F0] px-3 py-1 border border-[#FFCDA2]/20">
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#FF9B85] opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF9B85]"></span>
                    </span>
                    <span className="text-[10px] font-bold text-[#2D2D2D] uppercase tracking-wider">{triageEscalations.length} New Intakes</span>
                </div>
            </div>

            <div className="space-y-4">
                {triageEscalations.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center">
                        <div className="h-16 w-16 rounded-2xl bg-[#FFCDA2]/10 flex items-center justify-center mb-4">
                            <Inbox className="h-8 w-8 text-[#FFCDA2]" />
                        </div>
                        <p className="text-sm font-bold text-[#2D2D2D] mb-1">Inbox clear</p>
                        <p className="text-xs text-[#8A7A6A]">No new triage entries at this time.</p>
                    </div>
                ) : (
                    triageEscalations.map((item) => (
                        <div
                            key={item.id}
                            className="group relative rounded-xl border border-border bg-[#FDFCFB] p-4 transition-all hover:shadow-md hover:border-[#FFCDA2]/40"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex gap-4">
                                    <div className={cn(
                                        "flex h-12 w-12 items-center justify-center rounded-xl",
                                        item.priority === "CRITICAL" ? "bg-[#E57373]/10 text-[#E57373]" : "bg-[#FFCDA2]/10 text-[#2D2D2D]"
                                    )}>
                                        <User className="h-6 w-6" />
                                    </div>
                                    <div className="space-y-1 min-w-0 flex-1">
                                        <h4 className="font-serif text-lg font-bold text-[#2D2D2D] truncate">{item.patient}</h4>
                                        <div className="flex items-center gap-2 text-xs text-[#8A7A6A] truncate">
                                            <span>Age {item.age}</span>
                                            <span>•</span>
                                            <span>ID: {item.id}</span>
                                        </div>
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {item.symptoms.map((s: string) => (
                                                <span key={s} className="rounded-md bg-[#FFF8F0] px-2 py-0.5 text-[10px] font-medium text-[#2D2D2D] border border-[#FFCDA2]/10">
                                                    {s}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <div className="text-right space-y-2">
                                    <div className={cn(
                                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider shrink-0",
                                        item.priority === "CRITICAL" ? "bg-[#E57373] text-white shadow-sm" : "bg-[#FFF8F0] text-[#2D2D2D] border border-[#FFCDA2]/20"
                                    )}>
                                        {item.priority === "CRITICAL" && <AlertCircle className="h-3 w-3" />}
                                        {item.priority}
                                    </div>
                                    <p className="text-xs text-[#8A7A6A] flex items-center justify-end gap-1">
                                        <Clock className="h-3 w-3" />
                                        {item.time}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <Link href={routes.emergency()} className="block mt-6 w-full">
                <button className="w-full rounded-xl bg-[#2D2D2D] py-3 text-sm font-bold text-[#FDFCFB] transition-colors hover:bg-[#1A1A1A]">
                    Open Command Center
                </button>
            </Link>
        </div>
    )
}

