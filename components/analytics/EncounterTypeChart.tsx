"use client"

import {
    PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend,
} from "recharts"
import { Loader2 } from "lucide-react"

interface Props {
    data: Record<string, number>
    loading: boolean
}

const TYPE_CONFIG: Record<string, { color: string; label: string }> = {
    "Outpatient Visit":      { color: "#3B82F6", label: "OPD" },
    "Inpatient Admission":   { color: "#8B5CF6", label: "IPD" },
    "Emergency":             { color: "#EF4444", label: "Emergency" },
    "Telehealth":            { color: "#10B981", label: "Telehealth" },
}
const FALLBACK_COLORS = ["#FF9B85", "#FFCDA2", "#7FB685", "#B8A99A", "#F4A4C0"]

export function EncounterTypeChart({ data, loading }: Props) {
    if (loading) {
        return (
            <div className="h-64 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-[#B8A99A]" />
            </div>
        )
    }

    const entries = Object.entries(data)
    if (entries.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-sm text-[#B8A99A]">
                No encounter data for this period
            </div>
        )
    }

    const pieData = entries.map(([type, value], i) => ({
        name: TYPE_CONFIG[type]?.label ?? type,
        value,
        color: TYPE_CONFIG[type]?.color ?? FALLBACK_COLORS[i % FALLBACK_COLORS.length],
    }))

    return (
        <ResponsiveContainer width="100%" height={240}>
            <PieChart>
                <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                >
                    {pieData.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                    ))}
                </Pie>
                <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: 12 }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={((value: number, name: string) => [`${value}`, name]) as any}
                />
                <Legend
                    iconType="circle"
                    iconSize={8}
                    wrapperStyle={{ fontSize: 12, color: "#B8A99A", paddingTop: 8 }}
                />
            </PieChart>
        </ResponsiveContainer>
    )
}
