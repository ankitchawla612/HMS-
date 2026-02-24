"use client"

import { useRouter } from "next/navigation"
import { useMemo } from "react"
import Link from "next/link"
import { routes } from "@/lib/navigation"
import { EmptyState } from "@/components/ui/EmptyState"
import { ResponsiveTable } from "@/components/ui/ResponsiveTable"
import { useAuth } from "@/context/AuthContext"
import { useScopedData } from "@/hooks/useScopedData"
import { BedDouble, ClipboardList, Activity, Clock, Pill, Heart, ArrowRightLeft } from "lucide-react"
import { useNursingData } from "@/hooks/useNursingData"
import { NursingTaskQueue } from "@/components/clinical/NursingTaskQueue"
type Patient = { id: string; name: string; age?: number; gender?: string; type?: string; primaryDiagnosis?: string; status?: string; roomNumber?: string;[key: string]: any }

export function NurseDashboard() {
    const router = useRouter()
    const { user } = useAuth()
    const { scopedPatients } = useScopedData()
    const { pendingTasks, activeMeds, abnormalVitals, nursingTasks, prescriptions } = useNursingData()

    const inpatients = useMemo(() => scopedPatients.filter(p => p.type === 'Inpatient'), [scopedPatients])
    const critical = useMemo(() => inpatients.filter(p => (p.primaryDiagnosis || '').includes('Heart') || (p.primaryDiagnosis || '').includes('Failure') || p.age > 80).length, [inpatients])

    const tasksPending = pendingTasks.length

    // Medication due
    const medsDue = activeMeds

    // Vitals alerts — abnormal readings
    const vitalsAlerts = abnormalVitals

    // Active tasks for task queue
    const activeTasks = pendingTasks.slice(0, 6)

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-serif font-bold text-[#2D2D2D]">Ward Overview</h1>
                    <p className="text-muted mt-1 font-sans">{user?.assignedWard || "General Ward"} | {user?.department}</p>
                </div>
                <div className="bg-[#E57373]/10 text-[#E57373] px-4 py-2 rounded-xl font-bold flex items-center gap-2">
                    <Activity size={18} />
                    <span>{critical} Critical Patients</span>
                </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-blue-50 text-blue-600 rounded-lg"><BedDouble size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Occupancy</h3>
                    </div>
                    <p className="text-3xl font-black text-[#2D2D2D]">{inpatients.length} <span className="text-sm font-medium text-gray-400">/ 20 Beds</span></p>
                </div>
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-orange-50 text-orange-600 rounded-lg"><ClipboardList size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Tasks Due</h3>
                    </div>
                    <p className="text-3xl font-black text-[#2D2D2D]">{tasksPending} <span className="text-sm font-medium text-gray-400">Pending</span></p>
                </div>
                <div className="bg-white p-6 rounded-[24px] border border-[#E2D9D0] shadow-sm">
                    <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><Clock size={20} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Rounding Info</h3>
                    </div>
                    <p className="text-sm text-gray-500">Next rounds starting in <span className="font-bold text-[#2D2D2D]">45 mins</span></p>
                </div>
            </div>

            {/* Task Queue + Medication Due */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-full flex flex-col">
                    <NursingTaskQueue />
                </div>

                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-green-50 text-green-600 rounded-lg"><Pill size={18} /></div>
                            <h3 className="font-bold text-[#2D2D2D]">Medications Due</h3>
                        </div>
                        <span className="text-xs font-bold bg-green-100 text-green-700 px-2 py-1 rounded-full">{medsDue.length} Due</span>
                    </div>
                    <div className="space-y-3">
                        {medsDue.map((med: any, i: number) => (
                            <Link
                                href={routes.patientChart(med.patient_id || '')}
                                key={i}
                                className="flex items-center justify-between p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                <div>
                                    <div className="font-bold text-sm text-[#2D2D2D]">{med.medication} {med.dosage}</div>
                                    <div className="text-xs text-gray-500">{med.patient_name || 'Patient'} • {med.route || 'Oral'} • {med.frequency}</div>
                                </div>
                                <button className="text-[10px] font-bold px-3 py-1 bg-green-600 text-white rounded-lg hover:bg-green-700">
                                    Administer
                                </button>
                            </Link>
                        ))}
                        {medsDue.length === 0 && (
                            <EmptyState
                                icon={Pill}
                                title="No Meds Due"
                                description="No active medication orders at this time."
                                className="border-none bg-transparent py-8"
                            />
                        )}
                    </div>
                </div>
            </div>

            {/* Vitals Alert + Handoff Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-red-50 rounded-[24px] border border-red-100 p-6 shadow-sm relative overflow-hidden">
                    <Heart size={80} className="absolute top-4 right-4 text-red-200 opacity-10" />
                    <div className="relative z-10">
                        <div className="flex items-center gap-2 mb-4">
                            <div className="p-2 bg-red-100 text-red-600 rounded-lg"><Heart size={18} /></div>
                            <h3 className="font-bold text-red-800">Vitals Alerts</h3>
                        </div>
                        <div className="space-y-3">
                            {vitalsAlerts.map((v: any, i: number) => {
                                const patient = scopedPatients.find((p: any) => p.id === v.patient_id)
                                const issues: string[] = []
                                if (v.bp_systolic > 160) issues.push(`BP ${v.bp_systolic}/${v.bp_diastolic}`)
                                if (v.bp_systolic < 90) issues.push(`BP ${v.bp_systolic}/${v.bp_diastolic} (Low)`)
                                if (v.pulse > 120) issues.push(`HR ${v.pulse}`)
                                if (v.spo2 < 92) issues.push(`SpO2 ${v.spo2}%`)
                                if (v.temp > 38.5) issues.push(`Temp ${v.temp}°C`)
                                return (
                                    <Link
                                        href={routes.patientChart(v.patient_id || '')}
                                        key={i}
                                        className="block p-3 bg-white/80 border border-red-200 rounded-xl hover:bg-white hover:shadow-sm transition-all cursor-pointer"
                                    >
                                        <div className="flex justify-between mb-1">
                                            <span className="font-bold text-sm text-[#2D2D2D]">{patient?.name || 'Patient'}</span>
                                            <span className="text-[10px] font-black text-red-600 uppercase">Alert</span>
                                        </div>
                                        <div className="text-xs text-red-700 font-medium">{issues.join(' • ')}</div>
                                    </Link>
                                )
                            })}
                            {vitalsAlerts.length === 0 && (
                                <EmptyState
                                    icon={Heart}
                                    title="All Clear"
                                    description="No abnormal vitals detected."
                                    className="border-none bg-transparent py-4 text-red-800/50"
                                />
                            )}
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4">
                        <div className="p-2 bg-purple-50 text-purple-600 rounded-lg"><ArrowRightLeft size={18} /></div>
                        <h3 className="font-bold text-[#2D2D2D]">Shift Handoff</h3>
                    </div>
                    <div className="space-y-3">
                        {inpatients.slice(0, 4).map((p, i) => (
                            <Link
                                href={routes.patientChart(p.id)}
                                key={i}
                                className="block p-3 border rounded-xl hover:bg-gray-50 transition-colors cursor-pointer"
                            >
                                <div className="flex justify-between mb-1">
                                    <span className="font-bold text-sm text-[#2D2D2D]">{p.name}</span>
                                    <span className="text-[10px] text-gray-500">Room {p.roomNumber}</span>
                                </div>
                                <div className="text-xs text-gray-500">
                                    {p.primaryDiagnosis} • {p.status === 'Active' ? 'Stable' : p.status}
                                    {i === 0 && <span className="text-red-500 font-bold ml-2">• New admission</span>}
                                    {i === 2 && <span className="text-amber-500 font-bold ml-2">• Pain reassessment due</span>}
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            {/* Assigned Patients Table */}
            <div className="bg-white rounded-[24px] border border-[#E2D9D0] p-6 shadow-sm">
                <h3 className="text-lg font-bold text-[#2D2D2D] mb-4">Assigned Patients</h3>
                <ResponsiveTable
                    data={inpatients}
                    keyField="id"
                    columns={[
                        {
                            header: "Patient",
                            accessorKey: "name",
                            cell: (p: Patient) => <span className="font-bold text-[#2D2D2D]">{p.name}</span>
                        },
                        {
                            header: "Room",
                            accessorKey: "roomNumber",
                            cell: (p: Patient) => <span className="text-gray-600">{p.roomNumber}</span>
                        },
                        {
                            header: "Diagnosis",
                            accessorKey: "primaryDiagnosis",
                            cell: (p: Patient) => <span className="text-gray-500">{p.primaryDiagnosis}</span>,
                            className: "hidden md:table-cell"
                        },
                        {
                            header: "Status",
                            accessorKey: "status",
                            cell: (p: Patient) => (
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${p.status === 'Active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                    {p.status}
                                </span>
                            )
                        }
                    ]}
                    onRowClick={(p: Patient) => router.push(routes.patientChart(p.id))}
                    renderMobileItem={(p: Patient) => (
                        <div className="flex justify-between items-center">
                            <div>
                                <div className="font-bold text-[#2D2D2D]">{p.name}</div>
                                <div className="text-xs text-gray-500">Room {p.roomNumber} • {p.primaryDiagnosis}</div>
                            </div>
                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${p.status === 'Active' ? 'bg-green-50 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                                {p.status}
                            </span>
                        </div>
                    )}
                />
            </div>
        </div>
    )
}
