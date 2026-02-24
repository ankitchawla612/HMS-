"use client"

import { useState } from "react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft, FlaskConical, AlertCircle, CheckCircle, TrendingUp, Printer, FileText, User } from "lucide-react"
import { useSupabaseRecord } from "@/hooks/useSupabaseLookup"
import { routes } from "@/lib/navigation"
import { cn } from "@/lib/utils"

export default function LabResultDetailPage() {
    const router = useRouter()
    const { id } = useParams()

    const { data: result, isLoading: resultLoading } = useSupabaseRecord('lab_results', id)
    const { data: patient } = useSupabaseRecord('patients', result?.patient_id)

    if (!result || !patient) {
        return (
            <div className="p-8 text-center bg-[#FDFCFB] min-h-screen flex flex-col items-center justify-center">
                <FlaskConical size={48} className="text-[#B8A99A] mb-4" />
                <h2 className="text-xl font-bold text-charcoal">Lab Result not found</h2>
                <button onClick={() => router.back()} className="mt-4 text-[#B8A99A] hover:text-[#2D2D2D] font-bold text-sm">
                    ← Return to Lab
                </button>
            </div>
        )
    }

    const isAbnormal = result.isCritical || result.isAbnormal === 'High' || result.isAbnormal === 'Low'

    return (
        <div className="min-h-screen bg-[#FDFCFB] p-8">
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => {
                                const params = new URLSearchParams(window.location.search)
                                const from = params.get('from')
                                if (from === 'patient') router.push(routes.patientChart(result.patientId))
                                else router.push(routes.lab())
                            }}
                            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:bg-gray-50 text-sm font-bold text-[#B8A99A] hover:text-[#2D2D2D] transition-colors shadow-sm"
                        >
                            <ArrowLeft size={16} />
                            <span>Back to {new URLSearchParams(window.location.search).get('from') === 'patient' ? 'Patient' : 'Lab'}</span>
                        </button>
                        <div className="h-8 w-px bg-[#B8A99A]/20" />
                        <div>
                            <h1 className="text-2xl font-black text-charcoal">Lab Result Analysis</h1>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
                                <span className={cn("px-2 py-0.5 rounded-full", isAbnormal ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600")}>
                                    {result.status}
                                </span>
                                <span className="text-[#B8A99A] ml-2">#{result.id}</span>
                            </div>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <button className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#B8A99A]/10 hover:border-[#B8A99A]/30 text-sm font-bold text-charcoal transition-all shadow-sm">
                            <Printer size={16} className="text-[#B8A99A]" />
                            Print Report
                        </button>
                        <button className="flex items-center gap-2 px-6 py-2 rounded-xl bg-[#2D2D2D] text-white hover:bg-black text-sm font-bold transition-all shadow-lg hover:shadow-xl">
                            <CheckCircle size={16} className="text-[#FFCDA2]" />
                            Validate
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-12 gap-8">
                    {/* Main Result Card */}
                    <div className="col-span-12 lg:col-span-8 space-y-6">
                        <div className="bg-white rounded-[24px] p-8 border border-[#B8A99A]/10 shadow-sm relative overflow-hidden">
                            {/* Accent Bar */}
                            <div className={cn("absolute top-0 left-0 right-0 h-2", isAbnormal ? "bg-red-500" : "bg-green-500")} />

                            <div className="flex items-start justify-between mb-8">
                                <div>
                                    <h2 className="text-3xl font-black text-charcoal mb-1">{result.testName}</h2>
                                    <p className="text-sm font-medium text-[#B8A99A]">Category: Biochemistry</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-[#B8A99A] uppercase tracking-widest mb-1">Collected</p>
                                    <p className="font-bold text-charcoal">{result.date}</p>
                                </div>
                            </div>

                            <div className="flex items-end gap-4 mb-4">
                                <span className={cn("text-6xl font-black tracking-tight", isAbnormal ? "text-red-500" : "text-charcoal")}>
                                    {result.value}
                                </span>
                                <span className="text-xl font-bold text-[#B8A99A] mb-2">{result.unit}</span>
                            </div>

                            <div className="bg-gray-50 rounded-xl p-4 border border-gray-100 flex items-center justify-between">
                                <div>
                                    <p className="text-[10px] font-black text-[#B8A99A] uppercase tracking-widest mb-1">Reference Range</p>
                                    <p className="text-sm font-bold text-charcoal">Normal: 70 - 110 {result.unit}</p>
                                </div>
                                {isAbnormal && (
                                    <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-red-50 text-red-600 border border-red-100">
                                        <AlertCircle size={16} />
                                        <span className="text-xs font-bold uppercase">OUT OF RANGE</span>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Trend Chart Mockup */}
                        <div className="bg-white rounded-[24px] p-8 border border-[#B8A99A]/10 shadow-sm">
                            <div className="flex items-center gap-3 mb-6">
                                <TrendingUp size={20} className="text-[#B8A99A]" />
                                <h3 className="text-sm font-black text-charcoal uppercase tracking-widest">Historical Trend</h3>
                            </div>
                            <div className="h-48 flex items-end justify-between px-4 pb-4 border-b border-[#B8A99A]/20 relative">
                                {/* Simple CSS Bar Chart Mock */}
                                {[40, 65, 55, 80, isAbnormal ? 90 : 50].map((h, i) => (
                                    <div key={i} className="flex flex-col items-center gap-2 group">
                                        <div
                                            className="w-12 bg-[#2D2D2D] rounded-t-lg transition-all group-hover:bg-[#FFCDA2]"
                                            style={{ height: `${h}%` }}
                                        />
                                        <span className="text-[10px] font-bold text-[#B8A99A]">Mar {i + 1}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="col-span-12 lg:col-span-4 space-y-6">
                        {/* Patient info */}
                        <Link href={routes.patientChart(patient.id)} className="block group">
                            <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm hover:border-[#FFCDA2] transition-all">
                                <div className="flex items-center gap-3 mb-4">
                                    <User size={16} className="text-[#B8A99A]" />
                                    <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest">Patient Details</h3>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="h-12 w-12 rounded-full bg-charcoal text-white flex items-center justify-center font-bold">
                                        {patient.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-charcoal text-sm group-hover:text-[#FFCDA2] transition-colors">{patient.name}</h4>
                                        <p className="text-xs text-[#B8A99A]">{patient.gender}, {patient.age}yrs</p>
                                    </div>
                                </div>
                            </div>
                        </Link>

                        {/* Order Info */}
                        <div className="bg-white rounded-[24px] p-6 border border-[#B8A99A]/10 shadow-sm">
                            <div className="flex items-center gap-3 mb-4">
                                <FileText size={16} className="text-[#B8A99A]" />
                                <h3 className="text-xs font-black text-[#B8A99A] uppercase tracking-widest">Order Details</h3>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase">Ordering Provider</p>
                                    <p className="text-sm font-bold text-charcoal">Dr. Sarah Wilson</p>
                                </div>
                                <div>
                                    <p className="text-[10px] font-bold text-[#B8A99A] uppercase">Indication</p>
                                    <p className="text-xs text-charcoal font-medium">Routine monitoring for diabetes management.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
