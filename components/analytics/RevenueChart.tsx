"use client"

import { useEffect, useState } from "react"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Rectangle } from 'recharts'
import { Download, Loader2 } from "lucide-react"

export default function RevenueChart() {
    const [data, setData] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Mock data fetching, in a real scenario this would call a backend aggregate route
        setIsLoading(true)
        setTimeout(() => {
            const last6Months = Array.from({ length: 6 }, (_, i) => {
                const d = new Date()
                d.setMonth(d.getMonth() - i)
                return {
                    name: d.toLocaleString('default', { month: 'short' }),
                    revenue: Math.floor(Math.random() * 50000 + 100000)
                }
            }).reverse()
            setData(last6Months)
            setIsLoading(false)
        }, 800)
    }, [])

    const handleExport = () => {
        window.location.href = '/api/analytics/export?type=revenue'
    }

    if (isLoading) {
        return <div className="h-[300px] flex items-center justify-center"><Loader2 className="animate-spin text-[#B8A99A]" /></div>
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-end">
                <div>
                    <h3 className="font-serif text-xl font-bold text-[#2D2D2D]">Revenue Trend</h3>
                    <p className="text-[10px] uppercase tracking-widest text-[#B8A99A] font-bold">Last 6 Months</p>
                </div>
                <button
                    onClick={handleExport}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-[#B8A99A]/20 rounded-xl text-xs font-bold text-[#2D2D2D] hover:bg-[#F5F2F0] transition-colors shadow-sm"
                >
                    <Download size={14} /> Export CSV
                </button>
            </div>

            <div className="h-[300px] w-full mt-6">
                <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                        data={data}
                        margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
                    >
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2D9D0" />
                        <XAxis
                            dataKey="name"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#B8A99A', fontSize: 12, fontWeight: 700 }}
                            dy={10}
                        />
                        <YAxis
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: '#B8A99A', fontSize: 12, fontWeight: 700 }}
                            tickFormatter={(value) => `$${value / 1000}k`}
                        />
                        <Tooltip
                            cursor={{ fill: 'transparent' }}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                            formatter={(value: any) => [`$${value.toLocaleString()}`, 'Revenue']}
                        />
                        <Bar
                            dataKey="revenue"
                            fill="#FFCDA2"
                            radius={[6, 6, 0, 0]}
                            activeBar={<Rectangle fill="#FF9B85" />}
                        />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}
