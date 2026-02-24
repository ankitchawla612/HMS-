"use client"

import { cn } from "@/lib/utils"
// import { BED_OCCUPANCY } from "@/lib/data/seed"
import { useScopedData } from "@/hooks/useScopedData"

export function BedOccupancyChart({
    hideTitle = false,
    size = 200,
    standalone = true
}: {
    hideTitle?: boolean,
    size?: number,
    standalone?: boolean
} = {}) {
    const { scopedPatients, isLoading } = useScopedData();

    // Calculate occupancy dynamically
    // 1. Filter Inpatients
    const inpatients = scopedPatients.filter(p => p.type === 'Inpatient');
    const totalOccupied = inpatients.length;
    const TOTAL_CAPACITY = 200; // Simulated capacity

    // 2. Group by "Department" or derive somehow?
    // Patient object doesn't really have "Department" except mapped from Doctor?
    // Or we use "Primary Diagnosis" to guess department?
    // Or we just randomly assign for demo distribution if missing?
    // `seed.ts` Patient has "roomNumber".
    // Let's group by "Ward" based on room number prefix (e.g. A, B, C).

    // Heuristic: Map room prefix or diagnosis to category
    // Emergency, Surgery, General, ICU
    const distribution = {
        'Emergency': 0,
        'Surgery': 0,
        'General': 0,
        'ICU': 0,
        'Other': 0
    };

    inpatients.forEach(p => {
        // Simple logic for demo:
        const diag = (p.primaryDiagnosis || '').toLowerCase();
        if (diag.includes('surgery') || diag.includes('fracture') || diag.includes('appendicitis')) distribution['Surgery']++;
        else if (diag.includes('cardiac') || diag.includes('stroke') || diag.includes('failure')) distribution['ICU']++;
        else if (diag.includes('trauma')) distribution['Emergency']++;
        else distribution['General']++;
    });

    const data = [
        { label: "Emergency", value: (distribution['Emergency'] / TOTAL_CAPACITY) * 100, color: "#E57373", count: distribution['Emergency'] },
        { label: "Surgery", value: (distribution['Surgery'] / TOTAL_CAPACITY) * 100, color: "#FFB74D", count: distribution['Surgery'] },
        { label: "ICU", value: (distribution['ICU'] / TOTAL_CAPACITY) * 100, color: "#F06292", count: distribution['ICU'] },
        { label: "General", value: (distribution['General'] / TOTAL_CAPACITY) * 100, color: "#4DB6AC", count: distribution['General'] },
    ].filter(d => d.value > 0);

    const occupancyRate = Math.round((totalOccupied / TOTAL_CAPACITY) * 100);

    // If no data, show empty or placeholder?
    // If loading, show loading?

    const strokeWidth = Math.max(12, Math.round(size / 8.5))
    const center = size / 2
    const radius = (size - strokeWidth) / 2
    const circumference = 2 * Math.PI * radius

    let cumulativeOffset = 0

    return (
        <div className={cn(
            "flex flex-col items-center",
            standalone && "rounded-[20px] border border-[#B8A99A]/10 bg-[#FDFCFB] shadow-[0_4px_24px_rgba(0,0,0,0.02)] h-full",
            standalone ? (hideTitle ? "p-4" : "p-8") : "p-0"
        )}>
            {standalone && !hideTitle && <h2 className="w-full font-serif text-2xl font-bold text-[#2D2D2D] mb-8">Bed Occupancy</h2>}

            <div className={cn("relative", hideTitle ? "mb-4" : "mb-8")} style={{ width: size, height: size }}>
                {/* SVG Donut Chart */}
                <svg width={size} height={size} className="transform -rotate-90">
                    {/* Background Track */}
                    <circle
                        cx={center}
                        cy={center}
                        r={radius}
                        fill="transparent"
                        stroke="#F5F0EB"
                        strokeWidth={strokeWidth}
                    />
                    {/* Segments */}
                    {data.map((segment, i) => {
                        const strokeDashoffset = circumference * (1 - segment.value / 100)
                        const rotationOffset = (cumulativeOffset / 100) * 360
                        cumulativeOffset += segment.value

                        return (
                            <circle
                                key={i}
                                cx={center}
                                cy={center}
                                r={radius}
                                fill="transparent"
                                stroke={segment.color}
                                strokeWidth={strokeWidth}
                                strokeDasharray={circumference}
                                strokeDashoffset={strokeDashoffset}
                                strokeLinecap="butt"
                                style={{
                                    transform: `rotate(${rotationOffset}deg)`,
                                    transformOrigin: "center",
                                    transition: "stroke-dashoffset 1s ease-out",
                                }}
                            />
                        )
                    })}
                </svg>

                {/* Center Content */}
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    {isLoading ? (
                        <div className="flex flex-col items-center gap-2">
                            <div className="h-10 w-20 rounded-lg bg-[#B8A99A]/10 animate-pulse" />
                            <div className="h-3 w-14 rounded bg-[#B8A99A]/10 animate-pulse" />
                        </div>
                    ) : (
                        <>
                            <span className="font-serif text-[48px] font-bold text-[#2D2D2D] leading-none">
                                {`${occupancyRate}%`}
                            </span>
                            <span className="text-xs font-bold text-[#8A7A6A] uppercase tracking-wider mt-1">Occupied</span>
                        </>
                    )}
                </div>
            </div>

            {/* Legend */}
            <div className="flex flex-wrap justify-center gap-3 w-full">
                {isLoading ? (
                    <div className="flex gap-3">
                        <div className="h-7 w-24 rounded-full bg-[#B8A99A]/10 animate-pulse" />
                        <div className="h-7 w-20 rounded-full bg-[#B8A99A]/10 animate-pulse" />
                        <div className="h-7 w-16 rounded-full bg-[#B8A99A]/10 animate-pulse" />
                    </div>
                ) : data.map((item, i) => (
                    <div
                        key={i}
                        className="flex items-center gap-2 bg-[#FDFCFB] border border-[#B8A99A]/10 rounded-full px-3 py-1.5 shadow-sm"
                    >
                        <div
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: item.color }}
                        />
                        <span className="text-[10px] font-bold text-[#2D2D2D] uppercase tracking-tight">
                            {item.label}
                        </span>
                        <span className="text-[10px] font-medium text-[#8A7A6A]">
                            {item.count}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    )
}
