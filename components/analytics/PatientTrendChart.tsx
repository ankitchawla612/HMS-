"use client"

import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend,
} from "recharts"
import { Loader2 } from "lucide-react"

interface TrendPoint { date: string; patients: number; encounters: number }

interface Props {
    data: TrendPoint[]
    loading: boolean
}

function formatDateLabel(date: string): string {
    // date is YYYY-MM-DD or YYYY-MM
    const parts = date.split("-")
    if (parts.length === 2) {
        // month
        return new Date(`${date}-01`).toLocaleString("default", { month: "short", year: "2-digit" })
    }
    return new Date(date).toLocaleString("default", { month: "short", day: "numeric" })
}

export function PatientTrendChart({ data, loading }: Props) {
    if (loading) {
        return (
            <div className="h-64 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-[#B8A99A]" />
            </div>
        )
    }

    if (data.length === 0) {
        return (
            <div className="h-64 flex items-center justify-center text-sm text-[#B8A99A]">
                No data for this period
            </div>
        )
    }

    const displayed = data.length > 30 ? data.filter((_, i) => i % Math.ceil(data.length / 30) === 0) : data

    return (
        <ResponsiveContainer width="100%" height={256}>
            <LineChart data={displayed} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2D9D0" />
                <XAxis
                    dataKey="date"
                    tickFormatter={formatDateLabel}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#B8A99A", fontSize: 11, fontWeight: 600 }}
                    dy={8}
                />
                <YAxis
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#B8A99A", fontSize: 11, fontWeight: 600 }}
                    allowDecimals={false}
                />
                <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: 12 }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    labelFormatter={((label: string) => formatDateLabel(label)) as any}
                />
                <Legend wrapperStyle={{ fontSize: 12, color: "#B8A99A", paddingTop: 8 }} />
                <Line
                    type="monotone"
                    dataKey="patients"
                    name="New Patients"
                    stroke="#FF9B85"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: "#FF9B85" }}
                />
                <Line
                    type="monotone"
                    dataKey="encounters"
                    name="Encounters"
                    stroke="#FFCDA2"
                    strokeWidth={2.5}
                    dot={false}
                    activeDot={{ r: 5, fill: "#FFCDA2" }}
                />
            </LineChart>
        </ResponsiveContainer>
    )
}
