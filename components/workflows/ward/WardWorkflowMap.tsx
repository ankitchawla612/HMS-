"use client"

import { BedCard } from "./BedCard"
import type { WorkflowBed } from "./BedCard"

interface WardWorkflowMapProps {
    beds: WorkflowBed[]
    selectedBedNumber: number | null
    onBedSelect: (bed: WorkflowBed) => void
}

export function WardWorkflowMap({ beds, selectedBedNumber, onBedSelect }: WardWorkflowMapProps) {
    const half = Math.ceil(beds.length / 2)
    const topRow = beds.slice(0, half)
    const bottomRow = beds.slice(half)
    const cols = Math.min(half, 10)

    return (
        <div className="space-y-2">
            {/* Window side label */}
            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                <div className="h-px flex-1 bg-gray-100" />
                <span>Window Side</span>
                <div className="h-px flex-1 bg-gray-100" />
            </div>

            {/* Top row */}
            <div
                className="grid gap-2"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
            >
                {topRow.map(bed => (
                    <BedCard
                        key={bed.number}
                        bed={bed}
                        selected={selectedBedNumber === bed.number}
                        onClick={() => onBedSelect(bed)}
                    />
                ))}
            </div>

            {/* Nursing station */}
            <div className="flex items-center gap-3 py-2">
                <div className="h-px flex-1 bg-gray-200" />
                <div className="flex items-center gap-2 bg-blue-50 border border-blue-100 rounded-full px-4 py-1.5">
                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                    <span className="text-xs font-semibold text-blue-700 tracking-wide">Nursing Station</span>
                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                </div>
                <div className="h-px flex-1 bg-gray-200" />
            </div>

            {/* Bottom row */}
            <div
                className="grid gap-2"
                style={{ gridTemplateColumns: `repeat(${Math.min(bottomRow.length, 10)}, minmax(0, 1fr))` }}
            >
                {bottomRow.map(bed => (
                    <BedCard
                        key={bed.number}
                        bed={bed}
                        selected={selectedBedNumber === bed.number}
                        onClick={() => onBedSelect(bed)}
                    />
                ))}
            </div>

            {/* Wall side label */}
            <div className="flex items-center gap-2 text-xs text-gray-400 font-medium">
                <div className="h-px flex-1 bg-gray-100" />
                <span>Wall Side</span>
                <div className="h-px flex-1 bg-gray-100" />
            </div>
        </div>
    )
}
