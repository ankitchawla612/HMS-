"use client"

import { useState } from "react"
import { ArrowUpDown, ArrowUp, ArrowDown, Building2 } from "lucide-react"
import { cn } from "@/lib/utils"

interface HospitalRow {
    id: string
    name: string
    city: string | null
    district: string | null
    state: string | null
    type: string | null
    bed_count: number | null
    is_public: boolean | null
    patient_count: number
    encounter_count: number
    emergency_count: number
}

type SortKey = keyof Pick<HospitalRow, "name" | "patient_count" | "encounter_count" | "emergency_count" | "bed_count">

interface Props {
    hospitals: HospitalRow[]
    loading: boolean
}

function SortIcon({ col, sort }: { col: SortKey; sort: { key: SortKey; asc: boolean } }) {
    if (sort.key !== col) return <ArrowUpDown className="w-3 h-3 opacity-30" />
    return sort.asc ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />
}

export function HospitalComparisonTable({ hospitals, loading }: Props) {
    const [sort, setSort] = useState<{ key: SortKey; asc: boolean }>({ key: "patient_count", asc: false })

    const toggle = (key: SortKey) =>
        setSort(prev => ({ key, asc: prev.key === key ? !prev.asc : false }))

    const sorted = [...hospitals].sort((a, b) => {
        const av = a[sort.key] ?? 0
        const bv = b[sort.key] ?? 0
        const cmp = typeof av === "string"
            ? String(av).localeCompare(String(bv))
            : Number(av) - Number(bv)
        return sort.asc ? cmp : -cmp
    })

    if (loading) {
        return (
            <div className="space-y-2">
                {[1, 2, 3, 4].map(i => (
                    <div key={i} className="h-10 bg-gray-100 rounded-xl animate-pulse" />
                ))}
            </div>
        )
    }

    if (hospitals.length === 0) {
        return (
            <div className="py-12 text-center text-gray-400">
                <Building2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No hospital data available for this region.</p>
            </div>
        )
    }

    const cols: { key: SortKey; label: string }[] = [
        { key: "name",            label: "Hospital" },
        { key: "patient_count",   label: "Patients" },
        { key: "encounter_count", label: "Encounters" },
        { key: "emergency_count", label: "Emergency" },
        { key: "bed_count",       label: "Beds" },
    ]

    return (
        <div className="overflow-x-auto">
            <table className="w-full text-sm">
                <thead>
                    <tr className="border-b border-gray-100">
                        {cols.map(col => (
                            <th
                                key={col.key}
                                onClick={() => toggle(col.key)}
                                className="text-left py-2 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide cursor-pointer hover:text-gray-600 select-none"
                            >
                                <span className="flex items-center gap-1">
                                    {col.label}
                                    <SortIcon col={col.key} sort={sort} />
                                </span>
                            </th>
                        ))}
                        <th className="text-left py-2 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">Location</th>
                        <th className="text-left py-2 px-3 text-xs font-bold text-gray-400 uppercase tracking-wide">Type</th>
                    </tr>
                </thead>
                <tbody>
                    {sorted.map((h, i) => (
                        <tr
                            key={h.id}
                            className={cn(
                                "border-b border-gray-50 hover:bg-gray-50 transition-colors",
                                i % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                            )}
                        >
                            <td className="py-2.5 px-3 font-semibold text-gray-800">{h.name}</td>
                            <td className="py-2.5 px-3 font-bold text-blue-700">{h.patient_count.toLocaleString()}</td>
                            <td className="py-2.5 px-3 text-gray-600">{h.encounter_count.toLocaleString()}</td>
                            <td className="py-2.5 px-3">
                                {h.emergency_count > 0 ? (
                                    <span className="text-red-600 font-semibold">{h.emergency_count}</span>
                                ) : (
                                    <span className="text-gray-400">0</span>
                                )}
                            </td>
                            <td className="py-2.5 px-3 text-gray-500">{h.bed_count ?? "—"}</td>
                            <td className="py-2.5 px-3 text-gray-500 text-xs">
                                {[h.city, h.district, h.state].filter(Boolean).join(", ") || "—"}
                            </td>
                            <td className="py-2.5 px-3">
                                <span className={cn(
                                    "text-xs px-2 py-0.5 rounded-full font-medium",
                                    h.is_public ? "bg-green-100 text-green-700" : "bg-purple-100 text-purple-700"
                                )}>
                                    {h.is_public ? "Public" : "Private"}
                                </span>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    )
}
