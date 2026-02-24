"use client"

import { useEffect, useState } from "react"
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { Download, Loader2 } from "lucide-react"

const COLORS = ['#7FB685', '#FFCDA2', '#FF9B85', '#2D2D2D', '#B8A99A']

export default function DepartmentLoadChart() {
    const [data, setData] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    useEffect(() => {
        // Mock data fetching
        setIsLoading(true)
        setTimeout(() => {
            setData([
                { name: 'Cardiology', value: 400 },
                { name: 'Neurology', value: 300 },
                { name: 'Orthopedics', value: 300 },
                { name: 'Pediatrics', value: 200 },
                { name: 'Oncology', value: 100 },
            ])
            setIsLoading(false)
        }, 800)
    }, [])

    const handleExport = () => {
        window.location.href = '/api/analytics/export?type=encounters'
    }

    if (isLoading) {
        return <div className="h-[300px] flex items-center justify-center"><Loader2 className="animate-spin text-[#B8A99A]" /></div>
    }

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-end">
                <div>
                    <h3 className="font-serif text-xl font-bold text-[#2D2D2D]">Patient Load</h3>
                    <p className="text-[10px] uppercase tracking-widest text-[#B8A99A] font-bold">By Department</p>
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
                    <PieChart>
                        <Pie
                            data={data}
                            innerRadius={80}
                            outerRadius={110}
                            paddingAngle={5}
                            dataKey="value"
                            stroke="none"
                        >
                            {data.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontWeight: 'bold' }}
                            formatter={(value: any) => [value, 'Patients']}
                        />
                        <Legend
                            verticalAlign="bottom"
                            height={36}
                            iconType="circle"
                            wrapperStyle={{ fontSize: '12px', fontWeight: 700, color: '#5C5C5C' }}
                        />
                    </PieChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}
