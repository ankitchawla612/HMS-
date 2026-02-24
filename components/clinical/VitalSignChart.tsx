"use client"

import { useMemo, useState, useEffect } from "react"
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    AreaChart,
    Area
} from "recharts"
import { Activity, Thermometer, Droplets, Heart } from "lucide-react"
import { cn } from "@/lib/utils"
import { supabase } from "@/lib/supabase"

interface VitalSignChartProps {
    data: any[];
    type?: 'bp' | 'pulse' | 'spo2' | 'temp';
    title?: string;
    patientId?: string; // To know which device_stream to listen to
}

export function VitalSignChart({ data: initialData, type = 'bp', title, patientId }: VitalSignChartProps) {
    const [liveData, setLiveData] = useState<any[]>(initialData || []);

    useEffect(() => {
        // Hydrate initially
        setLiveData(initialData || []);

        if (!patientId) return;

        // 1. Subscribe to the specific patient's IoT device stream
        const channel = supabase.channel(`device_stream:${patientId}`);

        channel.on(
            'broadcast',
            { event: 'vitals_update' },
            (payload) => {
                const newVitals = payload.payload;

                // Map the incoming flat payload to the chart's expected format
                const formattedRecord = {
                    recordedAt: newVitals.timestamp,
                    bpSystolic: newVitals.systolic,
                    bpDiastolic: newVitals.diastolic,
                    pulse: newVitals.heartRate,
                    spo2: newVitals.oxygen,
                    temp: newVitals.temperature
                };

                // Append and keep only the last 50 readings for performance
                setLiveData(prev => {
                    const next = [formattedRecord, ...prev];
                    return next.slice(0, 50);
                });
            }
        ).subscribe();

        return () => {
            channel.unsubscribe();
        };

    }, [patientId, initialData]);

    const chartData = useMemo(() => {
        return liveData.map(v => ({
            time: new Date(v.recordedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            systolic: v.bpSystolic,
            diastolic: v.bpDiastolic,
            pulse: v.pulse,
            spo2: v.spo2,
            temp: v.temp,
            fullDate: new Date(v.recordedAt).toLocaleString()
        })).reverse()
    }, [liveData])

    if (liveData.length === 0) {
        return (
            <div className="h-full flex flex-col items-center justify-center p-8 bg-gray-50/50 rounded-[32px] border border-dashed border-[#B8A99A]/20">
                <Activity size={32} className="text-[#B8A99A] mb-2 opacity-20" />
                <p className="text-xs font-bold text-[#B8A99A] uppercase tracking-widest">No Vitals Recorded</p>
            </div>
        )
    }

    return (
        <div className="w-full h-full flex flex-col">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                    <div className={cn(
                        "p-2 rounded-xl",
                        type === 'bp' ? "bg-red-50 text-red-500" :
                            type === 'pulse' ? "bg-rose-50 text-rose-500" :
                                type === 'spo2' ? "bg-blue-50 text-blue-500" :
                                    "bg-orange-50 text-orange-500"
                    )}>
                        {type === 'bp' ? <Activity size={18} /> :
                            type === 'pulse' ? <Heart size={18} /> :
                                type === 'spo2' ? <Droplets size={18} /> :
                                    <Thermometer size={18} />}
                    </div>
                    <div>
                        <h3 className="text-sm font-black text-[#2D2D2D] uppercase tracking-wider">{title || type.toUpperCase()} Trends</h3>
                        <p className="text-[10px] text-[#B8A99A] font-medium">Last 24 hours</p>
                    </div>
                </div>
            </div>

            <div className="flex-1 min-h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                    {type === 'bp' ? (
                        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <defs>
                                <linearGradient id="colorSys" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F2EBE3" />
                            <XAxis
                                dataKey="time"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 10, fontWeight: 700, fill: '#B8A99A' }}
                                dy={10}
                            />
                            <YAxis
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 10, fontWeight: 700, fill: '#B8A99A' }}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                            />
                            <Area type="monotone" dataKey="systolic" stroke="#ef4444" strokeWidth={3} fillOpacity={1} fill="url(#colorSys)" name="Systolic" />
                            <Area type="monotone" dataKey="diastolic" stroke="#f87171" strokeWidth={2} fillOpacity={0} name="Diastolic" />
                        </AreaChart>
                    ) : (
                        <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F2EBE3" />
                            <XAxis
                                dataKey="time"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 10, fontWeight: 700, fill: '#B8A99A' }}
                                dy={10}
                            />
                            <YAxis
                                domain={(type === 'spo2' ? [80, 100] : 'auto') as any}
                                axisLine={false}
                                tickLine={false}
                                tick={{ fontSize: 10, fontWeight: 700, fill: '#B8A99A' }}
                            />
                            <Tooltip
                                contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                            />
                            <Line
                                type="monotone"
                                dataKey={type}
                                stroke={type === 'pulse' ? "#e11d48" : type === 'spo2' ? "#3b82f6" : "#f59e0b"}
                                strokeWidth={4}
                                dot={{ r: 4, strokeWidth: 2, fill: 'white' }}
                                activeDot={{ r: 6, strokeWidth: 0 }}
                                name={type.toUpperCase()}
                            />
                        </LineChart>
                    )}
                </ResponsiveContainer>
            </div>
        </div>
    )
}
