"use client"

import { useEffect, useState } from "react"
import { AlertCircle, AlertTriangle, ShieldAlert, X } from "lucide-react"
import { supabase } from "@/lib/supabase"
import { toast } from "sonner"

interface CDSSAlertsProps {
    patientId: string
    hospitalId?: string
}

export default function CDSSAlerts({ patientId, hospitalId }: CDSSAlertsProps) {
    const [alerts, setAlerts] = useState<any[]>([])
    const [isLoading, setIsLoading] = useState(true)

    const fetchAlerts = async () => {
        setIsLoading(true)
        try {
            const { data, error } = await supabase
                .from('clinical_alerts')
                .select('*')
                .eq('patient_id', patientId)
                .eq('status', 'Active')
                .order('created_at', { ascending: false })

            if (!error && data) {
                setAlerts(data)
            }
        } catch (err) {
            console.error("Failed to fetch CDSS alerts:", err)
        } finally {
            setIsLoading(false)
        }
    }

    useEffect(() => {
        if (patientId) fetchAlerts()

        // Optional: Realtime subscription for live AI alerts
        const channel = supabase.channel('clinical_alerts_changes')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'clinical_alerts', filter: `patient_id=eq.${patientId}` }, () => {
                fetchAlerts()
            })
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [patientId])

    const dismissAlert = async (id: string) => {
        try {
            const { error } = await supabase
                .from('clinical_alerts')
                // @ts-ignore
                .update({ status: 'Dismissed' })
                .eq('id', id)

            if (error) throw error
            toast.success("Alert dismissed")
            setAlerts(prev => prev.filter(a => a.id !== id))
        } catch (err) {
            console.error("Failed to dismiss alert:", err)
            toast.error("Failed to dismiss alert")
        }
    }

    if (isLoading || alerts.length === 0) return null

    return (
        <div className="mb-8 space-y-3 animate-in fade-in slide-in-from-top-4 duration-500">
            {alerts.map((alert) => (
                <div key={alert.id} className={`p-4 rounded-xl border-l-4 flex items-start justify-between shadow-sm bg-white ${alert.severity === 'Critical' ? 'border-[#D93030] bg-[#FFF0F0]/50' :
                    alert.severity === 'High' ? 'border-[#FF9900] bg-[#FFF8F0]/50' :
                        'border-[#FFCDA2]'
                    }`}>
                    <div className="flex gap-4 items-start">
                        <div className={`p-2 rounded-full mt-0.5 ${alert.severity === 'Critical' ? 'bg-[#D93030]/10 text-[#D93030]' :
                            alert.severity === 'High' ? 'bg-[#FF9900]/10 text-[#D97706]' :
                                'bg-[#FFCDA2]/20 text-[#FF9B85]'
                            }`}>
                            {alert.severity === 'Critical' ? <ShieldAlert size={20} /> : <AlertTriangle size={20} />}
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h4 className={`text-sm font-bold ${alert.severity === 'Critical' ? 'text-[#D93030]' :
                                    alert.severity === 'High' ? 'text-[#D97706]' :
                                        'text-[#2D2D2D]'
                                    }`}>{alert.alert_type}</h4>
                                <span className="text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest bg-white border border-[#B8A99A]/20 text-[#B8A99A]">CDSS AI</span>
                            </div>
                            <p className="text-xs text-[#2D2D2D] mt-1 leading-relaxed max-w-2xl">{alert.message}</p>
                            <span className="text-[10px] text-[#B8A99A] mt-2 block font-medium">Logged {new Date(alert.created_at).toLocaleString()}</span>
                        </div>
                    </div>
                    <button
                        onClick={() => dismissAlert(alert.id)}
                        className="p-1.5 text-[#B8A99A] hover:bg-white hover:text-[#2D2D2D] rounded-full transition-colors border border-transparent hover:border-[#B8A99A]/20"
                        title="Dismiss Alert"
                    >
                        <X size={16} />
                    </button>
                </div>
            ))}
        </div>
    )
}
