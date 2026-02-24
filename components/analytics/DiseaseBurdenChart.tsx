"use client"

import {
    BarChart, Bar, XAxis, YAxis, Tooltip,
    ResponsiveContainer, Cell,
} from "recharts"
import { Loader2 } from "lucide-react"

interface BurdenRow { diagnosis: string; count: number }

const COLORS = [
    "#FF9B85", "#FFCDA2", "#7FB685", "#B8A99A",
    "#F4A4C0", "#9BC4E2", "#E8A0BF", "#A8D8A8",
    "#FFB347", "#87CEEB", "#DDA0DD", "#90EE90",
    "#F08080", "#87CEFA", "#98FB98",
]

interface Props {
    data: BurdenRow[]
    loading: boolean
}

export function DiseaseBurdenChart({ data, loading }: Props) {
    if (loading) {
        return (
            <div className="h-72 flex items-center justify-center">
                <Loader2 className="w-5 h-5 animate-spin text-[#B8A99A]" />
            </div>
        )
    }

    if (data.length === 0) {
        return (
            <div className="h-72 flex items-center justify-center text-sm text-[#B8A99A]">
                No diagnosis data for this period
            </div>
        )
    }

    const top10 = data.slice(0, 10)

    return (
        <ResponsiveContainer width="100%" height={top10.length * 36 + 20}>
            <BarChart
                layout="vertical"
                data={top10}
                margin={{ top: 0, right: 30, left: 0, bottom: 0 }}
            >
                <XAxis
                    type="number"
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#B8A99A", fontSize: 11 }}
                    allowDecimals={false}
                />
                <YAxis
                    type="category"
                    dataKey="diagnosis"
                    width={160}
                    axisLine={false}
                    tickLine={false}
                    tick={{ fill: "#2D2D2D", fontSize: 11, fontWeight: 600 }}
                />
                <Tooltip
                    contentStyle={{ borderRadius: "12px", border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.08)", fontSize: 12 }}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    formatter={((value: number) => [`${value}`, "Cases"]) as any}
                />
                <Bar dataKey="count" radius={[0, 6, 6, 0]}>
                    {top10.map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    )
}
