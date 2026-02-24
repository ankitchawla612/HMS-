"use client"

import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
    ResponsiveContainer, Legend, Cell,
} from "recharts"
import { Loader2 } from "lucide-react"

export interface GeoAggRow {
    name: string
    hospital_count: number
    patient_count: number
    encounter_count: number
    emergency_count: number
}

interface Props {
    data: GeoAggRow[]
    loading: boolean
    metric: "patient_count" | "encounter_count" | "hospital_count" | "emergency_count"
    levelLabel: string  // e.g. "State", "District", "City"
}

const METRIC_CONFIG = {
    patient_count:   { label: "Patients Registered", color: "#FF9B85" },
    encounter_count: { label: "Encounters",           color: "#3B82F6" },
    hospital_count:  { label: "Hospitals",            color: "#8B5CF6" },
    emergency_count: { label: "Emergency Cases",      color: "#EF4444" },
}

export function GeoComparisonChart({ data, loading, metric, levelLabel }: Props) {
    if (loading) {
        return (
            <div className="h-72 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-gray-400" />
            </div>
        )
    }

    if (data.length === 0) {
        return (
            <div className="h-72 flex items-center justify-center text-sm text-gray-400">
                No geographic data available.{" "}
                <span className="ml-1 text-blue-500">Configure hospital location in Settings.</span>
            </div>
        )
    }

    const cfg = METRIC_CONFIG[metric]
    const top = data.slice(0, 15)

    return (
        <ResponsiveContainer width="100%" height={Math.max(280, top.length * 32 + 60)}>
            <BarChart
                layout="vertical"
                data={top}
                margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E5E7EB" />
                <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#9CA3AF", fontSize: 11 }}
                    allowDecimals={false}
                />
                <YAxis
                    type="category"
                    dataKey="name"
                    width={110}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#374151", fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)", fontSize: 12 }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={((value: number) => [value.toLocaleString(), cfg.label]) as any}
                    labelStyle={{ fontWeight: 700, color: "#111827" }}
                />
                <Legend
                    wrapperStyle={{ fontSize: 12, paddingTop: 8 }}
                    formatter={() => `${cfg.label} by ${levelLabel}`}
                />
                <Bar dataKey={metric} name={cfg.label} radius={[0, 6, 6, 0]}>
                    {top.map((_, i) => (
                        <Cell key={i} fill={cfg.color} fillOpacity={1 - i * 0.04} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    )
}
