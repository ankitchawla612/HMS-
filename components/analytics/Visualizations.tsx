"use client"

import {
    LineChart,
    Line,
    BarChart,
    Bar,
    PieChart,
    Pie,
    Cell,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    Area,
    AreaChart,
    Legend
} from "recharts"
import { cn } from "@/lib/utils"

// --- Custom Tooltip ---
const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className="bg-white p-4 rounded-2xl shadow-xl border border-[#B8A99A]/10">
                <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-2">{label}</p>
                {payload.map((entry: any, index: number) => (
                    <div key={index} className="flex items-center gap-2 mt-1">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: entry.color }} />
                        <span className="text-sm font-bold text-[#2D2D2D]">
                            {entry.value} {entry.name === 'amount' ? '$' : ''}
                        </span>
                    </div>
                ))}
            </div>
        )
    }
    return null
}

// --- Patient Volume Area Chart ---
export function PatientVolumeChart({ data }: { data: any[] }) {
    return (
        <div className="w-full h-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="colorVolume" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#FFCDA2" stopOpacity={0.8} />
                            <stop offset="95%" stopColor="#FFCDA2" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2D9D0" opacity={0.5} />
                    <XAxis
                        dataKey="day"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#B8A99A', fontSize: 10, fontWeight: 700 }}
                        dy={10}
                    />
                    <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#B8A99A', fontSize: 10, fontWeight: 700 }}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#FFCDA2"
                        strokeWidth={3}
                        fillOpacity={1}
                        fill="url(#colorVolume)"
                        activeDot={{ r: 6, fill: '#FF9B85', strokeWidth: 0 }}
                    />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    )
}

// --- Department Performance Bar Chart ---
export function DepartmentPerformanceChart({ data }: { data: any[] }) {
    return (
        <div className="w-full h-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data} layout="vertical" margin={{ top: 0, right: 0, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#E2D9D0" opacity={0.5} />
                    <XAxis
                        type="number"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#B8A99A', fontSize: 10, fontWeight: 700 }}
                    />
                    <YAxis
                        dataKey="name"
                        type="category"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fill: '#2D2D2D', fontSize: 11, fontWeight: 700 }}
                        width={90}
                    />
                    <Tooltip cursor={{ fill: '#FFF8F0' }} content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]} maxBarSize={32}>
                        {data.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={index % 2 === 0 ? '#FF9B85' : '#FFCDA2'} />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        </div>
    )
}

// --- Revenue Breakdown Donut Chart ---
export function RevenueBreakdownChart({ data }: { data: any[] }) {
    const COLORS = ['#FF9B85', '#FFCDA2', '#2D2D2D', '#B8A99A']

    return (
        <div className="w-full h-full min-h-[300px] flex flex-col pt-4">
            <div className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                        <Pie
                            data={data}
                            cx="50%"
                            cy="50%"
                            innerRadius={70}
                            outerRadius={100}
                            paddingAngle={5}
                            dataKey="amount"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip content={<CustomTooltip />} />
                    </PieChart>
                </ResponsiveContainer>
            </div>
            {/* Custom Legend */}
            <div className="grid grid-cols-2 gap-4 mt-6">
                {data.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-2xl bg-[#FDFCFB] border border-[#B8A99A]/10">
                        <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                        <div>
                            <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-wider">{item.name}</p>
                            <p className="text-sm font-bold text-[#2D2D2D]">${item.amount.toLocaleString()}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
