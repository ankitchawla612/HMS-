"use client"

import { AlertTriangle, Activity, User } from "lucide-react"
import { cn } from "@/lib/utils"

export type BedStatus = "empty" | "stable" | "monitoring" | "critical" | "emergency"

export interface BedPatient {
    id: string
    full_name: string
    patient_id?: string
}

export interface WorkflowBed {
    number: number
    patient: BedPatient | null
    status: BedStatus
    currentStep?: string
    minutesOverdue?: number
}

export const BED_STATUS_CONFIG: Record<BedStatus, {
    border: string; bg: string; text: string; badge: string; initials: string
}> = {
    empty:     { border: "border-dashed border-gray-200",    bg: "bg-gray-50/50",   text: "text-gray-400",   badge: "bg-gray-100 text-gray-500",   initials: "bg-gray-200" },
    stable:    { border: "border-green-300",                  bg: "bg-green-50",     text: "text-green-900",  badge: "bg-green-100 text-green-700", initials: "bg-green-200" },
    monitoring:{ border: "border-amber-300",                  bg: "bg-amber-50",     text: "text-amber-900",  badge: "bg-amber-100 text-amber-700", initials: "bg-amber-200" },
    critical:  { border: "border-orange-400",                 bg: "bg-orange-50",    text: "text-orange-900", badge: "bg-orange-100 text-orange-700",initials: "bg-orange-200" },
    emergency: { border: "border-red-500",                    bg: "bg-red-50",       text: "text-red-900",    badge: "bg-red-100 text-red-700 animate-pulse",    initials: "bg-red-200" },
}

function getInitials(name: string) {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
}

interface BedCardProps {
    bed: WorkflowBed
    selected: boolean
    onClick: () => void
}

export function BedCard({ bed, selected, onClick }: BedCardProps) {
    const cfg = BED_STATUS_CONFIG[bed.status]
    const isAlert = bed.status === "critical" || bed.status === "emergency"

    return (
        <button
            onClick={onClick}
            className={cn(
                "relative w-full aspect-square rounded-2xl border-2 p-2 flex flex-col items-center justify-center gap-1 transition-all",
                cfg.border, cfg.bg,
                selected ? "ring-2 ring-blue-500 ring-offset-1 shadow-md" : "hover:shadow-sm hover:ring-1 hover:ring-blue-200"
            )}
        >
            {/* Bed number */}
            <span className={cn("absolute top-1.5 left-2 text-[10px] font-bold opacity-60", cfg.text)}>
                B{bed.number}
            </span>

            {/* Alert icon */}
            {isAlert && (
                <span className="absolute top-1.5 right-1.5">
                    <AlertTriangle className={cn(
                        "w-3 h-3",
                        bed.status === "emergency" ? "text-red-500 animate-pulse" : "text-orange-500"
                    )} />
                </span>
            )}

            {bed.patient ? (
                <>
                    <div className={cn("w-8 h-8 rounded-full flex items-center justify-center", cfg.initials)}>
                        <span className={cn("text-[11px] font-bold", cfg.text)}>
                            {getInitials(bed.patient.full_name)}
                        </span>
                    </div>
                    <p className={cn("text-[10px] font-semibold leading-tight text-center truncate w-full px-1", cfg.text)}>
                        {bed.patient.full_name.split(" ")[0]}
                    </p>
                    {bed.currentStep && (
                        <p className="text-[9px] text-gray-400 truncate w-full text-center px-1 leading-tight">
                            {bed.currentStep}
                        </p>
                    )}
                    <span className={cn("text-[9px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-full", cfg.badge)}>
                        {bed.status}
                    </span>
                </>
            ) : (
                <>
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-gray-300" />
                    </div>
                    <p className="text-[10px] text-gray-300 font-medium">Empty</p>
                </>
            )}
        </button>
    )
}
